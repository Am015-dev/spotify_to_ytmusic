/* After End: what happened until my next move is cut into moments, the three that count most are shown, all others happen at once. Then the paper of my turn says it in pictures: who, on whom, how much. No drawing of its own; table.js plays the moments and hands over the pictures. */
(function (root) { 'use strict';
var N = typeof module !== 'undefined' && module.exports, R = {}, SMALL = /^(walk|go|roll|wound|die|xp|pay|tile|card|spawn|enc|skip|face|buyoff|acts|act|ray|token|coin|redraw|folk|froll|stuck|trap|mroll|hurt|heal|cond|save|curse|env|mark|unmark|disarm|nobody|loot|give|used|ready|stun|brace|on|pin|unpin|pawn|mine|hide|gone|img|ward|mend|pass|turn)$/, START = /^(tile|enc|act|turn|acts|roll|froll|used|surge|walk|room|time|folk|alarm|villain|wake)$/;
/* moments: [{ev:[..], s: how much it counts, own: before anybody else's turn}] */
R.cut = function (evs, me, isBoss) { var L = [], own = true;
  evs.forEach(function (e) { if (e.e === 'turn' && e.h !== me) own = false; if (!L.length || START.test(e.e)) L.push({ ev: [], s: 0, own: own }); var p = L[L.length - 1]; p.ev.push(e); });
  L.forEach(function (p, i) { p.i = i; var first = p.ev[0]; p.ev.forEach(function (e) { var mine = e.h === me, s = 0;
      if (e.e === 'hurt' && e.h < 10) s = e.down ? 100 : (mine ? 34 : 26) + 6 * e.n; else if (e.e === 'cond' && e.on) s = mine ? 30 : 16; else if (/^(villain|wake|over|left|taken|room)$/.test(e.e) || e.e === 'spawn' && isBoss(e.k)) s = 80; else if (/^(surge|lostitem|off|alarm|time|level|joins|learn|work)$/.test(e.e) || e.e === 'curse' && e.on) s = 45; else if (e.e === 'env' && e.id) s = 32; else if (e.e === 'die') s = 24; else if (e.e === 'heal') s = 8 + e.n; else if (e.e === 'wound') s = 9; else if (e.e === 'mroll' && mine) s = 12; else if (!SMALL.test(e.e)) s = 20;   /* the other boxes bring their own events: one that nobody knows here is worth a look */
      p.s = Math.max(p.s, s) + (p.s && s ? 1 : 0); });
    if (first.e === 'tile' && i === 0) p.s += 70;   /* the tile I opened myself */ else if (first.e === 'tile') p.s += 11; else if (first.e === 'enc' && p.own) p.s += 14; });
  return L; };
/* the n that count most, in the order they happened */
R.pick = function (L, n) { return L.filter(function (p) { return p.s >= 10; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, n).map(function (p) { return p.i; }).sort(function (a, b) { return a - b; }); };
/* the rows of the paper, the worst first: {l: [who], n: number or '', w: word, r: [whom], t: short tail, c: colour}. who = 'h0', 'm:viper', 'e:bolt', 'c:poison', 'i:salve', 'surge' */
R.rows = function (o) { var W = o.news, me = o.me, L = [], late = [], uniq = function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); };
  o.heroes.map(function (q) { var z = W.filter(function (e) { return e.i === q.i && e.n > 0; }); return { q: q, z: z, n: z.reduce(function (a, e) { return a + e.n; }, 0) }; }).filter(function (a) { return a.n; }).sort(function (a, b) { return (a.q.hp > 0) - (b.q.hp > 0) || (b.q.hp <= 2) - (a.q.hp <= 2) || (b.q.i === me) - (a.q.i === me) || b.n - a.n; })
    .forEach(function (a) { L.push({ l: uniq(a.z.map(function (e) { return o.source(e.w); })), n: -a.n, r: ['h' + a.q.i], t: a.q.hp <= 0 ? 'down!' : (a.q.hp <= 2 ? 'only ' : '') + a.q.hp + ' left', c: a.q.hp <= 2 ? 'bad low' : 'bad' }); });
  o.heroes.filter(function (q) { return q.i === me; }).forEach(function (q) { ['poison', 'daze', 'web', 'held'].forEach(function (c) { if (q[c]) (W.some(function (e) { return e.i === me && e.w === c; }) ? late : L).push({ l: ['c:' + c], w: o.brief[c], r: ['h' + q.i], c: 'txt' }); });   /* a row above tells already that it bit me */ q.curses.forEach(function (c) { if (o.brief[c]) L.push({ l: ['e:' + c], w: o.brief[c], r: ['h' + q.i], c: 'txt' }); }); });
  W.forEach(function (z) { if (z.env && z.env === o.env && o.brief[z.env]) L.push({ l: ['e:' + z.env], w: o.brief[z.env], r: [], c: 'txt' }); if (z.lost) L.push({ l: ['i:' + z.lost], w: 'is gone', r: ['h' + z.h], c: 'bad' }); if (z.off && z.off !== 'left') L.push({ l: ['h' + z.i], w: 'was away', r: [], c: '' }); });
  var beat = {}, hit = {}, come = [], went = [], miss = [];
  W.forEach(function (z) { if (z.beat) beat[z.uid] = 1; }); W.forEach(function (z) { var by = z.h === undefined || z.h === null ? '' : 'h' + z.h;
    if (z.beat && z.h !== me) L.push({ l: by ? [by] : [], w: 'beat', r: ['m:' + z.beat], c: 'good', x: 1 }); if (z.hit && by && z.h !== me && !beat[z.uid]) { var k = by + z.uid; if (hit[k]) hit[k].n -= z.n; else L.push(hit[k] = { l: [by], n: -z.n, r: ['m:' + z.hit], c: 'good' }); }
    if (z.come && o.here(z.come)) come.push('m:' + z.come); if (z.went && o.near(z.uid)) went.push('m:' + z.went); if (z.miss && z.i === me) miss.push(o.source(z.miss)); });
  come = uniq(come); went = uniq(went).filter(function (k) { return come.indexOf(k) < 0; }); miss = uniq(miss);
  if (come.length) L.push({ l: come, w: come.length > 1 ? 'are new here' : 'is new here', r: [], c: '' }); if (went.length) L.push({ l: went, w: 'came to', r: ['h' + me], c: '' }); if (miss.length) L.push({ l: miss, w: 'missed', r: ['h' + me], c: 'good' });
  o.heroes.forEach(function (q) { var z = W.filter(function (e) { return e.i === q.i && e.n < 0; }), n = z.reduce(function (a, e) { return a - e.n; }, 0); if (n) L.push({ l: uniq(z.map(function (e) { var s = e.src; return s && s.surge ? 'surge' : s && s.h !== undefined && s.h !== q.i ? 'h' + s.h : s && s.item ? 'i:' + s.p : ''; })), n: n, r: ['h' + q.i], t: q.hp + ' now', c: 'good' }); });
  o.heroes.forEach(function (q) { if (q.i !== me && q.hp > 0) ['poison', 'daze', 'web', 'held'].forEach(function (c) { if (q[c]) L.push({ l: ['c:' + c], w: 'lies on', r: ['h' + q.i], c: '' }); }); });
  return L.concat(late); };
if (N) module.exports = R; else root.HBROUND = R;
})(typeof window !== 'undefined' ? window : globalThis);
