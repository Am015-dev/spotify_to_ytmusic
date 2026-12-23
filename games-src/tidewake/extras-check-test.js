// Independent check of the four extra pieces in every mix: each alone, every pair, all, none and random mixes with every way to play,
// checked after every move against rules written again from the published text.   node extras-check-test.js   (MIXES=100)
const { load } = require('./game/tools/load'), X = load(['data.js', 'engine.js', 'ai.js']), MIXES = +(process.env.MIXES || 100), KEYS = ['cannon', 'rift', 'wave', 'maelstrom'];
let seed = 77; const rnd = n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
const stat = { tables: 0, games: 0, moves: 0 }, seen = {}; let fail = 0, checks = 0;
const say = m => { fail++; if (fail < 12) console.log('FAIL', m); };
function play(on, np, way, sd, quiet) {
  const none = way === 'none', act = none ? on.filter(k => k === 'rift') : on, tag = `${on.join('+') || 'base'} ${np}p ${way} seed ${sd}`;
  X.setSeed(sd); X.newGame({ players: np, exp: Object.fromEntries(KEYS.map(k => [k, on.includes(k) ? 1 : 0])), variant: ['solo', 'easysolo', 'teams'].includes(way) ? way : null, noMon: none, startLev: way === 'calm' ? 3 : 0 });
  const bad = (w, m) => { throw new Error(w + ' | ' + tag + (m ? ' | ' + JSON.stringify(m) : '')); }, G = () => X.G;
  const want = 56 + (act.includes('rift') ? 1 : 0) + (act.includes('cannon') ? 5 : 0);
  let k = 0, wave = null;
  for (; G().phase !== 'over'; k++) {
    if (k > 3000) bad('stuck'); const g = G(), s = X.sideToAct(), ms = X.validMoves(s); if (!ms.length) bad('no move');
    const m = ms[rnd(ms.length)], g0q = !!g.q, w0 = g.wave && { ...g.wave }, m0 = g.mons.find(q => q.k === 'M'), mp = m0 && [m0.x, m0.y], t0 = g.turn, lv = g.mons.filter(q => q.k === 'L').map(q => [q.id, q.x, q.y, q.r]), bd = g.bd.filter(Boolean).length;
    if (m.a === 'cannon') { const S = g.ships[m.s], q = g.mons.find(z => z.id === m.m); if (!q || q.k !== 'L') bad('cannon on no leviathan', m); if (![[S.x, S.y], S.on].some(p => p && Math.abs(p[0] - q.x) + Math.abs(p[1] - q.y) === 1)) bad('cannon too far', m); }
    if (g.q && g.q.kind === 'doom') { const c = g.q.ctx.cause, o = g.q.opts.map(z => z.h); if (o.includes('dCannon') && (c.k !== 'mon' || c.id > 9)) bad('cannon against no leviathan'); if (o.includes('dGate') && !g.hands[g.q.who].includes(56)) bad('gate from nowhere'); }
    const r = X.performMove(m, s); if (!r.success) bad(r.error, m); stat.moves++; const h = G(), e = X.checkInvariants(); if (e.length) bad(e[0], m);
    const cards = [h.deck, ...h.hands, h.gone, h.pool].flat().concat(h.bd.filter(Boolean).map(c => c[0]), h.limbo == null ? [] : [h.limbo]);
    if (cards.length + h.gates.length !== want) bad(`${cards.length + h.gates.length} tiles, not ${want}`); if (!act.includes('cannon') && cards.some(c => c > 56) || !act.includes('rift') && (cards.includes(56) || h.gates.length)) bad('tile of an extra that is off');
    const ids = [...h.mdeck, ...h.mgone, ...h.mons.map(q => q.id)]; if (!act.includes('wave') && (h.wave || ids.includes(10)) || !act.includes('maelstrom') && ids.includes(11)) bad('piece of an extra that is off');
    if (none && (h.mons.length || h.wave)) bad('a leviathan in a game without them');
    if (h.hands.some(q => q.filter(c => c > 56).length > 2)) bad('three cannons');
    // the wave: 2 in its first round, 3 in the next two, 4 later; one square straight on, never sideways, never back in the pile
    if (h.wave) { if (w0 && (h.wave.r !== w0.r || Math.abs(h.wave.x - w0.x) + Math.abs(h.wave.y - w0.y) !== h.wave.n - w0.n || h.wave.n - w0.n > 1)) bad('wave jumps'); seen['wave' + [2, 3, 3, 4, 4, 4, 4, 4][h.wave.n]] = 1; } else if (w0 && !h.mgone.includes(10)) bad('the wave went back');
    if (!g0q && h.turn - t0 === 1 && h.step === 'act' && !h.q) {   // exactly one roll lies between the two moves (a question in the middle of a roll leaves leviathans to move)
      const d = h.dice[0] + h.dice[1], wake = d >= 6 && d <= 8, m1 = h.mons.find(q => q.k === 'M'), same = h.log.find(l => l.turn === h.turn && / rolls \d\+\d=/.test(l.t));
      if (same && mp && m1) { const far = Math.abs(m1.x - mp[0]) + Math.abs(m1.y - mp[1]); if (far > 1 || wake && far) bad('maelstrom moves on ' + d + ' by ' + far); if (far) seen.mael = 1; }
      if (same && !wake) for (const [id, x, y, rr] of lv) { const q = h.mons.find(z => z.id === id); if (q && (q.x !== x || q.y !== y || q.r !== rr)) bad('leviathan moves on ' + d); }
    }
    for (const q of h.mons) if (h.bd[q.y * 7 + q.x]) bad('leviathan on a tile');
  }
  const g = G(), alive = g.ships.filter(s => s.alive).map(s => s.i); if (np > 1 && way !== 'teams' && alive.length > 1) bad('over with ' + alive.length + ' afloat'); if (np > 1 && way !== 'teams' && alive.length === 1 && g.over.win.join() !== String(alive[0])) bad('wrong winner');
  for (const u in g.stats) seen[u] = 1; stat.games++;
}
const T = (t, f) => { checks++; try { f(); } catch (e) { say(t + ': ' + e.message.split('\n')[0]); } }, ok = (c, w) => { if (!c) throw new Error(w || 'no'); };
T('without leviathans only the gate is left: the wave, the maelstrom and the cannons have nothing to do', () => { X.setSeed(4); X.newGame({ players: 3, noMon: 1, exp: { rift: 1, wave: 1, maelstrom: 1, cannon: 1 } }); const g = X.G; ok(g.deck.length + 9 === 57, 'pile of ' + (g.deck.length + 9)); ok(!g.exp.cannon && !g.exp.wave && !g.exp.maelstrom && g.exp.rift === 1, JSON.stringify(g.exp)); });
const WAYS = np => np === 1 ? ['solo', 'easysolo'] : ['std', 'calm', 'none'].concat(np > 3 && np % 2 === 0 ? ['teams'] : []);
const sets = [[], KEYS, ...KEYS.map(k => [k])]; KEYS.forEach((a, i) => KEYS.slice(i + 1).forEach(b => sets.push([a, b]))); const fixed = sets.length;
for (let i = 0; i < MIXES; i++) sets.push(KEYS.filter(() => rnd(2)));
sets.forEach((on, i) => { for (let np = 1; np <= 8; np++) { const w = WAYS(np), way = i < fixed ? null : w[rnd(w.length)]; for (const y of way ? [way] : w) { stat.tables++; for (let g = 0; g < 2; g++) try { play(on, np, y, 9000 + i * 40 + np * 4 + g); } catch (e) { say(e.message.split('\n')[0]); } } } });
for (const u of ['wave2', 'wave3', 'wave4', 'mael', 'waveOff', 'maelOff', 'maelEatLev', 'levSwallowed', 'maelKillShip', 'waveCapsize', 'gateRescue', 'gateEnter', 'gateMon', 'cannonSave', 'cannonShoot', 'cannonDiscard', 'cannonKeep']) if (!seen[u]) say('never seen: ' + u);
console.log(`${fail ? 'FAIL' : 'PASS'} extras-check: ${checks} rule, ${fixed} fixed mixes and ${MIXES} random ones, ${stat.tables} tables, ${stat.games} games, ${stat.moves} moves, ${fail} wrong`); process.exit(fail ? 1 : 0);
