// Wildhaven journey sim: an AI stand-in ('normal', limited to the features the scenario has unlocked) plays every scenario
// at machine speed against the scenario's rival; measures decisions and turns, tunes the goals into the 35-85% band and
// estimates the human play time (HOURS.md).
//   node camp-sim.js [--n=14] [--ids=s01,s02] [--shard=0/4] [--out=file.json] [--tune]   run (no write unless --out / --apply)
//   node camp-sim.js --merge a.json b.json ... [--apply]                                  merge shard files, patch campaign.json, write HOURS.md
// --tune: re-pick each goal value (or the head start `edge` for win goals) so the stand-in wins about 50% of attempts.
// Time model (assumption, see HOURS.md): 18 s per human decision (a move with more than one legal choice), 4 s per rival turn
// watched, 60 s per attempt for the story, the goal sheet and the opening draft.
const fs = require('fs'), path = require('path');
const WH = require('./src/engine.js'), AI = require('./src/ai.js'), SC = require('./src/scenarios.js');
const FILE = path.join(__dirname, 'campaign.json');
const TARGET = 0.5, SEC_DEC = 20, SEC_RIVAL = 4, SEC_FIXED = 60;
const origLegal = WH.legal;
WH.legal = function (G) { return SC.filter(G, origLegal(G)); };   // the stand-in (seat 0) sees only unlocked features

