// Win rates of the journey, rules only, no page. A sensible newcomer (dial 7: looks at 4 futures, one card in six at random; no habit) against every stop's rivals and goal.
//   node journey-sim.js [games=100] [stops=all|1-5,9] [levels=easy,medium,hard]     the table of JOURNEY.md
//   node journey-sim.js tune [games=100] [stops]      sets opponent.skill in campaign.json so that the newcomer meets the targets below
//   node journey-sim.js trim [games=250] [stops] [levels]   then small steps from there, twice: a dial step is worth about 14 points
//   node journey-sim.js random [games=40] [stops]     random taps on Medium
const cp = require('child_process'), os = require('os'), fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'campaign.json'), LV = ['easy', 'medium', 'hard'], ME = 7;
const AIM = [84, 82, 80, 78, 74, 74, 72, 70, 67, 63, 63, 61, 59, 57, 53, 53, 51, 48, 45, 40], SHIFT = [15, 0, -15];
function games(J, E, A, i, skill, me, from, n, deals) {   // tuned on other deals than the table is measured on
  const c = J.D.chapters[i]; let win = 0, first = 0, bad = 0;
  for (let g = from; g < from + n; g++) {
    const G = E.newGame({ ...J.setup(c), seed: 7919 * (g + 1) + 101 * i + deals }), R = { rng: g * 31 + i }; let k = 0;
    try { while (G.phase !== 'over') { if (++k > 1500) throw 0; const s = E.toMove(G), L = E.legal(G, s), V = E.view(G, s), x = g * 1009 + k; let m;
      if (s) m = J.rival(V, { c, skill }, x); else if (me === 'random') m = L[Math.floor(E.inner.rnd(R) * L.length)]; else { A.LEVEL.me = J.dial(ME); m = A.choose(V, 'me', x); } E.act(G, s, m); } if (E.check(G).length) throw 0; } catch (e) { if (e && !bad) console.error('stop', i + 1, 'game', g, e.stack.split('\n').slice(0, 3).join(' | ')); bad++; continue; }
    win += J.won(G, c); first += J.metrics(G).won;
  } return { win, first, bad };
}
if (process.argv[2] === 'job') { const J = require('./src/journey-rules.js'), E = require('./engine.js'), A = require('./ai.js'); process.on('message', j => process.send(games(J, E, A, j.i, j.skill, j.me, j.from, j.n, j.deals))); }
else {
  const a = process.argv.slice(2), mode = /tune|trim|random/.test(a[0]) ? a.shift() : '', D = JSON.parse(fs.readFileSync(FILE)), S_ = i => process.env.LONG && D.chapters[i].long ? D.chapters[i].long : D.chapters[i].opponent, N = +a[0] || (mode === 'random' ? 40 : mode === 'trim' ? 250 : 100), t0 = Date.now(), P = 10, queue = [];
  const stops = (a[1] && a[1] !== 'all' ? a[1] : '1-' + D.chapters.length).split(',').flatMap(s => { const [x, y] = s.split('-').map(Number); return Array.from({ length: (y || x) - x + 1 }, (_, k) => x + k - 1); });
  const kids = os.cpus().map(() => { const w = cp.fork(__filename, ['job']); w.idle = true; w.on('message', r => { const d = w.done; w.idle = true; next(); d(r); }); return w; });
  const next = () => { for (const w of kids) if (w.idle && queue.length) { const q = queue.shift(); w.idle = false; w.done = q.done; w.send(q.j); } };
  const rate = (i, skill, n, me, deals = mode === 'tune' ? 5e6 : 0) => Promise.all(Array.from({ length: Math.ceil(n / P) }, (_, k) => new Promise(done => { queue.push({ j: { i, skill, me, from: k * P, n: Math.min(P, n - k * P), deals }, done }); next(); }))).then(L => L.reduce((s, r) => ({ win: s.win + r.win, first: s.first + r.first, bad: s.bad + r.bad }))).then(s => ({ win: 100 * s.win / n, first: 100 * s.first / n, bad: s.bad }));
  (async () => { let bad = 0;
    const keep = () => fs.writeFileSync(FILE, JSON.stringify(D, null, 1).replace(/\[\s+((?:"[^"]*"|[\d.-]+)(?:,\s+(?:"[^"]*"|[\d.-]+))*)\s+\]/g, (m, x) => '[' + x.replace(/,\s+(?=["\d-])/g, ', ') + ']') + '\n');
    if (mode === 'trim') {
      for (let k = 0; k < 2; k++) await Promise.all(stops.flatMap(i => (a[2] || LV.join()).split(',').map(async v => { const l = LV.indexOf(v), S = S_(i).skill, aim = Math.min(96, AIM[i] + SHIFT[l]), r = await rate(i, S[l], N, null, 5e6 + k * 3e6); console.log(k, i + 1, v, S[l], Math.round(r.win), 'aim', aim); bad += r.bad; S[l] = Math.round(100 * Math.max(0, Math.min(10, S[l] + (r.win - aim) / (k ? 20 : 14)))) / 100; })));
      keep();
    } else if (mode === 'tune') {
      const grid = [0, 1.75, 3.5, 5.25, 7, 8.75], fit = await Promise.all(stops.map(i => Promise.all(grid.map(s => rate(i, s, N))))), lg = p => Math.log(p / (100 - p)), clip = p => Math.max(3, Math.min(97, p));
      stops.forEach((i, k) => {   // one smooth curve (logistic) through the six rates, read off at the three aims
        let sx = 0, sy = 0, sxx = 0, sxy = 0, sw = 0; grid.forEach((s, g) => { const p = clip(fit[k][g].win), w = p * (100 - p), y = lg(p); sw += w; sx += w * s; sy += w * y; sxx += w * s * s; sxy += w * s * y; bad += fit[k][g].bad; });
        const b = (sw * sxy - sx * sy) / (sw * sxx - sx * sx), a0 = (sy - b * sx) / sw; S_(i).skill = SHIFT.map(d => Math.round(100 * Math.max(0, Math.min(10, (lg(Math.min(96, AIM[i] + d)) - a0) / b))) / 100);
        console.log(i + 1, D.chapters[i].title, 'rates', fit[k].map(r => Math.round(r.win)).join(' '), 'aim', AIM[i], 'skills', S_(i).skill.join(' '));
      });
      keep();
    } else {
      const cols = mode ? ['medium'] : (a[2] || LV.join()).split(','), T = await Promise.all(stops.map(i => Promise.all(cols.map(l => rate(i, S_(i).skill[LV.indexOf(l)], N, mode)))));
      console.log('| Stop | ' + cols.join(' | ') + ' | first of all (' + cols[Math.min(1, cols.length - 1)] + ') |\n|---' + cols.map(() => '|---').join('') + '|---|'); stops.forEach((i, k) => { T[k].forEach(r => bad += r.bad); console.log(`| ${i + 1} ${D.chapters[i].title} | ${T[k].map(r => Math.round(r.win)).join(' | ')} | ${Math.round(T[k][Math.min(1, cols.length - 1)].first)} |`); });
    }
    console.log(`${N} games a cell, ${((Date.now() - t0) / 1000).toFixed(0)} s, broken games ${bad}`); kids.forEach(w => w.kill()); process.exit(bad ? 1 : 0); })();
}
