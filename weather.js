/* MEGASTRUCTURE · weather.js
   Céu aberto + nuvens + sol + clima. Depende de timecycle.js (hora do dia) e se integra ao fx.js.
   Sequência automática: SOL → CHUVA → VENTO → TEMPESTADE → LIMPO → (repete)
   Console: WX.set('storm') · WX.auto=false · WX.ceiling=true (volta o teto antigo) · WX.stats()
   Custo: 1 draw do domo (só nos pixels de céu) + 1 draw das nuvens (instanciado) + raios de sol em 1/16 da
   resolução (12 amostras) + faixas de rua molhada só quando está molhado. Tudo reduz sozinho com o governador de FPS. */
(function(){
const T=THREE,TC=window.TIMECYCLE,C=CITY,FX=window.MEGAFX||(window.MEGAFX={err:[]});
if(!TC)return;
const MOB=!!touch;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const luma=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const err=(w,e)=>{console.error('WX '+w,e);try{FX.err.push('clima '+w+': '+(e&&e.message||e))}catch(_){}};
const QL=()=>((typeof CFG!=='undefined'&&CFG.q)|0);
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

/* ============================ estados de clima ============================ */
const ST={
 sun:  {n:'Sol',        cover:.28,dark:0,  rain:0,  wind:.14,fogMul:1,   sunMul:1,   shaft:1,  thunder:0,dry:.012,dur:150},
 rain: {n:'Chuva',      cover:.86,dark:.5, rain:.55,wind:.3, fogMul:1.4, sunMul:.3,  shaft:0,  thunder:0,dry:.006,dur:150},
 wind: {n:'Vento',      cover:.62,dark:.22,rain:0,  wind:1,  fogMul:.95, sunMul:.7,  shaft:.3, thunder:0,dry:.010,dur:120},
 storm:{n:'Tempestade', cover:1,  dark:1,  rain:1,  wind:.85,fogMul:1.9, sunMul:.1,  shaft:0,  thunder:1,dry:.004,dur:150},
 clear:{n:'Céu limpo',  cover:.05,dark:0,  rain:0,  wind:.12,fogMul:.8,  sunMul:1,   shaft:.9, thunder:0,dry:.014,dur:150}
};
const ORDER=['sun','rain','wind','storm','clear'];
const PK=['cover','dark','rain','wind','fogMul','sunMul','shaft','thunder'];

const WX=window.WX={
 state:'sun',idx:0,timer:0,auto:true,ceiling:false,wet:0,wetRoad:0,bloomTh:0,
 cover:.28,dark:0,rain:0,wind:.14,fogMul:1,sunMul:1,shaft:1,thunder:0,
 rwx:0,rwz:0,                       // deriva da chuva (m/s) – usada no city_main.js
 windAudio(){return .55+1.7*WX.wind},
 set(k){if(!ST[k])return false;WX.state=k;WX.idx=ORDER.indexOf(k);WX.timer=0;announce();return true},
 next(){WX.set(ORDER[(WX.idx+1)%ORDER.length])},
 snap(){const S=ST[WX.state];for(const p of PK)WX[p]=S[p];WX.wet=clamp(S.rain*1.25,0,1);WX.wetRoad=ss(.42,.95,WX.wet)}, // salta direto pro clima (teste)
 label(){const n=ST[WX.state].n;return(WX.state==='sun'&&TC.s.night>.6)?'Céu limpo':n},
 stats(){return{state:WX.state,hora:TC.clock,fase:TC.phase,cover:+WX.cover.toFixed(2),rain:+WX.rain.toFixed(2),wind:+WX.wind.toFixed(2),wet:+WX.wet.toFixed(2),
  puffs:puffG?puffG.instanceCount:0,raios:FX.rays&&+FX.rays.k.toFixed(2),fps:typeof fpsE!=='undefined'?Math.round(1/fpsE):0}}
};

/* ============================ textura de ruído (tileável, 128²) ============================ */
function makeNoise(){
 const S=128,d=new Uint8Array(S*S*4);
 const lat=(n,seed)=>{const a=new Float32Array(n*n);let s=seed>>>0;for(let i=0;i<a.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s/4294967296}return a};
 const BASE=[4,8,16,32],W=[.5,.27,.15,.08];
 const chans=[[4,11],[6,23],[8,37],[5,51]].map(([b,seed])=>BASE.map((o,i)=>{const n=b*(1<<i);return{n,L:lat(n,seed*977+i*131)}}));
 const smp=(x,y,n,L)=>{const fx=x*n,fy=y*n,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),
  x0=ix%n,y0=iy%n,x1=(x0+1)%n,y1=(y0+1)%n,a=L[y0*n+x0],b=L[y0*n+x1],c=L[y1*n+x0],e=L[y1*n+x1];return a+(b-a)*sx+(c-a)*sy+(a-b-c+e)*sx*sy};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++)for(let k=0;k<4;k++){
  let v=0,tw=0;const oc=chans[k];for(let o=0;o<4;o++){v+=smp(x/S,y/S,oc[o].n,oc[o].L)*W[o];tw+=W[o]}
  v=clamp((v/tw-.5)*1.7+.5,0,1);d[(y*S+x)*4+k]=v*255}
 const t=new T.DataTexture(d,S,S,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
let NT=null;try{NT=makeNoise()}catch(e){err('ruído',e)}
if(!NT)return;

/* ============================ domo de céu ============================ */
const dU={uSun:{value:new T.Vector3()},uMoon:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uHor:{value:new T.Vector3()},
 uSC:{value:new T.Vector3()},uMC:{value:new T.Vector3()},uCL:{value:new T.Vector3()},uCD:{value:new T.Vector3()},
 uCover:{value:.3},uDark:{value:0},uT:{value:0},uNight:{value:1},uFl:{value:0},uSunVis:{value:0},uWo:{value:new T.Vector2()},tN:{value:NT}};
const domeM=new T.ShaderMaterial({uniforms:dU,depthWrite:false,depthTest:true,fog:false,side:T.DoubleSide,blending:T.NoBlending,
 vertexShader:'varying vec3 vD;void main(){vD=position;vec4 mv=viewMatrix*vec4(position,0.);vec4 p=projectionMatrix*vec4(mv.xyz,1.);gl_Position=p;gl_Position.z=p.w*.999999;}',
 fragmentShader:
 'uniform vec3 uSun,uMoon,uZen,uHor,uSC,uMC,uCL,uCD;uniform float uCover,uDark,uT,uNight,uFl,uSunVis;uniform vec2 uWo;uniform sampler2D tN;varying vec3 vD;'+
 'float h31(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}'+
 'void main(){vec3 d=normalize(vD);float h=d.y;float hh=max(h,0.);'+
 ' vec3 col=mix(uHor,uZen,pow(hh,.5));'+
 ' float sd=dot(d,uSun);float sg=max(sd,0.);'+
 ' col+=uSC*(pow(sg,6.)*.09+pow(sg,64.)*.22)*uSunVis;'+
 ' col=mix(col,uSC*1.7,smoothstep(.99955,.99985,sd)*uSunVis*step(0.,h+.02));'+
 ' float md=dot(d,uMoon);col+=uMC*(smoothstep(.9993,.9996,md)*1.3+pow(max(md,0.),60.)*.18)*uNight*step(0.,h);'+
 ' if(uNight>.02&&h>0.){vec3 q=floor(d*150.);float s=h31(q);float tw=.65+.35*sin(uT*2.5+s*60.);col+=vec3(.75,.85,1.)*step(.9972,s)*tw*uNight*smoothstep(0.,.2,h)*(1.-uCover);}'+
 ' float ca=0.;'+
 ' if(h>.012){vec2 uv=d.xz/(h+.17)*.5+uWo;vec4 n1=texture2D(tN,uv);vec4 n2=texture2D(tN,uv*2.4+n1.gb*.07+vec2(.37,.11)+uWo*.4);'+
 '  float dn=n1.r*.6+n2.g*.4;float thr=1.-uCover;float dens=smoothstep(thr-.04,thr+.26,dn);'+
 '  vec2 su=normalize(uSun.xz+vec2(1e-4))*.045;float ds=texture2D(tN,uv+su).r*.6+n2.g*.4;'+
 '  float lit=clamp(.55+(dn-ds)*3.2,0.,1.);float fade=smoothstep(.012,.2,h);ca=dens*fade;'+
 '  vec3 cc=mix(uCD,uCL,lit);cc*=1.-.35*smoothstep(.55,1.,dens)*uDark;cc+=vec3(.55,.62,.85)*uFl*(.6+.4*lit);'+
 '  col=mix(col,cc,ca*.94);col+=vec3(.35,.42,.65)*uFl*.3;}'+
 ' gl_FragColor=vec4(col,ca*.9);}'});
const dome=new T.Mesh(new T.SphereGeometry(1,24,14),domeM);dome.frustumCulled=false;dome.renderOrder=9998;dome.userData.keep=1;dome.userData.far=1;sc.add(dome);

/* ============================ nuvens volumétricas (instanciadas) ============================ */
const PR=MOB?420:560,NCL=MOB?20:34,PER=MOB?6:8,NP=NCL*PER;
const pU={uCam:{value:new T.Vector3()},uWd:{value:new T.Vector2()},uR:{value:PR},uCover:{value:.3},uSV:{value:new T.Vector3(0,1,0)},uCL:{value:new T.Vector3(1,1,1)},uCD:{value:new T.Vector3(.5,.5,.6)},
 uFl:{value:0},uFogC:{value:new T.Vector3()},uFogD:{value:.005},uDark:{value:0},uVis:{value:1},tN:{value:NT}};
let puffG=null,puffMesh=null;
(function(){
 let s=1337;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 const aC=new Float32Array(NP*3),aO=new Float32Array(NP*4),aS=new Float32Array(NP*3);
 for(let c=0;c<NCL;c++){
  const cx=(rnd()*2-1)*PR,cz=(rnd()*2-1)*PR,cy=50+rnd()*115,th=(c+rnd()*.7)/NCL*.95,sz=34+rnd()*38;
  for(let p=0;p<PER;p++){const i=c*PER+p,ang=rnd()*6.283,rr=Math.sqrt(rnd())*sz*1.5,cen=1-rr/(sz*1.6);
   aC.set([cx,cy,cz],i*3);
   aO.set([Math.cos(ang)*rr*1.5,(rnd()-.4)*sz*.5+cen*sz*.4,Math.sin(ang)*rr,sz*(.65+.55*cen)*(.8+.45*rnd())],i*4);
   aS.set([rnd()*10,th,rnd()*6.283],i*3)}}
 puffG=new T.InstancedBufferGeometry();
 puffG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));puffG.setIndex([0,1,2,0,2,3]);
 puffG.setAttribute('aC',new T.InstancedBufferAttribute(aC,3));puffG.setAttribute('aO',new T.InstancedBufferAttribute(aO,4));puffG.setAttribute('aS',new T.InstancedBufferAttribute(aS,3));
 puffG.instanceCount=NP;
 const m=new T.ShaderMaterial({uniforms:pU,transparent:true,depthWrite:false,depthTest:true,fog:false,
  vertexShader:'uniform vec3 uCam;uniform vec2 uWd;uniform float uR,uCover,uVis;attribute vec3 aC;attribute vec4 aO;attribute vec3 aS;varying vec2 vUv;varying float vA,vSeed;varying vec3 vMV;'+
   'void main(){vec3 c=aC;c.xz+=uWd;vec2 rel=c.xz-uCam.xz;rel=mod(rel+uR,2.*uR)-uR;c.xz=uCam.xz+rel;'+
   ' float edge=max(abs(rel.x),abs(rel.y))/uR;float vis=smoothstep(aS.y,aS.y+.1,uCover);vA=(1.-smoothstep(.7,1.,edge))*vis*uVis;'+
   ' float cs=cos(aS.z),sn=sin(aS.z);vec2 q=vec2(position.x*cs-position.y*sn,position.x*sn+position.y*cs);'+
   ' vec4 mv=viewMatrix*vec4(c+aO.xyz,1.);mv.xy+=q*aO.w*(.85+.2*uCover);vUv=position.xy;vSeed=aS.x;vMV=mv.xyz;'+
   ' gl_Position=projectionMatrix*mv;if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'uniform vec3 uSV,uCL,uCD,uFogC;uniform float uFl,uFogD,uDark;uniform sampler2D tN;varying vec2 vUv;varying float vA,vSeed;varying vec3 vMV;'+
   'void main(){float r2=dot(vUv,vUv);if(r2>1.)discard;'+
   ' vec4 nz=texture2D(tN,vUv*.32+vec2(vSeed,vSeed*1.7));vec2 n2=texture2D(tN,vUv*.8+vec2(vSeed*3.1,.2)).ba;'+
   ' float e=r2+(nz.r-.5)*.8+(n2.x-.5)*.38;float a=smoothstep(1.,.3,e);if(a<.01)discard;'+
   ' vec3 n=normalize(vec3(vUv,sqrt(max(1.-r2,.06))));'+
   ' float l=dot(n,uSV)*.5+.5;l=clamp(l*1.25-.12+(nz.g-.5)*.5,0.,1.);'+
   ' float rim=pow(1.-n.z,2.5)*max(-uSV.z,0.);'+
   ' vec3 col=mix(uCD,uCL,l)+uCL*rim*.7;col*=1.-.4*uDark*(1.-l*.5);col+=vec3(.5,.58,.85)*uFl*(.5+.5*l);'+
   ' float dist=-vMV.z;float ff=1.-exp(-pow(dist*uFogD*.5,2.));col=mix(col,uFogC,ff*.75);'+
   ' float nearF=smoothstep(22.,95.,dist);'+
   ' gl_FragColor=vec4(col,a*vA*.86*nearF);}'});
 puffMesh=new T.Mesh(puffG,m);puffMesh.frustumCulled=false;puffMesh.renderOrder=5;puffMesh.userData.keep=1;puffMesh.userData.far=1;sc.add(puffMesh);
})();

