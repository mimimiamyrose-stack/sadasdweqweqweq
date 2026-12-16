/* MEGASTRUCTURE · carros.js — modelos detalhados (>50 mil triângulos) + LOD + direção com aderência/derrapagem */
(()=>{
const C=CITY,PI=Math.PI,TAU=PI*2,ab=Math.abs,sg=Math.sign,cos=Math.cos,sin=Math.sin;
const spw=(c,e)=>sg(c)*Math.pow(ab(c),e);
const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
function prof(K,z){let i=0;while(i<K.length-2&&z>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],t=Math.max(0,Math.min(1,(z-b[0])/(c[0]-b[0]||1))),o=[];for(let k=1;k<K[0].length;k++)o.push(cr(a[k],b[k],c[k],d[k],t));return o}
/* ---------- construtor de malha ---------- */
class G{constructor(){this.p=[];this.i=[]}
 get tris(){return this.i.length/3}
 surf(f,nu,nv,wrap){const b=this.p.length/3,cu=wrap?nu:nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<cu;i++){const o=f(i/nu,j/nv);this.p.push(o[0],o[1],o[2])}
  const id=(i,j)=>b+j*cu+(i%cu);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=id(i,j),c=id(i+1,j),d=id(i+1,j+1),e=id(i,j+1);this.i.push(a,c,d,a,d,e)}}
 box(cx,cy,cz,w,h,d,rx=0,ry=0,rz=0){const X=w/2,Y=h/2,Z=d/2,F=[[[X,-Y,-Z],[X,-Y,Z],[X,Y,Z],[X,Y,-Z]],[[-X,-Y,Z],[-X,-Y,-Z],[-X,Y,-Z],[-X,Y,Z]],[[-X,Y,-Z],[X,Y,-Z],[X,Y,Z],[-X,Y,Z]],[[-X,-Y,Z],[X,-Y,Z],[X,-Y,-Z],[-X,-Y,-Z]],[[-X,-Y,Z],[-X,Y,Z],[X,Y,Z],[X,-Y,Z]],[[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z],[-X,-Y,-Z]]];
  for(const f of F){const b=this.p.length/3;for(const[x,y,z]of f){const y1=y*cos(rx)-z*sin(rx),z1=y*sin(rx)+z*cos(rx),x2=x*cos(ry)+z1*sin(ry),z2=-x*sin(ry)+z1*cos(ry),x3=x2*cos(rz)-y1*sin(rz),y3=x2*sin(rz)+y1*cos(rz);this.p.push(cx+x3,cy+y3,cz+z2)}this.i.push(b,b+1,b+2,b,b+2,b+3)}}
 /* sólido de revolução: pts=[[raio,t]...] ao longo do eixo */
 lathe(pts,cx,cy,cz,ax,seg,a0=0,a1=TAU){const nv=pts.length-1;this.surf((u,v)=>{const[r,t]=pts[Math.round(v*nv)],a=a0+(a1-a0)*u,c=r*cos(a),s=r*sin(a);return ax=='x'?[cx+t,cy+c,cz+s]:ax=='y'?[cx+c,cy+t,cz+s]:[cx+c,cy+s,cz+t]},seg,nv,Math.abs(a1-a0-TAU)<1e-6)}
 torus(R,r,cx,cy,cz,ax,seg,tube,a0=0,a1=TAU){const p=[];for(let k=0;k<=tube;k++){const b=k/tube*TAU;p.push([R+r*cos(b),r*sin(b)])}this.lathe(p,cx,cy,cz,ax,seg,a0,a1)}
 ell(cx,cy,cz,rr,len,ax,seg,rings){const p=[];for(let k=0;k<=rings;k++){const f=k/rings*PI;p.push([rr*sin(f),-len*cos(f)])}this.lathe(p,cx,cy,cz,ax,seg)}
 cyl(cx,cy,cz,r,h,ax,seg,r2){this.lathe([[0,-h/2],[r,-h/2],[r2==null?r:r2,h/2],[0,h/2]],cx,cy,cz,ax,seg)}
 beam(x,y0,z0,y1,z1,w,t){const dy=y1-y0,dz=z1-z0,L=Math.hypot(dy,dz);this.box(x,(y0+y1)/2,(z0+z1)/2,w,t,L,-Math.atan2(dy,dz),0,0)}
 /* carroceria em loft: seções superelípticas ao longo de z; keys=[z,yb,yt,w,n] */
 loft(K,z0,z1,nu,nz,o={}){const{a0=0,a1=TAU,off=0,xo=0,yo=0,hk=.93,tp=true}=o,zc=(z0+z1)/2,hf=(z1-z0)/2;
  this.surf((u,v)=>{const z=z0+(z1-z0)*v,k=prof(K,z),d=ab(z-zc)/hf,t=tp&&d>hk?Math.sqrt(Math.max(0,1-Math.pow((d-hk)/(1-hk),2))):1,a=a0+(a1-a0)*u,c=cos(a),s=sin(a),ex=2/k[3],ym=(k[0]+k[1])/2,hh=(k[1]-k[0])/2*t+off*t,ww=k[2]*t+off*t;return[xo+ww*spw(c,ex),ym+yo+hh*spw(s,ex),z]},nu,nz,Math.abs(a1-a0-TAU)<1e-6)}}
