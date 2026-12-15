import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// Longitudinal UVs in metres keep the lane markings continuous through bends.
function sweep({SP,ST,NS,BL,nrm,scene},offset,width,y,material,profile,skip){
  const positions=[],coords=[],indices=[];
  for(let i=0;i<=NS;i++){
    const j=i%NS,n=nrm(ST[j]);
    for(const s of [-1,1]){
      const v=SP[j].clone().addScaledVector(n,offset+s*width/2);
      positions.push(v.x,profile?profile(j,s):y,v.z);coords.push((s+1)*width/2,i*BL/NS);
    }
    const k=i*2;
    if(i<NS&&!skip?.(i+.5))indices.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);return mesh;
}

function paving(ctx){
  const {seeded,cvTex,low}=ctx,random=seeded(402),size=low?512:1024;
  const texture=cvTex(size,size,q=>{
    q.scale(size/1024,size/1024);
    q.fillStyle='#64676b';q.fillRect(0,0,1024,1024);
    for(let i=0;i<290;i++){
      const x=random()*1024,y=random()*1024,r=random()*83+4;
      const g=q.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,random()<.6?'#14141767':'#b4b3b23a');g.addColorStop(1,'#77777700');
      q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r);
    }
    // Saw cuts and patches left by repairs, with a thin bitumen seam.
    for(let i=0;i<19;i++){
      const x=random()*960,y=random()*914,w=19+random()*65,h=25+random()*85;
      q.fillStyle=random()<.68?'#23262d4a':'#acacac28';
      q.fillRect(x,y,w,h);
      q.lineWidth=1+random();q.strokeStyle='#171d2355';q.strokeRect(x,y,w,h);
    }
    for(const lane of [-10.2,-4.2,4.2,10.2]){
      for(const track of [-.93,.93]){
        const x=(lane+track+15)*1024/30;
        const g=q.createLinearGradient(x-22,0,x+22,0);
        g.addColorStop(0,'#11131a00');g.addColorStop(.5,'#11131a55');g.addColorStop(1,'#11131a00');
        q.fillStyle=g;q.fillRect(x-22,0,44,1024);
      }
    }
    for(let i=0;i<64;i++){
      let x=random()*1024,y=random()*1024;
      q.strokeStyle='#13151566';q.lineWidth=.5+random()*1.1;q.beginPath();q.moveTo(x,y);
      for(let j=0;j<9;j++){x+=(random()-.5)*23;y+=random()*9;q.lineTo(x,y)}
      q.stroke();
    }
    const pixels=q.getImageData(0,0,size,size);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=(random()-.5)*67;
      for(let j=0;j<3;j++)pixels.data[i+j]+=v;
    }
    q.putImageData(pixels,0,0);
  });
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(1/30,1/49);
  return texture;
}

function canopyAtlas({cvTex,seeded}){
  const rng=seeded(912);
  return cvTex(512,512,q=>{
    q.translate(256,441);q.scale(.76,.82);q.translate(-256,-441);
    // Branches taper toward the outer clusters. Back leaves are cooler and darker.
    function branch(x,y,a,len,depth){
      const u=x+Math.sin(a)*len,v=y-Math.cos(a)*len;
      q.strokeStyle='#473d34';q.lineWidth=depth*1.2+.65;
      q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.stroke();
      if(depth>0){
        for(let i=0;i<3;i++)branch(u,v,a+(i-1)*(.28+rng()*.55),len*(.57+rng()*.20),depth-1);
      }else{
        for(let i=0;i<38;i++){
          const t=rng()*6.28,r=Math.sqrt(rng())*34,dy=Math.sin(t)*r;
          const l=.54+.7*rng()-.29*dy/36;
          q.fillStyle='rgb('+[68*l|0,90*l|0,53*l|0].join(',')+')';
          q.beginPath();q.ellipse(u+Math.cos(t)*r,v+dy,2+rng()*5,1+rng()*3,rng()*3.14,0,7);q.fill();
        }
      }
    }
    for(const a of [-1.12,-.81,-.47,-.16,.12,.42,.76,1.12])branch(254,464,a,100+rng()*41,4);
  });
}

