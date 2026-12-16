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

/* ---------- 1ª PESSOA (tecla V): cockpit detalhado (~15 mil tri) + 2 mãos com dedos (~5 mil cada). Só é criado/visível em 1ª pessoa ---------- */
const EYE={old:[.36,1.27,.04],hover:[0,1.15,.1]};
/* coordenadas relativas ao olho: +x = esquerda da tela, +z = frente */
const ZN=new T.Vector3(0,0,1),YU=new T.Vector3(0,1,0);
const V=(x,y,z)=>new T.Vector3(x,y,z);
function geoOf(g){const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));o.setIndex(g.i);o.computeVertexNormals();return o}
/* tubo orgânico ao longo de uma curva, raio variável (ry = achatamento), pontas arredondadas */
function tube(g,pts,rad,nu,nv,flat=1,side){const c=new T.CatmullRomCurve3(pts);g.surf((u,v)=>{const p=c.getPoint(v),t=c.getTangent(v),a=(side?side.clone():V(0,1,0)).addScaledVector(t,-(side||YU).dot(t)).normalize(),b=V(0,0,0).crossVectors(t,a),r=rad(v)*Math.min(1,Math.sqrt(Math.max(0,Math.min(v,1-v)*9))+.04),an=u*TAU;
 p.addScaledVector(a,cos(an)*r).addScaledVector(b,sin(an)*r*flat);return[p.x,p.y,p.z]},nu,nv,true)}
/* caixa arredondada (superelipsoide) */
function soft(g,x,y,z,w,h,d,nu=20,nv=10){g.surf((u,v)=>{const a=u*TAU,b=(v-.5)*PI,cb=spw(cos(b),.3);return[x+w/2*cb*spw(cos(a),.3),y+h/2*spw(sin(b),.3),z+d/2*cb*spw(sin(a),.3)]},nu,nv,true)}
const WR=.17,WT=.018;
class GL extends G{surf(f,nu,nv,w){super.surf(f,Math.max(6,Math.round(nu*LQ)),Math.max(2,Math.round(nv*LQ)),w)}}
const LQ=.825;
function mkHand(s){const sk=new G,nl=new G,A=s>0?.48:PI-.48;
 const n=V(cos(A),sin(A),0),tg=V(-sin(A),cos(A),0).multiplyScalar(s),Z=V(0,0,1),P0=n.clone().multiplyScalar(WR);
 /* ponto em volta do aro: k = posição ao longo do aro, f = ângulo na seção, r = distância */
 const at=(k,f,r)=>P0.clone().addScaledVector(tg,k).addScaledVector(n,cos(f)*r).addScaledVector(Z,sin(f)*r);
 for(let i=0;i<4;i++){const k=.031-i*.0205,rr=[.0108,.0112,.0106,.0092][i],R=WT+rr*.85,end=[3.5,3.75,3.65,3.3][i];
  const pts=[];for(let j=0;j<=5;j++)pts.push(at(k,-.25+(end+.25)*j/5,R+(j==0?.004:0)));
  tube(sk,pts,v=>rr*(1.08-.3*v+.13*Math.exp(-((v-.36)**2)/.004)+.1*Math.exp(-((v-.68)**2)/.003)),16,24,.95,tg);
  const q=at(k,end-.3,R+rr*.68);nl.ell(q.x,q.y,q.z,rr*.45,rr*.8,'y',8,6)}
 const wrist=at(-.052,-.95,.074);
 tube(sk,[wrist,at(-.028,-.85,.047),at(-.002,-.55,.036),at(.004,-.18,.033)],v=>.026+.017*Math.sin(v*PI*.75),24,22,.5,tg);
 const th=[at(-.018,-1.15,.047),at(.018,-1.75,.038),at(.044,-2.25,.031),at(.064,-2.75,.029)];
 tube(sk,th,v=>.0165-.0075*v+.0018*Math.exp(-((v-.55)**2)/.006),16,20,1,n);
 {const q=at(.057,-2.45,.04);nl.ell(q.x,q.y,q.z,.0045,.008,'y',8,6)}
 return{sk,nl,wrist}}
