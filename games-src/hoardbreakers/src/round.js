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
/* the rows of the paper: a true record, in the order it happened, one cause a row, the hearts left after each: {l: who, n: number, w: word, r: whom, t: tail, c: colour, s: how much it counts}. who = 'h0', 'm:viper', 'e:bolt', 'c:poison', 'i:salve', 'surge' */
R.rows = function (o) { var me = o.me, L = [], fell = {}, add = function (l, w, r, s, c, more) { var p = L[L.length - 1], q = Object.assign({ l: l ? [l] : [], w: w, r: r ? [r] : [], s: s, c: c || '' }, more); if (p && !q.n && p.w === q.w && String(p.l) === String(q.l) && String(p.r) === String(q.r)) return; L.push(q); }, H = function (i) { return 'h' + i; };
  o.news.forEach(function (z) { if (z.beat) fell[z.uid] = 1; });
  o.news.forEach(function (z) { var by = z.h === undefined || z.h === null ? '' : H(z.h), src = z.src, on = z.i === me;
    if (z.i !== undefined && z.n > 0) add(o.source(z.w), '', H(z.i), (z.hp <= 0 ? 100 : z.hp <= 2 ? 60 : on ? 40 : 30) + z.n, z.hp <= 2 ? 'bad low' : 'bad', { n: -z.n, t: z.n + z.hp + ' \u2192 ' + (z.hp <= 0 ? 'down!' : z.hp) });
    else if (z.i !== undefined && z.n < 0) add(src && src.surge ? 'surge' : src && src.item ? 'i:' + src.p : src && src.h !== undefined ? H(src.h) : '', '', H(z.i), 12, 'good', { n: -z.n, t: z.hp + z.n + ' \u2192 ' + z.hp });
    else if (z.cond) add(z.on ? o.source(z.by) || 'c:' + z.cond : 'c:' + z.cond, z.on ? o.cond[z.cond][0] + (on ? ': ' + o.brief[z.cond] : '') : 'is over', H(z.i), z.on ? on ? 45 : 20 : 8, z.on ? 'txt' : 'good');
    else if (z.curse) add('e:' + z.curse, z.on ? o.brief[z.curse] || 'lies on' : 'is over', H(z.i), z.on ? on ? 44 : 20 : 8, z.on ? 'txt' : 'good');
    else if (z.env) add('e:' + z.env, o.brief[z.env] || 'lies here now', '', 35, 'txt'); else if (z.lost) add(o.source(z.by) || 'i:' + z.lost, 'takes ' + o.item(z.lost) + ' from', by, 34, 'txt'); else if (z.paid) add('e:' + z.paid, 'sent away by', by, 26, 'txt', { t: 'experience paid' }); else if (z.lvl) add(by, 'is level 2 now', '', 15, 'good');
    else if (z.off && z.off !== 'left') add(z.by === undefined ? '' : H(z.by), z.by === undefined ? 'was away' : 'hid (' + z.off + '), out of reach for one round:', H(z.i), 36, 'txt'); else if (z.beat) { if (z.h !== me) add(by, by ? 'beat' : 'fell', 'm:' + z.beat, 18, 'good', { x: 1 }); } else if (z.hit) { if (by && z.h !== me && !fell[z.uid]) add(by, '', 'm:' + z.hit, 10, 'good', { n: -z.n }); }
    else if (z.come) { if (o.here(z.come)) add('m:' + z.come, 'is new here', '', 16); } else if (z.went) { if (o.near(z.uid)) add('m:' + z.went, 'came to', H(me), 11); } else if (z.miss) add(o.source(z.miss), 'missed', H(z.i), on ? 9 : 3, 'good'); else if (z.enc) add('e:' + z.enc, 'was turned over', '', 5); });
  return L.filter(function (r, i) { return r.w !== 'was turned over' || !L.some(function (q, j) { return j > i && String(q.l) === String(r.l); }); }); };   /* a card whose work is told in its own row needs no second one */
/* the n that count most, still in the order they happened */
R.best = function (L, n) { var k = L.slice().sort(function (a, b) { return b.s - a.s; }).slice(0, n); return L.filter(function (r) { return k.indexOf(r) >= 0; }); };
if (N) module.exports = R; else root.HBROUND = R;
})(typeof window !== 'undefined' ? window : globalThis);
