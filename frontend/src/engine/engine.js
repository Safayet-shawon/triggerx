// @ts-nocheck

import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

// boot.ts imports this module as soon as the page loads, so this code and three.js download while the intro
// plays; the city itself is only built once boot.ts opens the gate (window.__txGo), as before.
// the display's own frame interval (16.7 ms at 60 Hz, 33 ms where the browser runs at 30 fps), measured while
// the light intro plays; the quality guard judges "too slow" against this, not against a fixed 60 Hz budget
let FRAME_MS=16.7;
{const ts=[];const tick=n=>{ts.push(n);if(ts.length<31)requestAnimationFrame(tick);else{const d=ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b);FRAME_MS=Math.min(50,Math.max(6,d[d.length>>1]))}};requestAnimationFrame(tick)}
await (window.__txGate||Promise.resolve());
// building the city takes over a second of main-thread work: hand the thread back (to the intro's
// animation, input) between the big sections so it arrives as short slices instead of one long freeze
const breathe=()=>new Promise(r=>{let done=0;const go=()=>{if(!done){done=1;r()}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,60)});
const Q=new URLSearchParams(location.search);
const LOW=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900)||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;window.__LOW=LOW;const PT=innerWidth<innerHeight,VW=PT?540:1920,VH=PT?Math.min(1300,Math.max(860,Math.round(540*innerHeight/innerWidth))):1080;const _s0=Math.min(innerWidth/VW,innerHeight/VH);const W=Math.round(VW*_s0),H=Math.round(VH*_s0);let ANIM=0,SPOS=-1;
const T=48, RED='#e10600';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eic=x=>x*x*x;
const eob=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const rnd=(()=>{let s=12345;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();

const stage=document.getElementById('stage');


// ---------- ads ----------
const NAMES=['TRIGGER X','NOVA','RIVA','KAIRO','AURA','APEX','VOLT','ZENITH','ORBIT'];
const DET=[
 {loc:'GULSHAN AVENUE · DHAKA',size:'80 × 40 FT',type:'3D CURVED LED',face:'NORTHBOUND',reach:'~120K / DAY'},
 {loc:'BANANI ROAD 11 · DHAKA',size:'92 × 28 FT',type:'OVERHEAD GANTRY',face:'SOUTHBOUND',reach:'~95K / DAY'},
 {loc:'TEJGAON LINK RD · DHAKA',size:'72 × 38 FT',type:'V-SHAPE UNIPOLE',face:'EASTBOUND',reach:'~110K / DAY'},
 {loc:'MOHAKHALI FLYOVER · DHAKA',size:'100 × 16 FT',type:'FOOT OVERBRIDGE',face:'NORTHBOUND',reach:'~140K / DAY'},
 {loc:'FARMGATE · DHAKA',size:'80 × 36 FT',type:'ROOFTOP',face:'SOUTHBOUND',reach:'~150K / DAY'},
 {loc:'KUWAIT MAITRI RD · DHAKA',size:'52 × 100 FT',type:'BUILDING WRAP',face:'WESTBOUND',reach:'~80K / DAY'},
 {loc:'ASHULIA ELEVATED · DHAKA',size:'40 × 62 FT',type:'360° LED TOWER',face:'NORTHBOUND',reach:'~130K / DAY'},
 {loc:'UTTARA SECTOR 3 · DHAKA',size:'85 × 38 FT',type:'TRI-VISION',face:'SOUTHBOUND',reach:'~100K / DAY'}];
const SUBS=['GULSHAN AVE','BANANI','TEJGAON LINK RD','MOHAKHALI','FARMGATE','KUWAIT MAITRI','ASHULIA ELEVATED','UTTARA 3','AIRPORT RD'];
function plus(g,L,h){g.beginPath();[[-h,-L],[h,-L],[h,-h],[L,-h],[L,h],[h,h],[h,L],[-h,L],[-h,h],[-L,h],[-L,-h],[-h,-h]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
function drawAd(cv,i){
  const w=1024,h=512,g=cv.getContext('2d'),R=RED;cv.width=w;cv.height=h;
  const nm=NAMES[i];g.textBaseline='middle';
  if(i===0){
    g.fillStyle='#050505';g.fillRect(0,0,w,h);
    g.save();g.translate(860,256);g.rotate(Math.PI/4);g.fillStyle=R;plus(g,230,64);g.restore();
    g.fillStyle='#fff';g.font='900 165px Impact,"Arial Black"';g.fillText('TRIGGER',46,220);
    g.fillStyle='#cfcfcf';g.font='600 32px "Segoe UI",Arial';g.fillText('THE SKYLINE IS OURS.',54,345);
    g.fillStyle=R;g.fillRect(54,392,160,8);return;
  }
  const st=i%4;
  if(st===1){g.fillStyle=R;g.fillRect(0,0,w,h);g.fillStyle='#000';g.beginPath();g.moveTo(520,0);g.lineTo(w,0);g.lineTo(w,h);g.lineTo(400,h);g.closePath();g.fill();
    g.fillStyle='#fff';g.font='900 190px Impact,"Arial Black"';g.fillText(nm,50,230);g.font='600 30px "Segoe UI"';g.fillStyle='#fff';g.fillText('MOVE DIFFERENT.',56,370);}
  else if(st===2){g.fillStyle='#eee';g.fillRect(0,0,w,h);g.fillStyle='#050505';g.font='900 230px Impact,"Arial Black"';g.fillText(nm,50,210);g.fillStyle=R;g.fillRect(54,340,300,16);g.fillStyle='#222';g.font='600 32px "Segoe UI"';g.fillText('OWN THE MOMENT.',54,410);}
  else if(st===3){const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#000');gr.addColorStop(1,'#4a0000');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=2;for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    g.lineWidth=5;g.strokeStyle='#fff';g.font='900 210px Impact,"Arial Black"';g.strokeText(nm,50,230);g.fillStyle=R;g.beginPath();g.arc(900,420,40,0,7);g.fill();g.fillStyle='#bbb';g.font='600 30px "Segoe UI"';g.fillText('BEYOND LIMITS.',56,390);}
  else{g.fillStyle='#070707';g.fillRect(0,0,w,h);g.fillStyle=R;g.beginPath();g.arc(790,256,215,0,7);g.fill();g.fillStyle='#fff';g.font='900 190px Impact,"Arial Black"';g.fillText(nm,46,230);g.fillRect(54,350,200,5);g.font='600 30px "Segoe UI"';g.fillStyle='#ddd';g.fillText('FEEL THE DIFFERENCE.',54,410);}
}
const adCanvases=NAMES.map((_,i)=>{const c=document.createElement('canvas');drawAd(c,i);return c});
const adTex=adCanvases.map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t});

// finale board canvas
const FW=2048,FH=644;
const finBase=document.createElement('canvas');finBase.width=FW;finBase.height=FH;
(function(){const g=finBase.getContext('2d');g.fillStyle='#040404';g.fillRect(0,0,FW,FH);
  g.strokeStyle='rgba(225,6,0,.16)';g.lineWidth=2;for(let x=0;x<FW;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,FH);g.stroke()}for(let y=0;y<FH;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(FW,y);g.stroke()}
  g.fillStyle=RED;g.beginPath();g.moveTo(1640,0);g.lineTo(FW,0);g.lineTo(FW,FH);g.lineTo(1320,FH);g.closePath();g.fill();
  g.fillStyle='#050505';g.beginPath();g.moveTo(1730,0);g.lineTo(FW,0);g.lineTo(FW,FH);g.lineTo(1410,FH);g.closePath();g.fill();
  g.textBaseline='middle';g.fillStyle='#fff';g.font='900 215px Impact,"Arial Black"';g.fillText("ASIA'S LARGEST",70,170);
  g.fillStyle=RED;g.font='900 240px Impact,"Arial Black"';g.fillText('BILLBOARD',70,420);
  g.fillStyle='#d9d9d9';g.font='600 40px "Segoe UI"';g.fillText("WORLD'S 3RD LARGEST  ·  DHAKA, BANGLADESH",76,594);
  g.save();g.translate(1830,310);g.rotate(Math.PI/4);g.fillStyle='#fff';plus(g,190,52);g.restore();
})();
const finCv=document.createElement('canvas');finCv.width=FW;finCv.height=FH;
const finTex=new THREE.CanvasTexture(finCv);finTex.colorSpace=THREE.SRGBColorSpace;
const COLS=48,colDelay=[];for(let j=0;j<COLS;j++)colDelay.push(j/COLS*0.7+rnd()*0.2);
function drawFinale(p){
  const g=finCv.getContext('2d');g.fillStyle='#020202';g.fillRect(0,0,FW,FH);
  const cw=FW/COLS;
  for(let j=0;j<COLS;j++){const d=colDelay[j];if(p<d)continue;const f=clamp((p-d)/0.08);
    let a=f<1?(Math.sin(f*40+j)>0?1:0.25)*f:1;g.globalAlpha=a;g.drawImage(finBase,j*cw,0,cw,FH,j*cw,0,cw,FH)}
  g.globalAlpha=1;finTex.needsUpdate=true;
}

// ---------- renderer ----------
const cvs=document.getElementById('gl');
let renderer;try{renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'})}catch(e){window.__txFallback&&window.__txFallback('renderer: '+e.message);throw e}
renderer.setPixelRatio(1);renderer.setSize(W,H,false);cvs.style.width='1920px';cvs.style.height='1080px';
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(52,VW/VH,0.5,3500);
scene.fog=new THREE.FogExp2(0x000000,0.0042);

// sky
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},glow:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2500,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,bot,glow;varying vec3 vP;void main(){float h=normalize(vP).y;float k=smoothstep(-0.05,0.55,h);vec3 c=mix(bot,top,k);float g=exp(-pow((h-0.03)*6.,2.));c+=glow*g;gl_FragColor=vec4(c,1.);}'}));
scene.add(sky);
// stars
const sp=[];for(let i=0;i<700;i++){const a=rnd()*6.283,e=0.1+rnd()*1.3;const r=2300;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const starMat=new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});
scene.add(new THREE.Points(sg,starMat));

const hemi=new THREE.HemisphereLight(0x8899bb,0x120808,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xff8a4a,1.5);sun.position.set(-60,18,-260);scene.add(sun);

// ground & road
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1400,1600),new THREE.MeshStandardMaterial({color:0x070707,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.set(0,-0.06,-300);scene.add(ground);
const rc=document.createElement('canvas');rc.width=512;rc.height=1024;
(function(){const g=rc.getContext('2d');g.fillStyle='#0c0c0d';g.fillRect(0,0,512,1024);
 for(let i=0;i<2500;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*0.03})`;g.fillRect(Math.random()*512,Math.random()*1024,2,2)}
 g.fillStyle='#d9d9d9';[[512*(24/44)],[512*(20/44)]].forEach(()=>{});
 // road 24m wide => 512px ; lane lines at x=±5 => px 256±106
 g.fillStyle='#cfcfcf';for(const x of [256-107,256+107]){for(let y=0;y<1024;y+=128){g.fillRect(x-3,y,6,64)}}
 g.fillStyle='#caa800';g.fillRect(256-14,0,4,1024);g.fillRect(256+10,0,4,1024);
 g.fillStyle='#bbb';g.fillRect(6,0,5,1024);g.fillRect(501,0,5,1024);
})();
const rt=new THREE.CanvasTexture(rc);rt.colorSpace=THREE.SRGBColorSpace;rt.wrapT=THREE.RepeatWrapping;rt.repeat.set(1,720/16);rt.anisotropy=16;
await breathe();
const road=new THREE.Mesh(new THREE.PlaneGeometry(24,720),new THREE.MeshStandardMaterial({map:rt,roughness:0.5,metalness:0.2}));
road.rotation.x=-Math.PI/2;road.position.set(0,0,-290);scene.add(road);
// median
const med=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.7,720),new THREE.MeshStandardMaterial({color:0x151515}));med.position.set(0,0.35,-290);scene.add(med);
const medStripe=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,720),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,0.05,0.03),fog:true}));medStripe.position.set(0,0.74,-290);scene.add(medStripe);

// buildings
const winC=document.createElement('canvas');winC.width=128;winC.height=256;
(function(){const g=winC.getContext('2d');g.fillStyle='#08090b';g.fillRect(0,0,128,256);
 for(let y=6;y<250;y+=14)for(let x=6;x<122;x+=14){const r=Math.random();if(r<0.32){g.fillStyle=r<0.12?'#ffe3a8':r<0.3?'#ffcf80':'#9fb4d8';g.globalAlpha=0.5+Math.random()*0.5;g.fillRect(x,y,8,8);g.globalAlpha=1}else{g.fillStyle='#10131a';g.fillRect(x,y,8,8)}}})();
const winT=new THREE.CanvasTexture(winC);winT.colorSpace=THREE.SRGBColorSpace;winT.wrapS=winT.wrapT=THREE.RepeatWrapping;winT.anisotropy=4;
const bMat=new THREE.MeshStandardMaterial({color:0x14161b,map:winT,emissive:0xffffff,emissiveMap:winT,emissiveIntensity:0.2,roughness:.8});
const topMat=new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:1});
function building(x,z,w,d,h){
  const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;
  for(let f=0;f<6;f++){const sx=(f<2?d:f>3?w:1)/7,sy=(f===2||f===3?1:h/7);for(let v=0;v<4;v++){const k=f*4+v;uv.setXY(k,uv.getX(k)*sx,uv.getY(k)*sy)}}
  const m=new THREE.Mesh(g,[bMat,bMat,topMat,topMat,bMat,bMat]);m.position.set(x,h/2,z);scene.add(m);return m;
}
for(let i=0;i<260;i++){
  const side=rnd()<.5?-1:1;let z=70-rnd()*540;const near=rnd()<.6;
  const w=10+rnd()*18,d=10+rnd()*18;
  const x=side*(near?(31+w/2+rnd()*10):(55+rnd()*90));let h=near?(14+rnd()*34):(26+rnd()*120);if(rnd()<.06)h+=70;
  building(x,z,w,d,h);
}
// finale-area buildings farther
for(let i=0;i<40;i++){const side=rnd()<.5?-1:1;building(side*(110+rnd()*70),-540-rnd()*120,16+rnd()*20,16+rnd()*20,30+rnd()*110)}

// lamps
const SK=(s,z)=>{for(let i=0;i<8;i++){const bs=i%2===0?1:-1,bz=-34-52*i;if(bs===s&&z>bz-5&&z<bz+52)return true}return false};
const lampN=26;
const poleI=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15,0.2,11,6),new THREE.MeshStandardMaterial({color:0x111111}),lampN*2);
const headI=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,0.25,0.7),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.1,1)}),lampN*2);
{const d=new THREE.Object3D();let k=0;for(let i=0;i<lampN;i++)for(const s of [-1,1]){const z=30-i*28;d.position.set(s*12.6,SK(s,z)?-60:5.5,z);d.updateMatrix();poleI.setMatrixAt(k,d.matrix);
 d.position.set(s*11.6,SK(s,z)?-60:11,z);d.updateMatrix();headI.setMatrixAt(k,d.matrix);k++}poleI.instanceMatrix.needsUpdate=headI.instanceMatrix.needsUpdate=true;scene.add(poleI,headI)}

// footbridges
const brMat=new THREE.MeshStandardMaterial({color:0x151515,roughness:.7});
for(const z of [-95,-251,-355]){
  const b=new THREE.Mesh(new THREE.BoxGeometry(26,0.9,3),brMat);b.position.set(0,7.2,z);scene.add(b);
  for(const x of [-12.5,12.5]){const p=new THREE.Mesh(new THREE.BoxGeometry(1,7.2,1.6),brMat);p.position.set(x,3.6,z);scene.add(p)}
  const strip=new THREE.Mesh(new THREE.BoxGeometry(25,0.12,0.12),new THREE.MeshBasicMaterial({color:new THREE.Color(2.5,.2,.1)}));strip.position.set(0,6.7,z+1.45);scene.add(strip);
}

// sidewalks
for(const s of [-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(5.2,.25,760),new THREE.MeshStandardMaterial({color:0x1a1a1c,roughness:.9}));sw.position.set(s*14.9,.12,-300);scene.add(sw);
  const kb=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,760),new THREE.MeshBasicMaterial({color:new THREE.Color(.5,.04,.03)}));kb.position.set(s*12.4,.15,-300);scene.add(kb)}
// pedestrians (walking, swinging legs)
const PN=90;
const pBody=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.85,.3),new THREE.MeshBasicMaterial(),PN);
const pHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,8,6),new THREE.MeshBasicMaterial({color:0xd8b8a0}),PN);
const legG=new THREE.BoxGeometry(.17,.85,.17);legG.translate(0,-.42,0);
const pLeg=new THREE.InstancedMesh(legG,new THREE.MeshBasicMaterial({color:0x2a2a30}),PN*2);
scene.add(pBody,pHead,pLeg);
const peds=[];const pcol=[0xe8e0d8,0xc8c0b8,0xb04038,0x8898b8,0xd8a860,0x9aa890,0xf0f0f0];
for(let i=0;i<PN;i++){const side=i%2?1:-1;peds.push({x:side*(13.1+rnd()*2.9),base:rnd()*760,dir:rnd()<.5?1:-1,sp:1.1+rnd()*.7,ph:rnd()*6.28,sc:1.05+rnd()*.2});pBody.setColorAt(i,new THREE.Color(pcol[i%pcol.length]).multiplyScalar(.55))}
const _pd=new THREE.Object3D();
function updatePeds(t){let li=0;
  peds.forEach((p,i)=>{const z=70-(((p.base+p.dir*p.sp*t)%760)+760)%760;const ry=p.dir>0?Math.PI:0;const sw=Math.sin(t*p.sp*5.2+p.ph);
    _pd.rotation.set(0,ry,0);_pd.scale.setScalar(p.sc);
    _pd.position.set(p.x,1.28*p.sc,z);_pd.updateMatrix();pBody.setMatrixAt(i,_pd.matrix);
    _pd.position.set(p.x,1.88*p.sc,z);_pd.updateMatrix();pHead.setMatrixAt(i,_pd.matrix);
    for(const s of [-1,1]){_pd.rotation.set(sw*.6*s,ry,0);_pd.position.set(p.x+s*.12*p.sc,.88*p.sc,z);_pd.updateMatrix();pLeg.setMatrixAt(li++,_pd.matrix)}});
  pBody.instanceMatrix.needsUpdate=pHead.instanceMatrix.needsUpdate=pLeg.instanceMatrix.needsUpdate=true;if(pBody.instanceColor)pBody.instanceColor.needsUpdate=true}
// cars
const CN=80;
const bodyI=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,1.1,4.2),new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:.4,metalness:.5}),CN);
const whiteI=new THREE.InstancedMesh(new THREE.BoxGeometry(0.42,0.22,0.1),new THREE.MeshBasicMaterial({color:new THREE.Color(7,6.6,5.5)}),CN*2);
const redI=new THREE.InstancedMesh(new THREE.BoxGeometry(0.5,0.18,0.1),new THREE.MeshBasicMaterial({color:new THREE.Color(5,0.15,0.1)}),CN*2);
scene.add(bodyI,whiteI,redI);
const cars=[];for(let i=0;i<CN;i++){const on=i%2===0;const lane=[6.8,9,11][Math.floor(rnd()*3)]*(on?-1:1);cars.push({on,x:lane+(rnd()-.5)*.6,base:rnd()*720,sp:(on?16:9)+rnd()*14})}
const _d=new THREE.Object3D();
function updateCars(t){let wi=0,ri=0;
  cars.forEach((c,i)=>{const dir=c.on?1:-1;let z=70-(((c.base+dir*c.sp*t)%720)+720)%720;
    if(Math.abs(z-camera.position.z)<9)z=-5000+i;
    _d.position.set(c.x,0.75,z);_d.rotation.set(0,0,0);_d.updateMatrix();bodyI.setMatrixAt(i,_d.matrix);
    for(const s of [-1,1]){
      if(c.on){_d.position.set(c.x+s*.65,0.62,z+2.12);_d.updateMatrix();whiteI.setMatrixAt(wi++,_d.matrix)}
      else{_d.position.set(c.x+s*.65,0.85,z+2.12);_d.updateMatrix();redI.setMatrixAt(ri++,_d.matrix)}
    }});
  // non-used instances: hide far away
  while(wi<CN*2){_d.position.set(0,-50,0);_d.updateMatrix();whiteI.setMatrixAt(wi++,_d.matrix)}
  while(ri<CN*2){_d.position.set(0,-50,0);_d.updateMatrix();redI.setMatrixAt(ri++,_d.matrix)}
  bodyI.instanceMatrix.needsUpdate=whiteI.instanceMatrix.needsUpdate=redI.instanceMatrix.needsUpdate=true;
}
// car tail/head lights are on the rear/front: cars flip: tail-light cars face -z, so rear is +z (correct); oncoming face +z so front is +z (correct)

// glow decal
const gc=document.createElement('canvas');gc.width=gc.height=256;
{const g=gc.getContext('2d');const gr=g.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(255,40,20,1)');gr.addColorStop(.4,'rgba(255,20,10,.35)');gr.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)}
const glowT=new THREE.CanvasTexture(gc);

// billboards
const metal=new THREE.MeshStandardMaterial({color:0x1b1b1e,roughness:.5,metalness:.7});
function makeBoard(w,h,cy,tex,opts={}){
  const g=new THREE.Group();
  const back=new THREE.Mesh(new THREE.BoxGeometry(w+1,h+1,.8),metal);g.add(back);
  const fm=new THREE.MeshBasicMaterial({map:tex,toneMapped:true});
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),fm);face.position.z=.42;g.add(face);
  const rim=new THREE.Mesh(new THREE.BoxGeometry(w+1.2,.18,.2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,.1,.05)}));rim.position.set(0,h/2+.55,.5);g.add(rim);
  const rim2=rim.clone();rim2.position.y=-h/2-.55;g.add(rim2);
  const nl=Math.max(4,Math.round(w/3));const lm=new THREE.MeshBasicMaterial({color:new THREE.Color(3,3,2.8)});
  for(let i=0;i<nl;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.6,.3,.3),lm);l.position.set(-w/2+(i+.5)*w/nl,h/2+1.4,1.3);g.add(l);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.2),metal);arm.position.set(l.position.x,h/2+.9,.8);g.add(arm)}
  for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.6,cy,8),metal);p.position.set(s*w*.3,-cy/2,-.2);g.add(p)}
  return {g,fm};
}
const boards=[];
for(let i=0;i<8;i++){
  const side=i%2===0?1:-1;const bx=side*(i===0?19:17.5);const bz=-34-52*i;
  const bw=i===0?30:22,bh=i===0?15:11,cy=i===0?12.5:11;
  const {g,fm}=makeBoard(bw,bh,cy,adTex[i]);
  g.position.set(bx,cy,bz);g.rotation.y=Math.atan2(-bx,40);scene.add(g);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(36,36),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:.5}));
  gl.rotation.x=-Math.PI/2;gl.position.set(bx*.55,.05,bz+10);scene.add(gl);
  boards.push({i,fm,gl,bx,bz,cy,side});
}
// finale board
const FZ=-580,FCY=36,FWm=140,FHm=44;
const fin=makeBoard(FWm,FHm,FCY,finTex);fin.g.position.set(0,FCY,FZ);scene.add(fin.g);

for(const s of [-1,1]){const tw=new THREE.Mesh(new THREE.BoxGeometry(5,FCY+30,5),metal);tw.position.set(s*(FWm/2+4),(FCY+30)/2,FZ-3);scene.add(tw);
  const bl=new THREE.Mesh(new THREE.SphereGeometry(.9,8,8),new THREE.MeshBasicMaterial({color:new THREE.Color(8,.2,.1)}));bl.position.set(s*(FWm/2+4),FCY+31,FZ-3);scene.add(bl);fin.blink=(fin.blink||[]).concat(bl)}
{const fg=new THREE.Mesh(new THREE.PlaneGeometry(260,120),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0}));fg.rotation.x=-Math.PI/2;fg.position.set(0,.06,FZ+50);scene.add(fg);fin.glow=fg}
// road end
const roadEnd=new THREE.Mesh(new THREE.PlaneGeometry(24,80),new THREE.MeshStandardMaterial({map:rt,roughness:.5}));roadEnd.rotation.x=-Math.PI/2;roadEnd.position.set(0,0,-650);

// post
const composer=new EffectComposer(renderer);composer.setSize(W,H);
const renderPass=new RenderPass(scene,camera);composer.addPass(renderPass);
const bloom=new UnrealBloomPass(new THREE.Vector2(W,H),0.6,0.55,1.0);composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- DOM setup ----------
const $=id=>document.getElementById(id);
// location callout elements
{const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('viewBox','0 0 '+VW+' '+VH);sv.style.cssText='position:absolute;left:0;top:0;width:'+VW+'px;height:'+VH+'px;pointer-events:none;z-index:5';
 sv.innerHTML='<polyline id="locln" fill="none" stroke="#e10600" stroke-width="2" opacity="0"/><circle id="locdot" r="7" fill="#e10600" opacity="0"/>';$('stage').appendChild(sv);
 const loc=document.createElement('div');loc.id='loc';loc.style.cssText='position:absolute;left:0;top:0;width:380px;box-sizing:border-box;padding:20px 24px;background:rgba(0,0,0,.55);border-left:3px solid #e10600;color:#fff;font-family:"Segoe UI",Arial,sans-serif;pointer-events:none;z-index:6;opacity:0';
 loc.innerHTML='<div style="display:flex;align-items:flex-end;gap:16px"><div id="locn" style="font:900 80px/.9 Impact;color:#e10600">01</div><div><div id="loct" style="font:700 28px \'Segoe UI\';letter-spacing:6px">NAME</div><div id="locl" style="font:500 14px \'Segoe UI\';letter-spacing:3px;color:#e8b0ab;margin-top:8px">LOC</div></div></div><div style="height:2px;background:linear-gradient(90deg,#e10600,transparent);margin:16px 0 12px"></div><div id="locr" style="display:grid;grid-template-columns:120px 1fr;gap:8px 10px;font:600 14px \'Segoe UI\';letter-spacing:2px"></div>';$('stage').appendChild(loc)}
// cards
const cardsEl=$('cards');const cardPos=[];const gal=[1,2,3,4,5,6];
gal.forEach((ai,k)=>{const c=document.createElement('div');c.className='card';const col=PT?k%2:k%3,row=PT?Math.floor(k/2):Math.floor(k/3);const x=PT?(20+col*256):(80+col*(560+40)+(1920-1760-160)/2),y=PT?(220+row*176):(190+row*(330+40));
  c.style.left=x+'px';c.style.top=y+'px';
  const img=new Image();img.src=adCanvases[ai].toDataURL('image/jpeg',.9);c.appendChild(img);
  const lb=document.createElement('div');lb.className='lb';lb.innerHTML=`${NAMES[ai]}<span>${SUBS[ai]} · 60×20 FT</span>`;c.appendChild(lb);
  cardsEl.appendChild(c);cardPos.push({el:c,cx:x+280,cy:y+165});});
const CLICK=1; // index of card to open

// ---------- timeline ----------
const NB=9;
function f(v,k=.26){return v-k*Math.sin(2*Math.PI*v)/(2*Math.PI)}
const road0=9.6,road1=26.4,fin0=26.4,fin1=38.0;
function camAt(t){
  if(window.__sitePose)return window.__sitePose();
  // hero
  const u=clamp((t-5)/(9.6-5));
  const hp=new THREE.Vector3(lerp(-3,-1,u),lerp(3,3.3,u),lerp(6,-2,u));
  const hl=new THREE.Vector3(lerp(8,9,u),lerp(6.5,7.5,u),-34);
  let pos=hp.clone(),look=hl.clone(),fov=52,focusV=0;
  if(t>=9.0){
    const rv=clamp((t-road0)/(road1-road0))*7;
    const z=-2-52*f(rv);
    const bi=Math.min(7,Math.max(0,Math.round(rv)));
    const w=0.5+0.5*Math.cos(2*Math.PI*rv);
    const bd=boards[bi];
    const ahead=new THREE.Vector3(Math.sin(t*.5)*1.5,3.4,z-60);
    const bt=new THREE.Vector3(bd.bx,bd.cy-1.5,bd.bz);
    const lk=ahead.clone().lerp(bt,Math.pow(w,1.3)*(PT?.9:.55));
    const p=new THREE.Vector3(Math.sin(t*.45)*1.4-bd.side*0.6*w,2.8+Math.sin(t*.8)*.18,z);
    const k=sm(8.8,11.0,t);
    pos=hp.clone().lerp(p,k);look=hl.clone().lerp(lk,k);fov=lerp(52,50,k);
    focusV=rv;
    if(t>=fin0){
      const uu=clamp((t-fin0)/(fin1-fin0));
      const zz=lerp(-366,PT?-412:-478,eio(clamp((uu-.08)/.92)));
      const yy=2.7+(FCY+3)*eio(clamp(uu/.7));
      const ly=lerp(3.4,FCY-1,eio(clamp(uu/.85)));
      const fp=new THREE.Vector3(Math.sin(uu*2)*2,yy,zz);
      const fl=new THREE.Vector3(0,ly,FZ);
      const kk=sm(fin0,fin0+1.2,t);
      pos=p.clone().lerp(fp,kk);look=lk.clone().lerp(fl,kk);fov=lerp(50,54,kk);
      if(t>fin1){const q=sm(fin1,T,t);pos.x+=q*14;pos.y-=q*5;pos.z+=q*34;look.x-=q*6}
    }
  }
  return {pos,look,fov:fov*(PT?1.55:1),rv:focusV};
}

function update(t){
  // day/night
  const nk=1;
  const dTop=new THREE.Color('#2a3350'),dBot=new THREE.Color('#d9733d'),dGlow=new THREE.Color('#ff8a3a').multiplyScalar(.55);
  const hk=window.__droneK===undefined?1:window.__droneK;const nTop=new THREE.Color('#000000').lerp(new THREE.Color('#020512'),hk),nBot=new THREE.Color('#0b0305').lerp(new THREE.Color('#14142e'),hk),nGlow=new THREE.Color('#4a0a08').multiplyScalar(.35+.75*hk);
  skyU.top.value.copy(dTop).lerp(nTop,nk);skyU.bot.value.copy(dBot).lerp(nBot,nk);skyU.glow.value.copy(dGlow).lerp(nGlow,nk);
  const fc=new THREE.Color('#5a3a2c').lerp(new THREE.Color('#080204'),nk);scene.fog.color.copy(fc);scene.fog.density=lerp(.0046,.00165,window.__droneK===undefined?1:window.__droneK);
  hemi.intensity=lerp(1.0,.16,nk);sun.intensity=lerp(1.6,0,nk);
  bMat.emissiveIntensity=.6-.26*(window.__droneK===undefined?1:window.__droneK);starMat.opacity=nk*.9;
  renderer.toneMappingExposure=lerp(1.0,1.15,nk);
  bloom.strength=lerp(.35,.6,nk);

  // camera
  const c=camAt(t);camera.position.copy(c.pos);camera.fov=c.fov;camera.updateProjectionMatrix();camera.lookAt(c.look);
  updateCars(ANIM||t);updatePeds(ANIM||t);
  rt.offset.y=0;

  // boards focus
  const inRoad=t>=9.0;
  boards.forEach(b=>{
    const d=Math.abs((inRoad?c.rv:0)-b.i);
    const foc=Math.exp(-d*d*2.4);
    const base=lerp(.8,.5,nk);
    const I=(window.__droneK===undefined||window.__droneK>.5)?.95:base+foc*.55;
    b.fm.color.setScalar(I);
    b.gl.material.opacity=(.05+foc*.28)*nk+.02;
  });
  // finale
  const p=(window.__droneK===undefined||window.__droneK>.02)?1:clamp((t-28.0)/(3.6));if(p!==window.__finP){window.__finP=p;drawFinale(p)}
  fin.glow.material.opacity=nk*.18*sm(28,32,t);
  fin.blink.forEach(b=>b.visible=Math.floor(t*1.4)%2===0);
  fin.fm.color.setScalar(lerp(.6,.95,sm(28,32,t)));

  // ---- DOM ----
  $('stage').style.background='#000';

  // HUD
  const hud=$('hud');hud.style.opacity=sm(6.0,6.8,t)*(1-sm(38.2,38.8,t));
  const mins=Math.round(lerp(17*60+52,21*60+40,nk));$('clock').textContent=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')+(nk>.5?'  NIGHT':'  DUSK');
  $('scrollcue').style.opacity=0;
  $('mouse').firstElementChild.style.top=(8+((t*1.6)%1)*12)+'px';
  const sp=clamp(Math.max(0,SPOS)/9);$('progf').style.height=((PT?500:600)*sp)+'px';$('progl').textContent=String(Math.round(sp*100)).padStart(2,'0')+' %';
  // caption
  const rv=c.rv;const bi=Math.min(7,Math.max(0,Math.round(rv)));const cw=(t>=10&&t<fin0+.5)?Math.exp(-Math.pow(rv-bi,2)*30):0;
  const cap=$('cap');cap.style.opacity=0;
  // location callout beside the billboard
  {const bd=boards[bi];camera.updateMatrixWorld();
   const P=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(camera);const bx=window.__bx||0,by=window.__by||0;return [(v.x*.5+.5)*(VW+2*bx)-bx,(1-(v.y*.5+.5))*(VH+2*by)-by,v.z]};
   const vis0=(SPOS>=1&&SPOS<=8.7)?(1-sm(.05,.3,Math.abs(rv-bi))):0;
   const bw=bi===0?30:22,bp=P(bd.bx,bd.cy,bd.bz),ed=bd.edge?P(bd.edge.x,bd.edge.y,bd.edge.z):P(bd.bx-bd.side*bw/2,bd.cy,bd.bz);
   const vis=(bp[2]<1&&ed[2]<1)?vis0:0;
   let cx=PT?(VW-330)/2:(bd.side>0?110:1430);
   const cy=PT?VH*.6:Math.min(560,Math.max(110,bp[1]-130));
   const D=DET[bi];$('locn').textContent=String(bi+1).padStart(2,'0');$('loct').textContent=NAMES[bi];$('locl').textContent=D.loc;
   $('locr').innerHTML=[['SIZE',D.size],['TYPE',D.type],['FACING',D.face],['DAILY REACH',D.reach]].map(r=>`<div style="color:#8f8f8f">${r[0]}</div><div style="color:#fff">${r[1]}</div>`).join('');
   const loc=$('loc');loc.style.opacity=vis;loc.style.transform=`translate(${cx}px,${cy+(1-vis)*22}px)`;
   const ax=PT?VW/2:(bd.side>0?cx+380:cx),ay=PT?cy:cy+60;
   $('locln').setAttribute('points',`${ax},${ay} ${lerp(ax,ed[0],vis)},${lerp(ay,bp[1],vis)}`);$('locln').style.opacity=vis;
   $('locdot').setAttribute('cx',ed[0]);$('locdot').setAttribute('cy',bp[1]);$('locdot').style.opacity=vis;}
  cap.querySelector('.n').textContent=String(bi+1).padStart(2,'0');cap.querySelector('.t').textContent=NAMES[bi];cap.querySelector('.s').textContent=SUBS[bi]+' · DHAKA';
  // stats
  const so=sm(33.2,34.4,t)*(1-sm(37.6,38.4,t));$('stats').style.opacity=so;$('stats').style.transform=`translateY(${(1-so)*30}px)`;

  // gallery
  const gd=sm(38.2,39,t)*(1-sm(45.2,45.8,t));$('dim').style.opacity=.68*gd;$('galhead').style.opacity=gd;
  const e=0;
  cardPos.forEach((cp,k)=>{
    const tp=clamp((t-(38.6+k*.16))/.7);const sc=lerp(.55,1,eob(tp));
    let op=clamp(tp*2)*(1-sm(45.2,45.8,t));
    let tx=0,ty=0,s2=1,blur=0;
    if(k===CLICK){tx=(960-cp.cx)*e;ty=(540-cp.cy)*e;s2=1+.65*e;cp.el.style.zIndex=5}else{op*=1-.82*e;blur=e*5;cp.el.style.zIndex=1}
    cp.h=(cp.h||0)+((cp.hov?1:0)-(cp.h||0))*.2;cp.el.style.opacity=op;cp.el.style.pointerEvents=op>.6?'auto':'none';cp.el.style.transform=`translate(${tx}px,${ty}px) scale(${sc*s2*(1+.05*cp.h)})`;cp.el.style.filter=blur?`blur(${blur}px)`:'none';
  });
  // cursor
  const cp=cardPos[CLICK];const cu=eio(clamp((t-41.2)/1.1));
  const cx=lerp(1560,cp.cx+120,cu),cy=lerp(930,cp.cy+60,cu);
  const cur=$('cursor');cur.style.opacity=sm(41,41.4,t)*(1-sm(43,43.4,t));const press=(t>42.35&&t<42.55)?.85:1;
  cur.style.transform=`translate(${cx}px,${cy}px) scale(${press})`;
  const rg=$('ring');const rt2=clamp((t-42.4)/.6);rg.style.opacity=rt2>0&&rt2<1?(1-rt2):0;rg.style.transform=`translate(${cp.cx+120-10-rt2*30}px,${cp.cy+60-10-rt2*30}px) scale(${1+rt2*3})`;
  // end card
  const eo=sm(45.3,46.0,t);const ec=$('endc');ec.style.opacity=eo;
  ec.querySelector('.w').style.transform=`scale(${lerp(1.08,1,eio(clamp((t-45.3)/2)))})`;
  ec.querySelector('.l').style.width=(520*sm(45.9,46.9,t))+'px';
  ec.querySelector('.t').style.opacity=sm(46.3,47.1,t);ec.querySelector('.c').style.opacity=sm(46.8,47.4,t);
  $('wm').style.opacity=1-eo;
}

const PHOTO=Q.has('photo');
async function initPhoto(){
  cvs.style.display='none';$('photo').style.display='block';$('clock').style.display='none';
  const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});
  const [a,b,c]=await Promise.all(['assets/img1.png','assets/img2.png','assets/img3.png'].map(load));
  ['ph1','ph2','ph3'].forEach((id,k)=>$(id).src=['assets/img1.png','assets/img2.png','assets/img3.png'][k]);
  await Promise.all(['ph1','ph2','ph3'].map(id=>$(id).decode()));
  const crops=[[a,730,110,600,300],[b,0,60,560,280],[b,816,20,560,280],[c,430,100,600,300],[a,0,40,1376,688],[b,0,40,1376,688]];
  cardPos.forEach((cp,k)=>{const [im,sx,sy,sw,sh]=crops[k];const cv=document.createElement('canvas');cv.width=1120;cv.height=560;
    cv.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,1120,560);cp.el.querySelector('img').src=cv.toDataURL('image/jpeg',.92);
    cp.el.querySelector('.lb').innerHTML=`TRIGGER X<span>SITE 0${k+1} · DHAKA</span>`});
}
function updatePhoto(t){
  const jx=(k)=>Math.sin(t*1.3+k)*3,jy=(k)=>Math.cos(t*1.1+k)*2;
  const a=$('ph1'),b=$('ph2'),c=$('ph3');
  a.style.opacity=t<10.7?1:0;a.style.transformOrigin='72% 42%';a.style.transform=`translate(${jx(0)}px,${jy(0)}px) scale(${1.06+.16*clamp(t/10.7)})`;
  b.style.opacity=sm(9.3,10.6,t)*(t<19.7?1:0);b.style.transformOrigin='50% 64%';b.style.transform=`translate(${jx(1)}px,${jy(1)}px) scale(${1.02+.4*clamp((t-9.3)/10.4)})`;
  c.style.opacity=sm(18,19.6,t);c.style.transformOrigin='55% 40%';c.style.transform=`translate(${jx(2)}px,${jy(2)}px) scale(${1+.32*clamp((t-18)/20)})`;
  $('phdim').style.opacity=.12*sm(9,10,t)+.55*sm(26.4,28,t);
  const ft=$('finT');ft.style.opacity=sm(28,28.3,t)*(1-sm(37.6,38.3,t));ft.style.clipPath=`inset(0 ${100-100*sm(28,31.5,t)}% 0 0)`;
  $('cap').style.opacity=0;
}
window.frame=(t)=>{update(t);window.__droneUpdate&&window.__droneUpdate();if(PHOTO)updatePhoto(t);else composer.render();return true};
window.T=T;
// ================= website runtime (scroll-driven) =================
const T_HANDOFF=6.4;
function fit(){
  const s=Math.min(innerWidth/VW,innerHeight/VH),ox=(innerWidth-VW*s)/2,oy=(innerHeight-VH*s)/2;
  stage.style.width=VW+'px';stage.style.height=VH+'px';stage.classList.toggle('pt',PT);stage.classList.toggle('sm',!PT&&s<.62);
  stage.style.transform='translate('+ox+'px,'+oy+'px) scale('+s+')';
  const dpr=Math.min(devicePixelRatio||1,LOW?1:1.5),Wp=Math.round(VW*s*dpr),Hp=Math.round(VH*s*dpr);
  renderer.setSize(Wp,Hp,false);composer.setSize(Wp,Hp);cvs.style.width=VW+'px';cvs.style.height=VH+'px';
}
addEventListener('resize',()=>{if((innerWidth<innerHeight)!==PT)location.reload();else fit()});fit();
// project modal
const modal=document.createElement('div');modal.id='modal';
modal.innerHTML='<div class="mbox"><button id="mclose">&#10005;</button><img id="mimg"><div class="mhead"><div id="mn"></div><div><div id="mt"></div><div id="ml"></div></div></div><div id="mr"></div></div>';
stage.appendChild(modal);
const closeModal=()=>modal.classList.remove('on');
modal.addEventListener('click',e=>{if(e.target===modal||e.target.id==='mclose')closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
cardPos.forEach((cp,k)=>{const ai=gal[k];
  cp.el.addEventListener('mouseenter',()=>cp.hov=1);cp.el.addEventListener('mouseleave',()=>cp.hov=0);
  cp.el.addEventListener('click',()=>{const D=DET[ai];
    $('mimg').src=adCanvases[ai].toDataURL('image/jpeg',.92);
    $('mn').textContent=String(ai+1).padStart(2,'0');$('mt').textContent=NAMES[ai];$('ml').textContent=D.loc;
    $('mr').innerHTML=[['SIZE',D.size],['TYPE',D.type],['FACING',D.face],['DAILY REACH',D.reach]].map(r=>'<div><b>'+r[0]+'</b>'+r[1]+'</div>').join('');
    modal.classList.add('on')});
});
// ---- step navigation: one scroll / swipe = one stop (0 hero, 1-8 billboards, 9 finale, 10 gallery) ----
const _V=(x,y,z)=>new THREE.Vector3(x,y,z);
const BW=[30,22,22,22,22,22,22,22];
function stopPose(k){
  if(k===0)return{p:_V(-2.4,3.09,4.6),l:_V(8.6,6.8,-34),fov:52};
  if(k<=8){
    const bd=boards[k-1],s=bd.side,d=BW[k-1]*(PT?1.9:1.55),xc=s*2,yc=4.4,zc=bd.bz+d;
    const th=Math.atan2(bd.bx-xc,d)-s*(PT?0:14.5*Math.PI/180);
    return{p:_V(xc,yc,zc),l:_V(xc+Math.sin(th)*60,PT?bd.cy-9:yc+6.3,zc-Math.cos(th)*60),fov:PT?82:50};
  }
  const fz=PT?-412:-478;
  if(k===9)return{p:_V(0,34,fz),l:_V(0,FCY-1,FZ),fov:54};
  return{p:_V(14,29,fz+34),l:_V(-6,FCY-1,FZ),fov:54};
}
function sitePose(){
  const sp=Math.max(0,SPOS),k=Math.min(9,Math.floor(sp)),f=sp-k,A=k===0?window.__dronePose():stopPose(k),B=stopPose(k+1);window.__droneK=k===0?1-f:0;
  const pos=A.p.clone().lerp(B.p,f),look=A.l.clone().lerp(B.l,f),fov=lerp(A.fov,B.fov,f);
  pos.y+=Math.sin(Math.PI*f)*2.4;
  pos.x+=Math.sin(ANIM*.55)*.35;pos.y+=Math.sin(ANIM*.8)*.1;look.x+=Math.sin(ANIM*.4)*.6;
  return{pos,look,fov,rv:clamp(SPOS-1,0,7)};
}
window.__sitePose=sitePose;
let finStart=null,galStart=null;
function tsyn(p){
  let t;
  if(p<1)t=9.6;else if(p<8)t=lerp(9.6,26.4,(p-1)/7);else t=lerp(26.4,33,clamp(p-8));
  if(p>=8.95&&p<9.05){if(finStart==null)finStart=ANIM;const el=ANIM-finStart,orb=window.__orbLen||0;t=el<orb?33:Math.min(37.5,33+el-orb)}else if(p<8.5)finStart=null;
  if(p>=9.05)t=lerp(33,39,clamp((p-9.05)/.5));
  return t;
}
const ease=x=>x*x*x*(x*(x*6-15)+10);
let from=0,to=0,tA=-99,dur=3,pos0=0,lockUntil=0;
function go(dir){
  if(SPOS<0||modal.classList.contains('on'))return;
  const turning=ANIM<lockUntil&&dir===-Math.sign(to-from)&&(ANIM-tA)/dur>.18&&(ANIM-tA)/dur<.9;
  if(ANIM<lockUntil&&!turning)return;
  const k=Math.round(to)+dir;if(k<0||k>16)return;
  from=pos0;to=k;tA=ANIM;
  const a=Math.min(from,to),b=Math.max(from,to);
  dur=(a===0)?3.4:(a===7)?3.6:(a===8)?1.2:(a===9)?1.7:(a>=10)?.8:2.5;
  dur*=Math.max(.45,Math.min(1,Math.abs(k-from)));lockUntil=ANIM+dur+.45;
}
let wAcc=0,wT=0;
addEventListener('wheel',e=>{e.preventDefault();if(ANIM<lockUntil){wAcc=0;return}wAcc+=e.deltaY;if(Math.abs(wAcc)>40){go(wAcc>0?1:-1);wAcc=0}},{passive:false});
addEventListener('keydown',e=>{if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();go(1)}else if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(-1)}});
let ty0=null;
addEventListener('touchstart',e=>{ty0=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{e.preventDefault()},{passive:false});
addEventListener('touchend',e=>{if(ty0==null)return;const dy=ty0-e.changedTouches[0].clientY;ty0=null;if(Math.abs(dy)>40)go(dy>0?1:-1)},{passive:true});
await breathe();
// ===== night city: photo-textured Dhaka streets, real people, many billboard types (injected by make-site.mjs) =====
const DAY=false;
const HR=(()=>{let s=4242;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
// Surface detail has its own noise sequence so it never moves a building, vehicle or sign.
function surfaceNoise(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cvTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const loader=new THREE.TextureLoader();
const photo=(src)=>{const t=loader.load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const glow=(r,g,b)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b)});

const hs=new THREE.Scene();hs.fog=new THREE.FogExp2(new THREE.Color('#202736'),.0034);
const hcam=new THREE.PerspectiveCamera(68,VW/VH,.5,3000);
hs.add(new THREE.HemisphereLight(0x778cb2,0x503e31,1.14));
const moon=new THREE.DirectionalLight(0xd1dcff,.68);moon.position.set(-80,120,60);hs.add(moon);
// sky: deep blue-grey with the warm haze a big city throws up from below, thin cloud and a few stars
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},f:{value:hs.fog.color}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 f;uniform float t;varying vec3 p;
 float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 q){vec2 i=floor(q),k=fract(q);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),k.x),k.y);}
 float fb(vec2 q){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(q);q*=2.07;w*=.52;}return s;}
 void main(){vec3 d=normalize(p);float y=max(d.y,0.);
  vec3 col=mix(vec3(.016,.024,.044),vec3(.002,.004,.012),smoothstep(0.,.65,y));
  col+=vec3(.016,.025,.046)*exp(-y*7.);
  float c=smoothstep(.45,.85,fb(d.xz/(y+.18)*1.5+vec2(t*.005,0.)));col=mix(col,vec3(.016,.020,.032)+vec3(.014,.022,.040)*exp(-y*5.),c*.75);
  vec2 s=vec2(atan(d.z,d.x)*220.,d.y*330.);col+=vec3(.5)*step(.998,h(floor(s)))*smoothstep(.25,.65,y)*.32*(1.-c);
  // Reflected light from the city falls away toward the zenith.
  col+=vec3(.068,.029,.012)*exp(-y*8.)*(.55+.45*n(d.xz*5.));
  col=mix(f,col,smoothstep(-.035,.095,d.y));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
await breathe();
const dome=new THREE.Mesh(new THREE.SphereGeometry(1500,32,20),skyM);hs.add(dome);
// environment for reflections on paint, glass and wet asphalt: dark sky, warm horizon, lamps
{const es=new THREE.Scene();const sph=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:cvTex(64,256,q=>{const g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#05070f');g.addColorStop(.42,'#1a2234');g.addColorStop(.5,'#2e4060');g.addColorStop(.56,'#0e1118');g.addColorStop(1,'#040404');q.fillStyle=g;q.fillRect(0,0,64,256)})}));es.add(sph);
 for(let i=0;i<46;i++){const a=HR()*Math.PI*2,c=[[5,4.4,3.4],[6,7,9],[1.5,2.6,5],[2,3,6]][i%4],m=new THREE.Mesh(new THREE.SphereGeometry(1+HR()*1.6,8,6),glow(...c));m.position.set(Math.cos(a)*60,3+HR()*22,Math.sin(a)*60);es.add(m)}
 const pm=new THREE.PMREMGenerator(renderer);hs.environment=pm.fromScene(es,.02).texture;pm.dispose()}
{const g=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),new THREE.MeshBasicMaterial({color:0x191c23}));g.rotation.x=-Math.PI/2;g.position.y=-.2;hs.add(g)}

// the road: one long closed loop
// the road follows the real streets of Dhaka (OpenStreetMap data via OSRM, scaled 1:6): Gulshan-1, Gulshan-2, Banani 11, Mohakhali, Tejgaon, Farmgate, Karwan Bazar and back
const path=new THREE.CatmullRomCurve3([[1.5, -27.5], [1.7, -47.5], [1.4, -67.5], [0.3, -87.5], [-1.7, -107.5], [-4.7, -127.2], [-9.0, -146.8], [-14.8, -165.9], [-22.7, -184.3], [-33.2, -201.3], [-47.1, -215.7], [-64.1, -226.1], [-83.1, -232.3], [-102.9, -235.2], [-122.9, -236.2], [-143.0, -236.3], [-163.0, -235.8], [-183.0, -234.8], [-202.9, -232.6], [-222.3, -227.8], [-239.9, -218.4], [-253.9, -204.2], [-264.0, -187.0], [-271.1, -168.3], [-276.5, -149.0], [-280.9, -129.4], [-284.7, -109.8], [-288.1, -90.0], [-291.5, -70.3], [-294.9, -50.5], [-298.7, -30.9], [-303.6, -11.5], [-310.7, 7.2], [-321.0, 24.3], [-334.2, 39.4], [-349.1, 52.8], [-365.0, 65.0], [-381.3, 76.6], [-397.4, 88.5], [-412.7, 101.4], [-426.3, 116.1], [-437.5, 132.7], [-445.8, 150.9], [-451.7, 170.0], [-455.9, 189.6], [-459.0, 209.4], [-461.1, 229.3], [-462.7, 249.2], [-463.6, 269.2], [-463.9, 289.3], [-463.6, 309.3], [-462.7, 329.3], [-461.3, 349.3], [-459.3, 369.2], [-456.8, 389.1], [-453.2, 408.8], [-447.5, 428.0], [-440.0, 446.5], [-432.0, 464.9], [-423.9, 483.2], [-415.1, 501.2], [-404.9, 518.4], [-391.7, 533.4], [-373.9, 542.1], [-354.0, 542.1], [-334.8, 536.5], [-316.9, 527.6], [-300.0, 516.8], [-284.2, 504.5], [-269.5, 491.0], [-255.8, 476.4], [-242.9, 461.0], [-230.4, 445.4], [-218.0, 429.7], [-205.3, 414.2], [-192.4, 398.9], [-179.2, 383.8], [-166.2, 368.6], [-153.5, 353.1], [-141.8, 336.9], [-131.5, 319.7], [-123.5, 301.3], [-117.8, 282.1], [-113.5, 262.6], [-108.0, 243.3], [-99.0, 225.5], [-87.2, 209.3], [-74.4, 194.0], [-61.6, 178.5], [-49.4, 162.6], [-38.2, 146.0], [-28.4, 128.6], [-20.2, 110.4], [-13.6, 91.4], [-8.7, 72.0], [-5.1, 52.3], [-2.5, 32.5], [-0.6, 12.5], [0.7, -7.5]].map(a=>V(a[0],0,a[1])),true,'catmullrom',.5);
const NS=900,SP=[],ST=[];for(let i=0;i<NS;i++){SP.push(path.getPointAt(i/NS));ST.push(path.getTangentAt(i/NS))}
const nrm=t=>V(-t.z,0,t.x).normalize();
const BL=path.getLength();
function ribbon(off,wd,y,mat,dash){const pos=[],uv=[],idx=[];let n=0;for(let i=0;i<NS;i++){if(dash&&i%dash>=dash*.55)continue;const j=(i+1)%NS;
  [i,j].forEach((k,e)=>{const m=nrm(ST[k]),a=SP[k].clone().addScaledVector(m,off-wd/2),b=SP[k].clone().addScaledVector(m,off+wd/2),v=(i+e)/NS*BL/9;pos.push(a.x,y,a.z,b.x,y,b.z);uv.push(0,v,wd/9,v)});
  idx.push(n,n+2,n+1,n+1,n+2,n+3);n+=4}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=new THREE.Mesh(g,mat);o.material.side=THREE.DoubleSide;hs.add(o);return o}
const wet=!PT&&!window.__LOW;
let mirror=null;
const asphalt=cvTex(256,256,q=>{q.fillStyle='#8c8884';q.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=Math.floor(70+HR()*130);q.fillStyle=`rgba(${v},${v},${v},.8)`;q.fillRect(HR()*256,HR()*256,1+HR()*2.5,1+HR()*2.5)}for(let i=0;i<26;i++){q.fillStyle=`rgba(20,18,16,${HR()*.25})`;q.beginPath();q.ellipse(HR()*256,HR()*256,6+HR()*26,14+HR()*60,0,0,7);q.fill()}});
asphalt.wrapS=asphalt.wrapT=THREE.RepeatWrapping;
// A full carriageway in UV space. Repairs, tyre-polished wheel paths and
// coarse aggregate affect the reflection independently of the base colour.
const roadSurface=(()=>{
  const rand=surfaceNoise(804),size=LOW?256:512;
  const tex=cvTex(size,size,q=>{
    q.scale(size/512,size/512);
    q.fillStyle='#acacac';q.fillRect(0,0,512,512);
    for(let i=0;i<68;i++){
      const x=rand()*512,y=rand()*512,r=6+rand()*58,v=rand()<.48?52:232;
      for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
        const a=x+dx,b=y+dy;if(a+r<0||a-r>512||b+r<0||b-r>512)continue;
        const g=q.createRadialGradient(a,b,0,a,b,r);
        g.addColorStop(0,'rgba('+v+','+v+','+v+',.8)');g.addColorStop(1,'rgba('+v+','+v+','+v+',0)');
        q.fillStyle=g;q.fillRect(a-r,b-r,2*r,2*r);
      }
    }
    for(const lane of [-10.2,-4.2,4.2,10.2])for(const track of [-.87,.87]){
      const x=256+(lane+track)*512/30,g=q.createLinearGradient(x-10,0,x+10,0);
      g.addColorStop(0,'#14141400');g.addColorStop(.5,'#14141450');g.addColorStop(1,'#14141400');
      q.fillStyle=g;q.fillRect(x-10,0,20,512);
    }
    const data=q.getImageData(0,0,size,size);
    for(let i=0;i<data.data.length;i+=4){
      const v=data.data[i]+(rand()-.5)*65;
      data.data[i]=data.data[i+1]=data.data[i+2]=v;
    }
    q.putImageData(data,0,0);
  });
  tex.colorSpace=THREE.NoColorSpace;tex.wrapT=tex.wrapS=THREE.RepeatWrapping;
  tex.repeat.set(9/30,9/47);return tex;
})();
const roadM=new THREE.MeshStandardMaterial({
  color:0x444649,emissive:0x040508,map:asphalt,roughness:.76,roughnessMap:roadSurface,
  metalness:.08,envMapIntensity:.54,transparent:wet,opacity:wet?.84:1,depthWrite:!wet
});
if(!LOW){roadM.bumpMap=asphalt;roadM.bumpScale=.035}
const roadStrip=ribbon(0,30,0,roadM);
roadStrip.renderOrder=-1;
if(wet){
  // Restrict the planar reflection to the road footprint. Reflector uses local +Z.
  const surface=roadStrip.geometry.clone().rotateX(Math.PI/2);
  mirror=new Reflector(surface,{textureWidth:Math.round(VW*.4),textureHeight:Math.round(VH*.4),color:0x687586,clipBias:.003});
  mirror.material.side=THREE.DoubleSide;mirror.rotation.x=-Math.PI/2;mirror.position.y=-.08;hs.add(mirror);
}
const lineM=new THREE.MeshStandardMaterial({color:0xcac9bc,map:asphalt,roughness:.64});
ribbon(-1.3,.2,.04,lineM);ribbon(1.3,.2,.04,lineM);ribbon(-7,.22,.04,lineM,10);ribbon(7,.22,.04,lineM,10);ribbon(-13.4,.24,.04,lineM);ribbon(13.4,.24,.04,lineM);
const walkM=new THREE.MeshStandardMaterial({color:0x3a4049,emissive:0x030508,map:asphalt,roughness:.85});ribbon(-18.4,6,.3,walkM);ribbon(18.4,6,.3,walkM);

// instancing helpers
const inst=(g,m,c)=>{const o=new THREE.InstancedMesh(g,m,c);o.count=0;o.frustumCulled=false;hs.add(o);return o};
const _o=new THREE.Object3D(),_p=new THREE.Object3D();
const add=(mesh,x,y,z,ry,sx=1,sy=1,sz=1,color)=>{if(mesh.count>=mesh.instanceMatrix.count)return;_o.position.set(x,y,z);_o.rotation.set(0,ry,0);_o.scale.set(sx,sy,sz);_o.updateMatrix();if(color)mesh.setColorAt(mesh.count,color);mesh.setMatrixAt(mesh.count++,_o.matrix)};
// a part placed in the local frame of a parent matrix
const part=(mesh,M,x,y,z,sx=1,sy=1,sz=1,rz=0)=>{if(mesh.count>=mesh.instanceMatrix.count)return;_p.position.set(x,y,z);_p.rotation.set(0,0,rz);_p.scale.set(sx,sy,sz);_p.updateMatrix();_p.matrix.premultiply(M);mesh.setMatrixAt(mesh.count++,_p.matrix)};
const frameAt=(x,y,z,tx,tz)=>{const o=new THREE.Object3D();o.position.set(x,y,z);o.lookAt(tx,y,tz);o.updateMatrix();return o.matrix};
const box1=new THREE.BoxGeometry(1,1,1),quad=new THREE.PlaneGeometry(1,1);
const radial=(inner)=>cvTex(128,128,q=>{const gr=q.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,inner);gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,128,128)});

await breathe();
// ---------- buildings: modelled facades with a real room behind every window (interior mapping) ----------
// [wall colour, style 0 plaster / 1 brick / 2 glass office / 3 old concrete, bay width, floor height, share of rooms lit]
const STYLES=[['#6d727c',0,3.4,3.4,.36],['#3e3a3e',1,3.2,3.3,.34],['#1a2534',2,2.6,3.7,.30],['#464c56',3,3.6,3.4,.28],['#80868f',0,3.0,3.3,.32],['#2c3d48',2,2.2,3.6,.22]];
// Distant reflected skyline, filtered by the GPU as windows get smaller.
// The sample direction changes with the camera, independently of the room behind the glass.
const skylineGlass=cvTex(1024,256,q=>{
  const random=surfaceNoise(711);
  const sky=q.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#1e3554');sky.addColorStop(.53,'#64819a');sky.addColorStop(1,'#2c2829');
  q.fillStyle=sky;q.fillRect(0,0,1024,256);
  for(let x=0;x<1024;){
    const width=12+Math.floor(random()*38),top=46+Math.floor(random()*100);
    q.fillStyle=random()<.5?'#132133':'#263040';q.fillRect(x,top,width,256-top);
    for(let y=top+4;y<222;y+=6)for(let u=x+2;u<x+width-3;u+=5){
      if(random()>.24)continue;
      q.fillStyle=random()<.65?'#e3ac79':'#91b5c4';q.fillRect(u,y,3,3);
    }
    x+=width;
  }
});
skylineGlass.wrapS=THREE.RepeatWrapping;
function facadeMat(k){
  const [col,style,cw,ch,lit]=STYLES[k];
  const m=new THREE.MeshBasicMaterial({color:0xffffff});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uSkyline:{value:skylineGlass},uWall:{value:new THREE.Color(col)},uStyle:{value:style},uCell:{value:new THREE.Vector2(cw,ch)},uLit:{value:lit}});
    sh.vertexShader='varying vec3 vL,vNl,vRay,vSz,vWorldN;flat varying float vSeed;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 mat3 R=mat3(instanceMatrix[0].xyz/vSz.x,instanceMatrix[1].xyz/vSz.y,instanceMatrix[2].xyz/vSz.z);
 vec3 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 vL=position*vSz;vL.y+=vSz.y*.5;vNl=normal;vWorldN=R*normal;vRay=(wp-cameraPosition)*R;
 vSeed=fract(instanceMatrix[3].x*.1371+instanceMatrix[3].z*.0713);`);
    sh.fragmentShader=`uniform sampler2D uSkyline;uniform vec3 uWall;uniform float uStyle,uLit;uniform vec2 uCell;varying vec3 vL,vNl,vRay,vSz,vWorldN;flat varying float vSeed;
 float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`+sh.fragmentShader.replace('#include <opaque_fragment>',`
 {vec3 n=normalize(vNl);vec3 tint=diffuseColor.rgb;
 vec3 amb=vec3(.068,.083,.105);
 if(abs(n.y)>.5){
   vec2 edge=vSz.xz*.5-abs(vL.xz);
   float wear=vn(vL.xz*.46+vSeed*32.);
   float ao=.44+.56*smoothstep(.1,1.3,min(edge.x,edge.y));
   outgoingLight=vec3(.034,.041,.052)*tint*ao*(.54+.64*wear);
 }
 else{
  vec3 T=vec3(n.z,0.,-n.x);float wide=abs(n.x)>.5?vSz.z:vSz.x;
  float u=dot(vL,T)+wide*.5,y=vL.y;
  float cols=max(1.,floor(wide/uCell.x)),cw=wide/cols,ch=uCell.y;
  vec2 g=vec2(u/cw,(y-4.4)/ch),id=floor(g),f=fract(g);
  float face=dot(n,vec3(1.,0.,2.));float rnd=h21(id+vSeed*37.+face*5.3),r2=h21(id*1.7+vSeed*11.+face),r3=h21(vec2(id.y,vSeed*19.));
  bool office=uStyle>1.5&&uStyle<2.5;
  vec3 wall=uWall*tint;
  wall*=.82+.3*vn(vec2(u,y)*.35+vSeed*40.)-.16*vn(vec2(u*2.6,y*.22)+vSeed*9.);
  if(uStyle>.5&&uStyle<1.5){vec2 b=vec2(u/.62+.5*step(.5,fract(y/.5)),y/.25);vec2 bf=fract(b);float mortar=max(step(bf.x,.06),step(bf.y,.12));
   wall*=mix(.85+.3*h21(floor(b)),1.55,mortar*(1.-smoothstep(.15,.5,fwidth(b.x))));}
  // Vertical rain stains, a dark plinth and deep reveals below concrete slabs.
  float stains=vn(vec2(u*1.5,y*.085)+vSeed*31.);
  float weather=office?.07:(uStyle>2.5?.48:.29);
  wall*=1.-weather*smoothstep(.42,.86,stains);
  float sky=.56+.61*max(0.,dot(vWorldN,normalize(vec3(-.8,.3,.66))));
  float shopLight=.35+.65*vn(vec2(u*.18,vSeed*45.));
  vec3 light=amb*sky+vec3(.46,.28,.14)*shopLight*exp(-abs(y-4.)/6.);
  light*=.45+.55*smoothstep(0.,5.,y);
  float floorShadow=1.-smoothstep(.0,.22,1.-f.y);
  vec3 col=wall*light*(1.-.38*floorShadow);
  if(office)col=vec3(.011,.018,.026)*(.62+sky*.4);
  if(f.y<.065&&y>4.4)col=mix(col,light*vec3(.21,.22,.23),office?.24:.48);
  vec4 W=office?vec4(.03,.97,.1,.96):vec4(.17,.83,.27,.83);
  if(uStyle>2.5)W=vec4(.1,.9,.3,.8);
  float inside=step(W.x,f.x)*step(f.x,W.y)*step(W.z,f.y)*step(f.y,W.w)*step(0.,g.y)*step(4.4+(id.y+W.w)*ch,vSz.y-.22);
  float floorOn=step(.68,r3);
  float pair=h21(vec2(floor(id.x*.5)+face,id.y)+vSeed*49.);
  float litOn=step(rnd,office?(.032+uLit*1.85*floorOn):uLit*(.34+.65*pair));
  vec3 lamp=office?mix(vec3(.64,.83,1.),vec3(1.,.82,.61),step(.62,r3)):
    mix(vec3(1.,.61,.30),vec3(.74,.86,1.),step(.72,r2));
  float footprint=max(fwidth(g.x),fwidth(g.y));
  float far=smoothstep(.085,.32,footprint);
  float detail=1.-smoothstep(.018,.08,footprint);
  vec3 incoming=normalize(vRay);
  vec3 reflected=reflect(incoming,n);
  vec2 skyUV=vec2(dot(reflected,T)*.42+vSeed+face*.28,
    .43+reflected.y*.54+y*.0025);
  vec3 reflection=texture2D(uSkyline,skyUV).rgb;
  float grazing=pow(1.-clamp(-dot(incoming,n),0.,1.),3.);
  if(inside>.5){
   vec3 d=normalize(vec3(dot(vRay,T),vRay.y,-dot(vRay,n)));d.z=max(d.z,.04);
   vec3 S=vec3(cw,ch,3.6),p=vec3(f.x*cw,f.y*ch,0.);
   vec3 t3=vec3(d.x>0.?(S.x-p.x)/d.x:p.x/max(-d.x,1e-4),d.y>0.?(S.y-p.y)/d.y:p.y/max(-d.y,1e-4),S.z/d.z);
   float t=min(t3.x,min(t3.y,t3.z));vec3 q=p+d*t;
   vec3 room;
   if(t==t3.z){room=mix(vec3(.62,.55,.45),vec3(.35,.47,.52),step(.7,h21(id+3.1)))*.8;
     float fx=q.x/S.x,fy=q.y/S.y;
     if(fy<.34&&fx>.12&&fx<.12+.55*h21(id+7.))room*=.3;
     if(fy>.46&&fy<.72&&fx>.55&&fx<.8)room=mix(room,vec3(.2,.35,.6)+.4*h21(id+9.),.8);
     if(fy<.72&&abs(fx-.9)<.06)room*=.25;}
   else if(t==t3.y){room=d.y<0.?vec3(.26,.18,.12):vec3(.78,.76,.7);
     if(d.y>0.){float lampd=length((q.xz-vec2(S.x*.5,1.7))*vec2(office?.35:1.,1.));room+=vec3(3.4)*(1.-smoothstep(.12,.42,lampd));}}
   else room=vec3(.5,.45,.38)*(d.x>0.?1.:.82);
   float depthShade=1.-.34*clamp(q.z/S.z,0.,1.);
   vec3 inner=room*lamp*depthShade*(litOn>.5?.57*(.52+.9*h21(id+31.)):.009);
   if(h21(id+13.7)<(office?.18:.5)){float cx=(f.x-W.x)/(W.y-W.x);float open=h21(id+4.2)*.62;
     if(office){float bl=step(1.-h21(id+2.)*.8,(f.y-W.z)/(W.w-W.z));inner=mix(inner,lamp*(litOn>.5?.27:.009)*(.85+.15*detail*sin(f.y*160.)),bl);}
     else if(abs(cx-.5)>open*.5){vec3 cur=mix(vec3(.3,.3,.34),mix(vec3(.75,.7,.55),vec3(.18,.3,.42),step(.5,h21(id+8.8))),step(.33,h21(id+6.6)));
       inner=cur*lamp*(litOn>.5?.44:.014)*(.72+.28*detail*sin(cx*70.));}}
   vec3 glass=inner*(1.-grazing*.62)+reflection*(office?.26:.10)*(.82+r3*.24+grazing*1.4);
   glass+=vec3(.003,.006,.011);
   float fr=max(step(f.x,W.x+.025),max(step(W.y-.025,f.x),max(step(f.y,W.z+.03),step(W.w-.03,f.y))));
   fr=max(fr,step(abs(f.x-(W.x+W.y)*.5),.011));
   if(!office&&h21(id+21.)<.45)fr=max(fr,step(.86,fract((f.x-W.x)*cw*5.5))*.78*detail);
   vec3 frame=office?vec3(.007,.011,.016):light*mix(vec3(.23,.22,.20),vec3(.061,.059,.055),step(.45,vSeed));
   float recess=smoothstep(.0,.095,min(f.x-W.x,W.w-f.y));
   vec3 win=mix(glass,frame,fr*(1.-far))*(.58+.42*recess);
   col=mix(win,litOn>.5?lamp*(.12+.19*h21(id+31.)):vec3(.009,.013,.019),far);
  } else if(!office&&g.y>=0.&&f.x>W.x-.04&&f.x<W.y+.04){
    if(f.y>W.w&&f.y<W.w+.05)col*=1.24;
    if(f.y<W.z&&f.y>W.z-.11)col*=.52;
  }
  if(y<4.4){
    col=wall*light*.37;
    if(y>.35&&y<3.45&&f.x>.09&&f.x<.91)
      col=reflection*.11+lamp*.11*step(.68,rnd)*smoothstep(.18,3.5,y);
  }
  if(y>vSz.y-.45)col*=1.16;
  col*=.65+.35*smoothstep(0.,.5,min(u,wide-u));
  outgoingLight=col;
 }}
 #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'night-interior';
  return m}
const clear=(x,z,r)=>{for(let i=0;i<NS;i+=3){const dx=SP[i].x-x,dz=SP[i].z-z;if(dx*dx+dz*dz<(r+22)**2)return false}return true};
const roofs=[],taken=[],walls=[];
const BU=[.03,.105,.19,.33,.5,.575,.64,.8];
const FINP=path.getPointAt(.955);
// the eight prime sites: offset from the road, width, and the drone's shot of each
const SPEC=[
 {lat:22,w:24,dist:42,cl:3,y:13,ly:17,bl:.25},{lat:0,w:28,dist:40,cl:5,y:13,ly:16,bl:.12},{lat:20,w:22,dist:46,cl:4,y:17,ly:23,bl:.25},{lat:0,w:30,dist:38,cl:4,y:11.5,ly:11.8,bl:.12},
 {lat:31,w:24,dist:52,cl:5,y:19,ly:22,bl:.2},{lat:29,w:16,dist:52,cl:5,y:18,ly:22,bl:.2},{lat:20,w:13,dist:40,cl:4,y:14,ly:17,bl:.28},{lat:21,w:26,dist:42,cl:4,y:13,ly:17,bl:.27}];
const SIGHT=[],NOBUILD=[];
BU.forEach((u,i)=>{const S=SPEC[i],side=i%2?-1:1,p=path.getPointAt(u),t=path.getTangentAt(u),ac=nrm(t),bc=p.clone().addScaledVector(ac,side*S.lat);
  const eu=((u-S.dist*(PT?1.4:1)/BL)%1+1)%1,eye=path.getPointAt(eu).addScaledVector(nrm(path.getTangentAt(eu)),-side*(PT?-2:S.cl));
  for(const e of [-.66,-.33,0,.33,.66]){const end=bc.clone().addScaledVector(ac,e*S.w);for(let k=0;k<=14;k++)SIGHT.push(eye.clone().lerp(end,k/14))}
  // keep what stands behind the board low, so it reads against the sky
  for(const e of [-.9,0,.9]){const end=bc.clone().addScaledVector(ac,e*S.w);for(let k=1.2;k<2.7;k+=.15)NOBUILD.push(eye.clone().lerp(end,k))}});
// free standing LED video screens get their own clear spot
const LEDS=[[.118,1],[.335,-1],[.578,1],[.81,-1]];
LEDS.forEach(([u,side])=>{const p=path.getPointAt(u),m=nrm(path.getTangentAt(u));for(const o of [20,28,36])SIGHT.push(p.clone().addScaledVector(m,side*o))});
const blocks=(x,z,r)=>SIGHT.some(q=>(q.x-x)**2+(q.z-z)**2<(r+1.5)**2);
const behind=(x,z,r)=>NOBUILD.some(q=>(q.x-x)**2+(q.z-z)**2<(r+5)**2);
const FAC_M=STYLES.map((_,k)=>inst(box1,facadeMat(k),k===2||k===5?520:790));
const putB=(x,z,w,dp,h,ry,k)=>{const v=.75+HR()*.5,warm=HR();add(FAC_M[k],x,h/2,z,ry,w,h,dp,new THREE.Color(v*(1+warm*.08),v,v*(1.08-warm*.12)))};
const LAKE=(()=>{let ls=77;const LR=()=>{ls=(ls*1664525+1013904223)>>>0;return ls/4294967296};const u=.14,p=path.getPointAt(u),t=path.getTangentAt(u),c=p.clone().addScaledVector(nrm(t),88),ang=Math.atan2(t.x,t.z);
 for(const k of [-62,-31,0,31,62])taken.push([c.x+t.x*k,c.z+t.z*k,46]);
 // Broken vertical streaks of shoreline light, attenuated toward the middle.
 const tx=cvTex(512,256,q=>{
   q.fillStyle='#142334';q.fillRect(0,0,512,256);
   for(let i=0;i<90;i++){
     const x=LR()*512,shore=128*Math.sqrt(1-((x-256)/256)**2);
     const dir=LR()<.5?1:-1,edge=128-dir*shore,len=12+LR()*shore*.85;
     q.fillStyle=LR()<.54?'#ffbf74':'#a9cbff';
     for(let j=0;j<len;j++){
       const f=j/len;
       q.globalAlpha=(1-f)*(1-f)*LR()*.66;
       q.fillRect(x+(LR()-.5)*(5+f*30),edge+dir*j,1+LR()*7,1);
     }
   }
   q.globalAlpha=1;
 });
 const m=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({map:tx,color:0xbfd0ea}));m.rotation.x=-Math.PI/2;m.rotation.z=ang+Math.PI/2;m.scale.set(112,50,1);m.position.set(c.x,.18,c.z);hs.add(m);
 return{x:c.x,z:c.z,ang}})();
await breathe();
{const slab=inst(box1,new THREE.MeshStandardMaterial({color:0x8d8578,roughness:.9}),3600),rail=inst(box1,new THREE.MeshStandardMaterial({color:0x2c2a28,roughness:.4,metalness:.8}),9000),
  ac=inst(box1,new THREE.MeshStandardMaterial({color:0x8f939a,roughness:.6}),1600),shade=inst(box1,new THREE.MeshStandardMaterial({color:0x8a8e96,roughness:.85}),15000),cornice=inst(box1,new THREE.MeshStandardMaterial({color:0x767b85,roughness:.8}),1400),pipe=inst(box1,new THREE.MeshStandardMaterial({color:0x5c564d,roughness:.7}),1400);
 // The street-facing edge of each building sits on its local X axis.
 // Batch all profiles and recesses by material, even on stepped corner towers.
 const trim=inst(box1,new THREE.MeshStandardMaterial({color:0x847f77,roughness:.82}),5200);
 const inset=inst(box1,new THREE.MeshStandardMaterial({color:0x202934,roughness:.53,metalness:.28}),4200);
 const strip=inst(box1,glow(.73,.43,.21),600);
 const detailRand=surfaceNoise(371);
 function frontage(at,w,dp,h,glassy,fh,balc){
   const edge=w/2,accent=detailRand(),hand=detailRand()<.5?-1:1;
   const floors=Math.floor((h-4.4)/fh);
   if(floors<1)return;
   const z=dp*.37*hand;
   if(glassy){
     // Metal fins wrap the corner. Set-back bands separate groups of office floors.
     for(const sign of [-1,1]){
       at(inset,edge+.09,h*.5,sign*(dp/2-.38),.26,h,.76);
       at(trim,edge+.28,h*.5,sign*(dp/2-.12),.44,h,.19);
     }
     for(let floor=0;floor<=floors;floor+=accent<.5?3:4){
       const y=4.4+floor*fh;
       at(inset,edge+.1,y,0,.36,.52,dp+.12);
       at(trim,edge+.29,y+.21,0,.21,.095,dp+.28);
       for(const sign of [-1,1])at(inset,0,y,sign*(dp/2+.05),w,.52,.14);
     }
     if(accent>.64)at(strip,edge+.36,h/2+.9,z,.09,h-3,.08);
   }else{
     // A stairwell with a screened opening and a landing on each level.
     const width=Math.min(2.25,dp*.18),out=balc?1.22:.64;
     at(inset,edge+out/2,h/2,z,out,h,width);
     for(const sign of [-1,1])at(trim,edge+out*.52,h/2,z+sign*width*.5,out+.12,h,.18);
     for(let j=-1;j<=1;j++)at(trim,edge+out+.05,h/2,z+j*width*.24,.16,h,.095);
     for(let floor=0;floor<floors;floor++){
       const y=4.4+floor*fh;
       at(trim,edge+out,y,z,.22,.58,width);
       if(detailRand()<.36)at(strip,edge+out+.02,y+1.6,z,.055,.16,width*.85);
     }
     if(accent<.5){
       // Solid returns and vertical supports at the balcony corners.
       for(const sign of [-1,1])at(trim,edge+.23,h/2,sign*(dp/2-.25),.52,h,.45);
     }
   }
   // Plinth and shop columns meet the pavement.
   for(const sign of [-1,1])at(trim,edge+.24,2.14,sign*dp*.45,.62,4.28,.49);
   if(accent>.45)at(strip,edge+.55,3.95,-z*.5,.12,.065,dp*.43);
 }
 const place=(offMin,offSpan,count,hf,near)=>{let n=0,tries=0;while(n<count&&tries++<count*30){const i=Math.floor(HR()*NS),side=HR()<.5?-1:1,w=9+HR()*13,dp=9+HR()*13,off=offMin+Math.max(w,dp)*.5+HR()*offSpan;
   const p=SP[i].clone().addScaledVector(nrm(ST[i]),side*off),r=Math.max(w,dp)*.55;
   if(!clear(p.x,p.z,r-4)||blocks(p.x,p.z,r))continue;if(taken.some(q=>Math.hypot(p.x-q[0],p.z-q[1])<(r+q[2])*.9))continue;
   const open=Math.hypot(p.x-FINP.x,p.z-FINP.z)<112+r,low=open||behind(p.x,p.z,r),h=open?4.5+HR()*4:low?8+HR()*5:hf(),ry=Math.atan2(ST[i].x,ST[i].z),k=h>40?(HR()<.5?2:5):[0,1,3,4,0,4,2][Math.floor(HR()*7)];
   taken.push([p.x,p.z,r]);putB(p.x,p.z,w,dp,h,ry,k);roofs.push([p.x,h,p.z,w,dp,ry]);
   if(!low&&h>30&&HR()<.5){const h2=h+5+HR()*12;putB(p.x,p.z,w*.6,dp*.6,h2,ry,k);roofs.push([p.x,h2,p.z,w*.6,dp*.6,ry])}
   // an older, lower wing built against the tower, and on some a wide podium at its foot
   if(!low&&h>20&&HR()<.26){const cr=Math.cos(ry),sr=Math.sin(ry),sg=HR()<.5?-1:1,w2=w*(.5+HR()*.4),d2=dp*(.55+HR()*.4),h2=Math.max(7,h*(.25+HR()*.4)),ox=(HR()-.5)*w*.3,
     q={x:p.x+ox*cr+sr*sg*(dp/2+d2/2-1.2),z:p.z-ox*sr+cr*sg*(dp/2+d2/2-1.2)},r2=Math.max(w2,d2)*.55,k2=[0,1,3,4][Math.floor(HR()*4)];
     if(clear(q.x,q.z,r2-4)&&!blocks(q.x,q.z,r2)&&!taken.some(t=>Math.hypot(q.x-t[0],q.z-t[1])<(r2+t[2])*.7)){taken.push([q.x,q.z,r2*.6]);putB(q.x,q.z,w2,d2,h2,ry,k2);roofs.push([q.x,h2,q.z,w2,d2,ry])}}
   if(!low&&h>26&&HR()<.16&&clear(p.x,p.z,r*1.3-4)){putB(p.x,p.z,w*1.26,dp*1.26,5.5+HR()*5,ry,[0,1,3,4][Math.floor(HR()*4)])}
   if(near){walls.push({x:p.x,z:p.z,w,dp,h,ry,side,i});
     // depth on the street side: floor slabs, balconies with railings, air conditioners, drain pipes
     const c=Math.cos(ry),sn=Math.sin(ry),at=(m,lx,y,lz,sx,sy,sz)=>add(m,p.x+(side*lx)*c+lz*sn,y,p.z-(side*lx)*sn+lz*c,ry,sx,sy,sz);
     const glassy=k===2||k===5,fh=STYLES[k][3],balc=!glassy&&HR()<.6;
     frontage(at,w,dp,h,glassy,fh,balc);
     at(cornice,w/2+.2,h+.12,0,.55,.34,dp+.4);at(cornice,w/2+.5,4.15,0,1.05,.22,dp*.98);
     if(!glassy){const cols=Math.max(1,Math.floor(dp/STYLES[k][2])),cwp=dp/cols;
       for(let fl=0;4.4+(fl+.86)*fh<h-1.1;fl++)for(let c0=0;c0<cols;c0++){const z=side*(dp/2-(c0+.5)*cwp);at(shade,w/2+.22,4.4+(fl+.86)*fh,z,.46,.1,cwp*.76);at(shade,w/2+.08,4.4+(fl+.25)*fh,z,.18,.09,cwp*.72)}
       for(let y=4.4,f=0;y<h-1;y+=fh,f++){
        if(balc&&f>0){const bw=dp*(f%2?.62:.84),lz=(f%2?-1:1)*dp*.06;at(slab,w/2+.55,y,lz,1.1,.2,bw);at(rail,w/2+1.07,y+1.05,lz,.06,.07,bw);
          for(let z=-bw/2;z<=bw/2+.01;z+=bw/6)at(rail,w/2+1.07,y+.55,lz+z,.05,1,.05);for(const s of [-1,1])at(rail,w/2+.55,y+1.05,lz+s*bw/2,1.05,.06,.06)}
        else at(slab,w/2+.18,y,0,.36,.16,dp*1.01);
        if(HR()<.45){
          const unitZ=(HR()-.5)*dp*.86;
          at(ac,w/2+.36,y+.9,unitZ,.55,.62,.95);
          at(inset,w/2+.65,y+.9,unitZ,.045,.45,.68);
        }}
       for(const s of [-.47,.43])at(pipe,w/2+.14,h/2,s*dp,.14,h,.14)}
     else for(let z=-dp/2;z<=dp/2;z+=STYLES[k][2]*1.5)at(pipe,w/2+.22,h/2,z,.4,h,.12)}
   n++}};
 place(24,6,330,()=>HR()<.12?36+HR()*30:11+HR()*22,true);await breathe();
 place(44,60,420,()=>HR()<.14?48+HR()*55:12+HR()*28);await breathe();
 place(100,170,420,()=>HR()<.12?55+HR()*70:12+HR()*32);
}
{const pos=[],col=[];for(let i=0;i<4200;i++){const k=Math.floor(HR()*NS),nv=nrm(ST[k]),off=(HR()<.5?-1:1)*(26+HR()*HR()*240),p=SP[k].clone().addScaledVector(nv,off);
   if(!clear(p.x,p.z,-8))continue;pos.push(p.x+(HR()-.5)*14,.6+HR()*7,p.z+(HR()-.5)*14);const c=HR()<.55?[1.5,1.15,.7]:[.8,1.05,1.7];const v=.35+HR()*.85;col.push(c[0]*v,c[1]*v,c[2]*v)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 hs.add(new THREE.Points(g,new THREE.PointsMaterial({vertexColors:true,size:.53})))}
// Low-rise blocks fill the vacant lots beyond the main frontage. Use a spatial
// grid for clearance, and a separate seed so the hero flight stays reproducible.
{
  const rand=surfaceNoise(9051),lots=new Map(),cell=28;
  const key=(x,z)=>Math.floor(x/cell)*4096+Math.floor(z/cell);
  function occupy(x,z,r){
    const id=key(x,z);
    if(!lots.has(id))lots.set(id,[]);
    lots.get(id).push({x,z,r});
  }
  for(const [x,z,r] of taken)occupy(x,z,r);
  function vacant(x,z,r){
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const near=lots.get(key(x+a*cell,z+b*cell));
      if(near&&near.some(p=>(p.x-x)**2+(p.z-z)**2<(p.r+r+1)**2))return false;
    }
    return true;
  }
  const max=LOW?700:1250;
  for(let n=0,count=0;n<max*4&&count<max;n++){
    const i=Math.floor(rand()*NS),off=(rand()<.5?1:-1)*(62+rand()*287);
    const p=SP[i].clone().addScaledVector(nrm(ST[i]),off);
    const w=8+rand()*11,d=9+rand()*12,r=Math.hypot(w,d)/2;
    if(!vacant(p.x,p.z,r)||!clear(p.x,p.z,r+4)||blocks(p.x,p.z,r))continue;
    if(p.distanceTo(FINP)<126||Math.hypot(p.x-LAKE.x,p.z-LAKE.z)<115)continue;
    const k=[0,1,3,4][count%4],m=FAC_M[k];
    if(m.count>=m.instanceMatrix.count-4)continue;
    const h=4.7+STYLES[k][3]*(behind(p.x,p.z,r)?1:1+Math.floor(rand()*rand()*7));
    add(m,p.x,h*.5,p.z,Math.atan2(ST[i].x,ST[i].z),w,h,d,new THREE.Color(.65,.64,.64));
    occupy(p.x,p.z,r);count++;
  }
}
await breathe();
// rooftops: parapets, water tanks, plant, masts with red beacons
{const crown=inst(box1,glow(.3,.4,.66),500);
 const tank=inst(new THREE.CylinderGeometry(1,1,1.9,10),new THREE.MeshStandardMaterial({color:0x23262c,roughness:.6}),900),bx=inst(box1,new THREE.MeshStandardMaterial({color:0x37342f,roughness:.9}),9600),mast=inst(new THREE.CylinderGeometry(.07,.1,6,5),new THREE.MeshStandardMaterial({color:0x6a6e78}),400),bp=[];
 roofs.forEach(([x,h,z,w,dp,ry],i)=>{const c=Math.cos(ry),sn=Math.sin(ry),at=(m,lx,ly,lz,sx,sy,sz)=>add(m,x+lx*c+lz*sn,h+ly,z-lx*sn+lz*c,ry,sx,sy,sz);
  // Lift overruns, coping and screened plant break up the roof line.
  if(h>13&&i%3!==0){
    const rw=w*.34,rd=dp*.31,rh=h>38?3.6:2.55;
    at(bx,-w*.2,rh*.5,dp*.18,rw,rh,rd);
    at(bx,-w*.2,rh+.1,dp*.18,rw+.42,.20,rd+.42);
  }
  if(i%2===0){
    at(bx,w*.22,.17,-dp*.2,2.32,.34,2.32);
    at(tank,w*.22,1.28,-dp*.2,1,1,1);
  }
  if(h>52&&i%3!==0)for(const s of [-1,1]){at(crown,0,-.7,s*(dp*.5+.04),w+.12,.4,.16);at(crown,s*(w*.5+.04),-.7,0,.16,.4,dp+.12)}
  for(let k=0;k<2;k++)at(bx,(HR()-.5)*w*.6,.45,(HR()-.5)*dp*.6,.8+HR()*2,.9,.8+HR()*2);
  for(const s of [-1,1]){at(bx,0,.35,s*(dp*.5-.12),w,.7,.24);at(bx,s*(w*.5-.12),.35,0,.24,.7,dp)}
  if(h>34){at(mast,-w*.2,3,dp*.18,1,1,1);bp.push(x-w*.2*c+dp*.18*sn,h+6.05,z+w*.2*sn+dp*.18*c)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));hs.add(new THREE.Points(g,new THREE.PointsMaterial({color:new THREE.Color(2.2,.15,.1),size:.8})))}

await breathe();
// ---------- shop fronts: Bangla sign boards over real, lit shop interiors ----------
const inView=(i,side)=>BU.some((u,n)=>{const d=(u-i/NS)*BL;return SPEC[n].lat===0?d>-4&&d<14:side===(n%2?-1:1)&&d>-12&&d<54});
{const SIGNS=[['মিষ্টি ঘর','#7d1218'],['নিউ ফার্মেসি','#11512f'],['ফ্যাশন হাউজ','#1f2658'],['কাচ্চি ভাই ভাই','#6a3105'],['মোবাইল সেন্টার','#06476c'],['বই বিতান','#d8d2c4'],['ELECTRONICS','#15171c'],['রাজধানী ক্লথ','#5c0d30']];
 const meshes=SIGNS.map(([txt,col],n)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
   const draw=img=>{q.fillStyle='#0c0a08';q.fillRect(0,0,512,256);if(img){q.drawImage(img,0,80,512,176)}
     q.fillStyle=col;q.fillRect(0,0,512,80);const g=q.createLinearGradient(0,0,0,80);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(0,0,0,.28)');q.fillStyle=g;q.fillRect(0,0,512,80);
     q.fillStyle=n===5?'#14120f':'#f4efe4';q.font='700 48px "Nirmala UI","Segoe UI",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,256,43);
     q.fillStyle='#17140f';for(const x of [0,168,338,504])q.fillRect(x,80,8,176);q.fillRect(0,80,512,6);tex.needsUpdate=true};
   draw();const img=new Image();img.onload=()=>draw(img);img.src=`tex/shop${n%4}.jpg`;
   return inst(quad,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,color:new THREE.Color(.57,.56,.54)}),60)});
 const awning=inst(box1,new THREE.MeshStandardMaterial({color:0x2a2520,roughness:.8}),360);
 const shopShell=inst(box1,new THREE.MeshStandardMaterial({color:0x544c47,roughness:.88}),440);
 const spillPlane=new THREE.PlaneGeometry(1,1);spillPlane.rotateX(-Math.PI/2);
 const spill=inst(spillPlane,new THREE.MeshBasicMaterial({
   map:radial('rgba(255,255,255,.68)'),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false
 }),360);
 const cool=new THREE.Color(.086,.13,.17),amber=new THREE.Color(.25,.125,.045);
 let n=0;for(let i=0;i<NS;i+=5)for(const side of [-1,1]){if(HR()<.18)continue;const m=meshes[(n++*3+i)%8];
   const nv=nrm(ST[i]),p=SP[i].clone().addScaledVector(nv,side*23.2);if(!clear(p.x,p.z,0))continue;const ry=Math.atan2(-nv.x*side,-nv.z*side);add(m,p.x,2.5,p.z,ry,8.6,4.4,1);
   const back=p.clone().addScaledVector(nv,side*1.65);
   add(shopShell,back.x,2.47,back.z,ry,8.64,4.5,3.18);
   const apron=p.clone().addScaledVector(nv,-side*2.38);
   add(spill,apron.x,.324,apron.z,ry,10,1,8,n%3===0?cool:amber);
   const a=SP[i].clone().addScaledVector(nv,side*22.6);add(awning,a.x,4.75,a.z,ry,8.8,.18,1.3)}}

// ---------- street furniture: lamps with halos and light pools, wires, kerbs, median fence, trees ----------
const halo=(positions,color,size,opacity)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({map:radial('rgba(255,255,255,1)'),color,size,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;hs.add(m);return m};
const lampTops=[];
{const STEP=14,tops={'-1':[],'1':[]},poleM=new THREE.MeshStandardMaterial({color:0x3a3a3e,roughness:.45,metalness:.7});
 const poles=inst(new THREE.CylinderGeometry(.14,.24,11,8),poleM,200),arms=inst(box1,poleM,200),hSod=inst(box1,glow(2,1.75,1.35),100),hLed=inst(box1,glow(1.8,2,2.5),100);
 const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
 const poolMat=c=>new THREE.MeshBasicMaterial({map:radial(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.72});
 const pSod=inst(pg,poolMat('rgba(245,181,106,.47)'),100),pLed=inst(pg,poolMat('rgba(156,185,222,.39)'),100),ha=[],hb=[];
 for(let i=0;i<NS;i+=STEP)for(const side of [-1,1]){if(inView(i,side))continue;const nv=nrm(ST[i]),ry=Math.atan2(ST[i].x,ST[i].z),at=off=>SP[i].clone().addScaledVector(nv,side*off),sod=side<0;
   let q=at(15.8);add(poles,q.x,5.5,q.z,0);tops[side].push(q.clone().setY(10.2));lampTops.push({i,side,x:q.x,z:q.z,ry});
   q=at(14.2);add(arms,q.x,10.9,q.z,ry,3.4,.14,.14);q=at(12.6);add(sod?hSod:hLed,q.x,10.8,q.z,ry,1,.2,.45);(sod?ha:hb).push(q.x,10.65,q.z);
   q=at(10.5);add(sod?pSod:pLed,q.x,.13,q.z,ry,20,1,28)}
 halo(ha,new THREE.Color(.9,.76,.55),2.4,.16);halo(hb,new THREE.Color(.6,.72,1),2.2,.15);
 const wp=[];for(const side of [-1,1]){const T=tops[side];for(let i=0;i<T.length;i++){const a=T[i],b=T[(i+1)%T.length];if(a.distanceTo(b)>34)continue;for(const off of [0,-.5,-1.1,-1.8]){let prev=null;for(let s=0;s<=8;s++){const f=s/8,v=a.clone().lerp(b,f);v.y+=off-Math.sin(Math.PI*f)*(1-off*.35);if(prev)wp.push(prev.x,prev.y,prev.z,v.x,v.y,v.z);prev=v}}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));hs.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x060505})))}
{ // black and white kerb stones, concrete median with an iron fence
 const kerb=inst(box1,new THREE.MeshStandardMaterial({roughness:.75}),NS*2),post=inst(box1,new THREE.MeshStandardMaterial({color:0x4a4038,roughness:.4,metalness:.8}),NS*2),white=new THREE.Color(0x7c8088),dark=new THREE.Color(0x121110);
 for(let i=0;i<NS;i++){const nv=nrm(ST[i]),ry=Math.atan2(ST[i].x,ST[i].z),len=BL/NS*1.02;
  for(const s of [-1,1]){const q=SP[i].clone().addScaledVector(nv,s*15.25);add(kerb,q.x,.22,q.z,ry,.42,.45,len,i%2?white:dark)}
  add(post,SP[i].x,1.35,SP[i].z,ry,.1,1.25,.1)}
 const conc=new THREE.MeshStandardMaterial({color:0x4b505a,map:asphalt,roughness:.8});
 ribbon(0,.9,.75,conc);for(const s of [-.45,.45]){const pos=[],idx=[];for(let i=0;i<=NS;i++){const k=i%NS,q=SP[k].clone().addScaledVector(nrm(ST[k]),s);pos.push(q.x,0,q.z,q.x,.75,q.z);if(i<NS){const n=i*2;idx.push(n,n+2,n+1,n+1,n+2,n+3)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();conc.side=THREE.DoubleSide;hs.add(new THREE.Mesh(g,conc))}
 ribbon(0,.16,1.98,new THREE.MeshStandardMaterial({color:0x5a4c40,roughness:.35,metalness:.85}))}
{ // trees: layered leaf cards, not solid blobs
 const canopyRand=surfaceNoise(4982);
 const leafT=cvTex(256,256,q=>{for(let i=0;i<1500;i++){const a=HR()*7,r=Math.pow(HR(),.65)*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.82,v=HR();q.fillStyle=`rgb(${18+v*40},${30+v*52},${14+v*22})`;q.beginPath();q.ellipse(x,y,3+HR()*7,2+HR()*3,HR()*7,0,7);q.fill()}});
 const leaf=inst(quad,new THREE.MeshBasicMaterial({map:leafT,alphaTest:.5,side:THREE.DoubleSide}),2200),tk=inst(new THREE.CylinderGeometry(.14,.24,4,6),new THREE.MeshStandardMaterial({color:0x2e231b,roughness:1}),240);
 for(let n=0;n<230;n++){const i=Math.floor(n/230*NS+3)%NS,side=n%2?1:-1,p=SP[i].clone().addScaledVector(nrm(ST[i]),side*(19.6+HR()));if(inView(i,side))continue;
  const warm=side<0?new THREE.Color(.72,.78,.8):new THREE.Color(.55,.68,.92);
  const spread=.78+canopyRand()*.84,top=canopyRand()*1.65;
  const trunk=4.6+top;add(tk,p.x,trunk*.5,p.z,0,1,trunk/4,1);
  for(let j=0;j<7;j++){
    const r=(2+HR()*1.8)*spread;
    const dx=(HR()-.5)*3.36*spread,y=4+HR()*2.6+top,dz=(HR()-.5)*3.36*spread;
    add(leaf,p.x+dx,y,p.z+dz,HR()*Math.PI,r,r*(.7+canopyRand()*.53),1,
      warm.clone().multiplyScalar((.48+HR()*.42)*(.68+(y-4)*.19)));
  }}}

await breathe();
// ---------- people: photographed pedestrians, standing cards that turn to the camera ----------
const PN2=520,peopleT=photo('tex/people.webp');
const pGeo=new THREE.PlaneGeometry(1,1);pGeo.translate(0,.5,0);
const pWho=new Float32Array(PN2);for(let i=0;i<PN2;i++)pWho[i]=Math.floor(HR()*9);
pGeo.setAttribute('who',new THREE.InstancedBufferAttribute(pWho,1));
const pMat=new THREE.MeshBasicMaterial({map:peopleT,alphaTest:.5,side:THREE.DoubleSide,color:new THREE.Color(.7,.74,.85)});
pMat.onBeforeCompile=sh=>{sh.vertexShader='attribute float who;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.x=(vMapUv.x+who)/9.;')};
const folk=inst(pGeo,pMat,PN2);folk.count=PN2;
const PEOPLE=Array.from({length:PN2},(_,i)=>({side:i%2?1:-1,off:16.2+HR()*5.4,u:HR(),v:(.0005+HR()*.0008)*(HR()<.5?1:-1),ph:HR()*6,h:2.25+HR()*.35,flip:HR()<.5?-1:1}));
folk.visible=false;
function movePeople(){if(!folk.visible)return;PEOPLE.forEach((p,i)=>{const u=((p.u+p.v*ANIM)%1+1)%1,k=Math.floor(u*NS)%NS,k2=(k+1)%NS,f=u*NS-Math.floor(u*NS),a=SP[k],b=SP[k2],nv=nrm(ST[k]),bob=Math.abs(Math.sin(ANIM*5+p.ph))*.06;
  const x=a.x+(b.x-a.x)*f+nv.x*p.side*p.off,z=a.z+(b.z-a.z)*f+nv.z*p.side*p.off;
  _o.position.set(x,.3+bob,z);_o.rotation.set(0,Math.atan2(hcam.position.x-x,hcam.position.z-z),0);_o.scale.set(p.h*.42*p.flip,p.h,1);_o.updateMatrix();folk.setMatrixAt(i,_o.matrix)});
 folk.instanceMatrix.needsUpdate=true}

// ---------- shape helpers: smooth lofted bodies (cars, bus) and merged parts ----------
const merge=list=>{const pos=[],nor=[];for(const [geo,x=0,y=0,z=0,rx=0,ry=0,rz=0] of list){const g=geo.index?geo.toNonIndexed():geo.clone();if(!g.attributes.normal)g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return o};
const bx_=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
// stations along the length: [z, ...values]; smoothly resampled, each turned into a cross-section by ring()
function loft(st,ring,steps=30){
  const at=z=>{let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const a=st[i],b=st[i+1],p=st[Math.max(0,i-1)],q=st[Math.min(st.length-1,i+2)],h=b[0]-a[0],t=(z-a[0])/h;
    return a.map((_,k)=>{const m1=(b[k]-p[k])/(b[0]-p[0]||1)*h,m2=(q[k]-a[k])/(q[0]-a[0]||1)*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*b[k]+(t3-t2)*m2})};
  const pos=[],idx=[];let N=0;const z0=st[0][0],z1=st[st.length-1][0];
  for(let s=0;s<=steps;s++){const z=z0+(z1-z0)*s/steps,R=ring(at(z)),full=R.concat(R.slice(1,-1).reverse().map(p=>[-p[0],p[1]]));N=full.length;for(const p of full)pos.push(p[0],p[1],z)}
  for(let s=0;s<steps;s++)for(let k=0;k<N;k++){const a=s*N+k,b=s*N+(k+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c)}
  for(const [s,flip] of [[0,true],[steps,false]]){const base=pos.length/3;let cx=0,cy=0;for(let k=0;k<N;k++){cx+=pos[(s*N+k)*3];cy+=pos[(s*N+k)*3+1]}
    for(let k=0;k<N;k++)pos.push(pos[(s*N+k)*3],pos[(s*N+k)*3+1],pos[(s*N+k)*3+2]);pos.push(cx/N,cy/N,pos[s*N*3+2]);
    for(let k=0;k<N;k++){const a=base+k,b=base+(k+1)%N;flip?idx.push(base+N,b,a):idx.push(base+N,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// body section: sill, bulging door, shoulder line, bonnet / boot surface.   [z, halfWidth, bottom, belt, top]
const bodyRing=([,w,b,s,t])=>[[0,b],[w*.8,b],[w*.96,b+.09],[w,b+(s-b)*.5],[w*.99,s-.07],[w*.93,s],[w*.72,s+(t-s)*.75],[w*.4,t],[0,t+.012]];
// glass house: [z, halfWidth at belt, belt, halfWidth at roof, roof]
const cabRing=([,bw,by,tw,ty])=>[[0,by-.05],[bw,by-.04],[bw*.985,by+(ty-by)*.12],[(bw+tw*2)/3,by+(ty-by)*.72],[tw,ty-.045],[tw*.72,ty],[0,ty+.02]];
const roofRing=([,,,tw,ty])=>[[0,ty-.02],[tw*.8,ty-.015],[tw*1.015,ty-.035],[tw*.74,ty+.022],[0,ty+.045]];
function makeCar(o){
  const body=loft(o.body,bodyRing,22),cab=loft(o.cab,cabRing,14),n=o.cab.length;
  const roof=loft(o.cab.slice(1,n-1),roofRing,9);
  const front=o.body[o.body.length-1][0],rear=o.body[0][0],W=o.body[3][1],axle=o.axle,wy=.36;
  const pillars=[];for(const z of o.pillars){const s=o.cab.reduce((a,b)=>Math.abs(b[0]-z)<Math.abs(a[0]-z)?b:a);
    for(const side of [-1,1])pillars.push([bx_(.05,s[4]-s[2]-.05,.12),side*(s[1]+s[3])/2*.985,(s[2]+s[4])/2,z,0,0,side*Math.atan2(s[1]-s[3],s[4]-s[2])])}
  const paint=merge([[body],[roof],...pillars]);
  const arch=new THREE.TorusGeometry(.43,.07,4,9,Math.PI);
  const shut=[];for(const s of [-1,1])for(const z of [.86,-.12,-1.02])shut.push([bx_(.012,.46,.022),s*(W*.995),.66,z]);
  for(let g=0;g<3;g++)shut.push([bx_(W*.78,.022,.03),0,.6+g*.045,front+.012]);
  for(const s of [-1,1]){shut.push([bx_(.17,.028,.03),s*(W*1.0),o.mirrorY-.2,.2]);shut.push([bx_(.17,.028,.03),s*(W*1.0),o.mirrorY-.2,-.75])}
  const trim=merge([...shut,[bx_(.025,.2,.025),W*.45,o.cab[2][4]+.1,o.cab[1][0]+.1],[bx_(W*1.5,.2,.1),0,.46,front-.04],[bx_(W*1.15,.13,.07),0,.64,front-.01],[bx_(W*1.7,.18,.1),0,.46,rear+.04],[bx_(W*1.9,.13,axle*2-.95),0,.31,0],
    ...[-1,1].flatMap(s=>[[bx_(.2,.12,.24),s*(W+.1),o.mirrorY,o.mirrorZ],[bx_(.14,.04,.07),s*(W-.01),o.mirrorY-.05,o.mirrorZ],
      [arch,s*(W-.045),wy,axle,0,Math.PI/2,0],[arch,s*(W-.045),wy,-axle,0,Math.PI/2,0]])]);
  const chrome=merge([[bx_(.46,.12,.04),0,.5,front+.015],[bx_(.46,.12,.04),0,.66,rear-.015],[bx_(W*.9,.025,.04),0,.7,front],
    ...[-1,1].map(s=>[bx_(.025,.025,axle*1.5),s*(W*.995),o.body[3][3]-.045,-.1])]);
  const head=merge([-1,1].map(s=>[bx_(.34,.1,.09),s*W*.62,o.headY,front-.06,0,s*.28,0]));
  const tail=merge([-1,1].map(s=>[bx_(.38,.12,.09),s*W*.66,o.tailY,rear+.05,0,-s*.2,0]));
  return{paint,glass:cab,trim,chrome,head,tail,axle,track:W-.1,len:front}}
const SEDAN=makeCar({axle:1.45,pillars:[-.15],mirrorY:1.02,mirrorZ:.9,headY:.68,tailY:.9,
  body:[[-2.32,.6,.52,.84,.93],[-2.18,.84,.36,.94,1.05],[-1.55,.92,.28,.97,1.09],[-.4,.94,.27,.97,1.03],[.9,.93,.28,.93,1.0],[1.55,.92,.3,.84,.93],[2.14,.84,.34,.72,.8],[2.34,.6,.46,.6,.66]],
  cab:[[-1.6,.82,1.04,.6,1.08],[-.95,.85,1.0,.66,1.42],[-.25,.86,.98,.68,1.5],[.42,.85,.96,.65,1.43],[1.22,.8,.94,.62,.98]]});
const SUV=makeCar({axle:1.48,pillars:[-.75,.15],mirrorY:1.2,mirrorZ:.95,headY:.86,tailY:1.12,
  body:[[-2.3,.78,.56,1.1,1.14],[-2.18,.93,.42,1.14,1.2],[-1.4,.98,.36,1.14,1.19],[0,.99,.35,1.13,1.18],[1.15,.98,.36,1.08,1.14],[1.75,.96,.4,.98,1.08],[2.18,.9,.44,.86,.96],[2.34,.7,.55,.74,.82]],
  cab:[[-2.2,.87,1.17,.74,1.25],[-1.95,.9,1.15,.74,1.84],[-.4,.91,1.14,.76,1.9],[.5,.9,1.12,.73,1.82],[1.28,.86,1.1,.7,1.14]]});
const HATCH=makeCar({axle:1.22,pillars:[-.2],mirrorY:1.06,mirrorZ:.72,headY:.74,tailY:.96,
  body:[[-1.82,.68,.5,.98,1.02],[-1.7,.84,.36,1.02,1.08],[-1.1,.89,.3,1.0,1.06],[0,.9,.29,.98,1.03],[.75,.89,.3,.95,1.01],[1.25,.87,.33,.86,.95],[1.72,.8,.37,.74,.82],[1.9,.58,.48,.62,.68]],
  cab:[[-1.74,.8,1.06,.66,1.12],[-1.45,.83,1.03,.66,1.52],[-.3,.84,1.0,.68,1.6],[.32,.83,.99,.65,1.52],[1.02,.79,.97,.6,1.03]]});
// shared wheel: rounded tyre and five spoke alloy
const WHEEL=(()=>{const tyre=new THREE.TorusGeometry(.255,.115,7,13);tyre.rotateY(Math.PI/2);
  const disc=new THREE.CylinderGeometry(.075,.075,.2,8);disc.rotateZ(Math.PI/2);const lip=new THREE.TorusGeometry(.215,.025,3,13);lip.rotateY(Math.PI/2);
  const spokes=[0,1,2,3,4].map(k=>{const g=new THREE.BoxGeometry(.19,.2,.055);g.translate(0,.12,0);g.rotateX(k*Math.PI*2/5);return[g]});
  return{tyre,rim:merge([[disc],[lip],...spokes])}})();
// ---------- creatives: each brand's product is modelled and rendered with studio light, then laid out for any format ----------
const AD={};
if(location.search.includes('bake')){const studio=new THREE.Scene();studio.add(new THREE.Mesh(new THREE.SphereGeometry(50,20,12),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:0x404550})));
 [[0,30,20,40,10,6],[-34,8,18,8,36,3],[34,12,6,8,30,4],[0,6,-36,50,8,2],[16,-20,30,20,8,1]].forEach(([x,y,z,w,h,k])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)});
 const pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(studio,.02).texture;pm.dispose();
 const mat=(c,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.25,metalness:.1,clearcoat:.6},o));
 const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
 const rrect=(w,h,r,d,bev=.04)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
   const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:10});g.translate(0,0,-d/2);return g};
 const label=(text,bg,fg,w=512,h=256,size=120)=>cvTex(w,h,q=>{q.fillStyle=bg;q.fillRect(0,0,w,h);q.fillStyle=fg;q.font=`900 ${size}px Impact,"Arial Black"`;q.textAlign='center';q.textBaseline='middle';for(let k=0;k<2;k++)q.fillText(text,w*(k*.5+.25),h/2)});
 const shot=(grp,rx,ry,fit)=>{const sc=new THREE.Scene();sc.environment=env;sc.add(new THREE.HemisphereLight(0xffffff,0x222233,.7));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(3,5,4);sc.add(dl);
   const holder=new THREE.Group();holder.add(grp);holder.rotation.set(rx,ry,0);sc.add(holder);holder.updateMatrixWorld(true);
   const bb=new THREE.Box3().setFromObject(holder),c=bb.getCenter(V(0,0,0)),size=bb.getSize(V(0,0,0)),half=Math.max(size.x,size.y)*.5*fit;
   const cam=new THREE.OrthographicCamera(-half,half,half,-half,.1,100);cam.position.set(c.x,c.y,c.z+30);cam.lookAt(c);
   const N=640,rt=new THREE.WebGLRenderTarget(N,N,{samples:4});rt.texture.colorSpace=THREE.SRGBColorSpace;
   const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,cam);
   const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,px);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);rt.dispose();
   const cv=document.createElement('canvas');cv.width=cv.height=N;const q=cv.getContext('2d'),im=q.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);q.putImageData(im,0,0);return cv};
 const G=()=>new THREE.Group(),P=[];
 {const g=G(),m=mat(0xe30613,{metalness:.55,roughness:.18,clearcoat:1});for(const a of [Math.PI/4,-Math.PI/4])g.add(mesh(rrect(.75,3.6,.08,.6,.08),m,0,0,a>0?.02:0,0,0,a));P[0]=shot(g,-.18,-.42,1.04)}
 {const g=G(),screen=cvTex(256,512,q=>{const gr=q.createLinearGradient(0,0,256,512);gr.addColorStop(0,'#08143a');gr.addColorStop(.5,'#7b2ff7');gr.addColorStop(1,'#ff6a3d');q.fillStyle=gr;q.fillRect(0,0,256,512);for(let i=0;i<6;i++){q.strokeStyle=`rgba(255,255,255,${.5-i*.07})`;q.lineWidth=8;q.beginPath();q.arc(210,430,60+i*45,3,4.9);q.stroke()}q.fillStyle='#fff';q.font='300 64px "Segoe UI"';q.textAlign='center';q.fillText('9:41',128,110)});
   for(const [x,z,ry,front] of [[-.55,-.35,.35,false],[.45,.2,-.2,true]]){const ph=G();ph.add(mesh(rrect(1.55,3.2,.24,.14),mat(0x1a1c22,{metalness:.9,roughness:.2})));
     if(front)ph.add(mesh(new THREE.PlaneGeometry(1.44,3.08),new THREE.MeshBasicMaterial({map:screen}),0,0,.116));
     else{ph.add(mesh(rrect(.62,.72,.14,.06),mat(0x0c0d10),-.36,1.05,.13));for(const y of [1.22,.9])ph.add(mesh(new THREE.CylinderGeometry(.13,.13,.08,24),mat(0x05060a,{metalness:1,roughness:.05}),-.36,y,.2,Math.PI/2))}
     ph.position.set(x,0,z);ph.rotation.y=ry;ph.rotation.z=front?-.06:.1;g.add(ph)}P[1]=shot(g,-.06,-.12,1.05)}
 {const g=G(),prof=[[0,-1.9],[.55,-1.9],[.66,-1.75],[.68,-1.0],[.6,-.55],[.68,-.1],[.68,.5],[.56,.95],[.3,1.35],[.23,1.55],[.23,1.8],[0,1.8]].map(a=>new THREE.Vector2(a[0],a[1]));
   g.add(mesh(new THREE.LatheGeometry(prof,48),mat(0x0f8f4a,{roughness:.06,metalness:.35,clearcoat:1})));
   g.add(mesh(new THREE.CylinderGeometry(.695,.695,.9,48,1,true),mat(0xffffff,{map:label('RIVA','#fff6d8','#0a6b38',1024,256,150),roughness:.4}),0,.2,0,0,-Math.PI*.6,0));
   g.add(mesh(new THREE.CylinderGeometry(.27,.27,.28,32),mat(0xffd21f,{metalness:.7}),0,1.9,0));
   for(let i=0;i<150;i++){const a=HR()*Math.PI*2,y=-1.7+HR()*2.9,r=y>.7?.56-(y-.7)*.4:.69;g.add(mesh(new THREE.SphereGeometry(.014+HR()*.03,8,6),mat(0xe8fff4,{roughness:0,metalness:.6}),Math.cos(a)*r,y,Math.sin(a)*r))}
   P[2]=shot(g,.1,.35,1.06)}
 {const g=G(),dark=mat(0x16171b,{metalness:.7,roughness:.25}),red=mat(0xff5a1f,{metalness:.4}),pad=mat(0x0b0b0d,{roughness:.8,clearcoat:0});
   g.add(mesh(new THREE.TorusGeometry(1.35,.13,18,60,Math.PI),dark,0,.1,0));g.add(mesh(new THREE.TorusGeometry(1.35,.17,18,40,Math.PI*.55),pad,0,.04,0,0,0,Math.PI*.225));
   for(const s of [-1,1]){g.add(mesh(new THREE.CylinderGeometry(.72,.72,.45,48),dark,s*1.38,-.45,0,0,0,Math.PI/2));g.add(mesh(new THREE.CylinderGeometry(.5,.5,.1,48),red,s*1.66,-.45,0,0,0,Math.PI/2));
     g.add(mesh(new THREE.TorusGeometry(.5,.22,18,40),pad,s*1.1,-.45,0,0,Math.PI/2,0))}P[3]=shot(g,.18,-.55,1.04)}
 {const g=G();g.add(mesh(rrect(1.7,2.1,.28,.7,.1),mat(0xff7fb0,{roughness:.03,metalness:.45,clearcoat:1})));g.add(mesh(new THREE.PlaneGeometry(1.2,1.2),mat(0xffffff,{map:cvTex(256,256,q=>{q.fillStyle='#fff0f4';q.fillRect(0,0,256,256);q.fillStyle='#8a1450';q.textAlign='center';q.font='700 62px Georgia';q.fillText('AURA',128,132);q.font='400 20px Georgia';q.fillText('EAU DE PARFUM',128,170)}),roughness:.35}),0,-.1,.47));
   g.add(mesh(new THREE.CylinderGeometry(.24,.24,.3,32),mat(0xd8b35a,{metalness:1,roughness:.2}),0,1.32,0));g.add(mesh(new THREE.CylinderGeometry(.5,.5,.62,40),mat(0xe7c46b,{metalness:1,roughness:.12}),0,1.76,0));P[4]=shot(g,.05,-.3,1.1)}
 {const g=G(),C=SEDAN;
   g.add(mesh(C.paint,mat(0xd0101c,{metalness:.65,roughness:.16,clearcoat:1})));g.add(mesh(C.glass,mat(0x0a1018,{metalness:1,roughness:.04})));g.add(mesh(C.trim,mat(0x0c0c0e,{roughness:.6})));g.add(mesh(C.chrome,mat(0xdfe3ea,{metalness:1,roughness:.15})));
   g.add(mesh(C.head,new THREE.MeshBasicMaterial({color:0xffffff})));g.add(mesh(C.tail,new THREE.MeshBasicMaterial({color:0xff2010})));
   for(const sx of [-1,1])for(const sz of [-1,1]){g.add(mesh(WHEEL.tyre,mat(0x0a0a0a,{roughness:.9,clearcoat:0}),sx*C.track,.36,sz*C.axle));g.add(mesh(WHEEL.rim,mat(0xcfd4dc,{metalness:1,roughness:.22}),sx*(C.track+.02),.36,sz*C.axle))}
   P[5]=shot(g,.16,.92,1.02)}
 {const g=G();g.add(mesh(new THREE.CylinderGeometry(.85,.85,2.8,56,1,true),mat(0xffffff,{map:label('VOLT','#101010','#ffd400',1024,512,190),metalness:.7,roughness:.25}),0,0,0,0,-Math.PI*.58,0));
   const al=mat(0xd9dde3,{metalness:1,roughness:.22});g.add(mesh(new THREE.CylinderGeometry(.72,.85,.18,56),al,0,1.49,0));g.add(mesh(new THREE.CylinderGeometry(.85,.74,.18,56),al,0,-1.49,0));g.add(mesh(new THREE.TorusGeometry(.7,.045,12,48),al,0,1.59,0,Math.PI/2));
   g.rotation.z=-.22;P[6]=shot(g,.22,.25,1.05)}
 {const g=G(),st=mat(0xcfd2d8,{metalness:1,roughness:.18}),gold=mat(0xd9b25c,{metalness:1,roughness:.2});
   g.add(mesh(new THREE.CylinderGeometry(1.18,1.18,.36,64),st,0,0,0,Math.PI/2));g.add(mesh(new THREE.TorusGeometry(1.12,.1,18,72),gold,0,0,.18));g.add(mesh(new THREE.CircleGeometry(1.05,64),mat(0x0b1e44,{metalness:.6,roughness:.3}),0,0,.2));
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.add(mesh(bx_(.05,i%3?.14:.24,.03),gold,Math.sin(a)*.87,Math.cos(a)*.87,.23,0,0,-a))}
   for(const [len,wd,a] of [[.56,.075,-1.05],[.82,.05,1.05]])g.add(mesh(bx_(wd,len,.025),st,Math.sin(a)*len/2,Math.cos(a)*len/2,.27,0,0,-a));
   g.add(mesh(new THREE.CylinderGeometry(.16,.16,.22,24),gold,1.27,0,0,0,0,Math.PI/2));
   for(const s of [-1,1])for(let i=0;i<4;i++)g.add(mesh(rrect(1.0,.34,.06,.18),mat(0x6b4326,{roughness:.55,clearcoat:.2}),0,s*(1.28+i*.36),-.06-i*i*.07,s*i*.2));P[7]=shot(g,-.12,-.38,1.02)}
 P[8]=P[0];AD.P=P;window.__bake=P.slice(0,8).map(c=>c.toDataURL('image/webp',.92))}
else{AD.P=await Promise.all([0,1,2,3,4,5,6,7].map(i=>new Promise(res=>{const im=new Image();im.onload=im.onerror=()=>res(im);im.src='tex/prod'+i+'.webp'})));AD.P[8]=AD.P[0]}
// [background a, background b, ink, accent, brand, line, Bangla line]
const BRAND=[['#12020a','#8d0016','#ffffff','#ff2433','TRIGGER X','OWN THE SKYLINE','আপনার ব্র্যান্ড, সবার চোখে'],
 ['#0a1a55','#2457ff','#ffffff','#6ff0ff','NOVA','SEE THE NIGHT','রাতও হবে দিনের মতো'],['#ffcf1a','#ffe978','#0a4d29','#e0301e','RIVA','FRESH EVERY SIP','ঠান্ডা সতেজ স্বাদ'],
 ['#e23a00','#ff9a1f','#ffffff','#1a0a02','KAIRO','FEEL EVERY BEAT','প্রতিটা সুর, স্পষ্ট'],['#f7d4e4','#fff5f9','#6a0f3e','#d9327a','AURA','THE NEW FRAGRANCE','নতুন সুবাস'],
 ['#eef0f3','#c9ced8','#101216','#e30613','APEX','DRIVE THE CITY','শহর এবার আপনার'],['#ffd400','#ffb000','#0c0c0c','#d01010','VOLT','POWER ALL NIGHT','সারারাত চার্জ'],
 ['#050b1c','#173060','#ffffff','#e0b862','ZENITH','TIME, PERFECTED','সময়ের সেরা সঙ্গী'],['#0a0a0a','#5a0000','#ffffff','#ff2433','ORBIT','BEYOND LIMITS','সীমার বাইরে']];
function creative(cv,i,w,h){
  cv.width=w;cv.height=h;const q=cv.getContext('2d'),[a,b,ink,acc,name,line,bn]=BRAND[i],tall=h>w*1.15,img=AD.P[i];
  const gr=q.createLinearGradient(0,0,tall?0:w,tall?h:h*.4);gr.addColorStop(0,a);gr.addColorStop(1,b);q.fillStyle=gr;q.fillRect(0,0,w,h);
  const px=tall?w/2:w*.76,py=tall?h*.64:h*.5,ps=tall?Math.min(w*1.18,h*.62):Math.min(h*1.12,w*.52);
  const hl=q.createRadialGradient(px,py,0,px,py,ps*.75);hl.addColorStop(0,'rgba(255,255,255,.45)');hl.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=hl;q.fillRect(0,0,w,h);
  q.save();q.globalAlpha=.55;q.fillStyle=acc;q.beginPath();if(tall){q.moveTo(0,h*.9);q.lineTo(w,h*.8);q.lineTo(w,h);q.lineTo(0,h)}else{q.moveTo(w*.9,0);q.lineTo(w,0);q.lineTo(w*.86,h);q.lineTo(w*.76,h)}q.fill();q.restore();
  q.save();q.shadowColor='rgba(0,0,0,.45)';q.shadowBlur=ps*.06;q.shadowOffsetY=ps*.035;q.drawImage(img,px-ps/2,py-ps/2,ps,ps);q.restore();
  if(w>h*4){const F2='Impact,"Arial Black",sans-serif',B2='"Nirmala UI","Segoe UI",sans-serif';q.fillStyle=ink;q.textBaseline='alphabetic';q.textAlign='left';
    q.font=`900 ${Math.round(h*.7)}px ${F2}`;q.fillText(name,w*.025,h*.76);const nx=w*.045+q.measureText(name).width,room=w*.66-nx;
    const line2=(t,s,y,wt)=>{q.font=`${wt} ${s}px ${B2}`;const m=q.measureText(t).width;if(m>room)q.font=`${wt} ${Math.floor(s*room/m)}px ${B2}`;q.fillText(t,nx,y)};line2(line,Math.round(h*.27),h*.43,800);line2(bn,Math.round(h*.25),h*.77,700);return cv}
  const x=tall?w/2:w*.05,maxW=tall?w*.9:w*.52;q.textAlign=tall?'center':'left';q.textBaseline='alphabetic';
  const fit=(txt,size,font,weight)=>{q.font=`${weight} ${size}px ${font}`;const m=q.measureText(txt).width;if(m<=maxW)return size;const s=Math.floor(size*maxW/m);q.font=`${weight} ${s}px ${font}`;return s};
  const F='Impact,"Arial Black",sans-serif',B='"Nirmala UI","Segoe UI",sans-serif';
  const ns=fit(name,Math.round(tall?h*.13:h*.4),F,900),ny=tall?h*.17:h*.5;q.fillStyle=ink;q.fillText(name,x,ny);
  const bw=Math.min(q.measureText(name).width,maxW)*.45;q.fillStyle=acc;q.fillRect(tall?x-bw/2:x,ny+ns*.12,bw,Math.max(4,h*.016));
  q.fillStyle=ink;fit(line,Math.round(tall?h*.036:h*.1),B,700);const ly=ny+ns*.12+(tall?h*.062:h*.16);q.fillText(line,x,ly);
  fit(bn,Math.round(tall?h*.033:h*.088),B,600);q.fillText(bn,x,ly+(tall?h*.047:h*.13));
  q.globalAlpha=.75;q.font=`700 ${Math.round(tall?h*.018:h*.045)}px "Segoe UI"`;q.textAlign='right';q.fillText('trigger-X  ·  triggerxbd.com',w-w*.03,h-h*.03);q.globalAlpha=1;
  return cv}
const adArt=(i,w,h)=>{const t=new THREE.CanvasTexture(creative(document.createElement('canvas'),i,w,h));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
// the shared textures (billboards, LED screens, gallery cards) all take the new artwork
for(let i=0;i<9;i++){creative(adCanvases[i],i,1024,512);adTex[i].needsUpdate=true}
document.querySelectorAll('#cards .card img').forEach((img,k)=>{img.src=adCanvases[k+1].toDataURL('image/jpeg',.9);const s=img.parentElement.querySelector('.lb span');if(s)s.textContent=s.textContent.replace(/\d+\s*×\s*\d+ FT/,DET[k+1].size.replace(/ × /,'×'))});

await breathe();
// ======================= BILLBOARDS =======================
const black=new THREE.MeshStandardMaterial({color:0x0a0a0c,roughness:.5,metalness:.6});
const steel=new THREE.MeshStandardMaterial({color:0x8b8d94,emissive:0x1c1c20,roughness:.38,metalness:.85,envMapIntensity:1.4});
// printed vinyl lit from the lamps above it
const adMat=(tex,gain=1)=>{const m=new THREE.MeshBasicMaterial({map:tex,toneMapped:false,fog:false,color:new THREE.Color(gain,gain,gain)});
  m.onBeforeCompile=sh=>{sh.vertexShader='varying float vH;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vH=uv.y;');
    sh.fragmentShader='varying float vH;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight*=mix(.86,1.08,pow(vH,1.7));
 {vec2 g=vMapUv*vec2(300.,150.);float aa=max(fwidth(g.x),fwidth(g.y));float dm=smoothstep(.52,.3,length(fract(g)-.5));outgoingLight*=mix(mix(.62,1.12,dm),1.,smoothstep(.3,.8,aa));}
 #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'vinyl';return m};
const beam=inst(box1,steel,4200),lampBox=inst(box1,glow(1.35,1.35,1.5),700),lampGlow=[];
// lattice truss between two points of a panel (local frame)
function truss(M,x0,y0,x1,y1,z,w=.55){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx),nx=-dy/L*w/2,ny=dx/L*w/2,cx=(x0+x1)/2,cy=(y0+y1)/2;
  part(beam,M,cx+nx,cy+ny,z,L,.1,.1,a);part(beam,M,cx-nx,cy-ny,z,L,.1,.1,a);
  const n=Math.max(2,Math.round(L/1.6));for(let k=0;k<n;k++){const f=(k+.5)/n;part(beam,M,x0+dx*f,y0+dy*f,z,Math.hypot(L/n,w),.06,.06,a+(k%2?1:-1)*Math.atan2(w,L/n))}}
// steel frame round a w x h face centred on the local origin, with flood lamps on arms
function steelFrame(M,w,h,lamps,toWorld=true){
  truss(M,-w/2-.4,h/2+.35,w/2+.4,h/2+.35,-.1);truss(M,-w/2-.4,-h/2-.35,w/2+.4,-h/2-.35,-.1);
  truss(M,-w/2-.35,-h/2,-w/2-.35,h/2,-.1);truss(M,w/2+.35,-h/2,w/2+.35,h/2,-.1);
  part(beam,M,0,-h/2-1,1,w+1,.12,1.2);for(let x=-w/2;x<=w/2;x+=2.4)part(beam,M,x,-h/2-.55,1.55,.07,.9,.07);part(beam,M,0,-h/2-.12,1.55,w+1,.07,.07);
  for(let k=0;k<lamps;k++){const x=-w/2+(k+.5)*w/lamps;part(beam,M,x,h/2+1,.75,.08,.08,1.9);part(beam,M,x,h/2+.7,-.05,.08,.7,.08);part(lampBox,M,x,h/2+.95,1.75,.85,.22,.4);
    if(toWorld)lampGlow.push(...V(x,h/2+.9,1.9).applyMatrix4(M).toArray())}}
const frameM=inst(box1,black,520);
// ---- 1. the eight prime sites: a different billboard format at every stop ----
const NAMEP=['Gulshan Avenue @ Gulshan 1 Circle','Gulshan Avenue @ Gulshan 2 Circle','Banani Road 11 @ Kemal Ataturk Ave','Mohakhali Flyover @ Airport Rd','Tejgaon Link Rd @ Tejgaon','Farmgate @ Kazi Nazrul Ave','Karwan Bazar @ Kazi Nazrul Ave','Shahbag @ Mymensingh Rd'];
const BB=BU.map((u,i)=>{const side=i%2?-1:1,p=path.getPointAt(u),t=path.getTangentAt(u),pos=p.clone().addScaledVector(nrm(t),side*SPEC[i].lat),back=p.clone().addScaledVector(t,-SPEC[i].dist-6);
  return{u,side,pos,p,t,back,name:NAMEP[i],cy:SPEC[i].ly,w:SPEC[i].w,edge:p.clone().addScaledVector(nrm(t),side*(SPEC[i].lat-SPEC[i].w/2))}});
const BH=[12.5,8.4,11.5,4.9,11,31,19,11.5],BCY=[18,18,24,12.2,24,22.5,17.5,17.5],BWD=[24,28,22,30,24,16,13,26];
{const soft=radial('rgba(255,255,255,1)');BB.forEach((b,i)=>{const c=V(b.pos.x,BCY[i],b.pos.z),eye=b.p.clone().addScaledVector(b.t,-SPEC[i].dist).setY(SPEC[i].y);
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:new THREE.Color(BRAND[i][i===4||i===5?3:1]).lerp(new THREE.Color(.5,.65,1),.25),transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
   s.position.copy(c).addScaledVector(c.clone().sub(eye).normalize(),5);s.scale.set(BWD[i]*2.1,BH[i]*2.2+8,1);hs.add(s)})}
const face_=(M,tex,w,h,x=0,y=0,z=0,gain=1)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),adMat(tex,gain*.87));f.applyMatrix4(M);f.translateX(x);f.translateY(y);f.translateZ(z);hs.add(f);return f};
const mesh_=(g,m,M,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m),l=new THREE.Object3D();l.position.set(x,y,z);l.rotation.set(rx,ry,rz);l.updateMatrix();o.applyMatrix4(l.matrix.premultiply(M));hs.add(o);return o};
const siteConc=new THREE.MeshStandardMaterial({color:0x6e675c,roughness:.85}),redGlow=glow(1.5,2.1,3.4),spin=[];
const tagT=cvTex(448,72,q=>{q.fillStyle='#e8e8ec';q.font='900 44px "Arial Black",Impact';q.textAlign='right';q.textBaseline='middle';q.fillText('TRIGGER ✕',440,38)});
const tag_=(M,w,y,z=.3)=>mesh_(new THREE.PlaneGeometry(6.4,1),new THREE.MeshBasicMaterial({map:tagT,transparent:true}),M,w/2-3.4,y,z);
// [0] curved 3D LED screen with the X bursting out of it
{const b=BB[0],M=frameAt(b.pos.x,18,b.pos.z,b.back.x,b.back.z),R=20,th=1.28,h=12.5;
 const arc=(r,hh,mat,y)=>mesh_(new THREE.CylinderGeometry(r,r,hh,56,1,true,-th/2,th),mat,M,0,y,-R);
 arc(R,h,adMat(adArt(0,1536,768),.84),0);
 const dark=black.clone();dark.side=THREE.DoubleSide;arc(R-.7,h+.6,dark,0);arc(R+.05,.45,dark,h/2+.2);arc(R+.05,.45,dark,-h/2-.2);arc(R+.12,.12,redGlow,-h/2-.5);
 for(const x of [-7,7]){mesh_(new THREE.CylinderGeometry(.7,.9,12,16),steel,M,x,-h/2-6,-3);mesh_(bx_(2.6,.8,2.6),siteConc,M,x,-17.6,-3)}
 const xm=new THREE.MeshPhysicalMaterial({color:0xe30613,metalness:.4,roughness:.2,clearcoat:1,emissive:0x3a0004}),g=new THREE.Group();
 for(const a of [Math.PI/4,-Math.PI/4]){const bar=new THREE.Mesh(bx_(1.4,7,1.1),xm);bar.rotation.z=a;g.add(bar);bar.add(new THREE.LineSegments(new THREE.EdgesGeometry(bar.geometry),new THREE.LineBasicMaterial({color:new THREE.Color(5,1.6,1.4)})))}
 const holder=new THREE.Group();holder.applyMatrix4(M);holder.add(g);hs.add(holder);spin.push(t=>{g.rotation.y=-.35+Math.sin(t*.8)*.4;g.position.set(13.5,7.5+Math.sin(t*1.3)*.35,2.5)});
 for(let k=0;k<14;k++){const s=new THREE.Mesh(bx_(.5,.5,.5),xm),base=V(9+HR()*9,4+HR()*8,1+HR()*3);s.scale.setScalar(.4+HR());holder.add(s);spin.push(t=>{s.position.set(base.x,base.y+Math.sin(t*1.4+k)*.3,base.z);s.rotation.set(t*.7+k,t*.5,k)})}
 tag_(M,22,-h/2-1.6,.2)}
// [1] overhead gantry across the whole road
{const b=BB[1],M=frameAt(b.p.x,0,b.p.z,b.p.x-b.t.x,b.p.z-b.t.z),F=frameAt(b.p.x,18,b.p.z,b.p.x-b.t.x,b.p.z-b.t.z),w=28,h=8.4;
 for(const s of [-1,1]){truss(M,s*17,0,s*17,23.6,-.5,1.5);part(beam,M,s*17,.5,-.5,2.4,1,2.4)}truss(M,-17,23.4,17,23.4,-.5,1.2);truss(M,-17,13.2,17,13.2,-.5,1.2);
 part(frameM,F,0,0,0,w+.5,h+.5,.4);face_(F,adArt(1,1536,460),w,h,0,0,.24);steelFrame(F,w,h,9);tag_(F,w,-h/2-1.9,1)}
// [2] super unipole, V-shaped: one huge tubular column carrying two faces
{const b=BB[2],M=frameAt(b.pos.x,24,b.pos.z,b.back.x,b.back.z),w=22,h=11.5;
 mesh_(new THREE.CylinderGeometry(.95,1.35,18.4,24),steel,M,0,-h/2-9,-3);mesh_(new THREE.CylinderGeometry(2,2,.7,24),siteConc,M,0,-23.6,-3);
 for(let y=-23;y<-h/2-1;y+=.7)part(beam,M,1.25,y,-2.4,.7,.07,.07);
 part(frameM,M,0,0,-.2,w+.4,h+.4,.35);face_(M,adArt(2,1280,670),w,h,0,0,.02);steelFrame(M,w,h,7);
 const s=b.side,M2=M.clone().multiply(new THREE.Matrix4().makeTranslation(s*w/2,0,-.3)).multiply(new THREE.Matrix4().makeRotationY(s*1.2)).multiply(new THREE.Matrix4().makeTranslation(s*w*.3,0,0));
 part(frameM,M2,0,0,-.2,w*.6+.4,h+.4,.3);face_(M2,adArt(2,768,670),w*.6,h,0,0,.02,.7);
 for(const x of [-8,-3,3,8])truss(M,x,-h/2-1.2,0,-h/2-5,-1.8,.5);tag_(M,w,-h/2-1.9,1.6)}
// [3] foot over-bridge with the whole span sold as one billboard
{const b=BB[3],M=frameAt(b.p.x,0,b.p.z,b.p.x-b.t.x,b.p.z-b.t.z),w=30,h=4.9,cy=12.2;
 mesh_(bx_(38,.7,4.2),siteConc,M,0,9.35,-2.4);
 for(const s of [-1,1]){mesh_(bx_(1.3,9.2,1.6),siteConc,M,s*17.6,4.6,-2.4);
   for(let k=0;k<17;k++)part(beam,M,s*19.6,9.2-k*.54,-2.4-k*.62,3,.18,.7);part(beam,M,s*18.4,13,-4.3,.2,6.6,.2)}
 for(let x=-18;x<=18;x+=1.5)part(beam,M,x,10.3,-4.4,.1,1.3,.1);part(beam,M,0,10.95,-4.4,37,.14,.14);
 mesh_(bx_(38,.3,4.8),new THREE.MeshStandardMaterial({color:0x1d5c47,roughness:.5,metalness:.4}),M,0,16.3,-2.4);for(let x=-18;x<=18;x+=6)part(beam,M,x,13,-4.4,.18,6.6,.18);
 mesh_(bx_(36,.12,.25),glow(1.7,1.35,.85),M,0,8.95,-.4);mesh_(bx_(36,.1,.2),glow(3,3,3.4),M,0,16,-3.6);
 part(frameM,M,0,cy,-.2,w+.5,h+.4,.35);face_(M,adArt(3,2048,336),w,h,0,cy,.02);
 for(let k=0;k<6;k++){part(beam,M,-w/2+2.5+k*5,cy+h/2+.7,.4,.08,.08,1.3);part(lampBox,M,-w/2+2.5+k*5,cy+h/2+.7,1.1,.8,.2,.35)}
 const walkerM=new THREE.MeshBasicMaterial({map:peopleT,alphaTest:.5,color:new THREE.Color(1.2,1.1,1),side:THREE.DoubleSide});
 }
// [4] rooftop billboard on a steel scaffold above a six storey block
{const b=BB[4],M=frameAt(b.pos.x,0,b.pos.z,b.back.x,b.back.z),w=24,h=11,bh=15,cy=24;
 const ry=new THREE.Euler().setFromRotationMatrix(M,'YXZ').y,c=V(0,0,-6).applyMatrix4(M);putB(c.x,c.z,w+3,13,bh,ry,4);
 mesh_(bx_(w+3.6,.7,13.6),siteConc,M,0,bh+.2,-6);
 for(const x of [-.46,-.23,0,.23,.46]){truss(M,x*w,bh+.4,x*w,cy+h/2,-1.4,.7);part(beam,M,x*w,bh+3,-3.6,.16,7,.16)}
 truss(M,-w/2,bh+1,-w*.23,cy-h/2,-1.4,.5);truss(M,w*.23,cy-h/2,w/2,bh+1,-1.4,.5);
 const F=M.clone().multiply(new THREE.Matrix4().makeTranslation(0,cy,0));part(frameM,F,0,0,-.4,w+.5,h+.5,.4);face_(F,adArt(4,1280,590),w,h,0,0,.02);steelFrame(F,w,h,8);tag_(F,w,-h/2-1.9,1)}
// [5] building wrap: one full facade of a tower
{const b=BB[5],M=frameAt(b.pos.x,0,b.pos.z,b.back.x,b.back.z),w=16,h=31,cy=22.5;
 const ry=new THREE.Euler().setFromRotationMatrix(M,'YXZ').y,c=V(0,0,-7.4).applyMatrix4(M);putB(c.x,c.z,w+4,13,41,ry,2);
 part(frameM,M,0,cy,-.4,w+.5,h+.5,.2);face_(M,adArt(5,768,1488),w,h,0,cy,.02,1.05);
 for(let x=-w/2+2;x<=w/2-2;x+=4)for(const s of [-1,1]){part(beam,M,x,cy+s*(h/2+.5),.5,.1,.1,1.6);part(lampBox,M,x,cy+s*(h/2+.5),1.3,.9,.22,.4)}
 mesh_(bx_(w+.8,.18,.2),redGlow,M,0,cy-h/2-1,.2);tag_(M,w,cy-h/2-2.2,.6)}
// [6] 360 degree LED tower: a screen wrapped right round a column, artwork travelling
{const b=BB[6],M=frameAt(b.pos.x,0,b.pos.z,b.back.x,b.back.z),r=6.2,h=19,cy=17.5;
 const art=adArt(6,640,960);art.wrapS=THREE.RepeatWrapping;art.repeat.set(3,1);
 mesh_(new THREE.CylinderGeometry(r,r,h,64,1,true),adMat(art,.84),M,0,cy,0);spin.push(t=>{art.offset.x=-t*.045});
 for(const y of [cy+h/2+.35,cy-h/2-.35]){mesh_(new THREE.CylinderGeometry(r+.35,r+.35,.7,64),black,M,0,y,0);mesh_(new THREE.TorusGeometry(r+.4,.09,8,80),redGlow,M,0,y,0,Math.PI/2)}
 mesh_(new THREE.CylinderGeometry(1.5,2,cy-h/2,24),steel,M,0,(cy-h/2)/2,0);mesh_(new THREE.CylinderGeometry(4,4.4,.8,48),siteConc,M,0,.4,0);mesh_(new THREE.CylinderGeometry(.15,.25,4,8),steel,M,0,cy+h/2+2.6,0)}
// [7] tri-vision: rotating three sided slats that flip between campaigns
{const b=BB[7],M=frameAt(b.pos.x,17.5,b.pos.z,b.back.x,b.back.z),w=26,h=11.5,N=14,pw=w/N,r=pw/(2*Math.sqrt(3));
 const arts=[adArt(7,1536,680),adArt(2,1536,680),adArt(1,1536,680)],holder=new THREE.Group();holder.applyMatrix4(M);hs.add(holder);const slats=[],mats=arts.map(a=>adMat(a,.86));
 for(let k=0;k<N;k++){const g=new THREE.Group();g.position.set(-w/2+pw*(k+.5),0,-r);
   mats.forEach((mt,j)=>{const geo=new THREE.PlaneGeometry(pw*1.0015,h),uv=geo.attributes.uv;for(let n=0;n<uv.count;n++)uv.setX(n,(k+uv.getX(n))/N);const m=new THREE.Mesh(geo,mt);m.rotation.y=j*Math.PI*2/3;m.position.set(Math.sin(m.rotation.y)*r,0,Math.cos(m.rotation.y)*r);g.add(m)});
   holder.add(g);slats.push(g)}
 const HOLD=[10,2.8,2.8],TURN=.9,CYC=HOLD.reduce((p,c)=>p+c+TURN,0);let since=null;
 // shows ZENITH as the drone arrives, then flips through the other campaigns
 spin.push(t=>{if(!(SPOS>7.6&&SPOS<8.5)){since=null}else if(since===null)since=t;
   slats.forEach((g,k)=>{const x0=since===null?0:t-since-k*.04;let x=x0<0?0:x0%CYC,n=0;while(n<2&&x>HOLD[n]+TURN){x-=HOLD[n]+TURN;n++}const q=clamp((x-HOLD[n])/TURN);g.rotation.y=-(n+q*q*(3-2*q))*Math.PI*2/3})});
 part(frameM,M,0,0,-r*3.2,w+.7,h+.7,.4);part(frameM,M,0,h/2+.3,-r,w+.7,.35,r*2.6);part(frameM,M,0,-h/2-.3,-r,w+.7,.35,r*2.6);steelFrame(M,w,h,8);
 for(const x of [-w*.3,w*.3]){truss(M,x,-17.5,x,-h/2,-1.8,1.1);part(beam,M,x,-17.1,-1.8,2.2,.8,2.2)}tag_(M,w,-h/2-1.9,1.6)}

// extra creatives, portrait format
const VADS=[['#d90f18','#fff','NOVA','MOVE','DIFFERENT'],['#f1eee8','#111','RIVA','OWN THE','MOMENT'],['#0b0b0e','#fff','AURA','FEEL THE','DIFFERENCE'],['#0d2a4a','#fff','VOLT','POWER','EVERY DAY'],['#141414','#ff2a1f','APEX','RISE','HIGHER'],['#e8b21a','#14100a','KAIRO','BEYOND','LIMITS'],['#0e5a3c','#f4f1e6','সতেজ','প্রতিদিন','তাজা স্বাদ'],['#08080a','#fff','trigger-X','আপনার ব্র্যান্ড','এখানে']];
const vTex=VADS.map(([bg,fg,name,a,b],i)=>cvTex(384,768,q=>{q.fillStyle=bg;q.fillRect(0,0,384,768);
  q.globalAlpha=.9;q.fillStyle=i%2?fg:'#e10600';q.beginPath();if(i%3===0){q.arc(192,500,125,0,7)}else if(i%3===1){q.moveTo(0,600);q.lineTo(384,430);q.lineTo(384,540);q.lineTo(0,710)}else{q.moveTo(90,400);q.lineTo(150,400);q.lineTo(300,640);q.lineTo(240,640);q.closePath();q.fill();q.beginPath();q.moveTo(300,400);q.lineTo(240,400);q.lineTo(90,640);q.lineTo(150,640)}q.closePath();q.fill();q.globalAlpha=1;
  q.fillStyle=fg;q.textAlign='center';let s=130;do{q.font=`900 ${s}px Impact,"Nirmala UI","Arial Black"`;s-=4}while(q.measureText(name).width>340);q.fillText(name,192,170);
  q.font='700 40px "Nirmala UI","Segoe UI"';q.fillText(a,192,260);q.fillText(b,192,312);q.font='600 20px "Segoe UI"';q.fillText('www.triggerxbd.com',192,736)}));
const vMats=vTex.map(t=>adMat(t,.3)),hMats=adTex.map(t=>adMat(t,.3));


// ---- 2. rooftop billboards on steel stands ----
{const faces=hMats.map(m=>inst(quad,m,12));let n=0;
 roofs.forEach(([x,h,z,w],i)=>{if(h<12||h>36||i%4!==0||n>=74)return;let best=0,bd=1e9;for(let k=0;k<NS;k+=6){const q=(SP[k].x-x)**2+(SP[k].z-z)**2;if(q<bd){bd=q;best=k}}
   if(bd>62*62)return;const sw=Math.min(14,w*1.05),sh=sw*.46,M=frameAt(x,h,z,SP[best].x,SP[best].z);
   part(faces[n%8],M,0,sh/2+2,.14,sw,sh,1);part(frameM,M,0,sh/2+2,0,sw+.3,sh+.3,.2);
   for(const s of [-.36,0,.36]){part(beam,M,s*sw,1.1,-.1,.18,2.2,.18);part(beam,M,s*sw,1,-1,.1,2.6,.1,s?.5*Math.sign(s):0)}
   for(const s of [-.3,0,.3]){part(beam,M,s*sw,sh+2.3,.5,.06,.06,1);part(lampBox,M,s*sw,sh+2.3,1,.6,.16,.25)}
   n++})}
// ---- 3. building wraps: tall vinyl covering whole walls ----
{const faces=vMats.map(m=>inst(quad,m,6));let n=0,last=-99;
 for(const b of walls.slice().sort((a,c)=>a.i-c.i)){if(b.h<21||b.dp<11||b.i-last<26||inView(b.i,b.side)||n>=34)continue;last=b.i;
   const c=Math.cos(b.ry),sn=Math.sin(b.ry),lx=b.side*(b.w/2+.82),x=b.x+lx*c,z=b.z-lx*sn,hh=Math.min(b.h-6,b.dp*1.7),ww=hh/2,y=b.h-1.2-hh/2;
   const M=frameAt(x,y,z,x+b.side*c,z-b.side*sn);part(faces[n%8],M,0,0,.06,ww,hh,1);part(frameM,M,0,0,-.06,ww+.3,hh+.3,.1);
   for(const s of [-.28,.28]){part(beam,M,s*ww,hh/2+.4,.5,.06,.06,1.1);part(lampBox,M,s*ww,hh/2+.4,1.1,.7,.18,.3)}n++}}
await breathe();
// ---- 4. overhead gantries spanning the road ----
const GANT=[.145,.415,.72];
GANT.forEach((u,i)=>{const p=path.getPointAt(u),t=path.getTangentAt(u),M=frameAt(p.x,0,p.z,p.x-t.x,p.z-t.z);
  for(const s of [-1,1]){truss(M,s*17,0,s*17,24,-.3,1.2)}truss(M,-17,24,17,24,-.3,1);truss(M,-17,15.4,17,15.4,-.3,1);
  const F=frameAt(p.x,19.7,p.z,p.x-t.x,p.z-t.z);
  part(frameM,F,0,0,0,29,7.6,.4);steelFrame(F,28.6,7.3,7);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(28.6,7.3),adMat(adTex[(i*3+1)%8].clone(),.34));f.material.map.repeat.set(1,.54);f.material.map.offset.set(0,.23);f.material.map.needsUpdate=true;
  f.applyMatrix4(F);f.translateZ(.24);hs.add(f)});
// ---- 5. LED video screens: creatives wipe from one to the next (no per-frame texture upload) ----
const ledU={t:{value:0}};
const ledMat=(a,b,phase)=>new THREE.ShaderMaterial({fog:false,uniforms:{t:ledU.t,A:{value:adTex[a]},B:{value:adTex[b]},ph:{value:phase}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D A,B;uniform float t,ph;varying vec2 v;void main(){float c=mod(t*.42+ph,2.),k=c<1.?smoothstep(.72,1.,c):1.-smoothstep(.72,1.,c-1.);
   vec2 z=(v-.5)*(1.-.05*fract(c))+.5;vec3 col=mix(texture2D(A,z).rgb,texture2D(B,z).rgb,step(v.x+v.y*.18,k*1.2));
   vec2 g=abs(fract(v*vec2(190.,92.))-.5);col*=1.-.28*smoothstep(.3,.5,max(g.x,g.y));col+=vec3(.35,.03,.02)*smoothstep(.02,0.,abs(v.x+v.y*.18-k*1.2))*step(.001,k)*step(k,.999);
   gl_FragColor=vec4(col*.46,1.);
   #include <colorspace_fragment>
  }`});
LEDS.forEach(([u,side],i)=>{const p=path.getPointAt(u),t=path.getTangentAt(u),pos=p.clone().addScaledVector(nrm(t),side*21),b=p.clone().addScaledVector(t,-34),M=frameAt(pos.x,13,pos.z,b.x,b.z);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(15,9),ledMat((i*2)%8,(i*2+3)%8,i*.5));f.applyMatrix4(M);f.translateZ(.35);hs.add(f);
  part(frameM,M,0,0,0,15.6,9.6,.6);part(frameM,M,0,-8.8,0,1.1,8.4,1.1);part(lampBox,M,0,-5.05,.34,15,.12,.05)});
