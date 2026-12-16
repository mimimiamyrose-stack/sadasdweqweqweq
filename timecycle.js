/* MEGASTRUCTURE · TIMECYCLE
   Ciclo dia/noite dinâmico. 1 ciclo completo (noite → noite) = 20 minutos reais.
   Fases: noite · amanhecer · dia · tarde · anoitecer.
   Este arquivo só CALCULA o estado do céu/luz (TIMECYCLE.s). Quem aplica na cena é o weather.js.
   Console: TIMECYCLE.set('tarde') · TIMECYCLE.set(18.5) · TIMECYCLE.speed=20 */
(function(){
const T=THREE;
const LEN=1200;                       // segundos por ciclo (20 min)
const SR=.17,SS=.75;                  // nascer / pôr do sol (fração do ciclo)
const D2R=Math.PI/180,MAXEL=54*D2R,NIGHTEL=52*D2R;
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};

/* u = fração do ciclo (0 = meia-noite). zen = topo do céu · hor = horizonte (= cor da névoa)
   sun = cor do sol · sI = força do sol · hs/hg/hI = luz hemisférica (céu / chão / força) · fd = densidade da névoa */
const K0=[
 {u:0,   zen:0x04070d,hor:0x0d1217,sun:0xffffff,sI:0,  hs:0x7f93a4,hg:0x1c1a18,hI:.5, fd:.0065},
 {u:.11, zen:0x070c1a,hor:0x1a1c2a,sun:0xffffff,sI:0,  hs:0x7f8ea8,hg:0x1c1a18,hI:.5, fd:.0068},
 {u:.17, zen:0x2a3f6b,hor:0xe9946a,sun:0xffa766,sI:1.3, hs:0x9a8fa4,hg:0x4a3a34,hI:1.05,fd:.0072},
 {u:.25, zen:0x3f78c8,hor:0xc9d9ea,sun:0xffe2bd,sI:1.6, hs:0xb4cbe8,hg:0x625c52,hI:1.45,fd:.0052},
 {u:.46, zen:0x2f6fd0,hor:0xb9d3f0,sun:0xfff4e0,sI:1.6, hs:0xbcd2f0,hg:0x6a655a,hI:1.65,fd:.0044},
 {u:.62, zen:0x3a70b8,hor:0xdccfb0,sun:0xffd9a0,sI:1.6, hs:0xb8c6dc,hg:0x625a4e,hI:1.5,fd:.0049},
 {u:.75, zen:0x30386a,hor:0xf0793a,sun:0xff8a4a,sI:1.3,hs:0xa690a8,hg:0x4a3832,hI:1.0, fd:.0066},
 {u:.82, zen:0x121a3a,hor:0x4a3552,sun:0xff6a3a,sI:0,  hs:0x6e7a9a,hg:0x1c1a18,hI:.58,fd:.0070},
 {u:.90, zen:0x05080f,hor:0x0d1217,sun:0xffffff,sI:0,  hs:0x7f93a4,hg:0x1c1a18,hI:.5, fd:.0065},
 {u:1,   zen:0x04070d,hor:0x0d1217,sun:0xffffff,sI:0,  hs:0x7f93a4,hg:0x1c1a18,hI:.5, fd:.0065}
].map(k=>({u:k.u,zen:hex(k.zen),hor:hex(k.hor),sun:hex(k.sun),sI:k.sI,hs:hex(k.hs),hg:hex(k.hg),hI:k.hI,fd:k.fd}));

const MOON=hex(0x7a90b0),MOONI=.3;
const PHASES=[['noite',0],['amanhecer',.13],['dia',.22],['tarde',.58],['anoitecer',.74],['noite',.88]];
const phaseOf=u=>{let n='noite';for(const[p,s]of PHASES)if(u>=s)n=p;return n};
const toHour=u=>u<SR?u/SR*6:u<SS?6+(u-SR)/(SS-SR)*12:18+(u-SS)/(1-SS)*6;
const fromHour=h=>{h=((h%24)+24)%24;return h<6?h/6*SR:h<18?SR+(h-6)/12*(SS-SR):SS+(h-18)/6*(1-SS)};
const NAMED={noite:0,amanhecer:.15,dia:.4,tarde:.64,anoitecer:.78};

const TC=window.TIMECYCLE={
 len:LEN,speed:1,paused:false,
 t:LEN*.145,                              // começa logo no amanhecer
 u:.145,phase:'amanhecer',hour:5,clock:'05:00',
 sunDir:new T.Vector3(),moonDir:new T.Vector3(),
 s:{zen:[0,0,0],hor:[0,0,0],sunCol:[1,1,1],sunI:0,hemiSky:[1,1,1],hemiGnd:[0,0,0],hemiI:.5,fogD:.0065,
    moonCol:MOON,moonI:0,night:1,day:0,lum:0,sunVis:0},
 set(x){ // número = hora (0-24) · texto = nome da fase
  const u=typeof x==='number'?fromHour(x):(x in NAMED?NAMED[x]:null);if(u==null)return false;
  TC.t=u*LEN;TC.update(0);return true},
 update(dt){
  if(!TC.paused)TC.t=(TC.t+dt*TC.speed)%LEN;
  const u=TC.u=TC.t/LEN,s=TC.s;
  let i=0;while(i<K0.length-2&&u>=K0[i+1].u)i++;
  const a=K0[i],b=K0[i+1],f=sm((u-a.u)/(b.u-a.u));
  s.zen=mix3(a.zen,b.zen,f);s.hor=mix3(a.hor,b.hor,f);s.sunCol=mix3(a.sun,b.sun,f);s.sunI=a.sI+(b.sI-a.sI)*f;
  s.hemiSky=mix3(a.hs,b.hs,f);s.hemiGnd=mix3(a.hg,b.hg,f);s.hemiI=a.hI+(b.hI-a.hI)*f;s.fogD=a.fd+(b.fd-a.fd)*f;
  /* posição do sol */
  let el,az;
  if(u>=SR&&u<=SS){const t=(u-SR)/(SS-SR);el=Math.sin(Math.PI*t)*MAXEL;az=(100+160*t)*D2R}
  else{const nu=u>SS?u-SS:u+1-SS,t=nu/(1-SS+SR);el=-Math.sin(Math.PI*t)*NIGHTEL;az=(260+200*t)*D2R}
  TC.sunDir.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  TC.moonDir.copy(TC.sunDir).multiplyScalar(-1);
  const sy=TC.sunDir.y;
  s.night=clamp((-sy+.10)/.28,0,1);s.day=1-s.night;s.lum=clamp(sy*1.6+.2,0,1);s.sunVis=sm((sy+.06)/.14);
  s.moonI=MOONI*s.night;
  TC.hour=toHour(u);const hh=Math.floor(TC.hour),mm=Math.floor((TC.hour-hh)*60);
  TC.clock=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;TC.phase=phaseOf(u);
 }
};
/* direção da luz usada pelas sombras (fx.js) – o weather.js atualiza todo quadro */
window.MEGASUN=new T.Vector3(.7,.85,.5).normalize();
/* continua de onde parou */
try{const v=parseFloat(localStorage.getItem('mega_tc'));if(isFinite(v)&&v>=0&&v<LEN)TC.t=v}catch(e){}
TC.update(0);
setInterval(()=>{try{localStorage.setItem('mega_tc',TC.t.toFixed(1))}catch(e){}},5000);
})();
