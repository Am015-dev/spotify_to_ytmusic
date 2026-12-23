// Stitchwise engine: all state is one JSON-safe object G. Moves: {t:'buy',k,o,x,y} | {t:'adv'} | {t:'leather',x,y} | {t:'auto'} (the paper rival, solo.js).
// Boxes: opt.five = the small ribbon (G.five: null, then the seat that holds it), opt.solo = the paper rival (G.solo). Without them neither key exists.
function swRng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function swNew(opt) {
  opt = opt || {}; var rule = opt.rule || null; swUse(rule); var inc0 = rule && rule.inc || 0;
  var seed = opt.seed != null ? opt.seed : (Math.random() * 1e9) | 0, rnd = swRng(seed), ids = PATCHES.map(function (p) { return p.id; });
  for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
  if (opt.ring) ids = opt.ring.slice();
  var start = (ids.indexOf(0) + 1) % ids.length; // the neutral token sits just after the smallest patch
  var G = { seed: seed, rs: (rnd() * 4e9) >>> 0, ring: ids, start: start, pos: [0, 0], stamp: [1, 0], tick: 1, btn: [SW.START_BTN, SW.START_BTN], inc: [inc0, inc0], board: [[], []], owned: [[], []], leather: SW.LEATHER_SPOTS.map(function () { return null; }), bonus: null,
    cur: opt.first != null ? opt.first : 0, pend: null, over: false, turns: 0, log: [], lvl: opt.lvl || ['human', 'normal'], ev: [] };
  if (rule) G.rule = rule;
  if (opt.tool) G.tool = [opt.tool[0] || null, opt.tool[1] || null]; else if (rule && rule.tool) G.tool = [rule.tool, rule.tool];
  for (var s = 0; s < 2; s++) { G.board[s] = []; for (var k = 0; k < 81; k++) G.board[s].push(-1); if (rule) { if (rule.off) swMap(rule.off).forEach(function (i) { G.board[s][i] = -2; }); if (rule.torn) swMap(rule.torn).forEach(function (i) { G.board[s][i] = 99; }); if (rule.pre) swMap(rule.pre).forEach(function (i) { G.board[s][i] = 101; }); } }
  if (G.cur === 1) { G.stamp = [0, 1]; }
  if (rule) { G.rx = { pat: [null, null], patFirst: null, rows: [[], []], rain: [0, 0], fin: null, mend: [0, 0] }; for (var t = 0; t < 2; t++) for (var yy = 0; yy < 9; yy++) if (swRowFull(G.board[t], yy)) G.rx.rows[t].push(yy); }
  if (opt.five) G.five = null; if (opt.solo) swSoloNew(G, opt.solo);
  return G;
}
function swClone(G) { return JSON.parse(JSON.stringify(G)); }
function swRand(G) { var r = swRng(G.rs); var v = r(); G.rs = (G.rs + 0x9E3779B1) >>> 0; return v; }
function swOffer(G) { var L = G.ring.length, n = Math.min(SW.OFFER + (G.five != null && G.five === swWho(G) ? 1 : 0), L), o = []; for (var k = 0; k < n; k++) o.push(G.ring[(G.start + k) % L]); return o; }
function swSewn(v) { return (v >= 0 && v <= 32) || v === 100 || v === 101; }
function swFits(board, cells, x, y) { for (var i = 0; i < cells.length; i++) { var cx = x + cells[i][0], cy = y + cells[i][1]; if (cx < 0 || cy < 0 || cx > 8 || cy > 8 || board[cy * 9 + cx] !== -1) return false; }
  if (!SW.TOUCH || !board.some(swSewn)) return true; // touch rule: once anything is sewn, the new patch must share an edge with a sewn square
  for (var j = 0; j < cells.length; j++) { var ax = x + cells[j][0], ay = y + cells[j][1], nb = [[ax + 1, ay], [ax - 1, ay], [ax, ay + 1], [ax, ay - 1]]; for (var q = 0; q < 4; q++) { var nx = nb[q][0], ny = nb[q][1]; if (nx >= 0 && ny >= 0 && nx <= 8 && ny <= 8 && swSewn(board[ny * 9 + nx])) return true; } }
  return false; }