// ---- 6. lamp post banners, 7. footpath light boxes ----
{const banners=vTex.map(t=>inst(quad,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:new THREE.Color(.3,.3,.32)}),24));
 lampTops.forEach((l,n)=>{if(n%3)return;const nv=nrm(ST[l.i]),x=l.x+nv.x*l.side*.95,z=l.z+nv.z*l.side*.95;add(banners[(n/3)%8|0],x,7.2,z,l.ry,1.6,3.2,1)});
 const boxes=vTex.map(t=>inst(quad,new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(.4,.4,.44)}),22));let n=0;
 for(let i=9;i<NS;i+=13){const side=(n%2?1:-1);if(inView(i,side)){n++;continue}const nv=nrm(ST[i]),t=ST[i],q=SP[i].clone().addScaledVector(nv,side*16.4),M=frameAt(q.x,2.45,q.z,q.x-t.x,q.z-t.z);
   part(boxes[n%8],M,0,0,.16,1.7,3.1,1);part(frameM,M,0,0,0,1.95,3.4,.28);part(beam,M,0,-1.95,0,.2,.6,.2);n++}}
// ---- 8. flyovers carry a banner across their full width ----
const OVER=[.255,.6];
{const conc=new THREE.MeshStandardMaterial({color:0x5b554c,map:asphalt,roughness:.85});
 OVER.forEach((u,i)=>{const p=path.getPointAt(u),t=path.getTangentAt(u),g=new THREE.Group();
  const deck=new THREE.Mesh(new THREE.BoxGeometry(110,2.6,13),conc);deck.position.y=15.5;g.add(deck);
  for(const s of [-1,1]){const pl=new THREE.Mesh(new THREE.BoxGeometry(3.4,15,8),conc);pl.position.set(s*24,7.5,0);g.add(pl);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(110,.5,.35),conc);rail.position.set(0,17.1,s*6.4);g.add(rail);
    const strip=new THREE.Mesh(new THREE.BoxGeometry(110,.14,.2),glow(.4,.55,.9));strip.position.set(0,14.15,s*6);g.add(strip);
    for(let k=-1;k<=1;k++){const f=new THREE.Mesh(new THREE.PlaneGeometry(10.4,2.5),adMat(adTex[(i*4+k+1+(s>0?3:0))%8],.3));f.position.set(k*11,15.45,s*6.55);if(s<0)f.rotation.y=Math.PI;g.add(f)}}
  g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);hs.add(g)})}
