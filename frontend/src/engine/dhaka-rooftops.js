import * as THREE from 'three';

// A roof plan has a lift core, a service bay and a parapet. The very same
// coordinates drive the model and its baked shadows on the weatherproofing.
const count=8;
export function roofPlan(seed){
  const id=seed%(count*count);
  const sx=id&1?1:-1,sz=id&2?1:-1;
  return {x:sx*(.148+.035*((id*5)%4)),z:sz*(.118+.039*((id*3)%4)),
    w:.18+.04*(id%5),d:.205+.039*((id*7)%5),bay:-sx*.216,kind:(id*17%29)%5};
}

export function roofAtlas({cvTex,low,seeded}){
  const px=low?128:256;
  const map=cvTex(px*count,px*count,q=>{
    const rnd=seeded(69031);
    q.scale(px/256,px/256);
    for(let i=0;i<count*count;i++){
      const plan=roofPlan(i);
      q.save();
      q.translate((i%count)*256,Math.floor(i/count)*256);
      q.beginPath();q.rect(0,0,256,256);q.clip();
      q.fillStyle=['#868381','#73767b','#8f908b','#746963','#596267','#918679'][i%6];
      q.fillRect(0,0,256,256);
      // Concrete joints, patches and water damage along the upstand.
      q.strokeStyle='#1515172c';q.lineWidth=1;
      for(let x=4;x<256;x+=36)for(let y=4;y<256;y+=38){
        q.strokeRect(x,y,36,38);
        q.fillStyle=rnd()<.6?'#bbbbbb10':'#11161a11';q.fillRect(x,y,36,38);
      }
      for(let j=0;j<65;j++){
        const x=rnd()*256,y=rnd()*256,r=6+rnd()*32;
        const stain=q.createRadialGradient(x,y,0,x,y,r);
        stain.addColorStop(0,rnd()<.76?'#17151241':'#dacdac42');stain.addColorStop(1,'#14161900');
        q.fillStyle=stain;q.fillRect(x-r,y-r,r*2,r*2);
      }
      q.strokeStyle='#27262a6c';q.lineWidth=12;q.strokeRect(4,4,248,248);
      q.strokeStyle='#c5bfad';q.lineWidth=2;q.strokeRect(2,2,252,252);
      const cx=(.5+plan.x)*256,cy=(.5+plan.z)*256,bx=(.5+plan.bay)*256;
      // Paired service pipes and cable trays.
      for(const dy of [0,4,8]){
        q.strokeStyle=dy===0?'#494747':'#bbb5a3';q.lineWidth=dy===0?4:2;
        q.beginPath();q.moveTo(cx,cy);q.lineTo(cx,128+dy);q.lineTo(bx,128+dy);q.lineTo(bx,82);q.stroke();
      }
      function shadow(x,y,w,h){
        q.fillStyle='#10151ed9';q.fillRect(x-w/2-3,y-h/2-3,w+6,h+6);
        q.fillStyle='#14182aba';q.fillRect(x-w/2+5,y-h/2+5,w+9,h+3);
      }
      shadow(cx,cy,plan.w*256,plan.d*256);
      if(plan.kind===0){
        shadow(bx,123,63,137);
        for(let j=0;j<6;j++)for(let k=0;k<4;k++){
          q.fillStyle='#173049';q.fillRect(bx-32+k*16,54+j*23,15,21);
          q.fillStyle='#627389';q.fillRect(bx-32+k*16,54+j*23,15,1.6);
        }
      }else if(plan.kind===1){
        for(let j=0;j<3;j++)shadow(bx,88+j*39,24,26);
      }else if(plan.kind===2){
        q.fillStyle='#524536';q.fillRect(bx-19,34,38,184);
        for(let j=0;j<340;j++){
          q.fillStyle=['#32401f','#525e2f','#61713a','#35482c'][j%4];
          q.beginPath();q.arc(bx-17+rnd()*34,35+rnd()*179,2+rnd()*7,0,Math.PI*2);q.fill();
        }
      }else{
        for(let j=0;j<3;j++){
          shadow(bx,84+j*38,31,28);
          q.fillStyle='#acaaa0';q.fillRect(bx-15,70+j*38,31,28);
          q.fillStyle='#333943';q.beginPath();q.arc(bx,84+j*38,10,0,Math.PI*2);q.fill();
        }
      }
      q.restore();
    }
  });
  map.flipY=false;map.anisotropy=4;
  return map;
}

// Keep the equipment in relief on the buildings that pass beneath the camera.
export function roofEquipment({inst,low}){
  const fan=inst(new THREE.CylinderGeometry(1,1,1,10),new THREE.MeshStandardMaterial({color:0x262e35}),1600);
  const panel=inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x234568,roughness:.26,metalness:.36}),1600);
  return function fit({seed,dx,dz,w,d,h,box,stone,grey,sand,dark,leaf,tank,front,near}){
    const p=roofPlan(seed),cx=dx+p.x*w,cz=dz+p.z*d,bx=dx+p.bay*w;
    const core=1.89+.32*(seed%5),cw=p.w*w,cd=p.d*d;
    box(stone,cx,h+core/2,cz,cw,core,cd,grey);
    box(stone,cx,h+core,cz,cw+.29,.17,cd+.29,seed%4?grey:sand);
    if(!near&&!front)return;
    if(p.kind===1){
      for(let j=-1;j<=1;j++){
        const r=Math.min(1.03,d*.068);
        box(tank,bx,h+1.02,dz+j*.152*d,r,2.04,r);
        box(fan,bx,h+2.1,dz+j*.152*d,r*.44,.15,r*.44);
      }
    }else if(p.kind===0){
      box(stone,bx,h+.28,dz,w*.26,.47,d*.56,dark);
      for(let j=-1;j<=1;j++)box(panel,bx,h+.54,dz+j*d*.18,w*.245,1,d*.164);
    }else if(p.kind===2){
      box(stone,bx,h+.34,dz,.136*w,.68,d*.69,leaf);
    }else{
      for(let j=-1;j<=1;j++){
        const r=Math.min(w,d)*.044;
        box(stone,bx,h+.52,dz+j*.149*d,w*.122,1.04,d*.119,sand);
        box(fan,bx,h+1.07,dz+j*.149*d,r,.09,r);
      }
    }
    if(!front&&low)return;
    // The edge of the stair tower and ducts cast a distinct rim at sunset.
    box(stone,cx,h+core+.19,cz+cd*.38,cw*.84,.29,.23,dark);
    box(stone,cx,h+.23,dz+(cz-dz)*.5,.42,.4,Math.abs(cz-dz),grey);
    box(stone,(bx+cx)*.5,h+.23,dz,Math.abs(bx-cx),.4,.42,grey);
  };
}
