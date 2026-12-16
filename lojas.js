/* MEGASTRUCTURE · lojas.js — vitrines e hotéis com parallax (interior mapping). Desligar: LOJAS.on=false */
(()=>{
const L=window.LOJAS,C=CITY;if(!L||!window.THREE)return;L.on=true;
const VS=`#include <fog_pars_vertex>
varying vec2 vUv;varying vec3 vR;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vec3 d=w.xyz-cameraPosition;
vec3 t=normalize(modelMatrix[0].xyz),n=normalize(modelMatrix[2].xyz);vR=vec3(dot(d,t),d.y,dot(d,n));
vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
/* raio entrando numa caixa de tamanho S e profundidade D */
const HEAD=`#include <fog_pars_fragment>
uniform sampler2D map;uniform vec3 wall;uniform float uT,seed;varying vec2 vUv;varying vec3 vR;
float h(float n){return fract(sin(n)*43758.5453);}
float box(vec2 p,vec3 r,vec2 S,float D,out vec3 q){float a=D/max(-r.z,.001),b=((r.x>0.?S.x:-S.x)*.5-p.x)/(abs(r.x)<.0001?.0001:r.x),c=((r.y>0.?S.y:-S.y)*.5-p.y)/(abs(r.y)<.0001?.0001:r.y);
float t=min(a,min(b,c));q=vec3(p,0.)+r*t;return t==a?0.:(t==b?1.:(r.y>0.?3.:2.));}
`;
const SHOP=HEAD+`uniform vec2 size;
vec4 lay(float n,vec2 u){return texture2D(map,vec2(u.x,(2.-n+u.y)/3.));}
void main(){vec2 p=(vUv-.5)*size;vec3 r=normalize(vR),q;float D=2.6,f=box(p,r,size,D,q),z=-q.z/D;vec3 c;
if(f==0.)c=lay(0.,q.xy/size+.5).rgb;
else if(f==1.)c=wall*(.85-.3*z)*(.9+.1*step(.5,fract(q.y*1.3)));
else if(f==2.)c=vec3(.5,.45,.4)*(.75+.25*mod(floor(q.x*1.6)+floor(q.z*1.6),2.));
else c=mix(wall*.6,vec3(1.,.97,.85),step(abs(fract(q.x*.6)-.5),.15)*step(abs(z-.5),.25));
float tm=D*.5/max(-r.z,.001);vec2 m=(p+r.xy*tm)/size+.5;
if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 k=lay(1.,m);c=mix(c,k.rgb,k.a);}
float fl=1.-.25*step(.93,h(seed))*step(.6,h(floor(uT*9.)+seed));c*=1.08*fl;
vec4 g=lay(2.,vUv);c=mix(c,g.rgb,g.a);gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`;
const HOTEL=HEAD+`uniform vec2 grid,size;
void main(){vec2 g=vUv*grid,id=floor(g),cell=size/grid,u=fract(g);float k=h(dot(id,vec2(12.9,78.2))+seed);
vec2 a=(u-.5)/vec2(.68,.66)+.5;vec3 c;
if(a.x<0.||a.x>1.||a.y<0.||a.y>1.){c=wall*(.3+.05*h(id.y+seed));if(a.x>-.06&&a.x<1.06&&a.y>-.12&&a.y<0.)c=wall*.6;}
else{vec2 S=cell*vec2(.68,.66),p=(a-.5)*S;vec3 r=normalize(vR),q;float D=2.4,f=box(p,r,S,D,q),z=-q.z/D,n=floor(h(k*91.)*8.);
vec2 o=vec2(mod(n,4.),floor(n/4.));
if(f==0.)c=texture2D(map,vec2((o.x+q.x/S.x+.5)/4.,(3.-o.y+q.y/S.y+.5)/4.)).rgb;
else c=(f==2.?vec3(.38,.27,.2):f==3.?vec3(.75,.7,.62):vec3(.65,.55,.47))*(1.-.35*z);
float tm=D*.5/max(-r.z,.001);vec2 m=(p+r.xy*tm)/S+.5;
if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 s=texture2D(map,vec2((o.x+m.x)/4.,(1.-o.y+m.y)/4.));c=mix(c,s.rgb,s.a);}
float on=step(.42,k);c*=mix(vec3(.09,.12,.19),vec3(1.12,1.,.82),on);
float cw=h(k*7.)*.34;if(a.x<cw||a.x>1.-cw*.6)c=mix(vec3(.45,.16,.18),vec3(.2,.3,.42),step(.5,h(k*3.)))*(.35+on*.6)*(.8+.2*sin(a.x*70.));
if(abs(a.x-.5)<.012||a.x<.02||a.x>.98||a.y>.97||a.y<.03)c=vec3(.07);}
gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`;
const mat=(fs,u)=>{const m=new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog),u),vertexShader:VS,fragmentShader:fs,fog:true});m.uniforms.uT=UT;return m};
const UT={value:0};const tick=t=>{UT.value=t/1000;requestAnimationFrame(tick)};requestAnimationFrame(tick);
const SM={},HM={},GM={};let rooms,dark,halo;
const shopMat=id=>SM[id]||(SM[id]=(()=>{const s=L.shop(id,C.mob()?.5:1);const m=mat(SHOP,{map:{value:s.t},wall:{value:s.wall},size:{value:new T.Vector2(7,4)},seed:{value:id}});m.userData.sign=s.sign;return m})());
const spill=col=>{const k=col.getHex();if(GM[k])return GM[k];if(!halo){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64);halo=new T.CanvasTexture(c)}
 return GM[k]=new T.MeshBasicMaterial({map:halo,color:col.clone().lerp(new T.Color(0xffe2b0),.65),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.32})};
function add(c,geo,m,x,y,z,ry){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.y=ry;o.userData.own=1;c.g.add(o);return o}
/* faces: nx,nz = normal para fora */
const F=[[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]];
function decorate(c){
 const P=c.P,r=C.RN(c.cx,c.cz,913);if(!dark)dark=new T.MeshBasicMaterial({color:0x17181c});
 for(const l of P.lots){
  if(l.ent||(l.k&&l.k!='bld')||l.ruin||l.w<6||l.d<6||l.h<5)continue;
  const hotel=l.h>=14&&!l.balc&&!l.slum&&r()<.14;/* térreo de todo prédio comum ganha loja */
  /* faces viradas para a rua, mais perto da borda primeiro */
  const fs=F.map(f=>({f,d:22-(f[0]*(l.x-22)+f[1]*(l.z-22))-(f[0]?l.w:l.d)/2})).sort((a,b)=>a.d-b.d);
  const n=4;
  for(let i=0;i<n;i++){const[nx,nz,ry]=fs[i].f,face=nx?l.d:l.w,half=(nx?l.w:l.d)/2,off=.6;
   const at=o=>[c.ox+l.x+nx*(half+o),c.oz+l.z+nz*(half+o)];
   const panel=(m,w,h,y)=>{const[bx,bz]=at(off/2-.02);add(c,new T.BoxGeometry(w+.16,h+.16,off-.04),dark,bx,y,bz,ry);const[px,pz]=at(off+.01);add(c,new T.PlaneGeometry(w,h),m,px,y,pz,ry);
     const hw=nx?off/2:w/2,hd=nx?w/2:off/2;c.bx.push({x0:bx-hw,x1:bx+hw,y0:y-h/2,y1:y+h/2,z0:bz-hd,z1:bz+hd})};
   const wide=face-.6,num=Math.max(1,Math.floor(wide/6)),sw=wide/num;
   for(let k=0;k<num;k++){const u=(k-(num-1)/2)*sw,id=r()*L.N|0,m=shopMat(id),tx=nz?u:0,tz=nx?u:0;
    const[bx,bz]=at(off/2-.02);add(c,new T.BoxGeometry(sw-.14,4.16,off-.04),dark,bx+tx,2.2,bz+tz,ry);
    const[px,pz]=at(off+.01);add(c,new T.PlaneGeometry(sw-.3,4),m,px+tx,2.2,pz+tz,ry);
    const hw=nx?off/2:sw/2,hd=nx?sw/2:off/2;c.bx.push({x0:bx+tx-hw,x1:bx+tx+hw,y0:.2,y1:4.2,z0:bz+tz-hd,z1:bz+tz+hd});
    if(i<2){const[gx,gz]=at(off+1.7);const g=add(c,new T.PlaneGeometry(sw*1.15,3.8),spill(m.userData.sign),gx+tx,.24,gz+tz,ry);g.rotation.x=-Math.PI/2}}
   if(hotel&&i<2){const top=(l.tier&&l.h>22?l.h*.55:l.h)-.6,hh=Math.min(top-5.4,30),w=Math.min(face-.6,18);if(hh<3)continue;
    const cols=Math.max(2,Math.round(w/3)),rows=Math.max(1,Math.floor(hh/3.2));if(!rooms)rooms=L.rooms();
    const m=mat(HOTEL,{map:{value:rooms},wall:{value:new T.Color(l.col||0x8a7a70)},grid:{value:new T.Vector2(cols,rows)},size:{value:new T.Vector2(w,rows*3.2)},seed:{value:r()*100}});
    const key=[cols,rows,w.toFixed(1),l.col,(r()*4|0)].join();panel(HM[key]||(HM[key]=m),w,rows*3.2,5.4+rows*1.6);
    if(i==0){const[sx,sz]=at(off+.15);if(C.addSign)C.addSign(c,'HOTEL',0xff3ea5,sx-c.ox,4.8,sz-c.oz,4.6,ry)}}
  }}}
const og=C.gen;C.gen=function(){const c=og.apply(this,arguments);try{if(L.on&&c&&c.P&&c.P.lots&&c.g&&!c._lojas){c._lojas=1;decorate(c)}}catch(e){console.error('LOJAS',e)}return c};
})();
