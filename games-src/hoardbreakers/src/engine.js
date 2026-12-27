/* Hoardbreakers rules. Node-safe, no drawing. One JSON state G; E.legal(G) lists moves, E.apply(G, m) changes G and answers with the list of
   things that happened, in order, for the table to play. What waits lies in G.todo (tasks) and G.pend (a question to one hero). */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./dusk.js') : root.HBD;
var E = {}, out = [], SIDE = 'NESW', DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
function ev(t, o) { o = o || {}; o.e = t; out.push(o); return o; }
function rnd(G) { G.rng = (G.rng + 0x6D2B79F5) | 0; var t = Math.imul(G.rng ^ G.rng >>> 15, 1 | G.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function d20(G) { if (G.dice && G.dice.length) return G.dice.shift(); return 1 + Math.floor(rnd(G) * 20); }
function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
E.clone = function (G) { return JSON.parse(JSON.stringify(G)); };
// ---------- the board
var KY = {}, key = E.key = function (x, y) { var a = x >> 2, b = y >> 2, R = KY[a] || (KY[a] = {}); return R[b] || (R[b] = a + ',' + b); };
var XY = {}, xy = E.xy = function (k) { var a = XY[k]; if (!a) { a = k.split(','); a = XY[k] = [+a[0], +a[1]]; } return a; };
var nb = E.nb = function (k, d) { var a = xy(k); return key((a[0] + DX[d]) * 4, (a[1] + DY[d]) * 4); };
var lx = function (v) { return ((v % 4) + 4) % 4; };
function turn(p, r) { for (var x = p[0], y = p[1], i = 0; i < r; i++) { var t = x; x = 3 - y; y = t; } return [x, y]; }
E.make = function (id, tx, ty, rot) { var t = D.TILE[id]; return { id: id, tx: tx, ty: ty, rot: rot, ex: t.exits.split('').map(function (c) { return SIDE[(SIDE.indexOf(c) + rot) % 4]; }).join(''), walls: t.walls.concat(t.pillars).map(function (p) { return turn(p, rot); }), mark: turn(t.mark, rot), up: (t.stairs || (t.feat || []).filter(function (f) { return /^(stairs|ladder|spiral)$/.test(f[0]); }).map(function (f) { return [f[1], f[2]]; })).map(function (p) { return turn(p, rot); }), arrow: t.arrow }; };
function floor(G, x, y) { var t = G.tiles[key(x, y)]; return !!t && !t.walls.some(function (w) { return w[0] === lx(x) && w[1] === lx(y); }); }
function gate(G, x, y, x2, y2) {   // one straight step, walls only
  if (!floor(G, x, y) || !floor(G, x2, y2)) return false; var a = key(x, y), b = key(x2, y2); if (a === b) return G.tiles[a].shut !== 4 || behind(G.tiles[a], x, y) === behind(G.tiles[a], x2, y2);
  var d = x2 > x ? 1 : x2 < x ? 3 : y2 > y ? 2 : 0; if (G.tiles[a].shut === d || G.tiles[b].shut === (d + 2) % 4) return false; return G.tiles[a].ex.indexOf(SIDE[d]) >= 0 && G.tiles[b].ex.indexOf(SIDE[(d + 2) % 4]) >= 0; }
var step = E.step = function (G, x, y, x2, y2) { if (x === x2 || y === y2) return gate(G, x, y, x2, y2);
  return gate(G, x, y, x2, y) && gate(G, x2, y, x2, y2) || gate(G, x, y, x, y2) && gate(G, x, y2, x2, y2); };
var feet = E.feet = function (f) { return f.k && D.MON[f.k] && D.MON[f.k].big ? [{ x: f.x, y: f.y }, { x: f.x + 1, y: f.y }, { x: f.x, y: f.y + 1 }, { x: f.x + 1, y: f.y + 1 }] : [f]; };   // the spaces a figure stands on
E.adj = function (G, a, b) { var A = feet(a), B = feet(b); return A.length + B.length === 2 ? touch(G, a, b) : A.some(function (p) { return B.some(function (q) { return touch(G, p, q); }); }); };
function touch(G, a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1 && step(G, a.x, a.y, b.x, b.y); }
function edgeCells(k, d) { var a = xy(k), r = []; for (var i = 0; i < 4; i++) r.push(d === 0 ? [a[0] * 4 + i, a[1] * 4] : d === 2 ? [a[0] * 4 + i, a[1] * 4 + 3] : d === 1 ? [a[0] * 4 + 3, a[1] * 4 + i] : [a[0] * 4, a[1] * 4 + i]); return r; }
E.linked = function (G, k, d) { var n = nb(k, d); return !!G.tiles[k] && !!G.tiles[n] && edgeCells(k, d).some(function (c) { return gate(G, c[0], c[1], c[0] + DX[d], c[1] + DY[d]); }); };
E.openSides = function (G, k) { if (memo.t !== G.tiles || memo.n !== G.stat.tiles) memo = { t: G.tiles, n: G.stat.tiles, d: {} }; var M = memo.o = memo.o || {}; return M[k] || (M[k] = sides(G, k)); };
function sides(G, k) { var t = G.tiles[k], r = []; if (t.sealed) return r; for (var d = 0; d < 4; d++) if (t.ex.indexOf(SIDE[d]) >= 0 && t.shut !== d && !G.tiles[nb(k, d)] && !(G.c && G.c.field && E.AT.out(G, nb(k, d)))) r.push(d); return r; };
E.sidesAt = function (G, x, y) { var k = key(x, y); if (!floor(G, x, y)) return []; return E.openSides(G, k).filter(function (d) { return edgeCells(k, d).some(function (c) { return c[0] === x && c[1] === y; }); }); };
var memo = { t: null, n: 0, d: {} };   // the way between tiles changes only when a tile is laid
E.tileDist = function (G, from) { var n0 = G.stat.tiles; if (memo.t !== G.tiles || memo.n !== n0) memo = { t: G.tiles, n: n0, d: {} }; return memo.d[from] || (memo.d[from] = dist(G, from)); };
function dist(G, from) { var d = {}, q = [from]; d[from] = 0; while (q.length) { var k = q.shift(); for (var s = 0; s < 4; s++) { var n = nb(k, s); if (d[n] === undefined && E.linked(G, k, s)) { d[n] = d[k] + 1; q.push(n); } } } return d; }
var far = function (d, k) { return d[k] === undefined ? 99 : d[k]; };
var up = E.up = function (h) { return h.hp > 0 && !h.off; };   // off = not on the board: 'left' = went out by the stairs, 'pit', 'time', 'away' = comes back. x and y lie far outside then
var folk = E.folk = function (G) { return G.folk || []; }, unit = E.unit = function (G, i) { return i < 10 ? G.heroes[i] : folk(G).filter(function (f) { return f.i === i; })[0]; };   // villagers are 10 to 14
E.monAt = function (G, x, y) { return G.mons.filter(function (m) { return m.x === x && m.y === y || D.MON[m.k].big && x - m.x >= 0 && x - m.x < 2 && y - m.y >= 0 && y - m.y < 2; })[0]; };
E.heroAt = function (G, x, y) { return G.heroes.concat(folk(G)).filter(function (h) { return h.x === x && h.y === y; })[0]; };
var free = E.free = function (G, x, y) { return floor(G, x, y) && !E.monAt(G, x, y) && !E.heroAt(G, x, y); };
function cells(k) { var a = xy(k), r = []; for (var i = 0; i < 16; i++) r.push([a[0] * 4 + i % 4, a[1] * 4 + (i >> 2)]); return r; }
E.cells = cells;
function spot(G, k, near, big) {   // where a figure lands on a tile: the mark, else the free space nearest to it
  var t = G.tiles[k], m = near || [t.tx * 4 + t.mark[0], t.ty * 4 + t.mark[1]];
  return cells(k).filter(function (c) { if (!big) return free(G, c[0], c[1]); var q = feet({ k: 'dragon', x: c[0], y: c[1] });   // a large one may lean over a wall, but half of it stands on floor
    return lx(c[0]) < 3 && lx(c[1]) < 3 && !q.some(function (p) { return E.monAt(G, p.x, p.y) || E.heroAt(G, p.x, p.y); }) && q.filter(function (p) { return floor(G, p.x, p.y); }).length > 1; }).sort(function (a, b) { return Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1]); })[0] || null; }
function Spot(e) { this.x = e[0]; this.y = e[1]; this.d = e[2]; this.e = e; }   // a space in reach; its path is worked out only when somebody asks
Object.defineProperty(Spot.prototype, 'path', { get: function () { var L = [], c = this.e; for (; c[3]; c = c[3]) L.unshift([c[0], c[1]]); return L; } });
function beds(G, x, y) {   // the spaces one step from here, remembered until the board changes
  if (memo.t !== G.tiles || memo.n !== G.stat.tiles) memo = { t: G.tiles, n: G.stat.tiles, d: {} }; var M = memo.s = memo.s || [], k = (x + 128) * 256 + y + 128; if (M[k]) return M[k]; var L = M[k] = [];
  for (var i = 0; i < 8; i++) { var a = x + [0, 1, 0, -1, 1, 1, -1, -1][i], b = y + [-1, 0, 1, 0, -1, 1, 1, -1][i]; if (step(G, x, y, a, b)) L.push([a, b, a + ',' + b, (a + 128) * 256 + b + 128]); } return L; }
E.reach = function (G, h, sp) {   // {'x,y': {d, path}} every space a hero can stop on
  if (++stamp > 5e8) { SEEN.fill(0); stamp = 1; } var q = [[h.x, h.y, 0, null]], r = {}, j = 0, no = stamp * 4 + 1, man = stamp * 4, put = function (f, v) { if (f.x > -128 && f.x < 128 && f.y > -128 && f.y < 128) SEEN[(f.x + 128) * 256 + f.y + 128] = v; };   // no = not again, man = through, but not to stop on
  G.heroes.forEach(function (o) { put(o, man); }); if (G.folk) G.folk.forEach(function (o) { put(o, man); }); G.mons.forEach(function (m) { if (D.MON[m.k].big) feet(m).forEach(function (f) { put(f, no); }); else put(m, no); }); put(h, no);
  while (j < q.length) { var c = q[j++]; if (c[2] >= sp) continue; var N = beds(G, c[0], c[1]);
    for (var i = 0; i < N.length; i++) { var b = N[i], v = SEEN[b[3]]; if (v === no) continue; SEEN[b[3]] = no; var e = [b[0], b[1], c[2] + 1, c]; if (v !== man) r[b[2]] = new Spot(e); q.push(e); } }
  return r; };
var SEEN = new Int32Array(65536), stamp = 0;   // the spaces of one search, marked with its number
// ---------- numbers
var has = function (h, id) { return h.items.filter(function (i) { return i.id === id && !i.used; })[0]; };
var hk = function (h) { return key(h.x, h.y); };
E.curse = function (h, id) { return h.curses.indexOf(id) >= 0; };
E.speed = function (h) { return E.curse(h, 'cage') || h.held ? 0 : h.web ? 2 : E.mire(h) + D.HEROES[h.id].sp + h.items.reduce(function (a, i) { return a + (D.ITEM[i.id].sp || 0); }, 0) - (E.curse(h, 'lead') ? 2 : 0) - (h.slow ? h.load || 0 : 0); };
E.mire = function (h) { return (h.mire ? -1 : 0) + (h.fleet || 0); };   // set when the environment lies there: a hero does not know the table
E.caged = function (h) { return E.curse(h, 'cage'); };
E.maxhp = function (h) { return D.HEROES[h.id].hp + (h.lvl - 1) * 2; };
E.ac = function (G, h) { if (h.v) return h.ac; var it = 0; G.heroes.forEach(function (o) { o.items.forEach(function (i) { var t = D.ITEM[i.id]; if (t.ac && (o === h || t.tile && hk(o) === hk(h))) it = Math.max(it, t.ac); }); });
  return D.HEROES[h.id].ac + h.lvl - 1 + it + (G.ward === h.i ? 2 : 0) + h.img * 2 + (h.brace || 0) - (E.curse(h, 'strap') ? 4 : 0) - (E.curse(h, 'cage') ? 2 : 0); };
E.pow = function (id) { return D.POW[id] || D.ITEM[id].atkp; };
E.bonus = function (G, h, p, m) { if (p.flat) return p.atk; var near = E.adj(G, h, m), it = 0, still = !G.act.walk; h.items.forEach(function (i) { var t = D.ITEM[i.id]; if (t.atk && !t.atkp && (near || t.far && far(E.tileDist(G, hk(h)), hk(m)) <= 1)) it = Math.max(it, t.still && still ? t.still : t.dead && D.MON[m.k].fam === 'dead' ? t.dead : t.atk); if (t.atkFar && !near) it = Math.max(it, t.atkFar); });
  return p.atk + it + (G.bless ? E.blessed(G, h) : 0) - (E.curse(h, 'shakes') ? 4 : 0) - (G.env === 'lamps' && hk(m) !== hk(h) ? 2 : 0) + (p.crowd ? G.mons.filter(function (o) { return E.adj(G, h, o); }).length : 0) + (p.flank && G.heroes.some(function (o) { return o !== h && up(o) && E.adj(G, o, m); }) ? p.flank : 0); };
E.armour = function (m) { var M = D.MON[m.k]; return M.ac2 && m.hp <= M.rage ? M.ac2 : M.ac; };   // of a figure on the table
E.need = function (atk, ac) { return Math.max(1, ac - atk); };
E.chance = function (atk, ac) { return Math.max(0, Math.min(1, (21 - E.need(atk, ac)) / 20)); };
E.xp = function (G, buy) { return coin(G, buy).reduce(function (a, c) { return a + c.xp; }, 0); };
function coin(G, buy) { return buy && G.c.nodead ? G.xp.filter(function (c) { return (D.MON[c.k] || {}).fam !== 'dead'; }) : G.xp; }
function pay(G, need, buy) {   // the cards that make 5 (or what it costs) with the least waste
  if (need <= 0) { ev('pay', { n: 0 }); return true; }
  var a = coin(G, buy).slice().sort(function (p, q) { return q.xp - p.xp; }).slice(0, 12), best = null;
  for (var m = 1; m < 1 << a.length; m++) { var s = 0, n = 0; for (var i = 0; i < a.length; i++) if (m >> i & 1) { s += a[i].xp; n++; } if (s >= need && (!best || s < best.s || s === best.s && n > best.n)) best = { m: m, s: s, n: n }; }
  if (!best) return false; var gone = a.filter(function (c, i) { return best.m >> i & 1; }); gone.forEach(function (c) { G.xp.splice(G.xp.indexOf(c), 1); if (D.MON[c.k] && !D.MON[c.k].villain) G.monDis.push(c.k); }); ev('pay', { n: best.s }); return true; }
// ---------- a new game. o = {seed, lvl, adv, heroes:[{id, ctl:'me'|'ai'}], first:1}
E.newGame = function (o) {
  o = o || {}; var lvl = o.lvl || 'normal', c = E.config(o.adv || 'bell', lvl, (o.heroes || [0, 0]).length, o.gifts), G = { v: 1, seed: o.seed || 1, rng: (o.seed || 1) * 7919 | 0, adv: o.adv || 'bell', lvl: lvl, first: o.first ? 1 : 0, heroes: [], cur: 0, turn: 0, phase: 'hero', tiles: {}, mons: [], uid: 1, xp: [], env: null, ward: null, c: c, gifts: (o.gifts || []).slice(), round: 1, laid: 0, done: 0, got: 0, noise: 0, surges: D.LEVELS[lvl].surges + (c.surge || 0), act: null, todo: [], pend: null, pins: [], extra: o.extra ? 1 : 0, q: [], card: null, enc: 0, over: null, stat: { beat: {}, tiles: 0, enc: 0, surges: 0, last: '' }, dice: [] };
  if (c.start) G.tiles['0,0'] = E.make(c.start, 0, 0, 0); else { var s0 = c.box === 'b' ? 'start-d' : 'start-'; G.tiles['0,0'] = E.make(s0 + 'a', 0, 0, 0); G.tiles['1,0'] = E.make(s0 + 'b', 1, 0, 0); }
  if (c.pub) o.pub = 1; (c.laid || []).forEach(function (l) { var a = xy(l[0]); G.tiles[l[0]] = E.make(l[1], a[0], a[1], l[2]); });
  var at = c.open ? [[0, 2], [3, 2], [0, 1], [3, 1], [1, 2]] : c.start ? [[1, 2], [2, 2], [1, 1], [2, 1], [3, 2]] : [[3, 2], [4, 2], [2, 1], [5, 1], [5, 2]];
  G.tut = o.tut || null; G.askDaily = o.askDaily ? 1 : 0;
  (o.heroes || [{ id: 'fighter', ctl: 'me' }, { id: 'cleric', ctl: 'ai' }]).forEach(function (h, i) { G.heroes.push({ i: i, id: h.id, ctl: h.ctl || 'me', x: at[i][0], y: at[i][1], hp: D.HEROES[h.id].hp, lvl: 1, used: {}, items: [], poison: 0, daze: 0, curses: [], cards: [], img: 0, load: 0, slow: c.slow || 0, extra: o.extra ? 1 : 0, deck: E.deckOk(h.id, h.deck, o.extra) ? h.deck.slice() : D.HEROES[h.id].cards.slice() }); });
  var hp = !G.tut && E.help(G.adv, lvl); if (hp) { G.surges += hp.surges; c.buy = Math.min(c.buy || 5, hp.buy); G.heroes.forEach(function (h) { level(G, h, 1); }); }
  var bx = E.decks(c); G.mon = []; E.kinds(bx).forEach(function (k) { G.mon.push(k, k, k); }); if (o.guest) G.mon.push(c.box ? 'hag' : 'champ'); if (c.stitch) G.mon.push('wraith', 'wraith', 'wraith', 'fiend'); shuffle(G, G.mon); G.monDis = [];
  G.encD = shuffle(G, E.encs(bx, o.extra).concat(c.enca || [])); G.encDis = [];
  G.tr = shuffle(G, E.finds(bx, o.extra)); G.trDis = [];
  G.rooms = {}; ['iron', 'bone'].forEach(function (s) { G.rooms[s] = shuffle(G, D.TILES.filter(function (t) { return t.kind === 'room' && t.set === s; }).map(function (t) { return t.id; })); }); G.roomD = shuffle(G, D.ROOMS.map(function (r) { return r.id; })); G.room = null; G.roomWant = o.room || (Array.isArray(c.room) ? c.room[Math.floor(rnd(G) * c.room.length)] : c.room || ''); G.doors = o.doors || c.doors ? shuffle(G, D.DOORS.slice()) : null;
  if (o.link) { G.link = 1; G.surges = o.link.surges; G.heroes.forEach(function (h) { if (h.lvl === 1 && (o.link.lvl || {})[h.id] > 1) level(G, h, 1); }); }   // the three of one night: surges, levels and treasures go on
  if (o.camp) { G.camp = 1; c.tokens = 1; if (o.camp.double) c.double = 1; if (o.camp.surges) G.surges = o.camp.surges; } G.purse = 0; G.toks = []; G.folk = []; G.boons = (o.boons || []).slice(); G.tokD = shuffle(G, D.TOKENS.slice()); G.added = []; G.backs = [];
  G.stack = shuffle(G, (c.box ? D.B.TILES : D.TILES).filter(function (t) { return !t.kind && (!c.box || [c.tile, c.tile2, c.start].concat(c.aside || []).indexOf(t.id) < 0) && !(c.laid || []).some(function (l) { return l[1] === t.id; }); }).map(function (t) { return t.id; })); if (!c.pub) G.stack = G.stack.slice(0, Math.max(0, c.size - (c.tile ? 2 : 1))); [[c.tile, c.at], [c.tile2, c.at2]].filter(function (q) { return q[0]; }).sort(function (a, b) { return a[1][0] - b[1][0]; }).forEach(function (q) { G.stack.splice(q[1][0] - 1 + Math.floor(rnd(G) * (q[1][1] - q[1][0] + 1)), 0, q[0]); });
  if (c.doors) (c.laid || []).forEach(function (l) { if (D.TILE[l[1]].door || D.TILE[l[1]].bar) shutDoor(G, l[0]); }); if (c.open) { ringRooms(G, '0,0', 'iron'); mark(G, 'opengate', '0,0'); bring(G, 'guest', 4); }   // top of the stack = first
  if (!o.first) G.heroes.forEach(function (h) { var own = (o.camp || o.link || {}).items && (o.camp || o.link).items[h.id]; if (own) own.forEach(function (id) { h.items.push({ id: id }); if (G.tr.indexOf(id) >= 0) G.tr.splice(G.tr.indexOf(id), 1); }); else for (var n = 0; n <= (c.items || 0); n++) { while (D.ITEM[G.tr[G.tr.length - 1]].luck || D.ITEM[G.tr[G.tr.length - 1]].bless) G.trDis.push(G.tr.pop()); h.items.push({ id: G.tr.pop() }); } if (c.salve) h.items.push({ id: 'salve' }); });
  G.boons = G.boons.filter(function (b) { return !/^map/.test(b) || !G.todo.push({ k: 'qmap', h: 0 }); });   // a boon: the first tile lies there already, empty
  if (c.sleeper) E.newFoe(G, c.foe, '0,0', c.hp).sleep = 1;
  if (o.set) o.set(G, { mon: function (k, x, y, i) { G.mons.push({ uid: G.uid++, k: k, x: x, y: y, hp: D.MON[k].hp }); G.heroes[i].cards.push({ k: k }); G.mon.splice(G.mon.indexOf(k), 1); } }); if (c.box) E.AT.start(G); out = []; startTurn(G); run(G); G.opening = 1; return G; };
