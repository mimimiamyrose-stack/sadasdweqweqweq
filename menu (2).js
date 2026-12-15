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
#ov>div>h2{display:none}`;st_.textContent+=`
#gm-bg{position:fixed;inset:0;z-index:0;background:#05070a}#gm-bg::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#0000 0,#000a 100%),linear-gradient(#0006,#0000 30%,#0008)}
.gm-sl{position:absolute;inset:0;background-size:cover;background-position:center bottom;opacity:0;transition:opacity 2.5s ease}.gm-sl.on{opacity:1}
#gm-smoke,#gm-smoke2{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}#gm-smoke2{z-index:2;opacity:.22}
#gm-smoke i,#gm-smoke2 i{position:absolute;background-size:100% 100%;background-repeat:no-repeat;will-change:transform;animation:gmdrift linear infinite}
@keyframes gmdrift{from{transform:translate3d(-12vw,0,0) scale(1)}to{transform:translate3d(16vw,-3vh,0) scale(1.18)}}
@media (prefers-reduced-motion:reduce){#gm-smoke i,#gm-smoke2 i{animation:none}}
#ov>#gm-bg,#ov>#gm-smoke,#ov>#gm-smoke2{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;margin:0!important}
#ov>#gm-bg{z-index:0!important}#ov>#gm-smoke{z-index:0!important}#ov>#gm-smoke2{z-index:2!important}`;document.head.appendChild(st_);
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
/* fundo: a mesma cidade (SVG neon) da tela de carregamento + fumaça pesada e leve */
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const PALS=[['#1a0b2e','#ff3ea5','#35e8ff','#3a1a5a'],['#07131c','#ffb22e','#35e8ff','#10303a'],['#14081a','#9a6bff','#ff3a2f','#2a1040'],['#06140f','#5dff9a','#35a8ff','#0e2a22'],['#180808','#ff3a2f','#ffb22e','#2a1010'],['#08121a','#35e8ff','#ffffff','#14303c']];
function art(i){const P_=PALS[i%6],r=rng(i*977+13),rr=(a,b)=>a+r()*(b-a);let s='<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+P_[0]+'"/><stop offset=".62" stop-color="'+P_[3]+'"/><stop offset="1" stop-color="#05070a"/></linearGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><filter id="s"><feGaussianBlur stdDeviation="2"/></filter><radialGradient id="h"><stop offset="0" stop-color="'+P_[1]+'" stop-opacity=".8"/><stop offset="1" stop-color="'+P_[1]+'" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#g)"/>';
 s+='<ellipse cx="'+rr(300,1300)+'" cy="260" rx="520" ry="260" fill="url(#h)" opacity=".55"/>';
 for(let k=0;k<5;k++){const x=k*380+rr(-40,40);s+='<rect x="'+x+'" y="0" width="'+rr(50,90)+'" height="700" fill="#05070a" opacity=".78"/>'}
 for(let L=0;L<3;L++){const baseY=640+L*50,op=.35+L*.3,col=L==0?'#0c1218':L==1?'#080d12':'#04060a';let x=-40;while(x<1640){const w=rr(60,170)*(1+L*.3),h=rr(120,520)*(1-L*.18);s+='<rect x="'+x+'" y="'+(baseY-h)+'" width="'+w+'" height="'+(h+300)+'" fill="'+col+'" opacity="'+Math.min(1,op+.2)+'"/>';
  const n=Math.floor(w*h/1400*(1+L*.2));for(let j=0;j<n;j++){if(r()<.5)continue;const c=r()<.6?'#ffcf80':r()<.5?P_[2]:P_[1];s+='<rect x="'+(x+rr(4,w-8)|0)+'" y="'+(baseY-h+rr(6,h-6)|0)+'" width="4" height="6" fill="'+c+'" opacity="'+rr(.4,.95)+'"/>'}
  if(L==2&&r()<.55){const c=r()<.5?P_[1]:P_[2],sw=rr(40,90),sh=rr(18,28),sy=baseY-rr(60,h-30);s+='<g filter="url(#b)"><rect x="'+(x+8)+'" y="'+sy+'" width="'+sw+'" height="'+sh+'" fill="'+c+'"/></g><rect x="'+(x+8)+'" y="'+sy+'" width="'+sw+'" height="'+sh+'" fill="none" stroke="'+c+'" stroke-width="2"/>'}
  x+=w+rr(0,18)}}
 s+='<rect y="820" width="1600" height="80" fill="#05070a"/>';for(let k=0;k<10;k++)s+='<rect x="'+rr(0,1500)+'" y="826" width="'+rr(50,200)+'" height="3" fill="'+(k%2?P_[1]:P_[2])+'" opacity=".5" filter="url(#s)"/>';
 for(let k=0;k<3;k++){const x=rr(150,1450),y=rr(250,520);s+='<g opacity=".95"><ellipse cx="'+x+'" cy="'+y+'" rx="46" ry="9" fill="#0a0e14"/><rect x="'+(x-34)+'" y="'+(y-10)+'" width="68" height="8" rx="4" fill="#161c24"/><circle cx="'+(x+44)+'" cy="'+y+'" r="5" fill="#fff"/><circle cx="'+(x+44)+'" cy="'+y+'" r="22" fill="url(#h)"/></g>'}
 let rain='';for(let k=0;k<260;k++){const x=rr(0,1650),y=rr(-50,900);rain+='M'+(x|0)+' '+(y|0)+'l-6 22 '}return s+'<path d="'+rain+'" stroke="#9ab8c8" stroke-width="1" opacity=".22" fill="none"/></svg>'}
const bg=document.createElement('div');bg.id='gm-bg';ov.insertBefore(bg,ov.firstChild);
const slides=[5,1,2].map((n,k)=>{const d=document.createElement('div');d.className='gm-sl'+(k?'':' on');d.style.backgroundImage='url("data:image/svg+xml;utf8,'+encodeURIComponent(art(n))+'")';bg.appendChild(d);return d});
let cur=0;setInterval(()=>{if(ov.style.display=='none'||document.hidden)return;slides[cur].classList.remove('on');cur=(cur+1)%slides.length;slides[cur].classList.add('on')},9000);
/* fumaça: 3 texturas pequenas desenhadas uma vez; as nuvens só se movem por CSS (placa de vídeo) */
function puff(seed){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(seed);
 for(let k=0;k<46;k++){const px=128+(r()-.5)*150,py=128+(r()-.5)*100,rad=34+r()*58,g=x.createRadialGradient(px,py,0,px,py,rad),a=.05+r()*.08;g.addColorStop(0,'rgba(150,160,170,'+a+')');g.addColorStop(1,'rgba(150,160,170,0)');x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2)}return c.toDataURL()}
