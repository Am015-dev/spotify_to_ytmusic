// Balance simulation of the journey stops in campaign.json. Headless, no DOM.
// usage: node campsim.js [N=100] [stops: all|1,4,16] [level: medium|easy|hard|all] [player: beginner|normal] [sk 0..200]
//   stops are 1-based chapter numbers; sk replaces the rivals' strength on every level.
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

const DIR = __dirname, SRC_DIR = path.join(DIR, 'game', 'src');
const FILES = ['data.js', 'exp-data.js','geo.js', 'engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js', 'camp.js'];
const LEVELS = ['easy', 'medium', 'hard'];
const WORKERS = 4;
const SET_NAMES = [['river', 'River'], ['ic', 'Taverns'], ['tb', 'Merchants'], ['abb', 'Abbots']];
// engine and camp globals the simulation needs, handed out through one object (same vm style as gauntlet.js)
const EXPORTS = ';globalThis.__X={get G(){return G},newGame,setSeed,sideToAct,aiMove,performMove,validMoves,checkInvariants,legalPlacements,figMoves,probe,placeValue,UI,TSEG,campLevel,campOpts,campMetrics};';

function loadSource() { return FILES.map(f => fs.readFileSync(path.join(SRC_DIR, f), 'utf8')).join('\n') + EXPORTS; }
function readCampaign() { return JSON.parse(fs.readFileSync(path.join(DIR, 'campaign.json'), 'utf8')); }

// own generator (mulberry32), separate from the game's rnd()
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// the human seat (0) of a 'beginner': a mix of the computer's own plan and random placements; followers only sometimes
function beginnerMove(X, R, st) {
  const G = X.G;
  if (G.step === 'place') {
    st.plan = R() < 0.5;
    if (st.plan) return X.aiMove(0);
    const t = G.cur.t;
    const ranked = X.legalPlacements(t).map(q => ({ q, v: X.placeValue(X.probe(t, q.r, q.x, q.y), 0, 'easy', { x: q.x, y: q.y, t, r: q.r }).dl[0] }));
    ranked.sort((a, b) => b.v - a.v);
    const top = ranked.slice(0, 8);
    const q = top[Math.floor(R() * top.length)].q;
    return { act: 'place', x: q.x, y: q.y, r: q.r };
  }
  if (G.step === 'fig') {
    if (st.plan) return X.aiMove(0);
    if (R() >= 0.8 || G.pl[0].sup.f <= 1) return { act: 'skip' };
    const T = G.tiles[G.cur.k];
    const ok = X.figMoves(0).filter(m => m.act === 'fig' && m.k === 'f' && 'CRM'.includes(X.TSEG[T.t][m.l].ty));
    return ok.length ? ok[Math.floor(R() * ok.length)] : { act: 'skip' };
  }
  return null;
}

// a star test from campaign.json, on the metrics of campMetrics
function testOk(t, m) { if (t.k === 'won') return m.won; return t.op === '>=' ? m[t.k] >= t.v : !!m[t.k]; }

function playGame(job, SRC, campaign) {
  const def0 = campaign.chapters[job.stop - 1];
  try {
    const ctx = { console: { log() {}, error() {} }, Math, JSON, Date, window: { CAMPAIGN: campaign } };
    vm.createContext(ctx); vm.runInContext(SRC, ctx); const X = ctx.__X;
    const seed = job.seed >>> 0, R = mulberry(seed ^ 0x51ED270B);
    const def = JSON.parse(JSON.stringify(def0));
    X.campLevel(def, job.level);
    const o = X.campOpts(def);
    if (job.sk != null) for (let i = 1; i < o.np; i++) o.sk[i] = job.sk;
    X.setSeed(seed); X.UI.sim = 1; X.newGame(o);
    const st = {}; let errs = 0, n = 0;
    try {
      while (!X.G.over && n++ < 1000) {
        const s = X.sideToAct(); if (s < 0) break;
        const m = s === 0 ? (job.player === 'beginner' ? beginnerMove(X, R, st) : X.aiMove(0)) : X.aiMove(s);
        if (!m) break;
        if (!X.performMove(m, s).success) { errs++; break; }
      }
    } catch (e) { errs++; }
    const stuck = (!X.G.over && !errs) ? 1 : 0;
    const G = X.G, met = X.campMetrics(G), won = met.won;
    const inv = X.checkInvariants().length;
    return {
      stop: job.stop, level: job.level, won, me: G.pl[0].score,
      rivals: G.pl.slice(1).map(p => p.score),
      s2: won && testOk(def0.stars[1].test, met), s3: won && testOk(def0.stars[2].test, met),
      errs, stuck, inv,
    };
  } catch (e) {
    return { stop: job.stop, level: job.level, won: false, me: 0, rivals: [], s2: false, s3: false, errs: 1, stuck: 0, inv: 0 };
  }
}