E.decks = function (c) { return c.mixed ? 'ab' : c.box; };
E.encs = function (box, extra) { var L = []; if (box === 'ab') return D.B.MIX.enc.slice(); (box === 'b' ? D.B.ENC : D.ENC.concat(extra ? D.EXTRA.enc : [])).forEach(function (c) { for (var n = c.n || 1; n--;) L.push(c.id); }); return L; };   // the encounter cards of a box
E.finds = function (box, extra) { var L = [], add = function (id, n) { while (n--) L.push(id); }; if (box === 'ab') return E.finds('a').concat(E.finds('b')); if (box === 'b') { D.B.ITEMS.concat(D.B.LUCK).forEach(function (i) { add(i.id, i.n); }); D.B.SHARED.forEach(function (q) { add(q[0], q[1]); }); } else D.ITEMS.concat(extra ? D.EXTRA.items : []).forEach(function (i) { add(i.id, i.n); }); return L; };   // the treasure cards of a box
E.kinds = function (box) { return box === 'ab' ? D.B.MIX.mon.slice() : Object.keys(D.MON).filter(function (k) { return !D.MON[k].villain && !D.MON[k].guest && (D.MON[k].box || 'a') === (box || 'a'); }); };   // the monsters of a box; a = the mountain
// the numbers of an adventure for this level and number of heroes, with what earlier choices bring
E.config = function (adv, lvl, n, gifts) { var A = D.ADV[adv], c = {}, k; ['size', 'start', 'tile', 'win', 'foe', 'room', 'doors', 'thing', 'pairs', 'slow', 'brew', 'hunter', 'smoke', 'sleeper', 'greed', 'dark', 'rift', 'enca', 'laid', 'siege', 'pub', 'max', 'n', 'at', 'tile2', 'at2', 'need', 'exits', 'exit', 'vault', 'rooms', 'sealed', 'open', 'steal', 'figures', 'folkAll', 'camp', 'box', 'late', 'buy', 'sting', 'sun', 'aside', 'deal', 'nodead', 'mix', 'gear', 'guards', 'coffins', 'field', 'crypts', 'bag', 'nostart', 'gauntlet', 'lives', 'lairs', 'mixed', 'surge', 'link', 'early', 'stitch'].forEach(function (f) { if (A[f] !== undefined) c[f] = A[f]; });
  if (A.tune) for (k in A.tune[lvl]) c[k] = A.tune[lvl][k]; ['n', 'hp', 'wave'].forEach(function (f) { if (Array.isArray(c[f])) c[f] = c[f][n - 1]; }); c = E.clone(c); if (n === 1 && c.smoke) { c.smoke[0] += 3; if (c.twice) c.twice += 4; }   // one hero finds tiles half as fast
  (gifts || []).forEach(function (g) { var q = D.GIFTS[g]; if (!q || q.adv !== adv) return; for (k in q.add) if (k === 'at') c.at = c.at.map(function (v) { return v + q.add.at; }); else c[k] = k === 'n' || k === 'hp' ? Math.max(1, c[k] + q.add[k]) : (c[k] || 0) + q.add[k]; }); return c; };
E.tell = function (G, t) { return t.replace('{n}', G.c.n).replace('{noise}', G.c.noise).replace('{wave}', G.c.wave).replace('{every}', G.c.every); };   // texts with this game's numbers
E.goal = function (G) { var r = G.c.win === 'room' && G.room && D.ROOM[G.room.id], w = E.mayLeave(G); return G.c.win === 'fetch' && G.heroes.some(function (h) { return h.prize; }) ? 'The ' + (G.c.box ? 'lamp' : 'satchel') + ' is ours. Beat the guards.' : w && G.c.win === 'carry' ? 'Out with the crown: the tunnel or the stairs.' : w ? 'Everybody out by the ' + (w[0] === 't39' ? 'ladder' : w[0] === 't38' ? 'tunnel' : w[0] === 'q01' ? 'secret stair' : 'stairs') + '.' : r && G.adv !== 'candles' ? r.g.replace('{gold}', G.room.goal) : E.tell(G, D.ADV[G.adv].goal); };
E.loads = function (G) { return G.heroes.reduce(function (a, h) { return a + (h.load || 0); }, 0); };
E.progress = function (G) {   // how far we are: {t, n, of}
  var c = G.c, own = c.box && E.AT.progress(G); if (own) return own; var f = foeOf(G) || G.room && G.mons.filter(function (m) { return m.uid === G.room.foe || m.uid === G.room.obj; }).sort(function (a, b) { return !!D.MON[a.k].obj - !!D.MON[b.k].obj; })[0]; if (G.time) return { t: 'Candles', n: G.time, of: 5 }; if (G.room && G.room.goal) return { t: 'Gold', n: Math.min(G.purse, G.room.goal), of: G.room.goal }; if (c.win === 'hunt') return { t: 'Monsters beaten', n: beaten(G), of: c.n }; if (c.win === 'bring') return { t: 'Miners at the stairs', n: G.got, of: c.n }; if (c.win === 'gather') return { t: 'Gold', n: E.loads(G), of: c.n }; if (c.win === 'last') return { t: 'Rounds', n: G.round - 1, of: c.n };
  if (c.win === 'out' && c.n) return { t: 'Sacks', n: E.loads(G), of: c.n }; if (c.win === 'work') return { t: 'Gate closed', n: G.done, of: c.n }; if (c.sleeper && G.done < c.n) return { t: 'Seals broken', n: G.done, of: c.n }; if (f) return { t: 'Hits on ' + D.MON[f.k].nm.replace(/^The /, 'the '), n: f.max - f.hp, of: f.max }; if (c.noise) return { t: 'Noises', n: G.noise, of: c.noise }; return null; };
E.ending = function (G) {   // the end in three lines: the story, what decided it, how close it was
  var A = D.ADV[G.adv], st = G.stat, p = E.progress(G), low = G.heroes.slice().sort(function (x, y) { return x.hp - y.hp; })[0], nm = D.HEROES[low.id].nm, s = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  if (G.over && G.over.win) return [A.after, s(beaten(G), 'monster') + ' beaten, ' + s(st.tiles, 'tile') + ' found, ' + s(st.enc, 'encounter') + ' survived.', low.hp <= 0 ? nm + ' lay on the floor when it was over.' : st.surges ? 'Closest call: ' + s(st.surges, 'surge') + ' spent, ' + nm + ' has ' + s(low.hp, 'hit point') + ' left.' : 'Nobody needed a surge.'];
  return [A.lost, (G.over ? G.over.why : '') + (st.last ? ' What did it: ' + st.last + '.' : ''), p ? p.t + ': ' + p.n + ' of ' + p.of + '.' : G.c.tile && G.stack.indexOf(G.c.tile) >= 0 ? 'It was still ' + s(G.stack.indexOf(G.c.tile) + 1, 'tile') + ' away.' : 'You had already found the place.']; };
E.stops = function (done) { var n = D.ROAD.filter(function (k) { return done && done[k]; }).length; return D.ROAD.filter(function (k) { return D.ADV[k].no <= n + 4 || done && done[k]; }); };   // four places open, one more with every win
function beaten(G) { return Object.keys(G.stat.beat).reduce(function (a, k) { return a + G.stat.beat[k]; }, 0); }
var foeOf = E.foe = function (G) { return G.mons.filter(function (m) { return m.k === G.c.foe; })[0]; };
E.lit = function (G, m) { var d = E.tileDist(G, hk(m)); return Object.keys(G.tiles).some(function (k) { return G.tiles[k].marker === 'lit' && far(d, k) <= 1; }); };
E.shut = function (G, m) { return m.calm || D.MON[m.k].calm || (m.sleep ? 'He sleeps in stone. Break the seals first.' : G.c.dark && m.k === G.c.foe && !E.lit(G, m) ? 'He stands in the dark. Only in the light of a lamp can he be struck.' : ''); };   // why this figure cannot be struck now
var isStart = function (G, k) { return /^start/.test(D.TILE[G.tiles[k].id].kind || G.tiles[k].id); };
// where the way out is open now: a list of tile ids ('start' = the stairs), or null
E.mayLeave = function (G) { var c = G.c, r = G.room && D.ROOM[G.room.id], w = !G.over && c.box && E.AT.leave(G); if (G.over) return null; if (w) return w; if (c.win === 'leave') return c.need === 'foe' && !G.stat.beat[c.foe] || c.need === 'room' && !E.roomDone(G) ? null : c.exits;
  if (c.win === 'room') return r && /leave|gold/.test(r.win) && E.roomDone(G) ? r.exit ? [r.exit] : ['start'] : null; if (c.win === 'carry') return G.heroes.some(function (h) { return h.prize; }) ? c.exits : null; return c.win === 'out' && E.loads(G) >= (c.n || 0) ? [c.tile] : null; };
E.outs = function (G) { var w = E.mayLeave(G), L = []; if (w) Object.keys(G.tiles).forEach(function (k) { var t = G.tiles[k]; if (w.indexOf(t.id) >= 0 || w.indexOf('start') >= 0 && isStart(G, k)) (G.c.win === 'haul' ? cells(k).filter(function (c) { return floor(G, c[0], c[1]); }).map(function (c) { return [c[0] - t.tx * 4, c[1] - t.ty * 4]; }) : t.up || []).forEach(function (u) { L.push([t.tx * 4 + u[0], t.ty * 4 + u[1]]); }); }); return L; };   // the very spaces
function leave(G, h) { if (!up(h) || !E.outs(G).some(function (c) { return c[0] === h.x && c[1] === h.y; }) || G.c.win === 'carry' && !h.prize) return; h.off = 'left'; h.x = h.y = -400 - 8 * h.i; ev('left', { h: h.i }); if (G.c.win === 'carry' || G.c.box && E.AT.left(G) || G.heroes.every(function (o) { return o.off === 'left'; })) win(G); }
// tokens lie on a space and are taken from it or from any space next to it, at any time in the hero phase (atEnd: when it ends, with no monster on the tile)
function token(G, id, k, n) { var t = G.tiles[k], m = t.mark, c = cells(k).filter(function (p) { return floor(G, p[0], p[1]) && !G.toks.some(function (o) { return o.x === p[0] && o.y === p[1]; }); }).sort(function (a, b) { return Math.hypot(lx(a[0]) - m[0], lx(a[1]) - m[1]) - Math.hypot(lx(b[0]) - m[0], lx(b[1]) - m[1]); })[0]; G.toks.push({ id: id, n: n, x: c[0], y: c[1] }); ev('token', { id: id, x: c[0], y: c[1] }); }
E.near = function (G, h, t) { return h.x === t.x && h.y === t.y || touch(G, h, t); };
function gain(G, h, t) { G.toks.splice(G.toks.indexOf(t), 1); ev('taken', { h: h.i, id: t.id, n: t.n, x: t.x, y: t.y }); if (D.ITEM[t.id]) give(G, h, t.id); else if (t.id !== 'coins') { h.prize = t.id; if (G.c.box && G.c.win === 'fetch') give(G, h, 'qicon'); var p = t.id === 'prize' && drawItem(G); if (p) { ev('loot', { h: h.i, id: p }); give(G, h, p); } } else if (t.n) { G.purse += t.n; ev('coin', { h: h.i, n: t.n, all: G.purse }); } else { var it = drawItem(G); if (it) { ev('loot', { h: h.i, id: it }); give(G, h, it); } } judge(G); }
function slip(G, id, n) { G.encD.splice(Math.max(0, G.encD.length - Math.floor(rnd(G) * Math.min(n, G.encD.length + 1))), 0, id); }   // a card goes among the next n; 1 = on top
function bring(G, id, n) { if (G.added.indexOf(id) >= 0) return; G.added.push(id); slip(G, id, n); ev('added', { id: id }); }
function shutDoor(G, k) { var t = G.tiles[k], T = D.TILE[t.id], s = T.door ? (SIDE.indexOf(T.door) + t.rot) % 4 : T.bar ? 4 : E.openSides(G, k)[0]; if (!G.doors || !G.doors.length || s === undefined) return; t.shut = s; t.token = G.doors.shift(); mark(G, 'door', k); memo.t = null; }
function behind(t, x, y) { return turn([lx(x), lx(y)], (4 - t.rot) % 4)[1] < 2; }   // the far half of a tile with a door across it (shut = 4)
function doorCells(G, k) { var t = G.tiles[k]; return t.shut === 4 ? cells(k).filter(function (c) { var y = turn([lx(c[0]), lx(c[1])], (4 - t.rot) % 4)[1]; return y === 1 || y === 2; }) : edgeCells(k, t.shut); }
E.doorCells = doorCells;
function judge(G) {   // is it won?
  if (G.over) return; var c = G.c, n = c.n || 0; if (c.box && E.AT.won(G)) return win(G); if (c.win === 'room' && G.room && !/leave|gold/.test(D.ROOM[G.room.id].win) && E.roomDone(G) || c.win === 'fetch' && E.roomDone(G) && G.heroes.some(function (h) { return h.prize; })) return win(G); if (c.win === 'hunt' && beaten(G) >= n || c.win === 'bring' && G.got >= n || c.win === 'gather' && E.loads(G) >= n || c.win === 'work' && G.done >= n || c.win === 'last' && G.round > n) return win(G);
  }
function fetch1(G, h) {   // pick up what lies here, bring what I carry
  var k = hk(h), id = G.tiles[k].marker; if (!up(h) || G.over) return; if (id && D.E[id].load && !G.mons.some(function (m) { return hk(m) === k; })) { h.load = (h.load || 0) + 1; clear(G, k); ev('take', { h: h.i, id: id, n: h.load }); if (G.c.greed) { judge(G); if (!G.over) spawn(G, h, k); } }
  if (G.c.win === 'bring' && h.load && isStart(G, k)) { G.got += h.load; h.load = 0; ev('got', { h: h.i, n: G.got, of: G.c.n }); } judge(G); }
function noise(G, n) { if (!G.c.noise || G.woke) return; G.noise += n; ev('noise', { n: G.noise, of: G.c.noise }); if (G.noise < G.c.noise) return; G.woke = 1; if (foeOf(G)) return; var a = G.heroes[G.cur], e = edgeTile(G, hk(a)) || (a.off ? '0,0' : hk(a)); G.roomWant = 'horde'; E.newFoe(G, G.c.foe, e, G.c.hp); ev('wake', { k: G.c.foe }); }
function tick(G) {   // after every round: what the adventure does by itself
  var c = G.c, f = foeOf(G), ks = Object.keys(G.tiles), h = G.heroes[0]; judge(G); if (G.over) return;
  if (c.brew && f && f.hp < f.max && ks.some(function (k) { return G.tiles[k].marker === 'fire'; })) { f.hp++; ev('mend', { uid: f.uid, hp: f.hp, why: 'fire' }); }
  if ((c.hunter === G.round || c.dark === G.round) && !f) { f = E.newFoe(G, c.foe, '0,0', c.hp); ev('wake', { k: c.foe }); }
  for (var sm = c.twice && G.round >= c.twice ? 2 : 1; c.smoke && sm-- && G.round >= c.smoke[0] && (G.round - c.smoke[0]) % c.smoke[1] === 0;) { var d = E.tileDist(G, '0,0'), k = ks.filter(function (q) { return !G.tiles[q].smoke && G.tiles[q].id !== c.tile && d[q] !== undefined; }).sort(function (a, b) { return d[a] - d[b]; })[0]; if (k) { G.tiles[k].smoke = 1; ev('smoke', { at: k }); mark(G, 'smoke', k); } }
  if (c.rift && G.round % c.every === 0) { var g = ks.filter(function (q) { return G.tiles[q].marker === 'rift'; })[0]; if (g) spawn(G, h, g); } }
function lose(G, why) { G.over = { win: false, why: why }; G.phase = 'over'; G.todo = []; G.pend = null; G.q = []; ev('over', { win: false }); }
function win(G) { G.over = { win: true }; G.phase = 'over'; G.todo = []; G.pend = null; G.q = []; ev('over', { win: true }); }
// ---------- hurting and healing
function heal(G, h, n) { var b = h.hp; h.hp = Math.min(E.maxhp(h), h.hp + n); if (h.hp > b) { ev('heal', { h: h.i, n: h.hp - b, hp: h.hp, up: b <= 0 });
  if (ill(h) && G.heroes.some(function (o) { return o.id === 'cleric' && up(o) && hk(o) === hk(h); })) cure(G, h); } }
