/* MEGASTRUCTURE · clima.js — CLIMA DINÂMICO (um arquivo só; não altera nenhum outro arquivo do jogo)
   O clima muda sozinho durante o jogo, com transições suaves, em ciclo aleatório:
     CHUVA          : chuva como a original (trovões, poças enchendo).
     CÉU LIMPO      : sem chuva, nuvens ralas; as poças encolhem e somem em ~100 s e o chão seca.
     NUBLADO E FRIO : céu bem fechado, neblina azulada, tom frio na tela, sem chuva caindo e o
                      CHÃO INTEIRO molhado usando o mesmo reflexo das poças.
   Instalação: <script src="clima.js"></script> no index.html ANTES de fx.js.
   Console: CLIMA.set('chuva'|'limpo'|'nublado')  ·  CLIMA.state  ·  CLIMA.auto=false (congela o ciclo)
   Tudo em try/catch: se alguma parte falhar, ela some e o jogo segue como antes. */
(function(){
'use strict';
const T=window.THREE;if(!T)return;
const CAP={pm:null,pu:null,mesh:null,scene:null,patched:false};

/* ============ 1) acopla no material das poças enquanto o fx.js o cria ============ */
try{
 const SM=T.ShaderMaterial;
 const PATCH=[
  ['uniform float uT,uWet,uRain,uFlash;','uniform float uT,uWet,uRain,uFlash,uAK,uShr;'],
  ['void main(){float r=length(vUv);float n=vn(vUv*1.8+vS*13.);float e=r+(n-.5)*.7;float m=smoothstep(1.,.62,e)*uWet;if(m<.01)discard;',
   'void main(){float A=step(4.5,vS);float sd=vS-5.*A;float r=length(vUv);float n=vn(mix(vUv*1.8,vW.xz*.35,A)+sd*13.);float e=r+(n-.5)*.7;float m=mix(smoothstep(uShr,uShr-.38,e)*uWet,uAK*uWet*mix(.9,1.,n),A);if(m<.01)discard;'],
  ['vec2 rp=rip(vUv*3.+vS*20.,vS)*uRain;','vec2 rp=rip(mix(vUv*3.+sd*20.,vW.xz*1.1,A),sd)*uRain*mix(1.,.5,A);'],
  ['float a=m*clamp(.45+.5*fr,0.,.94)*smoothstep(44.,30.,dist);','float a=m*clamp(.45+.5*fr,0.,mix(.94,.78,A))*mix(smoothstep(44.,30.,dist),smoothstep(170.,110.,dist),A);']
 ];
 const SM2=function(p){
  let isP=false;
  try{
   isP=!CAP.pm&&p&&typeof p.fragmentShader==='string'&&p.fragmentShader.indexOf('vec2 rip(')>=0&&p.uniforms&&p.uniforms.uWet;
   if(isP){
    let f=p.fragmentShader;
    if(f.indexOf('uAK')>=0)CAP.patched=true;
    else if(PATCH.every(x=>f.indexOf(x[0])>=0)){
     for(const x of PATCH)f=f.replace(x[0],x[1]);
     p.fragmentShader=f;p.uniforms.uAK={value:0};p.uniforms.uShr={value:1};CAP.patched=true}
   }
  }catch(e){console.error('CLIMA shader',e)}
  const m=new SM(p);
  if(isP){
   CAP.pm=m;CAP.pu=m.uniforms;
   const add0=T.Object3D.prototype.add;
   T.Object3D.prototype.add=function(o){
    if(o&&o.material===CAP.pm&&!CAP.mesh){CAP.mesh=o;CAP.scene=this;T.Object3D.prototype.add=add0}
    return add0.apply(this,arguments)}
  }
  return m};
 SM2.prototype=SM.prototype;Object.setPrototypeOf(SM2,SM);T.ShaderMaterial=SM2;
}catch(e){console.error('CLIMA hook',e)}

/* ============ 2) lógica do clima (inicia quando o jogo está pronto) ============ */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),go=(v,t,d)=>v+clamp(t-v,-d,d),rnd=(a,b)=>a+Math.random()*(b-a);
const NOMES={chuva:['Chuva','a cidade encharca'],limpo:['Céu limpo','as poças vão secando'],nublado:['Nublado e frio','chão todo molhado']};
const DUR={chuva:[60,130],limpo:[100,170],nublado:[80,150]};
const NEXT={chuva:[['nublado',.45],['limpo',.55]],limpo:[['nublado',.5],['chuva',.5]],nublado:[['chuva',.55],['limpo',.45]]};
let C,FX,cur='chuva',tLeft=rnd(45,75),ri=rnd(.55,1),rain=0,cloudV=.5,W=.8,sent=-1,_rain=0,inCl=false;
let allK=0,coldK=0,clearK=0,big=null,bigA=null,ov=null,base=null,auto=true;

function pick(){const r=Math.random();let s=0;for(const[n,p]of NEXT[cur]){s+=p;if(r<=s)return n}return NEXT[cur][0][0]}
function setState(n,quiet){
 if(!NOMES[n])return;cur=n;tLeft=rnd(...DUR[n]);if(n==='chuva')ri=rnd(.55,1);
 if(!quiet)try{C.toast(NOMES[n][0],NOMES[n][1])}catch(e){}}

function init(){
 C=typeof CITY!=='undefined'?CITY:window.CITY;FX=window.MEGAFX||{};
 if(!C||typeof C.tick!=='function'||typeof sc==='undefined'||typeof P==='undefined'||typeof SFX==='undefined')return false;
 _rain=C.rain||0;rain=_rain;
 /* C.rain vira propriedade: o resto do jogo lê o valor real; só as nuvens leem a "cobertura" */
 try{Object.defineProperty(C,'rain',{get(){return inCl?cloudV:_rain},set(v){_rain=v},configurable:true,enumerable:true})}catch(e){console.error('CLIMA rain',e)}
 try{
  const cm=sc.children.find(o=>o.isMesh&&typeof o.onBeforeRender==='function'&&/uCov/.test(String(o.onBeforeRender)));
  if(cm){const ob=cm.onBeforeRender;cm.onBeforeRender=function(){inCl=true;try{return ob.apply(this,arguments)}finally{inCl=false}}}
 }catch(e){console.error('CLIMA nuvens',e)}
 /* o ciclo manda no clima: o sorteio original de chuva fica desligado */
 const t0=C.tick;
 C.tick=function(t,dt){
  try{step(dt)}catch(e){console.error('CLIMA step',e)}
  C.rainT=1e9;_rain=rain;
  const r=t0.apply(this,arguments);
  C.rainT=1e9;_rain=rain;return r};
 /* chão: o fx.js reescreve a rugosidade todo quadro; aqui ela segue a NOSSA umidade */
 try{
  const sb=sc.onBeforeRender;
  sc.onBeforeRender=function(){
   try{const M=C.mats&&C.mats();if(M&&M.ground){M.ground.roughness=.42-.24*W;M.ground.color.setScalar(1-.22*W)}}catch(e){}
   if(sb)return sb.apply(this,arguments)}
 }catch(e){console.error('CLIMA chão',e)}
 /* poças: nossa umidade/encolhimento + plano do chão inteiro */
 if(CAP.mesh&&CAP.scene&&CAP.pu){
  const ap=()=>{const u=CAP.pu;u.uWet.value=Math.min(1,W*1.6);if(u.uAK){u.uAK.value=allK;u.uShr.value=clamp(W*1.6,.18,1)}};
  const ob=CAP.mesh.onBeforeRender;CAP.mesh.onBeforeRender=function(){ap();if(ob&&ob!==T.Object3D.prototype.onBeforeRender)return ob.apply(this,arguments)};
  if(CAP.patched){
   try{
    const g=new T.InstancedBufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2]);
    bigA=new T.InstancedBufferAttribute(new Float32Array([0,0,190,5.37]),4);bigA.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aP',bigA);g.instanceCount=1;
    big=new T.Mesh(g,CAP.pm);big.frustumCulled=false;big.visible=false;big.onBeforeRender=ap;CAP.scene.add(big);
   }catch(e){console.error('CLIMA plano',e);big=null}
  }
 }
 /* película fria na tela */
 ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at center,rgba(120,160,215,.06) 40%,rgba(150,190,235,.22) 100%),rgba(95,135,195,.10)';
 document.body.appendChild(ov);
 requestAnimationFrame(frame);
 return true}