function workerMain() {
  const campaign = readCampaign(), SRC = loadSource();
  parentPort.postMessage(workerData.jobs.map(j => playGame(j, SRC, campaign)));
}

function runWorker(jobs) {
  return new Promise((resolve, reject) => {
    const w = new Worker(__filename, { workerData: { jobs } });
    w.once('message', resolve);
    w.once('error', reject);
    w.on('exit', c => { if (c) reject(new Error('worker exit ' + c)); });
  });
}

function parseArgs(argv) {
  const N = argv[0] === undefined ? 100 : Number(argv[0]);
  if (!Number.isInteger(N) || N < 1) throw new Error('N must be a positive integer');
  const stopArg = argv[1] || 'all';
  const stops = stopArg === 'all' ? Array.from({ length: 16 }, (_, i) => i + 1) : stopArg.split(',').map(Number);
  if (!stops.length || stops.some(s => !Number.isInteger(s) || s < 1 || s > 16)) throw new Error('stops: all or numbers 1..16 separated by commas');
  const level = argv[2] || 'medium';
  if (!['easy', 'medium', 'hard', 'all'].includes(level)) throw new Error('level: medium|easy|hard|all');
  const player = argv[3] || 'normal';
  if (!['beginner', 'normal'].includes(player)) throw new Error('player: beginner|normal');
  const sk = argv[4] === undefined ? null : Number(argv[4]);
  if (sk !== null && !(sk >= 0 && sk <= 200)) throw new Error('sk: a number 0..200');
  return { N, stops, levels: level === 'all' ? LEVELS : [level], player, sk };
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  const campaign = readCampaign();
  const jobs = [];
  for (const stop of a.stops) a.levels.forEach(level => {
    for (let g = 0; g < a.N; g++) {
      const seed = (Math.imul(stop, 1000003) ^ Math.imul(LEVELS.indexOf(level) + 1, 7919) ^ Math.imul(g + 1, 0x9E3779B1)) >>> 0;
      jobs.push({ stop, level, seed, player: a.player, sk: a.sk });
    }
  });
  const buckets = Array.from({ length: WORKERS }, () => []);
  jobs.forEach((j, i) => buckets[i % WORKERS].push(j));   // round-robin: every worker gets an even share of every stop and level
  const t0 = Date.now();
  const results = await Promise.all(buckets.filter(b => b.length).map(runWorker));

  const agg = new Map();
  for (const res of results.flat()) {
    const key = res.stop + '|' + res.level;
    let A = agg.get(key);
    if (!A) agg.set(key, A = { n: 0, won: 0, me: 0, riv: [], s2: 0, s3: 0, errs: 0, stuck: 0, inv: 0 });
    A.n++; if (res.won) A.won++; A.me += res.me; res.rivals.forEach((s, i) => { A.riv[i] = (A.riv[i] || 0) + s });
    if (res.s2) A.s2++; if (res.s3) A.s3++;
    A.errs += res.errs; A.stuck += res.stuck; A.inv += res.inv;
  }

  console.log(`campsim: N=${a.N} games per stop and level, player=${a.player}, sk=${a.sk === null ? 'chapter' : a.sk}, workers=${buckets.filter(b => b.length).length}`);
  for (const stop of a.stops) {
    const c = campaign.chapters[stop - 1], ex = (c.setup && c.setup.ex) || {};
    const sets = ['Base', ...SET_NAMES.filter(([k]) => ex[k]).map(([, n]) => n)].join('+');
    for (const level of a.levels) {
      const A = agg.get(stop + '|' + level);
      if (!A) continue;
      const pct = A.won / A.n * 100;
      const best = A.riv.length ? Math.max(...A.riv.map(s => (s || 0) / A.n)) : 0;
      const share = k => A.won ? (k / A.won * 100).toFixed(0) + '%' : '-';
      console.log(`#${String(stop).padStart(2)} ${c.title} | ${level} | sets ${sets} | tiles ${c.setup.tiles} | win ${pct.toFixed(1)}% | me ${(A.me / A.n).toFixed(1)} | best rival ${best.toFixed(1)} | stars2 ${share(A.s2)} stars3 ${share(A.s3)} | errors ${A.errs + A.stuck + A.inv} (err ${A.errs}, stuck ${A.stuck}, inv ${A.inv})`);
    }
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

if (isMainThread) {
  main().catch(e => { console.error(e.message || e); process.exit(1); });
} else {
  workerMain();
}