var ILL = ['poison', 'daze', 'held', 'web'], ill = E.ill = function (h) { return ILL.filter(function (c) { return h[c]; })[0]; };   // the worst condition a hero has
function cure(G, h) { var c = ill(h); if (c) { h[c] = 0; ev('cond', { h: h.i, c: c, on: 0 }); } }
function cond(G, h, c) { if (!c || !up(h)) return; c.split('+').forEach(function (k) { if (k === 'pit') return vanish(G, h, 'pit'); if (!h[k]) { h[k] = 1; ev('cond', { h: h.i, c: k, on: 1 }); } }); }
function hurt(G, h, n, why) { if (!up(h) || n <= 0) return; h.hp = Math.max(0, h.hp - n); G.stat.last = why; ev('hurt', { h: h.i, n: n, hp: h.hp, why: why, down: h.hp <= 0 }); if (h.hp <= 0 && h.load && G.c.thing && !G.tiles[hk(h)].marker) { h.load--; mark(G, G.c.thing, hk(h)); } }
function endCurse(G, h, id) { h.curses.splice(h.curses.indexOf(id), 1); G.encDis.push(id); ev('curse', { h: h.i, id: id, on: 0 }); }
// ---------- a throw against 10: shaking something off, stopping a trap, opening a cage or a lock. A task, because a Rabbit's Foot may turn it round
function lucky(G, h) { return has(h, 'charm') ? h : G.heroes.filter(function (o) { return up(o) && has(o, 'charm'); })[0]; }
function need10(G, what, h, c, plus, x) { G.todo.push(Object.assign({ k: 'chk', what: what, h: h.i, c: c, plus: plus || 0, need: 10 }, x)); }
// ---------- monsters come and go
// ---------- off the board and back
function vanish(G, h, why) { if (h.off) return; var a = [h.x, h.y]; if (why === 'pit') h.pit = hk(h); h.off = why; h.x = h.y = -400 - 8 * h.i; ev('off', { h: h.i, why: why, at: a }); }
function comeBack(G, h, c) { h.off = ''; h.x = c[0]; h.y = c[1]; ev('on', { h: h.i, x: c[0], y: c[1] }); if (E.curse(h, 'hours')) endCurse(G, h, 'hours'); }
// ---------- a question that is answered on the table: P = {of: who | space | tile | mon | blow | yes, who: who answers, card: the card that asks, opts, may: 1 = no is an answer}. The task comes back with t.v
function askFor(G, t, P) { delete t.v; P.k = 'pick'; if (P.of === 'yes') { P.opts = [1]; P.may = 1; } G.todo.unshift(t); G.pend = P; }
function waits(G, id, f) { return G.heroes.filter(function (h) { return up(h) && E.has2(G, h, id) && !h.used[id] && !(h.mute && h.mute[id]) && (!f || f(h)); })[0]; }   // who holds this waiting card. mute = he does not want to be asked
function holds(h, id) { return up(h) && has(h, id) && !(h.mute && h.mute[id]); }
function spent(G, h, id) { h.used[id] = 1; ev('used', { h: h.i, id: id }); E.price(G, h); }
E.price = function (G, h) { if (G.env === 'qprice' && up(h)) hurt(G, h, 1, 'the price'); }; E.greed = function (G, h) { if (G.env === 'qgreed' && up(h)) hurt(G, h, 1, 'greed'); };
function dropItem(G, h, id) { var n = h.items.findIndex(function (i) { return i.id === id && !i.used; }); if (n < 0) return; h.items.splice(n, 1); G.trDis.push(id); if (id === 'carpet') { var k = E.lying(G, 'carpet'); if (k) clear(G, k); } }
function loseItem(G, h) { var L = h.items.map(function (o) { return o.id; }).filter(function (o, i, a) { return a.indexOf(o) === i; }); if (L.length > 1 && h.ctl === 'me' && !G.tut && !G.first && !(h.mute && h.mute.lose)) G.todo.push({ k: 'which', w: 'lose', h: h.i, opts: L, of: 'list' }); else lost1(G, h); }   // his to say
function gone(G, h, i) { var k; h.items.splice(h.items.indexOf(i), 1); G.trDis.push(i.id); ev('lostitem', { h: h.i, id: i.id }); E.greed(G, h); if (i.id === 'carpet' && (k = E.lying(G, 'carpet'))) clear(G, k); }
function lost1(G, h) { var i = h.items.slice().sort(function (a, b) { return (b.used || 0) - (a.used || 0) || (D.ITEM[a.id].gp || 0) - (D.ITEM[b.id].gp || 0); })[0], k; if (!i) { if (G.c.tokens && G.purse) { k = Math.min(100, G.purse); G.purse -= k; ev('coin', { h: h.i, n: -k, all: G.purse }); } return; } gone(G, h, i); }   // a companion: a used one goes first, then the cheapest
E.lying = function (G, id) { return Object.keys(G.tiles).filter(function (k) { return G.tiles[k].marker === id; })[0]; };
E.around = function (G, k, n) { var d = E.tileDist(G, k); return Object.keys(d).filter(function (q) { return G.tiles[q] && d[q] <= n; }); };   // the tiles within n of tile k
function room(G, m, c) { if (!D.MON[m.k] || !D.MON[m.k].big) return free(G, c[0], c[1]); var q = feet({ k: m.k, x: c[0], y: c[1] }); return lx(c[0]) < 3 && lx(c[1]) < 3 && q.every(function (p) { var o = E.monAt(G, p.x, p.y); return !E.heroAt(G, p.x, p.y) && (!o || o === m); }) && q.filter(function (p) { return floor(G, p.x, p.y); }).length > 1; }
function landing(G, m, k) { return cells(k).filter(function (c) { return room(G, m, c); }).length > 0; }
function rooms(G, m, L) { return L.reduce(function (r, k) { return r.concat(cells(k).filter(function (c) { return room(G, m, c); })); }, []); }   // every space on these tiles where the figure fits
function round1(G, m) { var r = []; feet(m).forEach(function (f) { for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) { var c = [f.x + i, f.y + j]; if (free(G, c[0], c[1]) && step(G, f.x, f.y, c[0], c[1]) && !r.some(function (q) { return q[0] === c[0] && q[1] === c[1]; })) r.push(c); } }); return r; }   // the free spaces next to a figure
function bite(G, m, n, h, by) { var r = D.MON[m.k].rage; m.hp = r && !m.angry && m.hp - n < r ? r : m.hp - n; ev('wound', { uid: m.uid, n: n, hp: Math.max(0, m.hp), h: h && h.i, by: by }); if (m.hp <= 0) kill(G, m, h); else if (D.MON[m.k].rage && m.hp <= D.MON[m.k].rage && !m.angry) { m.angry = 1; ev('angry', { uid: m.uid }); } }
function lie(G, k, c) { G.pins.push({ k: k, x: c[0], y: c[1] }); ev('pin', { k: k, x: c[0], y: c[1] }); }
function stroll(G, h, to, sp) { E.walk(G, h, to, sp); }
function left(G, k) { return 3 - (G.c.figures ? G.stat.beat[k] || 0 : 0) - G.mons.filter(function (m) { return m.k === k; }).length; }   // figures of a kind that can still come
function drawMon(G, h) { if (G.nomon) { G.nomon = 0; ev('hush', {}); return null; } for (var i = 0; i < 60; i++) { if (!G.mon.length) { G.mon = shuffle(G, G.monDis); G.monDis = []; } if (!G.mon.length) return null; var k = G.mon.pop(); if (G.c.figures && D.MON[k].trio && G.stat.trio) { G.monDis.unshift(k); return null; } if (h.cards.some(function (c) { return c.k === k; }) || G.c.figures && left(G, k) <= 0) { G.monDis.unshift(k); continue; } return k; } return null; }
function put(G, k, at, near) { var big = D.MON[k].big, c = spot(G, at, near, big); if (!c) { var d = E.tileDist(G, at); Object.keys(d).sort(function (a, b) { return d[a] - d[b]; }).some(function (t) { return (c = spot(G, t, null, big)); }); } if (!c) return null; var m = { uid: G.uid++, k: k, x: c[0], y: c[1], hp: D.MON[k].hp }; G.mons.push(m); ev('spawn', { uid: m.uid, k: k, x: m.x, y: m.y }); return m; }
function dearer(G, h) { var a = drawMon(G, h), b = G.env === 'qpack' && a ? drawMon(G, h) : null; if (!b) return a; if (D.MON[b].xp > D.MON[a].xp) { G.monDis.unshift(a); return b; } G.monDis.unshift(b); return a; }
function spawn(G, h, at, k, near) { if (!k && G.c.bag) return E.AT.bag(G, h, at); k = k || dearer(G, h); if (!k) return; h.cards.push({ k: k }); ev('card', { h: h.i, k: k }); if (D.MON[k].trio) G.stat.trio = 1; var n = D.MON[k].trio ? left(G, k) : 1, first = null; for (var i = 0; i < n; i++) { var m = put(G, k, at, first ? [first.x, first.y] : near); first = first || m; }
  if (first && waits(G, 'ready') && !G.todo.some(function (t) { return t.k === 'ready'; })) G.todo.push({ k: 'ready' });
  if (first && (G.boons || []).indexOf(boonFam(k)) >= 0) G.todo.push({ k: 'boon', h: h.i, m: k, uid: first.uid });
  if (G.phase === 'acts') G.mons.filter(function (m) { return m.k === k; }).slice(-Math.max(1, n)).forEach(function (m) { G.q.push({ uid: m.uid }); }); }
function edgeTile(G, from) { if (!G.tiles[from]) from = '0,0'; var d = E.tileDist(G, from); return Object.keys(d).filter(function (k) { return E.openSides(G, k).length; }).sort(function (a, b) { return d[a] - d[b]; })[0]; }
function lay(G, k, d, id) {   // lay tile id against side d of tile k, arrow towards k
  var n = nb(k, d), a = xy(n), t = G.tiles[n] = E.make(id, a[0], a[1], (((d + 2) % 4) - 2 + 4) % 4); G.stat.tiles++; G.last = n; ev('tile', { k: n, id: id, from: k, d: d }); return t; }
function fill(G, h, n) { if (G.c.box && E.AT.fill(G, h, n)) return; if (G.tiles[n].id === G.c.tile && G.c.vault) { var u = G.uid; for (var q = 0; q < G.c.vault; q++) spawn(G, h, n); G.room = { id: 'vault', at: [n], n: n }; G.mons.forEach(function (m) { if (m.uid >= u) m.room = 1; }); token(G, 'satchel', n); G.haunt = 1; ev('alarm', {}); return; } if (G.tiles[n].id === G.c.tile && G.c.foe && !G.c.hunter && !foeOf(G)) E.newFoe(G, G.c.foe, n, G.c.hp); if (G.phase === 'explore' && G.heroes.length > 1 && holds(h, 'hood')) G.todo.push({ k: 'hood', h: h.i, at: n }); else spawn(G, h, n); }
E.newFoe = function (G, k, at, hp) { var m = put(G, k, at); if (!m) return null; m.hp = m.max = hp || D.MON[k].hp; ev('villain', { uid: m.uid, k: k }); if (k === 'dragon' && (G.c.pub || G.camp)) bring(G, 'flames', 4); return m; };
function mark(G, id, k) { if (G.tiles[k].marker) return false; G.tiles[k].marker = id; ev('mark', { id: id, at: k, from: k }); return true; }   // a thing on a tile
function clear(G, k) { var id = G.tiles[k].marker; delete G.tiles[k].marker; ev('unmark', { id: id, at: k }); }
function pick(G, k, d, low) {   // the next tile; one that would close the last way on goes under a later one
  var S = G.stack, i = low ? S.length - 1 : 0, others = Object.keys(G.tiles).some(function (q) { return G.tiles[q].shut !== undefined || E.openSides(G, q).some(function (s) { return nb(q, s) !== nb(k, d); }); });
  if (!others && S.length > 1) { var fits = function (id) { var t = E.make(id, 0, 0, (((d + 2) % 4) - 2 + 4) % 4), n = nb(k, d); return D.TILE[id].kind === 'gate' || D.TILE[id].kind === 'exit' && (G.c.win === 'leave' || G.c.win === 'carry') || t.ex.split('').some(function (c) { return !G.tiles[nb(n, SIDE.indexOf(c))]; }); }; if (!fits(S[i])) { var j = S.findIndex(fits); if (j >= 0) i = j; } }
  return S.splice(i, 1)[0]; }
function explore(G, h, k, d, low) {   // a new tile and all that comes with it; true = a black arrow
  var n = nb(k, d), id = pick(G, k, d, low), t = lay(G, k, d, id), T = D.TILE[id], black = t.arrow === 'black', s; G.laid++; if (G.c.box) E.AT.tile(G, h, n, black);
  if (G.c.strew && G.c.strew.indexOf(G.laid) >= 0) mark(G, G.c.thing, n);
  if (T.door || T.bar) shutDoor(G, n); if (T.kind === 'gate' && G.c.sealed && G.doors.length) { shutDoor(G, n); t.sealed = 1; }
  else if (T.kind === 'gate') { chamber(G, h, n, T.set); if (G.c.rift) mark(G, 'rift', n); } else fill(G, h, n); if (G.c.pairs && black) spawn(G, h, n);
  if (T.long && G.stack.length && !G.over && (s = E.openSides(G, n)).length) black = explore(G, h, n, s[0], low) || black; return black; }
function boonFam(k) { var f = D.MON[k].fam; return f === 'beast' ? 'tusk' : f; }   // the tusk boon covers beasts too
function takeCard(G, k) { var a = [G.mon, G.monDis].filter(function (q) { return q.indexOf(k) >= 0; })[0]; if (!a) return false; a.splice(a.indexOf(k), 1); return true; }
function ringRooms(G, n, set) { var L = [n], at = []; while (L.length) { var k = L.shift(); E.openSides(G, k).forEach(function (d) { if (!G.rooms[set].length || G.tiles[nb(k, d)]) return; var id = G.rooms[set].shift(); lay(G, k, d, id); at.push(nb(k, d)); if (D.TILE[id].large) L.push(nb(k, d)); }); } return at; }
function chamber(G, h, n, set) {   // the rooms behind a gate, the chamber card, and who stands there
  var at = ringRooms(G, n, set), from = G.uid, N = G.heroes.length, i, j, c = G.c, R, r, f; if (!at.length) at = [n];
  R = c.steal ? { id: 'crown', add: [], each: 1, foe: 'statue', win: 'none' } : D.ROOM[c.rooms && c.rooms[set] || G.roomWant || G.roomD.shift()]; r = G.room = { id: R.id, at: at, n: n, turn: G.turn }; if (!c.steal) ev('room', { id: R.id, at: at });
  var seat = function () { return at.slice().sort(function (a, b) { return cnt(G, a) - cnt(G, b); })[0]; }, large = at.filter(function (k) { return D.TILE[G.tiles[k].id].large; })[0];
  var draw = function (o) { var k = drawMon(G, o); if (k && (R.fam && R.fam.indexOf(D.MON[k].fam) < 0 || R.rich && D.MON[k].xp < 2)) { G.monDis.unshift(k); ev('redraw', { h: o.i, k: k }); k = drawMon(G, o); } if (k) spawn(G, o, seat(), k); };
  f = R.foe === '?' ? shuffle(G, Object.keys(D.MON).filter(function (k) { return D.MON[k].villain && !D.MON[k].ours && !D.MON[k].obj && !D.MON[k].box; }))[0] : R.foe; if (f && !(f === c.foe && foeOf(G))) { f = E.newFoe(G, f, R.gate ? n : large || at[0], f === c.foe ? c.hp : 0); if (f) r.foe = f.uid; }
  if (R.obj) { f = E.newFoe(G, R.obj, large || at[0]); r.obj = f.uid; } if (R.time) { G.time = R.time; bring(G, 'candle', 1); }
  R.add.forEach(function (k) { for (i = 0; i < N; i++) { var o = G.heroes[(h.i + i) % N]; if (!o.cards.some(function (c) { return c.k === k; })) { if (takeCard(G, k)) spawn(G, o, seat(), k); break; } } });
  for (j = 0; j < R.each; j++) for (i = 0; i < N; i++) draw(G.heroes[(h.i + i) % N]);
  G.mons.forEach(function (m) { if (m.uid >= from) m.room = 1; });
  if (R.folk) shuffle(G, D.VILL.map(function (v, i) { return i; })).slice(0, c.folkAll ? 5 : N).sort().forEach(function (v, i) { var q = D.VILL[v], p = spot(G, at[i % at.length]) || spot(G, n); if (!p) return; G.folk.push({ i: 10 + v, v: 1, id: q.id, hp: q.hp, ac: q.ac, x: p[0], y: p[1] }); ev('joins', { h: 10 + v }); });
  if (R.gold) { at.forEach(function (k) { token(G, 'coins', k, G.tokD.pop()); }); r.goal = Math.min(R.gold, G.toks.reduce(function (a, t) { return a + t.n; }, 0)); G.purse0 = G.purse; bring(G, 'lands', 3); }
  if (c.steal) { var L = shuffle(G, at.slice()); L.forEach(function (k, i) { token(G, i ? 'coins' : 'prize', k, i ? G.tokD.pop() : 0); }); G.toks.forEach(function (t) { t.hid = 1; }); E.newFoe(G, 'dragon', '0,0'); }
  var x = c.exit || R.exit; if (x) G.todo.unshift({ k: 'qexit', h: h.i, x: x, at: at }); }
E.roomDone = function (G) {   // is done here what the chamber card asks for?
  var r = G.room, w = r && (G.adv === 'candles' ? 'all+thing' : (D.ROOM[r.id] || { win: 'all' }).win), on = function (u) { return G.mons.some(function (m) { return m.uid === u; }); }, any = G.mons.some(function (m) { return m.room && !D.MON[m.k].obj; }); if (!r) return false; if (w === 'foe+thing') return !on(r.foe) && !on(r.obj);
  return w === 'foe' || w === 'foe+leave' ? !(r.foe ? on(r.foe) : G.mons.some(function (m) { return m.k === D.ROOM[r.id].foe; })) : w === 'thing' ? !on(r.obj) : w === 'all+thing' ? !any && !on(r.obj) : w === 'gold' ? G.purse >= r.goal : !any; };
// ---------- the villagers of Emberhold: after a hero's move a die says who of them does something
function folkAct(G) { if (!folk(G).length || G.c.win === 'home') return; var h = G.heroes[G.cur], r = d20(G), v = D.VILL.findIndex(function (q) { return r <= q.to; }), f = unit(G, 10 + v); ev('folk', { r: r, h: 10 + v, here: !!f }); if (f) folkMove(G, h, f); }
function folkMove(G, h, f) {
  var d = E.tileDist(G, hk(f)), M = G.mons.filter(function (m) { return !D.MON[m.k].obj && far(d, hk(m)) < 99; }).sort(function (a, b) { return d[hk(a)] - d[hk(b)] || Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y); }), by = M.filter(function (m) { return E.adj(G, f, m); })[0];
  var to = function (k) { if (!k || k === hk(f)) return false; var e = E.tileDist(G, k); for (var s = 0; s < 4; s++) if (E.linked(G, hk(f), s) && far(e, nb(hk(f), s)) < far(e, hk(f))) { var c = E.byStairs(G, nb(hk(f), s)); if (c) { shift(G, f, c); return true; } } return false; }, hero = up(h) ? h : G.heroes.filter(up)[0], home = function () { return hero && to(hk(hero)); };
  var punch = function (m) { var x = d20(G), a = E.armour(m), hit = x + 2 >= a; ev('froll', { h: f.i, uid: m.uid, r: x, atk: 2, ac: a, hit: hit }); if (hit) { m.hp--; ev('wound', { uid: m.uid, n: 1, hp: Math.max(0, m.hp) }); if (m.hp <= 0) kill(G, m); } };
  var near = G.heroes.filter(up).sort(function (a, b) { return far(d, hk(a)) - far(d, hk(b)); })[0], close = near && far(d, hk(near)) <= 1, join = function (t) { if (E.adj(G, f, t)) return true; var c = beside(G, t, f); if (c) shift(G, f, c); return !!c; }, follow = function () { return near && to(hk(near)); };
  if (f.id === 'bram') { if (close) join(near); else if (by) punch(by); else follow(); }
  else if (f.id === 'tilda') { if (close) join(near); else if (E.openSides(G, hk(f)).length && G.stack.length) openFrom(G, h, hk(f), true); else to(edgeTile(G, hk(f))); }
  else if (f.id === 'osk') { if (close) join(near); else to(Object.keys(G.tiles).filter(function (k) { return isStart(G, k) || D.TILE[G.tiles[k].id].kind === 'exit'; }).sort(function (a, b) { return far(d, a) - far(d, b); })[0]); }
  else if (f.id === 'marta') { if (M[0] && far(d, hk(M[0])) <= 1) { join(M[0]); by = G.mons.filter(function (m) { return !D.MON[m.k].obj && E.adj(G, f, m); })[0]; if (by) punch(by); } else follow(); }
  else if (!(M[0] && far(d, hk(M[0])) <= 1)) follow(); }