// ---- finale: the giant billboard spanning the road ----
const sl=[];
{const u=.955,p=path.getPointAt(u),t=path.getTangentAt(u),M=frameAt(p.x,35,p.z,p.x-t.x,p.z-t.z);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(64,20.1),adMat(finTex,.78));f.applyMatrix4(M);f.translateZ(.8);hs.add(f);
  const fb=new THREE.Mesh(f.geometry,f.material);fb.applyMatrix4(M);fb.translateZ(-.9);fb.rotateY(Math.PI);hs.add(fb);
  const edge=glow(.62,.8,1.15);for(const z of [.75,-.85]){for(const s of [-1,1]){mesh_(bx_(65.6,.22,.22),edge,M,0,s*10.55,z);mesh_(bx_(.22,21.3,.22),edge,M,s*32.7,0,z)}}
  steelFrame(new THREE.Matrix4().multiplyMatrices(M,new THREE.Matrix4().makeTranslation(0,0,-.75)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)),64,20.1,16);
  const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:radial('rgba(255,255,255,1)'),color:0x35508c,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));aura.position.set(p.x+t.x*7,35,p.z+t.z*7);aura.scale.set(150,74,1);hs.add(aura);
  const fade=cvTex(8,256,q=>{const g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');q.fillStyle=g;q.fillRect(0,0,8,256)});
  const beamG=new THREE.CylinderGeometry(6.5,.5,150,20,1,true);beamG.translate(0,75,0);
  const beamM=new THREE.MeshBasicMaterial({color:0x8fb4ff,alphaMap:fade,transparent:true,opacity:.038,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  for(const sx of [-47,-39,39,47]){const g=new THREE.Group(),m=new THREE.Mesh(beamG,beamM);g.position.set(sx,-34.5,Math.abs(sx)>40?-7:7).applyMatrix4(M);g.add(m);hs.add(g);sl.push(m)}
  part(frameM,M,0,0,0,64.6,20.6,1.2);const F=new THREE.Matrix4().multiplyMatrices(M,new THREE.Matrix4().makeTranslation(0,0,.7));steelFrame(F,64,20.1,16);
  for(const s of [-1,1]){truss(M,s*34,-35,s*34,12,0,2.6);truss(M,s*34,-35,s*34,12,-2,2.6)}truss(M,-34,-12,34,-12,-.5,2)}
halo(lampGlow,new THREE.Color(.75,.8,1),1.9,.14);

// street name plaques
[['GULSHAN AVE',.012],['GULSHAN 2',.09],['BANANI 11',.178],['MOHAKHALI',.325],['TEJGAON RD',.47],['FARMGATE',.545],['KAZI NAZRUL AVE',.625]].forEach(([txt,u],i)=>{
  const p=path.getPointAt(u),t=path.getTangentAt(u),pos=p.clone().addScaledVector(nrm(t),i%2?16.5:-16.5);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,11,8),steel);pole.position.set(pos.x,5.5,pos.z);hs.add(pole);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(8,1.8),new THREE.MeshBasicMaterial({map:cvTex(576,128,q=>{q.fillStyle='#0f4a2f';q.fillRect(0,0,576,128);q.strokeStyle='#e8e6df';q.lineWidth=5;q.strokeRect(8,8,560,112);q.fillStyle='#e8e6df';q.font='700 60px "Segoe UI",Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,288,68)}),side:THREE.DoubleSide}));
  m.position.set(pos.x,11,pos.z);const b=p.clone().addScaledVector(t,-40);m.lookAt(b.x,11,b.z);hs.add(m)});

// metro trains on the flyovers and a passing plane
const trains=[.205,.665].map((u,i)=>{const p=path.getPointAt(u),t=path.getTangentAt(u),g=new THREE.Group(),car=new THREE.Group();
  const body=new THREE.MeshStandardMaterial({color:0x9aa0a8,roughness:.25,metalness:.8,envMapIntensity:1.5});
  for(let k=0;k<5;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(11,3.4,3.6),body);b.position.set(k*11.6,0,0);car.add(b);
    for(const z of [-1.82,1.82])for(let j=0;j<6;j++){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.05),glow(2.4,2.1,1.5));w.material.side=THREE.DoubleSide;w.position.set(k*11.6-4+j*1.6,.4,z);car.add(w)}}
  car.position.y=18.6;g.add(car);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);hs.add(g);return{car,o:i*70}});
const plane=new THREE.Group();[[0,0,9,[5,.2,.1]],[0,0,-9,[.2,4,.4]],[-8,1,0,[5,5,5]]].forEach(a=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(...a[3]),fog:false}));l.position.set(a[0],a[1],a[2]);plane.add(l)});hs.add(plane);
function moveExtras(){trains.forEach(tr=>{tr.car.position.x=((ANIM*34+tr.o)%190)-125});const k=(ANIM*.018)%1;plane.position.set(-260+k*820,150,-330+k*260);plane.rotation.y=-.3;plane.visible=Math.floor(ANIM*2.2)%3!==0;ledU.t.value=ANIM;spin.forEach(f=>f(ANIM))}