/* ============================ detritos ao vento ============================ */
const DN=MOB?150:300;
const dbU={uCam:{value:new T.Vector3()},uWd:{value:new T.Vector2()},uT:{value:0},uAmt:{value:0},uPx:{value:400},uL:{value:new T.Vector3(1,1,1)}};
let debris=null;
(function(){
 let s=777;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 const g=new T.BufferGeometry(),a=new Float32Array(DN*4);for(let i=0;i<DN*4;i++)a[i]=rnd();
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(DN*3),3));g.setAttribute('aR',new T.Float32BufferAttribute(a,4));
 const m=new T.ShaderMaterial({uniforms:dbU,transparent:true,depthWrite:false,fog:false,
  vertexShader:'attribute vec4 aR;uniform vec3 uCam;uniform vec2 uWd;uniform float uT,uAmt,uPx;varying float vA;varying float vK;'+
   'void main(){vec2 xz=aR.xz*120.+uWd*(.7+aR.w*.6);vec2 rel=mod(xz-uCam.xz+60.,120.)-60.;'+
   ' float y=.35+aR.y*15.+sin(uT*(1.5+aR.w*3.)+aR.x*40.)*.9+max(uCam.y-1.7,0.);'+
   ' vec4 mv=viewMatrix*vec4(uCam.x+rel.x,y,uCam.z+rel.y,1.);gl_Position=projectionMatrix*mv;'+
   ' vA=smoothstep(60.,38.,length(rel))*step(aR.w,uAmt);vK=aR.x;gl_PointSize=clamp((.05+aR.w*.12)*uPx/max(-mv.z,1.),1.,9.);if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'uniform vec3 uL;varying float vA;varying float vK;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;'+
   ' vec3 col=mix(vec3(.36,.3,.2),vec3(.5,.5,.46),step(.5,vK))*uL;gl_FragColor=vec4(col,vA*.8);}'});
 debris=new T.Points(g,m);debris.frustumCulled=false;debris.renderOrder=6;debris.userData.keep=1;debris.userData.far=1;sc.add(debris);
})();