function folkHit(G, t) { var f = unit(G, t.h), b = t.b, r, hit, n; if (!f) return; r = d20(G); hit = r + b[0] >= f.ac; n = hit ? b[1] : b[2] || 0; ev('mroll', { h: f.i, uid: t.uid, why: t.why, r: r, atk: b[0], ac: f.ac, hit: hit, dmg: b[1], miss: b[2] || 0, c: '' }); if (n <= 0) return;
  f.hp = Math.max(0, f.hp - n); ev('hurt', { h: f.i, n: n, hp: f.hp, why: t.why, down: f.hp <= 0 }); if (f.hp > 0) { if (hit && b[5] && b[5] !== 'drop') moved(G, f, b[5], t.uid); return; }
  G.folk.splice(G.folk.indexOf(f), 1); if (G.c.win === 'home') E.AT.mourn(G, f); if (!G.folk.length) lose(G, 'The last of the villagers has fallen.'); }
E.work = function (G, h) {   // what a hero can do with the thing on his tile: {k, need (on the die), act (costs the blow)}
  var t = G.tiles[hk(h)], id = t && t.marker, e = id && D.E[id]; if (!e) return null; if (e.k === 'trap') return { k: 'trap', id: id, need: 10, act: 1 };
  if (id === 'door') { if (h.id !== 'wizard' && !doorCells(G, hk(h)).some(function (c) { return c[0] === h.x && c[1] === h.y; })) return null; return t.seen ? { k: 'lock', id: id, need: 10, act: 1 } : { k: 'door', id: id, need: 0, act: 0 }; }
  if (e.need !== undefined) return id === 'rift' && !E.roomDone(G) ? null : { k: 'work', id: id, need: e.need, act: 1 }; return null; };
function openFrom(G, h, k, low) { var s = E.openSides(G, k); if (!s.length || !G.stack.length) return false; explore(G, h, k, s[Math.floor(rnd(G) * s.length)], low); return true; }
function kill(G, m, by) { if (G.c.box && E.AT.fell(G, m, by)) return; if (G.c.hunter && m.k === G.c.foe) { m.hp = m.max; m.stun = 2; ev('stun', { uid: m.uid, on: 2, hp: m.hp }); return; }
  if (D.MON[m.k].obj) { G.mons.splice(G.mons.indexOf(m), 1); ev('die', { uid: m.uid, k: m.k, h: by && by.i, x: m.x, y: m.y }); if (m.k === 'redgate') { G.time = 0; G.encD = G.encD.filter(function (c) { return c !== 'candle'; }); G.backs = G.backs.filter(function (c) { return c !== 'candle'; }); G.added = G.added.filter(function (c) { return c !== 'candle'; }); } return judge(G); }
  G.mons.splice(G.mons.indexOf(m), 1); G.stat.beat[m.k] = (G.stat.beat[m.k] || 0) + 1; ev('die', { uid: m.uid, k: m.k, h: by && by.i, x: m.x, y: m.y }); var i;
  if (D.MON[m.k].wail) G.heroes.forEach(function (o) { if (up(o) && hk(o) === hk(m)) hurt(G, o, 1, D.MON[m.k].nm); });
  if (D.MON[m.k].villain) { G.xp.push({ k: m.k, xp: D.MON[m.k].xp }); if (G.c.win === 'beat' && m.k === G.c.foe) return win(G); return judge(G); }
  var n = G.heroes.length, go = function (h) { var j = h.cards.map(function (c) { return c.k; }).indexOf(m.k); if (j < 0) return false; h.cards.splice(j, 1); G.xp.push({ k: m.k, xp: D.MON[m.k].xp }); ev('xp', { k: m.k, n: D.MON[m.k].xp, h: h.i }); return true; };
  if (D.MON[m.k].trio) { if (!G.mons.some(function (o) { return o.k === m.k; })) G.heroes.forEach(function (h) { while (go(h)); }); }
  else for (i = 0; i < n; i++) if (go(G.heroes[((by ? by.i : 0) + i) % n])) break;
  judge(G); if (!by || G.over) return; if (E.curse(by, 'rage')) endCurse(G, by, 'rage');
  if (!G.act.loot) { G.act.loot = 1; if (G.c.tokens && coins(G, by)) return; if (G.c.box && E.moss(G, by)) return; var it = drawItem(G); if (it && G.c.box && E.luck(G, by, it)) return; if (it) { var w = G.heroes.filter(function (o) { return o !== by && up(o); }); ev('loot', { h: by.i, id: it }); if (w.length) G.todo.push({ k: 'loot', h: by.i, id: it }); else give(G, by, it); } } }
function coins(G, h) { var one = function () { return G.tokD.length ? G.tokD.pop() : 100; }, n = one(), b = G.env === 'poor' ? one() : null; if (b !== null) n = n && b ? Math.min(n, b) : n || b; if (!n) return false; G.purse += n; ev('coin', { h: h.i, n: n, all: G.purse }); return true; }   // 0 = the token says: a treasure card
function drawItem(G) { var one = function () { if (!G.tr.length) { G.tr = shuffle(G, G.trDis); G.trDis = []; } return G.tr.pop() || null; }, a = one(); return a; }
function give(G, h, id) { if (G.c.box && E.luck(G, h, id)) return; h.items.push({ id: id }); ev('give', { h: h.i, id: id }); }
// ---------- the turn
function startTurn(G) { var h = G.heroes[G.cur]; G.turn++; G.phase = 'hero'; G.act = { mv: 0, atk: 0, walk: 0, free: 0, loot: 0, adj: [] }; h.hide = 0; G.heroes.forEach(function (o) { if (o.braceBy === h.i) { o.brace = 0; delete o.braceBy; } }); ev('turn', { h: h.i }); if (h.off === 'left') return acts(G); G.todo.push({ k: 'back', h: h.i }, { k: 'dawn', h: h.i }); }
E.canMove = function (G) { var h = G.heroes[G.cur], a = G.act; return a.free > 0 || (h.daze ? a.mv + a.atk < 1 : a.atk ? a.mv < 1 : a.mv < 2); };
E.canAtk = function (G) { var h = G.heroes[G.cur], a = G.act; return !a.atk && a.mv < (h.daze ? 1 : 2); };
function spend(G) { if (G.act.free > 0) G.act.free--; else G.act.mv++; }   // a walk, or what is done instead of one
function endHero(G) { var h = G.heroes[G.cur]; fetch1(G, h); if (G.c.late && up(h)) (G.toks || []).filter(function (t) { return E.near(G, h, t); }).forEach(function (t) { gain(G, h, t); }); if (G.over) return; if (G.c.steal && up(h) && !G.mons.some(function (m) { return hk(m) === hk(h); })) G.toks.filter(function (t) { return hk(t) === hk(h); }).forEach(function (t) { gain(G, h, t); }); leave(G, h); if (G.over || h.off) return; if (up(h) && G.tiles[hk(h)].smoke) hurt(G, h, 1, 'the smoke');
  if (up(h) && G.env === 'snipers' && !G.heroes.some(function (o) { return o !== h && hk(o) === hk(h); })) hurt(G, h, 1, 'eyes in the dark');
  if (up(h) && G.env === 'qsuspicion' && G.heroes.some(function (o) { return o !== h && up(o) && hk(o) === hk(h); })) hurt(G, h, 1, 'bad company');
  if (up(h) && G.env === 'glowwall' && [0, 1, 2, 3].some(function (d) { return !gate(G, h.x, h.y, h.x + DX[d], h.y + DY[d]) && E.sidesAt(G, h.x, h.y).indexOf(d) < 0; })) hurt(G, h, 1, 'glowing walls');
  if (G.bless && G.bless.by === h.i && !G.bless.fresh--) E.unbless(G); ['daze', 'web', 'held'].forEach(function (c) { if (h[c]) { h[c] = 0; ev('cond', { h: h.i, c: c, on: 0 }); } });
  if (h.poison) need10(G, 'save', h, 'poison', (h.id === 'fighter' ? 5 : 0) + (has(h, 'helm') ? 2 : 0));
  if (E.curse(h, 'strap') && !G.act.walk) endCurse(G, h, 'strap'); ['dread', 'shakes', 'lead', 'loud'].forEach(function (c) { if (E.curse(h, c)) need10(G, 'save', h, c); });
  if (up(h) && G.tiles[hk(h)].marker === 'floor') need10(G, 'save', h, 'floor'); G.todo.push({ k: 'burn', h: h.i }, { k: 'find', h: h.i }); if (G.c.box) E.AT.rest(G, h); }
function afterExplore(G, black, flip) { var h = G.heroes[G.cur];
  if (G.env === 'ring' && !h.cards.some(function (c) { return D.MON[c.k]; })) { var e = edgeTile(G, hk(h)); if (e) spawn(G, h, e); }
  if (E.curse(h, 'marked')) { var d = E.tileDist(G, hk(h)), m = G.mons.filter(function (o) { return hk(o) !== hk(h) && far(d, hk(o)) < 99 && !D.MON[o.k].big; }).sort(function (a, b) { return d[hk(a)] - d[hk(b)]; })[0], c = m && beside(G, h, m); if (c) { shift(G, m, c, 'jump'); } need10(G, 'save', h, 'marked'); }
  G.todo.push({ k: 'dark', black: black, flip: flip }); }
function flip(G) { G.enc--; if (G.hush) { G.hush = 0; ev('hush', {}); if (!G.enc) { G.card = null; acts(G); } return; } if (!G.encD.length) { G.encD = shuffle(G, G.encDis); G.encDis = []; } var id = G.encD.pop(), c = D.E[id], T = G.tiles[hk(G.heroes[G.cur])]; if ((c.k === 'hazard' || c.k === 'trap') && T && T.marker || G.c.nostart && /^q(behind|panic)$/.test(id)) { G.encDis.push(id); G.enc++; ev('skip', { id: id }); return flip(G); }
  G.card = id; G.own = G.cur; G.stat.enc++; ev('enc', { id: id, h: G.cur }); noise(G, 1); if (!G.over) G.todo.push({ k: 'card' }); }
E.setEnv = function (G, id) { if (G.env) G.encDis.push(G.env); G.env = id; G.heroes.forEach(function (o) { o.mire = id === 'qmire' ? 1 : 0; }); ev('env', { id: id }); };
E.FX = {}; E.USE = {}; E.THEN = {}; E.PLAN = {}; E.GO = {}; E.AT = { start: nothing, tile: nothing, dawn: nothing, fill: nothing, late: nothing, leave: nothing, progress: nothing, rest: nothing, wake: nothing, fell: nothing, aims: nothing, left: nothing, won: nothing, veil: nothing, worth: nothing }; function nothing() { }   // the cards of the other boxes: duskrules.js
function acts(G) { var h = G.heroes[G.cur]; G.phase = 'acts'; G.q = []; G.mons.forEach(function (m) { if (D.MON[m.k].villain && !D.MON[m.k].obj && !m.own) G.q.push({ uid: m.uid }); });
  h.cards.forEach(function (c) { if (c.k === 'trap') G.q.push({ trap: c.id, at: c.at }); else G.mons.forEach(function (m) { if (m.k === c.k) G.q.push({ uid: m.uid }); }); }); if (G.twice) { G.q = G.q.concat(G.q.filter(function (q) { return q.uid && !D.MON[(G.mons.filter(function (m) { return m.uid === q.uid; })[0] || {}).k].villain; })); delete G.twice; } ev('acts', { n: G.q.length }); if (!G.q.length) G.todo.push({ k: 'end' }); }
function pass(G, h) { var j = h.cards.findIndex(function (c) { return D.MON[c.k]; }), o = G.heroes[(h.i + G.heroes.length - 1) % G.heroes.length]; if (j < 0 || o === h) return null; return { c: h.cards.splice(j, 1)[0], o: o, h: h }; }
function land(G, p) { if (p) { if (p.o.cards.some(function (c) { return c.k === p.c.k; }) && !D.MON[p.c.k].trio) { p.h.cards.push(p.c); return; } p.o.cards.push(p.c); ev('pass', { h: p.h.i, to: p.o.i, k: p.c.k }); } }
function endTurn(G) { var h = G.heroes[G.cur]; if (G.c.gauntlet && E.AT.gone(G)) return; if (G.env === 'alarm') land(G, pass(G, h)); if (E.curse(h, 'jinx')) need10(G, 'save', h, 'jinx'); G.todo.push({ k: 'next' }); }
function nextTurn(G) { G.cur = (G.cur + 1) % G.heroes.length; if (G.cur === 0) { G.round++; tick(G); } if (!G.over) startTurn(G); }
// ---------- blows
function atHero(G, h, b, why, src, x) { G.todo.push(Object.assign({ k: 'mhit', h: h.i, b: b, why: why, uid: src }, x)); }   // x: enc = an attack card, trap = its id, sure = as if with a 20
function moved(G, h, how, uid) {   // what a blow does to where a hero stands: push away, pull close, blow along the arrow; drop = a treasure is lost
  var m = G.mons.filter(function (o) { return o.uid === uid; })[0], c = null, d, i; if (!up(h)) return; if (E.GO[how]) return E.GO[how](G, h);
  if (how === 'drop') { loseItem(G, h); return; } if (how === 'lose') { if (h.items.length) h.items = [h.items.splice(Math.floor(rnd(G) * h.items.length), 1)[0]].map(function (i) { i.used = 1; return i; }).concat(h.items); loseItem(G, h); return; }
  if (how === 'blow') { var t = G.tiles[hk(h)], s = (2 + t.rot) % 4; if (t.arrow && E.linked(G, hk(h), s)) c = spot(G, nb(hk(h), s)); if (c) shift(G, h, c, 'jump'); return; }
  if (!m) return; if (how === 'pull') { if (!E.adj(G, m, h)) { c = nextTo(G, m, h); if (c) shift(G, h, c, 'jump'); } return; }
  for (i = how === 'push2' ? 2 : 1; i--;) { d = E.tileDist(G, hk(m)); c = null; for (var q = 0; q < 4 && !c; q++) if (E.linked(G, hk(h), q) && far(d, nb(hk(h), q)) > far(d, hk(h))) c = spot(G, nb(hk(h), q)); if (!c) return; shift(G, h, c, 'jump'); } }
function nextTo(G, m, h) { var r = []; feet(m).forEach(function (f) { for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) if (free(G, f.x + i, f.y + j) && step(G, f.x + i, f.y + j, f.x, f.y)) r.push([f.x + i, f.y + j]); }); return r.sort(function (a, b) { return Math.hypot(a[0] - h.x, a[1] - h.y) - Math.hypot(b[0] - h.x, b[1] - h.y); })[0]; }
function mhit(G, t) { if (t.h > 9) return folkHit(G, t); var h = G.heroes[t.h]; if (!up(h)) return; var ac = E.ac(G, h), b = t.b, by = t.uid && G.mons.filter(function (o) { return o.uid === t.uid; })[0]; if (by && t.r === undefined && G.env === 'qbells' && D.MON[by.k].fam === 'dead') b = t.b = [b[0] + 2].concat(b.slice(1));
  if (t.r === undefined) { t.r = t.sure ? 20 : d20(G); if (by && G.env === 'qdusk' && hk(by) !== hk(h) && !t.sure) t.r = Math.min(t.r, d20(G)); t.hit = !!t.sure || t.r + b[0] >= ac; ev('mroll', { h: h.i, uid: t.uid, why: t.why, r: t.r, atk: b[0], ac: ac, hit: t.hit, dmg: b[1], miss: b[2] || 0, c: b[3] || '' }); if (!t.hit && h.img) { h.img--; ev('img', { h: h.i, n: h.img }); } }
  var dmg = t.hit ? b[1] + (G.env === 'qblood' && t.r >= 17 ? 1 : 0) : (b[2] || 0), o = []; if (!t.asked) { if (t.hit && t.uid && h.id === 'rogue' && !h.used.roll && E.has2(G, h, 'roll')) o.push('roll'); if (t.hit && t.uid && has(h, 'cloak')) o.push('cloak'); if (t.hit && (t.enc || t.trap) && h.id === 'rogue' && !h.used.nose && E.has2(G, h, 'nose')) o.push('nose'); if (dmg > 0 && has(h, 'bracers')) o.push('bracers'); if (t.hit && !t.sure && (dmg > 0 || b[3]) && lucky(G, h)) o.push('charm'); }
  if (o.length) { t.asked = 1; G.todo.unshift(t); G.pend = { k: 'struck', who: h.i, opts: o, dmg: dmg }; return; }
  if (t.use === 'roll') { h.used.roll = 1; ev('used', { h: h.i, id: 'roll' }); var c = away(G, hk(h), hk(h)); if (c) shift(G, h, c, 'jump'); return; }
  if (t.use === 'charm') { var L = lucky(G, h); dropItem(G, L, 'charm'); ev('used', { h: L.i, id: 'charm' }); delete t.r; delete t.use; delete t.asked; return mhit(G, t); }
  if (t.use === 'nose') { spent(G, h, 'nose'); if (t.trap && G.tiles[hk(h)].marker === t.trap) disarm(G, h, t.trap); return; }
  if (t.use === 'cloak') { dropItem(G, h, 'cloak'); ev('used', { h: h.i, id: 'cloak' }); return; }
  if (t.use === 'bracers') { has(h, 'bracers').used = 1; dmg--; ev('used', { h: h.i, id: 'bracers' }); }
  hurt(G, h, dmg, t.why); cond(G, h, t.hit ? b[3] : b[4]); if (t.hit && b[5]) moved(G, h, b[5], t.uid); }
function away(G, k, not) { var n = [0, 1, 2, 3].filter(function (d) { return E.linked(G, k, d); }).map(function (d) { return nb(k, d); }).filter(function (n) { return n !== not; }); n.sort(function (a, b) { return cnt(G, a) - cnt(G, b); }); for (var i = 0; i < n.length; i++) { var c = spot(G, n[i]); if (c) return c; } return null; }
function cnt0(G, k) { return G.mons.filter(function (m) { return hk(m) === k; }).length; }
function cnt(G, k) { return G.mons.filter(function (m) { return hk(m) === k; }).length * 2 + G.heroes.filter(function (h) { return hk(h) === k; }).length; }
function shift(G, f, c, how) { var a = [f.x, f.y], was = hk(f); f.x = c[0]; f.y = c[1]; ev('go', { uid: f.uid, h: f.uid ? undefined : f.i, from: a, to: c, how: how || 'walk' });
  if (f.uid && hk(f) !== was && G.tiles[hk(f)] && G.tiles[hk(f)].marker === 'qsign') { clear(G, hk(f)); bite(G, f, 1, null, 'sign'); if (f.hp <= 0) return; }
  if (f.uid) feet(f).forEach(function (q) { var n = G.pins.findIndex(function (o) { return o.x === q.x && o.y === q.y; }); if (n < 0 || f.hp <= 0) return; var o = G.pins.splice(n, 1)[0]; ev('unpin', { x: o.x, y: o.y }); bite(G, f, 1, null, o.k); }); }   // a tack or a thorn under a monster that stops there
