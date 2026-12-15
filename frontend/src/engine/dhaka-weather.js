import * as THREE from 'three';

// Periodic 3D value noise. Bake the octaves once so mobile devices only need
// a hardware trilinear sample for each step through the atmosphere.
function cloudVolume(random){
  const n=64, field=new Float32Array(n*n*n);
  for(const [period,weight] of [[4,.51],[8,.26],[16,.15],[32,.08]]){
    const grid=Float32Array.from({length:period**3},random);
    const mask=period-1;
    const slice=(x,y,z)=>grid[(x&mask)+period*((y&mask)+period*(z&mask))];
    const mix=(a,b,x)=>a+(b-a)*x;
    const coord=Array.from({length:n},(_,i)=>{
      const v=i*period/n,a=Math.floor(v),f=v-a;
      return [a,f*f*(3-2*f)];
    });
    let k=0;
    for(const [z,w] of coord)for(const [y,v] of coord)for(const [x,u] of coord){
      const layer=j=>mix(mix(slice(x,y,j),slice(x+1,y,j),u),
                         mix(slice(x,y+1,j),slice(x+1,y+1,j),u),v);
      field[k++]+=weight*mix(layer(z),layer(z+1),w);
    }
  }
  const tex=new THREE.Data3DTexture(Uint8Array.from(field,x=>Math.round(x*255)),n,n,n);
  tex.format=THREE.RedFormat;
  tex.wrapS=tex.wrapT=tex.wrapR=THREE.RepeatWrapping;
  tex.minFilter=tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export const atmosphere=/* glsl */`
uniform highp sampler3D vapour;
uniform float weatherTime;
uniform vec3 sunDir;
vec3 airPosition(vec3 p){
  return (p-vec3(6.2,.09,2.1)*weatherTime)*vec3(.00029,.00064,.00038)+vec3(.13,.19,.07);
}
float cloudBody(vec3 coord){
  float base=texture(vapour,coord).r;
  float detail=texture(vapour,coord*4.13+vec3(.2,weatherTime*.00071,0.)).r;
  return smoothstep(.455,.657,base*.79+detail*.21);
}
`;

// Integrate view transmittance front to back. The secondary ray towards the
// sun attenuates the backlit edge when another part of the cloud is in front.
export const scattering=atmosphere+/* glsl */`
float mass(vec3 p){
  float h=(p.y-520.)/335.;
  return cloudBody(airPosition(p))*smoothstep(0.,.19,h)*(1.-smoothstep(.52,1.,h));
}
vec3 cloudLight(vec3 sky,vec3 d){
  if(d.y<.025)return sky;
  float a=(520.-cameraPosition.y)/d.y;
  float ds=335./(d.y*float(STEPS));
  float mu=max(0.,dot(d,sunDir));
  float glow=.48+.75*pow(mu,5.)+2.5*pow(mu,44.);
  vec3 sum=vec3(0.);
  float tr=1.;
  for(int i=0;i<STEPS;i++){
    vec3 p=cameraPosition+d*(a+(float(i)+.5)*ds);
    float rho=mass(p);
    if(rho>.003){
      float lid=mass(p+sunDir*82.)+mass(p+sunDir*244.)*.79;
      float sun=exp(-2.6*lid);
      float through=exp(-rho*.009*ds);
      vec3 ambient=mix(vec3(.057,.082,.153),vec3(.25,.315,.444),smoothstep(530.,850.,p.y));
      vec3 radiance=ambient+vec3(1.14,.49,.205)*glow*(sun+.18*exp(-rho*2.));
      sum+=tr*(1.-through)*radiance;
      tr*=through;
      if(tr<.023)break;
    }
  }
  return mix(sky,sky*tr+sum,smoothstep(.03,.19,d.y)*.97);
}
`;

export const sunlight=atmosphere+/* glsl */`
uniform mat4 sunMatrix;
uniform sampler2D sunDepth;
uniform vec2 sunPixel;
uniform vec4 boardsNear[2];
uniform vec3 panelColor[2];
// Finite emitters with inverse-square falloff softened by the display size.
vec3 displayLight(vec3 p,vec3 n){
  vec3 energy=vec3(0.);
  for(int i=0;i<2;i++){
    vec3 v=boardsNear[i].xyz-p;
    float ds=dot(v,v);
    float size=boardsNear[i].w;
    float power=size/(ds+size);
    float angle=max(0.,dot(n,v)*inversesqrt(max(1.,ds)));
    energy+=angle*power*panelColor[i];
  }
  return energy;
}
float directSun(vec3 p,vec3 n){
  vec3 uv=(sunMatrix*vec4(p+n*.49+sunDir*.26,1.)).xyz*.5+.5;
  if(any(lessThan(uv,vec3(0.)))||any(greaterThan(uv,vec3(1.))))return .55;
  float visible=0.;
  for(int j=0;j<4;j++){
    vec2 tap=vec2(j%2,j/2)-.5;
    visible+=.25*step(uv.z-.00014,texture2D(sunDepth,uv.xy+tap*sunPixel).r);
  }
  // Project the drifting layer from its real world height onto the surface.
  vec3 q=p+sunDir*((675.-p.y)/sunDir.y);
  return visible*(1.-.68*cloudBody(airPosition(q)));
}
`;

export function daylight(low,random){
  const width=low?1536:3072,height=width/2;
  const sun=new THREE.Vector3(-.9,.219,-.42).normalize();
  const camera=new THREE.OrthographicCamera(-865,865,432,-432,2,3000);
  const focus=new THREE.Vector3(-220,34,150);
  camera.position.copy(focus).addScaledVector(sun,1500);
  camera.lookAt(focus);camera.updateMatrixWorld();
  const depth=new THREE.DepthTexture(width,height,THREE.UnsignedIntType);
  depth.minFilter=depth.magFilter=THREE.NearestFilter;
  const target=new THREE.WebGLRenderTarget(width,height,{depthTexture:depth});
  const uniforms={
    boardsNear:{value:[new THREE.Vector4(),new THREE.Vector4()]},
    panelColor:{value:[new THREE.Color(),new THREE.Color()]},
    sunMatrix:{value:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)},
    sunPixel:{value:new THREE.Vector2(1/width,1/height)},sunDepth:{value:depth},
    sunDir:{value:sun},weatherTime:{value:0},vapour:{value:cloudVolume(random)}
  };
  // Sun direction and static structures are fixed. Reuse one light-space
  // depth pass over the entire route, including the reverse trip and orbit.
  function bake(renderer,scene){
    const saved=[],old=renderer.getRenderTarget();
    const solid=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
    const leaves=new Map();
    scene.traverse(o=>{
      if(!o.isMesh&&!o.isLine&&!o.isPoints&&!o.isSprite)return;
      const mat=o.material;
      saved.push([o,mat,o.visible]);
      if(!o.isMesh||mat.transparent||!mat.depthWrite||o.isReflector||o.userData.noSun||
         (o.isInstancedMesh&&!o.count)){o.visible=false;return}
      if(mat.alphaTest&&mat.map){
        if(!leaves.has(mat))leaves.set(mat,new THREE.MeshDepthMaterial({
          side:THREE.DoubleSide,map:mat.map,alphaTest:mat.alphaTest
        }));
        o.material=leaves.get(mat);
      }else o.material=solid;
    });
    try{
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(old);
      for(const [o,m,v] of saved){o.material=m;o.visible=v}
      for(const m of leaves.values())m.dispose();
      solid.dispose();
    }
  }
  function receivers(scene){
    const seen=new Set();
    scene.traverse(o=>{
      const m=o.material;
      if(!m?.isMeshStandardMaterial||seen.has(m))return;
      seen.add(m);
      const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
      m.customProgramCacheKey=()=>key+'-dhaka-sun';
      m.onBeforeCompile=function(sh,r){
        previous.call(this,sh,r);
        Object.assign(sh.uniforms,uniforms);
        sh.vertexShader='varying vec3 sunWorld;\n'+sh.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 wp=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            wp=instanceMatrix*wp;
          #endif
          sunWorld=(modelMatrix*wp).xyz;`);
        sh.fragmentShader='varying vec3 sunWorld;\n'+sunlight+sh.fragmentShader.replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          vec3 surfaceN=inverseTransformDirection(normal,viewMatrix);
          float sunK=directSun(sunWorld,surfaceN);
          reflectedLight.directDiffuse*=mix(.065,1.,sunK);
          reflectedLight.directSpecular*=mix(.05,1.,sunK);
          reflectedLight.indirectDiffuse*=mix(.81,1.,sunK);
          reflectedLight.indirectDiffuse+=displayLight(sunWorld,surfaceN)*(diffuseColor.rgb+.018)*1.44;`);
      };
    });
  }
  function panels(boards,eye){
    for(const b of boards)b.range=eye.distanceToSquared(b.center);
    boards.sort((a,b)=>a.range-b.range);
    for(let i=0;i<2;i++){
      const b=boards[i],p=b.center;
      uniforms.boardsNear.value[i].set(p.x,p.y,p.z,b.width*b.height*.35);
      const fade=1-THREE.MathUtils.smoothstep(b.range,3600,Math.min(22500,boards[2].range)+1);
      uniforms.panelColor.value[i].copy(b.color).multiplyScalar(fade);
    }
  }
  // Project moving car footprints in the direction opposite the sun. Only
  // sunlit tarmac receives this additional shadow, preserving contact shade.
  function projectCars(scene,plane,count){
    const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
      side:THREE.DoubleSide,
      vertexShader:`
        uniform vec3 sunDir;
        varying vec3 p;
        varying vec2 local;
        void main(){
          vec3 across=instanceMatrix[0].xyz,along=instanceMatrix[2].xyz;
          vec3 sweep=-sunDir*instanceMatrix[1].y/sunDir.y;
          sweep.y=0.;
          vec3 side=normalize(vec3(sweep.z,0.,-sweep.x));
          vec3 dir=normalize(sweep);
          float width=abs(dot(across,side))+abs(dot(along,side));
          float lengthCast=length(sweep)+abs(dot(across,dir))+abs(dot(along,dir));
          p=instanceMatrix[3].xyz+sweep*.5+side*position.x*width+dir*position.z*lengthCast;
          p.y+=.069;local=position.xz;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:sunlight+`
        varying vec3 p;
        varying vec2 local;
        void main(){
          float a=directSun(p,vec3(0.,1.,0.));
          float edge=smoothstep(.0,.2,.5-max(abs(local.x),abs(local.y)));
          float fade=1.-smoothstep(75.,210.,length(cameraPosition-p));
          gl_FragColor=vec4(.008,.013,.021,a*edge*fade*.41);
          #include <colorspace_fragment>
        }`
    });
    const m=new THREE.InstancedMesh(plane,material,count);
    m.frustumCulled=false;scene.add(m);return m;
  }
  return {uniforms,sun,bake,receivers,panels,projectCars};
}
