// Stitchwise tools: the hint player with a tool against the same hint player without it (opponent: 'hard').
// Six stops spread over the journey (stop 1 has no rule); same seeds for with and without. Medium stop setup.
//   node sim/tools.sim.js [games=1500]   prints and writes sim/tools-last.txt; exit code 1 when a tool moves the win rate by more than 5 points.
const { Worker, isMainThread, parentPort } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const L = require('./lib.js');
const JYC = require('../src/journey-core.js');

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'journey.json'), 'utf8'));
JYC.init(DATA);
const LAST = path.join(__dirname, 'tools-last.txt');
const HINT = 'hard';
const CAP = 1000;
const STOPS = [0, 5, 11, 17, 23, 29]; // stops 1, 6, 12, 18, 24, 30 (stop 1 has no rule)
const TOOLS = DATA.tools.map(t => t.id);
const MAX_DIFF = 5;

const seedOf = (g, i) => 1 + g * 7919 + i * 131 + 1 * 17;

function goalMet(g, st) {
  let x = st[g.k]; if (typeof x === 'boolean') x = x ? 1 : 0;
  if (!Number.isFinite(x)) return false;
  return g.op === '<=' ? x <= g.v : g.op === '>=' ? x >= g.v : false;
}

// seat 0 is the player (hint, holds `tool` or nothing), seat 1 the opponent (hint, no tool); rule and first mover from the stop
function play(i, seed, tool) {
  const set = JYC.setup(Object.assign(JYC.fresh(), { lvl: 1 }), i, {});
  const G = L.swNew({ seed, rule: set.rule, first: set.first, tool: [tool, null] });
  const rnd = L.swRng(seed * 3 + 11), sides = [HINT, HINT];
  let stuck = false;
  while (!G.over) {
    if (G.turns >= CAP) { stuck = true; break; }
    const m = L.aiMove(G, sides[L.swWho(G)], rnd);
    if (!L.swApply(G, m).ok) throw new Error(`illegal move on stop ${i + 1}`);
  }
  return !stuck && L.swStats(G, 0).won;
}

function toolCell(tool, i, games) {
  let with_ = 0, without = 0;
  for (let g = 0; g < games; g++) {
    const seed = seedOf(g, i);
    if (play(i, seed, tool)) with_++;
    if (play(i, seed, null)) without++;
  }
  return { tool, i, with: 100 * with_ / games, without: 100 * without / games };
}

function handle(t) { return toolCell(t.tool, t.i, t.games); }

function runPool(tasks) {
  return new Promise((resolve, reject) => {
    const out = new Array(tasks.length);
    if (!tasks.length) return resolve(out);
    const n = Math.max(1, Math.min(tasks.length, (os.cpus().length || 2) - 1));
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

async function main(games) {
  const tasks = [];
  for (const tool of TOOLS) for (const i of STOPS) tasks.push({ tool, i, games });
  const rows = await runPool(tasks);
  const lines = [];
  lines.push(`Tools: hint player with / without the tool against hint ('hard'), ${games} games per cell, same seeds. Points of win rate.`);
  lines.push(`tool       ` + STOPS.map(i => rpad('s' + (i + 1), 14)).join('') + `   max|diff|`);
  let bad = [];
  for (const tool of TOOLS) {
    const cells = STOPS.map(i => rows.find(r => r.tool === tool && r.i === i));
    const diffs = cells.map(c => c.with - c.without);
    const worst = Math.max(...diffs.map(Math.abs));
    if (worst > MAX_DIFF) bad.push(tool);
    lines.push(pad(tool, 11) + diffs.map((d, k) => rpad(`${d >= 0 ? '+' : ''}${d.toFixed(1)} (${cells[k].with.toFixed(0)}/${cells[k].without.toFixed(0)})`, 14)).join('') + `   ${worst.toFixed(1)}`);
  }
  lines.push(`cells show: diff (with/without win %). ${bad.length ? 'OVER 5 POINTS: ' + bad.join(', ') : 'all tools within 5 points'}`);
  const text = lines.join('\n') + '\n';
  process.stdout.write(text);
  fs.writeFileSync(LAST, text);
  process.exitCode = bad.length ? 1 : 0;
}

if (isMainThread) {
  main(Number(process.argv[2]) || 1500).catch(e => { console.error(e); process.exitCode = 1; });
} else {
  parentPort.on('message', t => parentPort.postMessage(handle(t)));
}