// A human reads the goal and plays toward it: half of the turns the stand-in picks the move (or action) that raises the goal's main
// metric the most (cheap look-ahead through the action's sub-choices); otherwise, and when nothing helps, the normal AI plays.
const GREEDY_SKIP = { won: 1, appeal: 1, money: 1, margin: 1, rounds: 1, breaks: 1 };
function goalMetrics(c) { return c.goal.tests.filter(t => !GREEDY_SKIP[t.m] && !SC.isLimit(t)); }
function need(c, m) { return goalMetrics(c).reduce((a, t) => a + Math.max(0, Math.min(t.v, (m[t.m] || 0)) ), 0); }   // progress toward every test, capped at its target
function goalPick(G, c) {
  const tests = goalMetrics(c); if (!tests.length) return null;
  const L = WH.legal(G);
  if (L.length < 2 || (G.turn + (G.seed % 7)) % 2) return null;
  const score = m => tests.reduce((a, t) => a + Math.min(t.v, m[t.m] || 0), 0);
  const base = score(SC.metrics(G));
  let best = null, bg = 0;
  L.forEach(m => {
    const x = WH.clone(G);
    try {
      WH.apply(x, m);
      let k = 0;
      while (!x.over && k++ < 14 && x.pend.length && x.pend[x.pend.length - 1].seat === 0 && x.pend[x.pend.length - 1].k !== 'turn') {
        const l2 = WH.legal(x), gm = l2.map(mv => { const y = WH.clone(x); WH.apply(y, mv); return score(SC.metrics(y)); });
        let bi = 0; gm.forEach((v, i) => { if (v > gm[bi]) bi = i; }); WH.apply(x, l2[bi]);
      }
    } catch (e) { return; }
    const gain = score(SC.metrics(x)) - base;
    if (gain > bg) { bg = gain; best = m; }
  });
  return best;
}
function flagsFor(c, g) { const f = {}; (c.ifs || []).forEach(x => { f[x.flag] = (g % 2) ? 'b' : 'a'; }); return f; }
// one attempt: returns snapshots at every seat-0 turn start (+ the final one)
function attempt(c, g, o) {
  o = o || {};
  const st = SC.setup(c.id, {}, flagsFor(c, g), { chap: c, seed: 5000 + g * 7919 + c.id.charCodeAt(2) * 131 + c.id.charCodeAt(1) * 17 });
  const G = st.tweak(WH.newGame(st.opts)), lim = G.scn.lim, snaps = [];
  let dec = 0, rt = 0, steps = 0;
  const stopAt = o.stop || (() => false);
  while (!G.over && steps++ < 40000) {
    const top = G.pend[G.pend.length - 1], seat = WH.toMove(G);
    if (seat === 0 && top.k === 'turn') {
      const m = SC.metrics(G); snaps.push({ m, dec, rt, over: false });
      if (m.rounds >= lim) break;
      if (stopAt(c, snaps[snaps.length - 1], lim)) break;
    }
    const L = WH.legal(G);
    if (seat === 0) { if (L.length > 1) dec++; }
    else if (top.k === 'turn') rt++;
    const mv = (seat === 0 && !o.noGreedy && goalPick(G, c)) || AI.choose(G, seat === 0 ? 'normal' : (G.seats[seat].ai || 'normal'));
    WH.apply(G, mv);
  }
  const m = SC.metrics(G); snaps.push({ m, dec, rt, over: !!G.over });
  return snaps;
}
// outcome of a recorded attempt under the chapter's current tests
function outcome(c, snaps, lim) {
  for (let i = 0; i < snaps.length; i++) {
    const s = snaps[i], r = SC.evalGoal(c, s.m, s.over, lim);
    if (r.done) return { won: true, i, s, got: r.got };
    if (r.lost) return { won: false, i, s, got: r.got };
  }
  const s = snaps[snaps.length - 1]; return { won: false, i: snaps.length - 1, s, got: [false, false, false] };
}
const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.floor(f * a.length)))]; };
function limOf(c) { return c.goal.lim + (c.setup.lim || 0); }
function stats(c, runs) {
  const lim = limOf(c), res = runs.map(r => outcome(c, r, lim));
  const w = res.filter(r => r.won), l = res.filter(r => !r.won), mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const mins = r => (r.s.dec * SEC_DEC + r.s.rt * SEC_RIVAL) / 60 + SEC_FIXED / 60;
  const p = w.length / res.length;
  // retries until a win: walk the seeds in order, count attempts and minutes (each seed starts a run of attempts)
  let tries = 0, tmin = 0;
  for (let i = 0; i < res.length; i++) { let k = i, n = 0, t = 0; do { const r = res[k % res.length]; n++; t += mins(r); if (r.won) break; k++; } while (n < 12); tries += n; tmin += t; }
  return { n: res.length, p: +p.toFixed(3), p2: +(res.filter(r => r.got[1]).length / res.length).toFixed(3), p3: +(res.filter(r => r.got[2]).length / res.length).toFixed(3),
    dec: +mean(res.map(r => r.s.dec)).toFixed(1), decWin: +mean(w.map(r => r.s.dec)).toFixed(1), decLoss: +mean(l.map(r => r.s.dec)).toFixed(1),
    rounds: +mean(res.map(r => r.s.m.rounds)).toFixed(1), minWin: +mean(w.map(mins)).toFixed(1), minLoss: +mean(l.map(mins)).toFixed(1),
    tries: +(tries / res.length).toFixed(2), minutes: +(tmin / res.length).toFixed(1) };
}
function withTest(c, i, v) { const d = JSON.parse(JSON.stringify(c)); d.goal.tests[i].v = v; return d; }
// pick the goal value whose success rate is closest to the target (largest value on ties)
function tuneN(c, runs) {
  const t = c.goal.tune, lim = limOf(c); let best = null;
  for (let v = t.hi; v >= t.lo; v--) {
    const d = withTest(c, t.i, v), rate = runs.filter(r => outcome(d, r, lim).won).length / runs.length, dist = Math.abs(rate - TARGET) + (rate < 0.37 || rate > 0.82 ? 1 : 0);
    if (!best || dist < best.dist - 1e-9) best = { v, rate, dist };
  }
  return best.v;
}
function tuneStars(c, runs) {
  const lim = limOf(c), wins = runs.map(r => outcome(c, r, lim)).filter(r => r.won);
  [1, 2].forEach(k => {
    const s = c.stars[k], t = s.tune, m = s.test.m, vals = wins.map(r => r.s.m[m]);
    let v = s.test.v;
    if (vals.length >= 3) {
      if (t.dir === 'min') v = q(vals, t.q); else { v = q(vals, 1 - t.q); }
      if (t.dir === 'max' && m !== 'margin') v = Math.max(v, 1);
    }
    if (m === 'rounds') v = Math.max(1, Math.min(lim - 1, v));
    s.test.v = v;
  });
}
function applyTexts(c) {
  const n = c.goal.tests[c.goal.tune && c.goal.tune.i != null ? c.goal.tune.i : 0].v;
  if (c.goal.tpl) { c.goal.text = c.goal.tpl.replace('{n}', c.goal.tests.length > 1 && c.goal.tests[1].m === 'margin' ? c.goal.tests[1].v : n); }
  const g0 = c.goal.text;
  c.stars[0].text = g0.replace(/ within \d+ rounds/, ''); c.stars[0].want = g0; c.stars[0].how = g0;
  [1, 2].forEach(k => { const s = c.stars[k]; if (!s.tpl) return; s.text = s.tpl.replace('{v}', s.test.v); s.want = s.text; s.how = s.text; });
}
// win-the-game scenarios must end inside their round limit: set the shared head start `ff` so the leader reaches the end line at ~85% of the limit
function calibrate(cur, log) {
  for (let it = 0; it < 2; it++) {
    const v0 = [], g = [];
    for (let k = 0; k < 5; k++) {
      const s = attempt(cur, k), a = s[0].m, b = s[s.length - 1].m, lead = m => Math.max(m.vp, m.vp - Math.min(0, m.margin));
      v0.push(lead(a)); if (b.rounds > 0) g.push((lead(b) - lead(a)) / b.rounds);
    }
    const mean = x => x.reduce((p, q) => p + q, 0) / x.length, gm = Math.max(0.3, mean(g)), v00 = mean(v0), want = -gm * 0.85 * limOf(cur);
    cur.setup.ff = Math.max(8, Math.min(130, Math.round((cur.setup.ff || 0) + (want - v00))));
    if (log) log(cur.id + ' ff -> ' + cur.setup.ff + ' (growth ' + gm.toFixed(2) + '/round)');
  }
}
function runChapter(c, N, tune, log) {
  let cur = JSON.parse(JSON.stringify(c));
  const mk = () => { const a = []; for (let g = 0; g < N; g++) a.push(attempt(cur, g)); return a; };
  if (tune && cur.goal.tests.some(t => t.m === 'won')) calibrate(cur, log);
  let runs = mk();
  if (tune) {
    if (cur.goal.tune.kind === 'n') { cur.goal.tests[cur.goal.tune.i].v = tuneN(cur, runs); }
    else {
      let e = cur.setup.edge || 0, bestE = e, bestD = 9, seen = {};
      for (let it = 0; it < 6; it++) {
        cur.setup.edge = e; if (it > 0) runs = mk();
        const rate = runs.filter(r => outcome(cur, r, limOf(cur)).won).length / runs.length, d = Math.abs(rate - TARGET);
        seen[e] = rate; if (log) log(cur.id + ' edge ' + e + ' rate ' + rate.toFixed(2));
        if (d < bestD) { bestD = d; bestE = e; }
        if (rate >= 0.42 && rate <= 0.65) break;
        const step = Math.abs(rate - TARGET) > 0.3 ? 3 : Math.abs(rate - TARGET) > 0.15 ? 2 : 1;
        let ne = rate < TARGET ? e + step : e - step; ne = Math.max(c.goal.tune.lo, Math.min(c.goal.tune.hi, ne));
        if (seen[ne] != null) { ne = rate < TARGET ? e + 1 : e - 1; if (seen[ne] != null) break; }
        e = ne;
      }
      if (cur.setup.edge !== bestE) { cur.setup.edge = bestE; runs = mk(); }
    }
    tuneStars(cur, runs);
    applyTexts(cur);
  }
  const st = stats(cur, runs);
  return { id: c.id, ch: cur, stats: st };
}
function hoursMd(chs) {
  const rows = [], act = {}; let tot = 0, totOpt = 0, pmin = 1e9, pmax = 0;
  chs.forEach(c => {
    const b = c.bal; if (!b) return; tot += b.minutes; totOpt += 0.5 * (b.minWin);
    act[c.act] = (act[c.act] || 0) + b.minutes; pmin = Math.min(pmin, b.p); pmax = Math.max(pmax, b.p);
    rows.push('| ' + c.id + ' | ' + c.act + ' | ' + c.title + ' | ' + limOf(c) + ' | ' + Math.round(b.p * 100) + '% | ' + Math.round(b.p2 * 100) + '% | ' + Math.round(b.p3 * 100) + '% | ' + b.dec + ' | ' + b.rounds + ' | ' + b.tries + ' | ' + b.minutes + ' |');
  });
  const alt = (s) => chs.reduce((a, c) => a + (c.bal ? c.bal.tries * (c.bal.dec * s + c.bal.rounds * SEC_RIVAL + SEC_FIXED) / 60 : 0), 0) / 60;
  return ['# Wildhaven journey: play-time estimate', '',
    'Source: `node camp-sim.js` (AI stand-in for the human, `normal` tier limited to the unlocked features, against the scenario rival; ' + (chs.find(c => c.bal) || { bal: { n: 0 } }).bal.n + ' seeded attempts per scenario, no charter perks, choice branches a/b alternate). Numbers are stored per scenario in campaign.json `bal`.', '',
    '## Formula (assumptions)',
    '- minutes per attempt = decisions x ' + SEC_DEC + ' s + rival turns watched x ' + SEC_RIVAL + ' s + ' + SEC_FIXED + ' s (story, goal sheet, opening draft).',
    '- decision = a move of the player seat with more than one legal choice (the page auto-plays forced moves); a game stops at its win, its loss or its round limit.',
    '- ' + SEC_DEC + ' s per decision is the top of the 12-20 s range: a phone player who reads card text, taps a card, previews the hex and confirms (Wildhaven cards carry long effect text). At 12 s the total would be about ' + alt(12).toFixed(0) + ' h, at 16 s about ' + alt(16).toFixed(0) + ' h.',
    '- retries: the player retries a lost scenario until a win (1+ star); `tries` = mean attempts until the first win over the seeds, walked in order.',
    '- optional star replays (half the scenarios once more, at the win length) are listed separately and not in the total.', '',
    '## Result (' + rows.length + ' scenarios)', '| | hours |', '|---|---|',
    ...Object.keys(act).map(a => '| Act ' + a + ' | ' + (act[a] / 60).toFixed(1) + ' |'),
    '| **Main path (with retries)** | **' + (tot / 60).toFixed(1) + '** |', '| Optional star replays | ' + (totOpt / 60).toFixed(1) + ' |', '| Total with replays | ' + ((tot + totOpt) / 60).toFixed(1) + ' |', '',
    'Balance: AI-as-human win rate per scenario ' + Math.round(pmin * 100) + '% to ' + Math.round(pmax * 100) + '% (gate 35-85%). Charter perks and choice bonuses make the real game easier than this table, so retry time is lower for players who buy perks; the numbers are the floor-perk case.', '',
    '## Per scenario', '| id | act | title | rounds | win | 2 stars | 3 stars | decisions | rounds played | tries | minutes (with retries) |', '|---|---|---|---|---|---|---|---|---|---|---|', ...rows, ''].join('\n');
}
function finish(parts, apply) {
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  parts.forEach(r => { const i = data.chapters.findIndex(c => c.id === r.id); const ch = r.ch; ch.bal = r.stats; data.chapters[i] = ch; });
  if (apply) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 1));
    fs.writeFileSync(path.join(__dirname, 'HOURS.md'), hoursMd(data.chapters.filter(c => c.goal && c.goal.tests)));
  }
  return data;
}
module.exports = { attempt, outcome, stats, runChapter, hoursMd, limOf };
if (require.main === module) {
  const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
  const has = k => process.argv.includes('--' + k);
  if (has('merge')) {
    const parts = []; process.argv.filter(x => x.endsWith('.json') && !x.endsWith('campaign.json')).forEach(f => JSON.parse(fs.readFileSync(f, 'utf8')).forEach(r => parts.push(r)));
    finish(parts, true); console.log('merged ' + parts.length);
  } else {
    const N = +arg('n', 14), ids = arg('ids', null), [sh, shs] = arg('shard', '0/1').split('/').map(Number), tune = has('tune');
    const data = JSON.parse(fs.readFileSync(FILE, 'utf8')), all = data.chapters.filter(c => c.goal && c.goal.tests && (!ids || ids.split(',').includes(c.id)));
    const out = [];
    all.forEach((c, i) => {
      if (i % shs !== sh) return; const t0 = Date.now();
      const r = runChapter(c, N, tune, s => process.stderr.write(s + '\n')); out.push(r);
      process.stderr.write(c.id + ' p=' + r.stats.p + ' dec=' + r.stats.dec + ' rounds=' + r.stats.rounds + ' min=' + r.stats.minutes + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + 's)\n');
    });
    if (arg('out', null)) fs.writeFileSync(arg('out'), JSON.stringify(out));
    if (has('apply')) finish(out, true);
  }
}
