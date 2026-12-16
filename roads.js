/* MEGASTRUCTURE · ruas novas: asfalto, faixas, semáforos (verde/amarelo/vermelho) e carros que obedecem */
(()=>{
const C=CITY,CS=44,STR=5;
/* ---- semáforo global: ciclo de 25s ---- */
const CYC=25;
function phase(t){const p=((t%CYC)+CYC)%CYC;
 if(p<9)return{z:'g',x:'r'};if(p<11)return{z:'y',x:'r'};if(p<12.5)return{z:'r',x:'r'};
 if(p<21.5)return{z:'r',x:'g'};if(p<23.5)return{z:'r',x:'y'};return{z:'r',x:'r'}}
C.lightPhase=phase;
/* materiais das lâmpadas (cor muda por frame) */
let LM=null;
const lm=()=>LM||(LM={z:{r:new T.MeshBasicMaterial({vertexColors:true}),y:new T.MeshBasicMaterial({vertexColors:true}),g:new T.MeshBasicMaterial({vertexColors:true})},
 x:{r:new T.MeshBasicMaterial({vertexColors:true}),y:new T.MeshBasicMaterial({vertexColors:true}),g:new T.MeshBasicMaterial({vertexColors:true})}});
const ON={r:0xff2a1a,y:0xffc41a,g:0x1aff5a},OFF={r:0x2a0a08,y:0x2a2208,g:0x082a12};
function lights(){const L=lm(),ph=phase(performance.now()/1000);
 for(const a of['z','x'])for(const k of['r','y','g'])L[a][k].color.setHex(ph[a]==k?ON[k]:OFF[k])}

/* ---- geometria da rua (por quarteirão) ---- */
C.roads=(c,B,M)=>{
 const Y=.05,Ym=.07,A=0x2c2d31,q=(x0,z0,x1,z1,y,col,mt,uv)=>B.quad(mt||M.ground,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col,uv||[x0/8,z1/8,x1/8,z1/8,x1/8,z0/8,x0/8,z0/8]);
 /* asfalto */
 q(0,0,STR,CS,Y,A);q(CS-STR,0,CS,CS,Y,A);q(STR,0,CS-STR,STR,Y,A);q(STR,CS-STR,CS-STR,CS,Y,A);
 const Wm=0xb8b8b0,Ym2=0xb09a30,g=M.glow;
 /* faixa central amarela dupla (só no trecho entre cruzamentos) */
 for(let i=0;i<7;i++){const z=10+i*5;q(-.2,z,.2,z+2.6,Ym,Ym2,g);q(-.2+.5,z,.2+.5,z+2.6,Ym,Ym2,g);
  q(z,-.2,z+2.6,.2,Ym,Ym2,g);q(z,-.2+.5,z+2.6,.2+.5,Ym,Ym2,g)}
 /* faixa central do meio-road já é a borda do bloco; linhas de borda brancas */
 for(const e of[STR-.35,CS-STR+.15]){q(e,STR+2.5,e+.2,CS-STR-2.5,Ym,0x77776f,g);q(STR+2.5,e,CS-STR-2.5,e+.2,Ym,0x77776f,g)}
 /* faixas de pedestre + linha de retenção */
 for(const zz of[5.6,CS-STR-2.6]){for(let i=0;i<5;i++){const x=.4+i*.95;q(x,zz,x+.5,zz+2,Ym,Wm,g)}
  for(let i=0;i<5;i++){const x=CS-STR+.4+i*.95;q(x,zz,x+.5,zz+2,Ym,Wm,g)}}
 for(const xx of[5.6,CS-STR-2.6]){for(let i=0;i<5;i++){const z=.4+i*.95;q(xx,z,xx+2,z+.5,Ym,Wm,g)}
  for(let i=0;i<5;i++){const z=CS-STR+.4+i*.95;q(xx,z,xx+2,z+.5,Ym,Wm,g)}}
 /* semáforos nos 4 cantos */
 const L=lm();
 for(const[ix,iz]of[[0,0],[CS,0],[0,CS],[CS,CS]]){
  const px=ix?CS-STR-.6:STR+.6,pz=iz?CS-STR-.6:STR+.6,sx=Math.sign(px-ix),sz=Math.sign(pz-iz);
  c.box(M.metal,px,0,pz,.22,4.4,.22,0x2a2c30,1,{ao:1});
  /* cabeça que controla carros no eixo Z (de frente para sz) */
  B.box(M.metal,px,2.9,pz,.5,1.5,.36,0x15161a,{ao:1});
  [['r',4.2],['y',3.8],['g',3.4]].forEach(([k,y])=>B.box(L.z[k],px,y-.13,pz+sz*.19,.3,.3,.06,0xffffff,{ao:1}));
  /* cabeça no eixo X, no topo */
  B.box(M.metal,px,4.45,pz,.36,1.5,.5,0x15161a,{ao:1});
  [['r',5.75],['y',5.35],['g',4.95]].forEach(([k,y])=>B.box(L.x[k],px+sx*.19,y-.13,pz,.06,.3,.3,0xffffff,{ao:1}));
 }
};

/* ---- carros ---- */
const MOB=C.mob?C.mob():false,NCAR=MOB?7:12,cars=[];
const wild=(x,z)=>C.isWild&&C.isWild(Math.floor(x/CS),Math.floor(z/CS));
const lane=(k,dir,ax)=>k*CS+(ax=='z'?-dir:dir)*2;
function spawn(car){
 for(let t=0;t<14;t++){
  const ax=Math.random()<.5?'z':'x',cx=Math.round(P.x/CS),cz=Math.round(P.z/CS),k=(ax=='z'?cx:cz)+((Math.random()*5|0)-2),dir=Math.random()<.5?1:-1;
  const along=(ax=='z'?P.z:P.x)+(Math.random()*2-1)*140,ln=lane(k,dir,ax),x=ax=='z'?ln:along,z=ax=='z'?along:ln;
  if(Math.hypot(x-P.x,z-P.z)<35||wild(x,z))continue;
  const m=((along%CS)+CS)%CS;if(m<10||m>CS-10)continue; /* longe do cruzamento */
  let ok=1;for(const o of cars)if(o!==car&&o.on&&o.ax==ax&&o.ln==ln&&Math.abs(o.p-along)<14)ok=0;
  if(!ok)continue;
  car.ax=ax;car.k=k;car.dir=dir;car.ln=ln;car.p=along;car.v=0;car.vm=8+Math.random()*4;car.on=1;
  car.g.visible=true;place(car);return}
 car.on=0;car.g.visible=false}
function place(c){const x=c.ax=='z'?c.ln:c.p,z=c.ax=='z'?c.p:c.ln;c.g.position.set(x,0,z);c.g.rotation.y=c.ax=='z'?(c.dir>0?0:Math.PI):(c.dir>0?Math.PI/2:-Math.PI/2)}
function init(){if(cars.length||!C.mkCar||typeof sc=='undefined')return;
 for(let i=0;i<NCAR;i++){const g=C.mkCar(Math.random()<.7?'old':'hover');g.visible=false;sc.add(g);cars.push({g,on:0,ax:'z',k:0,dir:1,ln:0,p:0,v:0,vm:10})}}
function step(dt){
 init();lights();if(!cars.length)return;
 const ph=phase(performance.now()/1000);dt=Math.min(dt,.05);
 for(const c of cars){
  if(!c.on){if(Math.random()<.05)spawn(c);continue}
  const px=c.ax=='z'?P.z:P.x,qx=c.ax=='z'?P.x:P.z;
  if(Math.hypot(c.g.position.x-P.x,c.g.position.z-P.z)>190||wild(c.g.position.x,c.g.position.z)){spawn(c);continue}
  let tv=c.vm;
  /* próximo cruzamento à frente */
  const front=c.p+c.dir*2.4,nx=c.dir>0?Math.ceil((front+.01)/CS)*CS:Math.floor((front-.01)/CS)*CS,stop=nx-c.dir*8.6,dist=(stop-front)*c.dir,s=ph[c.ax];
  if(s!='g'&&dist>-.3){const need=c.v*c.v/(2*6);if(!(s=='y'&&dist<need+1))tv=Math.min(tv,Math.sqrt(2*5*Math.max(dist,0)))}
  /* carro à frente */
  for(const o of cars)if(o!==c&&o.on&&o.ax==c.ax&&o.ln==c.ln){const gap=(o.p-c.p)*c.dir-5.2;if(gap>-3&&gap<30)tv=Math.min(tv,Math.max(0,gap*1.1))}
  c.v+=Math.max(-9*dt,Math.min(4*dt,tv-c.v));if(c.v<0)c.v=0;
  c.p+=c.dir*c.v*dt;place(c)}
}
const t0=C.tick;C.tick=(t,dt)=>{t0(t,dt);if(C.ready&&!C.cin)try{step(dt)}catch(e){console.error(e)}};
})();
