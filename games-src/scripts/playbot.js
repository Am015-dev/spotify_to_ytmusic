#!/usr/bin/env node
/* playbot: headless rules + strategy check through window.GXDEV_ACT on a locally built game.
   node games-src/scripts/playbot.js <slug|all> [--moves 200] [--games 40] [--cap 400] [--budget 240] [--stage DIR] [--no-build]
   Builds the game(s) with build-all.py into a temp stage (dev hooks live only in local builds), serves it on 127.0.0.1,
   then per game: (a) choice count per bot turn, (b) stalls / exceptions / reaching a winner, (c) RULES-CHECKLIST.json
   predicates over (B=state before, m=move, A=state after, seat), (d) greedy (1-ply lookahead on a score) vs random over
   paired seeds. Writes games-src/REVIEWS/playbot.md (+ .json), exits 1 when any game fails. Fixes nothing. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), cp = require('child_process');
const SRC = path.resolve(__dirname, '..'), REPO = path.dirname(SRC);
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const MOVES = +opt('moves', 200), GAMES = +opt('games', 40), CAP = +opt('cap', 400), BUDGET = +opt('budget', 240) * 1000;
const OUT = opt('out', path.join(SRC, 'REVIEWS', 'playbot.md'));
let { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(SRC, 'node_modules', 'playwright')); } })();

// slug -> source dir (for RULES-CHECKLIST.json), from build-all.py's GAMES table
function srcDirs() { const t = fs.readFileSync(path.join(SRC, 'scripts', 'build-all.py'), 'utf8'), m = {}; let r; const re = /^\s*"([\w-]+)":\s*\("([^"]+)"/gm; while ((r = re.exec(t))) m[r[1]] = r[2]; return m; }
function checklist(slug, dirs) {
  for (const d of [slug, dirs[slug]].filter(Boolean)) { const f = path.join(SRC, d, 'RULES-CHECKLIST.json'); if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8')); }
  return null;
}
function serve(root) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.css': 'text/css' };
  return new Promise(res => { const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = [path.join(root, p), path.join(REPO, 'games', p)].find(x => fs.existsSync(x) && fs.statSync(x).isFile());
    if (!f) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => res(s)); });
}

// ---- in-page helpers (evaluated as a classic script so they see the game's top-level G / UI bindings) ----
const HELPERS = String.raw`
window.__pb = (function () {
  function g() { try { return G; } catch (e) { return null; } }
  function setG(v) { G = v; }
  function snap() { var x = g(); try { return x ? JSON.parse(JSON.stringify(x)) : null; } catch (e) { return null; } }
  function fp() { var x = g(); if (!x) return 'none'; var s; try { s = JSON.stringify(x); } catch (e) { s = String(Math.random()); } var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
  var CFG = {};
  function ev(src, extra) { return Function('G', 'seat', 'S', 'return (' + src + ')')(g(), extra && extra.seat, extra); }
  function players() { var x = g() || {}; return [x.players, x.P, x.seats, x.cars, x.pl, x.ps, x.houses, x.sides].find(Array.isArray) || []; }
  function num(p) { if (p == null) return 0; if (typeof p === 'number') return p; var ks = ['score', 'vp', 'VP', 'pts', 'points', 'fame', 'prestige', 'gold', 'coins', 'pos', 'v']; for (var i = 0; i < ks.length; i++) if (typeof p[ks[i]] === 'number') return p[ks[i]]; return 0; }
  function scores() { if (CFG.scores) try { return ev(CFG.scores); } catch (e) { return []; } return players().map(num); }
  function score(seat) { if (CFG.score) try { return +ev(CFG.score, { seat: seat }) || 0; } catch (e) { return 0; } var s = scores(); var me = s[seat] || 0, best = -1e9; s.forEach(function (v, i) { if (i !== seat && v > best) best = v; }); return s.length > 1 ? me - best : me; }
  function over() { var x = g(); if (!x) return false; if (CFG.over) try { return !!ev(CFG.over); } catch (e) { return false; }
    return !!(x.over || x.gameOver || x.finished || x.done === true || (x.winner != null && x.winner !== -1 && x.winner !== false) || x.win) || /^(over|end|gameover|done|final|finished|ended)$/.test(String(x.phase || '')); }
  function winner() { var x = g(); if (CFG.winner) try { return ev(CFG.winner); } catch (e) { return null; } if (x.winner != null) return x.winner; if (x.win != null) return typeof x.win === 'object' ? (x.win.side != null ? x.win.side : x.win.winner != null ? x.win.winner : JSON.stringify(x.win)) : x.win;
    var s = scores(); if (!s.length) return null; var b = 0; s.forEach(function (v, i) { if (v > s[b]) b = i; }); return b; }
  function won(seat) { if (CFG.won) try { return !!ev(CFG.won, { seat: seat }); } catch (e) { return false; } var w = winner(); return w === seat || w === String(seat); }
  function leader() { var s = scores(); if (!s || s.length < 2) return null; var b = 0; s.forEach(function (v, i) { if (v > s[b]) b = i; }); return b; }
  function mine() { try { return !!ev(CFG.mine); } catch (e) { return true; } }
  function acts() { try { return Object.keys(GXDEV_ACT('list').actions || {}); } catch (e) { return []; } }
  function legal() { try { var L = GXDEV_ACT('legal'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function seatNow() { if (CFG.seat) try { return ev(CFG.seat); } catch (e) {} var x = g() || {}; var k = ['cur', 'turn', 'side', 'p', 'active', 'who', 'pi', 'toMove'].find(function (k) { return typeof x[k] === 'number'; }); return k ? x[k] : 0; }
  function moveSync(i, L) { var B = snap(), seat = seatNow(), m = L[i] && L[i].move, err = null; try { GXDEV_ACT('move', { index: i }); } catch (e) { err = String(e && e.message || e); } return { B: B, A: snap(), m: m, seat: seat, err: err }; }
  // greedy: try every legal move on a copy of G with timers frozen, keep the best score for the moving seat, restore
  function greedy(L, seat) {
    var S = JSON.stringify(g()), U = null; try { U = window.UI ? JSON.stringify(UI) : null; } catch (e) {}
    var st = window.setTimeout, si = window.setInterval, raf = window.requestAnimationFrame, best = -1e18, bi = 0, n = Math.min(L.length, 40);
    var pick = L.length > 40 ? L.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 40) : L.slice(); bi = pick[0];
    window.setTimeout = function () { return 0; }; window.setInterval = function () { return 0; }; window.requestAnimationFrame = function () { return 0; };
    try { pick.forEach(function (i) { setG(JSON.parse(S)); if (U) try { Object.assign(UI, JSON.parse(U)); } catch (e) {}
      var v; try { GXDEV_ACT('move', { index: i }); v = over() ? (won(seat) ? 1e9 : -1e9) : score(seat); } catch (e) { v = -1e17; }
      v += Math.random() * 1e-6; if (v > best) { best = v; bi = i; } }); }
    finally { setG(JSON.parse(S)); if (U) try { Object.assign(UI, JSON.parse(U)); } catch (e) {} window.setTimeout = st; window.setInterval = si; window.requestAnimationFrame = raf; }
    return bi;
  }
  return { cfg: function (c) { CFG = c || {}; }, snap: snap, fp: fp, over: over, winner: winner, won: won, score: score, scores: scores, leader: leader, acts: acts, legal: legal, moveSync: moveSync, greedy: greedy, seatNow: seatNow, mine: mine, has: function () { return typeof window.GXDEV_ACT === 'function'; } };
})();`;
const DEFAULT_UI = '^(continue|start( the)? day|start round|next( round| turn)?|ok|done|resolve|end (turn|day)|no boost|boost|keep|skip|confirm|go)\\b';
const SEED = `(()=>{let s=1;window.__pbSeed=n=>{s=(n>>>0)||1};window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),200);Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};})();`;

async function settle(page, ms) { // fast-forward the fake clock until the bot can act, the game ends, or nothing moves
  let last = null, still = 0;
  for (let k = 0; k < 60; k++) {
    if (k) await page.clock.runFor(ms || 1000).catch(() => {});
    const r = await page.evaluate('({n: __pb.legal().length, o: __pb.over(), f: __pb.fp()})');
    if (r.o || r.n) return r;
    if (r.f === last) { if (++still >= 2) return r; } else { still = 0; last = r.f; }
  }
  return { n: 0, o: false, stuck: true };
}

async function newGame(page, cfg, seed) {
  await page.evaluate(`__pbSeed(${seed})`);
  const args = Object.assign({ seed }, cfg.newGame || {});
  await page.evaluate(a => GXDEV_ACT('newGame', a), args);
  return settle(page);
}

// plays until over or cap; returns per-game stats. policy: 'random' | 'greedy'
async function playOne(page, cfg, policy, seed, rec, cap) {
  cap = cap || CAP;
  const bad = new Set(); let r = await newGame(page, cfg, seed), moves = 0, seat = null, leaders = new Set(), presses = 0;
  while (moves < cap && Date.now() < rec.deadline) {
    if (r.o) break;
    const L = await page.evaluate('__pb.legal()');
    if (!L.length) {
      const acts = await page.evaluate('__pb.acts()');
      let ok = false; const f0 = await page.evaluate('__pb.fp()');
      if (acts.includes('press')) ok = await page.evaluate(() => { try { GXDEV_ACT('press'); return true; } catch (e) { return false; } });
      if (ok) { await page.clock.runFor(300).catch(() => {}); ok = (await page.evaluate('__pb.fp()')) !== f0 || (await page.evaluate('__pb.legal().length')) > 0; }
      if (!ok) { // decision not exposed through GXDEV_ACT: answer it with a visible button, like a player would
        const t = await page.evaluate(([re, pol]) => { const R = new RegExp(re, 'i'); const bs = [...document.querySelectorAll('button, .btn')].filter(b => b.offsetParent && !b.disabled && b.getBoundingClientRect().width > 0 && R.test(b.textContent.trim()));
          if (!bs.length) return null; const b = pol === 'greedy' ? bs[0] : bs[Math.floor(Math.random() * bs.length)]; b.click(); return b.textContent.trim().slice(0, 24); }, [cfg.ui || DEFAULT_UI, typeof policy === 'string' ? policy : 'random']);
        if (t) { ok = true; rec.ui[t] = (rec.ui[t] || 0) + 1; rec.uiN++; }
      }
      if (ok) { presses++; r = await settle(page); if (presses > CAP * 4) { rec.stalls.push(`seed ${seed}: press loop` + await stallInfo(page)); break; } continue; }
      rec.stalls.push(`seed ${seed}: no legal move and no progress after ${moves} moves` + await stallInfo(page)); break;
    }
    const s = await page.evaluate('__pb.seatNow()'); if (seat == null) seat = s;
    if (cfg.mine && !(await page.evaluate('__pb.mine()'))) { const f0 = await page.evaluate('__pb.fp()'); await page.clock.runFor(1000).catch(() => {}); r = await settle(page);
      if (cfg.kick && (await page.evaluate('__pb.fp()')) === f0) { await page.evaluate(k => { try { Function(k)(); } catch (e) {} }, cfg.kick); rec.kicks = (rec.kicks || 0) + 1; r = await settle(page); } if (++presses > cap * 8) { rec.stalls.push(`seed ${seed}: rival never finished its turn` + await stallInfo(page)); break; } continue; }
    if (rec.turns) { rec.turns.n++; if (L.length <= 1) rec.turns.forced++; if (L.length === 0) rec.turns.zero++; }
    const fpB = await page.evaluate('__pb.fp()');
    const okIdx = L.map((_, j) => j).filter(j => !bad.has(fpB + ':' + j));
    if (!okIdx.length) { rec.stalls.push(`seed ${seed} move ${moves}: every legal move failed (dead end)` + await stallInfo(page)); break; }
    const pol = typeof policy === 'object' ? (policy[s] || 'random') : policy;
    const i = pol === 'greedy' ? await page.evaluate(`__pb.greedy(${JSON.stringify(okIdx)}, ${JSON.stringify(s)})`) : okIdx[Math.floor(Math.random() * okIdx.length)];
    const res = await page.evaluate(`__pb.moveSync(${i}, ${JSON.stringify(L)})`);
    moves++;
    if (res.err) { rec.errors.push(`seed ${seed} move ${moves}: ${res.err}`); bad.add(fpB + ':' + i); }
    else { if (res.A && JSON.stringify(res.A) === JSON.stringify(res.B) && (await page.evaluate('__pb.fp()')) === fpB) bad.add(fpB + ':' + i), rec.noops = (rec.noops || 0) + 1; else if (0) rec.stalls.push(`seed ${seed} move ${moves}: accepted move changed nothing`); rec.onMove && rec.onMove(res); }
    r = await settle(page);
    const ld = await page.evaluate('__pb.leader()'); if (ld != null) { leaders.add(ld); rec.hasLeader = true; }
  }
  const over = await page.evaluate('__pb.over()');
  const out = { over, moves, seat, policy, seed, won: over ? await page.evaluate(`__pb.won(${JSON.stringify(seat ?? 0)})`) : false, score: await page.evaluate(`__pb.score(${JSON.stringify(seat ?? 0)})`), winner: over ? await page.evaluate('__pb.winner()') : null, leaders: leaders.size };
  return out;
}

function compileRules(list) {
  return (list || []).map(r => { let fn = null, cerr = null; try { fn = new vm.Script('(' + r.predicate + ')'); } catch (e) { cerr = e.message; } return { id: r.id, text: r.text, fn, cerr, app: 0, fail: 0, err: 0, ex: '' }; });
}
function checkRules(rules, res) {
  for (const r of rules) { if (!r.fn) continue;
    try { const v = r.fn.runInNewContext({ B: res.B, A: res.A, m: res.m, seat: res.seat, Math, JSON, Array, Object, Number, String }, { timeout: 200 });
      if (v === null || v === undefined) continue; r.app++; if (v === false) { r.fail++; if (!r.ex) r.ex = JSON.stringify(res.m).slice(0, 120); } }
    catch (e) { r.err++; if (!r.ex) r.ex = 'ERR ' + e.message.slice(0, 100); } }
}

const stallInfo = async page => { try { return ' [' + JSON.stringify(await page.evaluate(() => { const g = window.GXDEV_GAME && GXDEV_GAME(); const x = g && g.summary || {}; let b = []; try { b = [...document.querySelectorAll('button, .btn')].filter(e => e.offsetParent && !e.disabled).map(e => e.textContent.trim().slice(0, 16)).slice(0, 8); } catch (e) {} let pp = null, sa = null; try { pp = planProblems(); sa = storyActive(); const pl = placedIds(); pp.push(...allPawns().filter(p => !pl.has(p.id)).map(p => p.id + (p.x ? 'x' : '') + ':' + G.plan.acts.map(a => a.type + '=' + placeWhy(p.id, a.type, a.tgt, a.alt) + '|pw=' + a.pw.join('+')).join(';') + ' legalTiles=' + (typeof BF !== 'undefined' ? BF.legal(p).join(',') : '?'))); } catch (e) { pp = (pp || []).concat('ERR ' + e.message); } return { pp, sa, ph: x.phase, rd: x.round, q: typeof G !== 'undefined' && G && G.q ? (G.q.title || '').slice(0, 50) + ' who=' + G.q.who : null, stk: typeof G !== 'undefined' && G ? G.stk.slice(-2).map(f => f.f) : null, btns: b }; })).slice(0, 2000) + ']'; } catch (e) { return ''; } };
async function runGame(browser, base, slug, dirs) {
  const cl = checklist(slug, dirs), cfg = (cl && cl.playbot) || {};
  const rec = { slug, budget: cfg.budget, ui: {}, uiN: 0, errors: [], stalls: [], pageErrors: [], turns: { n: 0, forced: 0, zero: 0 }, deadline: Date.now() + (cfg.budget ? cfg.budget * 1000 : BUDGET), rules: compileRules(cl && cl.rules), notes: [] };
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', e => rec.pageErrors.push((String(e.message).slice(0, 160) + ' @ ' + String(e.stack || '').split('\n').slice(1, 4).map(l => l.trim()).join(' < ')).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|net::/.test(m.text())) rec.pageErrors.push(m.text().slice(0, 160)); });
  await page.addInitScript(SEED);
  await page.clock.install();
  try {
    await page.goto(`${base}/${slug}/?dev=1`, { waitUntil: 'load', timeout: 30000 });
    await page.clock.runFor(3000);
    await page.evaluate(HELPERS); await page.evaluate(c => __pb.cfg(c), cfg);
    if (!(await page.evaluate('__pb.has()'))) { rec.notes.push('no GXDEV_ACT'); return finish(rec); }
    // (a)(b)(c): MOVES random moves across as many games as needed
    rec.onMove = res => checkRules(rec.rules, res);
    let played = 0, seed = 1000, finished = 0, guard = 0;
    while (played < MOVES && Date.now() < rec.deadline && guard++ < 50) {
      const g = await playOne(page, cfg, 'random', seed++, rec, Math.min(CAP, MOVES - played)); played += g.moves; if (g.over) finished++;
      if (!g.over && g.moves >= CAP && played <= MOVES) rec.stalls.push(`seed ${g.seed}: no winner within ${CAP} moves`);
      if (!g.moves) break;
    }
    rec.played = played; rec.finished = finished; rec.onMove = null; const t = rec.turns; rec.turns = null;
    // (d) strategy: paired seeds, random then greedy on the same seed
    const pairs = Math.floor(GAMES / 2), st = { pairs: 0, gBetter: 0, rBetter: 0, ties: 0, gWins: 0, rWins: 0, winners: new Set(), leaderChanges: 0, games: 0, unfinished: 0 };
    if (cfg.vs) for (let k = 0; k < GAMES && Date.now() < rec.deadline; k++) { // greedy on one seat, random on the others, seats rotate
      const gs = cfg.vs[k % cfg.vs.length], x = await playOne(page, cfg, { [gs]: 'greedy' }, 5000 + k, rec);
      st.games++; st.pairs++; if (!x.over) st.unfinished++; else st.winners.add(String(x.winner)); if (x.leaders > 1) st.leaderChanges++;
      const gw = x.over && String(x.winner) === String(gs); if (gw) { st.gBetter++; st.gWins++; } else if (x.over) { st.rBetter++; st.rWins++; } else st.ties++;
    }
    else for (let k = 0; k < pairs && Date.now() < rec.deadline; k++) {
      const a = await playOne(page, cfg, 'random', 5000 + k, rec), b = await playOne(page, cfg, 'greedy', 5000 + k, rec);
      for (const x of [a, b]) { st.games++; if (!x.over) st.unfinished++; else st.winners.add(String(x.winner)); if (x.leaders > 1) st.leaderChanges++; }
      st.pairs++; st.gWins += b.won; st.rWins += a.won;
      const va = (a.won ? 1e6 : 0) + a.score, vb = (b.won ? 1e6 : 0) + b.score;
      if (vb > va) st.gBetter++; else if (va > vb) st.rBetter++; else st.ties++;
    }
    rec.turns = t; rec.strat = st;
  } catch (e) { rec.errors.push('runner: ' + String(e.message).split('\n')[0]); }
  finally { await page.close().catch(() => {}); }
  return finish(rec);
}

function finish(rec) {
  const t = rec.turns || { n: 0, forced: 0, zero: 0 }, st = rec.strat, f = [];
  rec.forcedPct = t.n ? Math.round(100 * t.forced / t.n) : null; rec.zeroPct = t.n ? Math.round(100 * t.zero / t.n) : null;
  if (rec.notes.includes('no GXDEV_ACT')) { rec.fails = ['no GXDEV_ACT']; return rec; }
  if (!t.n) f.push('a: bot never got a legal move');
  else if (rec.forcedPct > 20) f.push(`a: ${rec.forcedPct}% turns forced (>20%)`);
  if (rec.stalls.length) f.push(`b: ${rec.stalls.length} stall(s)`);
  if (rec.noops) f.push(`b: ${rec.noops} accepted move(s) changed nothing`);
  if (rec.errors.length) f.push(`b: ${rec.errors.length} move error(s)`);
  if (rec.pageErrors.length) f.push(`b: ${rec.pageErrors.length} page exception(s)`);
  if (!rec.finished && !(rec.strat && rec.strat.games > rec.strat.unfinished)) f.push(`b: no game reached a winner within ${CAP} bot moves`);
  const rf = rec.rules.filter(r => r.fail || r.err || r.cerr); if (rf.length) f.push(`c: ${rf.length} rule(s) fail`);
  if (st && st.pairs) {
    rec.gPct = Math.round(100 * st.gBetter / st.pairs);
    rec.noStrategy = st.gBetter === st.rBetter || (rec.hasLeader && st.leaderChanges === 0) || st.winners.size < 2;
    if (rec.gPct < 65) f.push(`d: greedy beats random ${rec.gPct}% (<65)`);
    if (rec.noStrategy) f.push('d: NO-STRATEGY');
  } else f.push('d: no strategy games played');
  rec.fails = f; return rec;
}

function md(recs, meta) {
  const rank = recs.slice().sort((a, b) => b.fails.length - a.fails.length || a.slug.localeCompare(b.slug));
  let s = `# Playbot report\n\n${meta}\n\nChecks per game: (a) bot turns with <=1 legal choice (limit 20%), (b) stalls, move errors, page exceptions, reached a winner, (c) RULES-CHECKLIST.json predicates, (d) greedy (1-ply lookahead on score) vs random on paired seeds: greedy better in >=65% of pairs, leader changes, winner varies. NO-STRATEGY = greedy==random, the leader never changed, or the same winner every game.\n\n## Ranking (most failures first)\n\n| # | game | fails | forced % | zero % | moves / finished | greedy>random | NO-STRATEGY | failures |\n|---|---|---|---|---|---|---|---|---|\n`;
  rank.forEach((r, i) => { const st = r.strat; s += `| ${i + 1} | ${r.slug} | ${r.fails.length} | ${r.forcedPct ?? '-'} | ${r.zeroPct ?? '-'} | ${r.played ?? 0} / ${r.finished ?? 0} | ${st && st.pairs ? `${r.gPct}% (${st.gBetter}-${st.rBetter}-${st.ties} of ${st.pairs}; wins g${st.gWins}/r${st.rWins})` : '-'} | ${r.noStrategy ? 'YES' : st && st.pairs ? 'no' : '-'} | ${r.fails.join('; ') || 'PASS'} |\n`; });
  for (const r of rank) {
    s += `\n## ${r.slug}\n\n`;
    if (r.strat) { const st = r.strat; s += `- strategy: ${st.pairs} pairs (${st.games} games, ${st.unfinished} unfinished); greedy better ${st.gBetter}, random better ${st.rBetter}, ties ${st.ties}; winners seen: ${[...st.winners].join(', ') || '-'}; games with a leader change: ${st.leaderChanges}\n`; }
    if (r.kicks) s += `- rival AI did not take its turn after a bot move; the driver was restarted with the config kick ${r.kicks} time(s)\n`;
    if (r.uiN) s += `- decisions answered by clicking buttons (not exposed through GXDEV_ACT legal/move): ${r.uiN} (${Object.entries(r.ui).map(([k, v]) => `${k.replace(/\|/g, '/')} x${v}`).join(', ')})\n`;
    const ex = [...r.stalls.slice(0, 3), ...r.errors.slice(0, 3), ...r.pageErrors.slice(0, 3)]; if (ex.length) s += ex.map(x => `- ${x.replace(/\|/g, '/')}`).join('\n') + '\n';
    if (r.rules.length) { s += `\n| rule | text | applied | fail | result |\n|---|---|---|---|---|\n`; r.rules.forEach(x => { s += `| ${x.id} | ${x.text.replace(/\|/g, '/')} | ${x.app} | ${x.fail + x.err} | ${x.cerr ? 'BAD PREDICATE' : x.fail || x.err ? 'FAIL ' + (x.ex || '').replace(/\|/g, '/') : x.app ? 'pass' : 'not exercised'} |\n`; }); }
  }
  return s;
}

if (opt('merge', null)) { // combine earlier JSON results into one report
  const recs = [].concat(...String(opt('merge')).split(',').map(f => JSON.parse(fs.readFileSync(f, 'utf8'))));
  fs.writeFileSync(OUT, md(recs, String(opt('meta', 'Merged run.')))); console.log('report:', OUT); process.exit(recs.some(r => r.fails.length) ? 1 : 0);
}
(async () => {
  const want = argv.find(a => !a.startsWith('--') && !/^\d+$/.test(a)) || 'all';
  const dirs = srcDirs();
  let stage = opt('stage', null);
  if (!stage) { stage = fs.mkdtempSync(path.join(require('os').tmpdir(), 'playbot-'));
    const list = want === 'all' ? [] : want.split(',');
    if (!opt('no-build', false)) cp.spawnSync('python3', [path.join(SRC, 'scripts', 'build-all.py'), ...list, '--no-check', '--no-look', '--out', stage], { stdio: 'ignore' }); }
  const slugs = (want === 'all' ? fs.readdirSync(stage) : want.split(',')).filter(s => fs.existsSync(path.join(stage, s, 'index.html')) && /GXDEV_ACT/.test(fs.readFileSync(path.join(stage, s, 'index.html'), 'utf8')));
  if (!slugs.length) { console.error('no built game with GXDEV_ACT for', want); process.exit(2); }
  const srv = await serve(stage), base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const recs = [];
  for (const s of slugs) { const t0 = Date.now(); const r = await runGame(browser, base, s, dirs); recs.push(r); console.log(`${r.fails.length ? 'FAIL' : 'PASS'} ${s} (${Math.round((Date.now() - t0) / 1000)} s) ${r.fails.join('; ')}`); }
  await browser.close(); srv.close();
  const meta = `Run ${new Date().toISOString().slice(0, 16)} UTC; ${MOVES} random moves per game for (a)-(c), ${GAMES} games for (d), cap ${CAP} bot moves per game, ${BUDGET / 1000} s budget per game.`;
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, md(recs, meta));
  fs.writeFileSync(OUT.replace(/\.md$/, '.json'), JSON.stringify(recs.map(r => Object.assign({}, r, { rules: r.rules.map(x => ({ id: x.id, text: x.text, cerr: x.cerr, app: x.app, fail: x.fail, err: x.err, ex: x.ex })), strat: r.strat && Object.assign({}, r.strat, { winners: [...r.strat.winners] }) })), null, 1));
  console.log('report:', path.relative(REPO, OUT));
  process.exit(recs.some(r => r.fails.length) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