const Sg=(n,q)=>Math.max(6,Math.round(n*q));
/* ---------- roda (eixo X, face externa em +X) ---------- */
function wheel(q){const T_=new G,R_=new G,hi=q>=.5,sg_=Sg(64,q);const pts=[];for(let k=0;k<=(hi?24:8);k++){const p=k/(hi?24:8);pts.push([.2+.14*Math.sqrt(Math.max(0,1-Math.pow(ab(2*p-1),5))),-.11+.22*p])}
 T_.lathe(pts,0,0,0,'x',sg_);if(hi)for(let k=0;k<36;k++){const a=k/36*TAU;T_.box(0,.346*cos(a),.346*sin(a),.17,.022,.05,a,0,0)}
 R_.lathe([[.205,-.09],[.205,.095],[.19,.105],[.15,.092],[.12,.075],[.07,.088],[0,.088]],0,0,0,'x',Sg(96,q));
 if(hi){for(let k=0;k<5;k++){const a=k/5*TAU+.3;R_.box(.092,.125*cos(a),.125*sin(a),.022,.12,.04,a,0,0);R_.cyl(.098,.075*cos(a+.6),.075*sin(a+.6),.019,.028,'x',16)}
  R_.lathe([[.06,-.05],[.16,-.05],[.16,-.035],[.06,-.035]],0,0,0,'x',64)}
 return{tire:T_,rim:R_}}