function beside(G, h, m) { return [-1, 0, 1].reduce(function (r, i) { return r.concat([-1, 0, 1].map(function (j) { return [h.x + i, h.y + j]; })); }, []).filter(function (c) { return free(G, c[0], c[1]) && step(G, c[0], c[1], h.x, h.y); }).sort(function (a, b) { return Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y); })[0]; }
function hatk(G, t) {   // a hero's blow: roll, perhaps again, perhaps fury, then the wound
  var h = G.heroes[t.h], p = E.pow(t.p), m = G.mons.filter(function (o) { return o.uid === t.uid; })[0]; if (!m) return; var M = D.MON[m.k];
  if (t.r === undefined) { t.atk = E.bonus(G, h, p, m) + (t.plus || 0); t.r = d20(G); if (G.env === 'qdusk' && hk(m) !== hk(h)) { var r3 = d20(G); t.r2 = t.r = Math.min(t.r, r3); } if (p.best) { var r2 = d20(G); t.r2 = Math.min(t.r, r2); t.r = Math.max(t.r, r2); } t.hit = t.r + t.atk >= E.armour(m); t.n = (t.n || 0) + 1; ev('roll', { low: t.r2, h: h.i, uid: m.uid, p: t.p, r: t.r, atk: t.atk, ac: E.armour(m), hit: t.hit, again: t.n > 1 }); if (t.r === 20) t.nat = 1;
    if (t.r === 20) G.heroes.forEach(function (o) { if (o.id === 'rogue' && o.used.fury && hk(o) === hk(h)) { o.used.fury = 0; ev('ready', { h: o.i, id: 'fury' }); } }); }
  if (!t.hit) { t.no = t.no || []; var o = [], cl = lucky(G, h); if (cl && t.no.indexOf('charm') < 0) o.push({ h: cl.i, id: 'charm' }); G.heroes.forEach(function (f) { if (f.id === 'fighter' && up(f) && !f.used.again && E.has2(G, f, 'again') && t.no.indexOf('again') < 0) o.push({ h: f.i, id: 'again' }); });
    if (o.length) { G.todo.unshift(t); G.pend = { k: 'miss', who: o[0].h, opt: o[0], r: t.r, by: E.armour(m) - t.atk - t.r, h: h.i }; return; } }
  var dmg = t.hit ? p.dmg : (p.miss || 0), near = !p.flat && E.adj(G, h, m);
  if (t.hit) { if (t.via === 'again') { G.heroes.forEach(function (f) { if (f.id === 'fighter') { f.used.again = 1; ev('used', { h: f.i, id: 'again' }); } }); }
    if (p.even && t.r % 2 === 0) dmg++; if (p.held && h.i === G.cur && G.act.adj.indexOf(m.uid) >= 0) dmg++; if (near && has(h, 'gloves')) dmg++; if (h.lvl > 1 && t.r === 20) dmg++; if (G.env === 'qblood' && t.r >= 17) dmg++; h.items.some(function (i) { var c = D.ITEM[i.id].crit; if (c && near && t.r >= c) { dmg++; return true; } });
    if (t.fury === undefined && h.id === 'rogue' && !h.used.fury && m.hp > dmg) { t.fury = 0; G.todo.unshift(t); G.pend = { k: 'fury', who: h.i, left: m.hp - dmg }; return; }
    if (t.fury) { dmg++; h.used.fury = 1; ev('used', { h: h.i, id: 'fury' }); } }
  if (t.hit && G.bless && G.bless.id === 'qblood') heal(G, h, 1); if (p.heal && t.hit) heal(G, h, p.heal); if (p.keep && !t.hit) { h.used[t.p] = 0; ev('ready', { h: h.i, id: t.p }); }
  if (p.tileHeal && t.hit) G.todo.unshift({ k: 'warm', h: h.i, n: p.tileHeal });
  if (p.cureHit && t.hit) { var sick = G.heroes.filter(function (o) { return hk(o) === hk(h) && ill(o); })[0]; if (sick) cure(G, sick); }
  if (dmg > 0) bite(G, m, dmg, h); if (G.over) return; if (p.shove && t.hit && m.hp > 0) G.todo.unshift({ k: 'shove', h: h.i, uid: m.uid });
  if (t.hit && m.hp > 0 && !M.villain) { if (p.stun) { m.stun = 1; ev('stun', { uid: m.uid, on: 1 }); } if (p.push) { var pc = away(G, hk(m), hk(h)); if (pc) shift(G, m, pc, 'jump'); } }
  if (!G.over && t.nat && h.lvl === 1 && E.xp(G) >= 5) G.todo.push({ k: 'lvl', h: h.i }); }
E.deck = function (h) { return h.deck || D.HEROES[h.id].cards; };
E.kind = function (c) { return D.POW[c].mine ? 'own' : D.POW[c].use; };   // own = the personal card, always in the hand
E.pool = function (id, extra) { return D.HEROES[id].all.concat(extra ? D.HEROES[id].extra : []); };
E.help = function (k, l) { var a = D.ADV[k]; return (a.pub || a.box) && D.LEVELS[l].help || 0; };   // a level that adds more than surges (none does)
E.deckOk = function (id, deck, extra) { var H = D.HEROES[id], all = E.pool(id, extra), n = function (L, u) { return L.filter(function (c) { return E.kind(c) === u; }).length; }; return !!deck && deck.length === H.cards.length && deck.every(function (c, i) { return all.indexOf(c) >= 0 && deck.indexOf(c) === i; }) && ['own', 'will', 'day', 'help'].every(function (u) { return n(deck, u) === n(H.cards, u); }); };
E.randomDeck = function (id, rnd, extra) { var H = D.HEROES[id], r = []; ['will', 'day', 'help', 'own'].forEach(function (u) { var L = E.pool(id, extra).filter(function (c) { return E.kind(c) === u; }), n = H.cards.filter(function (c) { return E.kind(c) === u; }).length; while (n--) r.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); }); return r; };
E.dailies = function (h) { return E.pool(h.id, h.extra).filter(function (c) { return E.kind(c) === 'day' && E.deck(h).indexOf(c) < 0; }); };   // what level 2 may bring
E.has2 = function (G, h, id) { return E.deck(h).indexOf(id) >= 0; };
function hurtOn(G, h) { return G.heroes.filter(function (o) { return hk(o) === hk(h) && o.hp < E.maxhp(o); }).sort(function (a, b) { return a.hp - b.hp; })[0]; }
function level(G, h, quiet) { h.lvl = 2; h.hp += 2; ev('level', { h: h.i }); var L = E.dailies(h); if (!L.length) return; if (quiet) { h.deck = h.deck.concat([L[0]]); return; } if (G.askDaily && h.ctl === 'me') G.todo.unshift({ k: 'daily', h: h.i }); else learn(G, h, L[0]); }
function learn(G, h, id) { h.deck = E.deck(h).concat([id]); ev('learn', { h: h.i, id: id }); }
function after(G, t) { var h = G.heroes[t.h], p = E.pow(t.p), L = []; if (p.song) G.heroes.forEach(function (o) { if (hk(o) === hk(h)) heal(G, o, p.song); });
  if (p.ward) L.push({ k: 'ward' }); if (p.lead) L.push({ k: 'lead', n: p.lead }); if (p.hand) L.push({ k: 'hand' }); if (p.set || p.fling) L.push({ k: 'put', uid: t.uid, p: t.p }); if (p.leap) L.push({ k: 'spring', p: t.p }); if (p.step) L.push({ k: 'spring', p: t.p }); if (p.after) G.act.free++;
  L.forEach(function (q) { q.h = h.i; }); G.todo = L.concat(G.todo); }
// ---------- one monster (or trap) acts
E.orders = function (m) { var M = D.MON[m.k]; return M.o2 && m.hp <= M.rage ? M.o2 : M.o; };   // the lines that count now
// two heroes equally near (counted in tiles): the players say whom it takes. The table says it for them: the one whom the blow of this figure hurts least
function bears(G, m, h) { if (h.i === G.pick1) return -1; var o = E.orders(m).filter(function (q) { return q.b; })[0], b = o ? E.blow(G, m, o) : [8, 1], n = Math.max(1, b[1]); return h.v ? 0 : E.chance(b[0], E.ac(G, h)) * (n + (b[3] && !h[b[3]] ? .5 : 0)) * (h.hp <= n ? 5 : 1 + 2 / h.hp); }
E.order = function (G, m) {   // which line of its card fits now: {i, o, tg:[heroes]}
  if (m.sleep || D.MON[m.k].obj) return null; var M = D.MON[m.k], L = G.heroes.concat(folk(G)).filter(up), d = E.tileDist(G, hk(m)), N; if (!L.length) return null; if (E.PLAN[m.k]) return E.PLAN[m.k](G, m, L, d); L.sort(function (a, b) { return far(d, hk(a)) - far(d, hk(b)) || (b.v || 0) - (a.v || 0) || bears(G, m, a) - bears(G, m, b) || a.i - b.i; }); if (!L.length) return null; N = L.filter(function (h) { return !h.hide; });   // who hides is never the nearest, but blows at all still find him
  var O = E.orders(m); for (var i = 0; i < O.length; i++) { var o = O[i], tg = o.at === 'edge' ? [] : (o.do === 'all' ? L : N).filter(function (h) { return o.at === 'adj' ? E.adj(G, m, h) : far(d, hk(h)) <= (o.at === 'tile' ? 0 : o.at); });
    if (o.at === 'edge') { if (G.stack.length && E.openSides(G, hk(m)).length && !L.some(function (h) { return hk(h) === hk(m); })) return { i: i, o: o, tg: [] }; continue; }
    if (o.at === 'adj') tg.sort(function (a, b) { return (b.v || 0) - (a.v || 0) || bears(G, m, a) - bears(G, m, b) || a.i - b.i; });   // next to several: any of them, so again the one who can bear it best
    if (o.many && tg.length < 2) continue; if (o.do === 'near' || o.do === 'mob') tg = tg.length ? L.filter(function (h) { return hk(h) === hk(tg[0]); }) : tg; if (o.do === 'crowd') { tg = tg.map(function (h) { return tg.filter(function (g) { return hk(g) === hk(h); }); }).filter(function (q) { return q.length > 1; })[0] || []; }
    if (o.most) tg.sort(function (a, b) { return b.hp - a.hp; }); if (o.far) tg.reverse(); if (tg.length) return { i: i, o: o, tg: /^(all|crowd|near|mob)$/.test(o.do) ? tg : tg.slice(0, 1) }; }
  if (!N.length) return null; L = N; var to = M.most ? L.filter(function (h) { return far(d, hk(h)) < 99; }).sort(function (a, b) { return b.hp - a.hp; })[0] || L[0] : L[0]; return { i: O.length, o: null, tg: [to] }; };
// who may be meant when several are equally near: the heroes between whom the player chooses, the table's own idea first; one or none = nothing to choose
function closer(G, m, h) { return towards(G, m, hk(h)); }
function towards(G, m, at) { var d = E.tileDist(G, at), k = hk(m), best = null; for (var s = 0; s < 4; s++) if (E.linked(G, k, s) && far(d, nb(k, s)) < far(d, k)) { var c = spot(G, nb(k, s), null, D.MON[m.k].big); if (c && !best) best = c; } return best; }
function activate(G, m) { if (m.stun) { if (--m.stun <= 0) delete m.stun; ev('stun', { uid: m.uid, on: m.stun || 0 }); return; } var A = E.order(G, m), M = D.MON[m.k]; if (!A) return; ev('act', { uid: m.uid, k: m.k, i: A.i, tg: A.tg.map(function (h) { return h.i; }) }); var h = A.tg[0], c; if (A.go) return E.GO[A.go](G, m, A);
  if (!A.o) { if (G.c.gauntlet) return E.GO.drift(G, m); if (M.still) return; for (var w = 0; w < (E.orders(m) === M.o2 && M.walk2 || M.walk || 1); w++) { c = far(E.tileDist(G, hk(h)), hk(m)) > 0 && closer(G, m, h); if (c) shift(G, m, c); else if (!w) ev('stuck', { uid: m.uid }); if (!c || G.mons.indexOf(m) < 0) return; } return; }
  if (A.o.do === 'open') { openFrom(G, G.heroes[G.cur], hk(m), true); return; }
  if (A.o.do === 'step' && !E.adj(G, m, h)) { c = beside(G, h, m); if (!c) { c = spot(G, hk(h)); if (c && hk(m) !== hk(h)) shift(G, m, c); ev('stuck', { uid: m.uid }); return; } shift(G, m, c); if (G.mons.indexOf(m) < 0) return; }
  if (A.o.do === 'mob' && hk(m) !== hk(h)) { c = spot(G, hk(h)); if (c) shift(G, m, c); if (G.mons.indexOf(m) < 0) return; }
  var b = E.blow(G, m, A.o), tg = A.o.sweep ? G.heroes.concat(folk(G)).filter(function (g) { return up(g) && E.adj(G, m, g); }) : A.tg; if (A.o.do === 'ray') { var r = d20(G), n = D.RAYS.findIndex(function (q) { return r <= q.to; }); b = D.RAYS[n].b; ev('ray', { uid: m.uid, h: h.i, r: r, i: n }); }
  var me1 = tg.length > 1 && waits(G, 'onme', function (f) { return tg.indexOf(f) >= 0; }); if (me1) G.todo.push({ k: 'onme', h: me1.i, tg: tg.map(function (g) { return g.i; }), b: b, why: M.nm, uid: m.uid }); else tg.forEach(function (g) { atHero(G, g, b, M.nm, m.uid); });
  if (A.o.heal && m.hp < (m.max || M.hp)) { m.hp++; ev('mend', { uid: m.uid, hp: m.hp }); }
  if (A.o.slip) G.todo.push({ k: 'slip', uid: m.uid }); if (A.o.then) G.todo.push({ k: 'close', uid: m.uid, h: h.i }); }
function trapAct(G, q) { var T = D.E[q.trap], k = q.at, h = G.heroes[G.cur], c = h.cards.filter(function (x) { return x.k === 'trap' && x.id === q.trap; })[0]; if (!c) return; ev('trap', { id: q.trap, at: k });
  if (T.roll) { var L = G.heroes.filter(up), d = E.tileDist(G, k); L.sort(function (a, b) { return far(d, hk(a)) - far(d, hk(b)); }); if (L[0] && far(d, hk(L[0])) > 0) { var e = E.tileDist(G, hk(L[0])); for (var s = 0; s < 4; s++) if (E.linked(G, k, s) && far(e, nb(k, s)) < far(e, k) && !G.tiles[nb(k, s)].marker) { delete G.tiles[k].marker; k = c.at = nb(k, s); G.tiles[k].marker = q.trap; ev('mark', { id: q.trap, at: k, from: q.at }); break; } } }
  if (T.box && E.trap(G, T, q, k, h)) return;
  if (T.creep) { var on = Object.keys(G.tiles).filter(function (n) { return G.tiles[n].marker === q.trap; }), many = Object.keys(G.tiles).filter(function (n) { var e = G.tiles[n].marker && D.E[G.tiles[n].marker]; return e && (e.k === 'trap' || e.k === 'hazard'); }).length;
    var next = many >= 9 ? [] : on.reduce(function (r, n) { return r.concat([0, 1, 2, 3].filter(function (s) { return E.linked(G, n, s) && !G.tiles[nb(n, s)].marker; }).map(function (s) { return nb(n, s); })); }, []).sort(function (a, b) { return cnt(G, a) - cnt(G, b); });   // 9 markers in the box. Which tile is ours to say: one without heroes
    if (next.length) mark(G, q.trap, next[0]); G.heroes.forEach(function (o) { if (up(o) && G.tiles[hk(o)].marker === q.trap) hurt(G, o, 1, 'the creeping lava'); }); return; }
  G.heroes.forEach(function (o) { if (up(o) && hk(o) === k) { if (T.b) atHero(G, o, T.b, T.nm, undefined, T.k === 'trap' ? { trap: q.trap } : {}); else hurt(G, o, 2, T.nm); } }); if (T.once) unmark(G, q.trap); }
function unmark(G, id) { Object.keys(G.tiles).forEach(function (k) { if (G.tiles[k].marker === id) { delete G.tiles[k].marker; ev('unmark', { id: id, at: k }); } }); G.heroes.forEach(function (h) { h.cards = h.cards.filter(function (c) { return c.id !== id; }); }); G.encDis.push(id); }
// ---------- encounters
function face(G) { var c = D.E[G.card], h = G.heroes[G.own], d = E.tileDist(G, hk(h)), k = hk(h), stay = false; ev('face', { id: c.id });
  if (c.k === 'attack') { G.heroes.forEach(function (o) { if (up(o) && (c.who === 'all' || o === h && c.who === 'me' || c.who === 'tile' && hk(o) === k || c.who === 'near' && far(d, hk(o)) <= 1)) atHero(G, o, c.mine && o === h ? [c.b[0], c.b[1], c.b[2], '', '', c.mine] : c.b, c.nm, undefined, { enc: 1 }); }); if (c.times) for (var n3 = c.times; --n3 && up(h);) atHero(G, h, c.b, c.nm, undefined, { enc: 1 }); if (c.then) G.todo.push({ k: 'then', w: c.then, at: k, h: h.i }); }
  else if (c.k === 'curse') { h.curses.push(c.id); ev('curse', { h: h.i, id: c.id, on: 1 }); stay = true; if (c.id === 'hours' && !h.off) { var was = [h.x, h.y]; vanish(G, h, 'time'); spawn(G, h, k, null, was); } }
  else if (c.k === 'env') { E.setEnv(G, c.id); stay = true; }
  else if (c.k === 'hazard' || c.k === 'trap') { if (h.off) ; else if (G.tiles[k].marker) { G.enc++; ev('skip', { id: c.id }); } else { G.tiles[k].marker = c.id; ev('mark', { id: c.id, at: k }); stay = true; if (!c.lies) h.cards.push({ k: 'trap', id: c.id, at: k }); else if (c.b) G.heroes.forEach(function (o) { if (up(o) && hk(o) === k) atHero(G, o, c.b, c.nm); }); } }   // off the board: what speaks of his tile does nothing
  else { fx(G, c, h, d, k); if (G.over) return; }
  if (c.back) G.backs.push(c.id); else if (!stay) G.encDis.push(c.id); if (c.more) G.enc++; G.todo.push({ k: 'encEnd' }); }
