// Strategy sims for the three paths (DESIGN-PASS.md): per chapter, a bot leaning to one plan (relic / walls / rally) and the
// plain bot ('none') play N games with the limit lifted; each turn's state is recorded, so any path threshold can be scored offline.
// node tools/arc-sim.js [N=16] [from=6] [to=20] [shard=0] [shards=1] > out.json      (positions in the chapter list, 1-based)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), { filename: f }));
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'campaign.json'), 'utf8'));
const BIAS = {
  D: { none: null, relic: { cmove: 3, chide: 2.5 }, walls: { attack: 1.5, lattack: 1.5, sortie: 1.5, amove: 1, lmove: 1, recruit: 1.5 }, rally: { dip: 4, csep: 2, charmove: 1 } },
  G: { none: null, relic: { nzmove: 3 }, walls: { attack: 1.5, lattack: 1.5, sortie: 1.5, amove: 1, lmove: 1, recruit: 1.5 }, rally: { dip: 4, minion: 1.5 } }
};
function snap(G, me, walls) {
  const war = NAT_ORDER.filter(n => G.pol[n].s === 0);
  return { w: CAMPX.walked(G), r: G.F.road, x: G.F.taint, war, vp: vpOf(G, me), wl: walls ? CAMPX.met(G, walls, me) : false };
}
function play(c, strat, g, cap) {
  const me = c.setup.side, cc = JSON.parse(JSON.stringify(c)); cc.setup.lim = 99;
  const flags = {}; (c.ifs || []).forEach(f => { flags[f.f] = (g % 2) ? 'b' : 'a'; });
  const G = newGame({ seed: 5151 + g * 7919 + c.id.charCodeAt(2) * 31, deal: G => CAMPX.deal(G, cc, flags, null, CAMPX.featsUpTo(DATA, c.id)) });
  G.scn.noend = true; AI.s = 77 + g * 13;
  const walls = (c.arc.paths || []).filter(p => p.s === 'walls').map(p => p.goal)[0] || c.goal;
  AI.bias = BIAS[me][strat] ? { [me]: BIAS[me][strat] } : null;
  const tr = []; let k = 0, t = G.turn, bad = null;
  while (!G.win && k < 9000 && G.turn <= cap) {
    if (ARC.due(G)) ARC.choose(G, (g >> 1) % 2 ? 'b' : 'a');
    const s = sideToAct(G), m = AI.move(G, s === me ? 'normal' : c.opponent.aiLevel);
    if (!m) { bad = 'no move'; break; }
    try { performMove(G, m); } catch (e) { bad = 'throw ' + e.message; break; }
    G.ev = []; k++;
    if (G.turn !== t) { tr[t] = snap(G, me, walls); t = G.turn; }
  }
  if (G.win) tr[G.turn] = snap(G, me, walls);
  AI.bias = null;
  return { tr, lt: G.win && G.win.side !== me ? G.turn : null, bad };
}
if (require.main === module) {
  const N = +(process.argv[2] || 16), from = +(process.argv[3] || 6), to = +(process.argv[4] || 20), shard = +(process.argv[5] || 0), shards = +(process.argv[6] || 1);
  const out = {}; let j = 0;
  DATA.chapters.forEach((c, i) => {
    if (i + 1 < from || i + 1 > to || !c.arc || !c.arc.paths) return;
    if ((j++) % shards !== shard) return;
    const t0 = Date.now(); out[c.id] = {};
    ['none', 'relic', 'walls', 'rally'].forEach(st => { out[c.id][st] = []; for (let g = 0; g < N; g++) out[c.id][st].push(play(c, st, g, c.setup.lim + 2)); });
    process.stderr.write(c.id + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's\n');
  });
  process.stdout.write(JSON.stringify(out));
}
module.exports = { play };
