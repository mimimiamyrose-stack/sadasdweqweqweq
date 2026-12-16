/* MEGASTRUCTURE · onibus.js — 10 linhas de ônibus com rota própria, pontos de parada, interior 3D real
   (motorista NPC com as mãos no volante, bancos, barras, luzes), porta que abre, NPCs que sobem/descem
   nos pontos e o jogador pode embarcar (E). Usa o modelo de ônibus existente (C.mkBus). */
(()=>{
if(typeof CITY==='undefined'||!CITY.mkBus||typeof T==='undefined')return;
const C=CITY,CS=44,FL=.85,PI=Math.PI,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,min=Math.min,max=Math.max,abs=Math.abs,sqrt=Math.sqrt,atan2=Math.atan2;
const rnd=()=>Math.random(),wa=a=>atan2(sin(a),cos(a)),wr=(a,L)=>{a%=L;return a<0?a+L:a},sd=(a,b,L)=>{const d=wr(a-b,L);return d>L/2?d-L:d};
const UB=new T.BoxGeometry(1,1,1),mc={};
const MS=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return mc[k]||(mc[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.15,flatShading:true},o||{})))};
const MI=c=>MS(c,{emissive:c,emissiveIntensity:.4});
const MB=c=>{const k='b'+c;return mc[k]||(mc[k]=new T.MeshBasicMaterial({color:c}))};
const GL=()=>mc.gl||(mc.gl=new T.MeshBasicMaterial({color:0x9fd4e6,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));
const DG=()=>mc.dg||(mc.dg=new T.MeshStandardMaterial({color:0x1d2c32,roughness:.2,metalness:.5,transparent:true,opacity:.6,flatShading:true}));
const bx=(g,m,x,y,z,w,h,d)=>{const o=new T.Mesh(UB,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o};

/* ---------- as 10 linhas: retângulos no grid de ruas (índices de cruzamento). Quase nunca se cruzam ---------- */
const RT=[
 {n:1,nm:'NOROESTE',r:[-9,-9,-5,-5],cw:1,col:0x9a4a2a},
 {n:2,nm:'NORTE',r:[-3,-9,2,-6],cw:0,col:0x2a6a8a},
 {n:3,nm:'NORDESTE',r:[4,-9,9,-4],cw:1,col:0x6a6a52},
 {n:4,nm:'OESTE',r:[-9,-3,-6,3],cw:0,col:0x7a2a4a},
 {n:5,nm:'CENTRO',r:[-4,-4,1,1],cw:1,col:0x2a7a5a},
 {n:6,nm:'LESTE',r:[3,-2,9,3],cw:0,col:0xb08a2a},
 {n:7,nm:'SUDOESTE',r:[-9,5,-4,9],cw:1,col:0x4a3a8a},
 {n:8,nm:'SUL',r:[-2,5,3,9],cw:0,col:0x8a3a3a},
 {n:9,nm:'SUDESTE',r:[5,5,9,9],cw:1,col:0x3a6a3a},
 {n:10,nm:'CRUZADA',r:[-5,2,6,4],cw:0,col:0x5a5a6a}];
const BUS=[],STOPS=[],AG=[];let inited=0,now=0;

function buildRoute(rt,ri){
 const [x0,z0,x1,z1]=rt.r;let Nn=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];if(!rt.cw)Nn.reverse();
 const N=Nn.map(a=>[a[0]*CS,a[1]*CS]),n=4,pts=[],info=[];
 const dir=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz);return[dx/l,dz/l]},rg=d=>[-d[1],d[0]];
 for(let i=0;i<n;i++){const p=N[(i+n-1)%n],c=N[i],q=N[(i+1)%n],d1=dir(p,c),d2=dir(c,q),r1=rg(d1),r2=rg(d2),
  K=[c[0]+2*(r1[0]+r2[0]),c[1]+2*(r1[1]+r2[1])],rc=8,A=[K[0]-d1[0]*rc,K[1]-d1[1]*rc],B=[K[0]+d2[0]*rc,K[1]+d2[1]*rc],st=pts.length;
  for(let k=0;k<=12;k++){const t=k/12,u=1-t;pts.push([u*u*A[0]+2*u*t*K[0]+t*t*B[0],u*u*A[1]+2*u*t*K[1]+t*t*B[1]])}
  info.push({a:st,b:st+12,mid:st+6,ax:abs(d1[0])>abs(d1[1])?'x':'z'})}
 const m=pts.length,cum=[0];for(let i=0;i<m;i++){const a=pts[i],b=pts[(i+1)%m];cum.push(cum[i]+hyp(b[0]-a[0],b[1]-a[1]))}
 const L=cum[m],gates=[],slow=[],stops=[];let cnt=0;
 for(let i=0;i<n;i++){
  gates.push({s:cum[info[i].mid],ax:info[i].ax});slow.push({s:cum[info[i].mid],w:15});
  const a=N[i],b=N[(i+1)%n],d=dir(a,b),len=hyp(b[0]-a[0],b[1]-a[1]),mm=Math.round(len/CS),B=pts[info[i].b],sb=cum[info[i].b];
  const ax=abs(d[0])>abs(d[1])?'x':'z';
  for(let j=1;j<mm;j++){const nx=a[0]+d[0]*CS*j,nz=a[1]+d[1]*CS*j;gates.push({s:sb+(nx-B[0])*d[0]+(nz-B[1])*d[1],ax})}
  for(let j=0;j<mm;j++){const mx=a[0]+d[0]*(CS*j+23),mz=a[1]+d[1]*(CS*j+23);
   if((cnt++)%3==ri%3){const s=sb+(mx-B[0])*d[0]+(mz-B[1])*d[1];stops.push({s,sc:s-2,x:mx,z:mz,fx:d[0],fz:d[1],rx:-d[1],rz:d[0],h:atan2(d[0],d[1])})}}}
 stops.sort((p,q)=>p.sc-q.sc);
 return{pts,cum,L,gates,slow,stops}}

