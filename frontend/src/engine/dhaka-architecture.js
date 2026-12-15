import {sunlight,scattering} from './dhaka-weather';
import * as THREE from 'three';

// The same horizon is used by the sky and by reflected rays in the curtain walls.
const air = /* glsl */ `
float hash(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float westernLight(vec3 dir){
  return pow(max(0.,dot(dir,normalize(vec3(-.90,.07,-.42)))),3.);
}
vec3 twilight(vec3 dir){
  float h=max(0.,dir.y);
  float west=westernLight(dir);
  vec3 horizon=mix(vec3(.39,.29,.31),vec3(1.72,.65,.235),west);
  vec3 col=mix(vec3(.077,.127,.218),horizon,exp(-h*6.3));
  col+=vec3(.49,.195,.083)*west*exp(-h*3.45);
  return mix(col,vec3(.008,.023,.06),smoothstep(.14,.89,h));
}
`;

export function eveningSky(scene,weather,low){
  const skyM=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,defines:{STEPS:low?8:15},uniforms:{...weather.uniforms,airColor:{value:scene.fog.color}},
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:air+scattering+`
      varying vec3 ray;uniform vec3 airColor;
      void main(){
        vec3 d=normalize(ray);
        float sun=max(0.,dot(d,sunDir));
        vec3 col=twilight(d);
        col+=vec3(3.6,1.32,.43)*(pow(sun,230.)*.46+smoothstep(.99988,.99995,sun));
        col=cloudLight(col,d);
        float height=smoothstep(35.,110.,cameraPosition.y);
        float fade=smoothstep(mix(-.045,-.087,height),mix(.078,.093,height),d.y);
        gl_FragColor=vec4(mix(airColor,col,fade),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1550,40,24),skyM);
  dome.renderOrder=8;
  scene.add(dome);
  return {dome,skyM};
}

// Local bay coordinates stay aligned on either side of a chamfer. Flat attributes
// keep glass tint, occupancy and blinds stable as the viewpoint changes.
const facadeVertex=/* glsl */`
attribute vec4 building;
varying vec2 cell;
varying vec3 world;
flat varying vec4 data;
flat varying vec3 faceNormal;
void main(){
  cell=uv;data=building;world=position;faceNormal=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;

const facadeFragment=air+sunlight+/* glsl */`
uniform sampler2D buildings;
uniform sampler2D frontages;
uniform sampler2D roofMap;
uniform sampler2D rooms;
uniform vec3 mist;
// The height texture covers the 1.8 km square around the route. It is rasterized
// once from the same outlines used by the meshes, in metres with no sRGB transfer.
float roofAt(vec2 xz){
  return texture2D(buildings,(xz+vec2(1120.,750.))/1800.).r*127.5;
}
// Sample four neighbouring rooflines along the reflected ray, graduating the
// transition around each skyline to avoid flicker on small, distant panes.
float obstruction(vec3 p,vec3 r,float reach){
  vec3 v=p+r*reach;
  return smoothstep(-2.,2.,roofAt(v.xz)-v.y);
}
float skyline(vec3 p,vec3 r){
  if(r.y<0.)return 1.;
  float occ=obstruction(p,r,10.);
  occ=max(occ,obstruction(p,r,26.));
  occ=max(occ,obstruction(p,r,46.));
  occ=max(occ,obstruction(p,r,63.));
  return max(occ,.83*obstruction(p,r,87.));
}
uniform float density;
varying vec2 cell;
varying vec3 world;
flat varying vec4 data;
flat varying vec3 faceNormal;
float band(float d,float width,float aa){
  return 1.-smoothstep(width-aa,width+aa,abs(d));
}
void main(){
  vec3 N=faceNormal,view=normalize(world-cameraPosition);
  vec3 T=vec3(N.z,0.,-N.x);
  float style=data.x,seed=data.y;
  bool office=style<3.5,industrial=style>5.5;
  vec2 id=floor(cell),uv=fract(cell);
  vec2 pix=max(vec2(.0001),fwidth(cell));
  float detail=1.-smoothstep(.10,.47,max(pix.x,pix.y));
  float a=hash(vec2(id.y,seed)),b=hash(id+seed),c=hash(id+seed+47.9);
  float suite=hash(vec2(floor(id.x/3.),id.y)+seed*1.29);
  float lit=step(office?.52:.71,suite*.58+a*.32+b*.10);
  float light=lit*(.33+.61*b);
  float shade=.42+.5*max(dot(N,normalize(vec3(-.84,.7,-.38))),0.);
  float high=smoothstep(0.,55.,world.y);
  float closeShade=smoothstep(-4.,15.,roofAt(world.xz+N.xz*8.)-world.y);
  float sunShade=1.-directSun(world,N);
  float edgeLight=max(0.,dot(N,sunDir))*(1.-sunShade);
  vec3 ambient=vec3(.125,.176,.244)*shade*(.65+high*.72);
  ambient+=vec3(.45,.19,.071)*edgeLight;
  vec3 bounce=vec3(.18,.094,.04)*exp(-abs(world.y-4.)*.154);
  ambient+=bounce*(.5+.5*noise2(world.xz*.16));
  vec3 color;
  if(N.y>.9){
    vec2 edge=min(cell,data.zw-cell);
    float ao=smoothstep(.0,1.4,min(edge.x,edge.y));
    vec2 topUV=(vec2(mod(seed,8.),mod(floor(seed/8.),8.))+.022+.956*cell/data.zw)/8.;
    vec3 deck=texture2D(roofMap,topUV).rgb;
    color=deck*mix(vec3(.32,.39,.5),vec3(1.03,.815,.62),1.-sunShade)*(.57+.43*ao);
    color*=.79+.25*noise2(world.xz*.6);
  }else{
    vec3 r=reflect(view,N);
    float fresnel=pow(1.-clamp(dot(-view,N),0.,1.),3.);
    // Project the reflected ray onto a distant envelope of neighbouring blocks.
    vec2 ref=vec2(atan(r.z,r.x)*4.8+dot(world,T)*.027,r.y*5.7+world.y*.038);
    float silhouette=skyline(world+N*1.4,r);
    float floorShadow=.55+.45*smoothstep(.0,.29,uv.y);
    vec2 panes=ref*vec2(7.,6.);
    float points=step(.86,hash(floor(panes)))*step(.28,fract(panes.x))*step(.42,fract(panes.y));
    vec3 opposite=vec3(.018,.033,.054)*(.58+hash(vec2(floor(ref.x),4.)));
    opposite+=vec3(.42,.29,.17)*points*detail;
    vec3 env=mix(twilight(r),opposite,silhouette);
    vec3 samplePt=world+r*((670.-world.y)/max(r.y,.06));
    float cover=cloudBody(airPosition(samplePt))*smoothstep(.06,.28,r.y);
    env=mix(env,vec3(.19,.18,.205),cover*(1.-silhouette)*.66);
    env+=vec3(.21,.092,.035)*(1.-silhouette)*pow(max(0.,dot(r,sunDir)),22.);
    vec3 hue=mix(vec3(.42,.68,.92),vec3(.39,.78,.79),hash(vec2(seed,3.)));
    if(style==2.)hue=vec3(.91,.77,.62);
    vec3 glass=env*hue*(.23+fresnel*.48)*(.68+.44*c);
    // A ray enters the bay and meets its far wall, floor, ceiling or partition.
    vec3 dir=vec3(dot(view,T),view.y,max(.02,-dot(view,N)));
    vec2 dist=mix(uv,1.-uv,step(vec2(0.),dir.xy))/max(abs(dir.xy),vec2(.001));
    float back=1.42/dir.z,t=min(back,min(dist.x,dist.y));
    vec3 p=vec3(uv,0.)+dir*t;
    float room=.16+.20*p.y;
    if(t==dist.y){
      room=dir.y>0.?.39:.07;
      if(dir.y>0.)room+=1.65*band(fract(p.z*2.)-.5,.066,.04)*step(.12,p.x)*step(p.x,.88);
    }else if(t==back){
      room*=.82+.18*step(.4,fract(p.x*4.));
      room*=1.-.78*step(p.y,.2+.21*b)*step(.07,p.x)*step(p.x,.84);
      room+=.38*step(.6,c)*band(p.x-.62,.134,.02)*band(p.y-.48,.09,.01);
    }
    // Sample four different occupied suites from the existing office photo.
    // The room intersection displaces the image behind the window mullions.
    float photoId=floor(hash(id+seed*.923)*4.);
    vec2 origin=photoId<1.?vec2(146.,25.):photoId<2.?vec2(278.,89.):
      photoId<3.?vec2(152.,307.):vec2(277.,21.);
    vec2 st=origin+vec2(fract(id.x*.5)*92.,0.)+vec2(46.,35.)*mix(uv,p.xy,.30);
    vec3 photo=texture2D(rooms,vec2(st.x,512.-st.y)/512.).rgb;
    float occupancy=dot(photo,vec3(.26,.65,.09));
    room=mix(room,room*(.46+occupancy*1.44)+occupancy*.23,.89*detail);
    float blind=step(.63,b)*smoothstep(.95-.75*c,.98-.75*c,uv.y);
    room=mix(room,.23+.025*cos(uv.y*94.)*detail,blind);
    vec3 lamp=mix(vec3(1.,.56,.245),vec3(.71,.87,1.),step(.631,a*.52+suite*.48));
    glass+=lamp*light*mix(.27,room,detail)*(1.-.53*fresnel);
    // Each tenant fits its own blinds, ceiling rails and perimeter furniture.
    float desks=step(uv.y,.12+.18*hash(vec2(id.y,floor((cell.x+seed)*4.))));
    glass*=1.-detail*(.16*band(uv.y-.71,.012,.01)+.34*desks+.18*band(uv.x-.5,.009,.006));
    glass+=vec3(.003,.007,.012);
    glass*=mix(1.,.77+.23*floorShadow,detail);
    glass+=vec3(.019,.011,.006)*occupancy*detail*(1.-lit);
    float mx=min(uv.x,1.-uv.x),my=min(uv.y,1.-uv.y);
    vec3 aluminium=ambient*vec3(.16,.185,.21);
    if(office){
      float seam=band(mx,.018,min(.11,pix.x*.52));
      float slab=band(my,style==1.?.116:.073,min(.14,pix.y*.55));
      color=mix(glass,aluminium*(.56+.45*a),slab);
      color=mix(color,aluminium*.7,seam*detail);
      if(style==1.)color=mix(color,ambient*1.3,band(my-.07,.014,.012)*detail);
      if(style==3.)color=mix(color,ambient*.92,band(mx,.066,.042)*detail);
      if(style==0.&&seed<45.)color+=vec3(.005,.009,.012)*step(.93,uv.y);
    }else{
      float wear=noise2(vec2(dot(world,T)*1.9,world.y*.068));
      vec3 plaster=mix(vec3(.58,.51,.44),vec3(.35,.36,.37),hash(vec2(seed,8.)));
      if(style==5.){
        vec2 brick=vec2(dot(world,T)*2.4,world.y*5.);
        brick.x+=.5*mod(floor(brick.y),2.);
        plaster=vec3(.53,.25,.155)*(.74+.35*hash(floor(brick)));
        plaster+=vec3(.115)*step(.92,fract(brick.y))*detail;
      }
      if(industrial)plaster=vec3(.36,.435,.46)*(.86+.14*sin(world.y*22.)*detail);
      float top=industrial?.81:.84,bottom=industrial?.46:.21;
      float opening=smoothstep(.11,.13,mx)*smoothstep(bottom,bottom+.02,uv.y)*(1.-smoothstep(top,top+.015,uv.y));
      vec3 wall=ambient*plaster*(.94-.25*wear)*(.64+.36*smoothstep(.0,.23,1.-uv.y));
      wall+=ambient*vec3(.24)*band(uv.y-top-.03,.018,.018)*detail;
      glass*=1.-.73*band(uv.x-.5,.017,.013)*detail;
      color=mix(wall,glass,opening);
    }
    // Sample a complete storey from a rectified four-material atlas. Each bay
    // retains its procedural Fresnel and parallax response as the lens moves.
    if(style<6.){
      float family=floor(seed);
      bool brick=style==5.||style==2.;
      bool residential=style==4.;
      bool old=residential&&mod(family,3.)<1.;
      bool upper=!old&&!brick;
      float floors=upper?5.:4.;
      float offset=floor(hash(vec2(family,1.))*floors);
      float height=upper?.496:old?.45:.435;
      vec2 pitch=vec2(1./max(data.z,1.),1./floors);
      vec2 uvPanel=cell*pitch;
      vec2 samplePoint=vec2(uvPanel.x,fract(uvPanel.y+offset/floors));
      if(mod(family,2.)<1.)samplePoint.x=1.-samplePoint.x;
      vec2 span=vec2(.492,height);
      vec2 origin=vec2((brick||(residential&&!old))?.504:.004,upper?.502:.498-height);
      vec3 surface=textureGrad(frontages,origin+samplePoint*span,dFdx(cell)*pitch*span,dFdy(cell)*pitch*span).rgb;
      float illumination=smoothstep(.21,.72,max(surface.r,max(surface.g,surface.b)));
      float variation=.76+.35*hash(vec2(family,5.));
      vec3 grade=mix(vec3(.39,.48,.64),vec3(.98,.80,.61),edgeLight)*variation;
      surface*=grade+illumination*(.26+light*.81);
      float glassMask=office?.52:.15;
      surface+=glassMask*env*hue*(.27+.62*fresnel);
      surface+=glassMask*lamp*(light*.16*room);
      float fraction=office?(style==3.?.48:style==2.?.81:.62):.86;
      if(data.z<2.)fraction*=.17;
      color=mix(color,surface,fraction);
    }
    if(style==7.){
      vec3 lobby=glass*.68+vec3(.095,.064,.032)*(.3+.6*b);
      lobby+=vec3(1.,.68,.34)*band(uv.y-.81,.018,.018)*detail;
      lobby*=1.-.87*band(mx,.03,.015);
      color=lobby;
    }
    color*=1.-.32*closeShade;
    color*=.66+.34*smoothstep(0.,6.,world.y);
    color*=.69+.31*smoothstep(0.,.59,min(cell.x,data.z-cell.x));
  }
  color+=vec3(.138,.055,.015)*edgeLight+displayLight(world,N)*.117;
  float range=length(cameraPosition-world)*density;
  vec3 haze=mix(mist,vec3(.44,.235,.146),westernLight(view)*.91*(1.-smoothstep(1.,1.65,range)));
  float fog=1.-exp(-range*(range+.16));
  gl_FragColor=vec4(mix(color,haze,fog),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// A single indexed mesh per block group. +X is the road-facing side before rotation.
export function buildingShells(scene,roofMap,weather){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const plan=canvas.getContext('2d');
  const scale=canvas.width/1800;
  plan.scale(scale,scale);plan.translate(1120,750);
  const heights=new THREE.CanvasTexture(canvas);
  heights.flipY=false;
  heights.generateMipmaps=false;
  heights.minFilter=THREE.LinearFilter;
  const frontages=new THREE.TextureLoader().load('/tex/dhaka-frontages.webp');
  frontages.colorSpace=THREE.SRGBColorSpace;
  frontages.anisotropy=4;
  const rooms=new THREE.TextureLoader().load('/tex/fac1.jpg');
  rooms.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.ShaderMaterial({
    uniforms:{...weather.uniforms,frontages:{value:frontages},roofMap:{value:roofMap},buildings:{value:heights},rooms:{value:rooms},mist:{value:scene.fog.color},density:{value:scene.fog.density}},
    vertexShader:facadeVertex,fragmentShader:facadeFragment
  });
  const pos=[],norm=[],uv=[],meta=[],idx=[];
  function volume(x,z,ry,w,d,base,height,style,seed,cut=0){
    const co=Math.cos(ry),si=Math.sin(ry),a=w/2,b=d/2;
    const ring=cut>0?[[a,b-cut],[a,-b+cut],[a-cut,-b],[-a+cut,-b],[-a,-b+cut],[-a,b-cut],[-a+cut,b],[a-cut,b]]:[[a,b],[a,-b],[-a,-b],[-a,b]];
    plan.fillStyle='rgb('+Math.round(2*(base+height))+',0,0)';
    plan.beginPath();
    for(const [i,j] of ring)plan.lineTo(x+i*co+j*si,z-i*si+j*co);
    plan.closePath();plan.fill();
    const point=([i,j],y)=>pos.push(x+i*co+j*si,y,z-i*si+j*co);
    const floors=style===7?1:Math.max(1,Math.round(height/(style===6?4.8:style>=4?3.34:3.78)));
    for(let i=0;i<ring.length;i++){
      const A=ring[i],B=ring[(i+1)%ring.length],dx=B[0]-A[0],dz=B[1]-A[1];
      const len=Math.hypot(dx,dz),cols=Math.max(1,Math.round(len/(style<4?2.34:3.16)));
      const nx=(-dz*co+dx*si)/len,nz=(dz*si+dx*co)/len,k=pos.length/3;
      point(A,base);point(B,base);point(B,base+height);point(A,base+height);
      uv.push(0,0,cols,0,cols,floors,0,floors);
      for(let v=0;v<4;v++){norm.push(nx,0,nz);meta.push(style,seed+i*.017,cols,floors)}
      idx.push(k,k+1,k+2,k,k+2,k+3);
    }
    const k=pos.length/3;
    for(const P of ring){point(P,base+height);norm.push(0,1,0);uv.push(P[0]+a,P[1]+b);meta.push(style,seed,w,d)}
    for(let j=1;j<ring.length-1;j++)idx.push(k,k+j,k+j+1);
  }
  function flush(){
    if(!idx.length)return;
    heights.needsUpdate=true;
    const g=new THREE.BufferGeometry();
    for(const [name,values,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['building',meta,4]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(values,n));values.length=0;
    }
    g.setIndex(idx);idx.length=0;
    const mesh=new THREE.Mesh(g,material);
    mesh.onBeforeRender=()=>{material.uniforms.density.value=scene.fog.density};
    scene.add(mesh);
  }
  return {volume,flush};
}