function swLeaOk(G, s, i) { var v = G.board[s][i]; return v === -1 || (v === 99 && !!(G.rule && G.rule.mend)); } // leather may cover an empty square (and a torn one with mend)
function swPlacements(board, p) { var out = []; for (var o = 0; o < p.or.length; o++) { var c = p.or[o], w = 0, h = 0; c.forEach(function (q) { if (q[0] > w) w = q[0]; if (q[1] > h) h = q[1]; }); for (var y = 0; y + h < 9; y++) for (var x = 0; x + w < 9; x++) if (swFits(board, c, x, y)) out.push([o, x, y]); } return out; }
function swEmpty(board) { var n = 0; for (var i = 0; i < 81; i++) if (board[i] === -1 || board[i] === 99) n++; return n; }
function swCovered(v) { return swSewn(v) || v === 100; } // cloth that is sewn (patch, leather, begun)
function swLineFull(b, cells) { var any = false; for (var i = 0; i < cells.length; i++) { var v = b[cells[i]]; if (v === -2) continue; any = true; if (!swCovered(v)) return false; } return any; } // -2 squares do not count
function swRowFull(b, y) { var c = []; for (var x = 0; x < 9; x++) c.push(y * 9 + x); return swLineFull(b, c); }
function swBlockCells(k) { var bx = (k % 3) * 3, by = ((k / 3) | 0) * 3, c = []; for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) c.push((by + j) * 9 + bx + i); return c; }
function swBlocks(b) { var n = 0; for (var k = 0; k < 9; k++) if (swLineFull(b, swBlockCells(k))) n++; return n; }
function swHole(v) { return v === -1 || v === 99; } // the holes swEmpty counts
function swLonely(b) { var n = 0; for (var i = 0; i < 81; i++) { if (!swHole(b[i])) continue; var x = i % 9, y = (i / 9) | 0, nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]], alone = true;
  for (var q = 0; q < 4; q++) { var nx = nb[q][0], ny = nb[q][1]; if (nx >= 0 && ny >= 0 && nx <= 8 && ny <= 8 && swHole(b[ny * 9 + nx])) { alone = false; break; } } if (alone) n++; } return n; }