function at(b,s){s=wr(s,b.L);const c=b.cum;let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=s)lo=m;else hi=m}
 const a=b.pts[lo],e=b.pts[(lo+1)%b.pts.length],l=c[lo+1]-c[lo]||1,t=(s-c[lo])/l;return[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t]}
const l2w=(b,lx,lz)=>{const c=cos(b.h),s=sin(b.h);return[b.x+lx*c+lz*s,b.z-lx*s+lz*c]};

/* ---------- modelo: reaproveita C.mkBus, esvazia a carcaça e monta o interior ---------- */
function mkBusMesh(rt){
 const g=C.mkBus(rt.col),body=g.children[0].material,rm=[];
 g.children.forEach((o,i)=>{const gt=o.geometry&&o.geometry.type;
  if(i==0||(gt=='BoxGeometry'&&abs(o.scale.x-.06)<.01&&abs(o.scale.y-.9)<.01)||(gt=='PlaneGeometry'&&o.position.z>5))rm.push(o)});
 rm.forEach(o=>g.remove(o));
 const sg=new T.Mesh(new T.PlaneGeometry(2.2,.5),new T.MeshBasicMaterial({map:C.signTex('LINHA '+rt.n+' · '+rt.nm,'#ffb22e'),transparent:true}));sg.position.set(0,3.2,5.32);g.add(sg);
 const sg2=sg.clone();sg2.position.set(0,3.2,-5.32);sg2.rotation.y=PI;g.add(sg2);
 const int=new T.Group();g.add(int);
 /* paredes laterais com janelas reais (dá pra ver o interior de fora) e a porta (lado direito, x<0) */
 const W=1.3,wins=[-3.8,-2.3,-.8,.7,2.2,3.7];
 for(const s of[-1,1]){
  let ops=wins.map(c=>[c-.55,c+.55]);if(s<0){ops=ops.filter((a,i)=>i!=4);ops.push([1.35,2.65])}ops.sort((a,b)=>a[0]-b[0]);
  bx(g,body,s*W,2.675,0,.1,.35,10.5);
  if(s<0){bx(g,body,s*W,1.125,(-5.25+1.35)/2,.1,.65,1.35+5.25);bx(g,body,s*W,1.125,(2.65+5.25)/2,.1,.65,5.25-2.65)}else bx(g,body,s*W,1.125,0,.1,.65,10.5);
  let cur=-5.25;for(const o of ops.concat([[5.25,5.25]])){if(o[0]-cur>.02)bx(g,body,s*W,1.975,(cur+o[0])/2,.1,1.05,o[0]-cur);cur=o[1]}
  for(const c of wins)if(!(s<0&&c==2.2))bx(g,GL(),s*1.33,1.975,c,.02,1.05,1.1)}
 bx(g,body,0,1.1,-5.2,2.7,.6,.1);bx(g,body,0,2.675,-5.2,2.7,.35,.1);bx(g,GL(),0,1.975,-5.2,2.3,1.05,.02);for(const s of[-1,1])bx(g,body,s*1.25,1.975,-5.2,.2,1.05,.1);
 bx(g,body,0,1.07,5.2,2.6,.55,.1);bx(g,body,0,2.65,5.2,2.6,.4,.1);
 bx(g,MS(0x3a3d42),-1.0,.42,2.0,.7,.1,1.3);
 const dA=bx(g,DG(),-1.395,1.675,1.675,.05,1.65,.65),dB=bx(g,DG(),-1.395,1.675,2.325,.05,1.65,.65);
 /* interior */
 bx(int,MS(0x34383d,{emissive:0x34383d,emissiveIntensity:.3}),0,FL-.04,0,2.55,.08,10.4);
 bx(int,MI(0xe6e2d6),0,2.8,0,2.55,.08,10.4);
 for(let i=0;i<5;i++)bx(int,MB(0xfff1c0),0,2.74,-4+i*2,.5,.03,1.3);
 const rail=MS(0xc8c8c0,{metalness:.7,roughness:.3});bx(int,rail,0,2.62,-.5,.05,.05,8.2);
 for(const x of[-.45,.45])for(const z of[-3.6,-1.5,.3])bx(int,rail,x,FL+.975,z,.045,1.95,.045);
 bx(int,rail,-.9,FL+.975,1.05,.045,1.95,.045);bx(int,rail,-.9,FL+.975,2.95,.045,1.95,.045);
 const spots=[],cols=[0x3a4a6a,0x4a3a5a,0x3a5a4a,0x5a4a3a];
 for(let i=0;i<5;i++){const z=-4.2+i*1.15;spots.push({x:.85,z,seat:1,taken:null});spots.push({x:-.85,z,seat:1,taken:null})}
 for(const[x,z]of[[.3,-3.6],[-.3,-2.4],[.3,-1.0],[-.3,0]])spots.push({x,z,seat:0,taken:null});
 for(const sp of spots)if(sp.seat){const c=cols[(sp.z*7+sp.x*3|0)&3];bx(int,MI(c),sp.x,FL+.4,sp.z,.74,.1,.62);bx(int,MI(c),sp.x,FL+.75,sp.z-.3,.74,.6,.1);bx(int,MS(0x1a1c20),sp.x,FL+.2,sp.z,.5,.4,.45)}
 /* cabine do motorista */
 bx(int,MI(0x3a3a3a),.62,FL+.4,3.55,.62,.1,.58);bx(int,MI(0x3a3a3a),.62,FL+.78,3.22,.62,.75,.1);
 bx(int,MS(0x1f2226),.55,1.25,4.85,1.5,.35,.6);bx(int,MB(0x5dff9a),.35,1.45,4.6,.12,.04,.04);bx(int,MB(0xffb22e),.6,1.45,4.6,.12,.04,.04);bx(int,MB(0xff3a2f),.85,1.45,4.6,.08,.04,.04);
 bx(int,MS(0x15171a),.62,1.45,4.3,.06,.06,.35);bx(int,MB(0xffb22e),0,2.55,5.15,.9,.18,.03);
 const wheel=new T.Mesh(new T.TorusGeometry(.2,.028,6,14),MS(0x15171a));wheel.position.set(.62,1.63,4.17);wheel.rotation.set(-2.2,0,0);int.add(wheel);
 int.traverse(o=>{o.userData.keep=1});
 return{g,int,wheel,dA,dB,spots}}

