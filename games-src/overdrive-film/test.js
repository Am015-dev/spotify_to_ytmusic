/* node test.js : the moment checks itself without a picture */
var fs = require('fs'), vm = require('vm'), A = require('assert'), c = vm.createContext({ console: console, A: A, Q: process.argv[2] });
vm.runInContext(['motion.js', 'build.js', 'actors.js'].map(function (f) { return fs.readFileSync(__dirname + '/' + f, 'utf8'); }).join('\n') + `
var L = new Pile(), REST; racer(L); REST = kiosk(L); people(L); var M = bakeMoment(1), t, i;
if (Q) for (t = 3; t < 6; t += .15) { i = Math.round(t * HZ); var k = carAt(M, t), c0 = qRot(qAxis(0, 1, 0, k.yaw), [-4.9, 0, 7.6]); console.log(t.toFixed(2), 'x', k.p[0].toFixed(1), 'z', k.p[2].toFixed(1), 'v', k.spd.toFixed(0), 'way', (M.way[i] * 57.3).toFixed(0), 'slide', (M.slide[i] * 57.3).toFixed(0), 'tail', (k.p[0] + c0[0]).toFixed(1), (k.p[2] + c0[2]).toFixed(1)); }
A(M.hit, 'the tail misses the kiosk'); bakeFall(M, REST); console.log('hit', M.hit.t.toFixed(2), M.hit.p.map(function (v) { return v.toFixed(1); }).join(), 'speed', M.hit.v.toFixed(0), 'bricks', REST.length, 'still moving at the end', M.awake);
A(M.hit.t > 2 && M.T - M.hit.t > 2.5); A(M.awake <= 3, 'bricks not at rest');
A(rd(M.spd, M.T) < .5, 'the car still rolls');
var P = [0, 0, 0], q = [0, 0, 0, 1], far = 0, up = 0; for (i = 0; i < REST.length; i++) { fallAt(M, i, M.T, P, q); var y = Math.abs(qRot(q, [1, 0, 0])[1]) * REST[i].s[0] / 2 + Math.abs(qRot(q, [0, 1, 0])[1]) * REST[i].s[1] / 2 + Math.abs(qRot(q, [0, 0, 1])[1]) * REST[i].s[2] / 2, low = P[1] - y; A(!P.some(isNaN)); A(low > -.35, 'brick ' + i + ' in the ground ' + low); far = Math.max(far, Math.hypot(P[0] - KIOSK.x, P[2] - KIOSK.z)); if (low > 1.4) up++; } console.log('furthest brick', far.toFixed(0), 'lying on others', up);
/* nobody is touched: people against the car, and a light check of jolts */
var car = function (t) { return [rd(M.x, t), 0, rd(M.z, t)]; }, near = 1e9; FOLK.forEach(function (f, i) { for (t = 0; t < M.T; t += 1 / 30) { var k = carAt(M, t), m = manAt(M, i, t)[0].p, l = qRot(qAxis(0, 1, 0, -k.yaw), [m[0] - k.p[0], 0, m[2] - k.p[2]]), d = Math.hypot(Math.max(0, Math.abs(l[0]) - 5), Math.max(0, Math.abs(l[2]) - 8.4)); if (d < near) near = d; } }); console.log('nearest person to the car', near.toFixed(1)); A(near > 1.2, 'a person is hit');
var r = FILM.check({ car: car }, 5.4, [{ name: 'kerb house', lo: [-60, 0, -200], hi: [-34, 30, 200] }]); console.log('jerk', r.jerk.car.join(' at '), 'turn', r.turn.car.join(' at ')); A(r.turn.car[0] < 140);
A.deepStrictEqual(JSON.stringify(carAt(M, 3.3)), JSON.stringify(carAt(M, 3.3))); console.log('ok');`, c);