function mkCockpit(D,kind){const hov=kind=='hover',o=new T.Group(),e=EYE[kind],cx=hov?0:-.36,W=hov?1.16:1.5;o.position.set(e[0],e[1],e[2]);
 const P={pl:new GL,le:new GL,mt:new GL,st:new GL,glow:new GL,red:new GL,mir:new GL};
 /* painel: perfil curvo extrudado em toda a largura */
 const prof_=[[.95,-.215],[.8,-.188],[.68,-.19],[.625,-.205],[.615,-.24],[.63,-.3],[.6,-.34],[.61,-.45],[.7,-.56],[.95,-.56],[.95,-.215]].map(a=>V(0,a[1],a[0]));
 const sec=new T.CatmullRomCurve3(prof_);
 P.pl.surf((u,v)=>{const x=(u-.5)*W,p=sec.getPoint(v),ed=Math.pow(ab(u-.5)*2,6);return[cx+x,p.y-.02*ed,p.z-.05*ed]},56,44);
 /* faixa acolchoada, costura e friso cromado */
 tube(P.le,[V(cx-W/2,-.232,.575),V(cx-W/4,-.214,.612),V(cx,-.212,.615),V(cx+W/4,-.214,.612),V(cx+W/2,-.232,.575)],()=>.017,14,48);
 for(let i=0;i<60;i++){const u=(i+.5)/60,x=(u-.5)*W*.96;P.st.box(cx+x,-.195,.615-.04*Math.pow(ab(u-.5)*2,6),W*.009,.0022,.003)}
 tube(P.mt,[V(cx-W/2,-.285,.57),V(cx,-.272,.608),V(cx+W/2,-.285,.57)],()=>.005,8,48);
 /* capô do quadro de instrumentos */
 P.le.surf((u,v)=>{const a=-.15+(PI+.3)*u,z=.555+.11*v,k=1+.06*(1-v);return[.168*cos(a)*k,-.165+.092*sin(a)*k,z]},40,8);
 P.pl.torus(.168,.007,0,-.165,.556,'z',48,8,0,PI);P.pl.surf((u,v)=>{const a=PI*u;return[.17*cos(a)*v,-.165+.094*sin(a)*v,.622]},32,3);
 /* saídas de ar */
 for(const x of[cx+W*.42,cx+.09,cx-.09,cx-W*.42]){P.mt.torus(.043,.006,x,-.243,.6,'z',32,8);P.st.cyl(x,-.243,.625,.04,.02,'z',24);
  for(let k=-2;k<=2;k++)P.pl.box(x,-.243+k*.014,.604,.072-ab(k)*.012,.004,.02,.3);P.mt.box(x,-.243,.592,.007,.022,.008)}
 /* central: rádio, botões, ar-condicionado */
 soft(P.st,cx,-.355,.59,.29,.13,.07,32,14);
 for(let k=0;k<6;k++){soft(P.mt,cx+.085-k*.034,-.39,.552,.024,.012,.012,12,6);P.glow.box(cx+.085-k*.034,-.382,.548,.01,.002,.002)}
 for(const x of[-.115,.115]){P.mt.cyl(cx+x,-.33,.545,.019,.028,'z',24);P.pl.torus(.019,.004,cx+x,-.33,.533,'z',24,6);P.glow.box(cx+x,-.317,.53,.003,.01,.002)}
 /* console, câmbio e coifa */
 soft(P.pl,cx,-.55,.42,.22,.09,.42,32,12);
 P.le.lathe([[.062,0],[.05,.02],[.034,.028],[.037,.038],[.024,.05],[.026,.06],[.012,.075]],cx,-.51,.45,'y',28);
 tube(P.mt,[V(cx,-.45,.45),V(cx,-.39,.43),V(cx+.01,-.34,.41)],()=>.009,12,14);P.le.ell(cx+.01,-.325,.405,.032,.035,'y',28,16);
 for(const x of[-.055,.055])P.mt.torus(.03,.005,cx+x,-.502,.3,'y',28,8);
 /* porta-luvas */
 soft(P.pl,cx-W*.3,-.37,.605,.3,.11,.03,28,10);P.mt.box(cx-W*.3,-.33,.588,.06,.01,.008);
 /* limpadores, desembaçador, parafusos */
 for(let k=0;k<22;k++)P.st.box(cx-W*.4+k*W*.038,-.19,.82,.008,.004,.07,0,.25,0);
 for(const x of[cx-.3,cx+.28])P.st.beam(x,-.17,.9,-.15,.82,.012,.006);
 /* colunas, teto e retrovisor */
 for(const s of[-1,1]){tube(P.pl,[V(cx+s*W*.52,-.3,.8),V(cx+s*W*.5,-.05,.62),V(cx+s*W*.45,.3,.3)],()=>.035,14,24);
  /* portas com apoio de braço e maçaneta */
  soft(P.pl,cx+s*(W/2+.02),-.4,.3,.07,.3,.75,28,12);soft(P.le,cx+s*(W/2-.03),-.37,.25,.07,.045,.42,20,8);tube(P.mt,[V(cx+s*(W/2-.02),-.3,.45),V(cx+s*(W/2-.04),-.3,.4),V(cx+s*(W/2-.02),-.3,.34)],()=>.008,10,12);
  P.st.torus(.045,.007,cx+s*(W/2-.02),-.44,.56,'x',24,8)}
 soft(P.pl,cx,.36,.3,W*.95,.05,.12,40,10);
 tube(P.pl,[V(cx,.34,.36),V(cx,.245,.55)],()=>.007,8,8);soft(P.pl,cx,.235,.55,.22,.068,.035,32,12);soft(P.mir,cx,.235,.53,.196,.048,.006,24,8);
 /* coluna de direção e alavancas */
 tube(P.pl,[V(0,-.31,.47),V(0,-.35,.63)],()=>.032,20,8);
 for(const s of[-1,1]){tube(P.pl,[V(s*.02,-.31,.51),V(s*.1,-.285,.5),V(s*.145,-.27,.49)],()=>.008,10,12);P.mt.cyl(s*.145,-.27,.49,.01,.022,'x',16)}
 /* volante (gira) */
 const tilt=new T.Group(),sw=new T.Group();tilt.position.set(0,-.305,.45);tilt.rotation.x=.3;tilt.add(sw);o.add(tilt);
 const Q={le:new GL,pl:new GL,mt:new GL,st:new GL};
 Q.le.torus(WR,WT,0,0,0,'z',120,18);
 for(let k=0;k<90;k++){const a=k/90*TAU;Q.st.box((WR-WT*.93)*cos(a),(WR-WT*.93)*sin(a),-.007,.0025,.006,.002,0,0,a+PI/2)}
 for(const a of[0,PI,-PI/2]){tube(Q.pl,[V(.035*cos(a),.035*sin(a),.012),V(.09*cos(a),.09*sin(a),.008),V((WR-.008)*cos(a),(WR-.008)*sin(a),0)],v=>.022-.008*v,20,18,.45,ZN);
  tube(Q.mt,[V(.05*cos(a),.05*sin(a),-.008),V(.14*cos(a),.14*sin(a),-.01)],()=>.0035,8,8)}
 soft(Q.pl,0,0,.006,.115,.085,.045,40,16);Q.mt.torus(.02,.0035,0,0,-.02,'z',32,8);Q.mt.box(0,0,-.02,.028,.005,.004);
 for(const s of[-1,1])for(let k=0;k<3;k++)Q.mt.cyl(s*(.07+k*.018),-.012,-.008,.006,.008,'z',12);
 const ck=(k,c,m,r,em)=>M('ck_'+k,()=>st(c,m,r,{emissive:em||0}));
 const mat={pl:ck('pl',0x25272d,.1,.75,0x060607),le:ck('le',0x2b201b,.05,.6,0x080504),mt:ck('mt',0xc3c8d0,.7,.28,0x151618),st:ck('st',0x101115,.1,.9),mir:ck('mir',0x8fa6b8,.9,.08,0x101820),
  glow:M('ck_gl'+kind,()=>bs(hov?0x35e8ff:0xffa53a)),skin:ck('sk',0xc98e6b,0,.65,0x1a0d08),nail:ck('nl',0xdba390,0,.35,0x1c100c),sl:ck('sl',0x2f3947,0,.95,0x05070a)};
 let tris=0;const add=(par,g,m)=>{if(g.p.length){par.add(new T.Mesh(geoOf(g),mat[m]))}return g.tris};
 for(const k in P)if(P[k].p.length)tris+=add(o,P[k],k);
 for(const k in Q)tris+=add(sw,Q[k],k);
 /* mãos presas ao aro + antebraços que seguem o pulso */
 const hands=[],UP=V(0,0,0);let ht=[];
 for(const s of[1,-1]){const h=mkHand(s);ht.push(add(sw,h.sk,'skin')+add(sw,h.nl,'nail'));
  const sg_=new G;tube(sg_,[V(0,0,0),V(0,.3,0),V(0,.7,0),V(0,1,0)],v=>.029+.022*v,20,12,.85,V(1,0,0));const arm=new T.Mesh(geoOf(sg_),mat.sl);o.add(arm);
  const cuff=new G;cuff.torus(.029,.007,0,0,0,'y',24,8);const cm=new T.Mesh(geoOf(cuff),mat.sl);o.add(cm);
  hands.push({w:h.wrist,arm,cm,el:V(s*.3,-.56,.08)})}
 /* telas */
 const screen=(w,h,pw,ph,pos)=>{const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;const t=new T.CanvasTexture(cv);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;
  const pl=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));pl.position.set(pos[0],pos[1],pos[2]);pl.quaternion.setFromUnitVectors(ZN,V(0,.25,-1).normalize());o.add(pl);return{x:cv.getContext('2d'),t,key:''}};
 const a=screen(.28,.1225,512,224,[0,-.14,.6]),b=screen(.15,.055,256,96,[cx,-.33,.548]);
 D.g.add(o);
 const turn=d=>{const an=Math.max(-1.5,Math.min(1.5,d*.75));sw.rotation.z=an;tilt.updateMatrix();
  for(const h of hands){UP.copy(h.w).applyAxisAngle(ZN,an).applyMatrix4(tilt.matrix);const v=UP.clone(),dir=h.el.clone().sub(v),L=dir.length();dir.normalize();
   h.arm.position.copy(v);h.arm.quaternion.setFromUnitVectors(YU,dir);h.arm.scale.set(1,L,1);h.cm.position.copy(v).addScaledVector(dir,.014);h.cm.quaternion.copy(h.arm.quaternion)}};
 turn(D.del);
 return{g:o,a,b,turn,tris,handTris:ht,mx:hov?160:120}}
