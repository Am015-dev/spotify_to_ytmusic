/* Wildmark data: terrains, animals, the habitat tile set, starter triads and the five A scoring cards (all names original). JSON-safe. */
var WM = window.WM || (window.WM = {});
WM.TER = ['peak', 'forest', 'meadow', 'marsh', 'river'];
WM.TER_NAME = { peak: 'Peak', forest: 'Forest', meadow: 'Meadow', marsh: 'Marsh', river: 'River' };
WM.TER_COL = { peak: '#8d8f9c', forest: '#3f7a4a', meadow: '#c9b45a', marsh: '#5f9c8a', river: '#4a8cc4' };
WM.ANI = ['bear', 'elk', 'salmon', 'hawk', 'fox'];
WM.ANI_NAME = { bear: 'Bear', elk: 'Elk', salmon: 'Salmon', hawk: 'Hawk', fox: 'Fox' };
WM.ANI_COL = { bear: '#7a4e2d', elk: '#c08a4a', salmon: '#d8576b', hawk: '#4f6fa3', fox: '#e2762b' };
// scoring cards (A set): id, animal, title, one-line rule, points table
WM.CARDS = {
  bear: { title: 'Twin Dens', rule: 'Groups of exactly 2 bears. More pairs, more points.', pts: [0, 4, 11, 19, 27] },
  elk: { title: 'Ridge Lines', rule: 'Straight lines of elk. Each elk counts in one line.', pts: [0, 2, 5, 9, 13] },
  salmon: { title: 'River Runs', rule: 'Chains of salmon, each touching at most 2 salmon.', pts: [0, 2, 5, 8, 12, 16, 20, 25] },
  hawk: { title: 'Lone Perches', rule: 'Hawks touching no other hawk.', pts: [0, 2, 5, 8, 11, 14, 18, 22, 26] },
  fox: { title: 'Curious Fox', rule: '1 point per different animal next to each fox.', pts: null }
};
// The habitat tile set (85): 25 single-terrain keystones (5 per terrain, one animal) and 60 split tiles (6 per terrain pair, 2-3 animals).
// Code: two lands (M peak, F forest, P meadow, W marsh, R river; the same letter twice = keystone), then the animals (b e s h f).
(function () {
  var L = { M: 'peak', F: 'forest', P: 'meadow', W: 'marsh', R: 'river' }, N = { b: 'bear', e: 'elk', s: 'salmon', h: 'hawk', f: 'fox' };
  function tile(code, r) {
    var one = code[0] === code[1], o = { t: one ? [L[code[0]]] : [L[code[0]], L[code[1]]], a: code.slice(2).split('').map(function (c) { return N[c]; }) };
    if (one) o.key = true; else if (r != null) o.r = r;
    return o;
  }
  WM.TILES = ('MMb MMe MMe MMh MMh FFb FFb FFe FFf FFf PPe PPe PPf PPs PPs WWf WWf WWh WWs WWs RRb RRb RRh RRh RRs ' +
    'FPbe FPbf FPef FPes FPfs FPsef FRbs FReb FReh FRfb FRfs FRhef FWbf FWbs FWeh FWes FWfh FWseh ' +
    'MFbf MFef MFfeb MFhb MFhe MFheb MPbs MPes MPfeb MPhe MPhf MPsbf MWbs MWef MWeh MWfbh MWhs MWseb ' +
    'PReh PRes PRfb PRfbh PRfh PRsbf PWef PWes PWfh PWsef PWsh PWshf RMbe RMhb RMhe RMsb RMsbh RMsh ' +
    'WRfh WRfs WRhb WRsb WRsbh WRsh').split(' ').map(function (c, id) { var x = tile(c); return { id: id, t: x.t, a: x.a, key: !!x.key }; });
  // starter triads (placed at the start; not part of the supply): top keystone, lower left (turned 1), lower right (turned 0)
  WM.STARTERS = [
    ['RRs', 'PFseb', 'MWfh'],
    ['WWh', 'RFseh', 'PMbf'],
    ['PPf', 'WRshf', 'FMbe'],
    ['FFe', 'MRheb', 'WPfs'],
    ['MMb', 'FWhef', 'RPsb']
  ].map(function (s) { return [tile(s[0]), tile(s[1], 1), tile(s[2], 0)]; });
  WM.RIVALS = ['Bram', 'Sorrel', 'Quill', 'Tamsin', 'Oake', 'Linnet'];
})();
if (typeof module !== 'undefined') module.exports = WM;
