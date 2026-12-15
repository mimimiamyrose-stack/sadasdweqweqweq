/* FIX CIDADE: tira o "preto" das estruturas.
   Causa: os materiais da cidade usam metalness alto (metal .75, plain .35...) e o jogo
   não tem mapa de ambiente, então o metal não reflete nada e fica preto.
   Também protege contra peças sem cor e clareia cores quase pretas das estruturas grandes. */
(function () {
  if (typeof CITY === 'undefined') return;
  var MAXMET = 0.12, COR_PADRAO = 0x8a8a88;

  function ajusta(m) {
    if (m && m.isMeshStandardMaterial && m.metalness > MAXMET) {
      m.metalness = MAXMET;
      if (m.roughness < 0.7) m.roughness = 0.7;
    }
  }
  var orig = CITY.mats;
  if (typeof orig === 'function') {
    CITY.mats = function () {
      var M = orig.apply(this, arguments);
      if (M && !M.__fixCidade) {
        M.__fixCidade = true;
        for (var k in M) { var x = M[k]; if (Array.isArray(x)) x.forEach(ajusta); else ajusta(x); }
      }
      return M;
    };
  }

  var B = CITY.Bat && CITY.Bat.prototype;
  if (B) {
    var ok = function (c) { return typeof c === 'number' && isFinite(c) ? c : COR_PADRAO; };
    // clareia cores quase pretas (aço/concreto escuro de estruturas grandes), sem mexer em luzes/letreiros
    var lift = function (mt, c) {
      c = ok(c);
      var M = CITY.mats(); if (mt === M.glow || mt === M.halo || mt === M.sign) return c;
      var r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, m = Math.max(r, g, b);
      if (m >= 0x48) return c;
      var k = Math.min(4, 0x4a / Math.max(m, 0x12));
      r = Math.min(255, Math.round(r * k)); g = Math.min(255, Math.round(g * k)); b = Math.min(255, Math.round(b * k));
      return (r << 16) | (g << 8) | b;
    };
    var box = B.box, cyl = B.cyl, quad = B.quad;
    if (box)  B.box  = function (mt,x,y,z,w,h,d,col,o) { return box.call(this,mt,x,y,z,w,h,d,lift(mt,col),o); };
    if (cyl)  B.cyl  = function (mt,x,y,z,r,h,s,col,o) { return cyl.call(this,mt,x,y,z,r,h,s,lift(mt,col),o); };
    if (quad) B.quad = function (mt,a,b,c,d,col,uv,sh) { return quad.call(this,mt,a,b,c,d,lift(mt,col),uv,sh); };
  }
  // aplica já no carregamento (garante que os materiais já existentes também sejam corrigidos)
  try { CITY.mats(); } catch (e) {}
})();
