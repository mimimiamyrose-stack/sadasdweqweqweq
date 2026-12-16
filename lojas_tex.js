/* MEGASTRUCTURE · lojas_tex.js — 100 vitrines + quartos de hotel desenhados em canvas */
(()=>{
const L=window.LOJAS={};
/* tipo, fundo, parede, cor do letreiro, estilo, nomes */
const TP=[
['mart','#dfe8e6','#c9d4d2','#1f9d55','shelf',['24 HORAS','MINI DROX','BOA NOITE','PARA JÁ','QUASE TUDO','KIOSKE 7','LUA CHEIA','CESTA CINZA','BARATEIRO','TEM SIM']],
['roupa','#ead9c6','#cdb89f','#b3202a','cloth',['TRAPO FINO','VESTE VIVA','FIO & CIA','MODA ATERRO','PONTO NU','GATO PRETO','BRECHÓ 9','CASACARIA','PASSO LARGO','PANO NOVO']],
['lava','#cfe6ee','#a9c8d4','#1967b3','wash',['LAVA RÁPIDO','BOLHA AZUL','ESPUMA','GIRA-GIRA','LIMPA TUDO','SABÃO & SOL','CICLO 40','TAMBOR','ÁGUA CLARA','LAVÔ SECÔ']],
['farma','#eef4f0','#d5e3da','#0c8a7a','shelf',['FARMA VIDA','BOTICA SUL','CURA JÁ','DROGA LUZ','ALÍVIO','PÍLULA','SANTA GAZE','VITA 24','ERVANÁRIO','PULSO']],
['comida','#f0d2a0','#b9774a','#c4480c','food',['BURRITO DO FIO','CALDO BOM','LÁMEN NOVE','PASTEL REAL','FRITO & CIA','MARMITA','PÃO QUENTE','GALETO 3','DOCE TURNO','CHAPA ACESA']],
['eletro','#2b3350','#1b2138','#6a3fd1','tv',['VOLTZ','CHIPARIA','TELA VIVA','CONSERTA TUDO','BYTE VELHO','SINAL','PIXEL BAR','RÁDIO ZECA','CABO & PLUG','NEON TEC']],
['livro','#c9a878','#7b5a3c','#6b3f1d','books',['PÁGINA SOLTA','SEBO DA SÉ','LETRA MIÚDA','PAPEL & PÓ','O ARQUIVO','GIBITECA','TINTA SECA','MARCA-PÁGINA','CADERNO','VERSO']],
['jogos','#2a1840','#190d2a','#d1267a','arcade',['FLIPER 99','FICHA EXTRA','GAME OVER','PLAY NOITE','ALAVANCA','BOTÃO','SUPER TURNO','PINGO','COMBO','LAN DROX']],
['barber','#d8cdbd','#8d8073','#20242c','salon',['NAVALHA','CORTE CERTO','BARBA & CIA','TESOURA','SALÃO LUZ','TOPETE','RÉGUA','ESPELHO','BIGODE','FRANJA']],
['flor','#cfe0c0','#8fae7e','#4c7a2e','plant',['BROTO','JARDIM SUJO','FOLHA VIVA','CACTO SÓ','PÉTALA','RAIZ','VERDE RARO','ORQUÍDEA','SEMENTE','MUSGO']]];
L.N=100;
const C=['#e5484d','#f5a524','#30a46c','#0090ff','#8e4ec6','#f76b15','#f2f2f2','#e93d82','#ffe629','#12a594'];
L.shop=(id,sc)=>{
 const[tp,bg,wl,sg,st,nm]=TP[id/10|0],r=rng(7000+id*31),P=()=>C[r()*C.length|0],name=nm[id%10];
 const cv=document.createElement('canvas');cv.width=512*sc;cv.height=768*sc;const x=cv.getContext('2d');x.scale(sc,sc);
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},O=(c,a,b,q)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,q,0,7);x.fill()};
 const T_=(t,a,b,s,c,mw)=>{x.fillStyle=c;x.font='bold '+s+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,a,b,mw||460)};
 const person=(a,b,c)=>{O('#c99a78',a,b-92,13);R(c,a-19,b-78,38,48);R('#2a2a33',a-14,b-30,11,30);R('#2a2a33',a+3,b-30,11,30)};
 /* camada 1: parede do fundo (y 0..256) */
 R(bg,0,0,512,256);for(let i=0;i<5;i++)R('#fffbe8',30+i*100,10,60,8);
 if(st=='shelf'||st=='books'||st=='food'){for(let j=0;j<4;j++){R('#5a4636',20,78+j*46,472,6);for(let a=24;a<482;){const w=st=='books'?6+r()*9:14+r()*22,h=18+r()*20;R(P(),a,78+j*46-h,w,h);if(st!='books')R('#fff9',a+2,78+j*46-h*.6,w-4,5);a+=w+2}}
  if(st=='food'){R('#222',80,28,352,62);for(let i=0;i<4;i++){R(P(),92+i*86,34,72,34);R('#fff',96+i*86,75,60,5)}}}
 else if(st=='cloth'){for(let j=0;j<2;j++){R('#666',20,70+j*92,472,4);for(let a=30;a<470;a+=26){const c=P();R(c,a,74+j*92,20,48+r()*22);R('#0003',a+9,74+j*92,2,40)}}}
 else if(st=='wash'){for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=22+i*80,b=44+j*104;R('#e9eef0',a,b,70,96);R('#8a9aa2',a+6,b+5,58,12);O('#56656d',a+35,b+58,29);O(r()<.5?P():'#9fd8ee',a+35,b+58,22);O('#fff6',a+27,b+49,7)}}
 else if(st=='tv'||st=='arcade'){for(let j=0;j<3;j++)for(let i=0;i<5;i++){const a=28+i*94,b=34+j*72;R('#0a0a10',a,b,82,62);R(P(),a+5,b+5,72,46);R('#fff8',a+10+r()*40,b+12+r()*24,18,8)}}
 else if(st=='salon'){for(let i=0;i<3;i++){const a=45+i*155;R('#5a4636',a,40,112,150);R('#bfe3ee',a+8,48,96,134);R('#fff7',a+20,48,14,134)}}
 else{for(let i=0;i<60;i++)O(r()<.75?['#2f7d3a','#4c9a44','#1f5f33'][r()*3|0]:P(),20+r()*472,50+r()*180,8+r()*20)}
 /* camada 2: meio da loja, transparente (y 256..512) */
 x.save();x.translate(0,256);
 if(st=='cloth'){for(const a of[90,200,330,430])person(a+r()*20,250,P())}
 else if(st=='wash'){person(150+r()*200,250,P());R('#6a7a82',330,210,130,14);R('#445',340,224,10,30);R('#445',440,224,10,30);R(P(),360,184,46,28)}
 else if(st=='salon'){for(const a of[130,370]){R('#7a2a2a',a-28,150,56,70);R('#999',a-7,220,14,36);person(a,240,'#e8e8e8')}}
 else if(st=='arcade'){for(const a of[80,190,330,440]){R(P(),a-32,100,64,156);R('#101018',a-25,112,50,44);R(P(),a-20,118,40,30)}person(260,250,P())}
 else if(st=='plant'){for(let a=50;a<490;a+=75){R('#a6603a',a-20,218,40,38);for(let i=0;i<7;i++)O('#3c8a3c',a-22+r()*44,160+r()*55,13)}}
 else{R('#6b4a32',60,190,230,66);R('#d8c4a0',52,182,246,10);person(120+r()*100,190,sg);for(let i=0;i<6;i++)R(P(),190+i*16,166,12,16);R(wl,350,110,120,146);for(let j=0;j<3;j++)for(let i=0;i<5;i++)R(P(),358+i*22,122+j*44,17,28)}
 x.restore();
 /* camada 3: fachada de vidro (y 512..768) */
 x.translate(0,512);
 R(sg,0,0,512,58);R('#fff',0,58,512,4);T_(name,256,31,38,'#fff');
 const fr='#23252a';R(fr,0,62,10,194);R(fr,502,62,10,194);R(fr,0,238,512,18);
 const door=id%3*176+40;R(fr,door,66,7,190);R(fr,door+92,66,7,190);R(fr,door,66,99,8);R('#ddd',door+78,150,6,36);R(fr,(door+260)%440+30,62,5,180);
 x.fillStyle='#ffffff18';for(const a of[60,330]){x.beginPath();x.moveTo(a,238);x.lineTo(a+80,62);x.lineTo(a+120,62);x.lineTo(a+40,238);x.fill()}
 R('#111',door+22,88,56,24);T_('ABERTO',door+50,101,13,'#6f6');
 const tags=['-30%','OFERTA','NOVO','FIADO NÃO','2x1','PROMO'];for(let i=0;i<1+(r()*3|0);i++){const a=(door+130+i*105)%420+45,b=165+r()*50;R(P(),a-32,b-13,64,26);T_(tags[r()*6|0],a,b,14,'#111',60)}
 if(r()<.4)for(let a=0;a<512;a+=32){R(a%64?'#fff':sg,a,62,32,22);O(a%64?'#fff':sg,a+16,84,16)}
 const t=new T.CanvasTexture(cv);t.anisotropy=4;return{t,wall:new T.Color(wl),sign:new T.Color(sg)}};