function fx(G, c, h, d, k) { var a, m, e, i; if (E.FX[c.fx] && c.box) return E.FX[c.fx](G, h, d, k);
  switch (c.fx) {
    case 'ghost': a = []; G.heroes.forEach(function (o) { Object.keys(o.used).forEach(function (p) { if (o.used[p] && (D.POW[p].use === 'day' || D.POW[p].day)) a.push(o.i + ':' + p); }); }); which(G, h, 'ghost', a, 'list'); break;
    case 'fester': G.heroes.forEach(function (o) { if (o.poison) hurt(G, o, 1, 'poison'); }); break;
    case 'leap': if (G.mons.some(function (o) { return hk(o) === k; })) hurt(G, h, 2, 'a leaping monster'); else if ((e = edgeTile(G, k))) spawn(G, h, e); break;
    case 'heat': G.heroes.forEach(function (o) { hurt(G, o, 1, 'the heat'); }); break;
    case 'stray': a = Object.keys(G.tiles).filter(function (q) { return E.openSides(G, q).length; }).sort(function (p, q) { return (far(d, q) < 99 ? far(d, q) : -1) < (far(d, p) < 99 ? far(d, p) : -1) ? -1 : 1; }); if (a.length) G.todo.push({ k: 'wander', h: h.i, opts: a }); break;   // any tile with an open edge: he says; a companion takes the farthest
    case 'swap': G.heroes.map(function (o) { return pass(G, o); }).forEach(function (p) { land(G, p); }); break;
    case 'hurry': which(G, h, 'hurry', far1(G, d, function (o) { return !G.heroes.some(function (q) { return hk(q) === hk(o); }); })); break;
    case 'mend': which(G, h, 'mend', G.mons.filter(function (o) { return o.hp < (o.max || D.MON[o.k].hp); }).map(function (o) { return o.uid; })); break;
    case 'lands': m = G.mons.filter(function (o) { return o.k === 'dragon'; })[0]; e = edgeTile(G, k) || k; if (!m) E.newFoe(G, 'dragon', e); else if (hk(m) !== e && (a = spot(G, e, null, 1))) shift(G, m, a, 'jump'); break;
    case 'flames': m = G.mons.filter(function (o) { return o.k === 'dragon'; })[0]; if (m) { a = E.tileDist(G, hk(m)); G.heroes.concat(folk(G)).forEach(function (o) { if (up(o) && far(a, hk(o)) <= 1) atHero(G, o, [9, 3, 1], 'the fire'); }); } break;
    case 'candle': if (G.time) { G.time--; ev('time', { n: G.time }); if (!G.time) lose(G, 'The last candle went out, and the gate stands open.'); } break;
    case 'guest': e = Object.keys(G.tiles).filter(function (q) { return G.tiles[q].marker === 'opengate'; })[0]; a = G.mon.concat(G.monDis).filter(function (q) { return D.MON[q].fam === 'odd' && !h.cards.some(function (o) { return o.k === q; }); }); if (e && a.length) { a = a[Math.floor(rnd(G) * a.length)]; if (takeCard(G, a)) spawn(G, h, e, a); } break;
    case 'song': if (G.done < G.c.n && G.c.n < 4) { G.c.n++; ev('song', { n: G.c.n }); } break;
    case 'flare': e = E.lying(G, 'rift'); if (e) { a = E.tileDist(G, e); G.heroes.forEach(function (o) { if (far(a, hk(o)) <= 1) hurt(G, o, 1, 'the flaring gate'); }); } else if ((e = edgeTile(G, k))) spawn(G, h, e); break;
    case 'comes': m = foeOf(G); if (m) { a = closer(G, m, h); if (a) shift(G, m, a); } else noise(G, 2); break;
    case 'breath': m = foeOf(G); if (m) { a = E.tileDist(G, hk(m)); G.heroes.forEach(function (o) { if (up(o) && far(a, hk(o)) <= 1) atHero(G, o, [8, 2, 1], 'the hot wind'); }); } else noise(G, 1); break;
    case 'pack': a = Object.keys(G.tiles).filter(function (q) { return !G.tiles[q].marker && !G.heroes.some(function (o) { return hk(o) === q; }); }); if (a.length) G.todo.push({ k: 'packed', h: h.i, opts: a }); break;
    case 'lair': e = edgeTile(G, k); if (e && openFrom(G, h, e, true)) { a = E.around(G, G.last, 9).sort(function (p, q) { return E.tileDist(G, G.last)[p] - E.tileDist(G, G.last)[q]; }).filter(function (q) { return !G.tiles[q].marker; })[0]; if (a) mark(G, 'packed', a); } break;
    case 'trade': i = h.items.pop(); if (i) { G.trDis.push(i.id); ev('lostitem', { h: h.i, id: i.id }); if ((a = drawItem(G))) { ev('loot', { h: h.i, id: a }); give(G, h, a); } } break;
    case 'thief': loseItem(G, h); break;
    case 'lost': if (G.stack.length > 1) G.stack.unshift(G.stack.pop()); break;
    case 'call': case 'seen': a = []; for (i = 0; i < 5; i++) { if (!G.mon.length) { G.mon = shuffle(G, G.monDis); G.monDis = []; } if (G.mon.length) a.push(G.mon.pop()); } a.forEach(function (q) { if (c.fx === 'seen' ? D.MON[q].watch : D.MON[q].fam === c.fam) G.mon.push(q); else G.monDis.push(q); }); if (c.fx === 'seen' && (e = edgeTile(G, k))) openFrom(G, h, e, true); break;
    case 'scream': which(G, h, 'scream', far1(G, d)); break;
  } }
// the player says which; companions: the first
function which(G, h, w, L, of) { if (L.length) G.todo.push({ k: 'which', w: w, h: h.i, opts: L, of: of || 'mon' }); }
function far1(G, d, f) { var n = function (m) { var v = d[hk(m)]; return v === undefined ? -1 : v; }; return G.mons.filter(function (o) { return far(d, hk(o)) < 99 && (!f || f(o)); }).sort(function (a, b) { return n(b) - n(a); }).map(function (o) { return o.uid; }); }   // any of them may be named; the farthest stands first
var WHICH = {
  ghost: function (G, h, v) { var q = v.split(':'), o = G.heroes[+q[0]]; o.used[q[1]] = 0; ev('ready', { h: o.i, id: q[1] }); },
  mend: function (G, h, v, m) { if (m && m.hp < (m.max || D.MON[m.k].hp)) { m.hp++; ev('mend', { uid: m.uid, hp: m.hp }); } },
  hurry: function (G, h, v, m) { var a = m && closer(G, m, h); if (a) shift(G, m, a); },
  scream: function (G, h, v, m) { var e = m && edgeTile(G, hk(m)); if (e) openFrom(G, h, e, true); },
  lose: function (G, h, v) { var i = h.items.filter(function (o) { return o.id === v; })[0]; if (i) gone(G, h, i); }
};
// ---------- tasks of the cards. t.v = the answer to the last question, t.s = how far this task is
function disarm(G, h, id) { need10(G, 'disarm', h, id, id === 'cage' ? 0 : (has(h, 'picks') ? 4 : 0) - (G.env === 'oiled' ? 4 : 0)); }
function beat(G, h) { return G.mons.filter(function (m) { return !E.shut(G, m) && (h === undefined || hk(m) === h); }); }
function onTile(G, k) { return G.heroes.filter(function (o) { return up(o) && hk(o) === k; }); }
function legsOf(G, o, n) { var r = E.curse(o, 'cage') ? {} : E.reach(G, o, n); return Object.keys(r).map(function (k) { return [r[k].x, r[k].y]; }); }
var DONE = {   // what a throw against 10 decides
  save: function (G, t, h, ok) { if (t.c === 'poison') { if (ok) { h.poison = 0; ev('cond', { h: h.i, c: 'poison', on: 0 }); } } else if (t.c === 'floor') { if (!ok) hurt(G, h, 1, 'the rotten floor'); }
    else if (t.c === 'pit') { if (ok) { var k = G.tiles[h.pit] ? h.pit : '0,0', a = xy(k), c = spot(G, k, [a[0] * 4 + 1, a[1] * 4 + 1]) || E.around(G, k, 9).map(function (q) { return spot(G, q); }).filter(Boolean)[0]; comeBack(G, h, c); } else { G.todo = [{ k: 'dark', black: true, flip: 1 }]; } }   // no hero phase, no new tile: an encounter
    else if (ok && E.curse(h, t.c)) endCurse(G, h, t.c); },
  disarm: function (G, t, h, ok) { if (ok) { if (t.c === 'cage') endCurse(G, G.heroes[t.on], 'cage'); else unmark(G, t.c); } if (t.r === 20) G.todo.push({ k: 'lvl', h: h.i }); },
  work: function (G, t, h, ok) { if (t.r === 20) G.todo.push({ k: 'lvl', h: h.i }); if (ok) worked(G, h, t.c, t.at); },
  door: function (G, t, h, ok) { if (t.r === 20) G.todo.push({ k: 'lvl', h: h.i }); if (ok) opened(G, t.at, h); }
};
var ACT = {
  which: function (G, t, h) { if (t.v === undefined) { if (t.opts.length > 1 && h.ctl === 'me' && !G.tut && !G.first && !(h.mute && h.mute[t.w])) return askFor(G, t, { of: t.of, who: h.i, card: t.w, opts: t.opts }); t.v = t.opts[0]; } WHICH[t.w](G, h, t.v, G.mons.filter(function (o) { return o.uid === t.v; })[0]); },
  chk: function (G, t, h) { if (t.r === undefined) { t.r = d20(G); t.ok = t.r + t.plus >= t.need; if (t.what === 'save') ev('save', { h: h.i, c: t.c, r: t.r, plus: t.plus, ok: t.ok }); if (t.what === 'disarm') ev('disarm', { h: h.i, id: t.c, r: t.r, plus: t.plus, ok: t.ok }); if (t.what === 'work') ev('work', { h: h.i, id: t.c, r: t.r, need: t.need, ok: t.ok, at: t.at }); if (t.what === 'door') ev('door', { h: h.i, at: t.at, k: 'lock', r: t.r, ok: t.ok }); }
    var L = !t.ok && !t.no && lucky(G, h); if (L) { G.todo.unshift(t); G.pend = { k: 'miss', who: L.i, opt: { h: L.i, id: 'charm' }, r: t.r, by: t.need - t.plus - t.r, h: h.i, what: t.what }; return; } DONE[t.what](G, t, h, t.ok); },
  back: function (G, t, h) {   // the turn begins: who was away comes back
    if (!h.off) return; if (h.off === 'pit') { need10(G, 'save', h, 'pit'); G.todo.unshift(G.todo.pop()); return; }
    if (!t.v) return askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: h.off === 'time' ? 'hours' : 'shelter', opts: E.around(G, '0,0', 99).reduce(function (r, k) { return r.concat(cells(k).filter(function (c) { return free(G, c[0], c[1]); })); }, []) }); comeBack(G, h, t.v); },
  dawn: function (G, t, h) { if (!t.s) { t.s = 1; var o = ill(h) && (holds(h, 'salts') ? h : G.heroes.filter(function (q) { return q !== h && holds(q, 'salts') && E.adj(G, q, h); })[0]); if (o) { t.o = o.i; return askFor(G, t, { of: 'yes', who: o.i, card: 'salts', on: h.i }); } }
    if (t.v) { dropItem(G, G.heroes[t.o], 'salts'); ev('used', { h: t.o, id: 'salts' }); cure(G, h); }
    if (G.tiles[hk(h)].marker === 'vapour') cond(G, h, 'poison');
    if (h.poison) hurt(G, h, 1, 'poison'); if (E.curse(h, 'rage')) hurt(G, h, 1, 'the red mist');
    if (G.c.box && E.AT.dawn(G, h)) return; if (!up(h)) { if (!G.surges) return lose(G, D.HEROES[h.id].nm + ' was down and no surge was left.'); G.surges--; G.stat.surges++; ev('surge', { h: h.i, left: G.surges }); heal(G, h, D.HEROES[h.id].sv + h.lvl - 1 + (G.heroes.some(function (o) { return o.id === 'paladin' && hk(o) === hk(h) && (up(o) || o === h); }) ? 1 : 0)); }
    G.act.adj = G.mons.filter(function (m) { return E.adj(G, h, m); }).map(function (m) { return m.uid; }); },
  // the end of my move and the dark after it
  burn: function (G, t, h) { var f = G.fire, L = f && f.h === h.i && !h.off ? beat(G, f.at) : []; if (!L.length) return; if (t.v === undefined) return askFor(G, t, { of: 'yes', who: h.i, card: 'comet', n: f.n }); if (!t.v) return;
    f.n--; ev('pawn', { w: 'fire', at: f.n ? f.at : null, n: f.n, h: h.i }); if (!f.n) delete G.fire; L.forEach(function (m) { if (!G.over) bite(G, m, 1, h, 'fire'); }); },
  find: function (G, t, h) { if (!up(h) || G.tiles[hk(h)].marker !== 'packed') return; clear(G, hk(h)); if (G.c.tokens && coins(G, h)) return; var it = drawItem(G); if (it) { ev('loot', { h: h.i, id: it }); give(G, h, it); } },
  folk: function (G) { folkAct(G); },
  edge: function (G, t, h) { var k = t.eye && G.eye ? G.eye.at : hk(h); if (t.d !== undefined && up(h) && G.stack.length && G.tiles[k] && E.openSides(G, k).indexOf(t.d) >= 0) { G.phase = 'explore'; var b = explore(G, h, k, t.d); if (!G.over && G.c.open && !cnt0(G, '0,0')) spawn(G, h, '0,0'); if (!G.over) G.todo.push({ k: 'dusk', black: b }); return; }
    var calm = G.c.siege && (G.turn + (G.heroes.length % 2 ? 0 : G.round)) % 2; if (G.c.siege) for (var cw = G.round >= G.c.wave ? 2 : 1; cw--;) { var e = edgeTile(G, hk(h)); if (e) spawn(G, h, e); } G.todo.push({ k: 'dusk', black: !calm, flip: 1 }); },
  hood: function (G, t, h) { var o = G.heroes[(h.i + 1) % G.heroes.length]; if (t.v === undefined) return askFor(G, t, { of: 'yes', who: h.i, card: 'hood', on: o.i }); spawn(G, t.v ? o : h, t.at); },
  dusk: function (G, t) { afterExplore(G, t.black, t.flip); },
  dark: function (G, t) { var h = G.heroes[G.cur]; if (G.c.box) E.AT.wake(G); G.enc = (t.black || G.haunt ? G.c.double ? 2 : 1 : 0) + (E.curse(h, 'jinx') ? 1 : 0); G.phase = 'enc'; G.todo.push({ k: 'shelter' }, { k: 'dark2', flip: t.flip }); },
  dark2: function (G, t) { if (!G.enc) acts(G); else if (t.flip) flip(G); },
  shelter: function (G, t) { var near = function (f) { var d = E.tileDist(G, hk(f)); return G.heroes.filter(function (o) { return !o.off && o.hp < E.maxhp(o) && far(d, hk(o)) <= 2; }); }, f = t.f === undefined ? G.mons.length && waits(G, 'shelter', function (q) { return near(q).length; }) : G.heroes[t.f]; if (!f) return;
    if (t.v === undefined) { t.f = f.i; return askFor(G, t, { of: 'who', who: f.i, card: 'shelter', opts: near(f).map(function (o) { return o.i; }), may: 1 }); } if (t.v === null) return; spent(G, f, 'shelter'); vanish(G, G.heroes[t.v], 'away'); },
  next: function (G) { nextTurn(G); },
  // an encounter card lies open
  card: function (G, t) { var c = D.E[G.card], own = G.heroes[G.own], f = !c.sure && c.k !== 'env' && !(c.k === 'attack' && c.who === 'all') && !/^(heat|fester|swap|call|mend|ghost|lost)$/.test(c.fx || '') && waits(G, 'forme', function (q) { return q !== own; });   // offered when it matters whose it is
    if (f && !t.s) { t.s = 1; t.f = f.i; return askFor(G, t, { of: 'yes', who: f.i, card: 'forme', enc: G.card }); } if (t.v) { spent(G, G.heroes[t.f], 'forme'); G.own = t.f; own = G.heroes[t.f]; ev('mine', { h: t.f, id: G.card }); }
    var ok = !E.curse(own, 'loud') && !c.sure, b = ok && waits(G, 'bargain'), low = b && (G.c.buy || 5) - onTile(G, hk(b)).length; G.pend = { k: 'card', who: own.i, can: ok && E.xp(G, 1) >= (G.c.buy || 5) }; if (b && E.xp(G, 1) >= low) { G.pend.low = low; G.pend.by = b.i; } },
  wander: function (G, t, h) { if (!t.v) { if (t.opts.length > 1 && h.ctl === 'me' && !G.tut && !G.first) return askFor(G, t, { of: 'tile', who: h.i, card: 'stray', opts: t.opts }); t.v = t.opts[0]; } spawn(G, h, t.v); },
  packed: function (G, t, h) { if (!t.v) { if (t.opts.length > 1) return askFor(G, t, { of: 'tile', who: h.i, card: 'pack', opts: t.opts }); t.v = t.opts[0]; } mark(G, 'packed', t.v); },
  // a new monster stands there: Berta calls
  ready: function (G, t) { var h = t.f === undefined ? waits(G, 'ready', function (q) { return legsOf(G, q, E.speed(q)).length; }) : G.heroes[t.f], L;
    if (!t.s) { if (!h) return; t.f = h.i; t.s = 1; t.at = hk(h); return askFor(G, t, { of: 'yes', who: h.i, card: 'ready' }); }
    if (t.s === 1) { if (!t.v) return; spent(G, h, 'ready'); t.s = 2; return askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: 'ready', opts: legsOf(G, h, E.speed(h)), may: 1 }); }
    if (t.s === 2) { L = onTile(G, t.at).filter(function (o) { return o !== h; }); if (t.v) stroll(G, h, t.v); if (!L.length || G.over) return; t.s = 3; return askFor(G, t, { of: 'who', who: h.i, card: 'ready', opts: L.map(function (o) { return o.i; }), may: 1 }); }
    if (t.s === 3) { if (t.v === null) return; t.o = t.v; L = legsOf(G, G.heroes[t.o], E.speed(G.heroes[t.o])); if (!L.length) return; t.s = 4; return askFor(G, t, { of: 'space', who: t.o, mv: t.o, card: 'ready', opts: L, may: 1 }); }
    if (t.v) stroll(G, G.heroes[t.o], t.v); },
  // one monster's turn: a letter may make it dance, Isaude may step in
  act: function (G, t) { var m = G.mons.filter(function (o) { return o.uid === t.uid; })[0], h = G.heroes[G.cur], A, L; if (!m) return;
    if (!t.s) { t.s = 1; A = !m.stun && E.order(G, m); if (A && A.o && has(h, 'letter') && !(h.mute && h.mute.letter) && rooms(G, m, E.around(G, hk(m), 1)).length) return askFor(G, t, { of: 'yes', who: h.i, card: 'letter', uid: m.uid }); }
    if (t.s === 1) { if (t.v) { dropItem(G, h, 'letter'); ev('used', { h: h.i, id: 'letter' }); t.s = 5; return askFor(G, t, { of: 'space', who: h.i, card: 'letter', uid: m.uid, opts: rooms(G, m, E.around(G, hk(m), 1)), may: 1 }); }
      t.s = 2; var f = !m.stun && !m.sleep && waits(G, 'courage', function (q) { return q.hp < E.maxhp(q) && far(E.tileDist(G, hk(m)), hk(q)) <= 1 && round1(G, m).length; }); if (f) { t.f = f.i; return askFor(G, t, { of: 'space', who: f.i, mv: f.i, card: 'courage', uid: m.uid, opts: round1(G, m), may: 1 }); } }
    if (t.s === 2) { if (t.v) { f = G.heroes[t.f]; spent(G, f, 'courage'); shift(G, f, t.v, 'jump'); heal(G, f, 1); } delete t.v; t.s = 3; }
    if (t.s === 3) { if (t.v === undefined && h.ctl === 'me' && !m.stun && !G.tut && !G.first && !(h.mute && h.mute.near)) { L = E.ties(G, m); if (L.length > 1) return askFor(G, t, { of: 'who', who: h.i, card: 'near', uid: m.uid, opts: L }); } if (t.v !== undefined && t.v !== null) G.pick1 = t.v; activate(G, m); delete G.pick1; if (D.MON[m.k].roams) E.roam(G, m); return; }
    if (t.s === 5) { if (t.v) shift(G, m, t.v, 'jump'); if (G.mons.indexOf(m) < 0 || G.over) return; L = beat(G).filter(function (o) { return o !== m && E.adj(G, m, o); }); if (!L.length) return; t.s = 6; return askFor(G, t, { of: 'mon', blow: 1, who: h.i, card: 'letter', by: m.uid, opts: L.map(function (o) { return o.uid; }) }); }
    G.todo.unshift({ k: 'hatk', h: h.i, p: 'letter', uid: t.v, by: m.uid }); },
  more: function (G) { if (!G.q.length) G.todo.push({ k: 'end' }); },
  onme: function (G, t, h) { if (t.v === undefined) return askFor(G, t, { of: 'yes', who: h.i, card: 'onme', dmg: t.b[1], uid: t.uid }); if (t.v) { spent(G, h, 'onme'); t.tg = [h.i]; } G.todo = t.tg.map(function (i) { return { k: 'mhit', h: i, b: t.b, why: t.why, uid: t.uid, sure: t.v ? 1 : 0 }; }).concat(G.todo); },
  // before and after a blow
  pre: function (G, t, h) { var p = D.POW[t.p], T, o, a, b;
    if (!t.s) { t.s = 1; if (p.pre === 'jump') return askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: t.p, opts: jumps(G, h), may: G.heroes.some(function (q) { return q !== h && !q.off && E.adj(G, h, q); }) ? 1 : 0 });
      if (p.pre === 'swap') { T = G.heroes.filter(function (q) { return q !== h && up(q) && far(E.tileDist(G, hk(h)), hk(q)) <= p.far; }); if (T.length) return askFor(G, t, { of: 'who', who: h.i, card: t.p, opts: T.map(function (q) { return q.i; }), may: 1 }); }
      if (p.pre === 'walk') { T = legsOf(G, h, E.speed(h)); if (T.length) return askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: t.p, opts: T, may: 1 }); } }
    if (t.s === 1) { t.s = 2; if (t.v !== null && t.v !== undefined) { if (p.pre === 'jump') shift(G, h, t.v, 'jump'); if (p.pre === 'walk') stroll(G, h, t.v); if (p.pre === 'swap') { o = G.heroes[t.v]; a = [h.x, h.y]; b = [o.x, o.y]; shift(G, h, b, 'jump'); shift(G, o, a, 'jump'); } } if (G.over) return;
      T = E.targets(G, h, t.p); if (T.length) return askFor(G, t, { of: 'mon', blow: 1, who: h.i, card: t.p, opts: T.map(function (q) { return q.uid; }) }); return; }
    strike(G, h, t.p, [t.v]); },
  smite: function (G, t, h) { var L = []; if (!up(h)) return; if (t.v === undefined) { E.deck(h).forEach(function (id) { var p = D.POW[id]; if (p.use === 'will' && !p.send) E.targets(G, h, id).forEach(function (q) { L.push([id, q.uid].concat(q.to || [])); }); }); if (L.length) return askFor(G, t, { of: 'blow', who: h.i, card: 'sermon', opts: L, may: 1 }); return; } if (t.v) strike(G, h, t.v[0], [t.v[1]], t.v.length > 2 ? t.v.slice(2) : null, t.plus, 1); },
  flee: function (G, t, h) { var L = beat(G, t.at), d = E.around(G, hk(h), 2).filter(function (k) { return k !== t.at && L.some(function (m) { return landing(G, m, k); }); }); if (!L.length || !d.length) return; if (t.v === undefined) return askFor(G, t, { of: 'tile', who: h.i, card: t.card, opts: d }); 
    L.forEach(function (m) { var e = E.tileDist(G, t.v), k = [t.v].concat(d.slice().sort(function (a, b) { return e[a] - e[b]; })).filter(function (q) { return landing(G, m, q); })[0], c = k && spot(G, k, null, D.MON[m.k].big); if (c && !G.over) shift(G, m, c, 'jump'); }); },
  ward: function (G, t, h) { var L = onTile(G, hk(h)); if (t.v === undefined) { if (L.length > 1) return askFor(G, t, { of: 'who', who: h.i, card: 'ward', opts: L.map(function (o) { return o.i; }) }); if (!L.length) return; t.v = L[0].i; } G.ward = t.v; ev('ward', { h: t.v }); },
  warm: function (G, t, h) { var L = G.heroes.filter(function (o) { return !o.off && hk(o) === hk(h) && o.hp < E.maxhp(o); }); if (!L.length) return; if (t.v === undefined) { if (L.length > 1) return askFor(G, t, { of: 'who', who: h.i, card: 'glow', opts: L.map(function (o) { return o.i; }) }); t.v = L[0].i; } heal(G, G.heroes[t.v], t.n); },
  lead: function (G, t, h) { var L = onTile(G, hk(h)).filter(function (o) { return legsOf(G, o, t.n).length; }); if (!t.s) { t.s = 1; if (!L.length) return; if (L.length > 1) return askFor(G, t, { of: 'who', who: h.i, card: 'onward', opts: L.map(function (o) { return o.i; }), may: 1 }); t.v = L[0].i; }
    if (t.s === 1) { if (t.v === null) return; t.o = t.v; t.s = 2; return askFor(G, t, { of: 'space', who: h.i, mv: t.o, card: 'onward', opts: legsOf(G, G.heroes[t.o], t.n), may: 1 }); } if (t.v) stroll(G, G.heroes[t.o], t.v, t.n); },
  hand: function (G, t, h) { var n = G.heroes.length, r = G.heroes[(h.i + n - 1) % n], from = function (m) { return G.heroes.filter(function (o) { return o !== r && o.cards.some(function (c) { return c.k === m.k; }); })[0]; }, L = G.mons.filter(function (m) { return hk(m) === hk(h) && from(m) && !r.cards.some(function (c) { return c.k === m.k; }); }); if (n < 2 || !L.length) return;
    if (t.v === undefined) return askFor(G, t, { of: 'mon', who: h.i, card: 'thunder', on: r.i, opts: L.map(function (m) { return m.uid; }), may: 1 }); if (t.v === null) return; var m = L.filter(function (o) { return o.uid === t.v; })[0], o = from(m), c = o.cards.splice(o.cards.findIndex(function (q) { return q.k === m.k; }), 1)[0]; r.cards.push(c); ev('pass', { h: o.i, to: r.i, k: c.k }); },
  other: function (G, t, h) { if (t.v === undefined) return askFor(G, t, { of: 'mon', blow: 1, who: h.i, card: t.p, by: t.by, opts: t.L }); G.todo.unshift({ k: 'hatk', h: h.i, p: t.p, uid: t.v, by: t.by }); },
  shove: function (G, t, h) { var m = G.mons.filter(function (o) { return o.uid === t.uid; })[0], L = m && !D.MON[m.k].big ? round1(G, m) : []; if (!L.length) return; if (t.v === undefined) return askFor(G, t, { of: 'space', who: h.i, uid: m.uid, card: 'jab', opts: L, may: 1 }); if (t.v) shift(G, m, t.v, 'jump'); },
  put: function (G, t, h) { var m = G.mons.filter(function (o) { return o.uid === t.uid; })[0], p = D.POW[t.p], L; if (!m) return; if (t.v === undefined) { L = p.set ? rooms(G, m, E.around(G, hk(h), 1)) : E.around(G, hk(m), 2).filter(function (k) { return k !== hk(m) && landing(G, m, k); }); if (L.length) return askFor(G, t, { of: p.set ? 'space' : 'tile', who: h.i, uid: m.uid, card: t.p, opts: L, may: 1 }); return; } if (t.v) shift(G, m, p.set ? t.v : spot(G, t.v, null, D.MON[m.k].big), 'jump'); },
  spring: function (G, t, h) { var p = D.POW[t.p], L; if (t.v === undefined && up(h)) { L = E.around(G, hk(h), p.leap || 0).reduce(function (r, k) { return r.concat(cells(k).filter(function (c) { return free(G, c[0], c[1]); })); }, []); if (L.length) return askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: t.p, opts: L, may: 1 }); } if (t.v) shift(G, h, t.v, 'jump'); if (p.leap) G.act.again = 1; },
  sow: function (G, t, h) { var c = xy(t.at), mk = [c[0] * 4 + G.tiles[t.at].mark[0], c[1] * 4 + G.tiles[t.at].mark[1]], dist = function (q) { return Math.hypot(q[0] - mk[0], q[1] - mk[1]); }, L = cells(t.at).filter(function (q) { return floor(G, q[0], q[1]) && !G.pins.some(function (o) { return o.x === q[0] && o.y === q[1]; }); }).sort(function (a, b) { return dist(a) - dist(b); });   // where a monster stops first
    if (t.v) { lie(G, t.kind, t.v); t.n--; L = L.filter(function (q) { return q[0] !== t.v[0] || q[1] !== t.v[1]; }); } if (t.v === null) { L.slice(0, t.n).forEach(function (q) { lie(G, t.kind, q); }); return; } if (t.n > 0 && L.length) return askFor(G, t, { of: 'space', who: h.i, card: t.card, opts: L, may: 1, n: t.n, sow: 1 }); }
};
function jumps(G, h) { var d = E.tileDist(G, hk(h)); return G.heroes.reduce(function (r, o) { return o === h || o.off || far(d, hk(o)) > 2 ? r : r.concat(round1(G, o).filter(function (c) { return !r.some(function (q) { return q[0] === c[0] && q[1] === c[1]; }); })); }, []); }
function from(G, h, c, f) { var x = h.x, y = h.y; h.x = c[0]; h.y = c[1]; var r = f(); h.x = x; h.y = y; return r; }
function canPre(G, h, id) {   // would there be anything to strike?
  var p = D.POW[id], any = function () { return E.targets(G, h, id).length > 0; }; if (any()) return p.pre !== 'jump' || G.heroes.some(function (o) { return o !== h && !o.off && E.adj(G, h, o); }) || jumps(G, h).length > 0 && G.heroes.length > 1;
  if (p.pre === 'jump') return jumps(G, h).some(function (c) { return from(G, h, c, any); }); if (p.pre === 'swap') return G.heroes.some(function (o) { return o !== h && up(o) && far(E.tileDist(G, hk(h)), hk(o)) <= p.far && from(G, h, [o.x, o.y], any); }); var seen = {}; return legsOf(G, h, E.speed(h)).some(function (c) { var k = key(c[0], c[1]); if (seen[k]) return false; seen[k] = 1; return from(G, h, c, any); }); }
