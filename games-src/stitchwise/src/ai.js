// Stitchwise computer players. Levels: simple (test bot), easy, normal, hard. Needs data.js + engine.js.
function aiHoles(board) { // penalty for small empty pockets + ragged edges; lower is worse
  var seen = new Uint8Array(81), pen = 0, edges = 0;
  for (var i = 0; i < 81; i++) {
    var x = i % 9, y = (i / 9) | 0;
    if (board[i] === -1) { if (x < 8 && board[i + 1] !== -1) edges++; if (y < 8 && board[i + 9] !== -1) edges++; if (x === 0) edges += .5; if (y === 8) edges += .5; if (x === 8) edges += .5; if (y === 0) edges += .5; } else { if (x < 8 && board[i + 1] === -1) edges++; if (y < 8 && board[i + 9] === -1) edges++; }
    if (board[i] !== -1 || seen[i]) continue;
    var st = [i], n = 0; seen[i] = 1;
    while (st.length) { var c = st.pop(); n++; var cx = c % 9, cy = (c / 9) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = cx + d[0], ny = cy + d[1]; if (nx < 0 || ny < 0 || nx > 8 || ny > 8) return; var k = ny * 9 + nx; if (board[k] === -1 && !seen[k]) { seen[k] = 1; st.push(k); } }); }
    pen += n === 1 ? 2.2 : n === 2 ? 1.1 : n === 3 ? .5 : n === 4 ? .2 : 0;
  }
  return -(pen + edges * .06);
}
function aiBestPlace(board, p, rc) { // best [o,x,y,score] by pocket/edge quality; rc = {G, s}: also by what the stop rule pays (board is then G.board[s])
  var best = null, all = swPlacements(board, p), v = rc ? p.id : 50;
  for (var i = 0; i < all.length; i++) { var pl = all[i], c = p.or[pl[0]]; c.forEach(function (q) { board[(pl[2] + q[1]) * 9 + pl[1] + q[0]] = v; }); var sc = aiHoles(board) + (rc ? aiRuleVal(rc.G, rc.s) / AI_W.holes : 0); c.forEach(function (q) { board[(pl[2] + q[1]) * 9 + pl[1] + q[0]] = -1; }); if (!best || sc > best[3]) best = [pl[0], pl[1], pl[2], sc]; }
  return best;
}
var AI_W = { tv: .5, fill: 2, inc: 1, holes: 1.4 };
function aiIncSpots(pos) { var n = 0; SW.BTN_SPOTS.forEach(function (b) { if (b > pos) n++; }); return n; }
var AI_RV = false; // stop-rule values on for this move (set by aiMove: object levels only)
function aiCtx(G, s) { return AI_RV && G.rule ? { G: G, s: s } : null; }
function aiCov(b, cells) { var n = 0, c = 0; for (var i = 0; i < cells.length; i++) { if (b[cells[i]] === -2) continue; n++; if (swCovered(b[cells[i]])) c++; } return n ? c / n : 0; } // share of cloth squares covered
function aiLonelyFill(b) { var out = []; for (var i = 0; i < 81; i++) { if (b[i] !== -1) continue; var x = i % 9, y = (i / 9) | 0, nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]], alone = true;
  for (var q = 0; q < 4; q++) { var nx = nb[q][0], ny = nb[q][1]; if (nx >= 0 && ny >= 0 && nx <= 8 && ny <= 8 && swHole(b[ny * 9 + nx])) { alone = false; break; } } if (alone) out.push(i); } return out; }