/* ---------- bonecos ---------- */
const doll=seed=>{const d=C.cloneDoll?C.cloneDoll(seed|0):null;if(d)d.traverse(o=>{o.userData.keep=1});return d};
function pose(d,k,t){const u=d.userData;if(!u||!u.L)return;
 if(k=='walk'){const w=sin(t*8)*.6;u.L[0].rotation.x=w;u.L[1].rotation.x=-w;u.A[0].rotation.x=-w;u.A[1].rotation.x=w;u.A[0].rotation.z=u.A[1].rotation.z=0}
 else if(k=='sit'){u.L[0].rotation.x=u.L[1].rotation.x=-1.3;u.A[0].rotation.x=u.A[1].rotation.x=-.45;u.A[0].rotation.z=u.A[1].rotation.z=0}
 else if(k=='stand'){u.L[0].rotation.x=u.L[1].rotation.x=0;u.A[0].rotation.x=-2.85;u.A[1].rotation.x=.05;u.A[0].rotation.z=u.A[1].rotation.z=0}
 else if(k=='drive'){u.L[0].rotation.x=u.L[1].rotation.x=-1.25;u.A[0].rotation.x=u.A[1].rotation.x=-.95;u.A[0].rotation.z=.16;u.A[1].rotation.z=-.16}
 else{const w=sin(t*1.5)*.03;u.L[0].rotation.x=w;u.L[1].rotation.x=-w;u.A[0].rotation.x=-w;u.A[1].rotation.x=w;u.A[0].rotation.z=u.A[1].rotation.z=0}}
