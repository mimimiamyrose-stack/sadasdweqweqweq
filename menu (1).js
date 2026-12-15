/* MENU PRINCIPAL estilo MEGAESTRUCTURE (convertido do MainMenu.gd)
   Uso: coloque este arquivo na pasta do jogo e adicione, DEPOIS dos outros scripts:
   <script src="menu.js"></script> */
/* ===== MENU PRINCIPAL (convertido do MainMenu.gd) ===== */
(()=>{
if(window.__gmMenu)return;window.__gmMenu=1;
const st_=document.createElement('style');st_.textContent=`:root{--cy:#00D9FF;--wh:#EAF5FF;--mu:#8295AD;--pn:#101419}
#ov{background:#090a0b;padding:0}#gm-bg{position:fixed;inset:0;width:100%;height:100%;z-index:0}#ov>div{position:relative;z-index:1}
#ov>div{max-width:460px}
#gm-head{animation:gmin 1s ease both}#s-home{animation:gmin 1s ease both}
@keyframes gmin{from{opacity:0}to{opacity:1}}
#gm-logo{color:var(--cy);font-size:18px;margin-bottom:10px}
#gm-title{color:var(--wh);font-size:55px;line-height:1.05;font-weight:bold;text-shadow:2px 3px 0 #000c;letter-spacing:1px;margin-bottom:12px}
#gm-sub{color:var(--mu);font-size:11px;margin-bottom:14px}
#gm-sep{width:300px;max-width:80%;height:2px;background:#00bfff99;margin:0 auto 14px}
#gm-status{color:var(--cy);font-size:10px;margin-top:12px}
#ov #s-home button.big{display:inline-block;width:calc(50% - 6px);max-width:none;margin:3px;padding:0 8px;height:46px;font-size:13px;color:var(--wh);background:var(--pn);border:1px solid #454B50;border-radius:5px;transition:transform .12s,background .12s;vertical-align:top}
#ov #s-home button#go,#ov #s-home button#newg{display:block;width:100%;height:58px;font-size:16px;margin:0 0 8px}
#ov #s-home button#newg{display:none}
#ov button.big:hover,#ov button.big:focus-visible{background:#202A32;border:2px solid var(--cy);color:var(--cy);transform:scale(1.025);outline:0}
#ov button.big:active{background:#303A42}
#ov #go{border:1px solid #454B50}
.gm-panel,#gm-cfg{background:var(--pn);border:2px solid var(--cy);border-radius:10px;padding:25px 28px;margin:0 auto 14px;max-width:420px}
.gm-ptitle{color:var(--cy);font-size:25px;margin-bottom:18px}.gm-lab{color:var(--wh);text-align:left;margin-bottom:6px}
.gm-panel p{color:var(--wh);margin:0 0 14px}
#gm-vol{width:100%}.gm-chk{display:flex;justify-content:space-between;align-items:center;color:var(--wh);margin-top:14px}
#s-cfg>#cfgbox,#s-cfg>button.big,#s-cfg>#edhud{max-width:420px}
#s-cfg .row{background:#101419}
#s-mp,#s-help,#s-ach,#s-cuts,#s-cloud{background:var(--pn);border:2px solid var(--cy);border-radius:10px;padding:20px;color:var(--wh)}
#ov>div>h2{display:none}`;document.head.appendChild(st_);
const hs=document.getElementById('s-home'),cfg=document.getElementById('s-cfg'),box=ov.firstElementChild;
/* cabeçalho: logo, título, subtítulo, linha ciano */
const head=document.createElement('div');head.id='gm-head';
head.innerHTML='<div id="gm-logo">◆&nbsp; M E G A &nbsp;◆</div><div id="gm-title">MEGA<br>ESTRUCTURE</div><div id="gm-sub">BUILD YOUR WORLD. DEFINE YOUR FUTURE.</div><div id="gm-sep"></div>';
for(const n of[...hs.childNodes])if(n.nodeType==3||n.tagName=='BR')n.remove();
hs.insertBefore(head,hs.firstChild);
const st=document.createElement('div');st.id='gm-status';st.textContent='PRONTO  //  AGUARDANDO COMANDO';
/* textos dos botões no estilo "ícone + 3 espaços" */
const T={go:'▶   JOGAR',newg:'↻   NOVO JOGO',bwd:'☺   PERSONAGEM',bcfg:'⚙   CONFIGURAÇÕES',bmp:'◎   MULTIPLAYER',bhelp:'?   COMO JOGAR'};
for(const k in T){const b=document.getElementById(k);if(b)b.textContent=T[k]}
const cl=document.getElementById('bcls');cl.firstChild.textContent='★   CLASSE: ';
const _hb=(window.CITY&&CITY.homeButtons)||(()=>{});if(window.CITY)CITY.homeButtons=()=>{_hb();const g=document.getElementById('go');g.textContent=(g.textContent.includes('CONTINUAR')?'▶   CONTINUAR':'▶   JOGAR')};
const mk=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.className='big';b.textContent=txt;b.onclick=e=>{e.stopPropagation();fn()};return b};
/* CRÉDITOS e SAIR */
const cr=document.createElement('div');cr.className='scr';cr.id='s-credits';cr.style.display='none';
cr.innerHTML='<div class="gm-panel"><div class="gm-ptitle">CRÉDITOS</div><p>MEGAESTRUCTURE</p><p>Um universo de possibilidades.</p><p>Desenvolvimento: Sua equipe<br>Engine: Godot Engine</p><p>Obrigado por jogar!</p></div>';
cr.firstChild.appendChild(mk('FECHAR',()=>screen('home')));box.appendChild(cr);
const sair=mk('✕   SAIR',()=>{st.textContent='ATÉ A PRÓXIMA...';try{CITY.save()}catch(_){}try{window.close()}catch(_){}setTimeout(()=>{st.textContent='FECHE A JANELA NO X PARA SAIR'},400)});
const place=()=>{for(const b of[mk0||(mk0=mk('◈   CRÉDITOS',()=>screen('credits'))),sair])hs.appendChild(b);hs.appendChild(st)};let mk0;place();
hs.addEventListener('click',e=>{const t=e.target.id;if(t=='go')st.textContent='INICIANDO...'});
/* painel de configurações: volume master e tela cheia no topo */
const gp=document.createElement('div');gp.id='gm-cfg';
gp.innerHTML='<div class="gm-ptitle">CONFIGURAÇÕES</div><div class="gm-lab">VOLUME MASTER</div><input type="range" id="gm-vol" min="0" max="100" step="1"><label class="gm-chk"><span>TELA CHEIA</span><input type="checkbox" id="gm-fs"></label>';
cfg.insertBefore(gp,cfg.firstChild);
const vol=gp.querySelector('#gm-vol'),fs=gp.querySelector('#gm-fs');
const SF=window.SFX||(typeof SFX!='undefined'?SFX:null);vol.value=Math.round(((SF&&SF.V&&SF.V.m)??1)*100);vol.oninput=()=>SF&&SF.setVol('m',vol.value/100);
fs.onchange=()=>{try{fs.checked?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen()}catch(_){}};
document.addEventListener('fullscreenchange',()=>fs.checked=!!document.fullscreenElement);
cfg.addEventListener('click',()=>{});
/* fundo: cidade brutalista em camadas, pontes, torres, névoa animada */
const cv=document.createElement('canvas');cv.id='gm-bg';ov.insertBefore(cv,ov.firstChild);
const X=cv.getContext('2d'),city=document.createElement('canvas'),fog=document.createElement('canvas'),fx=fog.getContext('2d');fog.width=128;fog.height=72;
const img=fx.createImageData(128,72);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function build(){const W=cv.width=innerWidth,H=cv.height=innerHeight;city.width=W;city.height=H;const c=city.getContext('2d'),r=rng(78421),R=(a,b)=>a+(b-a)*r();
 c.fillStyle='#090a0b';c.fillRect(0,0,W,H);
 for(let l=0;l<4;l++){let x=-30;const b=.10+l*.035,col='rgb('+[b,b+.01,b+.02].map(v=>Math.round(v*255))+')';
  while(x<W+100){const w=R(65,190),h=R(H*.25,H*(l<2?.65:.95));c.fillStyle=col;c.fillRect(x,H-h,w,h+100);
   if(r()>.45){c.fillStyle='rgba(61,64,66,.35)';c.fillRect(x+w*.2,H-h,3,h+100)}
   for(let f=0;f<2;f++){c.fillStyle='#080a0c';c.fillRect(x,H-h+h*(.35+f*.3),w,5)}x+=w*.82}}
 c.fillStyle='#242628';for(let i=0;i<3;i++)c.fillRect(0,H*(.42+i*.17),W,7);
 c.fillStyle='#111315';for(let i=0;i<5;i++)c.fillRect(i*W/4-25,H*.12,38,H*1.1)}
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const sm=t=>t*t*(3-2*t),nz=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx_=sm(x-ix),fy=sm(y-iy),a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1);return a+(b-a)*fx_+((c+(d-c)*fx_)-(a+(b-a)*fx_))*fy};
const fbm=(x,y)=>{let v=0,a=.5;for(let i=0;i<4;i++){v+=nz(x,y)*a;x*=2;y*=2;a*=.5}return v};
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let last=0;
function frame(now){requestAnimationFrame(frame);if(ov.style.display=='none')return;
 if(now-last<70)return;last=now;const T=now/1000,W=cv.width,H=cv.height,d=img.data;
 for(let j=0;j<72;j++)for(let i=0;i<128;i++){const u=i/127,v=j/71,n=fbm(u*3.5+T*.012,v*5-T*.009),vm=ss(.12,.42,v)*(1-ss(.88,1,v));let a=ss(.30,.76,n)*vm;a+=ss(.45,.82,fbm(u*6-T*.008,v*3))*.3;
  a=Math.min(1,a)*.2;const k=(j*128+i)*4;d[k]=168;d[k+1]=171;d[k+2]=173;d[k+3]=a*255}
 fx.putImageData(img,0,0);X.clearRect(0,0,W,H);X.drawImage(city,0,0);X.imageSmoothingEnabled=true;X.drawImage(fog,0,0,W,H);
 /* névoa baixa */
 const g=X.createLinearGradient(0,H*.35,0,H*.85);g.addColorStop(0,'rgba(184,184,184,0)');g.addColorStop(1,'rgba(184,184,184,'+(.05+Math.sin(T*.025)*.015)+')');X.fillStyle=g;X.fillRect(0,H*.35,W,H*.65)}
build();requestAnimationFrame(frame);addEventListener('resize',build);
})();