/* ---------- CARRO VELHO ---------- */
const OLD_BODY=[[-2.3,.42,.86,.80,3.2],[-2.0,.40,.95,.90,3.4],[-1.2,.36,.98,.93,3.6],[0,.34,.98,.94,3.8],[1.2,.36,.97,.93,3.6],[1.7,.38,.93,.91,3.4],[2.3,.40,.82,.82,3.0]];
const OLD_CAB=[[-1.65,.9,.96,.74,3],[-1.2,.9,1.40,.74,3.2],[-.9,.9,1.52,.70,3.4],[.3,.9,1.52,.70,3.4],[.65,.9,1.38,.72,3.2],[.95,.9,.98,.78,3]];
function oldParts(q){const P={paint:new G,glass:new G,wind:new G,lens:new G,black:new G,chrome:new G,int:new G,lf:new G,lr:new G},hi=q>=.5,md=q>=.25;
 P.paint.loft(OLD_BODY,-2.3,2.3,Sg(84,q),Sg(170,q));
 P.glass.loft(OLD_CAB,-1.65,.95,Sg(64,q),Sg(60,q),{tp:false});
 /* PARABRISA inclinado + vidro traseiro + molduras */
 {const wq=(zb,yb,zt,yt,wb,wt,o)=>{const b=P.wind.p.length/3;P.wind.p.push(-wb,yb,zb,wb,yb,zb,wt,yt,zt,-wt,yt,zt);P.wind.i.push(b,b+1,b+2,b,b+2,b+3)};
  wq(1.0,.965,.62,1.415,.76,.68);wq(-1.7,.97,-1.3,1.40,.74,.66);
  if(md){const fr_=(zb,yb,zt,yt,wb,wt)=>{P.black.beam(0,yb,zb,yt,zt,wb*2+.06,.03);};
   P.black.box(0,.96,1.005,1.58,.04,.05);P.black.box(0,1.425,.6,1.4,.035,.05,.0,0,0);P.black.box(-.72,1.19,.8,.04,.52,.05,-.78,0,-.12);P.black.box(.72,1.19,.8,.04,.52,.05,-.78,0,.12);
   P.chrome.box(0,.955,1.012,1.62,.018,.02)}}
 P.paint.loft(OLD_CAB,-.95,.32,Sg(40,q),Sg(24,q),{a0:.78,a1:PI-.78,off:.012,tp:false});
 if(md){/* pilares */P.paint.beam(.69,.98,.95,1.45,.52,.045,.05);P.paint.beam(-.69,.98,.95,1.45,.52,.045,.05);P.paint.box(.715,1.22,-.12,.05,.62,.09);P.paint.box(-.715,1.22,-.12,.05,.62,.09);P.paint.beam(.7,.98,-1.62,1.46,-1.0,.05,.06);P.paint.beam(-.7,.98,-1.62,1.46,-1.0,.05,.06);
  /* para-choques */P.chrome.loft([[2.2,.28,.5,.96,4],[2.42,.28,.5,.96,4]],2.18,2.44,Sg(40,q),Sg(20,q),{hk:.85});P.chrome.loft([[-2.44,.28,.5,.96,4],[-2.2,.28,.5,.96,4]],-2.44,-2.18,Sg(40,q),Sg(20,q),{hk:.85});
  /* faróis */for(const s of[-1,1]){P.lf.ell(s*.62,.76,2.27,.185,.1,'z',Sg(32,q),Sg(16,q));P.chrome.torus(.19,.026,s*.62,.76,2.26,'z',Sg(36,q),Sg(8,q));P.black.cyl(s*.62,.76,2.2,.2,.08,'z',Sg(24,q));P.lens.ell(s*.62,.76,2.3,.2,.045,'z',Sg(32,q),Sg(10,q));P.lr.box(s*.7,.78,-2.3,.4,.15,.06);P.chrome.box(s*.7,.78,-2.33,.44,.03,.03)}
  P.black.box(0,.7,2.3,.66,.2,.05);P.chrome.box(0,.7,2.325,.7,.24,.02);for(let k=0;k<(hi?13:4);k++)P.black.box(-.3+k*(.6/(hi?12:3)),.7,2.34,.022,.19,.03);
  P.int.box(0,.46,2.43,.34,.1,.02);P.int.box(0,.46,-2.45,.34,.1,.02);
  /* espelhos, maçanetas, frestas das portas */for(const s of[-1,1]){P.black.box(s*1.0,1.02,.85,.16,.1,.08);P.black.box(s*.96,.98,.85,.08,.03,.03);for(const z of[.62,-.38])P.chrome.box(s*.945,.86,z,.02,.03,.2);for(const z of[.98,-.06,-1.1])P.black.box(s*.94,.66,z,.012,.6,.012)}
  P.black.box(0,.3,0,1.7,.12,4.3);P.chrome.cyl(.55,.22,-2.35,.045,.5,'z',Sg(20,q));P.chrome.cyl(.55,.22,-2.62,.06,.1,'z',Sg(20,q));P.chrome.box(0,.36,-2.43,.5,.12,.015);P.chrome.box(0,.36,2.46,.5,.12,.015)}
 if(hi){/* arcos das rodas */for(const s of[-1,1])for(const z of[1.42,-1.45]){P.paint.torus(.43,.048,s*.945,.34,z,'x',Sg(48,q),10,-PI/2+.2,PI/2-.2);const f=new G;P.int.surf((u,v)=>{const a=.18+(PI-.36)*u,r=.33+.1*v;return[s*.935,.34+r*sin(a),z+r*cos(a)]},Sg(40,q),2)}
  /* interior */for(const s of[-1,1]){P.int.box(s*.36,.58,.15,.5,.16,.55);P.int.box(s*.36,.9,-.12,.5,.6,.12,-.2,0,0)}P.int.box(0,.6,-1.0,1.35,.2,.5);P.int.box(0,.98,-1.3,1.35,.5,.12,-.2,0,0);P.int.box(0,1.02,.78,1.5,.14,.28);P.int.box(0,.9,.6,.4,.2,.2);P.black.beam(.36,.9,.66,1.0,.6,.04,.04)}
 return P}