function seatPose(b,p){const d=p.d,sp=b.spots[p.spot];if(!d||!sp)return;d.rotation.set(0,0,0);
 if(sp.seat){d.position.set(sp.x,FL-.19,sp.z+.02);pose(d,'sit')}else{d.position.set(sp.x,FL,sp.z);d.rotation.y=(sp.x>0?-1:1)*.7;pose(d,'stand')}}

/* ---------- criação ---------- */
function init(){inited=1;
 RT.forEach((rt,ri)=>{const R=buildRoute(rt,ri),M=mkBusMesh(rt),b=Object.assign({rt,ri},R,M);
  b.stopsL=R.stops.map((s,i)=>{const st=Object.assign(s,{i,rt,b,wait:[],g:null,nextPop:rnd()*4,name:'L'+rt.n});STOPS.push(st);return st});
  b.ns=ri%b.stopsL.length;const first=b.stopsL[b.ns];b.s=wr(first.sc-45-rnd()*30,b.L);b.v=0;b.state='run';b.door=0;b.busy=0;b.pax=[];b.steer=0;b.ph0=0;b.h=0;b.x=b.z=0;b.near=false;b.dist=999;
  const dr=doll(ri*5+3);if(dr){dr.position.set(.62,FL+.47-.70,3.62);b.int.add(dr);pose(dr,'drive');b.driver=dr}
  b.g.userData.keep=1;sc.add(b.g);BUS.push(b);place(b,.016);
  {const nn=2+(rnd()*6|0);for(let k=0;k<nn;k++)addRec(b)}b.steer=0});
 C.buses=BUS;C.busList=BUS}

function addRec(b,st){const sp=b.spots.findIndex(s=>!s.taken);if(sp<0)return null;const n=b.stopsL.length,from=st?st.i:b.ns;
 const p={dest:(from+2+(rnd()*3|0))%n,seed:rnd()*9999|0,spot:sp,d:null,ag:null};b.spots[sp].taken=p;b.pax.push(p);return p}
function makeDoll(b,p){if(p.d)return;const d=doll(p.seed);if(!d)return;p.d=d;b.int.add(d);seatPose(b,p)}

/* ---------- física do ônibus ---------- */
function obstacle(b){let best=1e9;const c=cos(b.h),s=sin(b.h);
 const chk=(x,z,r)=>{const dx=x-b.x,dz=z-b.z,al=dx*s+dz*c;if(al<0||al>60)return;const la=-dx*c+dz*s;if(abs(la)<1.5+r){const g=al-5.25-r;if(g<best)best=g}};
 for(const o of BUS)if(o!==b&&abs(o.x-b.x)<70&&abs(o.z-b.z)<70)chk(o.x,o.z,2.2);
 const cars=C.trafficCars;if(cars)for(const k of cars)if(k.on)chk(k.g.position.x,k.g.position.z,1.5);
 if(C.ride!==b)chk(P.x,P.z,C.drv?1.8:.45);
 if(b.near&&typeof NC!='undefined')for(const ch of NC)for(const n of ch.np)if(n.alive!==false&&abs(n.x-b.x)<40&&abs(n.z-b.z)<40)chk(n.x,n.z,.4);
 return best}