const tex=[puff(11),puff(23),puff(37)],sm=document.createElement('div');sm.id='gm-smoke';ov.insertBefore(sm,bg.nextSibling);
const R=rng(5);for(let k=0;k<10;k++){const d=document.createElement('i'),w=55+R()*45;
 d.style.cssText='left:'+(R()*80-25)+'vw;top:'+(k<8?(38+R()*52):(R()*35))+'vh;width:'+w+'vw;height:'+(w*.55)+'vh;background-image:url('+tex[k%3]+');opacity:'+(.4+R()*.35)+';animation-duration:'+(38+R()*50)+'s;animation-delay:-'+(R()*60)+'s;animation-direction:'+(k%2?'alternate':'alternate-reverse');sm.appendChild(d)}
const sm2=document.createElement('div');sm2.id='gm-smoke2';ov.appendChild(sm2);
for(let k=0;k<3;k++){const d=document.createElement('i'),w=90+R()*40;d.style.cssText='left:'+(k*40-25)+'vw;bottom:-12vh;width:'+w+'vw;height:'+(w*.35)+'vh;background-image:url('+tex[k%3]+');animation-duration:'+(45+R()*30)+'s;animation-delay:-'+(R()*40)+'s;animation-direction:'+(k%2?'alternate':'alternate-reverse');sm2.appendChild(d)}
})();
