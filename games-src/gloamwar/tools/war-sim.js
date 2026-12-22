// Plays short and long wars between the computer players, in node, and prints one row per Empire plan.
// node tools/war-sim.js [--war gold|long] [--n 200] [--from 1] [--secs 50] [--quick] [--d normal] [--g normal] [--procs 4] [--choices]
//   --quick: N=6 games per plan, invariants checked after every move; exit 1 on a violation, an error, or a game still running after 60 rounds.
//   --choices: at --pos 10 random Empire decisions (act phase, no pending question, first or second die of a round) take the best
//   candidate of each action kind, play each out --play 30 times with normal players from the same seeds, print the win % per kind.
// Lead: race(s) (engine.js) of both sides; the lead changes hands when the other side is ahead by 0.03 or more.
var fork = require('child_process').fork, path = require('path');
var MAXR = 60, LEAD = 0.03;
var KIND = { cmove: 'walk', chide: 'walk', csep: 'walk', charmove: 'walk', nzmove: 'walk', amove: 'march', lmove: 'march', attack: 'attack', lattack: 'attack', sortie: 'attack', dip: 'levy', recruit: 'recruit', card: 'card', draw: 'draw', hero: 'hero', minion: 'hero' };
var KINDS = ['walk', 'march', 'attack', 'levy', 'recruit', 'card', 'draw', 'hero'];

function kindOf(m) { return m && m.t === 'die' ? KIND[m.a] || null : null; }
function newG(W, war, seed) { return W.newGame({ seed: seed, deal: war === 'long' ? undefined : W.warDeal(war) }); }

// one game between the computer players; returns the numbers the table needs
function runGame(W, o) {
  var G = newG(W, o.war, o.seed), st = { duty: 0, moves: 0, changes: 0, lead: null, pts: {}, positions: [] };
  if (o.plan) G.plan = { D: { k: o.plan } };
  W.AI.s = o.seed;
  var rnd = (o.seed * 7919) & 0x7fffffff; function pr() { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; return rnd / 0x7fffffff; }
  var diff = 0;
  while (!G.win && G.turn <= MAXR) {
    var s = W.sideToAct(G), lv = s === 'D' ? o.dLevel : o.gLevel;
    if (o.choice && s === 'D' && !G.pend && G.phase === 'act' && st.positions.length < o.cap && G.used.D.filter(function (u) { return u; }).length <= 1 && pr() < 0.3) st.positions.push(snapshot(W, G, o));
    var m = W.AI.move(G, lv);
    if (!m) throw new Error('no move in round ' + G.turn + ' (' + (G.pend ? G.pend.h : G.phase) + ')');
    if (s === 'D' && !G.pend && m.t === 'die') st.duty++;
    W.performMove(G, m); st.moves++;
    if (st.moves > 20000) throw new Error('game does not end: 20000 moves');
    if (o.quick) { var bad = W.checkInvariants(G); if (bad.length) throw new Error('round ' + G.turn + ': ' + bad.join('; ')); }
    var d = W.race(G, 'D') - W.race(G, 'G'), lead = d >= LEAD ? 'D' : d <= -LEAD ? 'G' : null;
    if (lead && lead !== st.lead) { if (st.lead) st.changes++; st.lead = lead; }
    diff = d;
    st.pts[G.turn] = [W.vpOf(G, 'D'), W.vpOf(G, 'G')];
  }
  if (!G.win) throw new Error('game still running after ' + MAXR + ' rounds (' + o.war + ' ' + o.plan + ' seed ' + o.seed + ')');
  return { side: G.win.side, why: G.win.why, rounds: G.turn, duty: st.duty, battles: G.stats.battles || 0, changes: st.changes, pts: st.pts, positions: st.positions, diff: diff };
}

// the position before an Empire die, with the best candidate of each action kind (WAR scores them)
function snapshot(W, G, o) {
  var saved = W.AI.s, ms = W.validMoves(G), R = W.WAR.rank(G, 'D', ms), best = {}, cands = [];
  W.AI.s = saved;
  R.forEach(function (x) { var k = kindOf(x.m); if (k && !best[k]) best[k] = x.m; });
  KINDS.forEach(function (k) { if (best[k]) cands.push({ kind: k, m: JSON.parse(JSON.stringify(best[k])) }); });
  var pos = JSON.parse(JSON.stringify(G)); pos.log = []; pos.ev = [];
  return { seed: o.seed, turn: G.turn, pos: pos, cands: cands };
}