function playerAtDoor(b){if(C.ride===b){return abs(C.rideLz-2)<3&&C.rideLx<-.3}const w=l2w(b,-2.2,2.0);return hyp(w[0]-P.x,w[1]-P.z)<7}

function stepBus(b,dt,t){
 b.dist=hyp(b.x-P.x,b.z-P.z);const rd=C.ride===b;b.near=b.dist<90||rd;b.g.visible=b.dist<230||rd;b.int.visible=b.dist<95||rd;
 if(b.state=='run'){
  let vt=10.5;
  for(const z of b.slow)if(abs(sd(b.s,z.s,b.L))<z.w)vt=min(vt,5);
  const st=b.stopsL[b.ns];let d=wr(st.sc-b.s,b.L);if(d>b.L-1.2)d=0;
  if(d<90){vt=d>.45?min(vt,max(1.1,sqrt(2*2.4*(d-.3)))):0}
  const sf=b.s+5.25,ph=C.lightPhase?C.lightPhase(performance.now()/1000):null;
  if(ph)for(const g of b.gates){const dist=sd(g.s-8.6,sf,b.L);if(dist>-.4&&dist<75){const p=ph[g.ax];if(p!='g'&&!(p=='y'&&dist<b.v*b.v/5.6+1))vt=min(vt,dist<.25?0:sqrt(2*2.6*dist))}}
  const ob=obstacle(b);if(ob<32)vt=min(vt,max(0,ob-3)*.9);
  if(b.v<vt)b.v=min(vt,b.v+1.9*dt);else b.v=max(vt,b.v-3.4*dt);
  b.s=wr(b.s+b.v*dt,b.L);
  if(d<.9&&b.v<.35){b.v=0;b.state='dwell';b.dph=0;b.dw=0;b.cur=st;if(b.near)SFX.door()}
 }else{
  b.dw+=dt;
  if(b.dph==0){b.door=min(1,b.door+dt*1.1);if(b.door>=1){b.dph=1;b.dw=0;exchange(b)}}
  else if(b.dph==1){const hold=playerAtDoor(b)&&b.dw<22;
   if(b.dw>(b.near?5:2)&&b.busy<=0&&!hold){b.dph=2;if(b.near)SFX.door()}}
  else{b.door=max(0,b.door-dt*1.1);if(b.door<=0){b.state='run';b.ns=(b.ns+1)%b.stopsL.length;b.cur=null}}}
 place(b,dt);
 if(b.near){for(const p of b.pax)if(!p.d&&!p.ag)makeDoll(b,p)}
}
function latAt(b){const n=b.stopsL.length,nx=b.stopsL[b.ns],pv=b.stopsL[(b.ns+n-1)%n];let k=0;
 if(b.state=='dwell')k=1;else{let d=sd(b.s,nx.sc,b.L);if(d<=0)k=d<-11?0:d>-3?1:(d+11)/8;
  d=sd(b.s,pv.sc,b.L);if(d>0){const k2=d>11?0:d<3?1:1-(d-3)/8;k=max(k,k2)}}
 k=max(0,min(1,k));return 1.15*k*k*(3-2*k)}
function place(b,dt){const o=at(b,b.s),p1=at(b,b.s-3),p2=at(b,b.s+3),h=atan2(p2[0]-p1[0],p2[1]-p1[1]),lat=latAt(b);
 b.x=o[0]-cos(h)*lat;b.z=o[1]+sin(h)*lat;const dh=wa(h-b.h);b.h=h;b.steer+=((dh/max(dt,.001))-b.steer)*.12;
 b.g.position.set(b.x,sin(now*14+b.ri)*.012*min(1,b.v/6),b.z);b.g.rotation.y=h;
 b.wheel.rotation.z=-max(-1.2,min(1.2,b.steer))*2.2;
 const a=b.door,w=.65*(1-a)+.06;b.dA.scale.z=w;b.dA.position.z=1.35+w/2;b.dB.scale.z=w;b.dB.position.z=2.65-w/2}