/* ---------- HOVER ---------- */
const HV_BODY=[[-2.2,.28,.62,.80,2.6],[-1.7,.26,.80,.92,2.8],[-.6,.24,.78,.97,3.0],[.8,.25,.70,.92,2.8],[1.8,.30,.52,.70,2.6],[2.2,.34,.44,.45,2.4]];
const HV_CAN=[[-1.2,.7,.78,.6,2.6],[-.7,.7,1.18,.62,2.4],[-.1,.7,1.28,.6,2.4],[.5,.7,1.08,.6,2.4],[.95,.7,.74,.62,2.4]];
const HV_POD=[[-1.9,.28,.42,.2,2.6],[-.6,.25,.58,.24,2.8],[.9,.28,.44,.18,2.6]];
function hoverParts(q){const P={paint:new G,glass:new G,wind:new G,lens:new G,black:new G,chrome:new G,int:new G,lf:new G,lr:new G,glow:new G},hi=q>=.5,md=q>=.25;
 P.paint.loft(HV_BODY,-2.2,2.2,Sg(84,q),Sg(170,q));
 P.glass.loft(HV_CAN,-1.2,.95,Sg(64,q),Sg(60,q),{tp:false});
 {const b=P.wind.p.length/3;P.wind.p.push(-.6,.76,1.0,.6,.76,1.0,.55,1.2,.5,-.55,1.2,.5);P.wind.i.push(b,b+1,b+2,b,b+2,b+3);
  if(md){P.black.box(0,.755,1.0,1.3,.04,.05);P.black.box(0,1.21,.5,1.14,.035,.05)}}
 for(const s of[-1,1]){P.paint.loft(HV_POD,-1.9,.9,Sg(40,q),Sg(60,q),{xo:s*1.04});
  if(md){P.glow.box(s*.97,.55,-.1,.03,.05,3.2);P.glow.box(s*.9,.31,.3,.03,.04,3.6);P.paint.box(s*.7,.95,-1.95,.04,.32,.6,0,0,s*-.2)}}
 if(md){P.paint.box(0,.98,-2.1,1.5,.05,.4,.1,0,0);P.black.box(0,.2,0,1.9,.1,4.2);P.lf.box(0,.56,2.17,1.0,.07,.05);P.lr.box(0,.62,-2.22,1.5,.06,.04);P.glow.box(0,.8,-2.2,.7,.04,.04);
  for(const sx of[-1,1])for(const z of[1.35,-1.35]){const x=sx*.95;P.chrome.torus(.32,.07,x,.2,z,'y',Sg(48,q),Sg(24,q));P.black.cyl(x,.2,z,.26,.04,'y',Sg(32,q));if(hi)for(let k=0;k<12;k++){const a=k/12*TAU;P.black.box(x+.14*cos(a),.2,z+.14*sin(a),.26,.01,.05,0,-a,0)}P.glow.cyl(x,.14,z,.12,.02,'y',Sg(24,q))}
  for(const s of[-1,1]){P.lf.box(s*.62,.52,2.0,.3,.05,.2);P.lens.ell(s*.5,.5,2.17,.12,.05,'z',Sg(24,q),Sg(10,q));P.lf.ell(s*.5,.5,2.14,.09,.05,'z',Sg(24,q),Sg(10,q))}}
 if(hi){P.int.box(0,.82,.2,1.0,.14,.9);P.int.box(-.3,.95,-.5,.3,.5,.25,-.3,0,0);P.int.box(.3,.95,-.5,.3,.5,.25,-.3,0,0);P.black.box(0,1.0,.75,1.1,.15,.25)}
 return P}
/* ---------- MOTORISTA: pedestre R6 do jogo (city_r6.js), cortado na cintura, mãos no volante ---------- */
const DRV={old:{x:.36,y:.7,z:-.02,s:.7,w:[.36,1.05,.46],r:.19},hover:{x:0,y:.62,z:.06,s:.58,w:[0,.92,.42],r:.13}};
const DP=[];let dn=0;
function sw_geo(r){const g=new G;g.torus(r,r*.105,0,0,0,'z',24,8);g.cyl(0,0,0,r*.26,r*.22,'z',14);g.box(0,0,0,r*1.9,r*.12,r*.1);g.box(0,-r*.5,0,r*.12,r,r*.1);const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));o.setIndex(g.i);o.computeVertexNormals();return o}
const SWG={};
const Va=new T.Vector3(),Vb=new T.Vector3(),DN=new T.Vector3(0,-1,0);
function aim(D,del){const c=D.cfg,s=c.s;for(let k=0;k<2;k++){const a=D.arm[k],ang=(k?0:PI)+del;
  Va.set(a.position.x,a.position.y,a.position.z);
  /* alvo no aro do volante, em coordenadas locais do boneco */
  Vb.set((c.w[0]+c.r*cos(ang)-c.x)/s,(c.w[1]+c.r*sin(ang)-(c.y-.7*s))/s,(c.w[2]-.02-c.z)/s).sub(Va);
  const L=Vb.length();a.quaternion.setFromUnitVectors(DN,Vb.multiplyScalar(1/(L||1)));a.scale.set(1,Math.max(.7,Math.min(1.3,L/.72)),1)}}
function mkDriver(kind){if(!C.mkR6)return null;const cfg=DRV[kind];
 let tp;if(DP.length<8){tp=C.mkR6();DP.push(tp)}else tp=DP[dn%8];dn++;
 const g=tp.clone(),ud=tp.userData,arm=ud.A.map(a=>g.children[tp.children.indexOf(a)]);
 /* cortado ao meio: remove as pernas */
 for(const o of ud.L.map(l=>g.children[tp.children.indexOf(l)]))if(o)g.remove(o)
 g.position.set(cfg.x,cfg.y-.7*cfg.s,cfg.z);g.scale.setScalar(cfg.s);
 const cab=new T.Group();cab.add(g);
 const sw=new T.Mesh(SWG[kind]||(SWG[kind]=sw_geo(cfg.r)),M('bk',()=>st(0x101114,.2,.8)));sw.position.set(cfg.w[0],cfg.w[1],cfg.w[2]);
 
 cab.add(sw);
 const D={g:cab,sw,arm,cfg,del:0};aim(D,0);return D}

