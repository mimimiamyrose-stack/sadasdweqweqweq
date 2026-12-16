/* MEGASTRUCTURE · neblina.js — neblina adaptativa (clima + altura + ondas) e LOD ajustado junto. Carregar depois do clima.js */
(()=>{
const C=window.CITY;if(!C)return;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
let dens=.0065,fps=60,perfK=1,relogio=0,last=performance.now(),k=1;
const N=window.NEBLINA={on:true,forca:1,get densidade(){return dens},get lod(){return k},get fps(){return Math.round(fps)}};
function alvo(t){const s=window.CLIMA?CLIMA.state:(C.rain>.3?'chuva':'limpo');
 let d=s=='chuva'?.0088+.0017*lim(C.rain||0,0,1):s=='nublado'?.011:.005;
 d*=1+.12*Math.sin(t*.07)+.06*Math.sin(t*.23);          /* bancos de neblina indo e vindo */
 d*=lim(1-(P.y-4)/90,.45,1);                             /* mais fina no alto */
 return d*N.forca}
function ajustaLOD(){sc.traverse(o=>{if(!o.isLOD)return;const u=o.userData,L=o.levels;
  if(!u.d0||u.d0.length!=L.length)u.d0=L.map(l=>l.distance);
  for(let i=1;i<L.length;i++)L[i].distance=u.d0[i]*k})}
/* prédios distantes (silhuetas): some só o que a neblina já quase esconde; usa layers p/ não brigar com o fx.js */
function longe(){const max=Math.max(180,lim(2.2/dens,180,500)*perfK);
 sc.traverse(o=>{const g=o.geometry;if(!o.isMesh||!o.userData.far||o.userData.keep||!g)return;
  if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center;
  if(Math.hypot(c.x+o.position.x-P.x,c.z+o.position.z-P.z)-g.boundingSphere.radius>max)o.layers.disable(0);else o.layers.enable(0)})}
function quadro(){requestAnimationFrame(quadro);
 const agora=performance.now(),dt=Math.min(.1,(agora-last)/1000)||.016;last=agora;
 try{const f=sc.fog;if(!N.on||!f||C.cin)return;
  fps+=(1/dt-fps)*.03;
  dens+=((C.inside?.0065:alvo(agora/1000))-dens)*Math.min(1,dt*.5);f.density=dens;
  relogio-=dt;if(relogio<=0){relogio=1;
   perfK=lim(perfK+(fps<40?-.07:fps>52?.03:0),.6,1);   /* abaixo de 40 reduz; só volta acima de 52 */
   k=lim(lim(.0085/dens,.8,1.2)*perfK,.6,1.2);ajustaLOD();longe()}
 }catch(e){N.on=false;console.error('NEBLINA',e)}}
requestAnimationFrame(quadro);
})();
