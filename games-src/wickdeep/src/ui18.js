// ui18: the full rulebook in the Rules window, one collapsible chapter per RULES-TRUTH section (same ids as truth-test.js).
// Basic rules first in each chapter; advanced ones are marked. Data comes from build.py (window.WD_RULEBOOK).
(function () {
  var RB = window.WD_RULEBOOK, rb = document.querySelector('#rulesd .gx-drawer-body') || $('rulesd'); if (!RB || !rb) return;
  var NAMES = { SET: 'Setting up', HAND: 'Your hand of cards', TURN: 'A round, step by step', ACT: 'Actions', ELEM: 'Elements', COND: 'Conditions', AMD: 'Attack modifier deck',
    DMG: 'Damage', LOS: 'Line of sight and range', TERR: 'Terrain and doors', MON: 'Monster cards', AI: 'How monsters choose', BOSS: 'Bosses', REST: 'Resting', EXH: 'Exhaustion',
    XP: 'Experience and levels', LOOT: 'Money and treasure', ITEM: 'Items', PERK: 'Perks', BGOAL: 'Secret goals', SCEN: 'Scenarios', CAMP: 'Campaign and town', SCALE: 'Number of heroes' };
  var w = document.createElement('div'); w.className = 'wdrb';
  w.innerHTML = '<h4 id="wdrbk">Full rulebook</h4><p class="info">Every rule the game follows, in order. Tap a chapter to open it.</p>' + RB.map(function (s) {
    var rs = s.r.slice().sort(function (a, b) { return b[2] - a[2]; });
    return '<details class="rbs"><summary>' + esc(NAMES[s.id] || s.t) + ' <small>' + rs.length + '</small></summary><ol>' + rs.map(function (r) {
      return '<li id="rb-' + r[0] + '"' + (r[2] ? '' : ' class="adv"') + '>' + esc(r[1]) + (r[2] ? '' : ' <em>advanced</em>') + '</li>'; }).join('') + '</ol></details>';
  }).join('');
  rb.appendChild(w);
})();
