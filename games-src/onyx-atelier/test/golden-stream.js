// Golden stream: fixed seeded games through the rules engine + AI. Recorded once in the browser (old code), replayed in Node (test/golden.test.js).
// Pure: takes the engine E and AI A, uses only their seeded RNG plus a local one for the random seat.
function goldenStream(E, A, seed, lvA, lvB) {
  var r = (seed * 2654435761) >>> 0;
  function rand() { r = (r + 0x6D2B79F5) | 0; var t = Math.imul(r ^ (r >>> 15), r | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  var G = E.newGame(seed, seed % 2), lv = [lvA, lvB], hints = [], k = 0;
  while (!G.over && k++ < 600) {
    if (hints.length < 6 && G.turn === 0) hints.push(JSON.stringify(A.hint(G)));
    if (lv[G.turn] === 'random') { var vs = E.validMoves(G); E.performMove(G, vs[Math.floor(rand() * vs.length)]); }
    else { var seq = A.pick(G, lv[G.turn]); for (var i = 0; i < seq.length; i++) E.performMove(G, seq[i]); }
    E.checkInvariants(G);
  }
  var s = JSON.stringify({ board: G.board, bag: G.bag, decks: G.decks, pyr: G.pyr, pl: G.pl, royals: G.royals, fav: G.fav, over: G.over, n: G.n, log: G.log, seed: G.seed });
  var h = 0; for (var j = 0; j < s.length; j++) h = (Math.imul(h, 31) + s.charCodeAt(j)) | 0;
  return { seed: seed, lv: lvA + '/' + lvB, over: G.over, n: G.n, pts: [E.points(G.pl[0]), E.points(G.pl[1])], crowns: [E.crowns(G.pl[0]), E.crowns(G.pl[1])], log: G.log.slice(-6), hints: hints, hash: h };
}
var GOLDEN_CASES = [[1, 'normal', 'random'], [2, 'normal', 'random'], [3, 'random', 'normal'], [4, 'normal', 'random'], [5, 'random', 'random'], [6, 'random', 'random'],
  [7, 'easy', 'normal'], [8, 'normal', 'easy'], [9, 'hard', 'normal'], [10, 'easy', 'easy'], [11, 'normal', 'normal'], [12, 'random', 'easy']];
if (typeof module !== 'undefined') module.exports = { goldenStream: goldenStream, GOLDEN_CASES: GOLDEN_CASES };