/* ============================ chuva própria (GPU, inclinada pelo vento) ============================ */
const RC=MOB?700:1700;
const rU={uCam:{value:new T.Vector3()},uT:{value:0},uAmt:{value:0},uW:{value:new T.Vector2()},uLen:{value:1},uSp:{value:32},uOp:{value:.3},uCol:{value:new T.Vector3(.6,.72,.8)}};
let rainMesh=null;
(function(){
 let s=4242;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 const g=new T.BufferGeometry(),r=new Float32Array(RC*2*4),e=new Float32Array(RC*2);
 for(let i=0;i<RC;i++){const a=rnd(),b=rnd(),c=rnd(),d=rnd();for(let k=0;k<2;k++){r.set([a,b,c,d],(i*2+k)*4);e[i*2+k]=k}}
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(RC*2*3),3));g.setAttribute('aR',new T.Float32BufferAttribute(r,4));g.setAttribute('aE',new T.Float32BufferAttribute(e,1));
 const m=new T.ShaderMaterial({uniforms:rU,transparent:true,depthWrite:false,fog:false,
  vertexShader:'attribute vec4 aR;attribute float aE;uniform vec3 uCam;uniform vec2 uW;uniform float uT,uAmt,uLen,uSp;varying float vA;'+
   'void main(){float y=mod(aR.y*36.-uT*uSp*(.85+aR.w*.3),36.);vec3 p=vec3(0.);'+
   ' p.x=mod(aR.x*60.+uW.x*uT-uCam.x,60.)-30.;p.z=mod(aR.z*60.+uW.y*uT-uCam.z,60.)-30.;p+=vec3(uCam.x,uCam.y-14.+y,uCam.z);'+
   ' p-=vec3(uW.x*.04,uLen,uW.y*.04)*aE;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);'+
   ' vA=step(aR.w,uAmt)*(1.-aE*.7);if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'uniform float uOp;uniform vec3 uCol;varying float vA;void main(){gl_FragColor=vec4(uCol,uOp*vA);}'});
 rainMesh=new T.LineSegments(g,m);rainMesh.frustumCulled=false;rainMesh.renderOrder=7;rainMesh.userData.keep=1;rainMesh.userData.far=1;sc.add(rainMesh);
})();

