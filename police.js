/* MEGASTRUCTURE - police.js: furia policial (5 barras), carros de policia, sirene e minimapa 3D. Carregar por ULTIMO. */
(()=>{
const C=CITY,TAU=Math.PI*2,CS=44,KMIN=-9,KMAX=10,UB=new T.BoxGeometry(1,1,1);
const inCity=(x,z)=>!C.isWild(Math.floor(x/CS),Math.floor(z/CS));
let heat=0,stars=0,quiet=0,spawnT=2,flip=0,flipT=0,mmT=0,zoom=1,ma=0,spd=0,lx=0,lz=0,lvy=0,nearCar=999,nearCop=999,vol=1,volT=0,sph=0,hudOn=0,lastSig='';
const cars=[],dir=new T.Vector3();
const hv=()=>{try{const v=JSON.parse(localStorage.getItem('mega_vol')||'{}');return(v.m==null?1:v.m)*(v.sf==null?1:v.sf)}catch(e){return 1}};
/* ---------- CSS + HUD ---------- */
const st=document.createElement('style');st.textContent=`
#pmm{position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 8px);width:150px;height:150px;z-index:5;border-radius:18px;overflow:hidden;background:#070b14;border:2px solid #35e8ff66;box-shadow:0 0 14px #35e8ff44;display:none}
#pmm canvas{width:100%;height:100%;display:block}
#pmm.cop{animation:pmc .6s steps(1) infinite}
@keyframes pmc{0%{border-color:#ff2a3a;box-shadow:0 0 18px #ff2a3a}50%{border-color:#2a6bff;box-shadow:0 0 18px #2a6bff}}
#pst{position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:5;display:none;gap:5px;pointer-events:none}
#pst i{width:22px;height:10px;transform:skewX(-20deg);background:#ffffff18;border:1px solid #ffffff66;overflow:hidden;position:relative}
#pst i b{position:absolute;inset:0;background:#ffd24a;transform-origin:left;transform:scaleX(0)}
#pst[data-c=r] i b{background:#ff2a3a;box-shadow:0 0 8px #ff2a3a}#pst[data-c=b] i b{background:#2a6bff;box-shadow:0 0 8px #2a6bff}
body.cine #pmm,body.cine #pst{display:none!important}
@media(max-width:700px){#pmm{width:112px;height:112px}}`;
document.head.appendChild(st);
const pst=document.createElement('div');pst.id='pst';const bars=[];
for(let i=0;i<5;i++){const a=document.createElement('i'),b=document.createElement('b');a.appendChild(b);pst.appendChild(a);bars.push(b)}
document.body.appendChild(pst);
/* ---------- minimapa 3D ---------- */
let mm=null;
const HT={tower:18,industrial:8,hotel:11,temple:9,plaza:.6,ruins:3,slum:4,market:5,resid:7},
CO={tower:0x6aa6ff,industrial:0x7d8aa0,hotel:0xb88ad0,temple:0x8f7be8,plaza:0x3fd0b4,ruins:0x6b6f78,slum:0x8a8278,market:0xd8a06a,resid:0x5f7da3};
function buildMM(){
 const box=document.createElement('div');box.id='pmm';const cv=document.createElement('canvas');box.appendChild(cv);document.body.appendChild(box);
 box.addEventListener('pointerdown',e=>{e.stopPropagation();zoom=zoom==1?2.2:1});
 const r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const w=box.clientWidth||150;r.setSize(w,w,false);
 const s=new T.Scene(),k=new T.PerspectiveCamera(42,1,1,1500),amb=new T.AmbientLight(0x9fb4d8,.8),dl=new T.DirectionalLight(0xffffff,.9);
 dl.position.set(-.5,1,.35);s.add(amb,dl);
 const g=new T.Mesh(new T.PlaneGeometry(1000,1000),new T.MeshLambertMaterial({color:0x0c1830}));g.rotation.x=-Math.PI/2;g.position.set(22,0,22);s.add(g);
 const bg=UB.clone();bg.translate(0,.5,0);
 const bl=new T.InstancedMesh(bg,new T.MeshLambertMaterial({color:0xffffff}),441),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),SC=new T.Vector3(),cc=new T.Color();
 const lm={};for(const l of C.LM)lm[l.cx+','+l.cz]=1;
 let n=0;for(let cx=-10;cx<=10;cx++)for(let cz=-10;cz<=10;cz++){
  const d=C.district(cx,cz),h0=HT[d]||6,h=h0*(.75+(C.H(cx,cz,9)&255)/255*.6),L=lm[cx+','+cz];
  M.compose(V.set(cx*CS+22,0,cz*CS+22),Q,SC.set(34,L?Math.max(h,10):h,34));bl.setMatrixAt(n,M);
  cc.setHex(L?0x7fe8ff:(CO[d]||0x5f7da3));bl.setColorAt(n,cc);n++}
 s.add(bl);
 const wm=new T.MeshBasicMaterial({color:0x35e8ff});
 for(const[x,z,a,b]of[[22,-440,924,2],[22,484,924,2],[-440,22,2,924],[484,22,2,924]]){const m=new T.Mesh(UB,wm);m.position.set(x,2,z);m.scale.set(a,4,b);s.add(m)}
 const mk=new T.InstancedMesh(UB,new T.MeshBasicMaterial({color:0xffffff}),220);mk.frustumCulled=false;mk.setColorAt(0,cc.setHex(0xffffff));s.add(mk);
 const pg=new T.Group(),cone=new T.Mesh(new T.ConeGeometry(4,10,4),new T.MeshBasicMaterial({color:0xffffff}));cone.rotation.x=Math.PI/2;pg.add(cone);
 const ring=new T.Mesh(new T.RingGeometry(6,7.5,24),new T.MeshBasicMaterial({color:0x35e8ff,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.5;pg.add(ring);s.add(pg);
 mm={box,r,s,k,amb,dl,mk,pg,M,Q,V,SC,cc,eu:new T.Euler()}}
function drawMM(dt){
 const o=mm;cam.getWorldDirection(dir);const a=Math.atan2(dir.x,dir.z);ma+=Math.atan2(Math.sin(a-ma),Math.cos(a-ma))*Math.min(1,dt*8);
 const fx=Math.sin(ma),fz=Math.cos(ma);
 o.k.position.set(P.x-fx*60*zoom,100*zoom,P.z-fz*60*zoom);o.k.lookAt(P.x+fx*14,0,P.z+fz*14);
 o.pg.position.set(P.x,3,P.z);o.pg.rotation.y=ma;
 const cop=stars>=3;
 if(cop){o.amb.color.setHex(flip?0xff5060:0x4a7bff);o.dl.color.setHex(flip?0x3a6bff:0xff3040);o.dl.intensity=1.3}else{o.amb.color.setHex(0x9fb4d8);o.dl.color.setHex(0xffffff);o.dl.intensity=.9}
 o.box.classList.toggle('cop',cop);
 let i=0;const put=(x,z,sx,sy,sz,col,ry)=>{if(i>=219)return;o.Q.setFromEuler(o.eu.set(0,ry||0,0));o.M.compose(o.V.set(x,sy/2+1,z),o.Q,o.SC.set(sx,sy,sz));o.mk.setMatrixAt(i,o.M);o.mk.setColorAt(i,o.cc.setHex(col));i++};
 for(const c of NC)for(const e of c.en){if(e.hp<=0)continue;const dx=e.x-P.x,dz=e.z-P.z;if(dx*dx+dz*dz>28900)continue;
  put(e.x,e.z,5,6,5,e.cop?((i&1)^flip?0xff2a3a:0x2a8bff):0xffb22e)}
 for(const c of cars)put(c.x,c.z,6,4,10,(flip?0xff2a3a:0x2a8bff),c.h);
 o.mk.count=i;o.mk.instanceMatrix.needsUpdate=true;if(o.mk.instanceColor)o.mk.instanceColor.needsUpdate=true;
 o.r.render(o.s,o.k)}
/* ---------- sirene (sintetizada) ---------- */
let au=null;
function siren(v,fast,dt){
 const A=SFX.init&&SFX.init();if(!A)return;
 if(!au){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),lp=A.createBiquadFilter(),g=A.createGain();
  o.type='sawtooth';o2.type='square';f.type='bandpass';f.frequency.value=1200;f.Q.value=.6;lp.type='lowpass';lp.frequency.value=2800;g.gain.value=0;
  o.connect(f);o2.connect(f);f.connect(lp);lp.connect(g);g.connect(A.destination);o.start();o2.start();au={A,o,o2,g}}
 sph+=dt*TAU/(fast?.55:3.2);const f=650+720*(.5-.5*Math.cos(sph)),n=au.A.currentTime;
 au.o.frequency.setTargetAtTime(f,n,.03);au.o2.frequency.setTargetAtTime(f*1.004,n,.03);
 au.g.gain.setTargetAtTime(v*.13*vol,n,.12)}
/* ---------- carros de policia ---------- */
let glow=null;
function glowTex(){if(glow)return glow;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return glow=new T.CanvasTexture(c)}
function mkCop(){
 const m=C.mkCar('hover',0x2a6bff),mt=(c)=>new T.MeshBasicMaterial({color:c}),L=[];
 for(const[sx,col]of[[-1,0xff2a3a],[1,0x2a6bff]]){
  const b=new T.Mesh(UB,mt(col));b.position.set(sx*.45,1.3,-.2);b.scale.set(.8,.18,.35);m.add(b);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));sp.position.set(sx*.45,1.5,-.2);sp.scale.set(6,6,1);m.add(sp);L.push(sp)}
 for(const sx of[-1,1]){const w=new T.Mesh(UB,mt(0xe8eef5));w.position.set(sx*.97,.62,0);w.scale.set(.05,.22,2.2);m.add(w)}
 m.userData.L=L;return m}
function spawnCar(){
 for(let k=0;k<12;k++){
  const a=Math.random()*TAU,d=62+Math.random()*30,ax=Math.random()<.5?0:1;let x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;
  if(ax)x=Math.round(x/CS)*CS;else z=Math.round(z/CS)*CS;
  const kx=Math.round(x/CS),kz=Math.round(z/CS);if(kx<KMIN||kx>KMAX||kz<KMIN||kz>KMAX)continue;
  const dx=x-P.x,dz=z-P.z,dd=Math.hypot(dx,dz);if(dd<50||dd>112)continue;
  cam.getWorldDirection(dir);if(dd<100&&(dir.x*dx+dir.z*dz)/dd/(Math.hypot(dir.x,dir.z)||1)>-.15)continue;
  if(!NC.some(c=>c.cx==Math.floor(x/CS)&&c.cz==Math.floor(z/CS)))continue;
  if(cars.some(c=>Math.hypot(c.x-x,c.z-z)<30))continue;
  const dr=ax?(P.z>z?1:-1):(P.x>x?1:-1),m=mkCop(),cr={m,x,z,ax,dir:dr,rl:ax?x:z,v:8,st:'chase',h:ax?(dr>0?0:Math.PI):(dr>0?Math.PI/2:-Math.PI/2),lm:null,cd:0,life:0,unl:0,ph:Math.random()*6};
  m.position.set(x,.5,z);m.rotation.y=cr.h;sc.add(m);cars.push(cr);return}}
function unload(cr){
 let n=0;for(const c of NC)for(const e of c.en)if(e.cop&&e.hp>0)n++;
 const cap=stars>=5?8:stars==4?6:4,cnt=Math.min(stars>=5?3:2,cap-n);if(cnt<=0)return;
 const c=NC.find(c=>c.cx==Math.floor(cr.x/CS)&&c.cz==Math.floor(cr.z/CS));if(!c)return;
 const pool=stars>=5?['vigia','atirador','executor','cao']:stars==4?['vigia','atirador','cao']:['vigia','atirador'];
 for(let i=0;i<cnt;i++){const sd=(i%2?1:-1)*(3.2+i*.5),e=C.spawnRobot(c,pool[(Math.random()*pool.length)|0],cr.x-c.ox+(cr.ax?sd:0),cr.z-c.oz+(cr.ax?0:sd),{pol:1});
  if(e){e.cop=1;e.pol=1;e.ag=1;e.al=1}}}
function carTick(cr,t,dt,d){
 let tv=19;if(!C.drv&&d<24&&cr.st=='chase')cr.st='park';
 if(cr.st=='park'){tv=0;if(d>55){cr.st='chase';cr.unl=0}}
 cr.v+=(tv-cr.v)*Math.min(1,dt*(tv?1.2:3));
 const s0=cr.ax?cr.z:cr.x;if(cr.ax)cr.z+=cr.dir*cr.v*dt;else cr.x+=cr.dir*cr.v*dt;
 const s1=cr.ax?cr.z:cr.x,ln=cr.rl+cr.dir*(cr.ax?2.3:-2.3),k=Math.min(1,dt*4);
 if(cr.ax)cr.x+=(ln-cr.x)*k;else cr.z+=(ln-cr.z)*k;
 const m=Math.round(s1/CS)*CS;
 if(cr.lm!==m&&(s0-m)*(s1-m)<=0&&cr.v>1){cr.lm=m;
  const nx=cr.ax?cr.rl:m,nz=cr.ax?m:cr.rl;let best=null,bs=1e9;
  for(const[a,dr]of[[0,1],[0,-1],[1,1],[1,-1]]){if(a==cr.ax&&dr==-cr.dir)continue;
   const x2=nx+(a?0:dr*CS),z2=nz+(a?dr*CS:0),kx=x2/CS,kz=z2/CS;if(kx<KMIN||kx>KMAX||kz<KMIN||kz>KMAX)continue;
   const sc2=Math.hypot(x2-P.x,z2-P.z)+Math.random()*30;if(sc2<bs){bs=sc2;best=[a,dr]}}
  if(!best)best=[cr.ax,-cr.dir];
  cr.ax=best[0];cr.dir=best[1];cr.rl=cr.ax?nx:nz;if(cr.ax)cr.z=m;else cr.x=m}
 const th=cr.ax?(cr.dir>0?0:Math.PI):(cr.dir>0?Math.PI/2:-Math.PI/2);cr.h+=Math.atan2(Math.sin(th-cr.h),Math.cos(th-cr.h))*Math.min(1,dt*6);
 cr.m.position.set(cr.x,.5+Math.sin(t*3+cr.ph)*.06,cr.z);cr.m.rotation.y=cr.h;
 const L=cr.m.userData.L;L[0].visible=!!flip;L[1].visible=!flip;
 if(C.drv&&d<4.2&&t>cr.cd){cr.cd=t+1.2;C.drv.hp-=6;C.drv.v*=.7;SFX.hit('metal');C.shake=.5}
 if(cr.st=='park'&&cr.v<1.5&&!cr.unl){cr.unl=1;unload(cr)}}
function rmCar(i){sc.remove(cars[i].m);cars.splice(i,1)}
function clearAll(){while(cars.length)rmCar(0);for(const c of NC)for(let i=c.en.length-1;i>=0;i--)if(c.en[i].cop){c.g.remove(c.en[i].m);c.en.splice(i,1)}}
/* ---------- regras: hostilidade e crimes ---------- */
const oh=C.hostile;
C.hostile=e=>e.cop?true:(C.KINDS[e.kind]&&inCity(e.x,e.z))?false:oh(e);
C.addWanted=n=>{heat=Math.min(5.99,heat+(n||1)*.7);quiet=0};
for(const f of['die','sleep','startWorld']){const o=C[f];C[f]=function(){heat=0;stars=0;clearAll();return o.apply(this,arguments)}}
function tick(t,dt){
 if(!C.ready||typeof started=='undefined'||!started||C.cin)return;
 dt=Math.min(dt,.1);if(!mm)buildMM();
 if(!hudOn){hudOn=1;mm.box.style.display='block'}
 const inC=inCity(P.x,P.z);spd=Math.hypot(P.x-lx,P.z-lz)/Math.max(dt,.001);lx=P.x;lz=P.z;if(spd>60)spd=0;
 flipT-=dt;if(flipT<=0){flipT=.3;flip^=1}
 volT-=dt;if(volT<=0){volT=1;vol=hv()}
 cam.getWorldDirection(dir);const vx=dir.x,vz=dir.z,vl=Math.hypot(vx,vz)||1,jump=P.vy>3&&lvy<=3;lvy=P.vy;
 let add=0;nearCop=999;
 for(const c of NC)for(let i=c.en.length-1;i>=0;i--){const e=c.en[i];if(!C.KINDS[e.kind])continue;
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;
  if(e.cop){if(e.hp>0){e.ag=1;e.al=1;if(d<nearCop)nearCop=d}
   if(stars<3){e._l=(e._l||0)+dt;if(e._l>25||(e._l>10&&d>35)){c.g.remove(e.m);c.en.splice(i,1)}}continue}
  if(e.hp<=0||!inCity(e.x,e.z))continue;
  e.pol=1;e.ag=0;
  if(e._h!=null&&e.hp<e._h-.5&&d<40)add+=.8;e._h=e.hp;
  if(!inC)continue;
  if(d<14&&spd>5.8&&(-Math.sin(e.fy)*dx-Math.cos(e.fy)*dz)/d>.2)add+=.55*dt;
  if(jump&&d<12)add+=.45;
  if(e.vic&&e.vic.alive!==false&&!e.vic.gone&&d<22&&(-vx*dx-vz*dz)/d/vl>.55)add+=.3*dt}
 const ps=stars;
 if(add>0){heat=Math.min(5.99,heat+add);quiet=0}else{quiet+=dt;
  const near=Math.min(nearCop,nearCar);if(heat>0&&quiet>(stars>=3?8:4)&&near>50)heat=Math.max(0,heat-dt*(stars>=3?.22:.18))}
 if(!inC&&heat>0)heat=Math.max(0,heat-dt*.4);
 stars=Math.floor(heat);
 if(stars>=3&&ps<3){spawnT=Math.min(spawnT,1.2);C.note&&C.note('A polícia está atrás de você!',3000)}
 if(stars==0&&ps>0&&C.note)C.note('Você despistou a polícia',2500);
 /* carros */
 spawnT-=dt;const want=stars>=5?3:stars==4?2:stars==3?1:0;
 if(inC&&cars.length<want&&spawnT<=0){spawnT=6;spawnCar()}
 nearCar=999;
 for(let i=cars.length-1;i>=0;i--){const cr=cars[i],d=Math.hypot(P.x-cr.x,P.z-cr.z);
  if(d<nearCar)nearCar=d;
  if(stars<3||!inC){cr.life+=dt;if(d>70||cr.life>(inC?20:12)){rmCar(i);continue}}
  carTick(cr,t,dt,d)}
 /* sirene */
 const sv=cars.length&&stars>=3?Math.pow(Math.max(0,1-nearCar/130),1.6):0;
 if(sv>.01||au){siren(sv,stars>=5,dt)}
 /* HUD de furia */
 const hi=stars>=3,per=1.2/(stars||1),on=stars>0||heat>.05;
 pst.style.display=on?'flex':'none';
 if(on){const sig=heat.toFixed(2)+hi+flip;if(sig!=lastSig){lastSig=sig;for(let i=0;i<5;i++)bars[i].style.transform='scaleX('+Math.max(0,Math.min(1,heat-i))+')';pst.dataset.c=hi?(flip?'r':'b'):'a'}
  pst.style.opacity=stars==0?.7:(Math.sin(t*TAU/per)>-.25?1:.2)}
 /* minimapa (20 fps) */
 mmT+=dt;if(mmT>=.05){drawMM(mmT);mmT=0}}
const ot=C.tick;C.tick=(t,dt)=>{ot(t,dt);try{tick(t,dt)}catch(e){console.error('police',e)}};
})();
