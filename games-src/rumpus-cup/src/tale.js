// tale.js: a match told from its events (RCTale), nothing else: the state of the table after event i, and one plain line for every event. Side 0 is always the one shown below or left.
(function (root) { 'use strict';
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.RCEngine, K = E.K;
  const flip = (ev, me) => me ? ev.map(e => { const o = { ...e, side: 1 - e.side }; if (e.winner != null) o.winner = 1 - e.winner; return o; }) : ev;
  const fresh = left => ({ raft: null, line: [], bench: [[], []], home: [[], []], left: left.slice(), sum: null, over: null, gone: false, fans: [0, 0], turn: null });
  // cards each side brought: the first card it plays says how many are left; gifts and lifts before that are taken off again
  function start(ev) { return ev.left0 ||  [0, 1].map(s => { let d = 0; for (const e of ev) { if (e.side !== s) continue; if (e.e === 'play') return e.left + 1 - d; if (e.e === 'gift' || e.e === 'lift') d++; if (e.e === 'pushed') d--; if (e.e === 'home' && e.deck) d--; } return Math.max(0, -d); }); }
  // which 'home' events take a card from the deck (not from the bench, the raft or a pile)? Found once by walking through, written on the event
  function prepare(ev) { const T = fresh([0, 0]); let last = null; for (const e of ev) { if (e.e === 'home') { const on = T.bench[e.side].some(b => b.c.includes(e.c)), raft = T.raft && T.raft.c === e.c; e.deck = !on && !raft && !(last && last.e === 'gone'); } step(T, e, () => ''); last = e; } return ev; }
  function step(T, e, name) {
    const s = e.side, off = c => { for (const B of T.bench) for (let i = 0; i < B.length; i++) { const j = B[i].c.indexOf(c); if (j > -1) { B[i].c.splice(j, 1); if (!B[i].c.length) B.splice(i, 1); return; } } if (T.raft) { if (T.raft.c === c) T.raft.c = null; T.raft.under = T.raft.under.filter(x => x !== c); } };
    if (e.e === 'play') { T.left[s] = e.left; if (e.how === 'open') T.raft = { side: s, c: e.c, under: [], holds: null }; else T.line.push(e.c); T.sum = e.how === 'open' ? null : T.sum; }
    else if (e.e === 'turn') { T.turn = s; T.line = []; T.sum = { side: s, got: 0, need: e.need, won: false }; if (T.raft) T.raft.holds = e.need; }
    else if (e.e === 'sum') { T.sum = { side: s, got: e.got, need: e.need, won: e.won }; if (T.raft) T.raft.holds = e.need; }
    else if (e.e === 'knock') T.gone = true;
    else if (e.e === 'bench') { if (e.why !== 'pushed') off(e.c); const n = name(e.c), g = T.bench[s].find(b => b.n === n); if (g) g.c.push(e.c); else T.bench[s].push({ n, c: [e.c] }); }
    else if (e.e === 'nobench') { off(e.c); T.home[s].push(e.c); }
    else if (e.e === 'home') { off(e.c); if (e.deck) T.left[s]--; T.home[s].push(e.c); }
    else if (e.e === 'gone') off(e.c);
    else if (e.e === 'lift') { off(e.c); T.left[s]++; }
    else if (e.e === 'gift') T.left[s]++;
    else if (e.e === 'held') { T.line = T.line.filter(c => c !== e.c); T.left[s]++; }
    else if (e.e === 'pushed') T.left[s]--;
    else if (e.e === 'raft') { T.raft = { side: s, c: e.c, under: T.line.filter(c => c !== e.c), holds: e.holds }; T.line = []; T.sum = null; T.gone = false; }
    else if (e.e === 'fans') T.fans[s] += e.n;
    else if (e.e === 'end') T.over = { loser: s, why: e.why };
    return T;
  }
  function at(ev, i, name) { const T = fresh(start(ev)); for (let j = 0; j <= i && j < ev.length; j++) step(T, ev[j], name); return T; }

  // ---- one line per event ('' = the line before stays: the sum names the attacker, 'raft' tells the whole knock). R: name of the side above; me: false when two others play (L: name of the side below)
  function words(ev, i, id, R, L) {
    const e = ev[i], me = e.side === 0 && !L, W = e.side === 0 ? (L || 'You') : R, n = c => K[id(c)].name, my = me ? 'Your' : W + (/s$/.test(W) ? '’' : '’s'), v = (a, b) => W + ' ' + (me || W !== 'Driftwood' ? a : b), x = e.c != null ? n(e.c) : '';
    const by = w => { const k = K[w]; return k ? k.name : ''; };
    switch (e.e) {
      case 'start': return e.why === 'toss' ? `A toss decides: ${me ? 'you begin' : v('begin', 'begins')}.` : `${v('hold', 'holds')} the later trophy and ${me || W !== 'Driftwood' ? 'begin' : 'begins'}.`;
      case 'play': return e.how === 'open' ? `${my} ${x} stands on the raft first.` : '';
      case 'turn': return `${v('attack', 'attacks')}. The raft holds ${e.need}.`;
      case 'bonus': return `${x} ${e.n > 0 ? '+' + e.n : e.n}: ${me ? short(K[id(e.c)].text) : short(K[id(e.c)].text).replace(/\byour\b/g, 'their')}`;
      case 'sum': { const why = {}; e.cards.forEach(c => c.plus.forEach(([m, w]) => { if (w !== id(c.c)) why[w] = (why[w] || 0) + m; })); const P = Object.entries(why).map(([w, m]) => `${by(w)} ${m > 0 ? '+' + m : m}`), on = {}; e.raft.plus.forEach(([m, w]) => on[w] = (on[w] || 0) + m); const own = Object.entries(on).map(([w, m]) => `${by(w)} ${m > 0 ? '+' + m : m}`);
        const sum = e.cards.length > 1 ? e.cards.map(c => c.sum).join(' + ') + ' = ' + e.got : String(e.got); const who = n(e.cards[e.cards.length - 1].c); return `${who}${e.cards.length > 1 ? ' joins' : ''}: ${sum} against ${e.need}. ${e.won ? 'Enough!' : 'Not enough.'}${P.length ? ' (' + P.join(', ') + ')' : own.length && !e.won && e.cards.length === 1 ? ' (On the raft: ' + own.join(', ') + ')' : ''}`; }
      case 'knock': return '';
      case 'raft': { let k = i; while (k && ev[k].e !== 'knock') k--; const q = ev[k]; return q.e === 'knock' ? `${me ? 'Your ' : ''}${x} knocks ${n(q.c)} off, ${q.got} against ${q.need}, and holds ${e.holds}.` : `${my} ${x} takes the raft and holds ${e.holds}.`; };
      case 'bench': { const T = at(ev, i, n), B = T.bench[e.side], g = B.find(b => b.n === n(e.c)); return e.why === 'pushed' || g.c.length < 2 ? `${x} sits down: ${B.length} of 6 seats taken${B.length > 4 ? '. A seventh name loses' : ''}.` : `${x} shares a seat with its double: still ${B.length} of 6.`; }
      case 'nobench': return `No seat left for ${x}: six other names sit there.`;
      case 'home': return `${my} ${x} goes home${e.by != null && e.by !== e.c ? ` (${n(e.by)})` : ''}.`;
      case 'held': return `${my} ${x} goes under the pile.`;
      case 'lift': return `${my} ${x} goes from the bench back on the deck.`;
      case 'gift': return `${v('get', 'gets')} an unseen card of pile ${e.l}, ${e.under ? 'at the bottom' : 'on top'} (${n(e.by)}).`;
      case 'fans': return `${v('win', 'wins')} ${e.n} ${e.n === 1 ? 'fan' : 'fans'} (${x}).`;
      case 'pushed': return `${n(e.by)} blows ${me ? 'your' : 'the'} top card onto the bench: ${x}.`;
      case 'gone': return `${x} leaves ${me ? 'your' : 'the'} deck for good.`;
      case 'next': return `${me ? 'Your' : 'Their'} next card gets +${e.n} (${x}).`;
      case 'peek': return e.act === 'under' ? `${v('put', 'puts')} one card at the bottom of the deck.` : e.act === 'fetch' ? `${v('put', 'puts')} one chosen card on top.` : `${v('put', 'puts')} the next cards in order.`;
      case 'pass': return `${v('leave', 'leaves')} it as it is (${n(e.by)}).`;
      case 'skip': return `${W} cannot choose: ${x} does nothing.`;
      case 'end': return e.why === 'bench' ? (me ? 'Your bench is full. The match is over.' : `The bench of ${W} is full. The match is over.`) : `${v('have', 'has')} no card left. The match is over.`;
    } return '';
  }
  const short = t => t.replace(/^(While attacking|On the raft): /, '').replace(/^[+-]\d+ (for )?/, m => /for /.test(m) ? 'for ' : '');
  // why the match ended, for the card after it
  function reason(ev, id, R, L) { const e = ev[ev.length - 1], me = e.side === 0 && !L, W = e.side === 0 ? L : R, n = c => K[id(c)].name, T = at(ev, ev.length - 1, n);
    if (e.why === 'bench') { const b = [...ev].reverse().find(x => x.e === 'nobench'); return `${me ? 'Your bench was' : 'The bench of ' + W + ' was'} full: six seats, and ${n(b.c)} was the seventh name.`; }
    const need = T.sum && T.raft ? T.raft.holds : null; return `${me ? 'You' : W} had no card left to play` + (T.sum && T.sum.side === e.side && need != null ? `: ${T.sum.got} against ${need} on the raft.` : '.'); }
  // what each of my names did in this match: k = knocked off (it was the last attacker), h = cards the rival played against it on the raft, f = how many of them failed, p = took a bench place, s = was played
  function marks(ev, name, side = 0) { const M = {}, of = c => M[name(c)] = M[name(c)] || { k: 0, h: 0, f: 0, p: 0, s: 0 }; let raft = null;
    for (const e of ev) { if (e.e === 'play') { if (e.side === side) of(e.c).s++; else if (raft != null) of(raft).h++; if (e.how === 'open') raft = e.side === side ? e.c : null; } else if (e.e === 'sum' && e.side !== side && !e.won && raft != null) of(raft).f++; else if (e.e === 'knock' && e.side !== side) of(e.by[e.by.length - 1]).k++; else if (e.e === 'raft') raft = e.side === side ? e.c : null; else if (e.e === 'bench' && e.side === side) of(e.c).p = 1; } return M; }
  // why I won or lost, only from what happened; at = the attack in which it was decided
  function cause(ev, id) { const e = ev[ev.length - 1], n = c => K[id(c)].name, pw = x => Object.values(K).find(k => k.name === x).p, lost = e.side === 0, mine = marks(ev, n), theirs = marks(ev, n, 1), top = (M, f) => Object.keys(M).sort((a, b) => M[b][f] - M[a][f])[0], and = L => L.join(' and '); let at = ev.length - 1, more = ''; while (at > 0 && ev[at].e !== 'turn') at--;
    const nb = [...ev].reverse().find(x => x.e === 'nobench'), idle = Object.keys(mine).filter(x => mine[x].p && !mine[x].k && !(nb && n(nb.c) === x)).sort((a, b) => mine[a].f - mine[b].f || pw(a) - pw(b)).slice(0, 2), wall = top(theirs, 'f'), best = top(mine, 'f'), hit = top(mine, 'k');
    if (lost && e.why === 'bench') more = idle.length ? `${and(idle)} took ${idle.length > 1 ? 'seats' : 'a seat'} and never knocked anybody off.` : ''; else if (lost) more = wall && theirs[wall].f > 1 ? `Their ${wall} held off ${theirs[wall].f} of your cards.` : '';
    else more = best && mine[best].f > 1 ? `Your ${best} held off ${mine[best].f} of their cards.` : hit && mine[hit].k > 1 ? `Your ${hit} knocked ${mine[hit].k} off.` : '';
    const short = (e.why === 'bench' ? `${lost ? 'Lost' : 'Won'}: ${n(nb.c)} was ${lost ? 'your' : 'their'} seventh name and found no seat.` : lost ? 'Lost: you ran out of cards.' : 'Won: they ran out of cards.'), tip = advice(ev, id, idle);
    return { at, short, tip, idle, text: short + (more && !(lost && e.why === 'bench' && tip) ? ' ' + more : '') }; }
  // one thing in my team that this match showed: the names that took a place for nothing, or the strength of both teams' cards that were played
  function advice(ev, id, idle) { const e = ev[ev.length - 1], lost = e.side === 0, avg = s => { const C = [...new Set(ev.filter(x => x.e === 'play' && x.side === s).map(x => x.c))]; return C.length ? C.reduce((t, c) => t + (K[id(c)].p || 0), 0) / C.length : 0; }, a = avg(0), b = avg(1), n = s => new Set(ev.filter(x => x.e === 'play' && x.side === s).map(x => x.c)).size;
    if (lost && e.why === 'bench') return idle.length ? `${idle.length} of your 6 seats went to names that beat nobody: ${idle.join(' and ')}. Throw such names out.` : 'Take names you already have: they share a seat.';
    if (lost) return a < b - .05 ? `Your cards averaged ${a.toFixed(1)}, theirs ${b.toFixed(1)}. Take stronger ones.` : n(0) < n(1) ? `You played ${n(0)} cards, they played ${n(1)}. Take names you already have: more cards, no new seat.` : (idle.length ? `${idle[0]} knocked nobody off: swap it for a stronger card.` : 'Two of one name give you more cards without a new seat.');
    return idle.length ? `Still weak: ${idle[0]} took a seat and knocked nobody off.` : ''; }
  const API = { flip, prepare, start, at, step, fresh, words, reason, marks, cause }; if (node) module.exports = API; else root.RCTale = API;
})(this);
