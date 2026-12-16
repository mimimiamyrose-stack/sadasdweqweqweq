/* MEGASTRUCTURE · hud.js — HUD de gameplay novo e leve. Só escreve na tela quando algo muda. */
(function(){
const css=document.createElement('style');css.textContent=`
/* HUD antigo (o ☰, os controles de toque, a mira, o chat e o aviso de interação continuam) */
#stat,#hud,#qt,#xpb,#wp3,#dname,#toasts,#helm>svg{display:none!important}
#nh{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);transform:translateX(-50%) scale(var(--s,1));transform-origin:bottom center;z-index:2;display:none;gap:3px;pointer-events:none;font:bold 11px monospace;color:#fff;letter-spacing:1px}
#nh>div{background:#000a;padding:5px 10px;height:50px;box-sizing:border-box;text-align:center}
#nh b{display:block;font-size:25px;line-height:28px;white-space:nowrap}#nh small{font-size:11px;color:#888}
#nhw{width:86px}#nha{width:48px}#nh svg{display:block;margin:2px auto 0;width:100%;height:26px}
#nhh b{color:#3dff5a}#nhh.low b{color:#ff4a3a}#nhs b{color:#35e8ff}
#ns{position:fixed;right:calc(env(safe-area-inset-right,0px) + 10px);top:26%;z-index:2;display:none;width:170px;padding:10px 12px;background:#000a;pointer-events:none;font-family:Impact,'Arial Narrow',sans-serif;color:#fff;transform-origin:right top;transform:scale(var(--s,1))}
#ns div{font-size:21px;font-style:italic;white-space:nowrap}#ns em{color:#ff3a2f;font-size:30px;margin-right:2px}
#ns i{display:block;height:5px;background:#fff;margin:6px 0;transform-origin:left}
#ns span{font:bold 12px monospace;color:#9ae8ff}`;
document.head.appendChild(css);

/* ---------- ícones (traçado em blocos, mesma linguagem do HUD) ---------- */
const P_={
 fist:'M14 8h6V5h6v3h6V6h6v3h6v13l-5 7H19l-5-7z',
 pis:'M12 8h38v8H32l-4 4v10h-9l3-14h-10z',
 smg:'M8 9h44v8h-6v13h-7V17h-9v8h-8v-8H8z',
 rif:'M2 12h12V9h30v3h18v4H40v3l4 10h-8l-5-12h-8l-4 8h-7l2-8H2z',
 sg:'M2 10h58v4H34v3h20v5H32l-6-4-8 10H6l8-12H2z',
 can:'M6 8h38V5h14v20H44v-3H28l-3 8h-9l2-8H6z',
 snp:'M2 14h16V6h20v5H28v3h34v3H36l-2 4h-9l-5 9h-7l3-11H2z',
 burst:'M8 7h42v4H8zm0 7h48v4H8zm0 7h30v4H28l-4 7h-8l3-7H8z',
 orb:'M6 11h30v10H24l-3 9h-9l3-9H6zM48 7a9 9 0 110 18 9 9 0 110-18z',
 rep:'M10 7h44v6H10zm0 9h44v6H28l-3 8h-9l2-8h-8z',
 crush:'M10 5h24v4h22v7H34v3h22v7H30l-3 5h-10l2-8h-9z',
 kat:'M4 26l8-8 3 3 39-19 6 0-4 6-39 17 3 3-8 4z',
 mar:'M36 2l20 9-6 12-7-3-30 12-4-7 29-15-6-3z',
 foi:'M6 28L40 6 24 8 34 2h18l8 14-10-7L11 32z',
 por:'M4 24l14-6 22-14 16 4 2 10-16 4-22 6-12 4z',
 claw:'M10 30L26 4h5L19 30zm14 0L40 4h5L33 30zm14 0L54 4h5L47 30z',
 chi:'M4 27h12v-6H4zm12-5C24 4 40 4 40 16s14 12 20-6c-2 24-28 26-27 6 0-9-9-6-14 8z',
 lpa:'M4 9h40V5h16v22H44v-4H30l-3 8h-9l2-8H4zm44 1v12h8V10z'};
const TYPES=['pis','smg','rif','sg','can','snp','burst','orb','rep','crush','kat','mar','foi','por'];
const SPEC={201:'kat',202:'claw',210:'kat',211:'foi',212:'can',213:'chi',214:'mar',215:'lpa'};
const key=id=>id<200?TYPES[id/11|0]:id==200?(smode?'rif':'kat'):SPEC[id]||'lpa';
const svg=(k,c)=>'<svg viewBox="0 0 64 34"><path fill="'+c+'" fill-rule="evenodd" d="'+P_[k]+'"/></svg>';

const mk=(id,html)=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;document.body.appendChild(e);return e};
const nh=mk('nh','<div id="nhh">HEALTH<b></b></div><div id="nhw">WEAPON<span></span></div><div id="nhs">STAMINA<b></b></div><div id="nha">ARM<span></span></div>');
const ns=mk('ns','<div></div><i></i><span></span>');
const $q=s=>nh.querySelector(s),hb=$q('#nhh b'),hh=$q('#nhh'),sb=$q('#nhs b'),wb=$q('#nhw span'),ab=$q('#nha span');
const bar=ns.querySelector('i'),title=ns.querySelector('div'),count=ns.querySelector('span');
const last={},put=(k,v,f)=>{if(last[k]!==v){last[k]=v;f(v)}};

/* ---------- sequência de abates: só a partir de 3 ---------- */
const WIN=4000,RANK=[[20,'SSS','EM FIM'],[14,'SS','INISTRO'],[10,'S','ANGRENTO'],[7,'A','RRASADOR'],[5,'B','RUTAL'],[3,'C','HACINA']];
let prev=null,n=0,end=0;

setInterval(()=>{
 const C=window.CITY||CITY,play=document.body.classList.contains('play')&&!C.cin&&!C.menuOpen&&!editing&&P.hp>0;
 put('on',play,v=>nh.style.display=v?'flex':'none');
 put('s',Math.min(1,Math.max(.7,innerWidth/900)),v=>{nh.style.setProperty('--s',v);ns.style.setProperty('--s',v)});
 if(CFG.hero){CFG.hero=0;applyCfg()} /* não desenha o boneco 3D escondido */
 const now=performance.now();
 if(prev===null||!started){prev=kills}
 else if(kills>prev){const d=kills-prev;if(d<8){n=(now<end?n:0)+d;end=now+WIN}prev=kills}
 else prev=kills;
 if(now>=end||P.hp<=0)n=0;
 const r=RANK.find(x=>n>=x[0]);
 put('sv',!!(r&&play),v=>ns.style.display=v?'block':'none');
 if(r){put('n',n,()=>{title.innerHTML='<em>'+r[1]+'</em>'+r[2];count.textContent='SEQUÊNCIA: '+n+'x'});bar.style.transform='scaleX('+Math.max(0,(end-now)/WIN)+')'}
 if(!play)return;
 const hp=Math.ceil(Math.max(0,P.hp)),max=MH();
 put('hp',hp+'/'+max,()=>{hb.innerHTML=hp+'<small>/'+max+'</small>';hh.className=hp<max*.3?'low':''});
 put('st',(3*(1-Math.min(1,Math.max(0,dcd-now/1000)/1.2))).toFixed(2),v=>sb.textContent=v);
 const id=bare?null:inv[cur],melee=id!=null&&!!WS(id).m,k=id==null?'':key(id);
 put('w',melee?'':k,v=>wb.innerHTML=v?svg(v,'#3dff5a'):'');
 put('a',melee?k:'fist',v=>ab.innerHTML=svg(v,'#35e8ff'));
},100);
})();
