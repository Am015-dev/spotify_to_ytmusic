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
  function url(stem) { return stem && have[stem] ? 'media/' + stem + '.webp' : null; }
  function pad3(d) { while (d.length < 3) d = '0' + d; return d; }
  function cardStem(id) {
    var m = /^([asp])(\d+)$/.exec(id) || /^(f)(\d+)$/.exec(id);
    if (m) return m[1] + '-' + pad3(m[2]);
    if ((m = /^u(\d+)$/.exec(id))) return 'u-U' + m[1];
    if ((m = /^z([a-z]{3})$/.exec(id)) && ZONE[m[1]]) return 'z-PZ-' + ZONE[m[1]];
    return null;
  }
  return {
    url: url,
    card: function (id) { return url(cardStem(String(id))); },
    icon: function (key) { return ICON[key] ? url(ICON[key]) : null; },   /* sci (research) has no picture */
    bld: function (type) { return BLD[type] ? url(BLD[type]) : null; }
  };
})();