function drawCluster(k,kmh,hp){const s=k.a,x=s.x,f=Math.min(1,kmh/k.mx),a0=PI*.75,sw=PI*1.5;
 x.fillStyle='#05070a';x.fillRect(0,0,512,224);
 const dial=(cx,fr,max,step,label,val)=>{const g=x.createRadialGradient(cx,112,20,cx,112,104);g.addColorStop(0,'#1a2029');g.addColorStop(1,'#07090d');x.fillStyle=g;x.beginPath();x.arc(cx,112,104,0,TAU);x.fill();
  x.lineWidth=5;x.strokeStyle='#8d98a6';x.beginPath();x.arc(cx,112,102,0,TAU);x.stroke();x.textAlign='center';x.textBaseline='middle';x.font='bold 15px sans-serif';
  for(let i=0;i<=40;i++){const a=a0+sw*i/40,big=i%5==0;x.strokeStyle=i>33?'#ff4a35':'#dfe6ee';x.lineWidth=big?3:1;x.beginPath();x.moveTo(cx+cos(a)*94,112+sin(a)*94);x.lineTo(cx+cos(a)*(big?80:87),112+sin(a)*(big?80:87));x.stroke()}
  x.fillStyle='#dfe6ee';for(let i=0;i<=8;i+=step){const a=a0+sw*i/8;x.fillText(Math.round(max*i/8),cx+cos(a)*65,112+sin(a)*65)}
  const a=a0+sw*fr;x.strokeStyle='#ff6a2a';x.lineWidth=5;x.beginPath();x.moveTo(cx-cos(a)*14,112-sin(a)*14);x.lineTo(cx+cos(a)*84,112+sin(a)*84);x.stroke();x.fillStyle='#c9d0d8';x.beginPath();x.arc(cx,112,10,0,TAU);x.fill();
  x.fillStyle='#fff';x.font='bold 30px monospace';x.fillText(val,cx,163);x.font='bold 13px sans-serif';x.fillStyle='#7fe8ff';x.fillText(label,cx,188)};
 /* marchas simuladas para o conta-giros */
 const gear=kmh<1?0:Math.min(5,1+Math.floor(f*4.99)),rpm=kmh<1?.11:.25+.6*((f*4.99)%1);
 dial(112,f,k.mx,1,'km/h',kmh);dial(400,rpm,8,1,'x1000 rpm',gear||'N');
 const h=Math.max(0,Math.min(1,hp/100));x.fillStyle='#dfe6ee';x.font='bold 13px sans-serif';x.fillText('MOTOR',256,70);
 for(let i=0;i<10;i++){x.fillStyle=i<Math.ceil(h*10)?(h>.5?'#5dff9a':h>.25?'#ffb22e':'#ff3a2f'):'#222a33';x.fillRect(232,184-i*11,48,8)}
 s.t.needsUpdate=true}