/* ---------- 1ª PESSOA (tecla V): painel, relógio digital e câmera na altura dos olhos ---------- */
const EYE={old:[.36,1.27,.04],hover:[0,1.15,.1]};
const CKP={old:{c:[.36,1.15,.6],cs:[.34,.14],d:[[0,1.08,.82,1.5,.05,.34],[0,1.0,.97,1.5,.14,.08],[.36,1.245,.63,.42,.02,.1],[.36,1.15,.585,.38,.17,.02],[-.2,1.11,.8,.34,.03,.1],[0,1.355,.66,.22,.07,.04],[0,1.39,.7,.03,.06,.03]]},
 hover:{c:[0,.95,.56],cs:[.3,.12],d:[[0,.9,.66,1.02,.05,.3],[0,.86,.8,1.02,.1,.08],[0,1.03,.58,.36,.02,.1],[0,.95,.545,.34,.15,.02]]}};
const UBX=new T.BoxGeometry(1,1,1),ZN=new T.Vector3(0,0,1),ZT=new T.Vector3(0,.4,-1).normalize();
function drawGauge(k,kmh,hp,mx){const x=k.x,f=Math.min(1,kmh/mx),cx=66,cy=64,r=46,a0=PI*.8;
 x.fillStyle='#06080b';x.fillRect(0,0,256,112);
 x.lineWidth=6;x.lineCap='round';x.strokeStyle='#232a33';x.beginPath();x.arc(cx,cy,r,a0,PI*2.2);x.stroke();
 x.strokeStyle=f>.82?'#ff5a3a':'#35e8ff';if(f>.01){x.beginPath();x.arc(cx,cy,r,a0,a0+PI*1.4*f);x.stroke()}
 x.lineWidth=2;x.strokeStyle='#6a7580';for(let i=0;i<=7;i++){const a=a0+PI*1.4*i/7;x.beginPath();x.moveTo(cx+cos(a)*(r-10),cy+sin(a)*(r-10));x.lineTo(cx+cos(a)*(r-18),cy+sin(a)*(r-18));x.stroke()}
 const na=a0+PI*1.4*f;x.lineWidth=3;x.strokeStyle='#ffb22e';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+cos(na)*(r-14),cy+sin(na)*(r-14));x.stroke();
 x.fillStyle='#ffb22e';x.beginPath();x.arc(cx,cy,5,0,TAU);x.fill();
 x.textAlign='center';x.fillStyle='#fff';x.font='bold 40px monospace';x.fillText(Math.round(kmh),194,66);x.fillStyle='#7fe8ff';x.font='bold 14px monospace';x.fillText('KM/H',194,86);
 x.fillStyle='#1c2229';x.fillRect(148,94,92,8);const h=Math.max(0,Math.min(1,hp/100));x.fillStyle=h>.5?'#5dff9a':h>.25?'#ffb22e':'#ff3a2f';x.fillRect(148,94,92*h,8);
 k.t.needsUpdate=true}
function mkCockpit(D,kind){const cf=CKP[kind],o=new T.Group(),dm=M('ckd',()=>st(0x15161a,.1,.85));
 for(const b of cf.d){const m=new T.Mesh(UBX,dm);m.position.set(b[0],b[1],b[2]);m.scale.set(b[3],b[4],b[5]);o.add(m)}
 const cv=document.createElement('canvas');cv.width=256;cv.height=112;const t=new T.CanvasTexture(cv);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;
 const pl=new T.Mesh(new T.PlaneGeometry(cf.cs[0],cf.cs[1]),new T.MeshBasicMaterial({map:t}));pl.position.set(cf.c[0],cf.c[1],cf.c[2]);pl.quaternion.setFromUnitVectors(ZN,ZT);o.add(pl);
 D.g.add(o);return{g:o,x:cv.getContext('2d'),t,key:'',mx:kind=='hover'?160:120}}

/* ---------- cache, materiais, instâncias ---------- */
const cache={},mats={},DS=T.DoubleSide;
const get=(kind,q)=>{const k=kind+q;if(cache[k])return cache[k];const P=(kind=='hover'?hoverParts:oldParts)(q),o={g:{},tris:0};for(const n in P){if(P[n].p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P[n].p,3));g.setIndex(P[n].i);g.computeVertexNormals();o.g[n]=g;o.tris+=P[n].tris}}
 if(kind=='old'){const w=wheel(q);o.w={};for(const n in w){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(w[n].p,3));g.setIndex(w[n].i);g.computeVertexNormals();o.w[n]=g;o.tris+=w[n].tris*4}}
 return cache[k]=o};