function swRuleMove(G, s, from, to) { // stop rules that happen while a token moves (only with G.rule)
  var R = G.rule, rx = G.rx;
  if (R.rain && !rx.rain[s] && from < R.rain.at && to >= R.rain.at) { rx.rain[s] = 1; var cells = [];
    swMap(R.rain.cells).forEach(function (i) { if (G.board[s][i] === -1) { G.board[s][i] = 99; cells.push([i % 9, (i / 9) | 0]); } }); G.ev.push({ k: 'rain', s: s, cells: cells }); }
  if (R.finish && rx.fin == null && from < SW.TRACK && to >= SW.TRACK) { rx.fin = s; G.ev.push({ k: 'finish', s: s }); }
}
function swRuleCheck(G, s) { // after a patch or leather is sewn: pattern and full rows (only with G.rule)
  var R = G.rule, rx = G.rx, b = G.board[s];
  if (R.pat && rx.pat[s] == null && swLineFull(b, swMap(R.pat.cells))) { var pts = R.pat.pts; if (rx.patFirst == null) rx.patFirst = s; else if (R.pat.second != null) pts = R.pat.second; rx.pat[s] = pts; G.ev.push({ k: 'pat', s: s, pts: pts }); }
  if (R.rows) { var n = 0; for (var y = 0; y < 9; y++) if (rx.rows[s].indexOf(y) < 0 && swRowFull(b, y)) { rx.rows[s].push(y); n++; } if (n) { var pay = n * R.rows; G.btn[s] += pay; G.ev.push({ k: 'rows', s: s, n: n, pay: pay }); } }
}
function swExtra(G, s) { // points beyond buttons and the empty penalty: [[label, points], ...], only non-zero; [] without a rule
  var ex = []; if (G.purse && G.purse[s]) ex.push(['Borrowed purse', -15]); // the purse tool works without a rule too
  if (!G.rule) return ex; var R = G.rule, rx = G.rx, b = G.board[s];
  if (R.pat && rx.pat[s]) ex.push([R.pat.name, rx.pat[s]]);
  if (R.incpts && G.inc[s]) ex.push(['Income', G.inc[s]]);
  if (R.strict) { var em = swEmpty(b); if (em) ex.push(['Counted twice', -em * R.strict]); }
  if (R.lonely) { var l = swLonely(b); if (l) ex.push(['Lonely holes', -l * R.lonely]); }
  if (R.finish && rx.fin === s) ex.push(['First home', R.finish]);
  if (R.blocks) { var k = swBlocks(b); if (k) ex.push(['Full blocks', k * R.blocks]); }
  return ex;
}
function swStats(G, s) { var sc = swScore(G, s), o = swScore(G, 1 - s), R = G.rule || {}, rx = G.rule ? G.rx : null, b = G.board[s], dry = 0, rows = 0;
  if (R.rain) swMap(R.rain.cells).forEach(function (i) { if (swCovered(b[i])) dry++; });
  for (var y = 0; y < 9; y++) if (swRowFull(b, y)) rows++;
  return { won: swWinner(G) === s, score: sc.total, margin: sc.total - o.total, empty: sc.empty, income: G.inc[s], btn: G.btn[s], patches: G.owned[s].length,
    leather: G.leather.filter(function (x) { return x === s; }).length, ribbon: G.bonus === s ? 1 : 0, pat: rx && rx.pat[s] != null ? 1 : 0, patfirst: rx && rx.patFirst === s ? 1 : 0,
    rows: rows, blocks: swBlocks(b), lonely: swLonely(b), finish: rx && rx.fin === s ? 1 : 0, dry: dry, mended: rx ? rx.mend[s] : 0 };
}
function swWho(G) { if (G.over) return -1; if (G.pend) return G.pend.seat; return G.cur; }
function swNext(G) { // the player further back moves; on a tie the one on top (later arrival)
  var a = G.pos[0], b = G.pos[1];
  if (a >= SW.TRACK && b >= SW.TRACK) return -1; if (a >= SW.TRACK) return 1; if (b >= SW.TRACK) return 0;
  if (a !== b) return a < b ? 0 : 1; return G.stamp[0] > G.stamp[1] ? 0 : 1;
}
var TOOL_ARM = { thimble: { cost: -2, time: 3 }, needle: { cost: 2, time: -2 } }; // price change for the next patch (deltas)
function swPriceAs(p, a) { return a ? Object.assign({}, p, { cost: Math.max(0, p.cost + a.cost), time: Math.max(1, p.time + a.time) }) : p; }
function swPriced(G, s, p) { return swPriceAs(p, G && G.arm); } // the patch as s would pay for it now
function swCanBuyAs(G, s, pid, arm) { var p = swPriceAs(PATCHES[pid], arm); return G.btn[s] >= p.cost && swPlacements(G.board[s], p).length > 0; }
function swCanBuy(G, s, pid) { return swCanBuyAs(G, s, pid, G.arm || null); }
function swToolOk(G, s) { // may s use the tool it holds now
  var id = G.tool && G.tool[s]; if (id == null || G.over || swWho(G) !== s || G.pend || G.pendQ > 0 || G.arm) return false;
  if (id === 'square') return G.btn[s] >= 2 && G.board[s].indexOf(-1) >= 0;
  if (id === 'basket') return G.btn[s] >= 2 && G.ring.length > SW.OFFER;
  if (id === 'thimble' || id === 'needle') return swOffer(G).some(function (pid) { return swCanBuyAs(G, s, pid, TOOL_ARM[id]); });
  return id === 'purse' || id === 'bell';
}
function swPendOk(G, s, i, tool) { return tool === 'square' ? G.board[s][i] === -1 : swLeaOk(G, s, i); } // a square tool needs an empty square
function swAdvSteps(G, s) { var o = 1 - s, t = Math.min(SW.TRACK, G.pos[o] + 1); if (G.pos[o] <= G.pos[s]) t = Math.min(SW.TRACK, G.pos[s] + 1); return Math.max(0, t - G.pos[s]); }
function swMoves(G, tools) { // list of legal moves for the player to act; tools=true adds {t:'tool'} when the held tool can be used now
  if (G.over) return []; var s = swWho(G), m = [];
  if (G.pend) { for (var i = 0; i < 81; i++) if (swPendOk(G, s, i, G.pend.tool)) m.push({ t: 'leather', x: i % 9, y: (i / 9) | 0 }); if (!m.length) m.push({ t: 'leather', skip: true }); return m; }
  if (G.solo && s === 1) return [{ t: 'auto' }];
  if (tools && swToolOk(G, s)) m.push({ t: 'tool' });
  var off = swOffer(G); off.forEach(function (pid, k) { if (swCanBuy(G, s, pid)) m.push({ t: 'buy', k: k, pid: pid }); });
  m.push({ t: 'adv' }); return m;
}
function swPassInc(G, s, from, to) { // income and leather for the spaces in (from, to]
  var got = 0, lea = null; SW.BTN_SPOTS.forEach(function (b) { if (b > from && b <= to) got += G.inc[s]; });
  SW.LEATHER_SPOTS.forEach(function (l, i) { if (l > from && l <= to && G.leather[i] === null && lea === null) lea = i; });
  return { inc: got, lea: lea };
}
function swMoveTok(G, s, to) { // advance s's token to `to`, collecting income; may open a leather placement. Returns the income got.
  var from = G.pos[s]; to = Math.min(to, SW.TRACK); var r = swPassInc(G, s, from, to); G.pos[s] = to; G.stamp[s] = ++G.tick; G.btn[s] += r.inc;
  var ev = { k: 'move', s: s, from: from, to: to, inc: r.inc }; G.ev.push(ev);
  if (G.rule) swRuleMove(G, s, from, to);
  // every leather space passed is taken (usually one)
  SW.LEATHER_SPOTS.forEach(function (l, i) { if (l > from && l <= to && G.leather[i] === null) { G.leather[i] = s; G.pendQ = (G.pendQ || 0) + 1; } });
  return r.inc;
}
function swFull(b, n) { // is any n x n square full? torn squares and squares without cloth are not
  for (var y = 0; y + n <= 9; y++) for (var x = 0; x + n <= 9; x++) { var ok = true; for (var j = 0; j < n && ok; j++) for (var i = 0; i < n; i++) if (!swSewn(b[(y + j) * 9 + x + i])) { ok = false; break; } if (ok) return true; } return false; }
