// The war of the film: one fixed first game against the Easy rival. Runs in the page (scenes.js puts it there) and in node (find-war.js looks for a good one), so it names only the engine's own functions.
// It gives the positions the film opens at. In the moments that are filmed the Empire does what the film taps: no battle card, a foot soldier takes the hit, the relic pays.
function FILMWAR(SEED, SALT, CARD1, END) {
  const mix = g => { const t = JSON.stringify([g.turn, g.phase, g.used, g.dice, g.rs, g.F, g.pend && g.pend.h, g.pend && g.pend.d && g.pend.d.stage, g.pend && g.pend.d && g.pend.d.round]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h & 0x7fffffff; };
  const g = newGame({ seed: SEED }), out = { rec: [] }, copy = () => JSON.stringify(g), pick = () => { const s = sideToAct(g), k = AI.s; AI.s = s === 'D' ? mix(g) + SALT * 7919 & 0x7fffffff : mix(g); const w = AI.move; AI.move = AI.raw || w; try { return AI.move(g, s === 'D' ? 'hard' : 'easy'); } finally { AI.s = k; AI.move = w; } };
  const go = m => { const n = g.log.length; if (!m) throw new Error('no move'); performMove(g, m); const l = g.log.slice(n).map(x => x.x); g.ev = []; l.forEach(x => out.rec.push(g.turn + ' ' + x)); if (g.log.length > 300) g.log.splice(0, 200); return l.join('|'); }, rival = () => { while (!g.win && sideToAct(g) === 'G') go(pick()); }, all = () => validMoves(g);
  const plain = m0 => {   // the Empire's answers in a filmed fight
    const v = all(), f = t => v.find(m => m.t === t); return v.find(m => m.t === 'bcard' && !m.c) || v.find(m => m.t === 'cas' && m.k === 'r') || f('cas') || f('field') || f('stand') || f('cont') || f('adv') || pick();
  };
  const good = (f, t) => { const u = atWarPart(g, g.A[f] || {}), h = units(g.A[t] || {}), z = g.IN[t] ? 9 : 0; return VP[REG[t].set] && controller(g, t) === 'G' && !z && h > 0 && h < 4 && units(u) >= h + 2 && units(u) >= 1.6 * h; };   // a Court city a newcomer would see is there to be taken
  const easy = free => { if (free) return all().find(m => m.t === 'die' && m.a === 'attack' && g.A[m.from] && adj(m.from).some(t => armyAt(g, t, 'G') && good(m.from, t))); const d = g.pend && g.pend.h === 'attack' && g.pend.d; return d && all().find(m => m.t === 'atk' && !m.u && good(d.from, m.to)); };
  // round 1 as the film plays it: Envoy walks, Decree plays a card, Any calls Golden City, Legion marches
  go({ t: 'cdone' }); rival(); if (g.dice.D.slice().sort().join('') !== 'CEWX') return { no: 'dice' }; const die = f => g.dice.D.indexOf(f), one = (f, ok) => all().find(m => m.t === 'die' && m.i === die(f) && ok(m));
  for (const [f, ok] of [['C', m => m.a === 'cmove'], ['E', m => m.a === 'card' && m.c === CARD1], ['W', m => m.a === 'dip' && m.n === 'au'], ['X', m => m.a === 'amove']]) {
    if (g.turn > 1 || g.phase !== 'act' || sideToAct(g) !== 'D') return { no: 'turn' }; const m = one(f, ok); if (!m) return { no: f }; go(m); let k = 0; while (g.pend && g.pend.side === 'D' && f === 'E' && k++ < 9) go(all().find(m => m.k === 'r' || m.u === 'r') || all()[0]);
    if (f === 'C' && (!g.F.hid || g.pend || g.F.prog !== 1)) return { no: 'found' }; if (f === 'X') { if (units(g.A.citadel || {}) !== 4) return { no: 'army' }; go({ t: 'mv', from: 'citadel', to: 'crossing', u: { au: [2, 1, 1] }, cs: [] }); if (g.pend) go({ t: 'mvdone' }); if (units(g.A.crossing || {}) !== 5) return { no: 'march' }; }
    rival();
  }
  out.after = copy(); let last = null, k = 0;
  while (!g.win && g.turn < (END || 14) && k++ < 9000) {
    const s = sideToAct(g), free = g.phase === 'act' && !g.pend, grab = s === 'D' && !out.city && g.turn > 2 && easy(free), m = grab || pick(), b = free ? copy() : null, t0 = g.turn;
    if (s === 'G' && free) out._a = b;
    if (s === 'D' && free) { last = b; if (m.a === 'cmove' && g.F.road < 0) out._w = b; }
    const v0 = vpOf(g, 'D'), at = s === 'D' && free && (m.a === 'attack' || m.a === 'lattack') ? b : null; let l = go(m);
    const B = g.pend && g.pend.h === 'battle' && g.pend.d; const from = B && B.from, to = B && B.to;
    if (B && B.ds === 'D' && to === 'crossing' && !out.battle) {   // his attack on the town I guarded
      const mine = units(g.A.crossing), his = units(g.A[from]); let n = 0, cas = 0; while (!g.win && g.pend && g.pend.h === 'battle' && n++ < 40) { if (sideToAct(g) === 'D') { cas = Math.max(cas, all().filter(m => m.t === 'cas').length); l += '|' + go(plain()); } else l += '|' + go(pick()); }
      out.battle = { g: out._a, t: t0, mine, his, me: mine - units(g.A.crossing || {}), he: his - units(g.A[from] || {}), cas, rounds: (l.match(/Round \d/g) || []).length, held: !!g.A.crossing && armySide(g.A.crossing) === 'D', l };
    } else if (at || s === 'D' && g.pend && g.pend.h === 'attack') {
      let n = 0, w = null; if (g.pend && g.pend.h === 'attack') l += '|' + go(easy(false) || pick()); const C = g.pend && g.pend.h === 'battle' && g.pend.d; if (C && VP[REG[C.to].set] && controller(g, C.to) === 'G' && !out.city) { w = { g: at || last, t: t0, from: C.from, to: C.to, mine: units(g.A[C.from]), his: units(g.A[C.to] || {}) }; while (!g.win && g.pend && g.pend.h === 'battle' && n++ < 60) l += '|' + go(sideToAct(g) === 'D' ? plain() : pick()); w.rounds = (l.match(/Round \d/g) || []).length; w.l = l; w.vp = vpOf(g, 'D') - v0; if (w.vp > 0) out.city = w; }
    } else if (s === 'D' && vpOf(g, 'D') > v0 && !out.walkin) out.walkin = { g: last, t: t0, l };
    if (g.pend && g.pend.h === 'damage' && /finds them/.test(l)) { const n = all().length, tile = (l.match(/Watch tile: (\d)/) || [])[1], F0 = JSON.parse(out._w || '{}'), c = all().filter(m => /take|dmg|relic/.test(m.t + (m.w || ''))); const f = { g: out._w, t: g.turn, tile: +tile || 0, taint: g.F.taint, box: F0.hb, n, opts: JSON.stringify(all()), rev: /reveal/.test(l), l }; if (!out.seen && f.rev && f.tile >= 2 && n >= 3 && f.box && f.box.d === 1 && f.box.g < 3) {   // found on the second step of a round by a tile that costs and shows it: the relic pays, then I place it
      f.steps = g.F.prog; go(all()[0]); f.to = g.F.taint; if (g.pend && g.pend.h === 'reveal') { const at = all().map(m => [m.to, gateDist(m.to), strongPath(g, g.F.loc, g.F.prog)[m.to] || 0]).sort((a, b) => a[1] - b[1]); f.at = at; if (at.length > 1 && at.some(x => x[1] === at[0][1] && !x[2]) && at[at.length - 1][1] > at[0][1]) out.seen = f; } continue; }
    if (!out.found && f.tile >= 2 && !f.rev && n >= 3 && f.box && f.box.d === 1) { out.found = f; go(all()[0]); f.to = g.F.taint; } }
    if (g.win) { out.last = last; out.end = l; }
  }
  out.win = g.win; out.turn = g.turn; return out;
}
if (typeof module !== 'undefined') module.exports = { FILMWAR };