function drawRadio(k){const d=new Date(),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),s=k.b,x=s.x;if(s.key==h)return;s.key=h;
 x.fillStyle='#061016';x.fillRect(0,0,256,96);x.fillStyle='#7fe8ff';x.textAlign='center';x.textBaseline='middle';x.font='bold 44px monospace';x.fillText(h,128,40);x.font='bold 16px monospace';x.fillText('FM 98.7 · ATERRO',128,78);s.t.needsUpdate=true}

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
 if(D){const dl=D.g.children[0];dl.visible=!fp;D.sw.visible=!fp;if(D.ck)D.ck.g.visible=fp}
 if(fp){
  if(!D.ck){D.ck=mkCockpit(D,hov?'hover':'old')}D.ck.g.visible=true;
  /* olhar em volta com o mouse/toque; volta suavemente ao centro */
  v.lo=Math.max(-2.2,Math.min(2.2,(v.lo||0)+(v.ys==null?0:yaw-v.ys)));pitch=Math.max(-.7,Math.min(.6,pitch));
  v.lo-=v.lo*Math.min(1,dt*1.1);pitch-=pitch*Math.min(1,dt*1.1);
  v.ld=(v.ld||0)+(-v.yr*.12-(v.ld||0))*Math.min(1,dt*6);
  const k=D.ck,kmh=Math.round(sp*3.6),key=kmh+'|'+Math.round(v.hp);if(k.a.key!=key){k.a.key=key;drawCluster(k,kmh,v.hp)}drawRadio(k);k.turn(D.del);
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