// playouts of each candidate from the same position and the same seeds, normal players on both sides
function analyse(W, o) {
  var out = {};
  o.cands.forEach(function (c) {
    var wins = 0;
    for (var i = 0; i < o.n; i++) {
      var g = JSON.parse(JSON.stringify(o.pos));
      W.performMove(g, c.m); W.AI.s = 1000 + i;
      var k = 0;
      while (!g.win && g.turn <= MAXR && k++ < 20000) W.performMove(g, W.AI.move(g, 'normal'));
      if (g.win && g.win.side === 'D') wins++;
    }
    out[c.kind] = 100 * wins / o.n;
  });
  return out;
}

function worker() {
  var W = require(path.join(__dirname, '..', 'load.js')).fast();
  process.on('message', function (msg) {
    var res;
    try { res = { id: msg.id, ok: true, r: msg.kind === 'analyse' ? analyse(W, msg) : runGame(W, msg) }; }
    catch (e) { res = { id: msg.id, ok: false, err: String(e && e.stack || e).split('\n').slice(0, 3).join(' | ') }; }
    process.send(res);
  });
}

// runs jobs on a pool of worker processes; no new job after the deadline (if any)
function runPool(jobs, procs, deadline) {
  return new Promise(function (resolve) {
    var out = [], idx = 0, pending = 0, ws = [], done = false;
    function fin() { if (done) return; done = true; ws.forEach(function (w) { w.kill(); }); resolve(out.sort(function (a, b) { return a.id - b.id; })); }
    function feed(w) {
      if (idx < jobs.length && (!deadline || Date.now() < deadline)) { var id = idx++; pending++; w.send(Object.assign({ id: id }, jobs[id])); }
      else if (pending === 0) fin();
    }
    if (!jobs.length) return fin();
    for (var i = 0; i < Math.min(procs, jobs.length); i++) {
      var w = fork(__filename, [], { env: Object.assign({}, process.env, { WAR_SIM_TOOL_WORKER: '1' }) });
      ws.push(w);
      w.on('message', (function (w) { return function (m) { pending--; out.push({ id: m.id, ok: m.ok, r: m.r, err: m.err }); feed(w); }; })(w));
      feed(w);
    }
  });
}

function pct(a, p) { var s = a.slice().sort(function (x, y) { return x - y; }); return s.length ? s[Math.floor(p * (s.length - 1))] : 0; }

function table(results, plans) {
  var lines = ['plan    games  Empire%  won by                       rounds med (10-90)   dice  battles  lead changes'];
  var all = [];
  plans.forEach(function (p) {
    var rs = results.filter(function (x) { return x.job.name === p.name && x.job.kind === 'game' && x.ok; }).map(function (x) { return x.r; });
    if (!rs.length) { lines.push(pad(p.name, 8) + '0'); return; }
    all = all.concat(rs);
    var emp = rs.filter(function (r) { return r.side === 'D'; }).length, why = { vp: 0, kiln: 0, taint: 0 };
    rs.forEach(function (r) { why[r.why] = (why[r.why] || 0) + 1; });
    var rounds = rs.map(function (r) { return r.rounds; });
    lines.push(pad(p.name, 8) + pad(String(rs.length), 7) + pad((100 * emp / rs.length).toFixed(0), 9) +
      pad(['vp', 'kiln', 'taint'].map(function (k) { return k + ' ' + why[k]; }).join(', '), 29) +
      pad(pct(rounds, 0.5) + ' (' + pct(rounds, 0.1) + '-' + pct(rounds, 0.9) + ')', 21) +
      pad(avg(rs.map(function (r) { return r.duty; })).toFixed(1), 6) + pad(avg(rs.map(function (r) { return r.battles; })).toFixed(1), 9) +
      avg(rs.map(function (r) { return r.changes; })).toFixed(1));
  });
  lines.push('');
  lines.push('points per round (Empire / Court, mean over games):');
  [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 60].forEach(function (t) {
    var have = all.filter(function (r) { return r.pts[t]; });
    if (!have.length) return;
    lines.push('  round ' + pad(String(t), 3) + avg(have.map(function (r) { return r.pts[t][0]; })).toFixed(2) + ' / ' + avg(have.map(function (r) { return r.pts[t][1]; })).toFixed(2));
  });
  return lines.join('\n');
}
function avg(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; }
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }

function parse(argv) {
  var o = { war: 'gold', n: 200, from: 1, secs: 50, quick: false, d: 'normal', g: 'normal', procs: 4, choices: false, pos: 10, play: 30 };
  for (var i = 0; i < argv.length; i++) {
    var a = argv[i];
    if (a === '--quick') o.quick = true; else if (a === '--choices') o.choices = true;
    else if (a === '--war') o.war = argv[++i]; else if (a === '--n') o.n = +argv[++i]; else if (a === '--from') o.from = +argv[++i]; else if (a === '--secs') o.secs = +argv[++i];
    else if (a === '--d') o.d = argv[++i]; else if (a === '--g') o.g = argv[++i]; else if (a === '--pos') o.pos = +argv[++i]; else if (a === '--play') o.play = +argv[++i]; else if (a === '--procs') o.procs = +argv[++i];
    else throw new Error('unknown option ' + a);
  }
  return o;
}

function main() {
  var o = parse(process.argv.slice(2)), started = Date.now();
  var plans = [{ name: 'relic', plan: 'relic', d: o.d }, { name: 'war', plan: 'war', d: o.d }, { name: 'mix', plan: 'mix', d: o.d }, { name: 'hint', plan: 'mix', d: 'expert' }];
  if (o.quick) o.n = 6;
  if (o.choices) return choices(o);
  var jobs = [];
  for (var seed = o.from; seed < o.from + o.n; seed++) plans.forEach(function (p) { jobs.push({ kind: 'game', name: p.name, war: o.war, plan: p.plan, seed: seed, dLevel: p.d, gLevel: o.g, quick: o.quick, choice: false }); });
  var deadline = o.quick ? 0 : started + o.secs * 1000;
  runPool(jobs, o.procs, deadline).then(function (res) {
    var bad = res.filter(function (x) { return !x.ok; });
    if (bad.length) { bad.slice(0, 5).forEach(function (x) { console.log('FAIL', jobs[x.id].plan, 'seed', jobs[x.id].seed, x.err); }); if (o.quick) process.exit(1); }
    var ok = res.filter(function (x) { return x.ok; }).map(function (x) { return { ok: true, job: jobs[x.id], r: x.r }; });
    console.log(table(ok.map(function (x) { return { job: x.job, ok: true, r: x.r }; }), plans) + '\n');
    console.log(o.war + ' war, Court ' + o.g + ', ' + ok.length + ' games in ' + Math.round((Date.now() - started) / 1000) + ' s' + (bad.length ? ', ' + bad.length + ' failed' : '') + (o.quick ? ' (quick)' : ''));
    if (o.quick) console.log(bad.length ? 'quick FAILED' : 'quick ok');
    process.exit(o.quick && bad.length ? 1 : 0);
  });
}

// --choices: collect positions from normal games, then play the candidates of each
function choices(o) {
  var jobs = []; for (var seed = 1; seed <= o.pos; seed++) jobs.push({ kind: 'game', war: o.war, plan: 'mix', seed: seed, dLevel: 'normal', gLevel: 'normal', quick: false, choice: true, cap: 2 });
  runPool(jobs, o.procs, 0).then(function (res) {
    var pos = [];
    res.forEach(function (x) { if (x.ok) x.r.positions.forEach(function (p) { pos.push(p); }); });
    pos = pos.slice(0, o.pos);
    var ajobs = pos.map(function (p) { return { kind: 'analyse', pos: p.pos, cands: p.cands, n: o.play }; });
    return runPool(ajobs, o.procs, 0).then(function (ar) {
      var two = 0, sum = {}, cnt = {}, lines = [];
      ar.forEach(function (x, i) {
        if (!x.ok) { lines.push('FAIL ' + x.err); return; }
        var best = -1, ks = Object.keys(x.r);
        ks.forEach(function (k) { if (x.r[k] > best) best = x.r[k]; });
        var near = ks.filter(function (k) { return x.r[k] >= best - 10; }).length;
        if (near >= 2) two++;
        ks.forEach(function (k) { sum[k] = (sum[k] || 0) + x.r[k]; cnt[k] = (cnt[k] || 0) + 1; });
        lines.push('position ' + (i + 1) + ' (seed ' + pos[i].seed + ', round ' + pos[i].turn + '): ' + ks.map(function (k) { return k + ' ' + x.r[k].toFixed(0); }).join(', '));
      });
      console.log(lines.join('\n'));
      console.log('\nmean win % per kind:');
      KINDS.forEach(function (k) { if (cnt[k]) console.log('  ' + pad(k, 9) + (sum[k] / cnt[k]).toFixed(1) + '  (' + cnt[k] + ' positions)'); });
      console.log('\npositions with at least two kinds within 10 points of the best: ' + two + ' of ' + ar.length);
      process.exit(0);
    });
  });
}

if (process.env.WAR_SIM_TOOL_WORKER) worker(); else main();