// several boxes merged into one geometry
const boxes=list=>merge(list.map(([w,h,d,x,y,z])=>[new THREE.BoxGeometry(w,h,d),x,y,z]));
// ---------- vehicles: lofted bodies with glass house, arches, mirrors, plates, alloy wheels ----------
const paint=new THREE.MeshPhysicalMaterial({roughness:.3,metalness:.55,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:2.1,emissive:0x070707});
const glassM=new THREE.MeshStandardMaterial({color:0x0a1119,roughness:.03,metalness:1,envMapIntensity:2.8,emissive:0x04070b});
const tyre=new THREE.MeshStandardMaterial({color:0x08080a,roughness:.85}),trimM=new THREE.MeshStandardMaterial({color:0x0e0e10,roughness:.55}),chromeM=new THREE.MeshStandardMaterial({color:0xc8cdd6,roughness:.2,metalness:1,envMapIntensity:2,emissive:0x151515});
{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:cvTex(64,256,q=>{const g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#10182c');g.addColorStop(.44,'#33425f');g.addColorStop(.5,'#46536c');g.addColorStop(.53,'#0b0d12');g.addColorStop(1,'#030304');q.fillStyle=g;q.fillRect(0,0,64,256)})})));
  // street lamps overhead, shop fronts and screens along the kerbs: the long highlights that make paint read as paint
  const card=(w,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  for(let i=-3;i<=3;i++){card(5,1.6,[9,9,10],i*13,26,-18);card(5,1.6,[10,8,5],i*13+6,26,18)}
  for(let i=0;i<26;i++){const a=HR()*Math.PI*2;card(2+HR()*9,1+HR()*3,[[3,3.4,4.5],[4,3,2],[1,2,4],[4.5,.8,.6]][i%4],Math.cos(a)*55,1+HR()*9,Math.sin(a)*55)}
  const pm=new THREE.PMREMGenerator(renderer),tex=pm.fromScene(es,.004).texture;pm.dispose();
  paint.envMap=glassM.envMap=chromeM.envMap=tex;paint.envMapIntensity=1.5;paint.roughness=.22;paint.metalness=.65;glassM.envMapIntensity=1.7;chromeM.envMapIntensity=1.6}
await breathe();
const headM=glow(2.7,2.95,3.5),tailM=glow(5.5,.16,.07),cabinM=glow(1.7,1.35,.8);
const BUS=(()=>{const body=loft([[-5.25,1.05,.62,3.05,3.18],[-5.0,1.27,.5,3.2,3.38],[-2,1.29,.48,3.22,3.42],[2.5,1.29,.48,3.22,3.42],[4.8,1.27,.5,3.12,3.34],[5.25,1.1,.66,2.8,3.0]],bodyRing,24);
  const win=[],lit=[];for(let k=0;k<8;k++){const z=-4.2+k*1.12;for(const s of [-1,1]){win.push([bx_(.04,1.05,.98),s*1.292,2.22,z]);lit.push([bx_(.02,.12,.8),s*1.318,2.62,z])}}
  return{paint:body,glass:merge([...win,[bx_(2.2,1.35,.06),0,2.2,5.24],[bx_(1.9,.8,.06),0,2.45,-5.24]]),trim:merge([[bx_(2.5,.35,.12),0,.65,5.22],[bx_(2.5,.35,.12),0,.65,-5.22],[bx_(2.66,.1,9.6),0,1.55,0],...[-1,1].map(s=>[bx_(.18,.5,.12),s*1.5,2.3,4.9])]),
    chrome:merge([[bx_(.6,.18,.05),0,.9,5.3],[bx_(.6,.18,.05),0,.9,-5.3]]),cabin:merge(lit),head:merge([-1,1].map(s=>[bx_(.4,.18,.08),s*.85,.95,5.27])),tail:merge([-1,1].map(s=>[bx_(.22,.5,.08),s*1.05,1.1,-5.27])),axle:3.5,track:1.14,len:5.3,scale:1.12}})();
const CNG=(()=>{const body=loft([[-1.35,.58,.45,1.15,1.2],[-1.2,.68,.36,1.18,1.24],[0,.69,.34,1.16,1.22],[.85,.64,.36,1.1,1.18],[1.35,.34,.5,.92,1.0]],bodyRing,18);
  const hood=loft([[-1.33,.56,1.8,.5,1.86],[-1.1,.66,1.82,.55,2.02],[.35,.66,1.82,.55,2.04],[.85,.56,1.76,.45,1.86]],cabRing,12);
  const bars=[];for(const s of [-1,1])for(const z of [-1.2,-.5,.2,.8])bars.push([bx_(.05,.68,.05),s*.62,1.5,z]);
  return{paint:merge([[body],[hood]]),glass:merge([[bx_(1.05,.55,.05),0,1.5,.9,-.12]]),trim:merge([...bars,[bx_(1.2,.5,.06),0,1.5,-1.28],[bx_(.9,.12,.3),0,.55,1.35]]),chrome:merge([[bx_(.34,.14,.04),0,.62,-1.36]]),
    head:merge([[bx_(.18,.14,.06),0,.92,1.37]]),tail:merge([-1,1].map(s=>[bx_(.14,.18,.06),s*.5,.88,-1.34])),axle:.92,track:.62,len:1.36}})();
const TYPES=[
 Object.assign({n:34,cols:[0xd7d9dd,0x9aa0aa,0x7c1013,0x14161c,0x1b3a6e,0xf1f2f4]},SEDAN),
 Object.assign({n:24,cols:[0xe9eaec,0x22262e,0x5a5f68,0x6d0f12,0xb9ab8c]},SUV),
 Object.assign({n:22,cols:[0xc01a1a,0x1d66b0,0xe8e8e8,0xd8a414,0x2b2f36]},HATCH),
 Object.assign({n:13,cols:[0x9e1f18,0x146043,0x1f4586,0xbe8f12]},BUS),
 Object.assign({n:34,cols:[0x0f7a36,0x12873c]},CNG)];
// headlights throw two long low beams forward; tail lamps only tint the wet road right under the bumper
const beamTex=cvTex(128,256,q=>{q.globalCompositeOperation='lighter';for(const x of [42,86]){q.save();q.translate(x,92);q.scale(1,3.3);const g=q.createRadialGradient(0,0,0,0,0,34);g.addColorStop(0,'rgba(215,228,255,.62)');g.addColorStop(.55,'rgba(205,220,255,.22)');g.addColorStop(1,'rgba(200,215,255,0)');q.fillStyle=g;q.fillRect(-34,-34,68,68);q.restore()}});
const pgl=new THREE.PlaneGeometry(5,17);pgl.rotateX(-Math.PI/2);pgl.translate(0,0,8.2);
const headPool=new THREE.MeshBasicMaterial({map:beamTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.36});
const streakTex=cvTex(64,128,q=>{for(const x of [13,51]){q.save();q.translate(x,128);q.scale(1,7);const g=q.createRadialGradient(0,0,0,0,0,9);g.addColorStop(0,'rgba(255,30,14,.9)');g.addColorStop(1,'rgba(255,20,8,0)');q.fillStyle=g;q.fillRect(-9,-18,18,18);q.restore()}});
const tpg=new THREE.PlaneGeometry(1.9,3.2);tpg.rotateX(-Math.PI/2);tpg.translate(0,0,-1.6);
const tailPool=new THREE.MeshBasicMaterial({map:streakTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.34});
const tailI=glow(1,1,1),LAMP_RUN=new THREE.Color(1.9,.035,.018),LAMP_BRAKE=new THREE.Color(4.8,.11,.05),ROAD_RUN=new THREE.Color(.6,.6,.6),ROAD_BRAKE=new THREE.Color(1.7,1.7,1.7);
const shadowM=new THREE.MeshBasicMaterial({map:radial('rgba(0,0,0,1)'),transparent:true,depthWrite:false,opacity:.75}),shG=new THREE.PlaneGeometry(1,1);shG.rotateX(-Math.PI/2);
const FLEET=[];
TYPES.forEach((T,ti)=>{const mk=(g,m,c)=>{const o=new THREE.InstancedMesh(g,m,c);o.frustumCulled=false;hs.add(o);return o};
  T.parts=[mk(T.paint,paint,T.n),mk(T.glass,glassM,T.n),mk(T.trim,trimM,T.n),mk(T.chrome,chromeM,T.n),mk(T.head,headM,T.n),mk(T.tail,tailI,T.n)];
  if(T.cabin)T.parts.push(mk(T.cabin,cabinM,T.n));
  for(let i=0;i<T.n;i++)T.parts[5].setColorAt(i,LAMP_RUN);
  T.w=mk(WHEEL.tyre,tyre,T.n*4);T.hub=mk(WHEEL.rim,chromeM,T.n*4);T.sh=mk(shG,shadowM,T.n);T.p=mk(pgl,headPool,T.n);T.q=mk(tpg,tailPool,T.n);for(let i=0;i<T.n;i++)T.q.setColorAt(i,ROAD_RUN);
  for(let i=0;i<T.n;i++){T.parts[0].setColorAt(i,new THREE.Color(T.cols[i%T.cols.length]));const dir=FLEET.length%2?1:-1,lane=[4.2,10.2][Math.floor(FLEET.length/2)%2];FLEET.push({T,i,dir,lat:dir*lane,u:HR(),v:lane<5?.0085:.0058})}
  if(ti===3){const a=boxes([[.02,1,1,-1.31,0,0],[.02,1,1,1.31,0,0]]);const uv=[];for(let f=0;f<2;f++)uv.push(...new THREE.BoxGeometry(1,1,1).toNonIndexed().attributes.uv.array);
    a.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));T.ad=mk(a,new THREE.MeshBasicMaterial({map:adTex[6],color:new THREE.Color(.34,.34,.36)}),T.n)}});
// mobile LED vans: trucks carrying video walls on both flanks
const VANS=[0,1,2].map(i=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xdfe2e6,roughness:.3,metalness:.5});
  const cab=new THREE.Mesh(loft([[-1,1.2,.7,2.1,2.2],[0,1.25,.62,2.15,2.3],[.9,1.15,.7,1.7,1.9],[1.1,1,.9,1.45,1.55]],bodyRing,12),m);cab.position.z=3.4;g.add(cab);
  const glass=new THREE.Mesh(bx_(2.2,.8,.08),glassM);glass.position.set(0,2.3,3.9);glass.rotation.x=-.35;g.add(glass);
  const box=new THREE.Mesh(bx_(2.5,3,6),black);box.position.set(0,2.55,-.9);g.add(box);
  for(const s of [-1,1]){const sc=new THREE.Mesh(new THREE.PlaneGeometry(5.7,2.7),adMat(adTex[(i*2+(s>0?1:3))%8],.55));sc.position.set(s*1.27,2.55,-.9);sc.rotation.y=s*Math.PI/2;g.add(sc)}
  for(const sx of [-1,1])for(const z of [-2.9,3.2]){const w=new THREE.Mesh(WHEEL.tyre,tyre);w.position.set(sx*1.15,.5,z);w.scale.setScalar(1.35);g.add(w)}
  for(const s of [-1,1]){const tl=new THREE.Mesh(bx_(.3,.2,.1),tailM);tl.position.set(s*.9,1.1,-3.95);g.add(tl);const hl=new THREE.Mesh(bx_(.34,.16,.1),headM);hl.position.set(s*.7,1.2,4.55);g.add(hl)}
  g.scale.setScalar(1.1);hs.add(g);return{g,dir:i%2?1:-1,u:(i*.37+.04)%1,v:.0045}});
