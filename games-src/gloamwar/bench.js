// Challenge bench: per chapter, a player bot vs the chapter's rival, stopped at the chapter's own turn limit.
// Bots: s_relic/s_walls/s_rally (competent leaning to one path), random (uniform legal moves, every sub-choice too), click (random tap among the buttons simple play shows; the rest is what the
// page auto-plays), lit (always the lit / primary button, else what the page auto-plays), competent (AI 'normal'), expert (AI 'expert').
//   node bench.js bot=random n=20 ids=all|c01,c05 lv=act|easy|normal|hard off=0 shard=0/1   -> JSON on stdout
const fs = require('fs'), path = require('path'), vm = require('vm');
const A = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); A[k] = v; });
global.window = {}; global.UI = { side: 'D', mode: 'camp' };
['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), { filename: f }));
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'campaign.json'), 'utf8'));
global.CAMPAIGN = DATA;
{ const s = fs.readFileSync(path.join(__dirname, 'src', 'simple.js'), 'utf8'); const cut = s.indexOf('var _gwStep'); vm.runInThisContext(s.slice(0, cut), { filename: 'simple.js' }); }
let R = 777; const rnd = () => { R = (R * 1103515245 + 12345) & 0x7fffffff; return R / 0x7fffffff; };
const pick = a => a[Math.floor(rnd() * a.length)];
function uiDecide(G) { global.G = G; UI.side = G.scn.side; SIMPLE.dieF = null; SIMPLE.intent = SIMPLE._int || null; const sv = AI.s; let d; try { d = SIMPLE.decide(); } finally { AI.s = sv; } SIMPLE._int = SIMPLE.intent; return d; }
function chooseOpt(o) { SIMPLE._int = o.atk ? { to: o.atk.to } : o.mv ? { mv: o.mv } : null; return o.m; }
const BOTS = {
  random: G => pick(validMoves(G)),
  competent: G => AI.move(G, 'normal'),
  hard: G => AI.move(G, 'hard'),
  expert: G => AI.move(G, AI.expert ? 'expert' : 'hard'),
  click: G => { const d = uiDecide(G); if (d.opts && d.opts.length) return chooseOpt(pick(d.opts)); return d.auto || pick(validMoves(G)); },
  // strategy bots (three-path chapters): the competent player leaning to one plan (same lean table as tools/arc-sim.js)
  s_relic: G => lean(G, 'relic'), s_walls: G => lean(G, 'walls'), s_rally: G => lean(G, 'rally'),
  lit: G => { const d = uiDecide(G); if (d.opts && d.opts.length) return chooseOpt(d.opts[0]); return d.auto || pick(validMoves(G)); },
};
const LEAN = { D: { relic: { cmove: 3, chide: 2.5 }, walls: { attack: 1.5, lattack: 1.5, sortie: 1.5, amove: 1, lmove: 1, recruit: 1.5 }, rally: { dip: 4, csep: 2, charmove: 1 } },
  G: { relic: { nzmove: 3 }, walls: { attack: 1.5, lattack: 1.5, sortie: 1.5, amove: 1, lmove: 1, recruit: 1.5 }, rally: { dip: 4, minion: 1.5 } } };
function lean(G, k) { const s = G.scn.side; AI.bias = { [s]: LEAN[s][k] }; try { return AI.move(G, 'normal'); } finally { AI.bias = null; } }
function lvFor(c, lv) { return !lv || lv === 'act' ? c.opponent.aiLevel : lv; }
function play(c, g, bot, lv, capAdd) {
  const flags = {}; (c.ifs || []).forEach(f => { flags[f.f] = (g % 2) ? 'b' : 'a'; });
  const feats = CAMPX.featsUpTo(DATA, c.id);
  const G = newGame({ seed: 9001 + g * 7919 + c.id.charCodeAt(2) * 31 + c.id.charCodeAt(1) * 7, deal: G => CAMPX.deal(G, c, flags, null, feats) });
  AI.s = 31 + g * 17; R = 555 + g * 101; SIMPLE._int = null;
  if (capAdd) G.scn.lim += capAdd;   // tuner: the limit lifted, win/loss turns recorded
  const me = c.setup.side, rl = lvFor(c, lv), lim = c.setup.lim; let k = 0, bad = null, dec = 0, maxTaint = 0, tk = 0, kt = 0;
  while (!G.win && k < 12000) {
    const s = sideToAct(G); let m;
    if (s === me) { if (validMoves(G).length > 1) dec++; m = BOTS[bot](G); } else m = AI.move(G, rl);
    if (!m) { bad = 'no move'; break; }
    try { performMove(G, m); } catch (e) { bad = 'throw ' + e.message; break; }
    G.ev = []; k++; if (G.F.taint > maxTaint) maxTaint = G.F.taint;
    if (G.turn !== tk) { tk = G.turn; kt = 0; } else if (++kt > 600) { bad = 'loop t' + G.turn; break; }
  }
  const won = !!(G.win && G.win.side === me);
  return { g, won, path: G.scn.won || null, turn: G.turn, lim, why: G.win ? G.win.why : 'stuck', dec, early: !won && G.turn < lim, bad, wt: won ? G.turn : null, lt: G.win && !won ? G.turn : null };
}
module.exports = { play, DATA, BOTS };
if (require.main === module) {
  const bot = A.bot || 'random', n = +(A.n || 20), off = +(A.off || 0), ids = A.ids && A.ids !== 'all' ? A.ids.split(',') : null;
  const [sh, shs] = (A.shard || '0/1').split('/').map(Number);
  const out = {};
  DATA.chapters.filter(c => !ids || ids.includes(c.id)).forEach((c, i) => {
    if (i % shs !== sh) return; const t0 = Date.now();
    const rs = []; for (let g = off; g < off + n; g++) rs.push(play(c, g, bot, A.lv));
    out[c.id] = { lv: lvFor(c, A.lv), w: rs.filter(r => r.won).length, n: rs.length, early: rs.filter(r => r.early).length, turns: +(rs.reduce((a, r) => a + r.turn, 0) / rs.length).toFixed(1), dec: Math.round(rs.reduce((a, r) => a + r.dec, 0) / rs.length), lim: rs[0].lim, why: rs.reduce((a, r) => (a[r.why] = (a[r.why] || 0) + 1, a), {}), bad: rs.filter(r => r.bad).map(r => r.bad).slice(0, 2) };
    process.stderr.write(bot + ' ' + c.id + ' ' + out[c.id].w + '/' + n + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's\n');
  });
  process.stdout.write(JSON.stringify(out));
}