/* ============================ rua molhada por completo (faixas de rua) ============================ */
const RN=200;
let roadMesh=null,roadU=null,roadAttr=null,roadG=null,lastRX=1e9,lastRZ=1e9,roadT=0;
function initRoad(){
 if(roadMesh||!FX.pscene||!FX.pu)return;
 roadG=new T.InstancedBufferGeometry();
 roadG.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,0,1,0,0,1],3));roadG.setIndex([0,2,1,0,3,2]);
 roadAttr=new T.InstancedBufferAttribute(new Float32Array(RN*4),4);roadAttr.setUsage(T.DynamicDrawUsage);roadG.setAttribute('aR',roadAttr);roadG.instanceCount=0;
 roadU={tH:FX.pu.tH,uVP:FX.pu.uVP,uT:FX.pu.uT,uFlash:FX.pu.uFlash,uWR:{value:0},uRain:{value:0},uSky:{value:new T.Vector3(.1,.12,.16)}};
 const m=new T.ShaderMaterial({uniforms:roadU,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:'attribute vec4 aR;varying vec3 vW;void main(){vec2 xz=mix(aR.xy,aR.zw,position.xz);vW=vec3(xz.x,.043,xz.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
  fragmentShader:'uniform sampler2D tH;uniform mat4 uVP;uniform float uT,uWR,uRain,uFlash;uniform vec3 uSky;varying vec3 vW;'+
   'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
   'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
   'void main(){float dist=length(vW-cameraPosition);float fade=smoothstep(80.,46.,dist);if(fade<.01||uWR<.01)discard;'+
   ' float n=vn(vW.xz*.31)*.65+vn(vW.xz*1.3)*.35;float m=smoothstep(.0,.3,uWR*1.25-(1.-n)*.55);if(m<.01)discard;'+
   ' vec3 V=normalize(vW-cameraPosition);'+
   ' vec2 p=vW.xz*2.3;vec2 g=floor(p),f=fract(p)-.5;float r=h(g);float ph=fract(uT*.9+r*7.);vec2 dd=f-(vec2(h(g*1.7+3.),h(g*2.3+9.))-.5)*.5;float L=length(dd);'+
   ' float ring=exp(-pow((L-ph*.45)*18.,2.))*(1.-ph)*uRain;vec2 rp=dd/(L+.001)*ring;'+
   ' vec3 N=normalize(vec3(rp.x*.2+(n-.5)*.05,1.,rp.y*.2+(n-.5)*.03));vec3 Rf=reflect(V,N);'+
   ' vec3 col=vec3(.012,.016,.024)+uSky*.25;vec4 cl=uVP*vec4(vW+Rf*24.,1.);'+
   ' if(cl.w>0.){vec2 uv=cl.xy/cl.w*.5+.5;float ed=smoothstep(0.,.08,uv.x)*smoothstep(1.,.92,uv.x)*smoothstep(0.,.05,uv.y)*smoothstep(1.,.9,uv.y);'+
   '  vec3 s=texture2D(tH,uv).rgb*.65+texture2D(tH,uv+vec2(.004,-.006)).rgb*.35;col=mix(col,s*1.8,ed);}'+
   ' float fr=.3+.7*pow(1.-clamp(dot(-V,N),0.,1.),3.);col=col*fr+vec3(.05,.07,.1)*uFlash;'+
   ' gl_FragColor=vec4(col,m*clamp(.42+.5*fr,0.,.92)*fade);}'});
 roadMesh=new T.Mesh(roadG,m);roadMesh.frustumCulled=false;roadMesh.renderOrder=-1;FX.pscene.add(roadMesh);
}
function placeRoads(){
 lastRX=P.x;lastRZ=P.z;const a=roadAttr.array,cand=[];
 for(const[k,c]of ch){if(!c||!c.P)continue;const p=k.split(',');const cx=+p[0],cz=+p[2];if(C.isWild&&C.isWild(cx,cz))continue;
  const ox=cx*44,oz=cz*44,d=Math.hypot(ox+22-P.x,oz+22-P.z);if(d>100)continue;
  cand.push([d,ox,oz])}
 cand.sort((u,v)=>u[0]-v[0]);let n=0;
 for(const[d,ox,oz]of cand){if(n+4>RN)break;
  a.set([ox,oz,ox+44,oz+4.5, ox,oz+39.5,ox+44,oz+44, ox,oz+4.5,ox+4.5,oz+39.5, ox+39.5,oz+4.5,ox+44,oz+39.5],n*4);n+=4}
 roadG.instanceCount=n;roadAttr.needsUpdate=true}

