/* Picture slots for Wildhaven. WHART.url(stem) -> 'media/<stem>.webp' only when the file is in WH_HAVE (else null, so the UI
   falls back to its own drawing). Card ids map to stems: a401 -> a-401, s201 -> s-201, p101 -> p-101, f001 -> f-001,
   u1 -> u-U1, zafr -> z-PZ-Africa. */
var WHART = (function () {
  var have = {};
  (window.WH_HAVE || []).forEach(function (s) { have[s] = 1; });
  var ZONE = { afr: 'Africa', ame: 'Americas', asi: 'Asia', aus: 'Australia', eur: 'Europe' };
  var ICON = { bird: 'ui-cat-bird', herb: 'ui-cat-herbivore', pred: 'ui-cat-predator', prim: 'ui-cat-primate', rept: 'ui-cat-reptile',
    bear: 'ui-cat-bear', pet: 'ui-cat-pet', afr: 'ui-cont-africa', ame: 'ui-cont-americas', asi: 'ui-cont-asia', aus: 'ui-cont-australia',
    eur: 'ui-cont-europe', water: 'ui-req-water', rock: 'ui-req-rock' };
  var BLD = { kiosk: 'ui-kiosk', pavilion: 'ui-pavilion', enc1: 'ui-enclosure', enc2: 'ui-enclosure', enc3: 'ui-big-enclosure',
    enc4: 'ui-big-enclosure', enc5: 'ui-big-enclosure', petting: 'ui-petting-zoo', reptile: 'ui-reptile-house', aviary: 'ui-large-aviary' };
  /* Reused art whose subject is a different animal (or a person) than the card's name (review 10 Dec: "the picture can't be trusted").
     Those cards show the animal's emoji in a medallion instead; a correct painting stays. Subjects: ART-MAP.md. */
  var EMO = { 402: '🦁', 410: '🦦', 414: '🦝', 415: '🦝', 418: '🐈', 419: '🦡', 420: '🦦', 421: '🦭', 422: '🦭', 423: '🦭', 425: '🦇',
    426: '🐘', 427: '🦏', 428: '🦒', 429: '🦓', 430: '🦛', 431: '🐘', 432: '🦏', 433: '🐼', 434: '🐾', 435: '🐾', 436: '🦬', 437: '🐂',
    439: '🦙', 440: '🐾', 441: '🦬', 445: '🦔', 446: '🐾', 447: '🦘', 448: '🐨', 450: '🐾',
    470: '🐍', 471: '🐢', 474: '🐍', 475: '🐍', 476: '🦎', 477: '🦎', 478: '🦎', 480: '🐊', 481: '🐢', 484: '🐢', 485: '🐍', 486: '🦎',
    487: '🐍', 489: '🐊', 491: '🦎', 492: '🐍', 493: '🦎', 497: '🦩', 501: '🦚', 511: '🦩', 525: '🐹', 526: '🦙', 527: '🦜', 528: '🦘' };
  for (var pr = 451; pr <= 468; pr++) EMO[pr] = '🐒';
  Object.keys(EMO).forEach(function (n) { delete have['a-' + n]; });
  /* sponsors that are places or things but showed a person or a fantasy hero (elf, wizard, thief...): a fitting emoji; people keep portraits */
  var SEMO = { 201: '🔬', 204: '🏛️', 205: '🦍', 206: '💊', 208: '📚', 215: '🤝', 218: '🧬', 219: '🗺️', 221: '⛏️', 222: '📜', 223: '🏫',
    224: '🪶', 225: '🧼', 226: '🌍', 227: '🌐', 228: '🐞', 243: '🕳️', 244: '🧊', 245: '🐠', 246: '🚡', 247: '🐒', 248: '🌴', 249: '🦉',
    250: '🐢', 251: '🧊', 252: '🐾', 253: '🐴', 254: '🏫', 255: '🪢', 256: '💦', 257: '🚪', 258: '🐦', 259: '🦎', 260: '🚜', 261: '🚌', 262: '🧭',
    263: '🐘', 264: '🌾' };
  Object.keys(SEMO).forEach(function (n) { delete have['s-' + n]; });
  function emoji(id) { id = String(id); var m = /^s(\d+)$/.exec(id); if (m) return SEMO[+m[1]] || null; m = /^a?(\d+)$/.exec(id); return m ? EMO[+m[1]] || null : null; }
  function url(stem) { return stem && have[stem] ? 'media/' + stem + '.webp' : null; }
  /* Every slot (window.WH_SLOTS, from slots.py) is a stable file name. A present file is checked once with new Image(); if it fails
     (onerror) the stem is dropped from `have` and every <img> of it is hidden, so the drawn fallback under it shows. Any <img> that
     fails later gets .wh-broken (hidden) and its parent .wh-noart. Crop = the slot's object-fit/position, so any size fits. */
  var SL = window.WH_SLOTS || {};
  function slot(stem) { return SL[stem + '.webp'] || ['cover', '50% 50%', 0]; }
  function img(stem, cls, alt) {
    var u = url(stem); if (!u) return null;
    var e = document.createElement('img'); e.className = cls || ''; e.alt = alt || ''; e.decoding = 'async'; e.draggable = false;
    var f = slot(stem); e.style.objectFit = f[0]; e.style.objectPosition = f[1]; e.setAttribute('data-slot', stem);
    e.onerror = function () { e.classList.add('wh-broken'); if (e.parentNode) e.parentNode.classList.add('wh-noart'); };
    e.src = u; return e;
  }
  function verify() {
    Object.keys(have).forEach(function (s) {
      if (!/^(bg-|ui-map|tile-|fx-|pt-)/.test(s)) return;      /* big/scene slots: confirm they load before CSS layers rely on them */
      var t = new Image(); t.onerror = function () { delete have[s]; document.documentElement.classList.add('wh-miss-' + s); }; t.src = 'media/' + s + '.webp';
    });
  }
  try { addEventListener('error', function (ev) { var t = ev.target; if (t && t.tagName === 'IMG' && !t.classList.contains('wh-broken')) { t.classList.add('wh-broken'); if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('wh-noart'); } }, true); } catch (e) { }
  setTimeout(verify, 0);
  function pad3(d) { while (d.length < 3) d = '0' + d; return d; }
  function cardStem(id) {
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
    url: url, img: img, slot: slot, has: function (s) { return !!have[s]; },
    card: function (id) { return url(cardStem(String(id))); },
    emoji: emoji,   /* the stand-in for a card whose picture would show the wrong animal */
    icon: function (key) { return ICON[key] ? url(ICON[key]) : null; },   /* sci (research) has no picture */
    bld: function (type) { return BLD[type] ? url(BLD[type]) : null; }
  };
})();