const along=(u,lat)=>{const k=Math.floor(u*NS)%NS,k2=(k+1)%NS,f=u*NS-Math.floor(u*NS),A=SP[k],B=SP[k2],nv=nrm(ST[k]);
  return{x:A.x+(B.x-A.x)*f+nv.x*lat,z:A.z+(B.z-A.z)*f+nv.z*lat,tx:ST[k].x+(ST[k2].x-ST[k].x)*f,tz:ST[k].z+(ST[k2].z-ST[k].z)*f}};
// signed curvature of the road (radians per metre)
const KAP=SP.map((_,k)=>{const a=ST[k],b=ST[(k+6)%NS];return Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)/(BL*6/NS)});
// every vehicle follows the one ahead in its lane (Intelligent Driver Model): they queue, brake, pull away, never overlap
const lanes={};
const join=(o)=>{(lanes[o.dir+'/'+o.lane]=lanes[o.dir+'/'+o.lane]||[]).push(o)};
FLEET.forEach(c=>{c.lane=Math.abs(c.lat);const ti=TYPES.indexOf(c.T);c.half=c.T.len*(c.T.scale||1);c.vmax=(c.lane<5?16:11.5)*(ti===3?.82:ti===4?.78:.9+HR()*.22);join(c)});
VANS.forEach(v=>{v.lane=10.2;v.half=5;v.vmax=8;join(v)});
Object.values(lanes).forEach(L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(HR()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  L.forEach((c,i)=>{c.s=(i+HR()*.35)/L.length*BL;c.v=c.vmax*.8;c.a=0;c.dist=0;c.pitch=0;c.roll=0;c.ph=HR()*60;c.period=24+HR()*34})});
let simT=0,simPrev=null;
function drive(dt){simT+=dt;
  for(const L of Object.values(lanes))for(let i=0;i<L.length;i++){const c=L[i],lead=L[(i+1)%L.length];
    const u=(((c.dir*c.s/BL)%1)+1)%1,kap=KAP[Math.floor(u*NS)%NS];
    // slow for bends, and now and then a driver eases right off
    let want=Math.min(c.vmax,Math.sqrt(2.4/Math.max(Math.abs(kap),1e-4)));if((simT+c.ph)%c.period<3.2)want*=.15;
    const gap=Math.max(.6,((lead.s-c.s+BL)%BL||BL)-lead.half-c.half),star=2.2+Math.max(0,c.v*1.15+c.v*(c.v-lead.v)/4.9);
    c.a=clamp(2.2*(1-Math.pow(c.v/want,4)-(star/gap)**2),-8,2.2);c.turn=c.v*c.v*kap*c.dir}
  for(const L of Object.values(lanes))for(const c of L){const nv=Math.max(0,c.v+c.a*dt),m=(c.v+nv)*.5*dt;c.v=nv;c.s=(c.s+m)%BL;c.dist+=m;
    // weight transfer: nose dips under braking, body leans out of bends
    c.pitch+=(clamp(-c.a*.0065,-.018,.04)-c.pitch)*Math.min(1,dt*6);c.roll+=(clamp(-c.turn*.0055,-.032,.032)-c.roll)*Math.min(1,dt*4)}}
