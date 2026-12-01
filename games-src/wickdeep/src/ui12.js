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
      case 'atk': if (a.cond && a.cond[0] && P[a.cond[0]]) return a.cond[0]; return a.all || a.splash || a.tg > 1 ? 'area' : a.r ? 'ranged' : 'melee';
      case 'move': return a.jump ? 'jump' : 'move';
      case 'selfc': return a.c === 'inv' ? 'inv' : 'str';
      case 'blessall': return 'bless';
      case 'heal': case 'shield': case 'retal': case 'loot': case 'summon': case 'pers': return a.t;
    }
    return 'other';
  }
  function main(text) { var l = E.parse(text); return l.filter(function (a) { return ['infuse', 'xp', 'lost'].indexOf(a.t) < 0; })[0] || l[0]; }
  function elOf(id) { var c = D.CARD[id], e = null; E.parse(c.top + ',' + c.bot).forEach(function (a) { if (!e && a.t === 'infuse') e = a.e; if (!e && a.use) e = a.use.e; }); return e; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var PICK = {}, CROPS = ['50% 45%', '30% 40%', '70% 40%', '50% 70%', '40% 25%', '60% 60%'];
  (function () {
    var used = {}, n = {};
    Object.keys(D.CARD).forEach(function (id) {
      var c = D.CARD[id], u = used[c.hero] = used[c.hero] || {}, el = elOf(id), k = kindOf(main(c.top)), k2 = kindOf(main(c.bot));
      var pool = (P[k] || []).concat(el ? P[el] : [], P[k2] || [], P.other).filter(function (x, i, a) { return WD_CA[x] && a.indexOf(x) === i; });
      var st = hash(id) % Math.min(pool.length, (P[k] || pool).length || 1), g = null;
      for (var i = 0; i < pool.length; i++) { var x = pool[(st + i) % pool.length]; if (!u[x]) { g = x; break; } }
      if (!g) g = pool[st];
      u[g] = 1; var rep = n[g] = (n[g] || 0) + 1;   // repeats across heroes: another crop and zoom
      PICK[id] = { img: g, crop: CROPS[(rep - 1 + hash(id)) % CROPS.length], zoom: rep > 1 ? 1.12 + (rep % 3) * 0.08 : 1, el: el, kind: k };
    });
  })();
  window.WD_CARDPICK = PICK;
  var ELC2 = typeof ELC === 'object' ? ELC : {};
  function paint(el, id) {
    var a = el.querySelector('.art'), c = D.CARD[id], p = PICK[id]; if (!a || !p) return;
    var H = D.HERO[c.hero] || {}, por = window.WD_DK && WD_DK[(H.tile || '').replace('dk:', '')], g2 = a.querySelector('svg.g2');
    var lvl = c.lvl === 'X' ? 'X' : c.lvl;
    a.className = 'art pa';
    a.innerHTML = '<img class="pimg" alt="" src="' + WD_CA[p.img] + '" style="object-position:' + p.crop + ';transform:scale(' + p.zoom + ')">' +
      '<i class="ptint"></i>' + (por ? '<img class="em" alt="" src="' + por + '">' : '') +
      '<span class="gem g' + (lvl === '1' ? 'b' : lvl === 'X' ? 's' : 'g') + '" title="Level ' + lvl + '">' + lvl + '</span>' +
      (g2 && p.el ? '<span class="pel" style="--ec:' + (ELC2[p.el] || '#ffe7b0') + '" title="' + esc(D.EL_NAME[p.el] || '') + '"></span>' : '');
    el.classList.add('painted');
  }
  var _ce = cardEl; cardEl = function (id, o) { var el = _ce(id, o); try { paint(el, id); } catch (e) {} return el; };
})();
