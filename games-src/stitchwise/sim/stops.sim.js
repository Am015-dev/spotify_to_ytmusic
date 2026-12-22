// Stitchwise stop simulations. Uses worker_threads on all cores but one; every game is seeded.
//   node sim/stops.sim.js [games=200]  report: per stop and level the win rate of the plain player and of the hint player
//                                      (the string 'hard'), the share of plain games reaching each goal, the average moves.
//                                      Prints and writes sim/stops-last.txt.
//   node sim/stops.sim.js tune [games=200]  measures plain against nine strengths of the rival per stop and reads off the skill
//                                      that meets each target; writes stops[].skill = [easy, medium, hard] into journey.json.
const { Worker, isMainThread, parentPort } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const L = require('./lib.js');
const JYC = require('../src/journey-core.js');

const JOURNEY = path.join(__dirname, '..', 'journey.json');
const LAST = path.join(__dirname, 'stops-last.txt');
const DATA = JSON.parse(fs.readFileSync(JOURNEY, 'utf8'));
JYC.init(DATA);
const NSTOP = DATA.stops.length;
const LEVEL = ['Easy', 'Medium', 'Hard'];
const PLAIN = { n: 9, g: .08, r: 0, l: .3 };
const HINT = 'hard';
const CAP = 1000;          // turns; a game still running then counts as a loss and is counted in "stuck"
const BOSS_1BASED = [6, 12, 18, 24];

const seedOf = (g, i, lvl) => 1 + g * 7919 + i * 131 + lvl * 17;

function goalMet(g, st) {
  let x = st[g.k]; if (typeof x === 'boolean') x = x ? 1 : 0;
  if (!Number.isFinite(x)) return false;
  return g.op === '<=' ? x <= g.v : g.op === '>=' ? x >= g.v : false;
}

// Seat 0 is the player, seat 1 the opponent: a stop rival (number k, skill via aiSkill with the cast style) or the hint string.
// Rule, first mover and tool come from journey-core setup; `tools` overrides the tool pair when given.
function play(i, lvl, seed, player, opp, tools) {
  const set = JYC.setup(Object.assign(JYC.fresh(), { lvl }), i, {});
  const G = L.swNew({ seed, rule: set.rule, first: set.first, tool: tools || set.tool });
  const rival = typeof opp === 'number' ? L.aiSkill(opp, set.style) : opp;
  const rnd = L.swRng(seed * 3 + 11), sides = [player, rival];
  let stuck = false;
  while (!G.over) {
    if (G.turns >= CAP) { stuck = true; break; }
    const m = L.aiMove(G, sides[L.swWho(G)], rnd);
    if (!L.swApply(G, m).ok) throw new Error(`illegal move on stop ${i + 1}`);
  }
  const st = L.swStats(G, 0), goals = DATA.stops[i].goals;
  return { won: !stuck && st.won, g1: goalMet(goals[0], st), g2: goalMet(goals[1], st), moves: G.turns, stuck };
}

function targetOf(i, lvl) { // Medium: straight line 82 (stop 1) to 40 (stop 30), minus 2 on boss stops; Easy = Medium + 11 (max 86); Hard = Medium - 12
  let m = 82 + (40 - 82) * i / (NSTOP - 1);
  if (BOSS_1BASED.includes(i + 1)) m -= 2;
  if (lvl === 0) return Math.min(86, m + 11);
  if (lvl === 2) return m - 12;
  return m;
}

// win rate in percent of the plain player against rival k
function winRate(i, lvl, k, games) {
  let w = 0;
  for (let g = 0; g < games; g++) if (play(i, lvl, seedOf(g, i, lvl), PLAIN, k).won) w++;
  return 100 * w / games;
}

// one curve per stop: plain's win rate at nine strengths of the rival, made monotone, then read off at each level's target
const GRID = [0, 12, 25, 38, 50, 62, 75, 88, 100];
function curveOne(i, games) {
  const p = GRID.map(k => ({ v: winRate(i, 1, k, games), n: 1 })), st = [];
  for (const q of p) { st.push({ v: q.v, n: 1 }); while (st.length > 1 && st[st.length - 2].v < st[st.length - 1].v) { const b = st.pop(), a = st.pop(); st.push({ v: (a.v * a.n + b.v * b.n) / (a.n + b.n), n: a.n + b.n }); } }
  const y = []; st.forEach(q => { for (let j = 0; j < q.n; j++) y.push(q.v); });
  const at = target => { if (target >= y[0]) return 0; for (let j = 1; j < y.length; j++) if (y[j] <= target) return Math.round(GRID[j - 1] + (GRID[j] - GRID[j - 1]) * (y[j - 1] - target) / Math.max(.01, y[j - 1] - y[j])); return 100; };
  return { i, y, k: [0, 1, 2].map(l => at(targetOf(i, l))) };
}