for(let i=0;i<500;i++)drive(.1);
window.__traffic=()=>{let gap=1e9,braking=0,n=0;for(const L of Object.values(lanes))for(let i=0;i<L.length;i++){const c=L[i],l=L[(i+1)%L.length];gap=Math.min(gap,((l.s-c.s+BL)%BL||BL)-l.half-c.half);if(c.a<-.9||c.v<.8)braking++;n++}return{n,smallestGap:+gap.toFixed(2),braking}};
const MB=new THREE.Matrix4(),MG=new THREE.Matrix4(),MT=new THREE.Matrix4(),MW=new THREE.Matrix4(),EU=new THREE.Euler();
function moveCars(){
  let dt=simPrev===null?0:clamp(ANIM-simPrev,0,.1);simPrev=ANIM;while(dt>1e-4){const h=Math.min(dt,.034);drive(h);dt-=h}
  FLEET.forEach(c=>{const T=c.T,u=(((c.dir*c.s/BL)%1)+1)%1,o=along(u,c.lat),a=Math.atan2(o.tx*c.dir,o.tz*c.dir),k=T.scale||1;
    const hide=Math.hypot(o.x-hcam.position.x,o.z-hcam.position.z)<9&&hcam.position.y<9,y=hide?-50:0,bob=Math.sin(c.dist*1.7+c.ph)*.007*Math.min(1,c.v/8);
    MG.makeRotationY(a).setPosition(o.x,y,o.z).scale(_o.scale.set(k,k,k));
    MB.copy(MG).multiply(MT.makeTranslation(0,.55+bob,0)).multiply(MW.makeRotationFromEuler(EU.set(c.pitch,0,c.roll))).multiply(MT.makeTranslation(0,-.55,0));
    for(const m of T.parts)m.setMatrixAt(c.i,MB);
    const brake=c.a<-.9||c.v<.8;T.parts[5].setColorAt(c.i,brake?LAMP_BRAKE:LAMP_RUN);T.q.setColorAt(c.i,brake?ROAD_BRAKE:ROAD_RUN);
    const flat=(m,z,yy,sx,sz)=>m.setMatrixAt(c.i,MW.copy(MG).multiply(MT.makeTranslation(0,yy,z)).scale(_o.scale.set(sx,1,sz)));
    flat(T.p,T.len,.12,1,1);flat(T.q,-T.len,.11,1,1);flat(T.sh,0,.05,T.track*3.4,T.len*2.5);
    if(T.ad)T.ad.setMatrixAt(c.i,MW.copy(MB).multiply(MT.makeTranslation(0,1.05,0)).scale(_o.scale.set(1,.9,7.6)));
    const spinA=(c.dist/(.37*k))%(Math.PI*2);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz],w)=>{MW.copy(MG).multiply(MT.makeTranslation(sx*T.track,.36,sz*T.axle)).multiply(MT.makeRotationX(spinA));T.w.setMatrixAt(c.i*4+w,MW);
      T.hub.setMatrixAt(c.i*4+w,MW.multiply(MT.makeTranslation(sx*.02,0,0)))})});
  TYPES.forEach(T=>{[...T.parts,T.w,T.hub,T.sh,T.p,T.q,T.ad].forEach(m=>{if(m)m.instanceMatrix.needsUpdate=true});T.parts[5].instanceColor.needsUpdate=true;T.q.instanceColor.needsUpdate=true});
  VANS.forEach(v=>{const u=(((v.dir*v.s/BL)%1)+1)%1,o=along(u,v.dir*10.2);v.g.position.set(o.x,0,o.z);v.g.rotation.y=Math.atan2(o.tx*v.dir,o.tz*v.dir)})}

