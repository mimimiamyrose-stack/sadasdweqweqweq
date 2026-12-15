/* MENU NOVO · MEGASTRUCTURE
   Intro: créditos ("Ellen G., Alex F. - apresenta:") -> letras do título caem -> título vai pro canto -> menu entra.
   Clique / toque / qualquer tecla = pula a intro inteira.
   Os botões do menu novo apenas "apertam" os botões originais do jogo (#go, #newg, #bwd...), então nada do jogo muda.
   Instalar: coloque este arquivo ao lado do index.html e adicione, antes do </body>:
       <script src="menu_novo.js"></script>
   Desligar a intro (menu direto):  window.MENU_NOVO_INTRO = false;  (antes de carregar este arquivo)  */
(function () {
  'use strict';

  /* ===================== CONFIG (mexa aqui) ===================== */
  var TXT = {
    nomes: 'Ellen G., Alex F.',
    apresenta: 'apresenta:',
    titulo: 'MEGASTRUCTURE',
    sub: 'ATERRO · ÚLTIMO ANDAR DA MEGAESTRUTURA',
    cap: 'CIDADE INFINITA · 120 MISSÕES · VOZES · CARROS · MAPA VIVO'
  };
  var TIME = {            // milissegundos desde o início
    credOut: 3000,        // créditos somem, fundo aparece
    fall: 3300,           // letras começam a cair
    sub: 5700,            // subtítulo e linha aparecem
    move: 7000,           // título vai pro canto
    menu: 7500,           // opções do menu entram
    done: 8800            // fim
  };
  var ITEMS = [           // [id do botão original do jogo, texto, destaque]
    ['go', 'JOGAR', 1],
    ['newg', 'NOVO JOGO'],
    ['bwd', 'PERSONAGEM'],
    ['bcls', 'CLASSE'],
    ['bcfg', 'CONFIGURAÇÕES'],
    ['bmp', 'MULTIPLAYER'],
    ['bhelp', 'COMO JOGAR']
  ];
  var STAGGER = 85;       // atraso entre as letras caindo

  /* ===================== utilidades ===================== */
  var $ = function (i) { return document.getElementById(i); };
  var touch = 'ontouchstart' in window;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTRO = window.MENU_NOVO_INTRO !== false && !reduced;

  function vis() {
    var o = $('ov'), h = $('s-home');
    if (!o || !h) return false;
    return getComputedStyle(o).display !== 'none' && getComputedStyle(h).display !== 'none';
  }

  /* ===================== CSS ===================== */
  var css = '' +
  '#nm{position:fixed;inset:0;z-index:8;display:none;overflow:hidden;background:#05070a;font-family:monospace;color:#cfe4e8;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
  '#nm.on{display:block}' +
  '#nm canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.4s}' +
  '#nm.bg canvas{opacity:1}' +
  '#nm .vg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,#000c 100%),linear-gradient(0deg,#000d 0,transparent 38%),linear-gradient(90deg,#000a 0,transparent 55%)}' +
  /* créditos */
  '#nm .cred{position:absolute;inset:0;z-index:6;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transition:opacity .7s}' +
  '#nm .cred.out{opacity:0;pointer-events:none}' +
  '#nm .cred b{display:block;font:300 clamp(18px,4.6vmin,44px) monospace;letter-spacing:.3em;color:#efe9da;text-shadow:0 0 24px #35e8ff55;opacity:0;animation:nmIn 1.1s ease-out .3s forwards;padding:0 .3em 0 0}' +
  '#nm .cred u{display:block;height:2px;width:0;margin:2.2vmin 0;background:linear-gradient(90deg,#35e8ff,#ff3ea5);box-shadow:0 0 10px #35e8ff;animation:nmLn 1.2s ease-out .9s forwards;text-decoration:none}' +
  '#nm .cred i{display:block;font:300 italic clamp(13px,2.8vmin,26px) monospace;letter-spacing:.34em;color:#9fb6c0;opacity:0;animation:nmIn 1s ease-out 1.3s forwards;padding:0 .34em 0 0}' +
  '@keyframes nmIn{from{opacity:0;transform:translateY(10px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}' +
  '@keyframes nmLn{to{width:min(46vw,380px)}}' +
  /* logo */
  '#nm .lg{position:absolute;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg) scale(1);white-space:nowrap;text-align:center;' +
    'transition:left 1.1s cubic-bezier(.65,0,.35,1),top 1.1s cubic-bezier(.65,0,.35,1),transform 1.1s cubic-bezier(.65,0,.35,1)}' +
  '#nm.mv .lg{left:var(--cx);top:var(--cy);transform:translate(-50%,-50%) rotate(-3deg) scale(var(--s))}' +
  '#nm .lg .in{display:inline-block}' +
  '#nm .lg .in.sk{animation:nmShake .38s ease-out}' +
  '@keyframes nmShake{0%{transform:translate(0,0)}20%{transform:translate(-5px,6px)}40%{transform:translate(4px,-3px)}60%{transform:translate(-2px,2px)}100%{transform:none}}' +
  '#nm .lg .w{display:flex;justify-content:center;font:900 min(7.4vw,15vh,108px)/1.05 "Arial Black","Segoe UI Black",Impact,sans-serif;letter-spacing:.01em}' +
  '#nm .lg .w span{display:inline-block;opacity:0;transform:rotate(var(--r1))}' +
  '#nm.fall .lg .w span{animation:nmFall 1.2s both;animation-delay:calc(var(--i)*' + STAGGER + 'ms)}' +
  '@keyframes nmFall{' +
    '0%{transform:translateY(-125vh) rotate(var(--r0));opacity:1;animation-timing-function:cubic-bezier(.5,0,1,.6)}' +
    '52%{transform:translateY(0) rotate(var(--r1));opacity:1;animation-timing-function:cubic-bezier(0,.4,.5,1)}' +
    '66%{transform:translateY(-5vmin) rotate(calc(var(--r1)*.6));opacity:1;animation-timing-function:cubic-bezier(.5,0,1,.6)}' +
    '80%{transform:translateY(0) rotate(var(--r1));opacity:1;animation-timing-function:cubic-bezier(0,.4,.5,1)}' +
    '90%{transform:translateY(-1.2vmin) rotate(var(--r1));opacity:1;animation-timing-function:cubic-bezier(.5,0,1,.6)}' +
    '100%{transform:translateY(0) rotate(var(--r1));opacity:1}}' +
  '#nm.fin .lg .w span{animation:none;opacity:1}' +
  '#nm .lg .ln{height:3px;width:0;margin:1.4vmin auto 0;background:linear-gradient(90deg,#35e8ff,#ff3ea5);box-shadow:0 0 12px #35e8ff;transition:width 1s ease-out}' +
  '#nm.sub .lg .ln{width:100%}' +
  '#nm .lg .sb{margin-top:1.2vmin;font:300 min(1.9vw,3.3vh,22px) monospace;letter-spacing:.42em;color:#9fd8e6;text-shadow:0 0 14px #35e8ff88;opacity:0;transition:opacity .9s;padding-left:.42em}' +
  '#nm.sub .lg .sb{opacity:1}' +
  /* menu */
  '#nm .mn{position:absolute;z-index:4;left:calc(4vw + env(safe-area-inset-left,0px));top:var(--mt,42vh);bottom:9vh;width:min(86vw,430px);overflow-y:auto;overflow-x:hidden;scrollbar-width:none;padding:4px 0;pointer-events:none}' +
  '#nm .mn::-webkit-scrollbar{display:none}' +
  '#nm.mnu .mn{pointer-events:auto}' +
  '#nm.guard .mn{pointer-events:none}' +
  '#nm .mn button{display:block;position:relative;width:100%;margin:0 0 6px;padding:11px 16px 11px 20px;min-height:44px;text-align:left;white-space:normal;' +
    'font:600 clamp(13px,2.5vmin,20px) monospace;letter-spacing:.2em;text-transform:uppercase;color:#cfe4e8;' +
    'background:linear-gradient(90deg,#0a1218d0,#0a121800);border:0;border-left:3px solid #35e8ff55;cursor:pointer;opacity:0;' +
    'transition:border-color .2s,color .2s,background .2s,padding .2s,text-shadow .2s}' +
  '#nm.mnu .mn button{animation:nmSlide .55s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--k)*90ms)}' +
  '@keyframes nmSlide{from{opacity:0;transform:translateX(-44px)}to{opacity:1;transform:none}}' +
  '#nm.fin .mn button{animation:none;opacity:1}' +
  '#nm .mn button.pri{border-left-color:#ff3ea5;color:#fff}' +
  '#nm .mn button:hover,#nm .mn button.sel{color:#fff;border-left-color:#ff3ea5;background:linear-gradient(90deg,#35e8ff38,#35e8ff00);text-shadow:0 0 14px #35e8ff;padding-left:32px}' +
  '#nm .mn button.sel::before,#nm .mn button:hover::before{content:"\\25B8";position:absolute;left:10px;color:#35e8ff}' +
  '#nm .mn button small{display:inline-block;margin-left:.8em;font-size:.78em;letter-spacing:.12em;color:#ff7fc2;text-shadow:none}' +
  /* rodapé */
  '#nm .cap{position:absolute;z-index:4;left:calc(4vw + env(safe-area-inset-left,0px));right:4vw;bottom:calc(3.2vh + env(safe-area-inset-bottom,0px));font-size:clamp(9px,1.5vmin,12px);letter-spacing:.25em;color:#ffffff80;opacity:0;transition:opacity 1s .4s}' +
  '#nm.mnu .cap{opacity:1}' +
  '#nm .ver{position:absolute;z-index:4;right:12px;bottom:calc(8px + env(safe-area-inset-bottom,0px));font-size:11px;letter-spacing:1px;color:#fff;opacity:.4;pointer-events:none}' +
  /* pular sem animação */
  '#nm.nt .cred,#nm.nt canvas,#nm.nt .lg,#nm.nt .lg .ln,#nm.nt .lg .sb{transition:none!important}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ===================== DOM ===================== */
  var nm = document.createElement('div');
  nm.id = 'nm';
  nm.innerHTML =
    '<canvas></canvas><div class="vg"></div>' +
    '<div class="lg"><div class="in"><div class="w"></div><div class="ln"></div><div class="sb"></div></div></div>' +
    '<div class="mn"></div><div class="cap"></div><div class="ver"></div>' +
    '<div class="cred"><b></b><u></u><i></i></div>';
  document.body.appendChild(nm);

  var q = function (s) { return nm.querySelector(s); };
  var cv = q('canvas'), lg = q('.lg'), inEl = q('.in'), wEl = q('.w'), mn = q('.mn'), cred = q('.cred');
  q('.cred b').textContent = TXT.nomes;
  q('.cred i').textContent = TXT.apresenta;
  q('.sb').textContent = TXT.sub;
  q('.cap').textContent = TXT.cap;
  if (window.MEGA_VERSAO) q('.ver').textContent = window.MEGA_VERSAO;

  /* letras do título (cada uma com cor, extrusão e inclinação próprias) */
  (function () {
    var s = TXT.titulo, n = s.length, i, h, sh, e, k, sp;
    for (i = 0; i < n; i++) {
      h = Math.round(188 + (338 - 188) * i / Math.max(1, n - 1));
      sh = '';
      for (k = 1; k <= 7; k++) sh += '0 ' + k + 'px 0 #0b1016,';
      sh += '0 10px 16px #000b,0 0 28px hsla(' + h + ',100%,60%,.5)';
      sp = document.createElement('span');
      sp.textContent = s.charAt(i);
      sp.style.cssText = 'color:hsl(' + h + ' 100% 62%);text-shadow:' + sh + ';' +
        '--i:' + i + ';--r0:' + ((Math.random() * 80 - 40) | 0) + 'deg;--r1:' + ((i % 2 ? 1 : -1) * (0.8 + Math.random() * 1.8)).toFixed(2) + 'deg';
      wEl.appendChild(sp);
    }
  })();

  /* botões do menu = atalhos pros botões originais */
  var btns = [], sel = 0;
  ITEMS.forEach(function (it, idx) {
    var real = $(it[0]);
    if (!real) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--k', btns.length);
    b.appendChild(document.createTextNode(it[1]));
    if (it[0] === 'bcls') { var sm = document.createElement('small'); b.appendChild(sm); b._sm = sm; }
    if (it[2]) b.className = 'pri';
    b.onclick = function () { real.click(); };
    b.onmouseenter = function () { setSel(btns.indexOf(b)); };
    mn.appendChild(b);
    btns.push(b);
  });
  function setSel(i) {
    if (!btns.length) return;
    sel = (i + btns.length) % btns.length;
    btns.forEach(function (b, k) { b.classList.toggle('sel', k === sel); });
  }
  function refreshLabels() {
    var c = $('clname');
    btns.forEach(function (b) { if (b._sm && c) b._sm.textContent = c.textContent ? '· ' + c.textContent : ''; });
  }

  /* ===================== fundo animado (cidade + chuva) ===================== */
  var ctx = cv.getContext && cv.getContext('2d'), layers = [], drops = [], W = 0, H = 0, raf = 0, last = 0, scroll = [0, 0, 0];
  var SPEED = [5, 11, 22];

  function rng(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function buildBG() {
    if (!ctx) return;
    W = cv.width = Math.max(2, innerWidth); H = cv.height = Math.max(2, innerHeight);
    layers = [];
    var defs = [
      { base: .80, hmin: .12, hmax: .34, wmin: 40, wmax: 110, col: '#0b1823', win: 'rgba(120,200,220,.35)', dens: .10, neon: 0 },
      { base: .88, hmin: .20, hmax: .52, wmin: 56, wmax: 140, col: '#070f18', win: 'rgba(255,190,110,.55)', dens: .16, neon: 2 },
      { base: 1.0, hmin: .32, hmax: .78, wmin: 80, wmax: 190, col: '#04080d', win: 'rgba(255,170,90,.8)', dens: .20, neon: 4 }
    ];
    defs.forEach(function (d, li) {
      var r = rng(777 + li * 31), sw = W * 1.5 + 400, c = document.createElement('canvas'), x = c.getContext('2d'), px = 0, bw, bh, bx, by, wx, wy, on;
      c.width = sw; c.height = H;
      while (px < sw) {
        bw = d.wmin + r() * (d.wmax - d.wmin);
        bh = H * (d.hmin + r() * (d.hmax - d.hmin));
        by = H * d.base - bh;
        x.fillStyle = d.col; x.fillRect(px, by, bw, H);
        for (wy = by + 14; wy < H * d.base - 8; wy += 15) {
          for (wx = px + 8; wx < px + bw - 10; wx += 13) {
            if (r() < d.dens) { x.fillStyle = r() < .12 ? 'rgba(255,62,165,.75)' : r() < .3 ? 'rgba(53,232,255,.6)' : d.win; x.fillRect(wx, wy, 5, 7); }
          }
        }
        if (d.neon && r() < .22) {
          on = r() < .5 ? '#ff3ea5' : '#35e8ff';
          x.save(); x.shadowColor = on; x.shadowBlur = 18; x.fillStyle = on;
          if (r() < .5) x.fillRect(px + bw * .2, by + 18 + r() * bh * .4, 3, 20 + r() * 40); else x.fillRect(px + 6, by + 8, bw - 12, 3);
          x.restore();
        }
        px += bw + (r() < .3 ? 6 + r() * 20 : 0);
      }
      layers.push(c);
    });
    var N = touch ? 70 : 150;
    drops = [];
    for (var i = 0; i < N; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 16, v: 520 + Math.random() * 380 });
  }

  function frame(t) {
    raf = 0;
    if (!nm.classList.contains('on') || document.hidden) return;
    var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05070a'); g.addColorStop(.35, '#0b1a26'); g.addColorStop(.75, '#2a1230'); g.addColorStop(1, '#120912');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * .3, H * .35, 0, W * .3, H * .35, W * .45);
    rg.addColorStop(0, 'rgba(53,232,255,.16)'); rg.addColorStop(1, 'rgba(53,232,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(W * .78, H * .5, 0, W * .78, H * .5, W * .4);
    rg.addColorStop(0, 'rgba(255,62,165,.16)'); rg.addColorStop(1, 'rgba(255,62,165,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    for (var l = 0; l < layers.length; l++) {
      var sw = layers[l].width, off = (scroll[l] = (scroll[l] + SPEED[l] * dt) % sw);
      ctx.drawImage(layers[l], -off, 0);
      if (sw - off < W) ctx.drawImage(layers[l], sw - off, 0);
      if (l < 2) { var f = ctx.createLinearGradient(0, H * .6, 0, H); f.addColorStop(0, 'rgba(20,28,40,0)'); f.addColorStop(1, 'rgba(24,18,34,.5)'); ctx.fillStyle = f; ctx.fillRect(0, H * .6, W, H * .4); }
    }
    ctx.strokeStyle = 'rgba(155,184,200,.32)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i]; d.y += d.v * dt; d.x -= d.v * dt * .12;
      if (d.y > H) { d.y = -d.l; d.x = Math.random() * (W + 120); }
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .12, d.y - d.l);
    }
    ctx.stroke();
    raf = requestAnimationFrame(frame);
  }
  function startBG() { if (!ctx) return; buildBG(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stopBG() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && nm.classList.contains('on') && !raf && ctx) { last = performance.now(); raf = requestAnimationFrame(frame); } });

  /* ===================== posição do título no canto ===================== */
  function layout() {
    var w = lg.offsetWidth || 1, h = lg.offsetHeight || 1;
    var tw = Math.max(150, Math.min(innerWidth * .46, 400)), s = Math.min(1, tw / w);
    var m = Math.max(14, innerWidth * .035), top = parseFloat(getComputedStyle(document.documentElement).paddingTop) || 0;
    var cx = m + w * s / 2, cy = m + top + h * s / 2;
    nm.style.setProperty('--s', s.toFixed(3));
    nm.style.setProperty('--cx', cx.toFixed(1) + 'px');
    nm.style.setProperty('--cy', cy.toFixed(1) + 'px');
    nm.style.setProperty('--mt', (cy + h * s / 2 + Math.max(18, innerHeight * .05)).toFixed(1) + 'px');
  }
  window.addEventListener('resize', function () { if (nm.classList.contains('on')) { layout(); if (ctx) { buildBG(); } } });

  /* ===================== sequência da intro ===================== */
  var timers = [], introDone = false, played = false, guardT = 0;
  function T_(f, ms) { timers.push(setTimeout(f, ms)); }
  function clearT() { timers.forEach(clearTimeout); timers = []; }

  function finish(instant) {
    clearT();
    if (instant) nm.classList.add('nt');
    layout();
    nm.classList.add('bg', 'fall', 'sub', 'mv', 'mnu', 'fin');
    cred.classList.add('out');
    introDone = true;
    if (instant) {
      nm.classList.add('guard');            // evita apertar um botão sem querer com o clique que pulou
      clearTimeout(guardT);
      guardT = setTimeout(function () { nm.classList.remove('guard'); }, 450);
      setTimeout(function () { nm.classList.remove('nt'); }, 80);
    }
    setSel(sel);
    refreshLabels();
  }

  function runIntro() {
    introDone = false;
    var land = TIME.fall + (TXT.titulo.length - 1) * STAGGER + 650;
    T_(function () { nm.classList.add('bg'); cred.classList.add('out'); }, TIME.credOut);
    T_(function () { nm.classList.add('fall'); }, TIME.fall);
    T_(function () { inEl.classList.add('sk'); }, land);
    T_(function () { inEl.classList.remove('sk'); }, land + 420);
    T_(function () { nm.classList.add('sub'); }, TIME.sub);
    T_(function () { layout(); nm.classList.add('mv'); }, TIME.move);
    T_(function () { nm.classList.add('mnu'); setSel(0); refreshLabels(); }, TIME.menu);
    T_(function () { finish(false); }, TIME.done);
  }

  /* pular: clique / toque / qualquer tecla enquanto a intro roda */
  function skip(e) {
    if (introDone || !nm.classList.contains('on')) return;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    finish(true);
  }
  nm.addEventListener('pointerdown', skip, true);
  nm.addEventListener('click', function (e) { if (!introDone) { e.preventDefault(); e.stopPropagation(); } }, true);
  window.addEventListener('keydown', function (e) {
    if (!nm.classList.contains('on')) return;
    if (!introDone) { skip(e); return; }
    if (!btns.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(sel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(sel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); btns[sel].click(); }
  }, true);

  /* ===================== mostrar / esconder junto com o menu original ===================== */
  function show() {
    if (nm.classList.contains('on')) return;
    nm.classList.add('on');
    layout();
    startBG();
    if (!played && INTRO) { played = true; runIntro(); }
    else { played = true; finish(true); }
  }
  function hide() {
    if (!nm.classList.contains('on')) return;
    if (!introDone) finish(true);
    nm.classList.remove('on');
    stopBG();
  }
  function sync() { if (vis()) show(); else hide(); }

  var ov = $('ov'), home = $('s-home');
  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    if (ov) mo.observe(ov, { attributes: true, attributeFilter: ['style', 'class'] });
    if (home) mo.observe(home, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  setInterval(function () { sync(); if (nm.classList.contains('on') && introDone) refreshLabels(); }, 300);
  sync();
})();
