/* MEGASTRUCTURE · perf_mundo.js — (1) chunks em fila, 1 por frame, só se o frame estiver saudável + antecipação na direção do movimento;
   (2) parallax das vitrines só bem perto; (3) LOADING REAL (NPCs + chunks iniciais + shaders), com limite de 20 s.
   Desligar: PERFMUNDO.on=false */
(()=>{
const C=window.CITY,W=window;if(!C)return;
const V=W.PERFMUNDO={on:true,max:20000,alvo:25,ld:false};
const g=n=>{try{return(0,eval)(n)}catch(e){return undefined}};
/* ---- (2) LOD das vitrines: parallax só perto ---- */
const og=C.gen;C.gen=function(){const c=og.apply(this,arguments);
 try{if(V.on&&c&&c.g&&!c._lodP){c._lodP=1;const m=C.mob&&C.mob();c.g.traverse(o=>{if(o.isLOD&&o.levels&&o.levels.length==3)o.levels[1].distance=Math.min(o.levels[1].distance,m?10:15)})}}catch(e){}return c};
/* ---- (1) fila de chunks ---- */
let fdt=16,lt=performance.now(),starve=0;
(function m(t){fdt=t-lt;lt=t;requestAnimationFrame(m)})(lt);
const opr=W.procGQ;
if(typeof opr=='function')W.procGQ=function(){
 if(!V.on)return opr();
 try{
  const q=g('GQ'),ch=g('ch'),lcx=g('lcx'),lcz=g('lcz');if(!q||!ch)return opr();
  if(!q.length&&!V.ld){ /* antecipa: chunks à frente, na direção em que anda */
   const vx=g('vx')||0,vz=g('vz')||0,sp=Math.hypot(vx,vz);
   if(sp>1){const sx=Math.round(vx/sp),sz=Math.round(vz/sp);
    for(const k of[2,3])for(const[a,b]of[[sx*k,sz*k],[sx*k+(sz?1:0),sz*k+(sx?1:0)],[sx*k-(sz?1:0),sz*k-(sx?1:0)]]){const x=lcx+a,z=lcz+b,key=x+',0,'+z;if(!ch.has(key)&&!q.some(o=>o.k==key))q.push({k:key,x,y:0,z,d:a*a+b*b})}}}
  if(!q.length)return;
  const t0=performance.now(),gc=g('genChunk');
  if(!V.ld&&fdt>26&&++starve<10)return;starve=0; /* frame ruim: espera (no máx. 10 frames) */
  while(q.length){const o=q.shift();if(ch.has(o.k)||Math.abs(o.x-lcx)>3||Math.abs(o.z-lcz)>3)continue;gc(o.k,o.x,o.y,o.z);if(!V.ld||performance.now()-t0>28)break}
 }catch(e){return opr()}};
/* ---- (3) loading real ---- */
const LD={npc:0};const ob=C.buildPool;
if(ob)C.buildPool=(n,cb)=>ob(n,p=>{LD.npc=p;cb&&cb(p)});
const TIPS=['Fique perto das luzes.','Nem todo mundo no Aterro quer ajudar.','Explore os becos.','Salve antes de entrar em lugares estranhos.'];
C.loading=function(done){
 let L=document.getElementById('load');if(!L){L=document.createElement('div');L.id='load';document.body.appendChild(L)}
 L.innerHTML='';L.style.display='block';L.style.opacity=1;L.style.transition='';
 const mk=(c,h)=>{const d=document.createElement('div');d.className=c;if(h)d.innerHTML=h;L.appendChild(d);return d};
 mk('vg');mk('t','<h1>ATERRO</h1><p>ÚLTIMO ANDAR DA MEGAESTRUTURA</p>');const cap=mk('cap'),tip=mk('tip');tip.textContent=TIPS[Math.random()*TIPS.length|0];
 const bar=mk('bar'),bi=document.createElement('i');bar.appendChild(bi);
 try{SFX.music('calm')}catch(e){}
 V.ld=true;const t0=performance.now();let p=0,fin=0,started=0,compiled=0;
 const set=(v,txt)=>{p=Math.max(p,Math.min(1,v));bi.style.width=p*100+'%';if(txt)cap.textContent=txt};
 const end=()=>{if(fin)return;fin=1;clearInterval(iv);V.ld=false;bi.style.width='100%';L.style.transition='opacity .5s';L.style.opacity=0;setTimeout(()=>{L.style.display='none';L.style.transition=''},520)};
 set(.02,'Iniciando…');
 setTimeout(()=>{try{done()}catch(e){console.error(e)}started=1},60);
 const iv=setInterval(()=>{
  const el=performance.now()-t0,ch=g('ch');let n=0;
  if(ch)for(const c of ch.values())if(c.cy===0)n++;
  if(!started||(LD.npc<1&&!C.ready))set(.03+.25*LD.npc,'Gerando pessoas…');
  else if(n<V.alvo)set(.3+.55*Math.min(1,n/V.alvo),'Construindo a cidade… '+n+'/'+V.alvo);
  else if(!compiled){compiled=1;set(.9,'Compilando shaders…');try{const R=g('R'),sc=g('sc'),cam=g('cam');R.compile(sc,cam)}catch(e){}}
  else{set(1,'Pronto');end()}
  if(el>V.max)end()},100)};
})();