const M=(k,f)=>mats[k]||(mats[k]=f());
const st=(c,m,r,o)=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r,side:DS},o||{}));
const bs=c=>new T.MeshBasicMaterial({color:c,side:DS});
const lamp=c=>{const m=bs(c);m.userData.dim=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(.2),side:DS});return m};
function matFor(kind,n,col){switch(n){
 case'paint':return kind=='hover'?M('hp',()=>st(0x23262c,.3,.4)):M('pa'+col,()=>st(col,.22,.55));
 case'glass':return M('gl',()=>st(0x0e1a22,.3,.08,{transparent:true,opacity:.38,depthWrite:false}));
 case'wind':return M('wd',()=>st(0x8fb8c8,.6,.04,{transparent:true,opacity:.3,depthWrite:false}));
 case'lens':return M('ln',()=>st(0xfff6d8,.1,.05,{transparent:true,opacity:.45,emissive:0x665a30,depthWrite:false}));
 case'black':return M('bk',()=>st(0x101114,.2,.8));case'chrome':return M('ch',()=>st(0xb4b8c0,.35,.3));case'int':return M('in',()=>st(0x2c2824,.05,.9));
 case'lf':return M('lf',()=>lamp(0xfff2c0));case'lr':return M('lr',()=>lamp(0xff2a2a));case'glow':return M('gw'+col,()=>lamp(col))}}