/* ---------- agentes (passageiros andando) ---------- */
function agent(o){AG.push(o);return o}
function stepAg(a,dt,t){
 if(a.delay>0){a.delay-=dt;if(a.kind=='in1')pose(a.d,'idle',t+a.ph);return false}
 const w=a.wp[a.k];if(!w)return true;const p=a.d.position,dx=w[0]-p.x,dz=w[1]-p.z,dd=hyp(dx,dz),st=a.sp*dt;
 if(dd>.05){const ty=atan2(dx,dz);a.d.rotation.y+=wa(ty-a.d.rotation.y)*min(1,dt*10)}
 if(dd<=st+.02){p.x=w[0];p.z=w[1];p.y=w[2];a.k++;if(a.k>=a.wp.length)return true}
 else{p.x+=dx/dd*st;p.z+=dz/dd*st;p.y+=(w[2]-p.y)*min(1,dt*5);pose(a.d,'walk',t*1.0+a.ph)}
 return false}
function doneAg(a){const b=a.b,st=a.st,d=a.d;
 if(a.kind=='in1'){ /* passou a porta: entra no ônibus */
  sc.remove(d);b.int.add(d);d.position.set(-1.3,.45,2.0);d.rotation.y=wa(d.rotation.y-b.h);
  b.busy--;const p=a.p,sp=b.spots[p.spot];a.kind='in2';a.k=0;a.wp=[[-.5,2.0,FL],[-.1,sp.z,FL],[sp.x,sp.z,FL]];return false}
 if(a.kind=='in2'){const p=a.p;p.ag=null;seatPose(b,p);return true}
 if(a.kind=='out1'){ /* saiu pela porta: passa para o mundo */
  const w=l2w(b,-1.25,2.0);b.int.remove(d);sc.add(d);d.position.set(w[0],.45,w[1]);d.rotation.y=wa(d.rotation.y+b.h);
  b.busy--;const dir=rnd()<.5?-1:1,o=l2w(b,-2.4,2.0),f1=l2w(b,-3.6-rnd()*.8,2+dir*(5+rnd()*5)),f2=l2w(b,-4-rnd(),2+dir*(14+rnd()*8));
  a.kind='out2';a.k=0;a.wp=[[o[0],o[1],0],[f1[0],f1[1],0],[f2[0],f2[1],0]];return false}
 if(a.kind=='out2'){sc.remove(d);return true}
 if(a.kind=='wait'){a.w.idle=1;return true}
 return true}

function exchange(b){const st=b.cur;if(!st)return;
 const out=b.pax.filter(p=>p.dest===st.i);
 if(b.near){let k=0;
  for(const p of out){makeDoll(b,p);if(!p.d)continue;const sp=b.spots[p.spot];sp.taken=null;b.pax.splice(b.pax.indexOf(p),1);p.d.rotation.set(0,0,0);
   b.busy++;agent({d:p.d,b,st,kind:'out1',k:0,sp:1.5,delay:k++*.9,ph:rnd()*6,wp:[[-.1,sp.z,FL],[-.35,2.0,FL],[-1.25,2.0,.45]]})}
  for(const w of st.wait.slice()){if(!w.idle)continue;const spi=b.spots.findIndex(s=>!s.taken);if(spi<0)break;
   const p={dest:(st.i+2+(rnd()*3|0))%b.stopsL.length,seed:w.seed,spot:spi,d:w.d,ag:null};b.spots[spi].taken=p;b.pax.push(p);st.wait.splice(st.wait.indexOf(w),1);
   const o=l2w(b,-2.4,2.0),th=l2w(b,-1.3,2.0);b.busy++;
   p.ag=agent({d:w.d,b,st,p,kind:'in1',k:0,sp:1.5,delay:(k++)*.9+.3,ph:rnd()*6,wp:[[o[0],o[1],0],[th[0],th[1],.45]]})}
 }else{
  for(const p of out){if(p.d)b.int.remove(p.d);b.spots[p.spot].taken=null;b.pax.splice(b.pax.indexOf(p),1)}
  const nb=rnd()*3|0;for(let i=0;i<nb;i++)addRec(b,st)}}

