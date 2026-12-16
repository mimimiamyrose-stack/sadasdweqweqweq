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
const UT={value:0};setInterval(()=>{UT.value=performance.now()/1000},150);
const SM={},FM={},HM={},HF={},GE={};let rooms,far;
const mip=t=>{t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=C.mob()?2:4;t.needsUpdate=true;return t};
const geo=(w,h)=>GE[w+','+h]||(GE[w+','+h]=new T.PlaneGeometry(w,h));
/* perto: parallax */
const shopNear=id=>{if(!SM[id]){const s=L.shop(id,.5);mip(s.t);SM[id]=mat(SHOP,{map:{value:s.t},wall:{value:s.wall},size:{value:new T.Vector2(6,4)},seed:{value:id}});
  /* médio: as 3 camadas achatadas numa textura só */
  const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),im=s.t.image,h=im.height/3;for(let n=0;n<3;n++)x.drawImage(im,0,n*h,im.width,h,0,0,128,64);
  FM[id]=new T.MeshBasicMaterial({map:mip(new T.CanvasTexture(c))})}return SM[id]};
const hotelFar=()=>{if(!far){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#24201e';x.fillRect(0,0,64,64);for(let i=0;i<16;i++){x.fillStyle=(i*7)%5<3?'#e8b870':'#141a24';x.fillRect(i%4*16+3,(i/4|0)*16+3,10,10)}far=new T.MeshBasicMaterial({map:mip(new T.CanvasTexture(c))})}return far};
/* 3 níveis: perto (parallax), médio (textura plana), longe (nada) */
function lod(c,g,near,mid,x,y,z,ry,dn,dm){const o=new T.LOD();o.position.set(x,y,z);o.rotation.y=ry;o.addLevel(new T.Mesh(g,near),0);o.addLevel(new T.Mesh(g,mid),dn);o.addLevel(new T.Object3D(),dm);c.g.add(o)}
const F=[[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]];
function decorate(c){
 const P=c.P,r=C.RN(c.cx,c.cz,913),mob=C.mob(),dn=mob?16:26,dm=mob?55:90;
 for(const l of P.lots){
  if(l.ent||(l.k&&l.k!='bld')||l.ruin||l.w<6||l.d<6||l.h<5||(l.sf!=null?!l.sf&&!l.par:r()>.75))continue;
  const hotel=l.par!=null?!!l.par:(l.h>=14&&!l.balc&&!l.slum&&r()<.1);
  /* só as 2 faces mais perto da rua */
  const fs=F.map(f=>({f,d:22-(f[0]*(l.x-22)+f[1]*(l.z-22))-(f[0]?l.w:l.d)/2})).sort((a,b)=>a.d-b.d);
  for(let i=0;i<2;i++){const[nx,nz,ry]=fs[i].f,face=nx?l.d:l.w,half=(nx?l.w:l.d)/2,off=l.fins&&!mob?.56:.06;
   const x=c.ox+l.x+nx*(half+off),z=c.oz+l.z+nz*(half+off);
   const num=Math.min(2,Math.max(1,Math.floor(face/6))),sw=Math.min(7,(face-.6)/num);
   for(let k=0;k<num;k++){const u=(k-(num-1)/2)*sw,id=r()*L.N|0,m=shopNear(id);
    lod(c,geo(Math.round(sw*5)/5,4),m,FM[id],x+(nz?u:0),2.2,z+(nx?u:0),ry,dn,dm)}
   if(hotel&&i==0){const top=(l.tier&&l.h>22?l.h*.55:l.h)-.6,w=Math.round(Math.min(face-.6,15)),rows=Math.floor(Math.min(top-5.4,19.2)/3.2);if(rows<1)continue;
    const cols=Math.max(2,Math.round(w/3)),key=[w,rows,l.col].join();if(!rooms)rooms=mip(L.rooms());
    const m=HM[key]||(HM[key]=mat(HOTEL,{map:{value:rooms},wall:{value:new T.Color(l.col||0x8a7a70)},grid:{value:new T.Vector2(cols,rows)},size:{value:new T.Vector2(w,rows*3.2)},seed:{value:r()*100}}));
    lod(c,geo(w,rows*3.2),m,hotelFar(),x+nx*.02,5.4+rows*1.6,z+nz*.02,ry,dn+8,dm+30)}
  }}}
const og=C.gen;C.gen=function(){const c=og.apply(this,arguments);try{if(L.on&&c&&c.P&&c.P.lots&&c.g&&!c._lojas){c._lojas=1;decorate(c)}}catch(e){console.error('LOJAS',e)}return c};
})();