function reportOne(i, lvl, games) {
  const set = JYC.setup(Object.assign(JYC.fresh(), { lvl }), i, {});
  const r = { i, lvl, k: set.k, plain: 0, hint: 0, g1: 0, g2: 0, moves: 0, stuck: 0 };
  for (let g = 0; g < games; g++) {
    const seed = seedOf(g, i, lvl);
    const p = play(i, lvl, seed, PLAIN, set.k), h = play(i, lvl, seed, HINT, set.k);
    if (p.won) r.plain++; if (h.won) r.hint++; if (p.g1) r.g1++; if (p.g2) r.g2++;
    r.moves += p.moves; if (p.stuck) r.stuck++; if (h.stuck) r.stuck++;
  }
  return { i, lvl, k: r.k, plain: 100 * r.plain / games, hint: 100 * r.hint / games, g1: 100 * r.g1 / games, g2: 100 * r.g2 / games, moves: r.moves / games, stuck: r.stuck };
}

function handle(t) {
  if (t.type === 'report') return reportOne(t.i, t.lvl, t.games);
  if (t.type === 'curve') return curveOne(t.i, t.games);
  throw new Error('unknown task ' + t.type);
}

// ---- worker pool over all cores but one
function runPool(tasks) {
  return new Promise((resolve, reject) => {
    const out = new Array(tasks.length);
    if (!tasks.length) return resolve(out);
    const n = Math.max(1, Math.min(tasks.length, (os.cpus().length || 2), Number(process.env.WORKERS) || 99));
    let next = 0, done = 0;
    const feed = w => { if (next < tasks.length) { w.task = next; w.postMessage(tasks[next++]); } else w.terminate(); };
    for (let j = 0; j < n; j++) {
      const w = new Worker(__filename);
      w.on('message', res => { out[w.task] = res; done++; if (done === tasks.length) resolve(out); feed(w); });
      w.on('error', reject);
      feed(w);
    }
  });
}

function pad(s, n) { s = String(s); return s.length >= n ? s : s + ' '.repeat(n - s.length); }
function rpad(s, n) { s = String(s); return s.length >= n ? s : ' '.repeat(n - s.length) + s; }

async function report(games) {
  const tasks = [];
  for (let i = 0; i < NSTOP; i++) if (!process.env.ONLY || process.env.ONLY.split(',').includes(String(i + 1))) for (let lvl = 0; lvl < 3; lvl++) tasks.push({ type: 'report', i, lvl, games });
  const rows = await runPool(tasks);
  const lines = [];
  lines.push(`Stitchwise stops: ${games} games per cell, seed-fixed. plain = {n:9,g:.08,r:0,l:.3}; hint = 'hard'. Rival = aiSkill(k, style).`);
  lines.push(`stop  name                    level    k   plain%  hint%  goal1%  goal2%  moves`);
  let stuck = 0;
  for (const r of rows) {
    stuck += r.stuck;
    lines.push(`${rpad(r.i + 1, 4)}  ${pad(DATA.stops[r.i].name, 22)}  ${pad(LEVEL[r.lvl], 7)} ${rpad(r.k, 3)}  ${rpad(r.plain.toFixed(1), 6)}  ${rpad(r.hint.toFixed(1), 5)}  ${rpad(r.g1.toFixed(1), 6)}  ${rpad(r.g2.toFixed(1), 6)}  ${rpad(r.moves.toFixed(1), 6)}`);
  }
  lines.push(`games stopped at the turn cap (counted as losses): ${stuck}`);
  const text = lines.join('\n') + '\n';
  process.stdout.write(text);
  if (!process.env.ONLY) fs.writeFileSync(LAST, text);
}

async function tune(games) {
  const rows = await runPool(Array.from({ length: NSTOP }, (_, i) => ({ type: 'curve', i, games })));
  for (const r of rows) {
    console.log(`${rpad(r.i + 1, 3)} ${pad(DATA.stops[r.i].name, 22)} curve ${r.y.map(v => rpad(v.toFixed(0), 3)).join(' ')} | targets ${[0, 1, 2].map(l => targetOf(r.i, l).toFixed(0)).join(' ')} | k ${r.k.join(' ')}`);
    [0, 1, 2].forEach(l => { const t = targetOf(r.i, l); if (t > r.y[0] + 3 || t < r.y[8] - 3) console.log(`    NOTE ${LEVEL[l]} target ${t.toFixed(0)} is out of reach`); });
  }
  writeSkills(rows.map(r => r.k));
}

// Insert or replace the skill key on each stop's first line (the one with "name" and "rival"); no other text changes.
function writeSkills(skills) {
  const lines = fs.readFileSync(JOURNEY, 'utf8').split('\n');
  let j = 0;
  for (let n = 0; n < lines.length; n++) {
    if (!/^\s*\{ "name": /.test(lines[n]) || !lines[n].includes('"rival":')) continue;
    if (j >= NSTOP) throw new Error('more stop lines than stops');
    lines[n] = lines[n].replace(/"skill": \[[^\]]*\], /, '').replace(/^(\s*\{ "name": "[^"]*", )/, `$1"skill": [${skills[j].join(', ')}], `);
    j++;
  }
  if (j !== NSTOP) throw new Error(`found ${j} stop lines, expected ${NSTOP}`);
  const out = lines.join('\n');
  JSON.parse(out); // still valid JSON
  fs.writeFileSync(JOURNEY, out);
}

if (isMainThread) {
  const arg = process.argv[2];
  (arg === 'tune' ? tune(Number(process.argv[3]) || 200) : report(Number(arg) || 200)).catch(e => { console.error(e); process.exitCode = 1; });
} else {
  parentPort.on('message', t => parentPort.postMessage(handle(t)));
}