function strike(G, h, id, T, to, plus, now) {   // a hero's card strikes: who is hit, the blows, what follows. now = before all that waits
  var p = D.POW[id], L = [], a, i; if (to) E.walk(G, h, to);
  if (p.area) { a = G.mons.filter(function (o) { return o.uid === T[0]; })[0]; T = beat(G, hk(a)).map(function (o) { return o.uid; }); } if (p.round) T = beat(G).filter(function (o) { return E.adj(G, h, o); }).map(function (o) { return o.uid; }); if (p.blows) T = [T[0], T[0]];
  if (p.times) { T = []; a = beat(G, hk(h)); var left = a.map(function (o) { return o.hp; }); for (i = 0; i < p.times; i++) { var j = Math.max(0, left.findIndex(function (n) { return n > 0; })); T.push(a[j].uid); left[j] -= .6; } }
  if (p.pull) { var q = G.mons.filter(function (o) { return o.uid === T[0]; })[0], c = !E.adj(G, h, q) && beside(G, h, q); if (c) shift(G, q, c, 'jump'); }
  T.forEach(function (u) { L.push({ k: 'hatk', h: h.i, p: id, uid: u, plus: plus || 0 }); }); L.push({ k: 'after', h: h.i, p: id, uid: T[0] }); G.todo = now ? L.concat(G.todo) : G.todo.concat(L); }
// ---------- the task runner
function run(G) { var n = 0; while (G.todo.length && !G.pend && !G.over && n++ < 300) { var t = G.todo.shift(), h = G.heroes[t.h];
  switch (t.k) {
    case 'hatk': hatk(G, t); break; case 'mhit': mhit(G, t); break; case 'after': after(G, t); break;
    case 'loot': G.pend = { k: 'loot', who: t.h, id: t.id }; break;
    case 'lvl': if (h.lvl === 1 && E.xp(G) >= 5) G.pend = { k: 'level', who: t.h }; break;
    case 'daily': G.pend = { k: 'daily', who: t.h, opts: E.dailies(h) }; break;
    case 'slip': var m = G.mons.filter(function (o) { return o.uid === t.uid; })[0], c = m && away(G, hk(m), hk(m)); if (c) shift(G, m, c, 'slip'); break;
    case 'close': m = G.mons.filter(function (o) { return o.uid === t.uid; })[0]; h = unit(G, t.h); c = m && h && up(h) && !E.adj(G, m, h) && beside(G, h, m); if (c) shift(G, m, c); break;
    case 'then': if (t.w === 'here' && G.tiles[t.at]) spawn(G, h, t.at); if (t.w === 'guards') G.mons.slice().forEach(function (o) { var g = D.MON[o.k].watch && edgeTile(G, hk(o)), w = g && g !== hk(o) && towards(G, o, g); if (w) shift(G, o, w); }); if (t.w === 'edge') { var e = edgeTile(G, t.at); if (e) spawn(G, h, e); } if (t.w === 'throw') G.heroes.forEach(function (o) { if (hk(o) === t.at) { var s = away(G, t.at, t.at); if (s) shift(G, o, s, 'jump'); } }); if (E.THEN[t.w]) E.THEN[t.w](G, t, h); break;
    case 'encEnd': G.card = null; delete G.own; if (!G.enc) { G.backs.splice(0).forEach(function (id) { slip(G, id, D.E[id].back); }); acts(G); } break;
    case 'boon': m = boonFam(t.m); if (G.boons.indexOf(m) >= 0 && G.mons.some(function (o) { return o.uid === t.uid; })) G.pend = { k: 'boon', who: t.h, id: m, m: t.m, uid: t.uid }; break;
    case 'end': endTurn(G); break;
    default: ACT[t.k](G, t, h);
  } } }
// ---------- moves
E.targets = function (G, h, id) {   // monsters a power can reach now: [{uid, to?}] (Rush In: to = the space it runs to)
  var p = E.pow(id), d = E.tileDist(G, hk(h)), r = p.run ? E.reach(G, h, E.speed(h)) : null, L = [];
  G.mons.forEach(function (m) { if (E.shut(G, m)) return; var near = E.adj(G, h, m); if (p.rg === 'adj') { if (near) L.push({ uid: m.uid }); else if (r) { var best = null; for (var k in r) if (E.adj(G, r[k], m) && (!best || r[k].d < best.d)) best = r[k]; if (best) L.push({ uid: m.uid, to: [best.x, best.y] }); } } else if (far(d, hk(m)) <= p.rg && (!p.pull || near || !D.MON[m.k].big && beside(G, h, m))) L.push({ uid: m.uid }); }); return L; };