// ---- flight: aerial view behind the intro, a dive into the street, then one endless auto-pilot shoot ----
const LEN=path.getLength(),wrap=u=>((u%1)+1)%1;
const onRoad=(u,lat,y)=>{const w=wrap(u),p=path.getPointAt(w);p.addScaledVector(nrm(path.getTangentAt(w)),lat);p.y=y;return p};
const near=u=>[...OVER,...GANT,BU[1],BU[3]].reduce((m,o)=>{const d=Math.min(Math.abs(u-o),1-Math.abs(u-o));return Math.max(m,Math.exp(-((d/.045)**2)))},0);
const height=u=>7+(1-near(wrap(u)))*13*Math.pow(Math.sin(Math.PI*((u*5+.15)%1)),2);
const UF=.955,US=.02,UE=UF-150/LEN;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
// a run along the road: ramp from v0 up to cruising speed and down to v1
const leg=(D,v0,vc,v1,Tr)=>{const Tc=Math.max(0,(D-(v0+vc)/2*Tr-(vc+v1)/2*Tr)/vc),d1=(v0+vc)/2*Tr;
  return{T:2*Tr+Tc,s(t){t=clamp(t,0,this.T);if(t<Tr)return v0*t+(vc-v0)*t*t/(2*Tr);if(t<Tr+Tc)return d1+vc*(t-Tr);const q=t-Tr-Tc;return d1+vc*Tc+vc*q+(v1-vc)*q*q/(2*Tr)}}};
const fovL=PT?86:56,fovC=PT?76:46;
const duckY=p=>{if(p.y<=40)for(const u of [...OVER.map(u=>[u,14.2]),...GANT.map(u=>[u,15.4]),[BU[1],13.2],[BU[3],9]]){const o=path.getPointAt(u[0]),q=Math.hypot(p.x-o.x,p.z-o.z);if(q<110)p.y=Math.min(p.y,u[1]-2.4+Math.max(0,q-30)*.2)}return p};
// The whole auto flight is ONE closed track: out along the road, round Asia's largest billboard, back along the
// road and a wide turn at the far end. Position, speed, heading and tilt are all filtered round the loop, so
// there is no seam and no sudden move anywhere.
const TRACK=(()=>{
  const K=[],add=(pos,v,w,u,dir,cine)=>K.push({pos,v,w,u,dir,cine});
  const dash=u=>1+1.15*ss(.03,.06,u)*(1-ss(.14,.2,u));
  const road=(u,lat,y,v,w,dir)=>add(duckY(onRoad(u,lat,y)),v*dash(wrap(u)),w,wrap(u),dir,false);
  const aU=a=>US+a/LEN,aF=a=>UF+a/LEN,weave=u=>Math.sin(u*Math.PI*14)*4.2;
  const o0=aU(62),o1=aF(-225),no=Math.round((o1-o0)*LEN/34);
  for(let i=0;i<=no;i++){const u=lerp(o0,o1,i/no),kA=ss(0,150,(u-o0)*LEN),kB=1-ss(o1-130/LEN,o1,u);
    road(u,lerp(-7,weave(u),kA)*kB,lerp(20,lerp(15,height(u),kA),kB),lerp(34,46,kA*kB),ss(o1-170/LEN,o1,u)*.7,1)}
  // [along the road from the board, sideways, height, speed, how much the lens is on the board]
  for(const [a,s,y,v,w] of [[-150,0,20,34,.9],[-85,0,15,30,.85],[-38,0,11,28,.1],[14,0,12,28,0],[62,-4,18,26,0],[98,-30,30,19,.35],[94,-68,42,20,.75],[48,-86,50,27,1],[-8,-80,54,27,1],[-58,-58,52,27,1],[-94,-26,44,27,1],[-122,-2,34,27,1],[-156,6,26,29,.85],[-198,5,20,36,.45]]){
    const wide=PT&&a>-120?1.3:1;add(onRoad(aF(a),s*wide,y),v,w,UF,1,true)}
  const b0=aF(-245),b1=aU(86),nb=Math.round((b0-b1)*LEN/34);
  for(let i=0;i<=nb;i++){const u=lerp(b0,b1,i/nb),kA=ss(0,150,(b0-u)*LEN),kB=1-ss(0,130,(b1+130/LEN-u)*LEN);
    road(u,lerp(weave(u)*kA,7,kB),lerp(lerp(20,height(u),kA),18,kB),lerp(48,28,kB),.3*(1-ss(0,130,(b0-u)*LEN)),-1)}
  // the turn: a wide, climbing half circle back onto the other carriageway
  let start=0;
  // one clean half circle: ease out to one side, round, ease back in
  for(const [a,s,y,v] of [[52,11,19,24],[26,20,21,19],[0,24,22,17],[-22,24,24,16],[-39,17,25,16],[-46,0,26,16],[-39,-17,25,16],[-22,-24,24,16],[2,-20,21,19],[30,-11,19,25]]){
    if(a===2)start=K.length;road(aU(a),s,y,v,0,s>0?-1:1)}
  const n=K.length,curve=new THREE.CatmullRomCurve3(K.map(k=>k.pos),true,'centripetal');
  const gauss=(arr,sig,turns=0)=>{const N=arr.length,R=Math.ceil(sig*3),ker=[];let sum=0;for(let j=-R;j<=R;j++){const g=Math.exp(-.5*(j/sig)**2);ker.push(g);sum+=g}
    return arr.map((_,i)=>{let s=0;for(let j=-R;j<=R;j++){const m=i+j,lap=Math.floor(m/N);s+=ker[j+R]*(arr[((m%N)+N)%N]+turns*lap)}return s/sum})};
  // 1) even steps along the distance flown
  const M=6000,fine=[],cum=[0];for(let i=0;i<=M;i++){fine.push(curve.getPoint((i/M)%1));if(i)cum.push(cum[i-1]+fine[i].distanceTo(fine[i-1]))}
  const total=cum[M],S=Math.round(total/1.5),ds=total/S,P=[],V_=[],W=[],I=[];let h=0,startS=0;
  for(let i=0;i<S;i++){const want=i*ds;while(cum[h+1]<want)h++;const f=(want-cum[h])/(cum[h+1]-cum[h]||1),t=(h+f)/M*n,k=Math.floor(t)%n,g=t-Math.floor(t),A=K[k],B=K[(k+1)%n];
    P.push(fine[h].clone().lerp(fine[h+1],f));V_.push(lerp(A.v,B.v,g));W.push(lerp(A.w,B.w,g));I.push(g<.5?k:(k+1)%n);if(k<start)startS=i}
  const X=gauss(P.map(p=>p.x),4),Y=gauss(P.map(p=>p.y),11),Z=gauss(P.map(p=>p.z),4),
    lim=V_.map((v,i)=>{const h_=k=>Math.atan2(X[(i+k+4+S)%S]-X[(i+k-4+S)%S],Z[(i+k+4+S)%S]-Z[(i+k-4+S)%S]),da=Math.abs(Math.atan2(Math.sin(h_(6)-h_(-6)),Math.cos(h_(6)-h_(-6))));return Math.min(v,Math.max(15,Math.sqrt(17*12*ds/Math.max(da,1e-3))))}),
    Vs=gauss(lim.map((v,i)=>{let m=v;for(let k=-14;k<=14;k++)m=Math.min(m,lim[(i+k+S)%S]);return m}),22),Ws=gauss(W,14);
  // 2) even steps in time
  const T=[0];for(let i=1;i<=S;i++)T.push(T[i-1]+ds/((Vs[i-1]+Vs[i%S])/2));
  const dur=T[S],N=Math.round(dur/.05),dt=dur/N,Q=[];let a=0;
  const atS=s=>{const m=((s%S)+S)%S,i=Math.floor(m),g=m-i,j=(i+1)%S;return V(lerp(X[i],X[j],g),lerp(Y[i],Y[j],g),lerp(Z[i],Z[j],g))};
  for(let i=0;i<N;i++){const t=i*dt;while(T[a+1]<t)a++;const s=a+(t-T[a])/(T[a+1]-T[a]),j=a%S,k=K[I[j]];Q.push({s,pos:atS(s),w:Ws[j],u:k.u,dir:k.dir,cine:k.cine})}
  // 3) where the lens points: ahead along the track, turning towards the board while it is the subject
  const bc=path.getPointAt(UF);bc.y=35;const wr=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const yaw=[],pit=[];let side=null,prevY=0;
  const first=Q.findIndex(q=>q.w<.01);
  for(let c=0;c<N;c++){const i=(first+c)%N,q=Q[i],ah=atS(q.s+30/ds),dx=ah.x-q.pos.x,dz=ah.z-q.pos.z,flat=Math.hypot(dx,dz);
    const yf=Math.atan2(dx,dz),pf=Math.atan2(ah.y*.55+5.5-q.pos.y,Math.max(flat,20));
    const bx=bc.x-q.pos.x,bz=bc.z-q.pos.z,yb=Math.atan2(bx,bz),pb=Math.atan2(bc.y-q.pos.y,Math.max(Math.hypot(bx,bz),45));
    if(q.w<.01)side=null;const dlt=wr(yb-yf);side=side===null?dlt:side+wr(dlt-side);
    let y=yf+(q.w<.01?0:side*q.w);y=c?prevY+wr(y-prevY):y;prevY=y;yaw[c]=y;pit[c]=lerp(pf,pb,q.w)}
  const turns=(yaw[N-1]+wr(yaw[0]-yaw[N-1]))-yaw[0],ys=gauss(yaw,.8/dt,turns),ps=gauss(pit,.8/dt);
  const rate=ys.map((y,c)=>(c<N-1?ys[c+1]-y:ys[0]+turns-y)/dt),rs=gauss(rate,.5/dt);
  for(let c=0;c<N;c++){const q=Q[(first+c)%N];q.yaw=ys[c];q.pit=ps[c];q.roll=clamp(rs[c]*.1,-.05,.05)*(1-q.w);q.turns=turns}
  let t0=0;for(let i=0;i<N;i++)if(Q[i].s<=startS)t0=i*dt;
  return{Q,N,dt,dur,t0}})();
function loopPose(time){
  const {Q,N,dt,dur,t0}=TRACK,t=(((time+t0)%dur)+dur)%dur,i=Math.floor(t/dt)%N,g=t/dt-Math.floor(t/dt),A=Q[i],B=Q[(i+1)%N];
  const pos=A.pos.clone().lerp(B.pos,g),wr=x=>Math.atan2(Math.sin(x),Math.cos(x)),y=A.yaw+wr(B.yaw-A.yaw)*g,p=lerp(A.pit,B.pit,g),w=lerp(A.w,B.w,g);
  return{pos,look:pos.clone().add(V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)).multiplyScalar(60)),fov:lerp(fovL,fovC,w),u:A.u,dir:A.dir,cine:A.cine,roll:lerp(A.roll,B.roll,g),yaw:y,pitch:p}}
await breathe();
// high above the city, slowly circling: what is seen through the X
const SKYC=path.getPointAt(.09),DIVE=5.2;
const skyPose=t=>{const a=2.2+t*.05;return{pos:V(SKYC.x+Math.cos(a)*185,178,SKYC.z+Math.sin(a)*185),look:V(SKYC.x,6,SKYC.z),fov:PT?80:56}};
let diveAt=null;
window.__dive=()=>{if(diveAt===null){diveAt=ANIM;zi=-1}};
window.__heroAt=t=>{diveAt=ANIM-t};window.__track=()=>({dur:TRACK.dur,dt:TRACK.dt,s:Array.from({length:Math.round(TRACK.dur*20)},(_,i)=>{const L=loopPose(i/20);return[L.pos.x,L.pos.y,L.pos.z,L.yaw,L.pitch,L.roll,L.cine?1:0,L.dir]})});
let heldT=null;window.__holdAt=t=>{heldT=t};
function livePose(){
  if(heldT!==null)diveAt=ANIM-heldT;
  if(diveAt===null)return Object.assign(skyPose(ANIM),{u:US,roll:0,dir:1});
  const td=ANIM-diveAt,L=loopPose(td);if(td>=DIVE)return L;
  // get over the road first, then drop onto it
  const A=skyPose(ANIM),k=clamp(td/DIVE),flat=ease(clamp(k/.76)),drop=ease(k),pos=A.pos.clone().lerp(L.pos,flat);pos.y=lerp(A.pos.y,L.pos.y,drop);
  return{pos,look:A.look.clone().lerp(L.look,ease(clamp((k-.08)/.92))),fov:lerp(A.fov,L.fov,drop),u:L.u,roll:L.roll*ss(.7,1,k),dir:1,diving:true}}
// billboard stops
{const gc=cvTex(128,128,q=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128)});
 const COL=[[1,.12,.1],[.2,.4,1],[.9,.95,.3],[1,.5,.15],[1,.6,.8],[.9,.9,1],[1,.85,.2],[.5,.7,1]];
 BB.forEach((b,i)=>{const t=path.getTangentAt(b.u),c=COL[i%COL.length],m=new THREE.Mesh(new THREE.PlaneGeometry(58,34),new THREE.MeshBasicMaterial({map:gc,color:new THREE.Color(c[0],c[1],c[2]),transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false}));
  const p=path.getPointAt(b.u).addScaledVector(nrm(t),b.side*-4);m.position.set(p.x,.5,p.z);m.rotation.set(-Math.PI/2,0,-Math.atan2(t.x,t.z)+Math.PI/2);hs.add(m)})}
const STOPS=BB.map((b,i)=>{const S=SPEC[i],side=b.side,u=b.u-S.dist*(PT?1.4:1)/LEN,lat=-side*(PT?-2:S.cl),pos=onRoad(u,lat,S.y),ahead=onRoad(b.u+.012,0,11),bc=V(b.pos.x,PT?S.ly-3:S.ly,b.pos.z);
  return{u,lat,pos,look:bc.lerp(ahead,PT?.03:S.bl),fov:PT?82:56,side}});
// never fly through a bridge or a gantry
const OBST=[...OVER.map(u=>[u,14.2]),...GANT.map(u=>[u,15.4]),[BU[1],13.2],[BU[3],9]].map(([u,low])=>({p:path.getPointAt(u),low}));
// Blend into each underpass over its approach, with no height cut at the boundary.
function duck(pos){
  for(const o of OBST){
    const d=Math.hypot(pos.x-o.p.x,pos.z-o.p.z);
    if(d<85)pos.y=lerp(Math.min(pos.y,o.low-2.4),pos.y,ss(17,85,d));
  }
  return pos;
}
const fp=path.getPointAt(.955),ft=path.getTangentAt(.955);
const FC=V(fp.x,35,fp.z),ORB=17,UP=V(0,1,0);
const orbitAngle=t=>{const p=clamp(t/ORB),e=lerp(p,.5-.5*Math.cos(Math.PI*p),.6),a=e*Math.PI*4;return a-.3*Math.sin(2*a)};
function orbit(t){const p=clamp(t/ORB),e=lerp(p,.5-.5*Math.cos(Math.PI*p),.6),s=Math.sin(e*Math.PI*2),th=orbitAngle(t);
  const r=(PT?108:68)*(1+(s>0?.12*s:.14*s)),pos=ft.clone().negate().applyAxisAngle(UP,th).setY(0).normalize().multiplyScalar(r).add(fp);
  pos.y=28+(s>0?52*s:15*s);
  return{pos,look:V(fp.x,(PT?30:33)-(s>0?5*s:0),fp.z),fov:PT?80:56}}
const FIN=orbit(0);
let orbT=0,orbT0=null;
window.__orbLen=ORB;
window.__orbAt=t=>{orbT0=ANIM-t};
const slideBg=()=>{const th=Math.sin(ANIM*.09)*.5,r=PT?122:82;return{pos:ft.clone().negate().applyAxisAngle(UP,th).setY(0).normalize().multiplyScalar(r).add(fp).setY(30+Math.sin(ANIM*.13)*8),look:V(fp.x,PT?-20:9,fp.z),fov:PT?80:58}};
const bez=(p0,p1,p2,p3,f)=>{const g=1-f;return p0.clone().multiplyScalar(g*g*g).addScaledVector(p1,3*g*g*f).addScaledVector(p2,3*g*f*f).addScaledVector(p3,f*f*f)};
// In a long crossing the camera and its target can pass one another. Interpolate
// headings on the short arc and keep the lens aimed ahead of the moving camera.
let crossingTurn;
function sightline(A,B,pos,f,crossing=false){
  const a=A.look.clone().sub(A.pos),b=B.look.clone().sub(B.pos);
  const yaw=Math.atan2(a.x,a.z),turn=Math.atan2(b.x,b.z)-yaw;
  const p=lerp(Math.atan2(a.y,Math.hypot(a.x,a.z)),Math.atan2(b.y,Math.hypot(b.x,b.z)),f);
  let delta=Math.atan2(Math.sin(turn),Math.cos(turn));
  // The automatic flight can cross the +/- pi seam mid-pan.
  if(crossing){
    if(crossingTurn!=null)delta=crossingTurn+Math.atan2(Math.sin(delta-crossingTurn),Math.cos(delta-crossingTurn));
    crossingTurn=delta;
  }
  const y=yaw+delta*f;
  const len=lerp(a.length(),b.length(),f);
  return pos.clone().addScaledVector(V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)),len);
}
function swoop(A,B,f){
  const dist=Math.hypot(A.pos.x-B.pos.x,A.pos.z-B.pos.z);
  // Rise before crossing the city blocks and tuck back into the avenue on descent.
  const lift=lerp(12,150,ss(20,265,dist));
  const along=ss(.085,.915,f)*.52+f*.48;
  const c1=A.pos.clone(),c2=B.pos.clone();
  c1.addScaledVector(A.look.clone().sub(A.pos).setY(0).normalize(),Math.min(14,dist*.19));
  c2.addScaledVector(B.look.clone().sub(B.pos).setY(0).normalize(),-Math.min(14,dist*.19));
  const pos=bez(A.pos,c1,c2,B.pos,along);
  const arch=4*f*(1-f);
  pos.y=lerp(A.pos.y,B.pos.y,ss(0,1,f))+lift*arch*(1.6-.6*arch);
  const look=sightline(A,B,pos,ss(0,1,f),true);
  look.y-=arch*Math.min(lift*.75,48);
  return{pos,look,fov:lerp(A.fov,B.fov,f)+arch*2.2};
}
// Move around the finale instead of crossing the billboard on a reverse scroll.
function arcAroundBoard(A,B,f){
  const a=A.pos.clone().sub(fp),b=B.pos.clone().sub(fp);
  const turn=Math.atan2(b.x,b.z)-Math.atan2(a.x,a.z);
  const radius=lerp(Math.hypot(a.x,a.z),Math.hypot(b.x,b.z),f);
  const pos=a.setY(0).setLength(radius).applyAxisAngle(UP,Math.atan2(Math.sin(turn),Math.cos(turn))*f).add(fp);
  pos.y=lerp(A.pos.y,B.pos.y,f);
  return{pos,look:A.look.clone().lerp(B.look,f),fov:lerp(A.fov,B.fov,f)};
}
function glide(i,f){
  const A=STOPS[i],B=STOPS[i+1],u=lerp(A.u,B.u,f),sn=Math.sin(Math.PI*f);
  const pos=duck(onRoad(u,lerp(A.lat,B.lat,ss(0,1,f)),lerp(A.pos.y,B.pos.y,f)+sn*4));
  // Look ahead through bends without swinging toward every local change in tangent.
  const target=onRoad(u+Math.min(.036,(B.u-A.u)*.48),0,12);
  const look=sightline(A,B,pos,ss(0,1,f)).lerp(target,sn*sn*.67);
  return{pos,look,fov:A.fov+sn*sn*2.4};
}
window.__sitePose=()=>{
  const sp=Math.max(0,SPOS),k=Math.min(9,Math.floor(sp+1e-6)),f=clamp(sp-k);window.__droneK=1;
  if(sp<8.001){orbT0=null;orbT=0}
  if(sp>8.999&&sp<9.001){if(orbT0===null)orbT0=ANIM-orbT;orbT=ANIM-orbT0}
  else orbT0=null;
  let r;
  if(sp<=0||sp>=1&&sp<=7||sp>=8)crossingTurn=null;
  if(sp<=0)r=livePose();
  else if(k===0)r=swoop(livePose(),STOPS[0],f);
  else if(k<7)r=glide(k-1,f);
  else if(k===7)r=swoop(STOPS[6],FIN,f);
  else if(k===8)r=arcAroundBoard(FIN,orbit(orbT),f);
  else r=arcAroundBoard(orbit(orbT),slideBg(),clamp(sp-9));
  // a little life while holding on a shot
  if(sp>0){r.pos.x+=Math.sin(ANIM*.5)*.35;r.pos.y+=Math.sin(ANIM*.75)*.18;r.look.y+=Math.sin(ANIM*.4)*.25}
  return{pos:r.pos.clone(),look:r.look,fov:r.fov,rv:clamp(SPOS-1,0,7)};
};
window.__dronePose=livePose;
{const raw=window.__sitePose;let sp=null,pA=-1;
 // critically damped spring toward the target: exact at any frame rate, never overshoots
 const spr=(x,v,t,k,dt)=>{const e=Math.exp(-k*dt),d0=x-t,tmp=(v+k*d0)*dt;return[t+(d0+tmp)*e,(v-k*tmp)*e]};
 const sv=(o,t,k,dt)=>{for(const c of ['x','y','z']){const r=spr(o.p[c],o.v[c],t[c],k,dt);o.p[c]=r[0];o.v[c]=r[1]}};
 window.__sitePose=()=>{const r=raw(),dt=Math.min(.05,Math.max(.001,pA<0?.016:ANIM-pA));pA=ANIM;
  const s0=Math.max(0,SPOS),near=Math.round(s0),hold=near>=1&&near<=7?1-sm(.05,.4,Math.abs(s0-near)):0;
  const pos=r.pos.clone(),look=r.look.clone();
  if(hold>0){const fw=look.clone().sub(pos).setY(0).normalize(),rt=V(fw.z,0,-fw.x);pos.addScaledVector(rt,Math.sin(ANIM*.19)*2.8*hold);pos.addScaledVector(fw,Math.sin(ANIM*.13+1)*1.2*hold)}
  if(sp===null)sp={P:{p:pos.clone(),v:V(0,0,0)},L:{p:look.clone(),v:V(0,0,0)},F:[r.fov,0]};
  // Matched tracking avoids looking back into the camera during a fast flight.
  sv(sp.P,pos,9,dt);sv(sp.L,look,9,dt);{const q=spr(sp.F[0],sp.F[1],r.fov,4.5,dt);sp.F=q}
  const T=ANIM,p2=sp.P.p,l2=sp.L.p,f2=sp.F[0];
  return{pos:p2.clone().add(V(Math.sin(T*.31)*.28,Math.sin(T*.23+1.3)*.15,Math.sin(T*.27+2.1)*.24)),look:l2.clone().add(V(Math.sin(T*.37+.5)*.3,Math.sin(T*.29)*.18,0)),fov:f2,rv:r.rv}}}
// point the existing location callouts at this city's billboards
boards.forEach((bd,i)=>{const b=BB[i];bd.bx=b.pos.x;bd.cy=b.cy;bd.bz=b.pos.z;bd.side=b.side;bd.edge=V(b.edge.x,b.cy,b.edge.z)});
{const bd=boards[7],e=fp.clone().addScaledVector(nrm(ft),-29);bd.bx=fp.x;bd.cy=17;bd.bz=fp.z;bd.side=1;bd.edge=V(e.x,22,e.z);
 NAMES[7]="ASIA'S LARGEST";['GULSHAN-1 CIRCLE · DHAKA','GULSHAN-2 CIRCLE · DHAKA','BANANI ROAD 11 · DHAKA','MOHAKHALI FLYOVER · DHAKA','TEJGAON LINK RD · DHAKA','FARMGATE · DHAKA','KARWAN BAZAR · DHAKA'].forEach((l,i)=>DET[i].loc=l);Object.assign(DET[7],{loc:'DHAKA, BANGLADESH',size:'210 × 66 FT',type:'MEGA BILLBOARD',face:'CITY APPROACH',reach:'~300K / DAY'})}

// ---------- the works: the city behind washes to white and each project slides across, left to right ----------
{const css=document.createElement('style');css.textContent=`
#dim,#galhead,#cards{display:none!important}
#txwash{position:absolute;inset:0;z-index:7;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(244,244,242,.28) 0%,rgba(244,244,242,.36) 28%,rgba(242,241,238,.9) 52%,rgba(236,235,232,.95) 100%)}
#txwork{position:absolute;left:0;top:0;width:100%;height:100%;z-index:8;pointer-events:none;opacity:0;visibility:hidden;color:#111;font-family:"Segoe UI",Arial,sans-serif;overflow:visible}
#txwork .wh{position:absolute;left:0;right:0;top:34px;text-align:center;font:700 30px "Segoe UI";letter-spacing:12px}#txwork .wh span{background:rgba(255,255,255,.88);padding:8px 14px 8px 22px}#txwork .wh i{color:#e10600;font-style:normal;margin-right:12px}
#txwork article{position:absolute;left:530px;top:392px;width:860px;background:#fff;box-shadow:0 40px 110px rgba(10,12,20,.28);pointer-events:auto;cursor:pointer;will-change:transform,opacity}
#txwork img{display:block;width:860px;height:430px}
#txwork .m{display:flex;align-items:center;gap:26px;padding:14px 30px 6px}#txwork .m>b{font:400 62px/1 Impact,"Arial Black";color:#e10600}
#txwork h3{margin:0;font:800 36px "Segoe UI";letter-spacing:8px}#txwork p{margin:4px 0 0;font:600 14px "Segoe UI";letter-spacing:4px;color:#8a1a14}
#txwork dl{display:flex;gap:60px;margin:0;padding:4px 30px 16px;font:700 11px "Segoe UI";letter-spacing:3px;color:#8b8d94}#txwork dd{margin:5px 0 0;font:700 17px "Segoe UI";letter-spacing:1px;color:#111}
#txwork .dots{position:absolute;left:0;right:0;bottom:56px;display:flex;justify-content:center;gap:12px}#txwork .dots i{width:34px;height:4px;background:rgba(0,0,0,.18);transition:background .3s}#txwork .dots i.on{background:#e10600}
#txwork .cue{position:absolute;left:0;right:0;bottom:24px;text-align:center;font:700 12px "Segoe UI";letter-spacing:6px;color:#4a4c55}
.pt #txwork .wh{top:80px;font-size:17px;letter-spacing:8px}.pt #txwork article{left:35px;top:430px;width:470px}.pt #txwork img{width:470px;height:235px}
.pt #txwork .m{gap:16px;padding:14px 20px 6px}.pt #txwork .m>b{font-size:50px}.pt #txwork h3{font-size:22px;letter-spacing:5px}.pt #txwork p{font-size:11px;letter-spacing:2px}
.pt #txwork dl{gap:22px;padding:6px 20px 18px;font-size:9px}.pt #txwork dd{font-size:12px}.pt #txwork .dots{bottom:96px}.pt #txwork .dots i{width:22px}.pt #txwork .cue{bottom:58px;font-size:10px;letter-spacing:3px}`;
document.head.appendChild(css)}
const WORKS=7;
const wash=document.createElement('div');wash.id='txwash';$('stage').appendChild(wash);
const work=document.createElement('div');work.id='txwork';
work.innerHTML='<div class="wh"><span><i>/</i>SELECTED WORK</span></div>'+[...Array(WORKS)].map((_,i)=>`<article data-i="${i}"><img src="${adCanvases[i].toDataURL('image/jpeg',.9)}" alt="${NAMES[i]}"><div class="m"><b>${String(i+1).padStart(2,'0')}</b><div><h3>${NAMES[i]}</h3><p>${DET[i].loc}</p></div></div><dl><div>SIZE<dd>${DET[i].size}</dd></div><div>TYPE<dd>${DET[i].type}</dd></div><div>DAILY REACH<dd>${DET[i].reach}</dd></div></dl></article>`).join('')+
  '<div class="dots">'+'<i></i>'.repeat(WORKS)+'</div><div class="cue">SCROLL FOR THE NEXT WORK</div>';
