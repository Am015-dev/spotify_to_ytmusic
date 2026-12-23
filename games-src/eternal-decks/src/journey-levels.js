// How hard a stop of the Journey is. The stop's "setup" is Medium; "levels" says what Easy and Hard change in it. Only published set-ups and three helps
// that hold for the whole table and are said on the card: rows one space shorter (Gentle), more or fewer River Prisms, more or fewer Favors.
// Shared by the page (journey.js) and by journey-sim.js, so what is measured is what is played.
function levelSetup(d, lv) {
  var s = d.setup, add = (d.levels || {})[lv] || {}, k; for (k in add) s[k] = add[k];
  if (d.easy) { s.prisms = Math.max(s.prisms == null ? 3 : s.prisms, 3) + 1; if (s.mode !== 'practice' && !s.gentle) s.gentle = true; else s.favors = (s.favors == null ? 3 : s.favors) + 1; }   // the easier try after two losses
  return d;
}
if (typeof module !== 'undefined') module.exports = { levelSetup: levelSetup };
