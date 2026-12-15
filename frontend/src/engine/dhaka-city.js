import * as THREE from 'three';
import { buildingShells, eveningSky } from './dhaka-architecture';
import { roofAtlas, roofEquipment } from './dhaka-rooftops';
import { buildAvenue } from './dhaka-streets';

// All façades and pavements share the billboard route's world coordinates.
// Roadside lots use metres along the spline and a setback from the centre line.
export async function buildDhaka(ctx){
  const {scene,SP,ST,BL,NS,nrm,inst,add,box1,low,cvTex,breathe,blocks,behind,FINP,seeded}=ctx;
  const {dome,skyM}=eveningSky(scene,ctx.weather,low);
  const blocksRand=seeded(741813);
  const pick=list=>list[Math.floor(blocksRand()*list.length)];
  const buildings=buildingShells(scene,roofAtlas(ctx),ctx.weather);
  const fitRoof=roofEquipment(ctx);
  await breathe();
  const stone=inst(box1,new THREE.MeshStandardMaterial({roughness:.83}),31000);
  const lamps=inst(box1,new THREE.MeshBasicMaterial(),5000);
  const tank=inst(new THREE.CylinderGeometry(.94,1,1,10),new THREE.MeshStandardMaterial({color:0x292d33}),1300);
  const warm=new THREE.Color(1.6,.84,.35),white=new THREE.Color(.96,1.14,1.3);
  const dark=new THREE.Color(0x323a43),alloy=new THREE.Color(0x909aa0);
  const sand=new THREE.Color(0xb9a588),grey=new THREE.Color(0x707881),leaf=new THREE.Color(0x32522f);
  const roofs=[],walls=[];
  const lakeIndex=Math.floor(NS*.141),lakeT=ST[lakeIndex];
  const lakePoint=SP[lakeIndex].clone().addScaledVector(nrm(lakeT),93);
  const LAKE={x:lakePoint.x,z:lakePoint.z,ang:Math.atan2(lakeT.x,lakeT.z)};
  const nearWater=(x,z,r)=>{
    const dx=x-LAKE.x,dz=z-LAKE.z;
    return ((dx*lakeT.x+dz*lakeT.z)/(108+r))**2+((dz*lakeT.x-dx*lakeT.z)/(42+r))**2<1;
  };
  const inIndustry=u=>u>.368&&u<.507||u>.67&&u<.748;
  const inBusiness=u=>u<.136||u>.198&&u<.323||u>.765&&u<.892;
  const district=(u,r)=>inIndustry(u)?(r<.52?6:r<.82?5:2):inBusiness(u)?(r<.88?pick([0,0,1,2,3]):4):pick([0,1,3,4,4,5]);
  // A grid of oriented rectangles keeps curved street corners and secondary lots clear.
  const grid=new Map(),step=54;
  const key=(x,z)=>Math.floor(x/step)*8192+Math.floor(z/step);
  function vacant(x,z,w,d,ry){
    const co=Math.cos(ry),si=Math.sin(ry);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const lots=grid.get(key(x+i*step,z+j*step));if(!lots)continue;
      for(const p of lots){
        const dx=x-p.x,dz=z-p.z;
        const a=Math.abs(co*p.co+si*p.si),b=Math.abs(co*p.si-si*p.co);
        if(Math.abs(dx*co-dz*si)*2<w+p.w*a+p.d*b+1.1 &&
           Math.abs(dx*si+dz*co)*2<d+p.d*a+p.w*b+1.1 &&
           Math.abs(dx*p.co-dz*p.si)*2<p.w+w*a+d*b+1.1 &&
           Math.abs(dx*p.si+dz*p.co)*2<p.d+d*a+w*b+1.1)return false;
      }
    }
    const id=key(x,z);
    if(!grid.has(id))grid.set(id,[]);
    grid.get(id).push({x,z,co,si,w,d});return true;
  }
  // Reserve the two existing billboard host buildings before laying out parcels.
  for(const [u,side,offset] of [[.5,1,31],[.575,-1,29]]){
    const i=Math.round(u*NS),v=SP[i].clone().addScaledVector(nrm(ST[i]),side*offset);
    vacant(v.x,v.z,26,32,Math.atan2(ST[i].x,ST[i].z));
  }

  // One atlas and one draw call for tenant lettering, entrance names and rooftop marks.
  const tenants=['NORTHLINE','VANTAGE','KONA','EAST BANK','ARCADIA','NEXUS','ALTERRA','THE AVENUE',
    'STUDIO 11','KAYRA','CAFÉ   09','ROAST','LUMEN','TERRACOTTA','GALLERY','ATELIER'];
  const brandMap=cvTex(1024,1024,q=>{
    q.textBaseline='middle';q.textAlign='center';
    tenants.forEach((label,i)=>{
      const x=(i%2)*512,y=Math.floor(i/2)*128;
      q.fillStyle=['#ff9c49','#64dfdc','#f45845','#ddc478'][i%4];
      q.fillRect(x+26,y+44,13,40);q.fillRect(x+44,y+31,13,53);
      q.fillStyle='#f4f3e9';q.font='bold 58px Arial,sans-serif';q.fillText(label,x+284,y+62,390);
    });
  });
  const labelPos=[],labelUV=[],labelIdx=[];
  function sign(x,y,z,ry,width,id){
    const cx=Math.cos(ry),sn=Math.sin(ry),k=labelPos.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const l=(.5-u)*width;
      labelPos.push(x+l*sn,y+(v-.5)*width/4,z+l*cx);
      labelUV.push(((id%2)+u)/2,1-(Math.floor(id/2)+1-v)/8);
    }
    labelIdx.push(k,k+1,k+2,k,k+2,k+3);
  }
  const stores=Array.from({length:4},(_,i)=>{
    const texture=new THREE.TextureLoader().load('/tex/shop'+i+'.jpg');
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    return inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,color:0xdfd8cd}),180);
  });
  // Shaded terraces and loading bays reuse two small procedural textures.
  const greenery=cvTex(512,128,q=>{
    const r=seeded(7031);
    for(let x=0;x<512;x+=2){
      const bottom=40+32*r()+19*Math.sin(x*.071);
      q.fillStyle='#243326';q.fillRect(x,26+r()*9,3,bottom);
    }
    for(let i=0;i<4700;i++){
      const x=r()*512,y=11+r()*75+9*Math.sin(x*.12)+14*Math.sin(x*.071);
      const l=(1.26-.006*y)*(.53+.67*r());
      q.fillStyle='rgb('+[82*l|0,104*l|0,43*l|0].join(',')+')';
      q.beginPath();q.ellipse(x,y,2,3+r()*4,r()*3,0,7);q.fill();
    }
  });
  const vines=inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    side:THREE.DoubleSide,map:greenery,alphaTest:.46,color:0xccc8bf}),1250);
  const shutter=cvTex(256,256,q=>{
    for(let j=0;j<256;j+=8){
      q.fillStyle='#626970';q.fillRect(0,j,256,8);
      q.fillStyle='#303436';q.fillRect(0,j,256,2);
      q.fillStyle='#858a91';q.fillRect(0,j+3,256,1);
    }
  });
  const shutters=inst(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({
    map:shutter,roughness:.54,metalness:.24}),170);
  const entrances=[];
  function develop(x,z,ry,w,d,h,style,front,seed){
    const co=Math.cos(ry),sn=Math.sin(ry),a=w*.5,b=d*.5;
    const box=(mat,dx,y,dz,sx,sy,sz,color)=>add(mat,x+co*dx+sn*dz,y,z-sn*dx+co*dz,ry,sx,sy,sz,color);
    const label=(dx,y,dz,width,id)=>sign(x+co*dx+sn*dz,y,z-sn*dx+co*dz,ry,width,id);
    const block=(dx,dz,W,D,y,H,kind,bevel=0)=>buildings.volume(x+co*dx+sn*dz,z-sn*dx+co*dz,ry,W,D,y,H,kind,seed,bevel);
    const vine=(dx,y,dz,width,height)=>{
      add(vines,x+co*dx+sn*dz,y,z-sn*dx+co*dz,ry+Math.PI/2,width,height,1);
    };
    const glass=style<4,plant=style===6;
    const accent=style===2?sand:alloy,light=seed%3<1?white:warm;
    const podium=front&&h>=11?(glass?6.9:4.7):0;
    const bevel=glass&&style!==1?Math.min(3.4,d*.13):0;
    const setback=h>34&&seed%4<2?Math.round(h*.18/3.78)*3.78:0;
    if(podium){
      block(-.9,0,w-1.8,d-.24,.2,podium-.2,7);
      box(stone,.18,podium-.13,0,w+.66,.34,d+.42,accent);
      if(glass){
        // Double-height glazed lobby, portal canopy, recessed soffit and a lit tenant fascia.
        const entry=Math.min(d*.6,13);
        for(let j=0;j<=6;j++)box(stone,a-.29,podium/2,(j-3)*(d-.6)/6,.6,podium,.32,accent);
        box(stone,a+.54,4.5,0,4.7,.38,entry+1.2,dark);
        box(lamps,a+2.9,4.46,0,.08,.087,entry+.98,light);
        box(stone,a-.55,5.56,0,.54,2.09,d-.55,dark);
        label(a-.24,5.58,0,Math.min(8.4,d*.49),seed%8);
        for(const side of [-1,1]){
          box(stone,a+.28,.54,side*(b-1.64),2.8,.69,2.88,grey);
          box(stone,a+.27,1.04,side*(b-1.64),2.52,.54,2.7,leaf);
          vine(a+1.55,1.14,side*(b-1.64),2.89,1.25);
          // A cove light behind the canopy and a pair of bronze door pulls.
          box(lamps,a-1.31,4.23,side*entry*.27,.15,.087,entry*.39,light);
          box(stone,a-1.61,1.59,side*.17,.09,1.21,.065,sand);
          box(stone,a-1.59,2.1,side*2.16,.14,4.2,.135,alloy);
        }
      }else{
        const count=Math.max(2,Math.floor(d/7.2)),span=(d-.4)/count;
        for(let j=0;j<count;j++){
          const dz=(j+.5)*span-b+.2;
          const pic=plant&&j>0?shutters:stores[(seed+j)%4];
          add(pic,x+(a-1.65)*co+dz*sn,1.94,z-(a-1.65)*sn+dz*co,ry+Math.PI/2,span-.19,3.32,1);
          box(stone,a-.6,2.13,dz-span/2,2.7,4.26,.24,grey);
          box(stone,a-.46,3.95,dz,2.72,1.27,span,dark);
          box(lamps,a+.53,3.29,dz,.11,.06,span-.29,light);
          if(plant&&j>0){
            for(const edge of [-1,1]){
              box(stone,a+.17,.89,dz+edge*(span*.5-.66),.23,1.25,.23,dark);
              box(lamps,a+.17,1.25,dz+edge*(span*.5-.66),.25,.22,.25,warm);
            }
          }
          if(!plant||j===0)label(a+.96,3.96,dz,Math.min(5.3,span-.23),8+(seed+j)%8);
        }
      }
      entrances.push({x:x+(a+1.4)*co,z:z-(a+1.4)*sn,ry,d,light});
    }
    const H=h-setback;
    block(0,0,w,d,podium,H-podium,style,bevel);
    if(setback)block(-w*.063,d*.067,w*.79,d*.77,H,setback,style,bevel*.68);
    if(front&&h>10){
      const floors=Math.max(1,Math.round((H-podium)/(plant?4.8:glass?3.78:3.34)));
      const dy=(H-podium)/floors;
      if(glass){
        if(style===0||style===3){
          // Chamfered glass tower with a stone spine and external shading fins.
          const edge=b-bevel-.68;
          for(const side of [-1,1]){
            box(stone,a+.23,(H+podium)/2,side*edge,.88,H-podium,1.02,accent);
            if(seed%2===0)box(lamps,a+.68,(H+podium)/2,side*edge,.06,H-podium,.09,light);
          }
          if(style===3)for(let i=0;i<=8;i++){
            box(stone,a+.3,(H+podium)/2,(i/4-1)*(edge-.56),.67,H-podium,.12,accent);
          }
          for(let j=2;j<floors;j+=4)box(stone,a+.11,podium+j*dy,0,.42,.4,d-2*bevel,grey);
        }else{
          for(let j=1;j<=floors;j++){
            const y=podium+j*dy;
            box(stone,a+.4,y,0,1.18,.25,d+.44-2*bevel,accent);
            for(const side of [-1,1])box(stone,0,y,side*(b+.18),w-2*bevel,.24,.48,accent);
            if(style===1)for(const delta of [.49,.84])box(stone,a+.6,y-delta,0,.78,.088,d+.15,alloy);
          }
          if(style===1)for(const side of [-1,1])box(stone,a+.79,(H+podium)/2,side*d*.31,.93,H-podium,.26,grey);
        }
        if(style===2||style===0){
          const span=d-2*bevel-1;
          // Planted sky gardens break up the glass storeys. The upper floor
          // projects beyond the planting bed to shade the terrace below.
          for(let j=1+seed%2;j<floors-1;j+=3){
            const y=podium+j*dy;
            box(stone,a+.86,y,0,1.98,.26,span,accent);
            box(stone,a+1.46,y+.34,0,.73,.61,span,dark);
            box(stone,a+1.48,y+.76,0,.68,.46,span-.3,leaf);
            box(lamps,a+1.78,y-.16,0,.064,.05,span-.15,warm);
            const bays=Math.ceil(span/4.5);
            for(let n=0;n<bays;n++){
              vine(a+1.88,y+.68,((n+.5)/bays-.5)*span,span/bays+.15,1.53+.3*((n+j)%2));
            }
          }
        }
        if(h>26&&seed%3!==1){
          const width=Math.min(d-2*bevel,10.8);
          box(stone,a+.46,H-1.62,0,1.34,2.98,width+.4,dark);
          label(a+1.18,H-1.56,0,width,(seed+5)%8);
        }
      }else if(plant){
        for(let j=-3;j<=3;j++)box(stone,a+.12,H*.5,j*d*.15,.5,H,.33,alloy);
        for(const side of [-1,1]){
          box(stone,side*w*.31,H+1.42,0,1.82,2.9,d*.74,grey);
          box(stone,side*w*.31,H+3,0,2.24,.22,d*.78,alloy);
        }
      }else{
        // Deep verandas with perforated terracotta end walls.
        const sign=seed%2===0?1:-1;
        for(let j=0;j<floors;j++){
          const y=podium+dy*j,span=d*.59;
          box(stone,a+.7,y,sign*d*.125,1.86,.22,span,sand);
          box(stone,a+1.55,y+.53,sign*d*.125,.16,.89,span,grey);
          box(stone,a+1.58,y+1.16,sign*d*.125,.08,.074,span,dark);
          if((seed+j)%3===1)box(stone,a+1.34,y+1.15,sign*d*.18,.48,.48,span*.52,leaf);
          if((seed+j)%3===1)vine(a+1.66,y+1.19,sign*d*.18,span*.53,1.09);
          if(j%2)box(stone,a+.27,y+.64,-sign*d*.34,.65,.72,1.02,alloy);
        }
        box(stone,a+.57,(H+podium)/2,-sign*d*.22,1.24,H-podium,d*.09,sand);
      }
    }
    if(h>11){
      const rw=setback?w*.79:w,rd=setback?d*.77:d;
      const dx=setback?-w*.063:0,dz=setback?d*.067:0;
      const near=Math.hypot(x-LAKE.x,z-LAKE.z)<307;
      fitRoof({seed,dx,dz,w:rw,d:rd,h,box,stone,grey,sand,dark,leaf,tank,front,near});
      if(front){
        // A low coping catches light along the otherwise dark roof silhouette.
        for(const s of [-1,1]){
          box(stone,dx+s*(rw*.5-.16),h+.21,dz,.25,.42,rd-2*bevel,grey);
          if(h<=35||!glass)box(stone,dx,h+.21,dz+s*(rd*.5-.16),rw-2*bevel,.42,.25,grey);
        }
      }
      if(glass&&h>35){
        for(const side of [-1,1]){
          box(lamps,dx+side*(rw*.5+.02),h-.12,dz,.09,.12,rd-2*bevel,light);
          box(stone,dx,h+.32,dz+side*(rd*.5-.13),rw-2*bevel,.64,.26,grey);
        }
      }
    }
    roofs.push([x,h,z,w,d,ry]);
  }
  let serial=0;
  function allocate(i,side,offset,w,d,h,kind,front,lot){
    const t=ST[i],v=lot?lot.v:SP[i].clone().addScaledVector(nrm(t),side*(offset+w/2));
    const x=v.x,z=v.z,r=Math.hypot(w,d)*.5;
    const ry=lot?lot.ry:Math.atan2(t.x,t.z)+(side<0?Math.PI:0);
    if(nearWater(x,z,r)||blocks(x,z,r*.86))return false;
    for(let j=0;j<NS;j+=4){
      const dx=SP[j].x-x,dz=SP[j].z-z;
      if(dx*dx+dz*dz<(21.7+r*.82)**2)return false;
    }
    if(!vacant(x,z,w,d,ry))return false;
    const radius=v.distanceTo(FINP)-r;
    if(radius<123)h=Math.min(6.4+(serial%3)*1.3+Math.max(0,radius-100)*.51,h);
    else if(behind(x,z,r*.7))h=Math.min(h,front?13:19);
    if(front){
      // Set the vinyl support frame outside the deepest terrace, sill or fin.
      const clearance=kind===0||kind===2?2.04:kind===4||kind===5?1.84:1.36;
      walls.push({x,z,w,dp:d,h,ry,side:1,i,streetSide:side,clearance});
    }
    develop(x,z,ry,w,d,h,kind,front,++serial);return true;
  }

  // Keep side streets open at every third or fourth parcel.
  for(const side of [-1,1]){
    for(let s=4,n=0;s<BL-6;n++){
      const u=s/BL,i=Math.floor(u*NS),k=district(u,blocksRand());
      const w=k===6?26:15+blocksRand()*9,d=k===6?31:16+blocksRand()*13;
      const h=k<4?6.9+3.78*(5+Math.floor(blocksRand()*10)):k===6?14.3:4.7+3.34*(3+Math.floor(blocksRand()*6));
      const placed=allocate(i,side,23.6+blocksRand()*2.4,w,d,h,k,true);
      s+=placed?d+2+(n%4===0?8:0):4.6;
    }
  }
  buildings.flush();await breathe();
  // Beyond the avenue, lay out six plots per block. The two pitches also
  // drive the pavement material, keeping the narrow access lanes continuous.
  const plan={width:87,depth:60,angle:.14,x:-203,z:138,gardens:[]};
  const ca=Math.cos(plan.angle),sa=Math.sin(plan.angle);
  const nearRoad=(x,z)=>{
    let index=0,best=Infinity;
    for(let i=0;i<NS;i+=7){
      const d=(x-SP[i].x)**2+(z-SP[i].z)**2;
      if(d<best){best=d;index=i}
    }
    return index;
  };
  const backlots=[];
  for(let x=-10;x<=10;x++)for(let z=-15;z<=15;z++){
    const dx=x*plan.width,dz=z*plan.depth;
    const X=plan.x+dx*ca+dz*sa,Z=plan.z-dx*sa+dz*ca;
    const i=nearRoad(X,Z);
    const dist=Math.hypot(X-SP[i].x,Z-SP[i].z);
    if(dist>(low?398:485))continue;
    backlots.push({i,X,Z,dist});
  }
  backlots.sort((a,b)=>a.dist-b.dist);
  for(const [index,{i,X,Z,dist}] of backlots.entries()){
    const local=seeded(60301+index*29);
    const corporate=inBusiness(i/NS)&&dist<155;
    const industrial=inIndustry(i/NS);
    const base=industrial?3:4+Math.floor(local()*5);
    const rows=industrial?2:3;
    for(let u=0;u<rows;u++)for(let v=0;v<2;v++){
      const spacing=industrial?37:25;
      const dx=(u-(rows-1)/2)*spacing+(local()-.5)*1.2;
      const dz=(v-.5)*24+(local()-.5)*1.7;
      const center=new THREE.Vector3(X+dx*ca+dz*sa,0,Z-dx*sa+dz*ca);
      const tower=local()<(corporate?.51:industrial?.04:.105);
      const k=tower?Math.floor(local()*4):industrial&&local()<.69?6:local()<.75?4:5;
      const w=spacing-2.8-local()*4,d=22-local()*4;
      const h=tower?35+local()*39:k===6?10+local()*8:(base+Math.floor(local()*5))*3.28;
      if(dist>300&&low&&local()<.23)continue;
      const built=allocate(i,1,0,w,d,h,k,false,{v:center,ry:plan.angle+Math.PI*v});
      if(built&&dist<310&&!industrial){
        // Keep planting inside the plot boundary, clear of the public lanes.
        const edge=(v===0?-1:1)*(d*.5+1.27);
        plan.gardens.push({x:center.x+edge*sa,z:center.z+edge*ca,w});
      }
    }
    if(index%48===47){buildings.flush();await breathe()}
  }
  buildings.flush();
  const labels=new THREE.BufferGeometry();
  labels.setAttribute('position',new THREE.Float32BufferAttribute(labelPos,3));
  labels.setAttribute('uv',new THREE.Float32BufferAttribute(labelUV,2));
  labels.setIndex(labelIdx);
  scene.add(new THREE.Mesh(labels,new THREE.MeshBasicMaterial({map:brandMap,transparent:true,depthWrite:false,color:new THREE.Color(1.7,1.65,1.42)})));
  const street=await buildAvenue(ctx,LAKE,entrances,walls,plan);
  // The two billboard hosts are placed by the original artwork assembly.
  function putB(x,z,w,d,h,ry,k){
    buildings.volume(x,z,ry,w,d,0,h,k,++serial);
    buildings.flush();
  }
  return {dome,skyM,LAKE,roofs,walls,putB,...street};
}