$('stage').appendChild(work);
const slides=[...work.querySelectorAll('article')],dots=[...work.querySelectorAll('.dots i')];
slides.forEach((el,i)=>el.addEventListener('click',()=>{const D=DET[i];$('mimg').src=adCanvases[i].toDataURL('image/jpeg',.92);$('mn').textContent=String(i+1).padStart(2,'0');$('mt').textContent=NAMES[i];$('ml').textContent=D.loc;
  $('mr').innerHTML=[['SIZE',D.size],['TYPE',D.type],['FACING',D.face],['DAILY REACH',D.reach]].map(r=>'<div><b>'+r[0]+'</b>'+r[1]+'</div>').join('');$('modal').classList.add('on')}));
function drawWork(sp){
  const k=sm(0,1,clamp(sp-9));wash.style.opacity=k;work.style.opacity=k;work.style.visibility=k>.01?'visible':'hidden';
  if(k<=.01)return;
  const at=clamp(sp-10,0,WORKS-1),step=PT?500:960;
  slides.forEach((el,i)=>{const d=i-at,a=Math.min(1,Math.abs(d));el.style.transform=`translateX(${-d*step+(1-k)*-160}px) scale(${1-.16*a})`;el.style.opacity=clamp(1-.55*Math.abs(d));el.style.pointerEvents=a<.5&&k>.9?'auto':'none';el.style.zIndex=String(10-Math.round(Math.abs(d)))});
  dots.forEach((el,i)=>el.classList.toggle('on',i===Math.round(at)));
}

// speed blur towards the edges, lens fringe, grain and vignette
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},k:{value:PT?.035:.048},fc:{value:new THREE.Vector2(.5,.5)},fr:{value:new THREE.Vector2(.3,.2)},fk:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float t,k,fk;uniform vec2 fc,fr;varying vec2 v;void main(){vec2 o=vec2(.5,.52),c=v-o;float d=dot(c,c);vec3 col=vec3(0.);for(int i=0;i<8;i++){float s=1.-k*d*float(i)/7.;col+=texture2D(tDiffuse,o+c*s).rgb;}col/=8.;float away=fk*smoothstep(1.,2.1,length((v-fc)/fr));if(away>.001){vec2 b=vec2(.0009,.0015)*away;vec3 soft=(texture2D(tDiffuse,v+b).rgb+texture2D(tDiffuse,v-b).rgb+texture2D(tDiffuse,v+vec2(b.x,-b.y)).rgb+texture2D(tDiffuse,v+vec2(-b.x,b.y)).rgb)*.25;col=mix(col,soft,away);col=mix(col,vec3(dot(col,vec3(.299,.587,.114))),.32*away)*(1.-.34*away);}col.r=mix(col.r,texture2D(tDiffuse,o+c*(1.+.0016*d*4.)).r,.35);float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,.92);col+=vec3(-.008,0.,.016)*(1.-l)+vec3(-.006,.001,.010)*l;col=col*col*(3.-2.*col)*.28+col*.72;vec3 q=fract(vec3(v.xyx*vec3(1113.,977.,1291.))*.1031+fract(t*.37));q+=dot(q,q.yzx+33.33);col+=(fract((q.x+q.y)*q.z)-.5)*.015;col*=1.-d*.75;gl_FragColor=vec4(col,1.);}'});
composer.addPass(grade);
// ---------- overlay UI ----------
const css=document.createElement('style');css.textContent=`
#wx{position:absolute;inset:0;pointer-events:none;z-index:4;color:#fff;font-family:"Segoe UI",Arial,sans-serif}
#wx .top{position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(rgba(0,0,0,.5),transparent)}
#wxloc{position:absolute;left:56px;top:46px;font:700 15px Consolas,monospace;letter-spacing:3px}
#wxlogo{position:absolute;left:50%;top:34px;transform:translateX(-50%);font:italic 900 42px "Arial Black",Impact;letter-spacing:-1px;white-space:nowrap}
#wxlogo span{color:#e10600}
#wxbtn{position:absolute;right:56px;top:34px;pointer-events:auto;cursor:pointer;border:0;border-radius:40px;background:rgba(12,12,16,.78);color:#fff;font:700 14px "Segoe UI";letter-spacing:3px;padding:16px 20px 16px 26px;backdrop-filter:blur(8px)}
#wxbtn i{display:inline-block;width:20px;height:20px;border-radius:50%;background:#e10600;margin-left:14px;vertical-align:-5px}
#wxzone{position:absolute;left:50%;top:46%;width:900px;height:220px;transform:translate(-50%,-50%)}
#wxzone path{fill:none;stroke:#ff2415;stroke-width:5;stroke-dasharray:900;stroke-dashoffset:900;transition:stroke-dashoffset .8s ease,opacity .4s;opacity:0}
#wxzone text{fill:#fff;font:900 100px "Arial Black",Impact;letter-spacing:4px;opacity:0;transition:opacity .45s,transform .6s;transform:translateY(18px);filter:drop-shadow(0 6px 18px rgba(0,0,0,.55))}
#wxzone.on path{stroke-dashoffset:0;opacity:1}#wxzone.on path:nth-of-type(2){transition-delay:.12s}#wxzone.on path:nth-of-type(3){transition-delay:.24s}
#wxzone.on text{opacity:1;transform:none;transition-delay:.25s}
#wxinfo{position:absolute;left:56px;bottom:56px;text-shadow:0 2px 10px rgba(0,0,0,.8)}
#wxno{font:700 14px Consolas,monospace;letter-spacing:4px;color:#ff6a5e}#wxname{font:400 30px "Segoe UI";margin-top:8px}
#wxmap{position:absolute;right:56px;bottom:46px;width:230px;height:230px;filter:drop-shadow(0 12px 30px rgba(0,0,0,.6))}
#wxcue{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);font:700 13px "Segoe UI";letter-spacing:6px;white-space:nowrap;background:rgba(12,12,16,.72);border-radius:30px;padding:13px 24px}
#wxfade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3}
 #wxhead{font:400 74px/1 Impact,"Arial Black";letter-spacing:2px}#wxhead b{color:#ff2415;font-weight:400}
#wxsub{font:700 14px "Segoe UI";letter-spacing:6px;color:#e6e6ea;margin-top:10px}
#wxstats{display:flex;gap:34px;margin:20px 0 26px;font:700 11px "Segoe UI";letter-spacing:3px;color:#b4b6bf}#wxstats b{display:block;font:400 34px Impact;color:#fff;letter-spacing:1px}
#wxcard{position:absolute;right:56px;top:300px;width:270px;padding:18px 20px;background:rgba(10,10,14,.68);border-left:3px solid #e10600;opacity:0;transform:translateX(40px);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
#wxcard.on{opacity:1;transform:none}#wxcard .h{font:700 11px Consolas;letter-spacing:5px;color:#ff6a5e}#wxcard .n{font:900 30px "Arial Black",Impact;margin-top:8px}#wxcard .l{font:500 12px "Segoe UI";letter-spacing:2px;color:#b9bbc4;margin-top:4px}
#wxcard .r{display:flex;gap:26px;margin-top:14px;font:700 10px "Segoe UI";letter-spacing:3px;color:#8d8f99}#wxcard .r b{display:block;font:700 15px "Segoe UI";letter-spacing:1px;color:#fff;margin-top:4px}
#wxbar0,#wxbar1{position:absolute;left:0;right:0;height:0;background:#000;z-index:2}#wxbar0{top:0}#wxbar1{bottom:0}
#wxnext{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);text-align:center;opacity:0;z-index:3;white-space:nowrap}
#wxnext span{display:block;font:700 11px Consolas;letter-spacing:7px;color:#ff6a5e}#wxnext b{display:block;font:900 30px "Arial Black",Impact;letter-spacing:6px;margin:6px 0 10px}#wxnext i{display:block;width:300px;height:2px;margin:0 auto;background:rgba(255,255,255,.2)}#wxnext em{display:block;height:2px;background:#e10600;width:0}
.sm #wxinfo{zoom:1.55}.sm #wxcard{zoom:1.5}.sm #wxloc,.sm #wxbtn{zoom:1.5}.sm #wxlogo{zoom:1.45}.sm #wxmap{zoom:1.35}.sm #wxcue{zoom:1.5}.sm #wxnext{zoom:1.5}
.sm #txwork .wh{zoom:1.4}.sm #txwork article .m{zoom:1.35}
.pt #wxhead{font-size:40px}.pt #wxsub{font-size:9px;letter-spacing:3px}.pt #wxstats{gap:18px;margin:12px 0 16px;font-size:8px;letter-spacing:2px}.pt #wxstats b{font-size:22px}.pt #wxcard{display:none}.pt #wxnext b{font-size:20px}.pt #wxnext i{width:200px}
.pt #wxloc{left:20px;top:84px;font-size:11px}.pt #wxlogo{left:20px;top:28px;transform:none;font-size:26px}
.pt #wxbtn{right:14px;top:24px;font-size:10px;padding:11px 12px 11px 16px;letter-spacing:2px}.pt #wxbtn i{width:14px;height:14px;margin-left:8px;vertical-align:-3px}
.pt #wxzone{width:520px;height:128px}.pt #wxinfo{left:20px;bottom:108px}.pt #wxname{font-size:19px}
.pt #wxmap{right:18px;bottom:300px;width:128px;height:128px}.pt #wxcue{bottom:34px;font-size:11px;letter-spacing:4px}`;
document.head.appendChild(css);
const wxFade=document.createElement('div');wxFade.id='wxfade';$('stage').appendChild(wxFade);
const wx=document.createElement('div');wx.id='wx';
const para=x=>`M${x} 190 L${x+92} 30 L${x+182} 30 L${x+90} 190 Z`;
wx.innerHTML=`<div class="top"></div><div id="wxloc">DHAKA - GULSHAN</div><div id="wxlogo">TRIGGER<span>&#10005;</span></div><button id="wxbtn">SELECTED WORK<i></i></button>
<svg id="wxzone" viewBox="0 0 900 220"><path d="${para(70)}"/><path d="${para(300)}"/><path d="${para(530)}"/><text x="450" y="146" text-anchor="middle">GULSHAN</text></svg>
<div id="wxinfo"><div id="wxhead">OWN THE <b>SKYLINE</b></div><div id="wxsub">BILLBOARD DESIGN &amp; INSTALLATION · BANGLADESH</div><div id="wxstats"><div><b>8</b>PRIME SITES</div><div><b>4</b>DISTRICTS</div><div><b>24/7</b>LED NETWORK</div></div><div id="wxno">TX 1</div><div id="wxname"></div></div><canvas id="wxmap" width="460" height="460"></canvas><div id="wxcard"><div class="h">NOW PASSING</div><div class="n" id="wxcn"></div><div class="l" id="wxcl"></div><div class="r"><div>SIZE<b id="wxcs"></b></div><div>REACH<b id="wxcr"></b></div></div></div><div id="wxbar0"></div><div id="wxbar1"></div><div id="wxnext"><span>NEXT STOP</span><b id="wxnn"></b><i><em id="wxnp"></em></i></div><div id="wxcue">SCROLL TO EXPLORE</div>`;
$('stage').appendChild(wx);
$('wxbtn').addEventListener('click',()=>window.__goto&&SPOS>=0&&window.__goto(10));
const mc=$('wxmap').getContext('2d');
function drawMap(){const p=hcam.position,dir=V(0,0,0);hcam.getWorldDirection(dir);const head=Math.atan2(dir.x,-dir.z);
  mc.clearRect(0,0,460,460);mc.save();mc.beginPath();mc.arc(230,230,224,0,7);mc.clip();mc.fillStyle='rgba(14,16,24,.88)';mc.fillRect(0,0,460,460);
  mc.translate(230,270);mc.rotate(-head);mc.scale(1.45,1.45);mc.translate(-p.x,-p.z);
  mc.strokeStyle='rgba(255,255,255,.09)';mc.lineWidth=1.5;for(let g=-600;g<=700;g+=46){mc.beginPath();mc.moveTo(g,-700);mc.lineTo(g,600);mc.stroke();mc.beginPath();mc.moveTo(-600,g-100);mc.lineTo(700,g-100);mc.stroke()}
  mc.beginPath();SP.forEach((q,i)=>i?mc.lineTo(q.x,q.z):mc.moveTo(q.x,q.z));mc.closePath();mc.strokeStyle='#cfd4e4';mc.lineWidth=15;mc.stroke();mc.strokeStyle='#e10600';mc.lineWidth=3;mc.stroke();
  mc.fillStyle='rgba(60,110,190,.55)';mc.beginPath();mc.ellipse(LAKE.x,LAKE.z,56,25,-LAKE.ang+Math.PI/2,0,7);mc.fill();
  ZONES.forEach(([zu,zn])=>{const q=path.getPointAt(wrap(zu+.03));mc.save();mc.translate(q.x,q.z);mc.rotate(head);mc.scale(1/1.45,1/1.45);mc.fillStyle='rgba(255,255,255,.85)';mc.font='700 21px "Segoe UI",Arial';mc.textAlign='center';mc.fillText(zn,0,-16);mc.restore()});
  BB.forEach(b=>{mc.fillStyle='#e10600';mc.beginPath();mc.arc(b.pos.x,b.pos.z,8,0,7);mc.fill();mc.strokeStyle='#fff';mc.lineWidth=2.5;mc.stroke()});mc.restore();
  mc.fillStyle='#fff';mc.beginPath();mc.moveTo(230,244);mc.lineTo(250,292);mc.lineTo(230,280);mc.lineTo(210,292);mc.closePath();mc.fill();
  mc.strokeStyle='rgba(255,255,255,.75)';mc.lineWidth=7;mc.beginPath();mc.arc(230,230,224,0,7);mc.stroke();}
const ZONES=[[0,'GULSHAN'],[.13,'BANANI'],[.25,'MOHAKHALI'],[.42,'TEJGAON'],[.52,'FARMGATE'],[.6,'KARWAN BAZAR']];
const zEl=$('wxzone'),zTx=zEl.querySelector('text');let zi=-1,zAt=-9;
// bars + "next stop" live outside #wx so they stay while the hero UI leaves
$('stage').appendChild($('wxbar0'));$('stage').appendChild($('wxbar1'));$('stage').appendChild($('wxnext'));
const prevP=V(0,0,0);let prevA=0,vel=0,cardI=-1;
// one broken (not-a-number) pixel would be smeared by the glow over the whole picture and black it out.
// Patched once here, before the shaders are warmed up: doing it per frame grew the shader and recompiled it every frame.
{const m=bloom.materialHighPassFilter,was=m.fragmentShader,now=was.replace(/(vec4\s+texel\s*=\s*texture2D\(\s*tDiffuse\s*,\s*vUv\s*\)\s*;)/,'$1 if(any(isnan(texel.rgb))||any(isinf(texel.rgb)))texel.rgb=vec3(0.0); texel.rgb=clamp(texel.rgb,vec3(0.0),vec3(60.0));');
 if(now===was)console.warn('bloom guard not applied');else{m.fragmentShader=now;m.needsUpdate=true}}
// if the machine cannot keep up, drop the reflection first, then render a little softer.
// The first seconds after the handover (shader / texture warm-up) are ignored, a drop needs two slow
// windows in a row, and the sharpness comes back (at most twice) once frames keep up with the display again.
// "Slow" is relative to the display's own frame interval (FRAME_MS): 27 ms at 60 Hz, as before, but a browser
// that runs at 30 fps is not mistaken for a slow machine.
let qLast=0,qSum=0,qN=0,qStep=0,qSlow=0,qFast=0,qBack=0;const qPR=renderer.getPixelRatio();
const qSetPR=pr=>{renderer.setPixelRatio(pr);composer.setPixelRatio(pr)};
function autoQuality(){const now=performance.now(),d=now-qLast;qLast=now;if(ANIM<T_HANDOFF+4||d>250||d<=0)return;qSum+=d;if(++qN<60)return;
  const avg=qSum/qN;qSum=qN=0;
  if(avg>=FRAME_MS*1.6){qFast=0;if(++qSlow<2)return;qSlow=0;
    if(qStep===0&&mirror){mirror.visible=false;roadM.transparent=false;roadM.opacity=1;roadM.depthWrite=true;roadM.needsUpdate=true;qStep=1}
    else if(qStep<2){qSetPR(qPR*.72);qStep=2}
    return}
  qSlow=0;
  if(qStep===2&&avg<=FRAME_MS*1.15&&qBack<2&&++qFast>=3){qSetPR(qPR);qStep=1;qFast=0;qBack++}}
window.__droneUpdate=()=>{
  autoQuality();
  const sp=Math.max(0,SPOS),moving=sp%1>.002&&sp%1<.998,f=sp%1;
  renderPass.scene=hs;renderPass.camera=camera;grade.enabled=true;wxFade.style.opacity=0;
  bloom.strength=.22;renderer.toneMappingExposure=1.2;
  const live=livePose();
  if(sp<.25&&live.roll)camera.rotateZ(live.roll*(1-sm(0,.25,sp)));
  // clearer, brighter air when high above the city
  {const high=sm(45,150,camera.position.y);hs.fog.density=lerp(.0034,.00205,high);renderer.toneMappingExposure=lerp(1.32,1.85,high)}
  drawWork(sp);
  hcam.position.copy(camera.position);hcam.quaternion.copy(camera.quaternion);
  // speed ramp: blur grows with how fast the drone is really moving
  const dt=Math.max(.001,ANIM-prevA),v=camera.position.distanceTo(prevP)/dt;if(v<2500)vel+=(v-vel)*(1-Math.exp(-dt*9));prevP.copy(camera.position);prevA=ANIM;
  grade.uniforms.k.value=(PT?.013:.018)+(sp>.002?clamp(vel/240)*.055:0);grade.uniforms.t.value=ANIM%40;
  dome.position.copy(camera.position);skyM.uniforms.t.value=ANIM;moveCars();movePeople();moveExtras();
  sl.forEach((m,i)=>{m.rotation.z=Math.sin(ANIM*.35+i*1.9)*.38;m.rotation.x=Math.cos(ANIM*.28+i)*.26});
  // pull the eye onto the board being shown
  {const n=Math.round(sp),hold=n>=1&&n<=9?1-sm(.05,.4,Math.abs(sp-n)):0;grade.uniforms.fk.value=hold*(sp>9.001?1-sm(9,9.4,sp):1);
   if(hold>0){const c=n<=7?V(BB[n-1].pos.x,BCY[n-1],BB[n-1].pos.z):FC.clone(),w=n<=7?BWD[n-1]:64,h=n<=7?BH[n-1]:21;
     camera.updateMatrixWorld();const right=V(1,0,0).applyQuaternion(camera.quaternion),a=c.clone().project(camera),bx=c.clone().addScaledVector(right,w/2).project(camera),ty=c.clone().add(V(0,h/2,0)).project(camera);
     grade.uniforms.fc.value.set(a.x*.5+.5,a.y*.5+.5);grade.uniforms.fr.value.set(Math.max(.13,Math.abs(bx.x-a.x)*.5*1.4),Math.max(.15,Math.abs(ty.y-a.y)*.5*1.5))}
   if(sp>8.999&&sp<9.001){grade.uniforms.k.value=.018;grade.uniforms.fk.value=.85;camera.rotateZ(Math.sin(orbitAngle(orbT))*-.045*Math.sin(Math.PI*clamp(orbT/ORB)))}}
  // cinematic bars and caption while flying between stops
  const fly=moving&&sp<8?sm(0,.18,f)*(1-sm(.82,1,f)):0,bar=(PT?3.5:7)*fly;
  $('wxbar0').style.height=bar+'%';$('wxbar1').style.height=bar+'%';
  $('wxnext').style.opacity=fly;
  if(fly>0){const up=Math.ceil(sp),dn=Math.floor(sp),to=dirUp?up:dn;$('wxnn').textContent=to===0?'NIGHT FLIGHT':String(to).padStart(2,'0')+'  '+NAMES[to-1];$('wxnp').style.width=((dirUp?f:1-f)*100)+'%'}
  if(Math.abs(sp-lastSp)>1e-5)dirUp=sp>lastSp;lastSp=sp;
  const uiK=(1-sm(0,.14,sp))*(diveAt===null?0:sm(.4,1.6,ANIM-diveAt));wx.style.opacity=uiK;wx.style.visibility=uiK>.01?'visible':'hidden';
  $('hud').style.opacity=String((+$('hud').style.opacity||0)*sm(.7,1,sp)*(1-fly));
  if(uiK>.01){
    const u=live.u;let z=0;ZONES.forEach((q,i)=>{if(u>=q[0]&&u<.97)z=i});if(live.cine)z=4;
    if(z!==zi&&diveAt!==null){zi=z;zAt=z===4?-99:ANIM+.5;zTx.textContent=z===4?"ASIA'S LARGEST":ZONES[z][1];zTx.style.fontSize=(zTx.textContent.length>9?(PT?58:72):'')+(zTx.textContent.length>9?'px':'');$('wxloc').textContent='DHAKA - '+(z===4?'THE BIG ONE':ZONES[z][1])}
    zEl.classList.toggle('on',ANIM>=zAt&&ANIM<zAt+1.9);
    const dir=live.dir||1;let bi=-1,gap=9;for(let i=0;i<7;i++){const g=wrap((BB[i].u-u)*dir);if(g<gap&&g>.004){gap=g;bi=i}}if(bi<0)bi=0;
    $('wxno').textContent=live.cine?'TX 8':'TX '+(bi+1);$('wxname').textContent=live.cine?"Asia's largest billboard":BB[bi].name;
    const show=!live.cine&&!live.diving&&diveAt!==null&&gap<.075;
    if(show&&cardI!==bi){cardI=bi;$('wxcn').textContent=NAMES[bi];$('wxcl').textContent=DET[bi].loc;$('wxcs').textContent=DET[bi].size;$('wxcr').textContent=DET[bi].reach}
    $('wxcard').classList.toggle('on',show);
    drawMap();
  }
};
let lastSp=0,dirUp=true;


document.fonts.ready.then(()=>{
  renderer.debug.checkShaderErrors=false;if(Q.has('nointro')||!document.getElementById('txintro'))window.frame(0);window.ready=true;
// The client's intro (site/intro/) is on screen from the first paint and starts by itself.
// Our city then flies high above, underneath it, and is what shows through the X. One scroll goes
// through the X and the drone descends into the street.
let siteStarted=false;
// the 3D view fills the whole window at any shape; the 1920x1080 layout stays centred on top of it
const bleed=()=>{
  const s=Math.min(innerWidth/VW,innerHeight/VH),bx=(innerWidth-VW*s)/2/s,by=(innerHeight-VH*s)/2/s,dpr=Math.min(devicePixelRatio||1,window.__LOW?1:1.5);
  stage.style.overflow='visible';
  for(const el of [cvs,$('vig'),$('dim'),$('wx'),$('txwash')])if(el)Object.assign(el.style,{left:-bx+'px',top:-by+'px',width:VW+2*bx+'px',height:VH+2*by+'px'});
  renderer.setSize(Math.round(innerWidth*dpr),Math.round(innerHeight*dpr),false);composer.setSize(Math.round(innerWidth*dpr),Math.round(innerHeight*dpr));
  camera.setViewOffset(VW,VH,-bx,-by,VW+2*bx,VH+2*by);window.__bx=bx;window.__by=by;
};
addEventListener('resize',bleed);bleed();
const startSite=()=>{
  if(siteStarted)return;siteStarted=true;
  const t0=performance.now();
  const loop=(now)=>{
    ANIM=(now-t0)/1000+T_HANDOFF;
    if(SPOS<0){SPOS=0;pos0=0;from=to=0;tA=-99}
    pos0=lerp(from,to,ease(clamp((ANIM-tA)/dur)));SPOS=pos0;
    window.frame(tsyn(pos0));requestAnimationFrame(loop);
  };
  ANIM=T_HANDOFF;lockUntil=T_HANDOFF+1.6;
  requestAnimationFrame(loop);
};
const intro=document.getElementById('txintro');
if(Q.has('poster')){ANIM=T_HANDOFF;SPOS=pos0=0;from=to=0;tA=-99;const still=()=>{window.frame(tsyn(0));requestAnimationFrame(still)};still()}
else if(Q.has('nointro')||!intro){if(intro)intro.remove();document.documentElement.classList.remove('txi');startSite();window.__dive()}
else{
  const f=intro,root=document.documentElement;
  let leaving=false,warm=false,liveAt=0,diveAt=0,focused=null;
  // compile the city's shaders in the background
  renderer.setRenderTarget(composer.readBuffer);                       // same program variants as the real frames
  // plus the glow's bright-pass filter: it is not part of the scene, and its NaN guard alone takes ~1 s
  // to link on some drivers (ANGLE / Direct3D), which otherwise lands on the first visible frame
  // (a quad without normals, like the pass's own full-screen quad, so the compiled program is the one it will ask for)
  const quadG=new THREE.PlaneGeometry(2,2);quadG.deleteAttribute('normal');
  const passes=new THREE.Scene();passes.add(new THREE.Mesh(quadG,bloom.materialHighPassFilter));
  // Some drivers (ANGLE / Direct3D) still finish each shader on its first real draw, which made the first
  // visible frame ~1 s long. So draw one object per shader into the offscreen buffer, a few shaders per
  // slice with a breather in between, before the city is allowed to start.
  const warmDraw=async()=>{
    const reps=new Map(),all=[];
    hs.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;all.push(o);
      if(o===mirror||(o.isInstancedMesh&&o.count===0))return;            // the mirror re-renders everything; empty sets draw nothing
      const m=Array.isArray(o.material)?o.material.map(x=>x.uuid).join():o.material.uuid;
      const k=m+'|'+(o.isInstancedMesh?1:0)+(o.instanceColor?1:0)+'|'+Object.keys(o.geometry.attributes).join();
      if(!reps.has(k))reps.set(k,o)});
    const keep=all.map(o=>[o,o.visible,o.frustumCulled]),list=[...reps.values()];
    // An early scroll can start the flight between batches. Never yield with
    // most of the city hidden, or overwrite a live frame with a warm-up draw.
    for(let i=0;i<list.length&&!siteStarted;i+=6){
      const target=renderer.getRenderTarget();
      try{
        all.forEach(o=>o.visible=false);
        list.slice(i,i+6).forEach(o=>{o.visible=true;o.frustumCulled=false});
        renderer.setRenderTarget(composer.readBuffer);
        renderer.render(hs,camera);
      }finally{
        renderer.setRenderTarget(target);
        keep.forEach(([o,v,fc])=>{o.visible=v;o.frustumCulled=fc});
      }
      await breathe();
    }
  };
  (renderer.compileAsync?Promise.all([renderer.compileAsync(hs,camera),renderer.compileAsync(passes,camera)]):Promise.resolve())
    .then(warmDraw).catch(()=>{}).then(()=>{warm=true});
  renderer.setRenderTarget(null);
  const leave=()=>{if(leaving)return;leaving=true;
    lockUntil=ANIM+2.6;root.classList.add('txin');root.classList.remove('txi');
    f.style.pointerEvents='none';f.style.transition='opacity .5s ease';f.style.opacity='0';
    setTimeout(()=>{f.remove();window.focus()},560);setTimeout(()=>root.classList.remove('txin'),1600)};
  const born=performance.now(),tell=msg=>{try{f.contentWindow.postMessage(msg,'*')}catch(e){}};
  addEventListener('keydown',e=>{if(!leaving&&['ArrowDown','PageDown',' '].includes(e.key))tell({tx:'dive'})});
  const watch=setInterval(()=>{if(leaving)return clearInterval(watch);
    const s=window.__tx||{};
    // the intro never reported in (frame blocked or failed): go straight to the site
    if(!s.stage){if(performance.now()-born>6000){startSite();window.__dive();leave()}return}
    if(!focused){focused=true;try{f.contentWindow.focus()}catch(e){}}
    // the city starts flying under the intro, high up, and is what shows through the X
    if(warm&&!siteStarted){startSite();liveAt=performance.now()}
    if(liveAt&&performance.now()-liveAt>200)tell({tx:'live'});
    // one scroll: through the X, and the drone drops out of the sky
    if(!diveAt&&(s.dive||s.through)){startSite();window.__dive();diveAt=performance.now();tell({tx:'live'})}
    if(diveAt&&(s.through||performance.now()-diveAt>1500))leave()},50);
}
  window.__goto=(k)=>{from=to=pos0=k;tA=-99;SPOS=k};
});
export {};
