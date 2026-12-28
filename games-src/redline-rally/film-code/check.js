/* node check.js : the drawn road is the game's road. Spaces, lanes and corner lines are compared with src/track.js, and the great moment must end on the exact spaces of its move. */
var fs = require('fs'), vm = require('vm'), A = require('assert'), dir = __dirname + '/', c = vm.createContext({ console: console, A: A });
var main = fs.readFileSync(dir + 'main.js', 'utf8').match(/var OVERTAKE = [^]*?\};\n/)[0];
vm.runInContext(['../src/data.js', '../src/track.js', 'materials.js', 'models.js', 'set.js', 'motion.js'].map(function (f) { return fs.readFileSync(dir + f, 'utf8'); }).join('\n') + main + `
A.strictEqual(TRK.N, TRACKDEFS.lagoon.N); A(Math.abs(SEG * TRK.N - LAP) < 1e-9);
for (var p = 0; p < TRK.N; p++) for (var l = 0; l < 2; l++) { var a = placeOf(p, l), b = road((p + .5) * SEG, l ? 1.2 : -1.2); A(Math.hypot(a.x - b.x, a.z - b.z) < 1e-9, 'space ' + p); }
[[0, 90, 60], [-50, 95, 0]].forEach(function (eye) { var S = buildSet(eye, 0); A.deepStrictEqual(S.signs.map(function (s) { return [s.idx, s.limit]; }), TRK.list.map(function (k) { return [k.idx, k.limit]; })); A(!S.pile.v.some(isNaN) && S.lights.length <= 83, 'lamps ' + S.lights.length); console.log('triangles', S.pile.v.length / 30, 'lamps', S.lights.length);
  /* nothing taller than a kerb stands on a space */
  for (var i = 0; i < S.pile.v.length; i += 10) if (S.pile.v[i + 1] > .1 && S.pile.v[i + 1] < 2) A(offRoad(S.pile.v[i], S.pile.v[i + 2]) > 3.6, 'something stands on the road'); });
var B = bake(OVERTAKE), e = posesAt(B, B.T), q = [[14, 1], [12, 0], [8, 0]]; q.forEach(function (k, i) { var a = placeOf(k[0], k[1]); A(Math.hypot(a.x - e[i].x, a.z - e[i].z) < .02, 'car ' + i + ' ends ' + Math.hypot(a.x - e[i].x, a.z - e[i].z)); A(Math.abs(e[i].roll) < .01 && e[i].spd < .05, 'car ' + i + ' is not at rest'); });
A(B.hit && B.hit.t > OVERTAKE.from && B.hit.t < OVERTAKE.to); console.log('contact at', B.hit.t.toFixed(2), 's; all exact');`, c);