function aiRuleVal(G, s) { // value of the stop rules for seat s (points as buttons); purse is -7 at the end
  var v = G.purse && G.purse[s] ? -15 : 0, R = G.rule; if (!R) return v;
  var rx = G.rx, b = G.board[s], i, sh;
  if (R.pat && rx.pat[s] == null) { var taken = rx.patFirst != null && rx.patFirst !== s, pts = R.pat.pts, mul = 1; if (taken) { if (R.pat.second != null) pts = R.pat.second; else mul = .5; } sh = aiCov(b, swMap(R.pat.cells)); v += pts * sh * sh * mul; }
  if (R.blocks) for (i = 0; i < 9; i++) { sh = aiCov(b, swBlockCells(i)); v += R.blocks * sh * sh * sh; }
  if (R.rows) for (var y = 0; y < 9; y++) if (rx.rows[s].indexOf(y) < 0) { var row = []; for (var x = 0; x < 9; x++) row.push(y * 9 + x); sh = aiCov(b, row); v += R.rows * sh * sh * sh; }
  if (R.rain && !rx.rain[s]) swMap(R.rain.cells).forEach(function (k) { if (b[k] === -1) v -= 1.5; });
  if (R.lonely) v -= R.lonely * swLonely(b);
  if (R.strict) v -= R.strict * swEmpty(b);
  if (R.ribbon) { var extra = Math.max(0, SW.BONUS_PTS - 7), n = SW.BONUS_SIZE, best = 0;
    for (var by = 0; by + n <= 9; by++) for (var bx = 0; bx + n <= 9; bx++) { var c = 0, bad = false; for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) { var v2 = b[(by + j) * 9 + bx + k]; if (v2 === -2) bad = true; else if (swCovered(v2)) c++; } if (!bad) { var f = c / (n * n); if (f * f > best) best = f * f; } }
    if (G.bonus === s) v += extra; else if (G.bonus === null) v += extra * best; }
  if (R.incpts) v += G.inc[s];
  if (R.finish && rx.fin == null && G.pos[s] > G.pos[1 - s]) v += R.finish * .3 * Math.pow(G.pos[s] / SW.TRACK, 2);
  return v;
}
function aiFive(G, s) { // the small ribbon: a fourth patch to choose from is worth about 5 buttons at the start, less as time runs out
  if (G.five === undefined || G.five !== null && G.five !== s) return 0; var left = 1 - G.pos[s] / SW.TRACK; if (G.five === s) return 5 * left; var b = G.board[s], best = 0;
  for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) { var n = 0; for (var i = 0; i < 25; i++) if (b[(y + (i / 5 | 0)) * 9 + x + i % 5] !== -1) n++; if (n > best) best = n; } return 4 * left * Math.pow(best / 25, 3);
}
function aiVal(G, s, hq, st) { if (G.solo && s === 1) return swSoloScore(G).total; // value of a position for seat s (higher is better), hq = holes quality of s's board (cached); st = style name or null
  var W = AI_W, R = SW.TRACK - G.pos[s], empty = swEmpty(G.board[s]), filled = 81 - empty;
  var canFill = Math.min(empty, R * 2.2 + 4); // cells we can still plausibly fill in the time left
  var wInc = W.inc * (st === 'rich' ? 1.35 : 1), wHoles = W.holes * (st === 'tidy' ? 1.5 : 1);
  return G.btn[s] + (G.bonus === s ? 7 : 0) - (empty - 0) * 2 * 0 + filled * W.fill + G.inc[s] * aiIncSpots(G.pos[s]) * wInc + hq * wHoles * 1 + R * W.tv * (R / 53) - (empty > canFill ? (empty - canFill) * 1 : 0) * 0 + (AI_RV ? aiRuleVal(G, s) : 0) + aiFive(G, s);
}
function aiStyleBuy(st, p) { // style term for buying patch p (move value); 0 for no style
  if (st === 'big') return p.n >= 6 ? 1.5 : 0; // likes big patches
  if (st === 'thrift') return -.6 * p.cost; // dislikes cost on top of the buttons spent
  if (st === 'quick') return -.4 * p.time; // dislikes time on top of the move
  return 0;
}
function aiEvalMove(G, m, s, st) { // returns [valueDelta, placement] by trying the move on a clone; st = style of s or null
  var C = swClone(G), pl = null, hq0 = aiHoles(G.board[s]), bp = m.t === 'buy' ? PATCHES[m.pid] : null;
  if (m.t === 'buy') { var p = PATCHES[m.pid]; pl = aiBestPlace(C.board[s], p, aiCtx(C, s)); if (!pl) return null; m = { t: 'buy', k: m.k, o: pl[0], x: pl[1], y: pl[2] }; }
  var r = swApply(C, m); if (!r.ok) return null;
  var v = aiVal(C, s, aiHoles(C.board[s]), st) - aiVal(C, 1 - s, aiHoles(C.board[1 - s])) - (aiVal(G, s, hq0, st) - aiVal(G, 1 - s, aiHoles(G.board[1 - s])));
  if (bp && st) v += aiStyleBuy(st, bp);
  // leather placement pending for me: it is a free 1x1; fill the most useful empty cell
  return { v: v, m: m, C: C };
}
function aiLeather(G, s) { var b = G.board[s], tool = G.pend && G.pend.tool, best = null, bs = -1e9; for (var i = 0; i < 81; i++) if (swPendOk(G, s, i, tool)) { var old = b[i]; b[i] = 100; var sc = aiHoles(b) + (AI_RV && old === 99 ? 2.5 : 0) + (AI_RV && G.rule ? aiRuleVal(G, s) / AI_W.holes : 0); b[i] = old; if (sc > bs) { bs = sc; best = i; } } return best == null ? { t: 'leather', skip: true } : { t: 'leather', x: best % 9, y: (best / 9) | 0 }; }
function aiSkill(k, style) { // one smooth scale: k 0 = weakest (noisy, grabs, random leather), k 100 = hard exactly
  var t = Math.max(0, Math.min(100, k)) / 100, u = 1 - t;
  return { n: 34 * u * u, g: .35 * u, r: .55 * t, l: u, p: u * u, st: style || null };
}
function aiSloppy(G, s, m, rnd) { // a careless hand: the better of two places picked blindly
  var p = swPriced(G, s, PATCHES[m.pid != null ? m.pid : swOffer(G)[m.k]]), all = swPlacements(G.board[s], p), b = G.board[s], best = null;
  for (var i = 0; i < 2; i++) { var q = all[Math.floor(rnd() * all.length)], c = p.or[q[0]]; c.forEach(function (z) { b[(q[2] + z[1]) * 9 + q[1] + z[0]] = 50; }); var v = aiHoles(b); c.forEach(function (z) { b[(q[2] + z[1]) * 9 + q[1] + z[0]] = -1; }); if (!best || v > best[1]) best = [q, v]; }
  return { t: 'buy', k: m.k, o: best[0][0], x: best[0][1], y: best[0][2] };
}
function aiMoveSkill(G, L, rnd, s) { var m = aiPick(G, L, rnd, s); return m.t === 'buy' && L.p > 0 && rnd() < L.p ? aiSloppy(G, s, m, rnd) : m; }
function aiPick(G, L, rnd, s) { // skill object: noise, grab, rival reply weight, random leather, style
  var n = L.n || 0, g = L.g || 0, r = L.r || 0, l = L.l || 0, st = L.st || null;
  if (G.pend) { if (l > 0 && rnd() < l) { var mv = swMoves(G); return mv[Math.floor(rnd() * mv.length)]; } return aiLeather(G, s); }
  var cands = []; swMoves(G).forEach(function (m) { var e = aiEvalMove(G, m, s, st); if (e) cands.push(e); });
  if (!cands.length) return { t: 'adv' };
  if (n > 0) cands.forEach(function (c) { c.v += (rnd() - .5) * n; });
  if (g > 0 && rnd() < g) { var b = cands.find(function (c) { return c.m.t === 'buy'; }); if (b) return b.m; }
  if (r > 0 && !G.solo) cands.forEach(function (c) { // two-ply: the rival's best reply, weight r
    if (c.C.over || c.C.pend) return; var o = swWho(c.C), best = 0; if (o === s) return;
    swMoves(c.C).forEach(function (m2) { var e2 = aiEvalMove(c.C, m2, o); if (e2 && e2.v > best) best = e2.v; });
    c.v -= best * r; });
  cands.sort(function (a, b) { return b.v - a.v; });
  return cands[0].m;
}
function aiAbsVal(C, s, st) { return aiVal(C, s, aiHoles(C.board[s]), st) - aiVal(C, 1 - s, aiHoles(C.board[1 - s])); } // absolute value for s
function aiAbs(G, s, st, m) { // absolute value for s after move m on a clone (buys get their best place), null if illegal
  var C = swClone(G), mm = m;
  if (m.t === 'buy') { var pl = aiBestPlace(C.board[s], swPriced(C, s, PATCHES[m.pid]), aiCtx(C, s)); if (!pl) return null; mm = { t: 'buy', k: m.k, o: pl[0], x: pl[1], y: pl[2] }; }
  if (!swApply(C, mm).ok) return null;
  return aiAbsVal(C, s, st) + (mm.t === 'buy' && st ? aiStyleBuy(st, PATCHES[m.pid]) : 0);
}
function aiLook(G, s, st) { // best absolute value over the legal moves now
  var best = null; swMoves(G).forEach(function (m) { var v = aiAbs(G, s, st, m); if (v != null && (best == null || v > best)) best = v; }); return best;
}
function aiUseTool(G, s, st, gain) { // use the held tool when it leaves the best position more than 1 point better
  if (!G.tool || !G.tool[s] || !swToolOk(G, s)) return false; var id = G.tool[s];
  if (id === 'square' && !aiLonelyFill(G.board[s]).length) return false; // a 1x1 only for a lonely hole
  var base = aiLook(G, s, st); if (base == null) return false;
  var C = swClone(G); if (!swApply(C, { t: 'tool' }).ok) return false;
  if (C.pend) swApply(C, aiLeather(C, s)); // the spare square is sewn on, then comes the real turn
  var after = swWho(C) === s ? aiLook(C, s, st) : aiAbsVal(C, s, st); if (after == null) return false;
  return after - base > (gain == null ? 1 : gain);
}
function aiMove(G, level, rnd) {
  rnd = rnd || Math.random; var s = swWho(G); if (s < 0) return null; if (G.solo && s === 1) return { t: 'auto' };
  var strong = (level && typeof level === 'object') || level === 'normal' || level === 'hard', st = level && typeof level === 'object' ? level.st || null : null;
  AI_RV = !!strong && !(level && level.norule); // stop-rule and purse values only for the stronger levels (norule: test switch, off)
  if (strong && !G.pend && G.tool && aiUseTool(G, s, st, level.gain)) return { t: 'tool' };
  if (level && typeof level === 'object') return aiMoveSkill(G, level, rnd, s);
  if (G.pend) { if (level === 'simple' || level === 'easy' && rnd() < .5) { var mv = swMoves(G); return mv[Math.floor(rnd() * mv.length)]; } return aiLeather(G, s); }
  var moves = swMoves(G);
  if (level === 'simple') { // test bot: buy the first affordable patch that fits (first fit), else advance
    for (var i = 0; i < moves.length; i++) if (moves[i].t === 'buy') { var p = PATCHES[moves[i].pid], pl = swPlacements(G.board[s], p)[0]; return { t: 'buy', k: moves[i].k, o: pl[0], x: pl[1], y: pl[2] }; }
    return { t: 'adv' };
  }
  var cands = [];
  moves.forEach(function (m) { var e = aiEvalMove(G, m, s); if (e) cands.push(e); });
  if (!cands.length) return { t: 'adv' };
  if (level === 'easy') { // noisy, shortsighted, sometimes grabs the first thing
    cands.forEach(function (c) { c.v += (rnd() - .5) * 14; }); if (rnd() < .15) { var b = cands.find(function (c) { return c.m.t === 'buy'; }); if (b) return b.m; }
  } else if (level === 'normal') { cands.forEach(function (c) { c.v += (rnd() - .5) * 3.2; }); }
  if ((level === 'hard' || level === 'normal') && !G.solo) { // two-ply (the paper rival's next card is secret): subtract the best reply of the opponent when it is their move next (normal: same look ahead, with noise; without it, following the hint won 66%)
    cands.forEach(function (c) {
      if (c.C.over || c.C.pend) return; var o = swWho(c.C), best = 0; if (o === s) { return; }
      swMoves(c.C).forEach(function (m2) { var e2 = aiEvalMove(c.C, m2, o); if (e2 && e2.v > best) best = e2.v; });
      c.v -= best * (level === 'normal' ? .3 : .55);
    });
  }
  cands.sort(function (a, b) { return b.v - a.v; });
  return cands[0].m;
}
if (typeof module !== 'undefined') module.exports = { aiMove: aiMove, aiRuleVal: aiRuleVal };
