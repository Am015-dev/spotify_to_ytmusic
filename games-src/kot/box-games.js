// Whole computer games for one switch, or for all of them: every game ends, the invariants hold after every step, and who wins with what.
// node box-games.js <switch|all|mix> [games] [first game] [level]     switches: evo cult tower bers wick cost curse duo draft gift gift2 m2..m10 wick2 wmix mask xp
const vm = require('vm'), fs = require('fs'), path = require('path');
const K = process.argv[2] || 'all', N = +process.argv[3] || 40, OFF = +process.argv[4] || 0, LV = process.argv[5] || 'normal';
const pre = `var ANIM=0,AIDELAY=0,DEFN=4,DEFX='base',DEFEVO=false,YA=3,YB=0,MBT=8,DEFLV='normal',LVMIX=null,DEFEX=null;const SAVE='x';
const FACES=['1','2','3','E','C','H'];const MONS=[0,1,2,3,4,5,6,7,8].map(i=>({n:'M'+i}));function render(){};function sfx(){};function snd(){};`;
const Q = [], ctx = vm.createContext({ console, setTimeout: f => { Q.push(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, localStorage: { setItem() {}, getItem() { return null; } }, document: { addEventListener() {}, getElementById: () => null }, window: {} });
vm.runInContext(pre + ['data.js', 'box-data.js', 'engine.js', 'exp.js', 'boxes.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\nfunction schedule(){};aiWait=()=>false;', ctx);
const S = x => vm.runInContext(x, ctx), ALL = S('EXPS.map(e=>e.k)').filter(k => k !== 'duo'), t0 = Date.now();
const needEvo = ['draft', 'gift2', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm10'];
let ended = 0, bad = 0, turns = 0; const win = {}, seat = {}, end = { stars: 0, ko: 0, other: 0 };
for (let g = OFF; g < OFF + N; g++) {
  const n = K === 'duo' ? 2 : 2 + g % 5, on = K === 'all' ? ALL : K === 'mix' ? ALL.filter((_, i) => (g * 7 + i * 13) % 5 < 2) : [K], ex = {}; on.forEach(k => { ex[k] = true; });
  const evo = K === 'mix' ? g % 3 > 0 : !!ex.evo || needEvo.includes(K), xp = K === 'xp' || K === 'all' ? ['trial', 'exp'][g % 2] : K === 'mix' ? ['base', 'trial', 'exp'][g % 3] : 'base'; Q.length = 0; let k = 0, err = '';
  try {
    S(`UI.n=${n};UI.ex=${JSON.stringify(ex)};UI.evo=${evo};UI.xp='${xp}';UI.lvl='${LV}';setSeed(${7000 + g});newGame('ai')`);
    // a new monster sits in seat 1 whenever its own switch is measured
    for (; k < 12000 && !S('!!G.winner'); k++) {
      if (Q.length) Q.shift()(); else S('UI.busy=false;UI.pending=false;aiStep()');
      const b = S('checkInvariants().join("; ")'); if (b) { err = b; break; }
    }
  } catch (e) { err = String(e.stack).slice(0, 500); }
  const t = S('G.turn'); turns += t;
  if (err || !S('!!G.winner')) { bad++; console.log('BAD GAME', g, 'monsters', n, JSON.stringify(ex), 'steps', k, err, S('G.phase'), S('G.log.slice(0,4).map(l=>l.t).join(" | ")')); continue; }
  ended++; const T = S('G.winText'); end[/needed/.test(T) ? 'stars' : /Last standing/.test(T) ? 'ko' : 'other']++;
  S('G.pl.map(p=>p.m)').forEach((m, i) => { seat[m] = seat[m] || [0, 0]; seat[m][1] += 1 / n; seat[m][0] += S('G.winner') === 'P' + (i + 1) ? 1 : 0; });
}
/* every card that can fire should fire somewhere */
const cov = S('Object.keys(COV)'); fs.mkdirSync('/tmp/kotcov', { recursive: true }); fs.writeFileSync(`/tmp/kotcov/${K}-${OFF}.json`, JSON.stringify({ cov, seat }));
console.log(`${bad ? 'FAIL' : 'PASS'} box-games ${K}: ${ended}/${N} ended, ${(turns / N).toFixed(1)} rounds, stars ${end.stars}, last standing ${end.ko}, other ${end.other}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(bad ? 1 : 0);
