// Each campaign has a square studio shot. Compose copy at the native aspect
// ratio of each installation, including bridge banners and portrait screens.
const palette=[
  ['#100007','#64030c','#ffffff','#ff3347'],
  ['#030728','#073789','#ffffff','#7fe8ff'],
  ['#fdf9a2','#e6f62a','#084426','#397d22'],
  ['#541104','#f96200','#ffffff','#ffce62'],
  ['#ffede3','#f8bbb2','#692135','#9b3844'],
  ['#080f1b','#435365','#ffffff','#ff4845'],
  ['#080908','#302512','#ffe041','#ffffff'],
  ['#020d1c','#12364b','#fff1d4','#f3c383']
];

export async function campaigns(brand){
  const photo=new Image();
  photo.src='/tex/dhaka-campaigns.webp';
  await photo.decode();
  const tile=(q,i,x,y,size)=>{
    const w=photo.width/3,h=photo.height/3;
    q.drawImage(photo,(i%3)*w+3,Math.floor(i/3)*h+3,w-6,h-6,x,y,size,size);
  };
  const lettering=(q,str,x,y,size,width,ink,face,spacing=0,center=false)=>{
    q.save();
    q.font=face.replace('@',Math.round(size)+'px');
    q.fillStyle=ink;q.textAlign=center?'center':'left';
    q.letterSpacing=spacing+'px';
    q.fillText(str,x,y,width);
    q.restore();
  };
  const bold='900 @ Arial, sans-serif',fine='600 @ Arial, sans-serif';
  const text=(q,t,x,y,size,width,c)=>lettering(q,t,x,y,size,width,c,bold);
  function draw(canvas,id,w,h){
    canvas.width=w;canvas.height=h;
    const q=canvas.getContext('2d'),i=id%8;
    const [, , , ,name,line,bn]=brand[i];
    const [base,light,ink,accent]=palette[i],portrait=w<1.49*h;
    const length=portrait?h:w,short=portrait?w:h,wide=w/h>3.75;
    const size=Math.min(length*.65,short*(wide?1.04:1.01));
    const offset=length-size;
    const gradient=()=>q.createLinearGradient(0,0,portrait?0:w,portrait?h:0);
    const bg=gradient();bg.addColorStop(0,base);bg.addColorStop(.78,light);
    q.fillStyle=bg;q.fillRect(0,0,w,h);
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const pic=layer.getContext('2d'),edge=(short-size)*.5;
    tile(pic,i,portrait?edge:offset,portrait?offset:edge,size);
    const mask=gradient();
    mask.addColorStop(offset/length,'#0000');
    mask.addColorStop((offset+size*.175)/length,'#000');
    pic.globalCompositeOperation='destination-in';pic.fillStyle=mask;pic.fillRect(0,0,w,h);
    q.drawImage(layer,0,0);
    const serif=i===4||i===7;
    const font=serif?'500 @ Georgia, serif':i===5||i===6||i===0?'italic 900 @ Arial, sans-serif':bold;
    const track=serif?.027:i===1?.017:-.007;
    if(portrait){
      lettering(q,name,w*.5,offset*.53,w*.32,w*.87,ink,font,w*track,true);
      lettering(q,line,w*.5,offset*.81,w*.076,w*.86,i===6?ink:accent,fine,w*.006,true);
    }else if(wide){
      lettering(q,name,w*.038,h*.72,h*.66,w*.345,ink,font,h*track);
      q.fillStyle=accent;q.fillRect(.408*w,.23*h,.004*w,.54*h);
      lettering(q,line,.445*w,h*.49,h*.254,w*.30,ink,bold,h*.006);
      lettering(q,bn,.445*w,h*.77,h*.19,w*.29,ink,'600 @ "Nirmala UI",sans-serif');
    }else{
      const x=w*.054,space=offset-x+.048*size;
      const textWidth=Math.min(space,w*.56);
      if(i===1||i===3||i===5){
        q.save();
        q.strokeStyle=accent;q.globalAlpha=.3;
        for(let j=0;j<7;j++){
          q.lineWidth=1.6;q.beginPath();q.moveTo(0,h*(.87+.032*j));
          q.bezierCurveTo(w*.25,h*1.21,w*.36,h*.72+j*9,offset+.058*size,h*(.91+j*.029));q.stroke();
        }
        q.restore();
      }
      lettering(q,name,x,h*.5,h*(serif?.345:.39),textWidth,ink,font,h*track);
      const sub=Math.min(textWidth,h*1.35);
      lettering(q,line,x,h*.682,h*.121,sub,ink,fine,h*.006);
      lettering(q,bn,x,h*.821,h*.088,sub,accent,'600 @ "Nirmala UI",sans-serif');
    }
    return canvas;
  }
  function finale(canvas){
    const q=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    q.textBaseline='alphabetic';q.textAlign='left';
    const grad=q.createLinearGradient(0,0,w,0);
    grad.addColorStop(0,'#070811');grad.addColorStop(.6,'#101934');grad.addColorStop(1,'#0b0617');
    q.fillStyle=grad;q.fillRect(0,0,w,h);
    tile(q,8,w-h*1.52,-h*.17,h*1.52);
    const shade=q.createLinearGradient(w-h*1.52,0,w,0);
    shade.addColorStop(0,'#101934');shade.addColorStop(.6,'#06081833');shade.addColorStop(1,'#07051126');
    q.fillStyle=shade;q.fillRect(w-h*1.52,0,h*1.52,h);
    lettering(q,'TRIGGER X',w*.05,h*.187,h*.112,w*.34,'#fa3542','italic '+bold,4);
    text(q,"ASIA'S LARGEST",w*.046,h*.469,h*.3,w*.585,'#fff');
    text(q,'BILLBOARD',w*.046,h*.795,h*.36,w*.55,'#ff283c');
    lettering(q,'DHAKA    /    BANGLADESH',w*.05,h*.943,h*.058,w*.4,'#f0e8de',fine,6);
    // A pair of offset, light-catching diagonal strokes forms the brand mark.
    q.save();q.translate(w*.796,h*.481);q.rotate(-.03);q.shadowColor='#ff092c';q.shadowBlur=36;
    for(const sign of [-1,1]){
      q.save();q.rotate(sign*.76);
      q.fillStyle=sign===1?'#fff':'#ff1532';q.fillRect(-.074*h,-.391*h,.148*h,.782*h);q.restore();
    }
    q.restore();
  }
  return {draw,finale};
}