// A street can leave the avenue only through a clear gap between two lots.
// Its first few metres double as a dropped kerb across the tiled footway.
function sideStreets(ctx,walls){
  const {BL,NS,SP,ST,nrm,blocks}=ctx;
  const lanes=[];
  for(const side of [-1,1]){
    const row=walls.filter(w=>w.streetSide===side);
    for(let k=1;k<row.length;k++){
      const A=row[k-1],B=row[k];
      const left=A.i+A.dp*.5*NS/BL,right=B.i-B.dp*.5*NS/BL;
      if((right-left)*BL/NS<9)continue;
      const i=Math.round((left+right)*.5),t=ST[i],n=nrm(t);
      const exit=SP[i].clone().addScaledVector(n,side*25);
      if(blocks(exit.x,exit.z,5)||ctx.inView(i,side))continue;
      const clear=[18,25,34,42].every(dist=>{
        const p=SP[i].clone().addScaledVector(n,side*dist);
        return row.every(w=>{
          const x=p.x-w.x,z=p.z-w.z,c=Math.cos(w.ry),s=Math.sin(w.ry);
          return Math.abs(x*c-z*s)>w.w/2+4 || Math.abs(x*s+z*c)>w.dp/2+4;
        });
      });
      if(clear)lanes.push({i,side});
    }
  }
  return lanes;
}