/* ============================ estado e aplicação ============================ */
const hemi=sc.children.find(o=>o.isHemisphereLight),camL=cam.children.find(o=>o.isPointLight);
const cA=new T.Color(),cB=new T.Color(),vtmp=new T.Vector3(),vsun=new T.Vector3(),vfw=new T.Vector3();
const NIGHT={hs:hex(0x7f93a4),hg:hex(0x1c1a18),hI:.5,dl:hex(0x7a90b0),dI:.3,fog:hex(0x0d1217),fd:.0065};
let tt=0,ins=0,lastT=performance.now(),cwx=0,cwz=0,wdirA=.55,rainSent=-1,firstAnnounce=true,lastPhase='';
const wd=new T.Vector2(.82,.57),cloudOff=new T.Vector2(),debOff=new T.Vector2(),domeWo=new T.Vector2();
let skyG=null;
FX.rays=FX.rays||{k:0,x:.5,y:.5,c:[1,1,1]};

function announce(){
 if(firstAnnounce){firstAnnounce=false;return}
 try{if(typeof started!=='undefined'&&started&&!C.cin)C.toast('Clima: '+WX.label(),TC.phase+' · '+TC.clock)}catch(e){}}

function stepState(dt){
 const S=ST[WX.state];
 if(WX.auto){WX.timer+=dt;if(WX.timer>=S.dur)WX.next()}
 const k=1-Math.exp(-dt/9);for(const p of PK)WX[p]+=(ST[WX.state][p]-WX[p])*k;
 /* molhado: sobe com chuva, seca devagar sem chuva */
 const tgt=clamp(WX.rain*1.25,0,1);
 if(WX.rain>.1){if(WX.wet<tgt)WX.wet=Math.min(tgt,WX.wet+dt*.03*(.5+WX.rain))}
 else WX.wet=Math.max(0,WX.wet-dt*S.dry);
 WX.wetRoad=ss(.42,.95,WX.wet);
 /* vento: direção que gira devagar + rajadas */
 wdirA+=dt*.012*(1+WX.wind);wd.set(Math.cos(wdirA),Math.sin(wdirA));
 const g=WX.wind*(1+.3*Math.sin(tt*.9)*Math.sin(tt*.31+1));
 cwx=wd.x*g;cwz=wd.y*g;
 WX.rwx=cwx*13;WX.rwz=cwz*13;
 cloudOff.addScaledVector(wd,(4+26*g)*dt);debOff.addScaledVector(wd,(6+40*g)*dt);domeWo.addScaledVector(wd,(.002+.011*g)*dt);
 WX.bloomTh=.2*TC.s.day*(1-.5*WX.cover);
}