/* ---------- pontos de ônibus ---------- */
const stopW=(st,lat,al)=>[st.x+st.rx*lat+st.fx*al,st.z+st.rz*lat+st.fz*al];
function buildStop(st){const g=new T.Group(),mt=MS(0x2a2e34,{metalness:.5}),gl=MB(0x35e8ff);
 const sh=new T.Group();sh.position.set(...(()=>{const w=stopW(st,7.0,0);return[w[0],0,w[1]]})());sh.rotation.y=st.h;g.add(sh);
 bx(sh,mt,0,2.55,0,1.7,.1,3.4);bx(sh,mt,-.7,1.3,0,.08,2.5,3.2);
 for(const z of[-1.6,1.6]){bx(sh,mt,.75,1.25,z,.08,2.5,.08);bx(sh,mt,-.7,1.25,z,.08,2.5,.08)}
 bx(sh,gl,-.62,1.5,0,.04,1.1,2.4);bx(sh,MB(0xffe2b0),0,2.48,0,1.4,.03,3);
 bx(sh,MS(0x4a4036),-.35,.5,0,.5,.08,2.6);bx(sh,MS(0x4a4036),-.55,.8,0,.06,.5,2.6);
 const pole=bx(sh,mt,1.1,1.6,2.4,.07,3.2,.07);
 const pl=new T.Mesh(new T.PlaneGeometry(1.2,.4),new T.MeshBasicMaterial({map:C.signTex('PARADA '+st.name,'#ffb22e'),side:T.DoubleSide,transparent:true}));pl.position.set(1.1,3.05,2.4);pl.rotation.y=PI/2;sh.add(pl);
 g.traverse(o=>{o.userData.keep=1});g.userData.keep=1;sc.add(g);st.g=g}
function spawnWaiter(st,direct){const used=st.wait.map(w=>w.sp),sp=[0,1,2].find(i=>!used.includes(i));if(sp==null)return;
 const spot=stopW(st,5.7,(sp-1)*1.3),d=doll(rnd()*9999);if(!d)return;
 const w={d,sp,seed:rnd()*9999|0,idle:0,ph:rnd()*6};st.wait.push(w);sc.add(d);
 const face=atan2(-st.rx,-st.rz);
 if(direct){d.position.set(spot[0],0,spot[1]);d.rotation.y=face;w.idle=1;return}
 const dir=rnd()<.5?-1:1,s0=stopW(st,6.2,dir*(16+rnd()*6));d.position.set(s0[0],0,s0[1]);
 w.ag=agent({d,b:null,st,w,kind:'wait',k:0,sp:1.3,delay:0,ph:w.ph,wp:[[spot[0],spot[1],0]],face})}
function updateStop(st,dt,t){const d=hyp(st.x-P.x,st.z-P.z);
 if(d<170){if(!st.g)buildStop(st);st.g.visible=true}else if(st.g)st.g.visible=false;
 if(d<95){st.nextPop-=dt;if(st.nextPop<=0){st.nextPop=10+rnd()*25;if(!st.seeded){st.seeded=1;{const nn=rnd()*3|0;for(let i=0;i<nn;i++)spawnWaiter(st,1)}}else if(st.wait.length<3)spawnWaiter(st,0)}}
 else if(d>125&&st.wait.length){for(const w of st.wait){if(w.ag){const ix=AG.indexOf(w.ag);if(ix>=0)AG.splice(ix,1)}sc.remove(w.d)}st.wait.length=0;st.seeded=0}
 for(const w of st.wait)if(w.idle){pose(w.d,'idle',t+w.ph);const f=atan2(-st.rx,-st.rz);w.d.rotation.y+=wa(f-w.d.rotation.y)*min(1,dt*4)}}

/* ---------- jogador a bordo ---------- */
C.ride=null;C.rideLx=0;C.rideLz=0;
function doorNear(b){const w=l2w(b,-2.0,2.0);return hyp(w[0]-P.x,w[1]-P.z)<3.6&&abs(P.y)<2}
function busHint(){if(C.drv||C.dead)return'';
 if(C.ride){const b=C.ride;if(b.state=='dwell'&&b.door>.9&&C.rideLx<-.3&&abs(C.rideLz-2)<2.2)return'E: descer do ônibus';return''}
 for(const b of BUS)if(b.state=='dwell'&&b.door>.9&&b.dist<12&&doorNear(b))return'E: entrar no ônibus — Linha '+b.rt.n+' ('+b.rt.nm+')';return''}