/* feixes de luz dos faróis (cones aditivos com gradiente) */
const BEAM=(()=>{let G_,M_;return()=>{if(!G_){const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(255,244,200,0)');gr.addColorStop(1,'rgba(255,244,200,.7)');x.fillStyle=gr;x.fillRect(0,0,4,64);const tx=new T.CanvasTexture(c);G_=new T.CylinderGeometry(1.5,.11,9,16,1,true);G_.rotateX(PI/2);G_.translate(0,0,4.5);G_.scale(1,.55,1);M_=new T.MeshBasicMaterial({map:tx,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,side:DS,fog:false})}return[G_,M_]}})();
function level(kind,q,col){const D=get(kind,q),g=new T.Group(),W=[];
 for(const n in D.g)g.add(new T.Mesh(D.g[n],matFor(kind,n,col)));
 if(q>=.2){const[bg,bm_]=BEAM(),hv=kind=='hover';for(const s of[-1,1]){const b=new T.Mesh(bg,bm_);b.position.set(s*(hv?.5:.62),hv?.5:.76,hv?2.2:2.32);b.renderOrder=2;g.add(b);(g.userData.B||(g.userData.B=[])).push(b)}}
 if(kind=='old'){const tm=M('tire',()=>st(0x0c0c0d,.05,.95)),rm=M('rim',()=>st(0x9a9fa8,.4,.35));
  for(const s of[-1,1])for(const z of[1.42,-1.45]){const pv=new T.Group(),mr=new T.Group(),sp=new T.Group();pv.position.set(s*.86,.34,z);mr.scale.x=s;sp.add(new T.Mesh(D.w.tire,tm),new T.Mesh(D.w.rim,rm));mr.add(sp);pv.add(mr);g.add(pv);W.push({pivot:pv,spin:sp,front:z>0})}}
 else{const h=M('halo',()=>{const m=C.mats().halo.map;return new T.MeshBasicMaterial({map:m,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8})});const pl=new T.Mesh(new T.PlaneGeometry(6,6),h);pl.rotation.x=-PI/2;pl.position.y=.1;pl.userData.halo=1;g.add(pl)}
 return{g,W,tris:D.tris,B:g.userData.B||[]}}
const DEF_OLD=[0x8a4a2a,0x4a5a6a,0x6a6a3a,0x7a2a2a,0x5a5a5e,0x3a5a4a],DEF_HV=[0x35e8ff,0xff3ea5,0xffb22e,0x9a6bff,0x5dff9a];
C.addDriver=m=>{if(m.userData.drv)return;const dv=mkDriver(m.userData.kind);if(dv){m.add(dv.g);m.userData.drv=dv}};
C.delDriver=m=>{const d=m.userData.drv;if(d){m.remove(d.g);delete m.userData.drv}};
C.mkCar=(kind,col)=>{kind=kind=='hover'?'hover':'old';col=col||(kind=='hover'?DEF_HV:DEF_OLD)[Math.random()*(kind=='hover'?5:6)|0];
 const lod=new T.LOD(),W=[];for(const[q,d]of[[1,0],[.28,42],[.09,105]]){const L=level(kind,q,col);lod.addLevel(L.g,d);W.push(...L.W);(lod.userData.B||(lod.userData.B=[])).push(...L.B)}
 lod.userData.kind=kind;lod.userData.W=W;/* padrão: SEM motorista e SEM luzes. Só o tráfego (roads.js) e a polícia (police.js) ganham os dois */
 {let mv=false;try{mv=!C._pk&&/roads\.js|police\.js/.test(new Error().stack||'')}catch(e){}if(mv)C.addDriver(lod);C.carOn(lod,mv)}if(kind=='hover')lod.userData.under=1;return lod};
/* carro estacionado: sem motorista e faróis apagados; ao entrar, o motorista (o jogador) aparece */
C.carOn=(m,on)=>{const u=m&&m.userData;if(!u)return;if(u.drv)u.drv.g.children[0].visible=!!on;if(u.B)for(const b of u.B)b.visible=!!on;
 m.traverse(o=>{if(!o.isMesh)return;const mt=o.material;if(o.userData.m0===undefined&&mt&&mt.userData&&mt.userData.dim)o.userData.m0=mt;if(o.userData.m0)o.material=on?o.userData.m0:o.userData.m0.userData.dim;if(o.userData.halo)o.visible=!!on})};
{const pk=C.parkCar,en=C.enterCar,ex=C.exitCar;
 if(pk)C.parkCar=(...a)=>{C._pk=1;let v;try{v=pk(...a)}finally{C._pk=0}if(v&&v.m)C.carOn(v.m,0);return v};
 if(en)C.enterCar=v=>{en(v);if(v&&C.drv===v){C.addDriver(v.m);C.carOn(v.m,1)}};
 if(ex)C.exitCar=()=>{const v=C.drv;ex();if(v&&!C.drv){C.delDriver(v.m);C.carOn(v.m,0)}}}
C.carTris=kind=>{const a=get(kind,1);return a.tris};
C.wheelAnim=(m,dist,steer)=>{const W=m.userData&&m.userData.W;if(!W)return;const D=m.userData.drv;if(D){const d=steer*5;if(Math.abs(d-D.del)>.002){D.del=d;D.sw.rotation.z=d;aim(D,d)}}for(const w of W){w.spin.rotation.x+=dist/.34;if(w.front)w.pivot.rotation.y=-steer}};
/* ---------- direção ---------- */
const PAR={old:{L:2.9,ms:.5,grip:15,gh:6,acc:19,mv:23,drag:.1,gr:8,gb:1.3},hover:{L:3.0,ms:.46,grip:10,gh:4.5,acc:30,mv:36,drag:.06,gr:4.2,gb:1.1}};
C.driveTick=(dt,t)=>{const v=C.drv;if(!v)return;dt=Math.min(dt,.05);
 const S=C.S,mech=1+.07*(S.skills.mecanico||0),hov=v.kind=='hover',p=PAR[hov?'hover':'old'],maxV=p.mv*mech,acc=p.acc*mech;
 if(v.vl==null){v.vl=0;v.yr=0;v.stw=0;v.ch=v.h;v.pit=0;v.rol=0}
 let th=(K.KeyW?1:0)-(K.KeyS?1:0)-jy,sx=(K.KeyD?1:0)-(K.KeyA?1:0)+jx;th=Math.max(-1,Math.min(1,th));sx=Math.max(-1,Math.min(1,sx));
 const sp=Math.abs(v.v),hb=!!K.Space;
 /* esterçamento suave, mais fechado em baixa velocidade */
 v.stw+=(sx*p.ms/(1+sp/11)-v.stw)*Math.min(1,dt*7);
 /* longitudinal: potência cai perto da velocidade máxima, freio forte ao inverter */
 let a=0;if(th>0)a=v.v<-.5?30:acc*Math.max(0,1-Math.max(0,v.v)/maxV);else if(th<0)a=v.v>.5?-30:-acc*.55*Math.max(0,1-Math.max(0,-v.v)/(maxV*.4));
 a-=v.v*(p.drag+(th?0:.5))+sg(v.v)*(th?.3:.9);if(hb)a-=sg(v.v)*Math.min(sp*3,16);
 v.v+=a*dt;v.v=Math.max(-maxV*.4,Math.min(maxV,v.v));
 /* guinada: bicicleta cinemática limitada pela aderência; freio de mão solta a traseira */
 const lim=(hb?p.gh:p.grip)/Math.max(sp,3),tg=v.v*Math.tan(v.stw)/p.L;let yt=Math.max(-lim,Math.min(lim,tg));if(hb&&sp>6)yt=Math.max(-lim*2.2,Math.min(lim*2.2,tg*1.3));
 v.yr+=(yt-v.yr)*Math.min(1,dt*(hb?4:9));v.h-=v.yr*dt;
 /* derrapagem: a velocidade do mundo gira mais devagar que a carroceria; aderência puxa o deslize de volta */
 v.vl-=v.v*v.yr*dt;v.vl-=v.vl*Math.min(1,(hb?p.gb:p.gr)*dt);
 let nx=v.x+(Math.sin(v.h)*v.v-Math.cos(v.h)*v.vl)*dt,nz=v.z+(Math.cos(v.h)*v.v+Math.sin(v.h)*v.vl)*dt,R=1.25;
 if(blk(nx,0,nz,R)){if(!blk(nx,0,v.z,R))nz=v.z;else if(!blk(v.x,0,nz,R))nx=v.x;else{nx=v.x;nz=v.z}const imp=Math.hypot(v.v,v.vl);if(imp>4){v.hp-=imp*.5;SFX.hit('metal');SFX.spark();C.shake=Math.min(1,imp/20);if(v.hp<=0){C.note('O carro está destruído — pegue outro!',4000);v.hp=15}}v.v*=-.25;v.vl*=.3}
 v.step=Math.hypot(nx-v.x,nz-v.z);v.x=nx;v.z=nz;P.x=nx;P.z=nz;P.y=0;P.vy=0;vx=vz=0;
 const spd=Math.hypot(v.v,v.vl);
 if(spd>7)for(const c of NC){for(const n of c.np)if(n.alive!==false&&Math.hypot(n.x-v.x,n.z-v.z)<2.2){n.state='down';n.alive=false;n.hits=99;SFX.hit('flesh');C.addWanted&&C.addWanted(1)}for(const e of c.en)if(e.hp>0&&Math.hypot(e.x-v.x,e.z-v.z)<e.w/2+1.9){e.hp-=spd*3;e.ag=1;SFX.hit('metal');v.v*=.7;SFX.spark()}}
 /* suspensão: caixa balança em aceleração, freada e curva */
 v.pit+=(-a*.0045-v.pit)*Math.min(1,dt*6);v.rol+=(Math.max(-.13,Math.min(.13,v.yr*v.v*.006+v.vl*.01))-v.rol)*Math.min(1,dt*6);
 const m=v.m,bob=hov?.5+Math.sin(t*3)*.07:Math.sin(t*14)*.012*Math.min(1,sp/10);
 m.rotation.order='YXZ';m.position.set(v.x,bob,v.z);m.rotation.y=v.h;m.rotation.x=v.pit*(hov?1.4:1);m.rotation.z=v.rol*(hov?1.5:1);
 C.wheelAnim(m,hov?0:v.v*dt,v.stw);
 SFX.engineSet(v.v,maxV);
 /* câmera segue com atraso, mostra o deslize */
 let dh=v.h-v.ch;dh=Math.atan2(Math.sin(dh),Math.cos(dh));v.ch+=dh*Math.min(1,dt*5);
 /* V alterna 1ª/3ª pessoa */
 if(K.KeyV&&!v.kv){C.fpv=!C.fpv;v.lo=0;C.note&&C.note(C.fpv?'Câmera: 1ª pessoa (V)':'Câmera: 3ª pessoa (V)',1400)}v.kv=!!K.KeyV;
 const D=m.userData.drv,fp=!!(C.fpv&&D);
 if(D){const dl=D.g.children[0];if(dl&&dl.children[0]){dl.children[0].visible=!fp;dl.children[1].visible=!fp}if(D.ck)D.ck.g.visible=fp}
 if(fp){
  if(!D.ck){D.ck=mkCockpit(D,hov?'hover':'old')}D.ck.g.visible=true;
  /* olhar em volta com o mouse/toque; volta suavemente ao centro */
  v.lo=Math.max(-2.2,Math.min(2.2,(v.lo||0)+(v.ys==null?0:yaw-v.ys)));pitch=Math.max(-.7,Math.min(.6,pitch));
  v.lo-=v.lo*Math.min(1,dt*1.1);pitch-=pitch*Math.min(1,dt*1.1);
  v.ld=(v.ld||0)+(-v.yr*.12-(v.ld||0))*Math.min(1,dt*6);
  const k=D.ck,kmh=Math.round(sp*3.6),key=kmh+'|'+Math.round(v.hp);if(k.key!=key){k.key=key;drawGauge(k,kmh,v.hp,k.mx)}
  m.updateMatrixWorld(true);const e=EYE[hov?'hover':'old'];Va.set(e[0],e[1],e[2]);m.localToWorld(Va);
  cam.rotation.set(pitch-m.rotation.x*.5,v.h+Math.PI+v.lo+v.ld,-m.rotation.z*.5,'YXZ');cam.position.copy(Va);
  yaw=v.h+Math.PI+v.lo;v.ys=yaw;
  cam.fov+=(CFG.fov+8+sp*.25-cam.fov)*.08;cam.updateProjectionMatrix();
 }else{
  v.lo=0;v.ys=null;yaw=v.h+Math.PI;const fx=Math.sin(v.ch),fz=Math.cos(v.ch),cd=8.5+sp*.08;
  cam.position.set(v.x-fx*cd,3.6+sp*.04,v.z-fz*cd);cam.lookAt(v.x+fx*4,1.4,v.z+fz*4);cam.fov+=(CFG.fov+sp*.35-cam.fov)*.08;cam.updateProjectionMatrix();
 }
 if(C.shake>0){cam.position.x+=(Math.random()-.5)*C.shake*.5;cam.position.y+=(Math.random()-.5)*C.shake*.5;C.shake-=dt*3}
 CHR.g.visible=false;fire=0;wp.style.visibility='hidden';C.drvSpd=sp*3.6};
})();