function applyLook(dt){
 const s=TC.s,cin=!!C.cin,inside=!!C.inside&&!cin;
 ins+=((inside?1:0)-ins)*(1-Math.exp(-dt*5));
 const ov=WX.cover*(.4+.6*WX.dark),dm=1-.5*WX.dark*s.day;
 const ovc=(base,boost)=>{const g=luma(base)*boost;return mix3(base,[g*.96,g*1.0,g*1.07],clamp(ov*.85,0,1))};
 let zen=ovc(s.zen,1.15).map(v=>v*dm),hor=ovc(s.hor,1.0).map(v=>v*dm);
 /* luz */
 const sunI=s.sunI*WX.sunMul,moonI=s.moonI*(1-.5*WX.cover),tot=sunI+moonI;
 let dc=tot>.001?[(s.sunCol[0]*sunI+s.moonCol[0]*moonI)/tot,(s.sunCol[1]*sunI+s.moonCol[1]*moonI)/tot,(s.sunCol[2]*sunI+s.moonCol[2]*moonI)/tot]:s.moonCol;
 let dI=tot;
 let hs=mix3(s.hemiSky,[luma(s.hemiSky),luma(s.hemiSky),luma(s.hemiSky)*1.05],ov*.5).map(v=>v*dm),hg=s.hemiGnd,hI=s.hemiI*(1+.12*ov)*(1-.3*WX.dark*s.day);
 let fc=hor,fd=s.fogD*WX.fogMul,cp=1.6*(.14+.86*s.night);
 if(ins>.001){ /* interiores mantêm o visual escuro original */
  dc=mix3(dc,NIGHT.dl,ins);dI=lerp(dI,NIGHT.dI,ins);hs=mix3(hs,NIGHT.hs,ins);hg=mix3(hg,NIGHT.hg,ins);hI=lerp(hI,NIGHT.hI,ins);
  fc=mix3(fc,NIGHT.fog,ins);fd=lerp(fd,NIGHT.fd,ins);cp=lerp(cp,1.6,ins)}
 /* direção da luz (sombras): sol e lua nunca ficam rasantes demais */
 vsun.copy(TC.sunDir);vsun.y=Math.max(vsun.y,.24);vsun.normalize().multiplyScalar(Math.max(sunI,.0001));
 vtmp.copy(TC.moonDir);vtmp.y=Math.max(vtmp.y,.32);vtmp.normalize().multiplyScalar(moonI);
 vtmp.add(vsun);if(vtmp.lengthSq()<1e-8)vtmp.copy(TC.moonDir);vtmp.normalize();
 window.MEGASUN.copy(vtmp);
 if(!cin){
  hemi&&(hemi.color.setRGB(hs[0],hs[1],hs[2]),hemi.groundColor.setRGB(hg[0],hg[1],hg[2]),hemi.intensity=hI);
  dl.color.setRGB(dc[0],dc[1],dc[2]);dl.intensity=dI;
  if(camL)camL.intensity=cp;
  sc.fog.color.setRGB(fc[0],fc[1],fc[2]);sc.fog.density=fd;sc.background.setRGB(fc[0],fc[1],fc[2]);
 }
 /* ---- exposição do dia: materiais da cidade são escuros (feitos pra noite) ---- */
 {const M=C.mats&&C.mats();if(M&&M.fac.length){const f=cin?1:1+1.35*s.day*(1-.35*WX.dark)*(1-ins),ei=1.35*(cin?1:1-.4*s.day*(1-ins));
  for(const m of M.fac){m.color.setScalar(f);m.emissiveIntensity=ei}for(const m of[M.plain,M.metal,M.int])m&&m.color.setScalar(f)}}
 /* ---- domo ---- */
 dU.uSun.value.copy(TC.sunDir);dU.uMoon.value.copy(TC.moonDir);
 dU.uZen.value.set(zen[0],zen[1],zen[2]);dU.uHor.value.set(hor[0],hor[1],hor[2]);
 dU.uSC.value.set(s.sunCol[0],s.sunCol[1],s.sunCol[2]);dU.uMC.value.set(s.moonCol[0],s.moonCol[1],s.moonCol[2]);
 dU.uCover.value=WX.cover;dU.uDark.value=WX.dark;dU.uNight.value=s.night;dU.uSunVis.value=s.sunVis*(1-ov*.85);dU.uT.value=tt;dU.uWo.value.copy(domeWo);
 dU.uFl.value=FX.fl||0;
 /* cores das nuvens: luz do sol + ambiente do céu */
 const amb=mix3(zen,hor,.55),sk=Math.min(1.1,sunI*.5),dk=1-.5*WX.dark;
 const CL=[Math.min(1.15,amb[0]*.9+s.sunCol[0]*sk+s.moonCol[0]*moonI*.7)*dk,Math.min(1.15,amb[1]*.9+s.sunCol[1]*sk+s.moonCol[1]*moonI*.7)*dk,Math.min(1.15,amb[2]*.9+s.sunCol[2]*sk+s.moonCol[2]*moonI*.7)*dk];
 const CD=[amb[0]*.55*dk,amb[1]*.58*dk,amb[2]*.68*dk];
 dU.uCL.value.set(CL[0],CL[1],CL[2]);dU.uCD.value.set(CD[0],CD[1],CD[2]);
 /* ---- nuvens baixas ---- */
 pU.uCam.value.copy(cam.position);pU.uWd.value.copy(cloudOff);pU.uCover.value=WX.cover;
 vsun.copy(TC.sunDir);if(TC.s.night>.5&&TC.s.sunVis<.2)vsun.copy(TC.moonDir);vsun.transformDirection(cam.matrixWorldInverse);pU.uSV.value.copy(vsun);
 pU.uCL.value.set(CL[0],CL[1],CL[2]);pU.uCD.value.set(CD[0],CD[1],CD[2]);pU.uFl.value=FX.fl||0;pU.uFogC.value.set(fc[0],fc[1],fc[2]);pU.uFogD.value=fd;pU.uDark.value=WX.dark;
 const lv=FX.lvl|0;puffG.instanceCount=Math.floor(NP*(lv>=2?.55:1)*(QL()===1?.6:1));
 /* ---- detritos ---- */
 const amt=clamp((WX.wind-.3)/.6,0,1)*(inside?0:1)*(lv>=3||QL()===1?0:1);
 dbU.uCam.value.copy(cam.position);dbU.uWd.value.copy(debOff);dbU.uT.value=tt;dbU.uAmt.value=amt;dbU.uPx.value=innerHeight/1.535;
 const dayL=.25+.75*s.day;dbU.uL.value.set(dayL,dayL,dayL);debris.visible=amt>.01;
 /* ---- chuva própria ---- */
 {const on=WX.rain>.06&&!inside&&!cin&&!WX.ceiling;rainMesh.visible=on;
  if(on){const dl_=.35+.65*s.day;rU.uCam.value.copy(cam.position);rU.uT.value=tt%2000;rU.uAmt.value=clamp(.12+.88*WX.rain,0,1)*(lv>=3||QL()===1?.55:1);rU.uW.value.set(WX.rwx,WX.rwz);
   rU.uLen.value=.9+.6*WX.rain;rU.uSp.value=30+8*WX.rain;rU.uOp.value=.16+.26*WX.rain;rU.uCol.value.set(.55*dl_+.1,.66*dl_+.12,.75*dl_+.15)}
  if(!cin)for(const o of sc.children)if(o.isLineSegments&&o!==rainMesh)o.visible=false}
 /* ---- raios de sol (aplicados no fx.js) ---- */
 const R_=FX.rays;let k=0;
 if(!cin&&!inside&&lv<3&&QL()!==1&&WX.shaft>.02&&s.sunVis>.02){
  cam.getWorldDirection(vfw);const fdot=vfw.dot(TC.sunDir);
  if(fdot>-.15){vtmp.copy(cam.position).addScaledVector(TC.sunDir,1000).project(cam);
   R_.x=vtmp.x*.5+.5;R_.y=vtmp.y*.5+.5;
   const sy=TC.sunDir.y,low=lerp(1.35,.8,ss(.05,.6,sy));
   k=WX.shaft*s.sunVis*(1-ov*.95)*ss(-.15,.3,fdot)*low*.4;
   const wc=s.sunCol;R_.c[0]=wc[0];R_.c[1]=wc[1];R_.c[2]=wc[2]}}
 R_.k=k;
 /* ---- rua molhada ---- */
 if(roadU){roadU.uWR.value=WX.wetRoad;roadU.uRain.value=Math.min(1,WX.rain*1.4);roadU.uSky.value.set(hor[0],hor[1],hor[2])}
}

