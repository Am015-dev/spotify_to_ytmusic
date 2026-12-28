/* node actor-fleet-check.js : promises of the fleet, without a picture */
const A = require('../actor-fleet.js'), M = require('../actor-models-fleet.js'); let bad = 0, n = 0; const ok = (what, c, x) => { n++; if (!c) { bad++; console.log('FAIL', what, x); } };
// every type the flight can spawn (FOEART.ids(): dir.js, zoo.js, fleet.js, flankers.js, leak.js)
for (const k of 'drone charger gunship gate flank swarm mine turret shielder splitter bomber sniper healer carrier minelayer kamikaze zdrn einterceptor ebomber ecarrier ecruiser efdrone fk-diver fk-crawler fk-bait gtank gturret gwalker'.split(' ')) {
  ok(k + ' has a model', A.has(k)); const D = M.TYPES[k], m = M.fleet(D.m, 1), t = m.v.length / 27, P = M.paint(D); ok(k + ' whole', m.v.every(isFinite) && m.len > 2); ok(k + ' under 11,000 triangles', t < 11000, t); ok(k + ' middle at 0', Math.abs(m.mid[0]) < 9);
  // pink belongs to the enemy shots [1, .1, .42]: no paint and no lamp close to it
  const near = (r, g, b) => { const x = Math.max(r, g, b); return x > .3 && r / x > .8 && g / x < .35 && b / x > .3 && b / x < .85; }; for (let i = 0; i < 32; i++) { ok(k + ' paint ' + i + ' not pink', !near(P.B[i * 4], P.B[i * 4 + 1], P.B[i * 4 + 2])); ok(k + ' glow ' + i + ' not pink', !near(P.E[i * 4], P.E[i * 4 + 1], P.E[i * 4 + 2])); } for (const l of m.lamps.concat([m.fcol.length ? [0, 0, 0].concat(m.fcol) : [0, 0, 0, 0, 0, 0]])) ok(k + ' lamp not pink', !near(l[3], l[4], l[5]), l); }
// the cruiser's guns sit where fleet.js fires from: x -.9 r and -.55 r, y +- .55 r (r 44, picture 520 x .22 wide)
{ const m = M.fleet('ecruiser', 1), px = A.bodyLen('ecruiser', 520 * .22) / m.len, tip = [3.05 - m.mid[0], 1.85 - m.mid[0]].map(v => v * px); ok('nose gun', Math.abs(tip[0] - .9 * 44) < 8, tip[0]); ok('side guns', Math.abs(tip[1] - .55 * 44) < 5, tip[1]); }
ok('names with and without boss-', !A.has('nobody') && A.has('ship')); console.log(n - bad + ' ok, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
