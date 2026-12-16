/* MEGASTRUCTURE · bueiros.js — poucos bueiros com vapor, no asfalto junto ao meio-fio */
(()=>{
const C=CITY;if(!window.THREE)return;const N=5;let G,GM,SM;
const tex=(s,draw)=>{const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.minFilter=T.LinearMipmapLinearFilter;return t};
function init(){
 G=new T.PlaneGeometry(1.3,1.3);G.rotateX(-Math.PI/2);
 GM=new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-2,transparent:true,map:tex(64,x=>{const O=(c,r)=>{x.fillStyle=c;x.beginPath();x.arc(32,32,r,0,7);x.fill()};O('#4a4642',31);O('#1d1b1a',27);x.fillStyle='#050505';for(let i=0;i<5;i++)x.fillRect(12,14+i*8,40,4);x.fillStyle='#3a3633';x.fillRect(30,8,4,48)})});
 const puff=tex(64,x=>{for(let i=0;i<9;i++){const a=32+Math.cos(i*2.4)*11,b=32+Math.sin(i*2.4)*11,g=x.createRadialGradient(a,b,0,a,b,19);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}});
 SM=[...Array(N)].map(()=>new T.SpriteMaterial({map:puff,color:0x8d8a88,transparent:true,depthWrite:false,opacity:0}))}
const og=C.gen;C.gen=function(){const c=og.apply(this,arguments);try{
 if(c&&c.P&&c.g&&!c._bueiro){c._bueiro=1;const r=C.RN(c.cx,c.cz,1717);
  if(r()<.35){if(!G)init();
   /* asfalto vai de 0 a 4.5 em cada borda do bloco; 3.45 = perto do meio-fio */
   const side=r()*4|0,u=11+r()*22,e=side%2?44-3.45:3.45,x=c.ox+(side<2?e:u),z=c.oz+(side<2?u:e);
   const o=new T.LOD(),near=new T.Group();o.position.set(x,0,z);
   const tampa=new T.Mesh(G,GM);tampa.position.set(x,.04,z);c.g.add(tampa);
   const ph=r();
   SM.forEach((m,i)=>{const s=new T.Sprite(m);
    s.onBeforeRender=()=>{const k=(performance.now()/3800+i/N)%1;m.opacity=Math.sin(k*Math.PI)*.34};
    s.frustumCulled=false;near.add(s)});
   /* anima uma vez por quadro, antes de o three calcular as posições */
   near.updateMatrixWorld=function(f){if(this.parent&&this.visible){const t=performance.now()/3800;this.children.forEach((s,i)=>{const k=(t+i/N)%1;s.position.set(Math.sin(k*5+i+ph*6)*.25+k*.5,.2+k*2.8,Math.cos(k*4+i)*.2);s.scale.setScalar(.6+k*1.9);s.updateMatrix()})}T.Group.prototype.updateMatrixWorld.call(this,true)};
   o.addLevel(near,0);o.addLevel(new T.Object3D(),C.mob()?35:60);c.g.add(o)}}
}catch(e){console.error('BUEIROS',e)}return c};
})();