function update(){
 const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;if(document.hidden)return;
 tt+=dt;
 TC.update(dt);
 stepState(dt);
 /* aplica no jogo existente */
 C.rain=WX.rain;C.rainT=999;
 if(Math.abs(WX.rain-rainSent)>.04){rainSent=WX.rain;try{SFX.rain(WX.rain)}catch(e){}}
 if(!skyG)skyG=sc.children.find(o=>o.isGroup&&o.children.some(m=>m.geometry&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width===1400));
 if(skyG)skyG.visible=WX.ceiling;
 const show=!C.cin&&!WX.ceiling;dome.visible=show;puffMesh.visible=show;if(!show)debris.visible=false;
 applyLook(dt);
 if(TC.phase!==lastPhase){if(lastPhase)try{if(typeof started!=='undefined'&&started&&!C.cin)C.toast(TC.phase.charAt(0).toUpperCase()+TC.phase.slice(1),TC.clock+' · '+WX.label())}catch(e){}lastPhase=TC.phase}
 if(!roadMesh)initRoad();
 if(roadMesh&&WX.wetRoad>.03&&!C.cin&&!C.inside){roadT-=dt;if(Math.hypot(P.x-lastRX,P.z-lastRZ)>3||roadT<=0){roadT=.8;try{placeRoads()}catch(e){err('ruas',e);WX.wetRoad=0}}}
}

const oRender=R.render.bind(R);
let failed=0;
R.render=function(s,c){
 if(s===sc&&c===cam&&failed<3){try{update()}catch(e){failed++;err('update',e)}}
 return oRender(s,c)};
/* estado inicial */
try{update()}catch(e){err('init',e)}
FX.wx=true;
})();
