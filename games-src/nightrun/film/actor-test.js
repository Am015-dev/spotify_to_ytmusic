/* node actor-test.js : the weight and the flash rule, without a picture */
const A = require('./actor.js'), F = require('./actor-motion.js'), M = require('./actor-models.js'); let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : (bad++, console.log('FAIL', n, x)); };
const run = (kind, port, f, T, hz) => { const b = new A.Body(kind, ...f(0), 0), o = []; for (let i = 1; i <= T * hz; i++) { b.step(...f(i / hz), i / hz, port, kind === 'ship' ? 1 : -1); o.push([i / hz, b.s.roll[0], b.s.nose[0], b.s.tail[0]]); } return o; };
const dive = s => [200, 200 + F.track([[0, 0], [.3, 0], [.7, 160], [3, 160]], s)], right = s => [200 + F.track([[0, 0], [.3, 0], [.7, 160], [3, 160]], s), 500], mx = (o, k) => Math.max(...o.map(r => Math.abs(r[k])));
const s = run('ship', false, dive, 3, 60), p = run('ship', true, right, 3, 60), g = run('gunship', false, dive, 3, 60), top = o => o.reduce((a, r) => Math.abs(r[1]) > Math.abs(a[1]) ? r : a);
t('ship leans in a dive and shows its back', top(s)[1] > .15, top(s)); t('nose goes down with it', s.some(r => r[2] < -.05)); t('phone: right = right wing down', top(p)[1] > .15, top(p)); t('leans within 0.2 s of the push', s.find(r => r[1] > .08)[0] < .5, s.find(r => r[1] > .08));
t('rocks back once and settles', s.some(r => r[0] > .6 && r[1] < -.02) && Math.abs(s[s.length - 1][1]) < .02); t('never over the limit x 1.4', mx(s, 1) < .62 * 1.4 && mx(g, 1) < .3 * 1.4); t('heavy one answers later', top(g)[0] > top(s)[0], [top(g)[0], top(s)[0]]);
const s30 = run('ship', false, dive, 3, 30); t('30 and 60 pictures a second feel the same', Math.abs(top(s30)[1] - top(s)[1]) < .06, [top(s30)[1], top(s)[1]]);
for (const k of ['ship', 'drone', 'dart', 'gunship']) { const m = M.build(k, 1); t(k + ' model whole', m.v.every(isFinite) && m.solid[1] > 9000 && m.C.length === 10); }
console.log(ok + ' ok, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
