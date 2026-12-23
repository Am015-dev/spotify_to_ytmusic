// How hard a stop of the Journey is. The stop's "setup" is Medium; "levels" says what Easy and Hard change in it. Only published set-ups and three helps
// that hold for the whole table and are said on the card: rows one space shorter (Gentle), more or fewer River Prisms, fewer Favors.
// Shared by the page (journey.js) and by journey-sim.js, so what is measured is what is played.
function levelSetup(d, lv) {
  var s = d.setup, add = (d.levels || {})[lv] || {}, k; for (k in add) s[k] = add[k];
  if (d.easy) { s.prisms = (s.prisms == null ? 3 : s.prisms) + 2; if (s.stage !== 'C') s.gentle = true; s.favors = 3; }   // the easier try after two losses; the Mirror row is not easier when it is shorter (measured); never more than 3 Favors: when Favors come back the engine sets them to 3
  return d;
}
if (typeof module !== 'undefined') module.exports = { levelSetup: levelSetup };