function swBonus(G, s) {
  if (G.five === null && swFull(G.board[s], 5)) { G.five = s; G.ev.push({ k: 'five', s: s }); }
  if (G.bonus === null && swFull(G.board[s], SW.BONUS_SIZE)) { G.bonus = s; if (G.solo) G.solo.mark = null; G.ev.push({ k: 'bonus', s: s }); }
}
function swSettle(G) { // after a move: leather placement pending? else who goes next / game over
  if (G.pendQ > 0) { var s = G.cur; G.pendQ--; if (!G.board[s].some(function (c, i) { return swLeaOk(G, s, i); })) { return swSettle(G); } G.pend = { seat: s }; return; }
  G.pend = null; var n = swNext(G); if (n < 0) { G.over = true; G.ev.push({ k: 'over' }); return; } G.cur = n;
}
function swApply(G, m) { // returns {ok, why}. Mutates G.
  if (G.over) return { ok: false, why: 'over' }; var s = swWho(G); G.ev = []; G.turns++;
  if (m.t === 'leather') { if (!G.pend) return { ok: false, why: 'no leather' }; var tool = G.pend.tool; if (m.skip) { if (G.board[s].some(function (c, i) { return swPendOk(G, s, i, tool); })) return { ok: false, why: 'must place' }; G.pend = null; if (!tool) swSettle(G); return { ok: true }; }
    if (!(m.x >= 0 && m.x <= 8 && m.y >= 0 && m.y <= 8 && m.x % 1 === 0 && m.y % 1 === 0) || !swPendOk(G, s, m.y * 9 + m.x, tool)) return { ok: false, why: 'taken' };
    var was = G.board[s][m.y * 9 + m.x]; G.board[s][m.y * 9 + m.x] = 100; G.ev.push({ k: 'place', s: s, pid: 100, cells: [[m.x, m.y]] }); if (was === 99 && G.rule) { G.rx.mend[s]++; G.ev.push({ k: 'mend', s: s }); } swBonus(G, s); if (G.rule) swRuleCheck(G, s); G.pend = null; if (!tool) swSettle(G); return { ok: true }; } // a square tool keeps the turn with the same player
  if (G.pend) return { ok: false, why: 'leather first' };
  if (m.t === 'tool') { if (!swToolOk(G, s)) return { ok: false, why: 'tool' }; var id = G.tool[s]; G.tool[s] = null; G.ev.push({ k: 'tool', s: s, id: id }); G.log.push([s, 'tool', id]);
    if (id === 'thimble' || id === 'needle') G.arm = Object.assign({}, TOOL_ARM[id]); // the same player goes on with the turn
    else if (id === 'square') { G.btn[s] -= 2; G.pend = { seat: s, tool: 'square' }; }
    else if (id === 'basket') { G.btn[s] -= 2; G.start = (G.start + SW.OFFER) % G.ring.length; }
    else if (id === 'purse') { G.btn[s] += 3; G.purse = G.purse || [0, 0]; G.purse[s] = 1; }
    else if (id === 'bell') { G.btn[s] += G.inc[s]; swMoveTok(G, s, G.pos[s] + 3); swSettle(G); } // income paid once now; the move ends the turn
    return { ok: true }; }
  if (G.solo && s === 1) { if (m.t !== 'auto') return { ok: false, why: 'cards' }; swSoloTurn(G); swSettle(G); return { ok: true }; }
  if (m.t === 'adv') { var st = swAdvSteps(G, s); var to = G.pos[s] + st; var before = G.btn[s]; swMoveTok(G, s, to); G.btn[s] += st; G.ev[0].gain = st; if (G.rule && G.rule.jump && G.ring.length) G.start = (G.start + G.rule.jump) % G.ring.length; if (G.arm) G.arm = null; G.log.push([s, 'adv', st]); swSettle(G); return { ok: true }; }
  if (m.t === 'buy') { var off = swOffer(G), pid = off[m.k]; if (pid == null) return { ok: false, why: 'no such patch' }; var p = swPriced(G, s, PATCHES[pid]); if (G.btn[s] < p.cost) return { ok: false, why: 'cost' };
    var c = p.or[m.o]; if (!c || !swFits(G.board[s], c, m.x, m.y)) return { ok: false, why: 'fit' };
    G.btn[s] -= p.cost; var cells = c.map(function (q) { return [m.x + q[0], m.y + q[1]]; }); cells.forEach(function (q) { G.board[s][q[1] * 9 + q[0]] = pid; });
    G.owned[s].push(pid); G.inc[s] += p.inc; var idx = (G.start + m.k) % G.ring.length; G.ring.splice(idx, 1); G.start = G.ring.length ? idx % G.ring.length : 0;
    if (G.arm) G.arm = null; G.ev.push({ k: 'place', s: s, pid: pid, cells: cells, cost: p.cost }); swBonus(G, s); swMoveTok(G, s, G.pos[s] + p.time); if (G.rule) swRuleCheck(G, s); G.log.push([s, 'buy', pid]); swSettle(G); return { ok: true }; }
  return { ok: false, why: 'bad move' };
}
function swScore(G, s) { if (G.solo && s === 1) return swSoloScore(G); var b = G.btn[s], e = swEmpty(G.board[s]), bonus = G.bonus === s ? SW.BONUS_PTS : 0, ex = swExtra(G, s), extra = 0; ex.forEach(function (x) { extra += x[1]; });
  return { btn: b, bonus: bonus, empty: e, pen: e * SW.EMPTY_PEN, ex: ex, total: b + bonus - e * SW.EMPTY_PEN + extra }; }
function swWinner(G) { var a = swScore(G, 0).total, b = swScore(G, 1).total; if (a !== b) return a > b ? 0 : 1; return G.stamp[0] < G.stamp[1] ? 0 : 1; } // tie: the player who finished first... the one who reached the end first wins
function swCheck(G) { // invariants
  for (var s = 0; s < (G.solo ? 1 : 2); s++) { var n = 0; G.board[s].forEach(function (c) { if (c !== -1 && c !== 99 && c !== -2) n++; }); var want = 0; G.owned[s].forEach(function (pid) { want += PATCHES[pid].n; }); G.board[s].forEach(function (c) { if (c >= 100) want++; }); /* 100 leather, 101 old patchwork (practice quilt) */
    if (n !== want) return 'cells ' + s + ': ' + n + ' vs ' + want; if (G.btn[s] < 0) return 'negative buttons'; if (G.pos[s] > SW.TRACK) return 'pos'; }
  var tot = G.ring.length + G.owned[0].length + G.owned[1].length; if (tot !== 33) return 'patch count ' + tot; return null; }
if (typeof module !== 'undefined') module.exports = { SW: SW, PATCHES: PATCHES };
