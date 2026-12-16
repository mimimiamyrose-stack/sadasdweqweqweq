/* MEGASTRUCTURE · predios.js — prédios novos (fachadas com janelas/cortinas, pilastras, cornijas, varandas, escadas de incêndio,
   pixação e murais, telhados) + LOD por chunk. As lojas entráveis (ent:1) NÃO são tocadas. Desligar: PREDIOS.on=false */
(()=>{
const C=window.CITY,T=window.THREE;if(!C||!T)return;
const P_={on:true};window.PREDIOS=P_;
const TAU=Math.PI*2,cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=C.mob()?2:4;if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;return t};
const CURT=['#c85a4a','#e8d9a0','#5a8ac8','#d8d0c8','#8aa86a','#c88ab0','#e0a050','#7a6aa8'];
/* estilos de fachada: parede, moldura, tamanho/numero de janelas, prob. de luz acesa, cortina, ar-condicionado, persiana */
const ST=[
 {wall:'#d2c3ae',frame:'#efe9dc',w:30,h:34,n:1,lit:.24,cur:.5,ac:.14,shut:0,ox:17,oy:10},
 {wall:'#b4705a',brick:1,frame:'#e0d6c4',w:26,h:32,n:1,lit:.22,cur:.45,ac:.1,shut:.25,ox:19,oy:11},
 {wall:'#6c7a88',frame:'#171c22',w:56,h:34,n:1,lit:.38,cur:.12,ac:.04,shut:0,ox:4,oy:10,glassy:1},
 {wall:'#a6a6a0',frame:'#52565c',w:24,h:30,n:2,gap:6,lit:.26,cur:.35,ac:.2,shut:0,ox:0,oy:11},
 {wall:'#bf9a78',frame:'#6a5a4a',w:20,h:24,n:1,lit:.3,cur:.65,ac:.32,shut:.2,ox:22,oy:14,rough:1},
 {wall:'#989ea4',frame:'#30353a',w:26,h:16,n:2,gap:4,lit:.3,cur:.05,ac:.05,shut:0,ox:0,oy:18,strip:1}];
function mkFac(s,seed){const W=256,c=cvs(W,W),x=c.getContext('2d'),e=cvs(W,W),y=e.getContext('2d'),r=rng(seed),S=ST[s];
 x.fillStyle=S.wall;x.fillRect(0,0,W,W);
 if(S.brick){for(let j=0;j<32;j++)for(let i=-1;i<17;i++){const k=r()*30|0;x.fillStyle='rgba('+k+','+(k*.6|0)+','+(k*.5|0)+','+(.18+r()*.2)+')';x.fillRect(i*16+(j%2?8:0),j*8,15,7)}}
 for(let i=0;i<2200;i++){const k=r()*70|0;x.fillStyle='rgba('+k+','+k+','+k+','+(r()*.09)+')';x.fillRect(r()*W,r()*W,r()*4+1,r()*5+1)}
 for(let i=0;i<10;i++){x.fillStyle='rgba(50,35,20,'+(.05+r()*.09)+')';x.fillRect(r()*W,0,2+r()*6,60+r()*196)}
 y.fillStyle='#000';y.fillRect(0,0,W,W);
 for(let i=0;i<4;i++){
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,i*64+60,W,4);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,i*64+58,W,2);
  for(let j=0;j<4;j++){const n=S.n;
   for(let k=0;k<n;k++){const w=S.w,h=S.h,px=j*64+(n>1?(64-n*w-(n-1)*S.gap)/2+k*(w+S.gap):S.ox),py=i*64+S.oy,q=r(),lit=q<S.lit,cur=r()<S.cur;
    x.fillStyle=S.frame;x.fillRect(px-2,py-2,w+4,h+4);
    const g=x.createLinearGradient(0,py,0,py+h);g.addColorStop(0,S.glassy?'#3a5468':'#1d2a34');g.addColorStop(1,'#080d12');x.fillStyle=g;x.fillRect(px,py,w,h);
    if(S.glassy||r()<.4){x.fillStyle='rgba(180,210,230,.1)';x.beginPath();x.moveTo(px,py+h);x.lineTo(px+w*.5,py);x.lineTo(px+w*.8,py);x.lineTo(px+w*.3,py+h);x.fill()}
    if(S.shut&&r()<S.shut*1.6){x.fillStyle='#5a6a52';x.fillRect(px,py,w,h);x.fillStyle='rgba(0,0,0,.35)';for(let t=0;t<h;t+=4)x.fillRect(px,py+t,w,1.5)}
    else{
     let cw=0,cc=null;
     if(cur){cc=CURT[r()*CURT.length|0];cw=r()<.5?1:.5+r()*.3;const ch=h*(.55+r()*.45);x.fillStyle=cc;x.globalAlpha=.9;x.fillRect(px,py,w*cw,ch);x.globalAlpha=.35;x.fillStyle='#000';for(let t=px+2;t<px+w*cw;t+=4)x.fillRect(t,py,1,ch);x.globalAlpha=1}
     if(lit){const wc=['#ffcf80','#ffd890','#ffe2a0','#9ae8ff','#ffb870','#fff0c0'][r()*6|0];y.globalAlpha=.55+r()*.45;y.fillStyle=cc&&cw>=1?cc:wc;y.fillRect(px,py,w,h);if(cc&&cw<1){y.fillStyle=wc;y.fillRect(px+w*cw,py,w*(1-cw),h)}y.globalAlpha=.9;y.fillStyle='#000';if(!cur&&r()<.5)y.fillRect(px+w*.2,py+h*.62,w*.5,h*.38);y.globalAlpha=1}
     x.fillStyle=S.frame;x.fillRect(px+w/2-1,py,2,h);x.fillRect(px,py+h*.46,w,2);
     if(lit){y.fillStyle='#000';y.fillRect(px+w/2-1,py,2,h);y.fillRect(px,py+h*.46,w,2)}
     if(!lit&&!cur&&S.rough&&r()<.12){x.strokeStyle='rgba(220,230,240,.7)';x.beginPath();x.moveTo(px+3,py+3);x.lineTo(px+w*.6,py+h*.5);x.lineTo(px+w*.3,py+h-3);x.stroke()}}
    x.fillStyle='#8f8b82';x.fillRect(px-3,py+h+2,w+6,3);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px-3,py+h+5,w+6,3);
    if(r()<S.ac){x.fillStyle='#c9cdd1';x.fillRect(px+w*.1,py+h+8,w*.8,8);x.fillStyle='#4a4e52';x.fillRect(px+w*.15,py+h+10,w*.7,3);x.fillStyle='rgba(30,40,20,.3)';x.fillRect(px+w*.5,py+h+16,2,10)}}}}
 return[tex(c),tex(e)]}
