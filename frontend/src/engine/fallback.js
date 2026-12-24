// @ts-nocheck

// Is WebGL available at all? Checked before anything 3D is created, so a visitor without it never meets a broken scene.
window.__txGL=(function(){try{if(/[?&]fallback\b/.test(location.search))return false;var c=document.createElement('canvas'),g=c.getContext('webgl2');return !!(g&&g.getParameter)}catch(e){return false}})();
// The same content as the 3D site, as plain HTML + CSS: navigation, portfolio and contact all work without WebGL.
// real contact details go here (email, phone, WhatsApp) and show up as buttons in both the 3D site and this page
window.__TX_CONTACT={url:'https://www.triggerxbd.com',email:'',phone:'',whatsapp:''};
window.__txFallback=function(why){
  if(window.__txFbOn)return;window.__txFbOn=true;window.__txWhy=why;
  var CONTACT=window.__TX_CONTACT;
  var W=[['TRIGGER X','GULSHAN-1 CIRCLE · DHAKA','80 × 40 FT','3D CURVED LED','~120K / DAY','#8e0c10','#fff','tex/prod0.webp'],
   ['NOVA','GULSHAN-2 CIRCLE · DHAKA','92 × 28 FT','OVERHEAD GANTRY','~95K / DAY','#1a3fd1','#fff','tex/prod1.webp'],
   ['RIVA','BANANI ROAD 11 · DHAKA','72 × 38 FT','V-SHAPE UNIPOLE','~110K / DAY','#f1c232','#0b3b1f','tex/prod2.webp'],
   ['KAIRO','MOHAKHALI FLYOVER · DHAKA','100 × 16 FT','FOOT OVERBRIDGE','~140K / DAY','#ef6a1b','#fff','tex/prod3.webp'],
   ['AURA','TEJGAON LINK RD · DHAKA','80 × 36 FT','ROOFTOP','~150K / DAY','#f3d4df','#6b0f3a','tex/prod4.webp'],
   ['APEX','FARMGATE · DHAKA','52 × 100 FT','BUILDING WRAP','~80K / DAY','#e8eaee','#0b0b0d','tex/prod5.webp'],
   ['VOLT','KARWAN BAZAR · DHAKA','40 × 62 FT','360° LED TOWER','~130K / DAY','#f5c400','#0b0b0d','tex/prod6.webp'],
   ["ASIA'S LARGEST",'DHAKA, BANGLADESH','210 × 66 FT','MEGA BILLBOARD','~300K / DAY','#0a0a0a','#fff','']];
  var X='1.6,0 31.6,0 50.2,28.6 69,0 97.7,0 66,50 99.9,100 69.2,100 49.8,69.1 30.5,100 0.1,100 34,50';
  var xs='<svg viewBox="0 0 100 100" class="fx" aria-hidden="true"><polygon points="'+X+'" fill="#e6e5df"/></svg>';
  var st=document.createElement('style');
  st.textContent='html.txfb,html.txfb body{overflow:auto!important;height:auto!important;background:#050505!important}html.txfb body>*:not(#txfb):not(#network){display:none!important}'+
  '#txfb{position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;z-index:100000;background:#050505;color:#fff;font-family:"Segoe UI",system-ui,Arial,sans-serif;scroll-behavior:smooth;-webkit-overflow-scrolling:touch}'+
  '#txfb *{box-sizing:border-box}#txfb a{color:inherit;text-decoration:none}#txfb .fx{display:inline-block;height:.8em;width:.85em;vertical-align:-.06em;margin-left:.06em}'+
  '#txfb nav{position:fixed;left:0;right:0;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:18px 5vw;background:linear-gradient(#050505e6,#0500);}'+
  '#txfb .logo{font:italic 900 26px "Arial Black",Impact,sans-serif;letter-spacing:-1px}#txfb nav div{display:flex;gap:28px;font:700 12px "Segoe UI";letter-spacing:4px}#txfb nav a:hover,#txfb nav a:focus-visible{color:#e6e5df}'+
  '#txfb .hero{position:relative;min-height:100vh;display:flex;flex-direction:column;justify-content:flex-end;padding:0 5vw 9vh;background:linear-gradient(#050505 0,#0500 38%,#050505f2 100%),url(tex/night-skyline.webp) center/cover}'+
  '#txfb h1{font:400 clamp(44px,8.4vw,128px)/.94 Impact,"Arial Black",sans-serif;letter-spacing:2px;margin:0}#txfb h1 b{color:#e6e5df;font-weight:400;display:block}'+
  '#txfb .sub{font:700 clamp(10px,1.2vw,14px) "Segoe UI";letter-spacing:.45em;color:#d6d8de;margin-top:22px}'+
  '#txfb .btn{display:inline-block;margin-top:30px;padding:17px 30px;background:#e6e5df;color:#111;font:800 13px "Segoe UI";letter-spacing:4px;border-radius:2px;transition:transform .2s,background .2s}#txfb .btn:hover,#txfb .btn:focus-visible{background:#e6e5df;transform:translateY(-2px)}'+
  '#txfb .btn.o{background:none;color:#eee;border:1px solid #ffffff66;margin-left:12px}#txfb .btn.o:hover{border-color:#fff;background:#ffffff14}'+
  '#txfb section{padding:12vh 5vw}#txfb h2{font:400 clamp(30px,4.6vw,64px) Impact,"Arial Black",sans-serif;letter-spacing:2px;margin:0 0 6px}#txfb .note{font:600 11px "Segoe UI";letter-spacing:4px;color:#8d909b;margin-bottom:38px}'+
  '#txfb .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:20px}'+
  '#txfb .wk{position:relative;overflow:hidden;border-radius:2px;min-height:340px;display:flex;flex-direction:column;justify-content:space-between;padding:22px;transition:transform .3s}#txfb .wk:hover{transform:translateY(-4px)}'+
  '#txfb .wk img{position:absolute;right:-6%;top:6%;width:62%;max-height:58%;object-fit:contain;filter:drop-shadow(0 18px 24px #0006)}'+
  '#txfb .wk h3{position:relative;margin:0;font:400 46px/1 Impact,"Arial Black",sans-serif;letter-spacing:2px}#txfb .wk .meta{position:relative;font:700 11px "Segoe UI";letter-spacing:3px;line-height:1.9;opacity:.9}#txfb .wk .meta b{display:block;font:800 15px "Segoe UI";letter-spacing:2px}'+
  '#txfb .big{font:400 clamp(80px,12vw,160px)/.9 Impact;color:#e6e5df;position:absolute;right:16px;top:8px}'+
  '#txfb .contact{text-align:center;background:radial-gradient(ellipse at 50% 100%,#e6e5df33,#0500 60%)}#txfb .contact h2{font-size:clamp(36px,7vw,104px)}#txfb .contact p{margin:18px 0 0;font:600 14px "Segoe UI";letter-spacing:3px;color:#c9ccd4}'+
  '#txfb footer{padding:30px 5vw 40px;text-align:center;font:600 11px "Segoe UI";letter-spacing:4px;color:#7d808b}#txfb .why{display:block;margin-top:8px;color:#5d606b;letter-spacing:2px}'+
  '@media(max-width:640px){#txfb nav div{gap:10px;letter-spacing:1px;font-size:10px}#txfb .logo{font-size:19px}#txfb .btn.o{margin:12px 0 0}}@media(prefers-reduced-motion:reduce){#txfb{scroll-behavior:auto}#txfb *{transition:none!important}}';
  document.head.appendChild(st);
  var cards=W.map(function(w,i){var big=i===7;
    return '<article class="wk" style="background:'+w[5]+';color:'+w[6]+(big?';border:1px solid #e6e5df88':'')+'"><div>'+(big?'<span class="big" aria-hidden="true">'+xs.replace('class="fx"','class="fx" style="height:.7em"')+'</span>':'<img src="'+w[7]+'" alt="'+w[0]+' campaign" loading="lazy" decoding="async">')+'<h3>'+w[0]+'</h3></div><div class="meta"><b>'+w[1]+'</b>'+w[2]+' · '+w[3]+'<br>DAILY REACH '+w[4]+'</div></article>'}).join('');
  var links='';
  if(CONTACT.phone)links+='<a class="btn o" href="tel:'+CONTACT.phone+'">CALL</a>';
  if(CONTACT.whatsapp)links+='<a class="btn o" href="https://wa.me/'+CONTACT.whatsapp+'" rel="noopener" target="_blank">WHATSAPP</a>';
  if(CONTACT.email)links+='<a class="btn o" href="mailto:'+CONTACT.email+'">EMAIL</a>';
  var d=document.createElement('div');d.id='txfb';
  d.innerHTML='<nav aria-label="Main"><a class="logo" href="/?nointro" aria-label="Back to Trigger X film">TRIGGER'+xs+'</a><div><a href="#tunnel" id="fbAir">EXPLORE</a><a href="#work">WORK</a><a href="#contact">CONTACT</a></div></nav>'+
   '<header class="hero" id="top"><h1>YOUR BRAND.<b>IMPOSSIBLE TO IGNORE.</b></h1><p class="sub">BILLBOARD DESIGN &amp; INSTALLATION · BANGLADESH</p><div><a class="btn" href="#work">VIEW THE WORK</a><a class="btn o" href="#contact">START A PROJECT</a></div></header>'+
   '<section id="work" aria-label="Selected work"><h2>SELECTED BILLBOARDS</h2><div class="note">CONCEPT SHOWCASE · THE 3D EXPERIENCE NEEDS WEBGL, WHICH THIS BROWSER DOES NOT OFFER</div><div class="grid">'+cards+'</div></section>'+
   '<section id="contact" class="contact" aria-label="Contact"><h2>LET\'S LIGHT UP<br>THE CITY.</h2><p>TELL US ABOUT YOUR BRAND AND YOUR CITY.</p><div><a class="btn" href="'+CONTACT.url+'" rel="noopener" target="_blank">START A PROJECT</a>'+links+'</div><p>WWW.TRIGGERXBD.COM</p></section>'+
   '<footer>© TRIGGER-X · BILLBOARD DESIGN &amp; INSTALLATION<span class="why">'+(why||'')+'</span></footer>';
  document.body.appendChild(d);
  document.getElementById('fbAir').onclick=function(e){e.preventDefault();window.dispatchEvent(new Event('tx-network'))};
  var f=document.getElementById('txintro');if(f)f.remove();
  document.documentElement.classList.remove('txi','txin');document.documentElement.classList.add('txfb');
  if(new URLSearchParams(location.search).has("work")) d.scrollTop=d.querySelector("#work").offsetTop;
};
if(!window.__txGL)document.addEventListener('DOMContentLoaded',function(){window.__txFallback('no-webgl')});
export const hasWebGL = window.__txGL;
export const showFallback = window.__txFallback;
