// ui12: PAINTED CARD ART (fix1 M2). Every ability card gets a painted illustration from the Doorkick card set (art/cards, WD_CA),
// picked by the card's main action (weapon, flame, shield, boots, potion, spell...), unique within a hero where the pool allows,
// otherwise the same picture with another crop and tint. Class-coloured frame, name banner over the art, class + level emblem.
(function () {
  if (!window.WD_CA || typeof cardEl !== 'function') return;
  var P = {
    melee: ['cudgel', 'rapier', 'rascal', 'mace', 'tapsword', 'halberd', 'shinhammer', 'borrow', 'shiv', 'buzzsaw', 'pole'],
    ranged: ['longbow', 'dart', 'rod', 'wildfire'], area: ['inferno', 'hexgust', 'furious', 'buzzsaw'],
    poi: ['fizz', 'sour'], wnd: ['shiv', 'borrow'], stn: ['sousaphone', 'shinhammer', 'boulderitem'],
    fire: ['blazing', 'hotsauce', 'wildfire', 'imp', 'inferno'], ice: ['frosty', 'moonsilver'], air: ['hexgust', 'sneakers'],
    earth: ['boulderitem', 'boulder', 'stompy'], light: ['lantern', 'favor', 'l1', 'courage'], dark: ['cloak', 'vanish', 'dread'],
    heal: ['hugjuice', 'water', 'notmine', 'courage'], shield: ['wallshield', 'moonsilver', 'swash', 'jerkin', 'blazing'],
    retal: ['kneecaps', 'buzzsaw', 'swash'], move: ['sneakers', 'flipflops', 'stompy', 'leggings', 'kneepads'], jump: ['stepstool', 'hexlvl', 'sneakers'],
    loot: ['pile', 'l1', 'heist'], summon: ['hellmouse', 'hound', 'parrot'], inv: ['cloak', 'vanish', 'thief'], str: ['gargantuan', 'courage', 'l6'],
    pers: ['undoring', 'zaphat', 'l5', 'loophole'], bless: ['favor', 'l6'], other: ['l5', 'loophole', 'undoring', 'lantern']
  };
  function kindOf(a) {
    if (!a) return 'other';
    switch (a.t) {
      case 'atk': if (a.cond && a.cond[0] && P[a.cond[0]]) return a.cond[0]; return a.all || a.aoe || a.tg > 1 ? 'area' : a.r ? 'ranged' : 'melee';
      case 'move': return a.jump ? 'jump' : 'move';
      case 'selfc': return a.c === 'inv' ? 'inv' : 'str';
      case 'blessall': return 'bless'; case 'call': return 'stn'; case 'dig': case 'mktrap': case 'mtrap': return 'earth'; case 'give': return 'str'; case 'force': case 'fmove': return 'light'; case 'gmove': return 'move'; case 'rnd': case 'turn': case 'token': return 'pers';
      case 'aff': { var c = (a.cond || [])[0]; return a.shd ? 'shield' : a.full ? 'heal' : c === 'bls' ? 'bless' : c === 'crs' ? 'dark' : c && P[c] ? c : a.friend ? 'str' : 'area'; }
      case 'heal': case 'shield': case 'retal': case 'loot': case 'summon': case 'pers': return a.t;
    }
    return 'other';
  }
  function main(text) { var l = E.parse(text); return l.filter(function (a) { return ['infuse', 'xp', 'lost'].indexOf(a.t) < 0; })[0] || l[0]; }
  function elOf(id) { var c = D.CARD[id], e = null; E.parse(c.top + ',' + c.bot).forEach(function (a) { if (!e && a.t === 'infuse' && a.e !== 'any') e = a.e; if (!e && a.use && a.use.e !== 'any') e = a.use.e; }); return e; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var PICK = {};
  (function () {
    var used = {}, n = {};
    Object.keys(D.CARD).forEach(function (id) {
      var c = D.CARD[id], twin = Object.keys(PICK).filter(function (x) { return D.CARD[x].hero === c.hero && D.CARD[x].n === c.n; })[0]; if (twin) { PICK[id] = PICK[twin]; return; }   // the opening cards look like their full versions
      var u = used[c.hero] = used[c.hero] || {}, el = elOf(id), k = kindOf(main(c.top)), k2 = kindOf(main(c.bot));
      var pool = (P[k] || []).concat(el ? P[el] : [], P[k2] || [], P.other).filter(function (x, i, a) { return WD_CA[x] && a.indexOf(x) === i; });
      var st = hash(id) % Math.min(pool.length, (P[k] || pool).length || 1), g = null;
      for (var i = 0; i < pool.length; i++) { var x = pool[(st + i) % pool.length]; if (!u[x]) { g = x; break; } }
      if (!g) g = pool[st];
      u[g] = 1; var rep = n[g] = (n[g] || 0) + 1;   // repeats across heroes: another crop and zoom
      PICK[id] = { img: g, crop: '50% 50%', zoom: 1, flip: rep > 1 && rep % 2 === 0, el: el, kind: k };   // polish1: subject stays centred and whole; repeats mirror instead of zooming into a detail
    });
  })();
  window.WD_CARDPICK = PICK;
  var ELC2 = typeof ELC === 'object' ? ELC : {};
  function paint(el, id) {
    var a = el.querySelector('.art'), c = D.CARD[id], p = PICK[id]; if (!a || !p) return;
    var H = D.HERO[c.hero] || {}, por = window.WD_DK && WD_DK[(H.tile || '').replace('dk:', '')], g2 = a.querySelector('svg.g2');
    var lvl = /^[AB]$/.test(c.lvl) ? '1' : c.lvl;
    a.className = 'art pa';
    a.innerHTML = '<img class="pimg" alt="" src="' + WD_CA[p.img] + '" style="object-position:' + p.crop + ';transform:scale(' + (p.flip ? '-1,1' : '1') + ')">' +
      '<i class="ptint"></i>' + (por ? '<img class="em" alt="" src="' + por + '">' : '') +
      '<span class="gem g' + (lvl === '1' ? 'b' : lvl === 'X' ? 's' : 'g') + '" title="Level ' + lvl + '">' + lvl + '</span>' +
      (g2 && p.el ? '<span class="pel" style="--ec:' + (ELC2[p.el] || '#ffe7b0') + '" title="' + esc(D.EL_NAME[p.el] || '') + '"></span>' : '');
    el.classList.add('painted');
  }
  // polish1: names and ability lines wrap; a single long word shrinks (not below 11px) instead of ending in '...'
  var fitQ = 0;
  function fitText() {
    fitQ = 0;
    document.querySelectorAll('.cd.wc .nm,.cd.wc .aw').forEach(function (e) {
      if (!e.offsetWidth) return;
      e.style.fontSize = ''; var fs = parseFloat(getComputedStyle(e).fontSize);
      while (e.scrollWidth > e.clientWidth && fs > 11) e.style.fontSize = (fs -= 0.5) + 'px';
    });
  }
  if (window.MutationObserver) new MutationObserver(function () { if (!fitQ) fitQ = requestAnimationFrame(fitText); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', function () { if (!fitQ) fitQ = requestAnimationFrame(fitText); });
  var _ce = cardEl; cardEl = function (id, o) { var el = _ce(id, o); try { paint(el, id); } catch (e) {} return el; };
})();