E.actor = function (G) { return G.over ? -1 : G.pend ? G.pend.who : G.phase === 'acts' ? -2 : G.cur; };   // -2 = the dungeon
E.legal = function (G, still) { if (G.over) return []; var L = [], P = G.pend, h = G.heroes[G.cur], C = E.deck(h);
  if (P) { if (P.k === 'pick') { P.opts.forEach(function (o) { L.push({ t: 'ans', v: o }); }); if (P.may) L.push({ t: 'ans', v: null }); } else if (P.k === 'card') { L.push({ t: 'face' }); if (P.can) L.push({ t: 'buyoff' }); if (P.low !== undefined) L.push({ t: 'buyoff', p: 'bargain' }); } else if (P.k === 'struck') P.opts.concat([null]).forEach(function (o) { L.push({ t: 'ans', v: o }); }); else if (P.k === 'loot') G.heroes.forEach(function (o) { if (up(o)) L.push({ t: 'ans', v: o.i }); }); else if (P.k === 'daily') P.opts.forEach(function (o) { L.push({ t: 'ans', v: o }); }); else L.push({ t: 'ans', v: 1 }, { t: 'ans', v: 0 }); return L; }
  if (G.phase === 'acts') return [{ t: 'go' }]; if (G.phase === 'enc') return [{ t: 'flip' }];
  var near = G.heroes.filter(function (o) { return o !== h && E.adj(G, h, o); });
  if (!still && E.canMove(G)) { var r = E.reach(G, h, E.speed(h)); for (var k in r) L.push({ t: 'move', to: [r[k].x, r[k].y] }); }
  C.forEach(function (id) { var p = D.POW[id]; if (h.used[id] || !E.has2(G, h, id) || p.when && p.when !== 'hero') return; var can = E.canAtk(G) || G.act.again && p.use === 'will';
    if (p.at && (p.use === 'help' || can)) return E.around(G, hk(h), p.rg).forEach(function (k) { if (!p.flee || beat(G, k).length) L.push({ t: p.use === 'help' ? 'help' : 'power', p: id, at: k }); });
    if (p.send) { if (p.atk && !can) return; var ds = E.tileDist(G, hk(h)); beat(G).forEach(function (m) { if (far(ds, hk(m)) <= p.rg) E.around(G, hk(m), p.send).forEach(function (k) { if (k !== hk(m) && landing(G, m, k)) L.push({ t: p.atk ? 'power' : 'help', p: id, tg: [m.uid], at: k }); }); }); return; }
    if (p.pre) { if (can && canPre(G, h, id)) L.push({ t: 'power', p: id }); return; }
    if (p.atk) { if (!can && !p.free) return; var T = E.targets(G, h, id); if (p.round) { if (T.length) L.push({ t: 'power', p: id, tg: [T[0].uid] }); return; } if (p.area) { var s = {}; T.forEach(function (t) { var a = G.mons.filter(function (m) { return m.uid === t.uid; })[0]; if (!s[hk(a)]) { s[hk(a)] = 1; L.push({ t: 'power', p: id, tg: [t.uid] }); } }); }
      else T.forEach(function (t, i) { L.push({ t: 'power', p: id, tg: [t.uid], to: t.to }); if (p.n === 2) T.slice(i + 1).forEach(function (u) { L.push({ t: 'power', p: id, tg: [t.uid, u.uid] }); }); }); return; }
    if (p.self && E.canMove(G) && !G.act.free && h.hp < E.maxhp(h)) L.push({ t: 'help', p: id }); if (p.song && G.heroes.some(function (o) { return hk(o) === hk(h) && o.hp < E.maxhp(o); })) L.push({ t: 'help', p: id }); if (p.images) L.push({ t: 'help', p: id });
    if (p.brace || p.loot || p.hide) L.push({ t: 'help', p: id }); if (p.refresh && C.some(function (c) { return h.used[c] && D.POW[c].use === 'day'; })) L.push({ t: 'help', p: id });
    if (p.lift) { var dl = E.tileDist(G, hk(h)); G.heroes.forEach(function (o) { if (o.hp < E.maxhp(o) && far(dl, hk(o)) <= 2) L.push({ t: 'help', p: id, on: o.i }); }); } if (p.swap) G.heroes.forEach(function (o) { if (o !== h && up(o)) L.push({ t: 'help', p: id, on: o.i }); });
    if (p.next) near.forEach(function (o) { if (o.hp < E.maxhp(o)) L.push({ t: 'help', p: id, on: o.i }); }); if (p.cure) near.forEach(function (o) { if (ill(o)) L.push({ t: 'help', p: id, on: o.i }); }); });
  h.items.forEach(function (i, n) { var t = D.ITEM[i.id], put = function (o) { L.push(Object.assign({ t: 'item', i: n }, o)); }, q = hk(h), rug; if (i.used || t.when !== 'hero' || t.turn && G.act[i.id]) return;
    if (t.fx === 'bolt' && (!t.atkp.walk || E.canMove(G))) { var on = {}; E.targets(G, h, i.id).forEach(function (g) { var gm = G.mons.filter(function (m) { return m.uid === g.uid; })[0], b = hk(gm); if (t.atkp.only && t.atkp.only.indexOf(gm.k) < 0 || t.atkp.blow && !E.canAtk(G) || t.atkp.area && on[b] || t.atkp.off && (b === hk(h) || !E.canAtk(G))) return; on[b] = 1; put({ tg: [g.uid] }); }); }
    if (t.fx === 'horn' && G.heroes.some(function (o) { return hk(o) === q && o.hp < E.maxhp(o); }) || t.fx === 'tacks' || t.fx === 'run' || t.fx === 'level' && h.lvl === 1) put();
    if (E.USE[t.fx] && (!t.use || E.canAtk(G))) E.USE[t.fx].legal(G, h, put, n);
    if (t.fx === 'frogs' && E.canAtk(G)) { var df = E.tileDist(G, q); beat(G).forEach(function (m) { if (!D.MON[m.k].villain && far(df, hk(m)) <= 2) put({ tg: [m.uid] }); }); }
    if (t.fx === 'boo' && E.canAtk(G)) E.around(G, q, 1).forEach(function (k) { if (beat(G, k).length) put({ at: k }); });
    if (t.fx === 'carpet' && !E.lying(G, 'carpet')) Object.keys(G.tiles).forEach(function (k) { if (!G.tiles[k].marker) put({ at: k }); });
    if (t.fx === 'flip') { Object.keys(h.used).forEach(function (p) { if (h.used[p]) put({ c: p }); }); if (t.things) h.items.forEach(function (o, w) { if (o.used) put({ c: '#' + w }); }); }
    if (t.fx === 'heal' || t.fx === 'cure') [h].concat(near).forEach(function (o) { if (t.fx === 'heal' ? o.hp < E.maxhp(o) : ill(o)) L.push({ t: 'item', i: n, on: o.i }); }); });
  E.rolls(G).forEach(function (m) { L.push(m); });
  var wk = E.work(G, h); if (wk && (!wk.act || E.canAtk(G))) L.push({ t: 'trap' }); if (E.canAtk(G)) onTile(G, hk(h)).forEach(function (o) { if (E.curse(o, 'cage')) L.push({ t: 'free', on: o.i }); }); if (!G.c.steal && !G.c.late) (G.toks || []).forEach(function (t, i) { if (!t.foe && E.near(G, h, t)) L.push({ t: 'take', i: i }); });
  var s = E.sidesAt(G, h.x, h.y); if (s.length && G.stack.length) s.forEach(function (d) { L.push({ t: 'end', d: d }); }); else L.push({ t: 'end' });
  if (G.eye && G.eye.h === h.i && G.stack.length && G.eye.at !== hk(h)) E.openSides(G, G.eye.at).forEach(function (d) { L.push({ t: 'end', d: d, eye: 1 }); }); return L; };
E.rolls = function (G) {   // what may go one tile instead of my walk: fire ball, eye, carpet
  var h = G.heroes[G.cur], L = [], rug = E.lying(G, 'carpet'); if (!E.canMove(G)) return L; [['fire', G.fire], ['eye', G.eye]].forEach(function (w) { if (w[1] && w[1].h === h.i) E.around(G, w[1].at, 1).forEach(function (k) { if (k !== w[1].at) L.push({ t: 'roll', w: w[0], at: k }); }); });
  if (rug && h.items.some(function (i) { return i.id === 'carpet'; })) E.around(G, rug, 1).forEach(function (k) { if (k !== rug && !G.tiles[k].marker && cells(k).filter(function (c) { return free(G, c[0], c[1]); }).length >= onTile(G, rug).length) L.push({ t: 'roll', w: 'carpet', at: k }); }); return L; };
E.canTile = function (G) { var h = G.heroes[G.cur]; return G.stack.length ? E.sidesAt(G, h.x, h.y) : []; };
E.same = function (a, b) { return a.t === b.t && a.p === b.p && a.i === b.i && a.d === b.d && a.on === b.on && String(a.v) === String(b.v) && a.at === b.at && a.c === b.c && a.w === b.w && a.eye === b.eye && String(a.tg) === String(b.tg) && String(a.to) === String(b.to); };
function flipUp(G, h, c) { if (c && c[0] === '#') { h.items[+c.slice(1)].used = 0; ev('ready', { h: h.i, item: +c.slice(1) }); return; } var u = c || Object.keys(h.used).filter(function (p) { return h.used[p]; }).sort(function (a, b) { return (D.POW[b].use === 'day') - (D.POW[a].use === 'day'); })[0]; if (u) { h.used[u] = 0; ev('ready', { h: h.i, id: u }); } }
E.walk = function (G, h, to, sp) { var r = E.reach(G, h, sp || E.speed(h))[to[0] + ',' + to[1]]; if (!r) return; var k = hk(h), from = [h.x, h.y], seen = 0, bad = false; r.path.forEach(function (c) { var n = key(c[0], c[1]); if (n !== k) { k = n; seen++; if (G.tiles[n].marker === 'vapour') bad = true; } }); h.x = to[0]; h.y = to[1]; if (h.i === G.cur) G.act.walk = 1; ev('walk', { h: h.i, from: from, path: r.path }); if (!G.c.greed) fetch1(G, h); if (G.over) return; if (bad) cond(G, h, 'poison'); if (E.curse(h, 'dread') && seen) hurt(G, h, seen, 'dread'); };
E.apply = function (G, m) { out = []; if (G.over) return out; delete G.opening; var h = G.heroes[G.cur], P = G.pend, p, t;
  switch (m.t) {
    case 'move': E.walk(G, h, m.to); if (G.act.free > 0) G.act.free--; else G.act.mv++; break;
    case 'power': p = D.POW[m.p]; if (!p.free) { if (G.act.atk || !E.canAtk(G)) G.act.again = 0; G.act.atk = 1; } if (p.use !== 'will') spent(G, h, m.p);
      if (p.lay) { G.todo.push({ k: 'sow', h: h.i, at: m.at, n: p.lay, kind: 'thorn', card: m.p }); break; } if (p.fire) { G.fire = { at: m.at, n: p.fire, h: h.i }; ev('pawn', { w: 'fire', at: m.at, n: p.fire, h: h.i }); break; }
      if (p.flee) { onTile(G, m.at).forEach(function (o) { if (o !== h && beat(G).some(function (q) { return E.adj(G, o, q); })) G.todo.push({ k: 'smite', h: o.i, plus: p.plus }); }); G.todo.push({ k: 'flee', h: h.i, at: m.at, card: m.p }); break; }
      if (p.send) { var ms = G.mons.filter(function (o) { return o.uid === m.tg[0]; })[0], big = D.MON[ms.k].big, fit = cells(m.at).filter(function (c) { return room(G, ms, c); }), foes = beat(G).filter(function (o) { return o !== ms; }), next = fit.filter(function (c) { return foes.some(function (o) { return big ? feet({ k: ms.k, x: c[0], y: c[1] }).some(function (q) { return E.adj(G, { x: q.x, y: q.y }, o); }) : E.adj(G, { x: c[0], y: c[1] }, o); }); });
        shift(G, ms, next[0] || spot(G, m.at, null, big), 'jump'); if (G.over || G.mons.indexOf(ms) < 0) break; foes = beat(G).filter(function (o) { return o !== ms && E.adj(G, ms, o); }); if (foes.length) G.todo.push({ k: 'other', h: h.i, p: m.p, by: ms.uid, L: foes.map(function (o) { return o.uid; }) }); break; }
      if (p.pre) { G.todo.push({ k: 'pre', h: h.i, p: m.p }); break; } strike(G, h, m.p, m.tg, m.to); break;
    case 'help': p = D.POW[m.p]; spent(G, h, m.p); if (p.hide) { h.hide = 1; ev('hide', { h: h.i }); } if (p.look) { G.eye = { at: m.at, h: h.i }; ev('pawn', { w: 'eye', at: m.at, h: h.i }); } if (p.send) { t = G.mons.filter(function (o) { return o.uid === m.tg[0]; })[0]; shift(G, t, spot(G, m.at, null, D.MON[t.k].big), 'jump'); } if (p.move) G.act.mv++; if (p.self) heal(G, h, p.self); if (p.images) { h.img = p.images; ev('img', { h: h.i, n: h.img }); } if (p.next || p.lift) heal(G, G.heroes[m.on], p.next || p.lift); if (p.brace) G.heroes.forEach(function (f) { if (f === h || p.all && up(f) && hk(f) === hk(h)) { f.brace = p.brace; f.braceBy = h.i; ev('brace', { h: f.i, n: p.brace }); } });
      if (p.loot) { var li = drawItem(G); if (li) { ev('loot', { h: h.i, id: li }); give(G, h, li); } } if (p.refresh) flipUp(G, h); if (p.swap) { var w = G.heroes[m.on], a0 = [h.x, h.y], b0 = [w.x, w.y]; shift(G, h, b0, 'jump'); shift(G, w, a0, 'jump'); }
       if (p.cure) cure(G, G.heroes[m.on]);
      if (p.song) { heal(G, h, p.song); var o = G.heroes.filter(function (f) { return f !== h && hk(f) === hk(h) && f.hp < E.maxhp(f); }).sort(function (a, b) { return a.hp - b.hp; })[0]; if (o) heal(G, o, p.song); }
      break;
    case 'item': var it = h.items[m.i], I = D.ITEM[it.id]; ev('used', { h: h.i, id: it.id }); if (I.turn) G.act[it.id] = 1; else if (I.stay) ; else if (I.flip) it.used = 1; else { h.items.splice(m.i, 1); if (!I.gear) G.trDis.push(it.id); E.greed(G, h); }
      if (I.use || I.atkp && (I.atkp.off || I.atkp.blow)) G.act.atk = 1; if (E.USE[I.fx]) E.USE[I.fx].use(G, h, m); if (I.fx === 'heal') heal(G, G.heroes[m.on], 2); if (I.fx === 'cure') cure(G, G.heroes[m.on]); if (I.fx === 'run') G.act.free++; if (I.fx === 'level') level(G, h); if (I.fx === 'flip') flipUp(G, h, m.c); if (I.fx === 'horn') G.heroes.forEach(function (o) { if (hk(o) === hk(h)) heal(G, o, 1); }); if (I.fx === 'tacks') G.todo.push({ k: 'sow', h: h.i, at: hk(h), n: 3, kind: 'tack', card: 'tacks' }); if (I.fx === 'carpet') mark(G, 'carpet', m.at); if (I.fx === 'boo') { G.act.atk = 1; G.todo.push({ k: 'flee', h: h.i, at: m.at, card: 'boo' }); }
      if (I.fx === 'frogs') { G.act.atk = 1; var fm = G.mons.filter(function (o) { return o.uid === m.tg[0]; })[0], ow = G.heroes.filter(function (o) { return o.cards.some(function (c) { return c.k === fm.k; }); })[0] || h, at = [fm.x, fm.y], ft = hk(fm); G.mons.splice(G.mons.indexOf(fm), 1); ev('gone', { uid: fm.uid });
        if (!D.MON[fm.k].trio || !G.mons.some(function (o) { return o.k === fm.k; })) G.heroes.forEach(function (o) { var f = o.cards.findIndex(function (c) { return c.k === fm.k; }); if (f >= 0 && (o === ow || D.MON[fm.k].trio)) { o.cards.splice(f, 1); G.monDis.unshift(fm.k); } }); spawn(G, ow, ft, null, at); }
      if (I.fx === 'bolt') { if (I.atkp.walk) spend(G); var bt = G.mons.filter(function (o) { return o.uid === m.tg[0]; })[0]; G.mons.filter(function (o) { return o === bt || I.atkp.area && hk(o) === hk(bt) && !E.shut(G, o); }).forEach(function (o) { G.todo.push({ k: 'hatk', h: h.i, p: it.id, uid: o.uid }); }); if (I.tail) G.todo.push({ k: 'qtail', h: h.i, w: I.tail, uid: bt.uid, at: hk(bt) }); } break;
    case 'trap': var wk = E.work(G, h); if (!wk) break; if (wk.act) G.act.atk = 1; if (wk.id === 'door') tryDoor(G, h); else if (wk.k === 'work') work(G, h, wk); else disarm(G, h, wk.id); break;
    case 'free': G.act.atk = 1; need10(G, 'disarm', h, 'cage', 0, { on: m.on }); break;
    case 'roll': spend(G); if (m.w === 'carpet') { var rk = E.lying(G, 'carpet'), on = onTile(G, rk); delete G.tiles[rk].marker; G.tiles[m.at].marker = 'carpet'; ev('mark', { id: 'carpet', at: m.at, from: rk }); on.forEach(function (o) { shift(G, o, spot(G, m.at), 'jump'); }); fetch1(G, h); } else { G[m.w].at = m.at; ev('pawn', { w: m.w, at: m.at, n: G[m.w].n, h: h.i }); } break;
    case 'take': gain(G, h, G.toks[m.i]); break;
    case 'end': endHero(G); if (G.over) break; if (h.off === 'left') { acts(G); break; } G.todo.push({ k: 'folk' }, { k: 'edge', h: h.i, d: m.d, eye: m.eye }); break;
    case 'flip': flip(G); break;
    case 'face': G.pend = null; face(G); break;
    case 'buyoff': G.pend = null; if (m.p) spent(G, G.heroes[P.by], m.p); pay(G, m.p ? P.low : G.c.buy || 5, 1); G.encDis.push(G.card); if (G.c.sting) hurt(G, G.heroes[G.cur], 1, 'the wild magic'); ev('buyoff', { id: G.card }); G.todo.push({ k: 'encEnd' }); break;
    case 'ans': G.pend = null; t = G.todo[0]; if (P.k === 'pick') { t.v = m.v === undefined ? null : m.v; break; } h = G.heroes[P.who]; t && t.no === undefined && P.k === 'miss' && (t.no = []);
      if (P.k === 'miss') { if (m.v) { t.via = P.opt.id; t.no.push(P.opt.id); if (P.opt.id === 'charm') { dropItem(G, h, 'charm'); ev('used', { h: h.i, id: 'charm' }); } delete t.r; } else t.no.push(P.opt.id); }
      if (P.k === 'struck') t.use = m.v; if (P.k === 'fury') t.fury = m.v; if (P.k === 'loot') give(G, G.heroes[m.v], P.id); if (P.k === 'level' && m.v) { pay(G); level(G, G.heroes[P.who]); } if (P.k === 'daily') learn(G, G.heroes[P.who], m.v); if (P.k === 'boon' && m.v) { var bh = G.heroes[P.who]; G.boons.splice(G.boons.indexOf(P.id), 1); ev('boon', { id: P.id, h: P.who }); G.mons.filter(function (o) { return o.k === P.m && o.uid >= P.uid && o.uid < P.uid + (D.MON[P.m].trio ? 3 : 1); }).forEach(function (o) { G.mons.splice(G.mons.indexOf(o), 1); ev('gone', { uid: o.uid, why: 'boon' }); }); var bi = bh.cards.findIndex(function (c) { return c.k === P.m; }); if (bi >= 0) bh.cards.splice(bi, 1); G.monDis.push(P.m); judge(G); } break;
    case 'go': var q2 = G.q.shift(); if (q2) { if (q2.trap) trapAct(G, q2); else G.todo.push({ k: 'act', uid: q2.uid }); } G.todo.push({ k: 'more' }); break;
  }
  run(G); if (G.c.gauntlet && G.phase === 'hero' && !G.over) { E.AT.step(G); run(G); } return out; };
function work(G, h, w) { var k = hk(h); if (w.need) return need10(G, 'work', h, w.id, has(h, 'picks') ? 4 : 0, { need: w.need, at: k }); ev('work', { h: h.i, id: w.id, r: 0, need: 0, ok: true, at: k }); worked(G, h, w.id, k); }
function worked(G, h, id, k) { G.done++; if (id !== 'rift') { clear(G, k); if (D.E[id].to) mark(G, D.E[id].to, k); } var f = foeOf(G); if (G.c.sleeper && G.done >= G.c.n && f && f.sleep) { delete f.sleep; ev('wake', { k: f.k, uid: f.uid }); } if (G.c.dark && !f) { E.newFoe(G, G.c.foe, '0,0', G.c.hp); ev('wake', { k: G.c.foe }); } judge(G); }
function tryDoor(G, h) { var k = hk(h), t = G.tiles[k], K = t.token; if (K === 'lock' && t.seen) return need10(G, 'door', h, 'door', 0, { at: k }); ev('door', { h: h.i, at: k, k: K, r: 0, ok: K !== 'lock' }); if (K === 'lock') t.seen = 'lock'; else opened(G, k, h); }
function opened(G, k, h) { var t = G.tiles[k], side = t.shut; if (t.token === 'trap') G.heroes.forEach(function (o) { if (hk(o) === k && doorCells(G, k).some(function (c) { return c[0] === o.x && c[1] === o.y; })) hurt(G, o, 1, 'the trapped door'); }); delete t.shut; delete t.token; delete t.seen; memo.t = null; clear(G, k); if (t.sealed) { delete t.sealed; chamber(G, h, k, D.TILE[t.id].set); judge(G); } }
E.in = { ev: ev, d20: d20, spot: spot, spawn: spawn, shift: shift, hurt: hurt, cond: cond, edgeTile: edgeTile, openFrom: openFrom, loseItem: loseItem, drawItem: drawItem, give: give, flipUp: flipUp, atHero: atHero, vanish: vanish, askFor: askFor, legsOf: legsOf, stroll: stroll, closer: closer, up: up, far: far, hk: hk, nb: nb, free: free, away: away, ACT: ACT, kill: kill, win: win, lose: lose, rnd: rnd, shuffle: shuffle, onTile: onTile, heal: heal, lay: lay, fill: fill, beside: beside, token: token, learn: learn, closerTo: towards, clear: clear, bite: bite, beat: beat, landing: landing, rooms: rooms, folkMove: folkMove, isStart: isStart, mark: mark, gain: gain, floor: floor, feet: feet, folk: folk, dearer: dearer, pay: pay, pick: pick, run: run, quiet: function () { out = []; } };
if (typeof module !== 'undefined') { module.exports = E; require('./duskrules.js'); require('./mend.js'); } else root.HBE = E;
})(typeof window !== 'undefined' ? window : globalThis);
