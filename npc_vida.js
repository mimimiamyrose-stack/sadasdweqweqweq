/* MEGASTRUCTURE · npc_vida.js — rotinas dos pedestres (varredor, entregador, chapéu) e reação à chuva */
(()=>{
const C=window.CITY;if(!C||!C.npcTick)return;
const PI=Math.PI,mats={};
const mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,8),cone:new T.ConeGeometry(1,1,10,1,true)};
function part(p,geo,c,x,y,z,sx,sy,sz){const m=new T.Mesh(G[geo],mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m}
const LOUCO=['prophet','flatearth','conspiracist','drunk'],LIVRE=['poor','worker','viajante','refugee','scrapper','courier','mother'];
const chovendo=()=>window.CLIMA?CLIMA.state=='chuva':C.rain>.3;
const coberto=n=>(n.c.rects||[]).some(L=>{const r=L.rect,o=n.c;return n.x>o.ox+r[0]&&n.x<o.ox+r[2]&&n.z>o.oz+r[1]&&n.z<o.oz+r[3]});
function setup(n){const g=n.m,d=n.def,v={louco:LOUCO.includes(d.arch),job:'',bolsa:Math.random()<.35,t:0,a:Math.random()*PI*2};
 if(!d.named&&!d.sign&&!d.shop&&!d.still&&LIVRE.includes(d.arch)){const r=Math.random();v.job=r<.25?'varre':r<.45?'entrega':r<.7?'chapeu':''}
 if(v.job=='varre'){const b=v.vas=new T.Group();part(b,'cyl',0x8a6a3a,0,.62,0,.018,1.15,.018);part(b,'box',0xc9a44a,0,.06,0,.34,.12,.12);b.position.set(0,0,.45);b.rotation.x=-.3;g.add(b)}
 if(v.job=='entrega')v.cx=part(g,'box',0x9a7448,0,1.03,.36,.44,.3,.3);
 if(v.job=='chapeu'){const c=[0x3a2a1e,0x1d1d22,0xb89a5a][Math.random()*3|0];part(g,'cyl',c,0,1.77,0,.3,.025,.3);part(g,'cyl',c,0,1.85,0,.18,.15,.18)}
 return v}
function guarda(g){const u=new T.Group(),c=[0x23262c,0x9a2f2f,0x2f5a9a,0x3a7a4a,0xc9a43a][Math.random()*5|0];part(u,'cyl',0x555a60,0,-.35,0,.012,.8,.012);part(u,'cone',c,0,.13,0,.62,.24,.62);u.position.set(.2,2.12,.18);g.add(u);return u}
function anda(n,v,vel,dt){v.t-=dt;if(v.t<=0){v.t=2+Math.random()*4;const x=n.hx-n.x,z=n.hz-n.z;v.a=Math.hypot(x,z)>9?Math.atan2(x,z):Math.random()*PI*2}
 const hx=n.hx-n.x,hz=n.hz-n.z;if(Math.hypot(hx,hz)>12){v.a=Math.atan2(hx,hz);v.t=1.5}
 const x=n.x+Math.sin(v.a)*vel*dt,z=n.z+Math.cos(v.a)*vel*dt;if(blk(x,n.y,z,.35)){v.t=0;v.a+=PI*.7}else{n.x=x;n.z=z}n.fy=v.a}
const base=C.npcTick;
C.npcTick=(n,t,dt,c)=>{const g=n.m,U=g&&g.userData;if(!U||!U.L)return base(n,t,dt,c);
 const v=n.vida||(n.vida=setup(n));
 const calmo=n.alive!==false&&n.state!='beaten'&&n.state!='down'&&!(n.flee>0)&&!n.talking;
 const chuva=chovendo()&&!v.louco&&!coberto(n),corre=chuva&&v.bolsa&&!n.def.shop&&!n.def.still&&!n.def.named;
 const ocupado=calmo&&(corre||v.job=='varre'||v.job=='entrega');
 const fim=calmo&&!chuva&&!!(v.gc&&v.gc.visible);
 const w=n.walker;if(ocupado||fim)n.walker=0;base(n,t,dt,c);n.walker=w;
 if(!g.visible)return;
 const vivo=n.alive!==false&&n.state!='beaten'&&n.state!='down';
 if(chuva&&!v.bolsa&&vivo){if(!v.gc)v.gc=guarda(g);v.gc.visible=true;v.f=0;v.gc.position.set(.2,2.12,.18);v.gc.rotation.z=0;v.gc.children[1].scale.set(.62,.24,.62)}
 else if(v.gc&&v.gc.visible){if(!fim||!vivo)v.gc.visible=false;else{
   /* parou de chover: sacode, fecha e guarda */
   if(!(v.f>0))v.f=2+Math.random();v.f-=dt;const u=v.gc,sac=v.f>.9,k=sac?1:Math.max(.12,v.f/.9);
   u.position.set(.3,1.75,.35);u.rotation.z=sac?Math.sin(t*28)*.35:0;u.children[1].scale.set(.62*k,sac?.24:.45,.62*k);if(v.f<=0)u.visible=false}}
 if(corre&&vivo){if(!v.bo){v.bo=part(g,'box',0x6a3f2a,0,1.93,.02,.52,.16,.34)}v.bo.visible=true}else if(v.bo)v.bo.visible=false;
 const parado=calmo&&!chuva&&!!(v.gc&&v.gc.visible);
 if(v.vas)v.vas.visible=calmo&&!chuva&&!parado;if(v.cx)v.cx.visible=calmo&&!chuva&&!parado;
 if(!calmo){if(v.gc&&v.gc.visible)U.A[1].rotation.x=-1.3;return}
 const A=U.A,L=U.L;let s=0;
 if(parado){U.L[0].rotation.x=U.L[1].rotation.x=A[0].rotation.x=0;A[1].rotation.x=-1.1+(v.f>.9?Math.sin(t*28)*.3:0);return}
 if(corre){anda(n,v,3.8,dt);s=Math.sin(t*13+n.ph)*.85;A[0].rotation.x=A[1].rotation.x=-2.75}
 else if(v.job=='varre'&&!chuva){anda(n,v,.25,dt);const k=Math.sin(t*3.2+n.ph);s=k*.08;v.vas.rotation.z=k*.35;v.vas.position.x=k*.22;A[0].rotation.x=-.75+k*.2;A[1].rotation.x=-.75-k*.2}
 else if(v.job=='entrega'&&!chuva){anda(n,v,1.6,dt);s=Math.sin(t*8+n.ph)*.5;A[0].rotation.x=A[1].rotation.x=-1.15}
 else if(ocupado){anda(n,v,1.2,dt);s=Math.sin(t*7+n.ph)*.45;A[0].rotation.x=-s}
 if(ocupado){L[0].rotation.x=s;L[1].rotation.x=-s;g.position.x=n.x;g.position.z=n.z;g.rotation.y=n.fy}
 if(v.gc&&v.gc.visible)A[1].rotation.x=-1.3;
};
})();