/* ---- avanço do clima (só roda com o jogo andando: vem do C.tick) ---- */
function step(dt){
 if(auto){tLeft-=dt;if(tLeft<=0)setState(pick())}
 rain=go(rain,cur==='chuva'?ri:0,dt*.06);
 cloudV=go(cloudV,cur==='chuva'?Math.max(rain,.5):cur==='nublado'?.92:0,dt*.12);
 if(rain>.3)W=Math.min(1,W+dt*.09*rain);
 else if(cur==='nublado')W=go(W,1,dt*.08);
 else W=Math.max(0,W-dt*.01);
 if(Math.abs(rain-sent)>.04||(rain<.01&&sent>.01)){sent=rain;try{SFX.rain(rain)}catch(e){}}}

/* ---- visual por quadro: chão inteiro, neblina fria, película ---- */
let last=performance.now();
function frame(){
 requestAnimationFrame(frame);
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 try{
  allK=go(allK,cur==='nublado'?1:0,dt/8);coldK=go(coldK,cur==='nublado'?1:0,dt/10);clearK=go(clearK,cur==='limpo'?1:0,dt/10);
  if(big){big.visible=allK>.002;if(CAP.mesh)CAP.mesh.visible=allK<.99;
   if(big.visible){const a=bigA.array;a[0]=P.x;a[1]=P.z;bigA.needsUpdate=true}}
  ov.style.opacity=coldK;
  const f=sc.fog;
  if(f&&!C.cin&&!C.inside){
   if(!base)base={c:f.color.clone(),d:f.density,cold:new T.Color(0x2b3844),clear:new T.Color(0x182029),t:new T.Color()};
   base.t.copy(base.c).lerp(base.cold,coldK*.8).lerp(base.clear,clearK*.5);
   f.color.copy(base.t);if(sc.background&&sc.background.isColor)sc.background.copy(base.t);
   f.density=base.d*(1+.4*coldK-.2*clearK)}
 }catch(e){console.error('CLIMA quadro',e)}}

window.CLIMA={set(n){if(NOMES[n]){setState(n);}},get state(){return cur},get auto(){return auto},set auto(v){auto=!!v},get wet(){return W},get dbg(){return{cur,rain,cloudV,W,allK,coldK,clearK,tLeft,big:!!big,patched:CAP.patched,mesh:!!CAP.mesh}}};

/* espera o jogo carregar por completo antes de acoplar */
let tries=0;
function boot(){try{if(init())return}catch(e){console.error('CLIMA init',e);return}
 if(++tries<120)setTimeout(boot,250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,0));else setTimeout(boot,0);
})();
