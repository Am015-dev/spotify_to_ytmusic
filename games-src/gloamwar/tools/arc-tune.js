// Picks each chapter's path thresholds from tools/arc-sim.js output (DESIGN-PASS.md): the relic step count (or corruption for the
// Night Court, or road step) and which nations the rally path needs, so that the plain bot wins 35-85%, every strategy bot wins
// >= 25% and no strategy dominates. Writes tools/arc-tune.json and prints a table. node tools/arc-tune.js sim0.json [sim1.json ...]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), { filename: f }));
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'campaign.json'), 'utf8'));
const sims = {}; process.argv.slice(2).forEach(f => Object.assign(sims, JSON.parse(fs.readFileSync(f, 'utf8'))));
const OUTF = path.join(__dirname, 'arc-tune.json'), TUNE = fs.existsSync(OUTF) ? JSON.parse(fs.readFileSync(OUTF, 'utf8')) : {};
const STR = ['none', 'relic', 'walls', 'rally'];
function cands(c) {
  const cc = JSON.parse(JSON.stringify(c)); const G = newGame({ seed: 777, deal: G => CAMPX.deal(G, cc, {}, null, CAMPX.featsUpTo(DATA, c.id)) });
  const me = c.setup.side, nats = NAT_ORDER.filter(n => natSide(n) === me && G.pol[n].s > 0).sort((a, b) => G.pol[a].s - G.pol[b].s);
  const relic = c.arc.paths.find(p => p.s === 'relic').goal, rally = c.arc.paths.find(p => p.s === 'rally').goal;
  const R = []; if (['walk', 'road'].indexOf(c.goal.k) >= 0) R.push(relic); else if (relic.k === 'walk') for (let n = 2; n <= 14; n++) R.push({ k: 'walk', n }); else if (relic.k === 'taint') for (let n = Math.max(2, G.F.taint + 1); n <= 11; n++) R.push({ k: 'taint', n }); else for (let n = 0; n <= 4; n++) R.push({ k: 'road', n });
  const Y = [];
  if (c.goal.k === 'war') Y.push(rally);
  else { for (let i = 0; i < nats.length; i++) for (let j = i; j < nats.length; j++) Y.push({ k: 'war', nats: nats.slice(i, j + 1) }); if (c.goal.k !== 'vp') for (let n = 2; n <= 8; n++) Y.push({ k: 'vp', n }); }
  return { R, Y, lim: c.setup.lim, hold: CAMPX.isHold(c.arc.paths.find(p => p.s === 'walls').goal) };
}
function okAt(s, g) { if (!s) return false; switch (g.k) { case 'walk': return s.w >= g.n; case 'taint': return s.x >= g.n; case 'road': return s.r >= g.n; case 'war': return (g.nats || [g.nat]).every(n => s.war.indexOf(n) >= 0); case 'vp': return s.vp >= g.n; } return false; }
function first(tr, g, L) { for (let t = 1; t <= L; t++) if (okAt(tr[t], g)) return t; return null; }
function rate(games, R, Y, L, hold) {
  let w = 0; const by = { relic: 0, walls: 0, rally: 0 };
  games.forEach(r => {
    const tr = r.tr, cand = [['relic', first(tr, R, L)], ['rally', first(tr, Y, L)]];
    let wl = null; if (hold) { const s = tr[L]; if (s && s.wl) wl = L; } else for (let t = 1; t <= L; t++) if (tr[t] && tr[t].wl) { wl = t; break; }
    cand.push(['walls', wl]);
    const ok = cand.filter(x => x[1] != null).sort((a, b) => a[1] - b[1])[0];
    if (ok && !(r.lt != null && r.lt <= ok[1])) { w++; by[ok[0]]++; }
  });
  return { p: w / games.length, by };
}
const rows = [];
Object.keys(sims).forEach(id => {
  const c = DATA.chapters.find(x => x.id === id), S = sims[id]; if (c.setup.side !== 'D') return; const cd = cands(c);
  let best = null;
  [0, 1, 2, 3, 4, 5].map(k => cd.lim - k).filter(L => L >= 3).forEach(L => cd.R.forEach(R => cd.Y.forEach(Y => {
    const rs = {}; STR.forEach(s => rs[s] = rate(S[s], R, Y, L, cd.hold));
    const ps = ['relic', 'walls', 'rally'].map(s => rs[s].p), mn = Math.min(...ps), mx = Math.max(...ps);
    let pen = 0; const pn = rs.none.p;
    if (pn < 0.35) pen += (0.35 - pn) * 4; if (pn > 0.85) pen += 1 + (pn - 0.85) * 20;
    ps.forEach(p => { if (p < 0.25) pen += (0.25 - p) * 3; });
    if (mx - mn > 0.35) pen += (mx - mn - 0.35) * 2;
    pen += Math.abs(pn - 0.6) * 0.2 + (mx - mn) * 0.2;
    if (Y.k === 'vp') pen += 0.2;   // rallying is about nations: points only when no nation set works
    // each plan should win mostly through its own path
    ['relic', 'walls', 'rally'].forEach(s => { const own = rs[s].by[s] / Math.max(1, S[s].length); if (own < 0.15) pen += (0.15 - own); });
    pen += (cd.lim - L) * 0.06;   // keep the chapter's own clock unless it is far too easy
    if (!best || pen < best.pen) best = { pen, R, Y, rs, L };
  })));
  const t = TUNE[id] = {};
  if (best.R.k === 'walk') t.walk = best.R.n; else if (best.R.k === 'taint') t.taint = best.R.n; else t.road = best.R.n;
  if (best.Y.k === 'war') t.nats = best.Y.nats; else t.vp = best.Y.n;
  t.p = +best.rs.none.p.toFixed(2); t.rates = {}; STR.forEach(s => t.rates[s] = +best.rs[s].p.toFixed(2)); t.own = {}; ['relic', 'walls', 'rally'].forEach(s => t.own[s] = +(best.rs[s].by[s] / S[s].length).toFixed(2));
  t.n = S.none.length; if (best.L !== cd.lim) t.lim = best.L;
  rows.push(id + (t.lim ? ' lim ' + t.lim : '') + ' ' + JSON.stringify(best.R) + ' ' + JSON.stringify(best.Y) + ' none ' + t.rates.none + ' relic ' + t.rates.relic + ' walls ' + t.rates.walls + ' rally ' + t.rates.rally + ' own ' + JSON.stringify(t.own) + ' pen ' + best.pen.toFixed(2));
});
fs.writeFileSync(OUTF, JSON.stringify(TUNE, null, 1) + '\n');
console.log(rows.join('\n'));
