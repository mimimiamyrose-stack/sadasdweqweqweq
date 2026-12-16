/* MEGASTRUCTURE · fuga.js — depois do hotel: sair da cidade rumo à Megaestrutura, com seta-guia.
   Também corrige o passo "Desça e explore" do hotel, que nunca concluía e prendia a seta lá. */
(()=>{
const C=CITY,Q=C.Q;if(!Q||!window.THREE)return;
const OUT=((C.WR||10)+1)*44, TX=OUT+22, TZ=22;          // logo depois da borda leste da cidade
const F=()=>C.S&&C.S.flags;
const ativa=()=>{const f=F();return !!(f&&f.tutDone&&!f.fuga)};
const oT=Q.target;
Q.target=()=>ativa()?{q:{title:'Saia da cidade',act:1},s:{t:'x',k:'fuga'},a:{id:'fuga',i:0,p:{}},x:TX,z:TZ,text:'Siga a seta até a Megaestrutura',lm:null}:oT();
let A;
function seta(){
 const m=new T.MeshBasicMaterial({color:0xffd24a,fog:false,depthTest:false,transparent:true,opacity:.85});
 const g=new T.Group(),c=new T.Mesh(new T.ConeGeometry(.35,.8,4),m),h=new T.Mesh(new T.BoxGeometry(.18,.18,.7),m);
 c.rotation.x=Math.PI/2;c.position.z=.55;g.add(c,h);g.traverse(o=>o.renderOrder=999);sc.add(g);return g}
const oTick=C.tick;
C.tick=(t,dt)=>{oTick(t,dt);try{
 if(!C.ready||typeof started=='undefined'||!started||!C.S)return;
 /* conclui o passo travado da missão do hotel (vale também para saves antigos) */
 const a=Q.rec(1);if(a&&F().tutDone){const s=Q.get(1).steps[a.i];if(s&&s.k=='out')Q.next(a)}
 if(!ativa()||C.cin||C.dlg){if(A)A.visible=false;return}
 if(C.isWild&&C.isWild(Math.floor(P.x/44),Math.floor(P.z/44))){F().fuga=1;if(A)A.visible=false;C.toast('Você saiu da cidade','A Megaestrutura');try{C.save()}catch(e){}return}
 if(!A)A=seta();
 const dx=TX-P.x,dz=TZ-P.z,d=Math.hypot(dx,dz)||1;
 A.visible=true;A.position.set(P.x+dx/d*7,P.y+3+Math.sin(t*.004)*.15,P.z+dz/d*7);A.rotation.y=Math.atan2(dx,dz);
}catch(e){console.error('FUGA',e)}};
})();
