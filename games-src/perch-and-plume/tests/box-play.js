// The add-on boxes played by the computer: each new kind of power forced into games (its birds start on the table), then full games with each box and with all.
// with x3 some games have 6 or 7 players; 'pair' among the boxes = all full games on the pair map
//   node tests/box-play.js [box=all] [games=40] [first seed=1]
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), X = PP.DATAX, XK = require('../src/engine-x.js').K;
const PAIR = /pair/.test(process.argv[2]), BOX = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',').filter(x => X[x]) : Object.keys(X), N = process.argv[3] ? +process.argv[3] : 40, S0 = +process.argv[4] || 1;
let bad = 0; const fired = {}, sc = [], turns = [], why = {};
const on = l => l.reduce((o, k) => { o[k] = 1; return o; }, {});
function play(seed, n, box, kind, solo, tag) {
  const seats = Array.from({ length: n }, (_, i) => solo && i ? { name: 'Flock', kind: 'automa', lvl: 'normal' } : { name: 'P' + i, kind: 'ai', lvl: ['easy', 'normal'][(seed + i) % 2] });
  const G = PP.newGame({ seats, seed, box: on(box) }); let k = 0, forced = !kind;
  const fail = (w, m) => { bad++; why[w.slice(0, 60)] = 1; console.log(w, seed, kind || '', tag || '', G.q && G.q.h, G.q && G.q.d && G.q.d.txt || '', JSON.stringify(m) || ''); };
  while (G.phase !== 'over' && k++ < 6000) {
    if (!forced && G.phase === 'play') {
      forced = true; const all = box.reduce((a, b) => a.concat(X[b].birds), []);
      all.filter(b => b.pw === kind).slice(0, n * 2).forEach((b, i) => { const p = G.pl[i % n], w = PP.power(b.id).col === 'white'; if (p.auto) return; [G.deck, G.disc].concat(G.pl.map(q => q.hand)).forEach(a => { const z = a.indexOf(b.id); if (z >= 0) a.splice(z, 1); }); G.tray = G.tray.map(t => t === b.id ? G.deck.shift() : t); if (w) { p.hand.push(b.id); PP.PURSE.forEach(f => { if (f in p.food) p.food[f] += 3; }); } else p.board['FGW'.indexOf(b.h[0])].push({ id: b.id, eggs: 0, cache: 0, tuck: 0 }); });
    }
    const s = PP.sideToAct(G); let m, r;
    try {
      const mv = G.q && G.q.h !== 'setup' ? PP.validMoves(G, s) : null; m = mv && k % 7 === 0 ? mv[k % mv.length] : AI.choose(G, s, G.pl[s].lvl);
      if (kind && !G.q) { const w = PP.validMoves(G, s).filter(y => y.t === 'play' && PP.B[y.id].pw === kind); if (w.length) m = w[k % w.length]; else if (k % 2) { const h = G.pl[s].board.findIndex(r => r.some(y => PP.B[y.id].pw === kind)), a = h >= 0 && PP.power(G.pl[s].board[h].find(y => PP.B[y.id].pw === kind).id).col === 'brown' && PP.validMoves(G, s).find(y => y.a === ['food', 'eggs', 'cards'][h]); if (a) m = a; } }
      r = m && PP.performMove(G, m, s);
    } catch (e) { fail('ERROR ' + e.message + ' ' + (e.stack.split('\n')[1] || '').trim().slice(-60), m); return; }
    if (!r || !r.ok) { fail('STUCK ' + (r && r.err), m); return; }
    G.fx.forEach(e => { if (e.k === 'pw' && e.txt !== 'nothing to do now' && PP.B[e.id].pw) fired[PP.B[e.id].pw] = (fired[PP.B[e.id].pw] || 0) + 1; if (e.k === 'play') { const w = XK[PP.B[e.id].pw]; if (w && (w.over || w.swapIn || w.payCard) && m && (m.over != null || (m.pay && m.pay.cards))) fired[PP.B[e.id].pw] = 1; } });
    const iv = PP.checkInvariants(G); if (iv.length) { fail('BROKEN ' + iv[0], m); return; }
    if (JSON.stringify(JSON.parse(JSON.stringify(G))) !== JSON.stringify(G)) { fail('NOT PLAIN', m); return; }
  }
  if (G.phase !== 'over') { fail('ENDLESS'); return; }
  if (!kind) { turns.push(G.turn); G.final.forEach(f => sc.push(f.total)); }
}
const KINDS = [...new Set(BOX.reduce((a, b) => a.concat(X[b].birds), []).map(b => b.pw).filter(Boolean))];
KINDS.forEach((kd, i) => { const home = BOX.find(b => X[b].birds.some(y => y.pw === kd)); [2, 3, 2].forEach((n, j) => play(S0 * 1000 + i * 3 + j, n, j === 1 ? BOX : [home], kd, j === 2)); for (let j = 3; j < 30 && !fired[kd] && !XK[kd].twice && !XK[kd].twiceBonus; j++) play(S0 * 1000 + i * 3 + 500 * j, 2, [home], kd, false); });
for (let g = 0; g < N; g++) { const bx = g % 3 === 0 ? BOX : [BOX[g % BOX.length]], big = bx.includes('x3') && g % 6 > 3; play(S0 * 100000 + g, PAIR ? 2 : big ? 2 + g % 6 : 2 + g % 4, PAIR ? bx.concat('pair') : bx, null, false, 'plain'); }
for (let g = 0; g < 8; g++) play(S0 * 200000 + g, 2, PAIR ? BOX.concat('pair') : BOX, null, true, 'solo');
const quiet = KINDS.filter(k => !fired[k] && !XK[k].twice && !XK[k].twiceBonus); if (quiet.length) bad++;
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
console.log((bad ? 'FAIL' : 'PASS') + ' box-play ' + BOX + ': ' + KINDS.length + ' kinds x 3 games, ' + sc.length + ' scores avg ' + avg(sc) + ' (min ' + Math.min(...sc) + ', max ' + Math.max(...sc) + '), problems ' + bad + (quiet.length ? ', never fired: ' + quiet : ''));
process.exit(bad ? 1 : 0);