function busUse(){const h=busHint();if(!h)return false;
 if(C.ride){const b=C.ride,w=l2w(b,-2.4,2.0);P.x=w[0];P.z=w[1];P.y=0;P.vy=0;C.ride=null;SFX.click&&SFX.click();C.note('Você desceu · Linha '+b.rt.n,2200);return true}
 for(const b of BUS)if(b.state=='dwell'&&b.door>.9&&b.dist<12&&doorNear(b)){C.ride=b;C.rideLx=-1.0;C.rideLz=2.0;P.y=FL;P.vy=0;vx=vz=0;SFX.click&&SFX.click();
  C.note('Linha '+b.rt.n+' · '+b.rt.nm+' — WASD anda dentro · E na parada para descer',4500);return true}
 return false}
function rideStep(dt){const b=C.ride;if(!b)return;
 if(C.dying||C.cin||C.drv){C.ride=null;return}
 let mx=(K.KeyD?1:0)-(K.KeyA?1:0)+(typeof jx!='undefined'?jx:0),my=(K.KeyW?1:0)-(K.KeyS?1:0)-(typeof jy!='undefined'?jy:0);
 const wx=cos(yaw)*mx-sin(yaw)*my,wz=-sin(yaw)*mx-cos(yaw)*my,ch=cos(b.h),sh=sin(b.h),sp=(K.ShiftLeft?3.4:2.2)*dt;
 C.rideLx=max(-1.05,min(1.05,C.rideLx+(wx*ch-wz*sh)*sp));C.rideLz=max(-4.4,min(3.0,C.rideLz+(wx*sh+wz*ch)*sp));
 const w=l2w(b,C.rideLx,C.rideLz);
 /* prevê o próximo frame: a câmera é calculada antes do tick */
 const f=[sin(b.h)*b.v*dt,cos(b.h)*b.v*dt];
 P.x=w[0]+f[0];P.z=w[1]+f[1];P.y=FL;P.vy=0;vx=vz=0;if(typeof dT!='undefined')dT=0}

/* ---------- colisão do ônibus com o mundo (jogador/NPCs não atravessam) ---------- */
let inner=null;
function busBlk(x,y,z,r){if(y>2.6)return false;for(const b of BUS){if(C.ride===b)continue;const dx=x-b.x,dz=z-b.z;if(dx>8||dx<-8||dz>8||dz<-8)continue;
 const c=cos(b.h),s=sin(b.h),lx=dx*c-dz*s,lz=dx*s+dz*c;if(abs(lx)<1.45+r&&abs(lz)<5.4+r)return true}return false}
const mine=(x,y,z,r)=>inner(x,y,z,r)||busBlk(x,y,z,r);
function hookBlk(){if(typeof MP=='undefined')return;if(MP.blk!==mine){inner=MP.blk;MP.blk=mine}}

/* ---------- loop ---------- */
function step(t,dt){if(!inited)init();dt=min(dt,.05);now+=dt;hookBlk();
 for(const b of BUS)stepBus(b,dt,now);
 for(const st of STOPS)updateStop(st,dt,now);
 for(let i=AG.length-1;i>=0;i--){const a=AG[i];let fin=false;try{fin=stepAg(a,dt,now)}catch(e){console.error(e);fin=true}
  if(fin){let rm=true;try{if(doneAg(a)===false)rm=false}catch(e){console.error(e)}if(rm)AG.splice(i,1)}}
 rideStep(dt);
 if(C.ride)C.ride.near=true}
const t0=C.tick;C.tick=(t,dt)=>{t0(t,dt);if(C.ready&&!C.cin&&typeof started!='undefined'&&started)try{step(t,dt)}catch(e){console.error('onibus',e)}};
const oH=C.hint;C.hint=()=>{if(C.dlg||C.cin)return'';let h='';try{h=busHint()}catch(e){}if(h)return(typeof touch!='undefined'&&touch)?h.replace('E: ','USAR: '):h;return oH()};
const oU=use;use=()=>{if(!(C.dlg||C.cin||C.sleeping||C.dying)){try{if(busUse())return}catch(e){console.error(e)}}return oU()};
C.busInfo=()=>BUS.map(b=>({linha:b.rt.n,nome:b.rt.nm,pontos:b.stopsL.length,estado:b.state,pax:b.pax.length}));
})();
