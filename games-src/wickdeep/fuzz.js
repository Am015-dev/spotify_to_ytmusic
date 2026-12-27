// Wickdeep fuzz: a RANDOM bot (uniform over legal moves, incl. start hexes) plays every scenario; invariants after every move.
// Also measures the random bot's win rate (must stay <= 5%: the game needs decisions, not luck). node fuzz.js [games per scenario]
global.window = global;
['data', 'scen', 'foes', 'gear', 'cards', 'heroes2', 'pub', 'regions', 'tune', 'story', 'craft', 'pubrules', 'walls', 'engine', 'ai'].forEach(f => require('./src/' + f + '.js'));
const D = WDD, E = WD, N = +process.argv[2] || 6;
let games = 0, wins = 0, errs = 0, moves = 0;
let s0 = 12345; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
for (const s of D.SCEN_LIST) {
  for (let i = 0; i < N; i++) {
    const cls = [['warden', 'ringer'], ['ratter', 'lamp'], ['digger', 'veil', 'warden']][i % 3];
    const party = cls.map(c => ({ cls: c, lvl: D.lvOf(s.id) }));
    try {
      const G = E.newScenario(s.id, party, { seed: 77 * s.id + i, pickStart: 1 }); let n = 0;
      while (!G.done && n++ < 8000) {
        const mv = E.validMoves(G); if (!mv.length) throw new Error('no legal move at ' + JSON.stringify(G.ask));
        const kinds = [...new Set(mv.map(m => m.t))], k = kinds[Math.floor(rnd() * kinds.length)], pool = mv.filter(m => m.t === k);   // a move kind first, then one of its moves
        E.apply(G, pool[Math.floor(rnd() * pool.length)]); G.ev = []; moves++;
        const inv = E.checkInvariants(G); if (inv.length) throw new Error('invariant: ' + inv.join('; '));
        if (G.round > 80) break;
      }
      games++; if (G.done && G.done.won) { wins++; (global.WS = global.WS || {})[s.id] = (WS[s.id] || 0) + 1; }
    } catch (e) { errs++; games++; console.log('ERROR scen ' + s.id + ' game ' + i + ': ' + e.message); }
  }
}
if (process.env.PER) console.log(JSON.stringify(global.WS || {}));
const rate = 100 * wins / games;
console.log(`fuzz: ${games} games, ${moves} random moves, ${errs} errors, random bot wins ${wins} (${rate.toFixed(1)}%)`);
process.exit(errs || rate > 5 ? 1 : 0);