/* atlas de pixação / murais / estênceis (4x4 tiles de 256x128) */
function mkGraf(){const c=cvs(1024,512),x=c.getContext('2d'),r=rng(777),COL=['#101010','#f2f2f2','#d82a2a','#e8c020','#2a8ae8','#3ac060','#e83a9a','#8a3ae8'],W=['VNDL','ZK','RTA','XIS','SKT','LOKO','TRS','CHK','BNZ','MRT','FOME','CAOS'];
 x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 const drip=(a,b,col)=>{x.fillStyle=col;for(let k=0;k<3;k++){x.fillRect(a+r()*b,70+r()*10,2,14+r()*40)}};
 for(let i=0;i<16;i++){x.save();x.translate((i%4)*256,(i>>2)*128);const m=COL[r()*COL.length|0];
  if(i<6){const wd=W[(i*5+(r()*3|0))%W.length];x.save();x.translate(128,64);x.rotate((r()-.5)*.25);x.scale(.62,1.15);x.font='900 90px Impact,Arial Black,sans-serif';x.lineWidth=16;x.strokeStyle=i%2?'#101010':'#f2f2f2';x.strokeText(wd,0,0);x.fillStyle=i%2?m:'#101010';x.fillText(wd,0,0);x.restore();drip(70,110,i%2?m:'#101010')}
  else if(i==6){x.fillStyle='#e8c020';x.strokeStyle='#101010';x.lineWidth=7;x.beginPath();x.arc(128,64,52,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(104,46);x.lineTo(118,60);x.moveTo(118,46);x.lineTo(104,60);x.moveTo(138,46);x.lineTo(152,60);x.moveTo(152,46);x.lineTo(138,60);x.moveTo(104,82);x.quadraticCurveTo(128,104,152,82);x.stroke()}
  else if(i==7){x.fillStyle='#f2f2f2';x.strokeStyle='#101010';x.lineWidth=7;x.beginPath();x.ellipse(128,64,100,44,0,0,TAU);x.fill();x.stroke();x.fillStyle='#2a8ae8';x.beginPath();x.arc(128,64,30,0,TAU);x.fill();x.stroke();x.fillStyle='#101010';x.beginPath();x.arc(128,64,13,0,TAU);x.fill();for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(128+k*26,22+Math.abs(k)*4);x.lineTo(128+k*30,6+Math.abs(k)*5);x.stroke()}}
  else if(i==8){x.fillStyle='#e8c020';x.strokeStyle='#101010';x.lineWidth=6;x.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,rr=k%2?24:56;x.lineTo(128+Math.cos(a)*rr,70+Math.sin(a)*rr)}x.closePath();x.fill();x.stroke();x.fillStyle='#d82a2a';x.beginPath();x.moveTo(88,22);x.lineTo(98,4);x.lineTo(113,16);x.lineTo(128,0);x.lineTo(143,16);x.lineTo(158,4);x.lineTo(168,22);x.closePath();x.fill();x.stroke()}
  else if(i==9){x.fillStyle='#e83a9a';x.strokeStyle='#101010';x.lineWidth=6;x.beginPath();x.moveTo(150,4);x.lineTo(84,72);x.lineTo(124,72);x.lineTo(100,124);x.lineTo(176,50);x.lineTo(134,50);x.closePath();x.fill();x.stroke()}
  else if(i<13){const t=['OBEDEÇA','ACORDE','NÃO HÁ CURVA'][i-10];x.font='bold 40px "Courier New",monospace';x.lineWidth=9;x.strokeStyle='#f2f2f2';x.strokeText(t,128,64);x.fillStyle='#101010';x.fillText(t,128,64);x.fillRect(30,98,196,5)}
  else if(i==13){x.fillStyle='#d82a2a';for(const[a,b,s]of[[90,60,1],[160,76,.7],[126,34,.5]]){x.save();x.translate(a,b);x.scale(s,s);x.beginPath();x.moveTo(0,20);x.bezierCurveTo(-50,-20,-20,-48,0,-18);x.bezierCurveTo(20,-48,50,-20,0,20);x.fill();x.restore()}}
  else if(i==14){x.strokeStyle=COL[2+(r()*5|0)];x.lineWidth=5;x.beginPath();let px=20,py=64;x.moveTo(px,py);for(let k=0;k<14;k++){px+=14+r()*8;py=64+(r()-.5)*90;x.lineTo(px,py)}x.stroke();x.strokeStyle='#101010';x.lineWidth=3;x.stroke()}
  else{x.fillStyle='#f2f2f2';x.strokeStyle='#101010';x.lineWidth=6;x.beginPath();x.arc(128,56,44,0,TAU);x.fill();x.stroke();x.fillRect(100,90,56,26);x.strokeRect(100,90,56,26);x.fillStyle='#101010';x.beginPath();x.arc(110,52,11,0,TAU);x.arc(146,52,11,0,TAU);x.fill();x.fillRect(124,68,8,12);for(let k=0;k<4;k++)x.fillRect(106+k*12,92,3,22)}
  x.restore()}
 const t=new T.CanvasTexture(c);t.anisotropy=2;if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;return t}