export async function buildAvenue(ctx,lake,entrances,walls,plan){
  const {SP,ST,NS,BL,nrm,low,inst,add,box1,radial,halo,cvTex,seeded,scene,breathe,inView}=ctx;
  const rng=seeded(9617);
  const exits=sideStreets(ctx,walls);
  const entry=(i,side,radius=2)=>exits.some(p=>p.side===side&&Math.abs(i-p.i)<=radius);
  // Yellow box junctions go at side streets with space for a turning car.
  // Keep a complete approach lane between each box and the next zebra.
  const crossings=[.02,.078,.156,.218,.292,.444,.534,.679,.813,.912].map(u=>Math.round(u*NS));
  const boxes=[];
  const byIndex=[...exits].sort((a,b)=>a.i-b.i);
  for(const {i} of byIndex){
    if(i<12||i>NS-12||crossings.some(k=>Math.abs(k-i)<12)||boxes.some(k=>i-k<40))continue;
    boxes.push(i);
  }
  const inBox=(i,radius=4)=>boxes.some(k=>Math.abs(i-k)<=radius);
  const asphalt=paving(ctx);
  const wet=!low&&!ctx.portrait;
  const roadM=new THREE.MeshStandardMaterial({map:asphalt,roughnessMap:asphalt,roughness:1,metalness:.085,
    color:0x9299a4,envMapIntensity:.14,transparent:wet,opacity:wet?.72:1,depthWrite:!wet});
  // Perceptual roughness needs a floor even in the darkest wheel tracks.
  roadM.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Grime collects along the kerbs. Damp aggregate catches the sky in patches.
      float x=abs(vMapUv.x*30.-15.);
      float shoulder=min(x-1.,15.-x);
      float damp=texture2D(map,vMapUv).g;
      outgoingLight*=mix(.32,1.,smoothstep(-.18,1.35,shoulder));
      float grit=texture2D(map,vMapUv*vec2(5.2,3.8)).g;
      outgoingLight*=(.69+.29*smoothstep(.045,.19,damp))*(.86+grit);
      // Patched sections dry faster than the darker wheel ruts.
      diffuseColor.a=mix(diffuseColor.a,1.,smoothstep(.08,.22,damp*.74+grit*.26));
      #include <opaque_fragment>
    `).replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor=clamp(.19+roughnessFactor*1.24,.21,.75);');
  };
  const road=sweep(ctx,0,30,0,roadM);road.renderOrder=-2;
  let mirror=null;
  if(wet){
    const surface=road.geometry.clone().rotateX(Math.PI/2);
    mirror=new Reflector(surface,{textureWidth:640,textureHeight:360,color:0x98a7b4,clipBias:.002});
    mirror.rotation.x=-Math.PI/2;mirror.position.y=-.045;
    // Break the mirror into uneven puddles, stretching highlights down the road.
    const mat=mirror.material;
    mat.uniforms.grain={value:asphalt};
    mat.vertexShader='varying vec2 surfaceUV;\n'+mat.vertexShader.replace('void main() {','void main() { surfaceUV=uv/vec2(30.,49.);');
    mat.fragmentShader='varying vec2 surfaceUV;uniform sampler2D grain;\n'+mat.fragmentShader.replace(
      'vec4 base = texture2DProj( tDiffuse, vUv );',`
      vec2 st=vUv.xy/max(vUv.w,.001);
      float grainValue=texture2D(grain,surfaceUV).r;
      float dy=(grainValue-.12)*.087;
      vec4 base=.44*texture2D(tDiffuse,st+vec2(0.,dy))+
                .28*texture2D(tDiffuse,st+vec2(.001,dy+.007))+
                .28*texture2D(tDiffuse,st+vec2(-.001,dy-.007));
      base.rgb*=mix(1.,.23,smoothstep(.065,.22,grainValue));`);
    scene.add(mirror);
  }
  // This tile is centred on the same plots as the secondary blocks. Parked
  // cars, loading courts and tree shadows remain visible from above.
  const precinct=cvTex(1024,1024,q=>{
    const r=seeded(90);
    q.fillStyle='#333943';q.fillRect(0,0,1024,1024);
    for(let x=0;x<1024;x+=256)for(let y=0;y<1024;y+=256){
      q.fillStyle='#777470';q.fillRect(x+12,y+19,232,218);
      q.fillStyle='#474846';q.fillRect(x+17,y+25,222,206);
      for(let i=0;i<28;i++){
        q.fillStyle=i%3?'#252d32':'#373938';
        q.fillRect(x+16+r()*178,y+22+r()*154,r()*40,r()*55);
      }
      q.fillStyle='#b3ad99';
      for(let i=0;i<6;i++){
        q.fillRect(x+26+i*35,y,13,1.1);q.fillRect(x,y+26+i*35,1.1,14);
      }
      for(let i=0;i<7;i++){
        const cx=x+22+31*i,cy=y+11+r()*3;
        if(r()>.3){
          q.fillStyle='#161920';q.fillRect(cx,cy,16,8);
          q.fillStyle=['#8b8a87','#303338','#714844','#979897'][i%4];q.fillRect(cx,cy,14,6);
          q.fillStyle='#303337';q.fillRect(cx+3,cy,3,6);
        }
        const g=q.createRadialGradient(cx,y+228,0,cx,y+228,30);
        g.addColorStop(0,'#e8974f57');g.addColorStop(1,'#e8974f00');
        q.fillStyle=g;q.fillRect(cx-30,y+198,60,58);
      }
    }
  });
  precinct.wrapS=precinct.wrapT=THREE.RepeatWrapping;
  precinct.repeat.set(10,15);precinct.offset.set(.125,.625);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40*plan.width,60*plan.depth),
    new THREE.MeshBasicMaterial({map:precinct,color:0xaca7a0}));
  floor.rotation.order='YXZ';floor.rotation.set(-Math.PI/2,plan.angle,0);
  floor.position.set(plan.x,-.24,plan.z);scene.add(floor);
  const tiles=cvTex(256,256,q=>{
    q.fillStyle='#424347';q.fillRect(0,0,256,256);
    for(let x=0;x<8;x++)for(let y=0;y<8;y++){
      const c=121+rng()*28|0;q.fillStyle='rgb('+c+','+c+','+(c-3)+')';
      q.fillRect(x*32+1,y*32+1,30,30);
    }
  });
  tiles.wrapS=tiles.wrapT=THREE.RepeatWrapping;tiles.repeat.set(.2,.2);
  const sidewalk=new THREE.MeshStandardMaterial({map:tiles,roughness:.83});
  const footpath=(i,side)=>entry(i,side,1)?.012:entry(i,side,2)?.14:.29;
  const sideRoad=new THREE.MeshStandardMaterial({map:asphalt,color:0x727579,roughness:.62});
  const paint=new THREE.MeshStandardMaterial({color:0xbec3c2,roughness:.63});
  for(const s of [-1,1]){
    sweep(ctx,s*20.65,11.3,.29,sidewalk,i=>footpath(i,s));
    sweep(ctx,s*14.28,.16,.031,paint,null,i=>entry(i,s)||inBox(i,3.5));
    sweep(ctx,s*1.62,.15,.032,new THREE.MeshStandardMaterial({color:0xdcb548}),null,i=>inBox(i,4.5));
  }
  const masonry=inst(box1,new THREE.MeshStandardMaterial({roughness:.83}),6900);
  const grille=inst(box1,new THREE.MeshStandardMaterial({roughness:.78,color:0x252c31}),2200);
  const metal=inst(box1,new THREE.MeshStandardMaterial({color:0x49525c,metalness:.41,roughness:.45}),1600);
  const light=inst(box1,new THREE.MeshBasicMaterial(),1700);
  const marking=inst(box1,paint,1900);
  const hedgeGeometry=new THREE.DodecahedronGeometry(1,1);
  const vertices=hedgeGeometry.attributes.position;
  for(let j=0;j<vertices.count;j++){
    const x=vertices.getX(j),y=vertices.getY(j),z=vertices.getZ(j);
    const r=.94+.12*Math.sin(x*45+y*31+z*71);
    vertices.setXYZ(j,x*r,Math.sign(y)*Math.sqrt(Math.abs(y))*r,z*r);
  }
  hedgeGeometry.computeVertexNormals();
  const flecks=cvTex(128,128,q=>{
    const prng=seeded(8427);
    q.fillStyle='#777';q.fillRect(0,0,128,128);
    for(let i=0;i<3700;i++){
      const c=115+prng()*140|0;
      q.fillStyle='rgb('+c+','+c+','+c+')';
      q.beginPath();q.ellipse(prng()*128,prng()*128,2.9,1.3,prng()*3.14,0,7);q.fill();
    }
  });
  const hedge=inst(hedgeGeometry,new THREE.MeshStandardMaterial({roughness:1,map:flecks}),1500);
  const charcoal=new THREE.Color(0x383d43),ivory=new THREE.Color(0xb5b6ae);
  const warm=new THREE.Color(2.9,1.92,.96),cool=new THREE.Color(2.2,2.61,3.05);
  const placement=(i,off)=>SP[i].clone().addScaledVector(nrm(ST[i]),off);
  const bearing=i=>Math.atan2(ST[i].x,ST[i].z);
  const step=BL/NS;

  // Transparent cutouts preserve the asphalt and its broken reflections
  // between paint strokes. Both markings share two draw calls for the loop.
  const wornPaint=(w,h,draw)=>{
    const tex=cvTex(w,h,q=>{
      draw(q);
      const r=seeded(441);
      q.globalCompositeOperation='destination-out';
      for(let k=0;k<w*h/26;k++){
        q.globalAlpha=.17+r()*.76;
        q.fillRect(r()*w,r()*h,1+r()*3,1+r()*5);
      }
    });
    tex.anisotropy=4;
    return new THREE.MeshStandardMaterial({map:tex,roughness:.74,alphaTest:.35});
  };
  const yellow=wornPaint(1024,512,q=>{
    q.strokeStyle='#efb63b';q.lineWidth=8;
    q.strokeRect(5,5,1014,502);
    q.lineWidth=5;
    q.beginPath();
    for(let x=-512;x<=1536;x+=128){
      q.moveTo(x,0);q.lineTo(x+512,512);
      q.moveTo(x,0);q.lineTo(x-512,512);
    }
    q.stroke();
  });
  const arrow=wornPaint(128,256,q=>{
    q.fillStyle='#c4c4b9';
    q.beginPath();q.moveTo(64,4);q.lineTo(126,104);q.lineTo(76,79);
    q.lineTo(76,252);q.lineTo(52,252);q.lineTo(52,79);q.lineTo(2,104);q.fill();
  });
  const decal=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const grid=inst(decal,yellow,boxes.length);
  const arrows=inst(decal,arrow,4*boxes.length);
  for(const i of boxes){
    const p=SP[i];
    add(grid,p.x,.058,p.z,bearing(i),27.8,1,14);
    for(const side of [-1,1]){
      const j=i+side*7;
      for(const offset of [4.27,10.44]){
        const a=placement(j,side*offset);
        add(arrows,a.x,.055,a.z,bearing(j)+(side<0?Math.PI:0),1.66,1,4.62);
      }
      const b=placement(i+side*4,side*7.71);
      add(marking,b.x,.051,b.z,bearing(i+side*4),11.65,.01,.32);
    }
  }
  const drive=inst(box1,sideRoad,100);
  const widthAt=(i,off)=>placement((i+1)%NS,off).distanceTo(placement((i+NS-1)%NS,off))*.5;
  for(const {i,side} of exits){
    const p=placement(i,side*34),angle=bearing(i);
    const width=Math.min(7.4,widthAt(i,side*23)*3.2);
    add(drive,p.x,-.136,p.z,angle,38,.34,width);
    for(const dir of [-1,1]){
      const edge=placement(i,side*37).addScaledVector(ST[i],dir*width*.46);
      add(marking,edge.x,.054,edge.z,angle,25,.016,.13);
    }
    const threshold=placement(i,side*18);
    add(marking,threshold.x,.054,threshold.z,angle,.38,.016,width*.81);
  }
  for(let i=0;i<NS;i++){
    const ry=bearing(i),q=SP[i],atCrossing=inBox(i)||crossings.some(k=>Math.abs(k-i)<3);
    const lay=(m,x,y,w,h,d,c)=>{
      const p=placement(i,x);add(m,p.x,y,p.z,ry,w,h,d,c);
    };
    for(const s of [-1,1]){
      const atEntry=entry(i,s);
      if(!atEntry)lay(masonry,s*15.05,.158,.33,.35,widthAt(i,s*15.05)*1.03,i%2?charcoal:ivory);
      if(i%6<3&&!atCrossing)lay(marking,s*7,.038,.165,.02,widthAt(i,s*7)*1.01);
      if(i%8===4&&!atEntry){
        // Cast iron drainage grilles and a pair of curb reflectors.
        lay(grille,s*14.61,.034,.44,.036,.84);
        const p=placement(i,s*14.61);
        for(let k=-3;k<=3;k++){
          const slot=p.clone().addScaledVector(ST[i],k*.107);
          add(masonry,slot.x,.059,slot.z,ry,.38,.018,.038,greyStone);
        }
      }
      if(!atEntry&&i%5===0)lay(light,s*14.56,.07,.115,.05,.235,new THREE.Color(.58,.45,.18));
      if(i%9===0&&!atEntry)lay(metal,s*16,.75,.15,.94,.15);
    }
    // Broken, planted central reserve with pale and charcoal stones.
    if(atCrossing)continue;
    add(masonry,q.x,.24,q.z,ry,2.17,.51,step*1.03,i%2?charcoal:ivory);
    if(i%16<14){
      const hue=new THREE.Color(.12+rng()*.08,.21+rng()*.10,.066);
      lay(hedge,(rng()-.5)*.51,.78,.92,.48+rng()*.32,step*.84,hue);
    }
    if(i%12===0)lay(light,0,.67,.64,.11,.21,warm);
  }
  const green=new THREE.Color(.05,3.8,1.58);
  const signals=[];
  const lens=inst(new THREE.SphereGeometry(.174,8,6),new THREE.MeshBasicMaterial(),120);
  for(const i of crossings){
    const ry=bearing(i);
    for(let k=-10;k<=10;k++){
      const p=placement(i,k*1.35);
      add(marking,p.x,.047,p.z,ry,.64,.012,3.51);
    }
    for(const side of [-1,1]){
      const p=placement(i,side*7.9).addScaledVector(ST[i],side*3.3);
      add(marking,p.x,.048,p.z,ry,12.1,.01,.36);
      if(entry(i,side)||inView(i,side))continue;
      // Left-hand traffic. The signal faces the arriving carriageway.
      const base=placement(i,side*15.61).addScaledVector(ST[i],side*3.35);
      const board=base.clone().addScaledVector(nrm(ST[i]),-side*1.08);
      add(metal,base.x,2.98,base.z,ry,.158,5.9,.158);
      add(metal,(base.x+board.x)*.5,5.81,(base.z+board.z)*.5,ry,1.28,.14,.15);
      add(grille,board.x,5.35,board.z,ry,.63,1.69,.43);
      for(let k=0;k<3;k++){
        const bulb=board.clone().addScaledVector(ST[i],side*.23);
        add(lens,bulb.x,4.83+.51*k,bulb.z,ry,1,1,.6,k===0?green:charcoal);
        if(k===0)signals.push(bulb.x,4.83,bulb.z);
      }
    }
  }
  await breathe();
  halo(signals,green,1.84,.27);
  const lampTops=[],amberPoints=[],whitePoints=[];
  const shaft=inst(new THREE.CylinderGeometry(.085,.156,1,8),new THREE.MeshStandardMaterial({color:0x677381,metalness:.42}),340);
  const poolGeo=new THREE.PlaneGeometry(1,1);poolGeo.rotateX(-Math.PI/2);
  const pool=inst(poolGeo,new THREE.MeshBasicMaterial({map:radial('rgba(255,255,255,.72)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),670);
  const wallShade=inst(poolGeo,new THREE.MeshBasicMaterial({
    map:radial('rgba(0,0,0,1)'),transparent:true,depthWrite:false,opacity:.83}),450);
  wallShade.renderOrder=-1;
  for(const e of entrances){
    const c=Math.cos(e.ry),s=Math.sin(e.ry);
    add(wallShade,e.x-c*2,.308,e.z+s*2,e.ry,17,1,e.d*1.61);
    add(pool,e.x+c*.9,.318,e.z-s*.9,e.ry,9,1,e.d*.8,e.light.clone().multiplyScalar(.27));
  }
  for(let i=0;i<NS;i+=12){
    for(const side of [-1,1]){
      if(inView(i,side)||entry(i,side))continue;
      const ry=bearing(i),p=placement(i,side*15.82),end=placement(i,side*12.98);
      const amber=(i/12+Number(side===1))%3!==0;
      lampTops.push({i,side,x:p.x,z:p.z,ry});
      add(shaft,p.x,5.63,p.z,ry,1,11.26,1);
      const arm=placement(i,side*14.4);
      add(metal,arm.x,11.15,arm.z,ry,3.08,.118,.175);
      add(metal,end.x,11.11,end.z,ry,1.51,.23,.68);
      add(light,end.x,10.99,end.z,ry,1.33,.062,.51,amber?warm:cool);
      (amber?amberPoints:whitePoints).push(end.x,10.86,end.z);
      const q=placement(i,side*10.8);
      add(pool,q.x,.087,q.z,ry,21,1,28,amber?new THREE.Color(.21,.117,.042):new THREE.Color(.083,.128,.19));
    }
  }
  halo(amberPoints,new THREE.Color(1.7,.81,.28),4.8,.23);
  halo(whitePoints,new THREE.Color(.64,.9,1.6),4.2,.19);
  const treeMap=canopyAtlas(ctx);
  const trunks=inst(new THREE.CylinderGeometry(.11,.26,1,7),new THREE.MeshStandardMaterial({color:0x564337}),550+plan.gardens.length*2);
  const crown=inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    map:treeMap,alphaTest:.37,side:THREE.DoubleSide}),2200+plan.gardens.length*4);
  const shadow=inst(poolGeo,new THREE.MeshBasicMaterial({map:radial('rgba(0,0,0,.9)'),transparent:true,depthWrite:false}),450);
  for(let i=2;i<NS;i+=5)for(const side of [-1,1]){
    if(inView(i,side)||entry(i,side)||crossings.some(k=>Math.abs(i-k)<2)||rng()<.14)continue;
    const p=placement(i,side*(17.3+rng()*2.23)),ry=bearing(i);
    const h=3.25+rng()*3.06,r=7.6+rng()*6.9;
    add(masonry,p.x,.46,p.z,ry,1.75,.43,2.53,greyStone);
    add(trunks,p.x,h*.5,p.z,ry,1,h,1);
    add(shadow,p.x,.313,p.z,ry,r*1.33,1,r*1.41);
    const b=.38+rng()*.46;
    for(let j=0;j<3;j++)add(crown,p.x,h+r*.14,p.z,j*1.047+ry,r*(.75+.28*rng()),r*(.72+rng()*.22),1,new THREE.Color(.82*b,.94*b,.95*b));
  }
  // Plant irregular clusters along the little streets behind the towers.
  const gardenRandom=seeded(7081),c=Math.cos(plan.angle),s=Math.sin(plan.angle);
  const shade=inst(poolGeo,new THREE.MeshBasicMaterial({
    map:radial('rgba(0,0,0,.81)'),transparent:true,depthWrite:false}),plan.gardens.length*2);
  for(const plot of plan.gardens){
    const trees=gardenRandom()<.18?0:gardenRandom()<.6?1:2;
    for(let j=0;j<trees;j++){
      const dx=(j===0?-1:1)*plot.w*(.21+gardenRandom()*.22);
      const x=plot.x+c*dx,z=plot.z-s*dx,angle=gardenRandom()*3.14;
      const r=6.4+gardenRandom()*10.2,b=.46+gardenRandom()*.42;
      const tone=new THREE.Color(b*.81,b,b*.82);
      add(trunks,x,r*.26,z,angle,1.3,r*.59,1.3);
      add(shade,x,-.205,z,angle,r*1.64,1,r*1.38);
      for(let k=0;k<2;k++)add(crown,x,r*.62,z,angle+k*1.57,r*1.13,r,1,tone);
    }
  }
  // Street-side distribution wires only in the lower commercial and industrial strips.
  const wire=[];
  for(const side of [-1,1]){
    const poles=lampTops.filter(p=>p.side===side);
    for(let i=1;i<poles.length;i++){
      const a=poles[i-1],b=poles[i];
      if(b.i-a.i>13||a.i/NS<.138||a.i/NS>.745)continue;
      for(const height of [8.3,8.62]){
        const pt=f=>[a.x+(b.x-a.x)*f,height-2.6*f*(1-f),a.z+(b.z-a.z)*f];
        for(let j=0;j<6;j++)wire.push(...pt(j/6),...pt((j+1)/6));
      }
    }
  }
  const lines=new THREE.BufferGeometry();
  lines.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));
  scene.add(new THREE.LineSegments(lines,new THREE.LineBasicMaterial({color:0x11191f,transparent:true,opacity:.68})));
  const water=cvTex(512,256,q=>{
    q.fillStyle='#263e44';q.fillRect(0,0,512,256);
    for(let i=0;i<360;i++){
      const x=rng()*512,dir=rng()>.5?1:-1,edge=Math.sqrt(1-(x/256-1)**2)*128;
      q.fillStyle=rng()<.6?'#ffc56b':'#9ddcfa';
      const n=rng()*edge;
      for(let j=0;j<n;j++){
        q.globalAlpha=rng()*.41*(1-j/n);q.fillRect(x+(rng()-.5)*(4+j*.32),128+dir*(edge-j),2+rng()*6,1);
      }
    }
  });
  // Scallop the waterline and plant a belt of rain trees along both banks.
  const shore=new THREE.CircleGeometry(1,144),bank=shore.attributes.position;
  for(let j=1;j<=145;j++){
    const theta=(j-1)*Math.PI/72;
    const k=.94+.06*Math.sin(theta*5)+.042*Math.sin(theta*9)+.08*Math.sin(theta*2);
    const x=bank.getX(j)*k,y=bank.getY(j)*k;
    bank.setXY(j,x,y);
    const dx=112*x,dz=46*y,c=Math.cos(lake.ang),s=Math.sin(lake.ang);
    const X=lake.x+dx*s-dz*c,Z=lake.z+dx*c+dz*s;
    const r=6+rng()*7;
    add(trunks,X,2,Z,theta,1,4,1);
    for(let i=0;i<3;i++)add(crown,X,r*.48,Z,theta+i*1.047,r*1.2,r,1,new THREE.Color(.48,.58,.53));
  }
  const pond=new THREE.Mesh(shore,new THREE.MeshBasicMaterial({map:water}));
  pond.rotation.x=-Math.PI/2;pond.rotation.z=lake.ang+Math.PI/2;pond.scale.set(108,42,1);
  pond.position.set(lake.x,.11,lake.z);scene.add(pond);
  return {roadM,mirror,lampTops};
}

const greyStone=new THREE.Color(0x716e65);

// Attach the rails and moving stock to the same deck transform, including on bends.
// Only the train moves. Each finish uses a single merged mesh shared by both lines.
export function metroCrossings(decks,merge,box){
  const shell=[],trim=[],glass=[],stripe=[],cabin=[],rails=[],station=[];
  const part=(list,x,y,z,w,h,d)=>list.push([box(w,h,d),x,y,z]);
  const metal=new THREE.MeshStandardMaterial({color:0xb2b8bf,roughness:.37,metalness:.49});
  const graphite=new THREE.MeshStandardMaterial({color:0x252b35,roughness:.58});
  const green=new THREE.MeshStandardMaterial({color:0x06816d,roughness:.41});
  const windows=new THREE.MeshBasicMaterial({color:new THREE.Color(.31,.32,.27)});
  const lights=new THREE.MeshBasicMaterial({color:new THREE.Color(1.43,1.12,.76)});
  for(let j=-2;j<=2;j++){
    const x=j*11.65;
    part(shell,x,0,0,11.33,3.13,3.25);
    part(trim,x,-1.65,0,11.16,.34,3.02);
    part(trim,x,1.72,0,7.1,.31,2.5);
    if(j!==2)part(trim,x+5.82,0,0,.34,2.76,2.81);
    for(const s of [-1,1]){
      part(trim,x+3.76*s,-1.94,0,2.44,.44,2.26);
      part(trim,x,.32,s*1.644,11.31,1.43,.044);
      part(stripe,x,-.74,s*1.644,11.31,.37,.05);
      for(let i=-3;i<=3;i++){
        const dx=x+i*1.53;
        if(Math.abs(i)===2){
          part(trim,dx,-.13,s*1.67,1.25,2.73,.06);
          for(const dir of [-1,1])part(glass,dx+dir*.287,.3,s*1.71,.44,.99,.036);
        }else{
          part(glass,dx,.35,s*1.68,1.31,1.05,.041);
          part(cabin,dx,.762,s*1.706,1.26,.085,.023);
          part(trim,dx,.35,s*1.714,.048,1.05,.02);
        }
      }
    }
  }
  for(const s of [-1,1]){
    part(trim,s*29,.44,0,.15,1.5,2.98);
    for(const z of [-1,1])part(cabin,s*29,-.64,z,.17,.18,.51);
    part(rails,0,16.91,s*.83,110,.24,.154);
    part(rails,0,17.68,s*6.3,110,.12,.13);
    for(let i=-16;i<=16;i++)part(rails,i*3.34,17.32,s*6.3,.09,.78,.09);
    // Covered approaches screen the ends of the short modelled rail segment.
    part(station,44*s,22.48,0,22,.47,6.6);
    for(const z of [-3,3])part(station,44*s,19.53,z,22,5.57,.28);
  }
  const vehicle=[[shell,metal],[trim,graphite],[glass,windows],[stripe,green],[cabin,lights]]
    .map(([parts,mat])=>new THREE.Mesh(merge(parts),mat));
  const track=merge(rails),portals=merge(station);
  const services=decks.map((deck,i)=>{
    deck.add(new THREE.Mesh(track,metal),new THREE.Mesh(portals,graphite));
    const car=new THREE.Group();
    const offset={value:0};
    for(const mesh of vehicle){
      const copy=mesh.clone();
      copy.material=mesh.material.clone();
      // Hide the off-deck ends inside the covered entrances, including at wrap.
      copy.material.onBeforeCompile=shader=>{
        shader.uniforms.railOffset=offset;
        shader.vertexShader='uniform float railOffset;\n'+shader.vertexShader.replace(
          '#include <begin_vertex>',`#include <begin_vertex>
          transformed.x=clamp(transformed.x+railOffset,-53.,53.)-railOffset;`);
      };
      car.add(copy);
    }
    deck.add(car);car.position.y=19.15;
    return {car,offset,direction:i?1:-1,phase:i?72:29};
  });
  return time=>{
    for(const {car,offset,direction,phase} of services){
      offset.value=car.position.x=direction*(((time*14.7+phase)%168)-84);
    }
  };
}
