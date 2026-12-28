// Stage 4 of the first game, measured from the positions a learner reaches (stages 1 to 3 played by the same kind of player), and after "I know this" on the first card.
// node first-sim.js hint|sensible|random [games] [known] [first seed]     prints one JSON line; run pieces side by side
const ED = require('./src/engine.js'), B = require('./src/bot.js'), FS = require('./src/first-deal.js');
const left = S => S.hand.length + S.deck.length, gems = G => G.woke.filter(w => w.gem).length;
// "sensible": only what the table and the stage lines teach, no look-ahead and none of the teammate's weights
const LEAVE = !process.env.OLD;   // OLD=1: before the first game taught 'leave the last space to Wren'
function sensible(G, rnd) {
  const M = ED.legalMoves(G), S = G.seats[G.cur], T = G.seats[1 - G.cur], n0 = ED.nStars(G);
  const val = m => {
    const H = ED.clone(G), c = m.card && S.hand.find(x => x.id === m.card); ED.play(H, m); if (H.over === 'win') return 1e4; if (H.over === 'lose') return -1e4;
    let v = 40 * (ED.nStars(H) - n0) + rnd() * 3;
    if (m.t === 'give') return left(T) <= 2 && left(S) > 3 ? 60 + rnd() : -50;                       // "Wren is short of cards: give one"
    if (m.t === 'field') { const R = G.rows[m.row], up = R.rule === 'up', L = R.cards.length ? R.cards[R.cards.length - 1].card : null;
      if (m.wake) v += 30 + (left(S) <= left(T) ? 8 : 0) - (LEAVE && FS.leave(G) === m.row ? 60 : 0); else if (ED.openSpaces(R) === 1) v += 25; else v += 10 + R.cards.length;   // fill rows, go on with the fullest one
      if (c.k === 'n' && R.rule !== 'any') v -= 2 * Math.max(0, (L && L.k === 'n' ? Math.abs(c.n - L.n) : up ? c.n : 10 - c.n) - 1);  // small steps on Up and Down
      if (c.k === 'p' && !m.wake) v -= 8; }
    if (m.t === 'gem') v += 12 - 5 * m.cards.length + (left(S) > 5 ? 4 : -8);                          // a Gem stops a curse, when I have cards to pay
    if (m.t === 'river') v += c.k === 'n' ? (G.river.length === 4 && G.bonus.length ? 4 : 0) : -20;    // a stuck card goes to the River
    if (m.t === 'ab') v += 15;
    return v;
  };
  return M.map(m => [val(m), m]).sort((a, b) => b[0] - a[0])[0][1];
}
const wren = G => process.env.OLD ? B.teamMove(G) || B.best(G) : FS.wren(G), help = G => process.env.OLD ? help(G) : FS.hint(G);
function run(kind, seed, known) {
  let r = seed * 48271 % 2147483647 || 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, X = { early: 0, saver: null };
  let G = FS.start(seed), st = known ? 4 : 1, begins = {}, gemAt = null, back = [], at = null, next = null;
  const enter = n => { st = n; begins[n] = ED.clone(G); gemAt = null; if (n === 4 && !at) at = { t: G.turn, w: G.woke.length, st: ED.nStars(G), me: left(G.seats[0]), wren: left(G.seats[1]), fav: G.favors }; };
  enter(st);
  for (let t = 0; t < 6000; t++) {
    if (G.over) {
      if (st === 4 && X.win == null) { X.win = G.over === 'win'; X.why = X.win ? '' : G.why.split(' ')[1] + '/' + G.cur; X.stars = ED.nStars(G); X.turns = G.turn; if (X.win) break; }   // the first try at stage 4
      else if (st === 4) { X.again = G.over === 'win'; break; } else X.early++;
      if (X.early > 12) { X.stuck = st; break; }
      const T0 = Date.now(), s = process.env.OLD ? null : FS.rewind(back); X.ms = Math.max(X.ms || 0, Date.now() - T0);   // "Try again": back to the move that would have saved us
      if (s) { X.found = 1; X.saver = [G.turn - back[s.i].G.turn, s.p, s.was]; const e = back[s.i]; G = ED.clone(e.G); st = known ? 4 : e.st; next = s.m; back = back.slice(0, s.i); } else G = ED.clone(begins[st]);
      continue;
    }
    const s = G.cur, m = s ? wren(G) : next || (kind === 'hint' ? help(G) : kind === 'random' ? B.randomMove(G, rnd) : sensible(G, rnd)); if (!s) { back.push({ G: ED.clone(G), m, st }); if (back.length > FS.KEEP) back.shift(); next = null; }
    if (st === 3 && m.t === 'gem' && gemAt == null) gemAt = G.turn;
    ED.play(G, m); if (s) B.stone(G, 1); const b = begins[st];
    if (!G.over && ((st < 3 && G.woke.length > b.woke.length) || (st === 3 && gems(G) > gems(b) && G.turn - b.turn >= 6 && (G.bonus.length < b.bonus.length || G.turn - gemAt >= 5)))) enter(st + 1);
  }
  return Object.assign(X, { at });
}
module.exports = { run, sensible, wren, help };
if (require.main === module) {
  const [kind, n, known, from] = [process.argv[2], +process.argv[3] || 50, process.argv[4] === 'known', +process.argv[5] || 1], t0 = Date.now(), R = [];
  for (let i = 0; i < n; i++) R.push(run(kind, from + i * 37, known));
  const ok = R.filter(x => x.win != null), lost = ok.filter(x => !x.win), av = f => +(ok.reduce((a, x) => a + f(x), 0) / ok.length).toFixed(1), why = {}; lost.forEach(x => { why[x.why] = (why[x.why] || 0) + 1; });
  console.log(JSON.stringify({ kind, known, reached4: ok.length, win: ok.filter(x => x.win).length, lost: lost.length, savers: lost.filter(x => x.found).length, againWin: lost.filter(x => x.again).length, stuck: R.filter(x => x.stuck).length, lostBefore4: av(x => x.early), at4: { turn: av(x => x.at.t), woke: av(x => x.at.w), stars: av(x => x.at.st), me: av(x => x.at.me), wren: av(x => x.at.wren), fav: av(x => x.at.fav) }, why, back: lost.filter(x => x.saver).map(x => x.saver.join(':')).slice(0, 12).join(' '), searchMs: Math.max(0, ...R.map(x => x.ms || 0)), sec: (Date.now() - t0) / 1000 | 0 }));
}