let S=null;
function init(){if(S)return S;const M=C.mats();S={fac:[]};
 for(let s=0;s<ST.length;s++){const[a,b]=mkFac(s,5100+s*37),m=new T.MeshStandardMaterial({map:a,emissiveMap:b,emissive:0xffffff,emissiveIntensity:1.35,vertexColors:true,roughness:.85,metalness:.1});M.fac.push(m);S.fac.push(m)}
 S.gr=new T.MeshStandardMaterial({map:mkGraf(),transparent:true,alphaTest:.4,roughness:.95,metalness:0,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 setInterval(()=>{try{S.gr.color.copy(M.plain.color)}catch(e){}},700);return S}
const FACES=[[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]];
const pickStyle=(L,D,r)=>{const k=r();switch(D){case'slum':return k<.7?4:1;case'industrial':return k<.6?5:3;case'tower':return k<.55?2:k<.8?3:0;case'hotel':return k<.5?0:1;case'market':return k<.5?1:0;case'temple':return k<.6?3:0;default:return k<.35?0:k<.65?1:k<.85?3:2}};
const pickv=(r,a)=>a[r()*a.length|0];
/* ------------- o prédio ------------- */
C.bld=(c,P,L,r,B,M,box,glowBox)=>{
 const F=init(),D2=c.B2||(c.B2=new C.Bat()),mob=C.mob(),D=P.d,sh=C.shade,NEON=C.NEON;
 let{x,z,w,d,h}=L;L.fins=0;
 const hs=Math.max(1,Math.round(h/3.2))*3.2;h=L.h=hs;
 const st=pickStyle(L,D,r),fm=F.fac[st],tint=sh(L.col||0xb0a89c,st==1?1.45:st==2?1.2:1.28),dark=sh(L.col||0xb0a89c,.62),ts=12.8,uo=r()*12.8;
 /* faces ordenadas pela rua (as 2 primeiras recebem vitrine/hotel do lojas.js) */
 const fs=FACES.map(f=>({f,d:22-(f[0]*(x-22)+f[1]*(z-22))-(f[0]?w:d)/2})).sort((a,b)=>a.d-b.d).map(o=>o.f);
 L.par=h>=14&&!L.slum&&r()<.34?1:0;           /* janelas com parallax de quarto (lojas.js) */
 L.sf=w>=6&&d>=6&&h>=5&&!L.slum?(r()<.7?1:0):(L.slum&&w>=6&&d>=6&&r()<.3?1:0);
 /* ---- corpo em camadas ---- */
 const tiers=[];
 if((L.tier||h>36)&&h>22){const h1=Math.round(h*.58/3.2)*3.2,h2=Math.round(h*.82/3.2)*3.2;tiers.push([0,h1,w,d],[h1,Math.max(3.2,h2-h1),w*.8,d*.8]);if(h>60&&h-h2>=3.2)tiers.push([h2,h-h2,w*.52,d*.52])}
 else tiers.push([0,h,w,d]);
 for(const[y0,hh,ww,dd]of tiers){box(fm,x,y0,z,ww,hh,dd,tint,1,{ao:Math.min(1,.55+hh*.012),ts,uo});
  /* cornija + parapeito do andar */
  B.box(M.plain,x,y0+hh-.1,z,ww+.7,.55,dd+.7,sh(tint,.8),{ao:1});
  if(y0==0&&hh>8)B.box(M.plain,x,4.6,z,ww+.3,.3,dd+.3,sh(tint,.75),{ao:1});
  /* pilastras de canto */
  const py0=y0==0?4.9:y0,ph=y0+hh-py0-.3;if(ph>3)for(const sx of[-1,1])for(const sz of[-1,1])B.box(M.plain,x+sx*ww/2,py0,z+sz*dd/2,.75,ph,.75,sh(tint,.88),{ao:.8,top:false})}
 const top=tiers[tiers.length-1],ty=top[0]+top[1],tw=top[2],td=top[3];
 /* terraço do topo de cada recuo */
 for(let k=0;k<tiers.length-1;k++){const[y0,hh,ww,dd]=tiers[k],yy=y0+hh+.4;for(const[a,b,cc,dd2]of[[0,dd/2,ww,.3],[0,-dd/2,ww,.3],[ww/2,0,.3,dd],[-ww/2,0,.3,dd]])B.box(M.plain,x+a,yy,z+b,cc,.7,dd2,sh(tint,.8),{ao:1})}
 /* ---- telhado ---- */
 const pitched=h<=13&&!L.tier&&(D=='slum'||D=='resid'||D=='market'||D=='industrial')&&r()<.5;
 if(pitched){const rh=Math.min(w,d)*.28,hw=w/2+.4,hd=d/2+.4,col=pickv(r,[0x7a4a3a,0x6a6e72,0x8a5a3a,0x5a6a70]);
  B.quad(M.plain,[x+hw,ty,z-hd],[x-hw,ty,z-hd],[x-hw,ty+rh,z],[x+hw,ty+rh,z],col);B.quad(M.plain,[x-hw,ty,z+hd],[x+hw,ty,z+hd],[x+hw,ty+rh,z],[x-hw,ty+rh,z],sh(col,1.1));
  B.quad(M.plain,[x-w/2,ty,z-d/2],[x-w/2,ty,z+d/2],[x-w/2,ty+rh,z],[x-w/2,ty+rh,z],tint);B.quad(M.plain,[x+w/2,ty,z+d/2],[x+w/2,ty,z-d/2],[x+w/2,ty+rh,z],[x+w/2,ty+rh,z],tint)}
 else{for(const[a,b,cc,dd2]of[[0,td/2,tw,.3],[0,-td/2,tw,.3],[tw/2,0,.3,td],[-tw/2,0,.3,td]])B.box(M.plain,x+a,ty+.45,z+b,cc,.9,dd2,sh(tint,.78),{ao:1});
  const kind=r();
  if(kind<.35){const tx=x+(r()-.5)*tw*.5,tz=z+(r()-.5)*td*.5;for(const[a,b]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])D2.box(M.metal,tx+a,ty+.45,tz+b,.12,1.6,.12,0x3a3a3e,{ao:1});D2.cyl(M.metal,tx,ty+2.05,tz,1.2,2,10,0x6a4a3a,{rt:1.1});D2.cyl(M.metal,tx,ty+4.05,tz,1.25,.3,10,0x4a3a30,{rt:.2})}
  else if(kind<.7){const ax=x+(r()-.5)*tw*.5,az=z+(r()-.5)*td*.5,ah=4+r()*12;B.box(M.metal,ax,ty+.45,az,.22,ah,.22,0x3a3a3e,{ao:1});glowBox(ax,ty+.45+ah,az,.35,.35,.35,0xff2a2a,1,5)}
  else{for(let i=0;i<2+(r()*2|0);i++)D2.box(M.metal,x+(r()-.5)*tw*.6,ty+.45,z+(r()-.5)*td*.6,1.6+r(),1.2,1.2+r()*.6,0x6a6e72,{ao:1})}
  if(!mob&&r()<.5){const dx=x+(r()-.5)*tw*.5,dz=z+(r()-.5)*td*.5;D2.cyl(M.metal,dx,ty+.45,dz,.12,1.4,6,0x3a3a3e,{cap:false});D2.cyl(M.metal,dx+.3,ty+1.7,dz,.9,.35,10,0xdadada,{rt:.1})}
  if(h>40&&r()<.4){B.sign(ri(r,0,C.SIGNS.length-1),x,ty+3.5,z+td/2+.4,Math.min(tw,9),0);B.halo(x,ty+3.5,z+td/2+.6,Math.min(tw,9)*1.3,pickv(r,NEON),false,.4)}}
 /* ---- letreiro neon vertical (visível de longe) ---- */
 if(L.neon){const nc=pickv(r,NEON),f=pickv(r,[fs[0],fs[1]]),[nx,nz]=f,hn=nx?w/2:d/2,u=(r()-.5)*(nx?d:w)*.6,cx=x+nx*(hn+.55)+nz*u,cz=z+nz*(hn+.55)-nx*u,nh=Math.min(h*.6,22);
  B.box(M.metal,cx,5.5,cz,nx?.3:.5,nh,nz?.3:.5,0x25272b,{ao:1});glowBox(cx+nx*.2,5.5,cz+nz*.2,nx?.12:.3,nh,nz?.12:.3,nc,0);B.halo(cx+nx*.8,5.5+nh/2,cz+nz*.8,Math.min(nh,18)*.9,nc,false,.3)}
 if(L.tarp&&!pitched)B.quad(M.plain,[x-w/2-.4,h+.1,z-d/2],[x+w/2+.4,h+.1,z-d/2],[x+w/2+.4,h-.8,z+d/2+1],[x-w/2-.4,h-.8,z+d/2+1],pickv(r,[0x3a6a8a,0x8a3a3a,0x7a7a3a]));
 /* ---- detalhes de perto (LOD) ---- */
 const fp=(f,u,off,dep,wid)=>{const[nx,nz]=f,hn=nx?w/2:d/2;return[x+nx*(hn+off+dep/2)+nz*u,z+nz*(hn+off+dep/2)-nx*u,nx?dep:wid,nz?dep:wid]};
 const dbx=(mt,f,u,y,off,dep,wid,hh,col,o)=>{const[px,pz,ww,dd]=fp(f,u,off,dep,wid);D2.box(mt,px,y,pz,ww,hh,dd,col,Object.assign({ao:1},o))};
 const flen=f=>f[0]?d:w,b1=tiers[0][1];
 const dets=D=='ruins'?0:mob?.5:1;
 /* varandas */
 if(!L.slum&&(L.balc||D=='resid'||D=='hotel'||st==3)&&dets){let nb=0;for(let fi=L.par?2:0;fi<4&&nb<(mob?4:10);fi++){const f=fs[fi],fl=flen(f);if(fl<7)continue;for(let y=6.6;y<Math.min(b1-2,26)&&nb<12;y+=6.4){if(r()<.45)continue;const u=(r()-.5)*(fl-5),bw=2.6;nb++;
   dbx(M.metal,f,u,y,0,1.1,bw,.18,0x55575c);dbx(M.metal,f,u,y+.18,1.05,.06,bw,.9,0x4a4c52);dbx(M.metal,f,u-bw/2+.03,y+.18,0,1.1,.06,.9,0x4a4c52);dbx(M.metal,f,u+bw/2-.03,y+.18,0,1.1,.06,.9,0x4a4c52)}}}
 /* escada de incêndio */
 if((L.slum||D=='resid'||D=='industrial'||D=='market')&&b1>=8&&dets&&r()<.55){const f=fs[3],fl=flen(f),u=(r()-.5)*(fl-4),fh=Math.min(b1-1,22);
  for(let y=3.2,k=0;y<fh;y+=3.2,k++){dbx(M.metal,f,u,y,0,1.1,2.2,.12,0x2f3236);dbx(M.metal,f,u,y+.12,1.05,.05,2.2,.9,0x2f3236);
   const ua=u+(k%2?.9:-.9),ub=u-(k%2?.9:-.9),A=fp(f,ua,.5,0,0),B1=fp(f,ua,1.1,0,0),C1=fp(f,ub,1.1,0,0),E=fp(f,ub,.5,0,0),qa=[A[0],y,A[1]],qb=[B1[0],y,B1[1]],qc=[C1[0],y+3.2,C1[1]],qd=[E[0],y+3.2,E[1]];D2.quad(M.metal,qa,qb,qc,qd,0x2f3236);D2.quad(M.metal,qa,qd,qc,qb,0x2f3236)}}
 /* ar-condicionado e tubulações reais */
 if(dets){const na=Math.round((L.slum?5:3)*dets);for(let i=0;i<na;i++){const f=fs[r()*4|0],u=(r()-.5)*(flen(f)-2),y=4+r()*Math.max(1,Math.min(h-6,22));if(L.par&&(f===fs[0]||f===fs[1])&&y>5.2)continue;dbx(M.metal,f,u,y,0,.55,1.1,.7,0xc4c8cc);dbx(M.metal,f,u,y+.25,.5,.05,.8,.3,0x3a3e42)}
  if(h>8&&r()<.6){const f=fs[3],u=(r()-.5)*(flen(f)-2),[px,pz]=fp(f,u,.15,0,0);D2.cyl(M.metal,px,0,pz,.16,Math.min(h,34),6,pickv(r,[0x6a4a3a,0x4a5a4a,0x5a5e62]),{cap:false})}}
 /* porta + toldo nas faces da rua que não ganham vitrine */
 if(!L.sf&&!L.par&&dets&&w>=5&&d>=5){const f=fs[0],u=(r()-.5)*(flen(f)-4);dbx(M.metal,f,u,0,0,.2,1.6,2.6,pickv(r,[0x4a3a2c,0x2a3a4a,0x3a2a2a]),{ao:.9});dbx(M.plain,f,u,2.9,0,1.2,2.4,.12,pickv(r,[0x8a2a2a,0x2a5a7a,0x6a6a2a]));dbx(M.plain,f,u,0,.2,.3,2.2,.25,0x6a6a6a)}
 /* pixação, murais e estênceis (faces de trás sempre; faces da rua só em cima da vitrine) */
 if(dets&&F.gr){const ng=(L.slum?3:D=='industrial'||D=='resid'?2:1)+(r()<.4?1:0),okH=Math.min(h-2,26);
  for(let k=0;k<Math.round(ng*dets);k++){const fi=r()<.75?2+(r()*2|0):(r()*2|0),f=fs[fi],fl=flen(f);if(fl<6)continue;const tile=r()*16|0,tall=tile<6&&r()<.5&&h>14;
   let gw=tall?1.3:2.4+r()*2.6,gh=tall?gw*3.4:gw/2,y=tall?6+r()*Math.max(1,okH-gh-6):.8+r()*1.6;if(fi<2&&y<5.4&&!tall)y=5.6;if(y+gh>h-.6)continue;
   const u=(r()-.5)*(fl-gw-1.2),[nx,nz]=f,hn=nx?w/2:d/2,cx=x+nx*(hn+.035)+nz*u,cz=z+nz*(hn+.035)-nx*u,tx=nz*gw/2,tz=-nx*gw/2,u0=(tile%4)/4,v0=1-((tile>>2)+1)/4,u1=u0+.25,v1=v0+.25,
    q=tall?[u1,v0,u1,v1,u0,v1,u0,v0]:[u0,v0,u1,v0,u1,v1,u0,v1],cc=pickv(r,[0xffffff,0xf0f0f0,0xe0e0e0]);
   D2.quad(F.gr,[cx-tx,y,cz-tz],[cx+tx,y,cz+tz],[cx+tx,y+gh,cz+tz],[cx-tx,y+gh,cz-tz],cc,q)}}
 /* ---- colisão do corpo já feita pelo box() (1 por camada) ---- */
};
const ri=(r,a,b)=>a+(r()*(b-a+1)|0);
/* ------------- LOD de detalhes por chunk ------------- */
C.lodDetail=(c,ox,oz)=>{if(!c.B2)return;const g=new T.Group();c.B2.mesh(g,-22,-22);if(!g.children.length)return;const lod=new T.LOD();lod.position.set(ox+22,0,oz+22);lod.addLevel(g,0);lod.addLevel(new T.Object3D(),C.mob()?62:105);c.g.add(lod);c.B2=null};
})();