/* quartos: atlas 4x2, linha de cima = fundo, linha de baixo = móveis transparentes */
L.rooms=()=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d'),r=rng(555);
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 ['#d8b48a','#a8b8c8','#c89aa0','#b8c4a0','#d8c8a8','#8a8ab0','#c8a070','#9ab8b0'].forEach((w,i)=>{const a=(i%4)*256,b=(i/4|0)*128;
  R(w,a,b,256,128);R('#0002',a,b+100,256,28);R('#6a4a32',a+30+r()*30,b+25,50,36);R(['#48a','#a54','#596'][i%3],a+36+r()*20,b+31,38,24);R('#5a3a28',a+170,b+28,55,100);R('#d8b040',a+180,b+78,5,9);R('#fff3b0',a+105+r()*30,b+20,22,16)});
 for(let i=0;i<8;i++){const a=(i%4)*256,b=256+(i/4|0)*128,bx=a+20+r()*80;R('#5a3a28',bx,b+62,12,66);R('#eee',bx+12,b+86,130,22);R(['#a33','#36a','#575','#85a','#b83'][i%5],bx+45,b+84,100,30);R('#fff',bx+16,b+78,30,12);
  R('#444',a+215,b+70,4,58);R('#ffe9a0',a+202,b+52,30,22);if(i%3==0){R('#222',bx+168,b+38,22,20);R('#c99a78',bx+171,b+22,16,16);R('#335',bx+168,b+56,22,72)}}
 return new T.CanvasTexture(cv)};
})();
