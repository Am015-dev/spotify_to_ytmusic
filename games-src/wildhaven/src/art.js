/* Every picture of Wildhaven is drawn in the page (toyworld.js, the picture book); no picture file is loaded. WHART.url(stem) gives the
   address of the drawing of one slot, made the first time it is asked for. Card ids map to slots: a401 -> a-401, s201 -> s-201, p101 -> p-101,
   f001 -> f-001, u1 -> u-U1, zafr -> z-PZ-Africa. */
var WHART = (function () {
  var ZONE = { afr: 'Africa', ame: 'Americas', asi: 'Asia', aus: 'Australia', eur: 'Europe' };
  var ICON = { bird: 'ui-cat-bird', herb: 'ui-cat-herbivore', pred: 'ui-cat-predator', prim: 'ui-cat-primate', rept: 'ui-cat-reptile',
    bear: 'ui-cat-bear', pet: 'ui-cat-pet', sea: 'ui-cat-sea', afr: 'ui-cont-africa', ame: 'ui-cont-americas', asi: 'ui-cont-asia', aus: 'ui-cont-australia',
    eur: 'ui-cont-europe', water: 'ui-req-water', rock: 'ui-req-rock' };
  var BLD = { kiosk: 'ui-kiosk', pavilion: 'ui-pavilion', petting: 'ui-petting-zoo', reptile: 'ui-reptile-house', aviary: 'ui-large-aviary', tank2: 'ui-tank2', tank5: 'ui-tank5' };
  var made = {};
  function url(stem) {
    if (!stem) return null; stem = stem.replace(/(\d)w$/, '$1'); if (stem in made) return made[stem];
    var s = window.WH_WORLD ? WH_WORLD.svg(stem) : null;
    return (made[stem] = s ? URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })) : null);
  }
  function img(stem, cls, alt) {
    var u = url(stem); if (!u) return null;
    var e = document.createElement('img'); e.className = cls || ''; e.alt = alt || ''; e.decoding = 'async'; e.draggable = false; e.setAttribute('data-slot', stem); e.src = u; return e;
  }
  /* the big scenes behind the screens, as css variables: the meadow under the table at once, the journey's when nothing else is to do */
  function ground(v, stem) { var u = url(stem); if (u) document.documentElement.style.setProperty(v, 'url(' + u + ')'); }
  ground('--wh-meadow', 'bg-meadow'); ground('--wh-back', 'ui-cardback'); setTimeout(function () { ground('--wh-start', 'bg-start'); ground('--wh-scene', 'bg-scene'); ground('--wh-twist', 'bg-twist'); ground('--wh-result', 'bg-result'); }, 1500);
  (function () { var W = window.WH_DATA && WH_DATA.wing; if (!W || !window.WH_TOY || !window.WH_WORLD) return; var B = window.WH_TOYBOX || {};
    Object.keys(W.art).forEach(function (n) { WH_TOY[n] = WH_TOY[W.art[n]]; if (B[W.art[n]]) B[n] = B[W.art[n]]; });
    Object.keys(W.sponsorArt).forEach(function (n) { WH_WORLD.sponsors[n] = WH_WORLD.sponsors[W.sponsorArt[n]]; });
    Object.keys(W.finalArt).forEach(function (n) { WH_WORLD.finals[n] = WH_WORLD.finals[W.finalArt[n]]; });
    [133, 134, 135, 136, 137, 138, 139].forEach(function (n) { WH_WORLD.projects[n] = WH_WORLD.projects[601]; }); })();
  function pad3(d) { while (d.length < 3) d = '0' + d; return d; }
  function cardStem(id) {
    id = { a561: 'a525', s281: 's652', s282: 's651', 'b-s281': 's652' }[id] || id.replace(/(\d)w$/, '$1');   // our nearest drawings; own paintings still to come
    var m = /^([asp])(\d+)$/.exec(id) || /^(f)(\d+)$/.exec(id);
    if (m) return m[1] + '-' + pad3(m[2]);
    if ((m = /^u(\d+)$/.exec(id))) return 'u-U' + m[1];
    if ((m = /^z([a-z]{3})$/.exec(id)) && ZONE[m[1]]) return 'z-PZ-' + ZONE[m[1]];
    return null;
  }
  return {
    /* motion gate for every effect: off under the fake clock (WH_TURBO), prefers-reduced-motion and webdriver, unless forced on with
       localStorage 'wh-fx' = '1' or ?fx=1 (frame-strip proof at real speed) */
    motion: function () { try { if (window.WH_TURBO) return false; if (/[?&]fx=1/.test(location.search) || localStorage.getItem('wh-fx') === '1') return true; return !navigator.webdriver && !matchMedia('(prefers-reduced-motion: reduce)').matches && typeof Element.prototype.animate === 'function'; } catch (e) { return false; } },
    url: url, img: img, has: function (s) { return !!url(s); },
    card: function (id) { return url(cardStem(String(id))); },
    alone: function (id) { var m = /^a?(\d+)$/.exec(String(id)); return m ? url('c-' + m[1]) : null; },   /* the animal without its card, for the pen */
    box: function (id) { var m = /^a?(\d+)$/.exec(String(id)); return m && window.WH_WORLD ? WH_WORLD.box(m[1]) : null; },
    icon: function (key) { return ICON[key] ? url(ICON[key]) : null; },   /* sci (research) has no picture */
    bld: function (type) { return url(BLD[type] || 'b-' + ({ s281: 's652', s271: 's246', s274: 's652', s278: 's247', s279: 's256' }[type] || type)); }   /* b-s243 ...: the special buildings of sponsor cards */
  };
})();
