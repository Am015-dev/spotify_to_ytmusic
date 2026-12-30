// ===================== turn.js: my turn by touching the things: what I hold (UI.sel), what it would do (preview), the one line over my hand,
// what is lit, taps and drags. UI.sel = {k:'row', h} | {k:'card', id, h?, n: payment, eggs: [[h,c]..]} =====================
function handIx(id) { return G.pl[UI.view].hand.indexOf(id); }
function onlyHab() { return G.q && G.q.h === 'play2' ? G.q.d.hab : null; }
function rowsFor(id) { return [0, 1, 2].filter(function (h) { return !!PP.playInfo(G, UI.view, id, h, onlyHab()); }); }
function overFor(id) { return PP.overSpots(G, G.pl[UI.view] ? UI.view : 0, id, onlyHab()); }   // birds of mine this card may be laid on
function canPlay(id) { return rowsFor(id).length > 0 || overFor(id).length > 0; }
function playOf(x) { if (x && x.k === 'card' && x.over != null) { var o = overFor(x.id).filter(function (y) { return y.h === x.h && y.c === x.over; })[0]; return o && handIx(x.id) >= 0 ? { pays: o.pays, eggs: 0, col: o.c } : null; } return x && x.k === 'card' && x.h != null && handIx(x.id) >= 0 ? PP.playInfo(G, UI.view, x.id, x.h, onlyHab()) : null; }
// what lies ready on the table before I confirm: a cube on a row, or a bird on a space
function preview() { var x = UI.sel; if (!x || !G || G.phase !== 'play' || UI.busy) return null; return x.k === 'row' ? { k: 'row', h: x.h } : playOf(x) ? { k: 'card', h: x.h, id: x.id, over: x.over } : null; }
function payNow() { var i = playOf(UI.sel); return i && !UI.busy ? i.pays[UI.sel.n % i.pays.length] : null; }
function holdCard(id, h) {
  var r = rowsFor(id), x = { k: 'card', id: id, n: 0, eggs: [] };
  if (h != null && r.indexOf(h) >= 0) x.h = h; else if (r.length === 1 && !overFor(id).length) x.h = r[0];
  UI.sel = x; if (x.h != null) x.eggs = PP.eggSources(G.pl[UI.view], playOf(x).eggs) || [];
}
function roomFor(p) { return PP.birds(p).reduce(function (a, x) { return a + Math.max(0, x.b.e - x.s.eggs); }, 0); }
// why a bird stays in my hand, and what helps
function whyCant(id) {
  var b = B[id], p = G.pl[UI.view], l = lacks(p, b);
  var room = [0, 1, 2].filter(function (h) { return b.h.indexOf(HABC[h]) >= 0 && p.board[h].length < 5; });
  if (!room.length) return 'No free space where it can live.';
  if (l.length && !PP.payOptions(PP.purse(p), b.c).length) return 'It needs ' + l.map(function (c) { return c === '*' ? '1 food' : c.split('|').join(' or '); }).join(' and ') + '. The forest row gives food.';
  return 'Its space costs ' + pl(Math.min.apply(null, room.map(function (h) { return PP.EGGCOST[p.board[h].length]; })), 'egg') + '. The grassland row lays eggs.';
}
function slotWhy(id, h) {
  var p = G.pl[UI.view], b = B[id], n = p.board[h].length;
  if (b.h.indexOf('FGW'[h]) < 0) return 'Lives in the ' + b.h.split('').map(function (x) { return HABW[x].toLowerCase(); }).join(' or ');
  if (n >= 5) return 'That row is full';
  var ec = PP.slotCost(n); if (PP.eggsOn(p) < ec) return 'Costs ' + pl(ec, 'egg') + ' from your nests';
  return 'Not enough food';
}

// ---------------- the one line: what to do now, and its buttons. Always here, directly above my hand.
function mvBtn(m, label, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="mv" data-m="' + esc(JSON.stringify(m)) + '">' + label + '</button>'; }
function aBtn(a, label, cls, more) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="' + a + '" ' + (more || '') + '>' + label + '</button>'; }
function foodIcons(pay) { return PP.PURSE.map(function (f) { return new Array((pay[f] || 0) + 1).join(foodIcon(f === 'nectar' && !PP.hasNec(G) ? 'any' : f)); }).join('') + new Array((pay.cards || 0) + 1).join('<i class="cardback"></i>'); }
// a question about my hand or my birds is first answered in the line (yes, or no thanks); then the cards or birds light up. UI.give = the question I said yes to
function gate(Q) { return !Q || UI.give === Q ? null : Q.h === 'pwTuck' || Q.h === 'bonus' && Q.d.kind === 'card' ? 'Choose a card' : Q.h === 'pwTrade' || Q.h === 'bonus' && Q.d.kind !== 'food' ? 'Choose a bird' : null; }
function lineDice(ok) { return isPhone() ? [0, 1, 2, 3, 4].map(function (i) { var d = UI.dice[i]; return d && ok(dieAt(i)) ? '<button type="button" class="btn sm pay dl" data-a="die" data-p="' + i + '" aria-label="' + foodName(d) + ' die">' + foodIcon(d) + '</button>' : ''; }).join('') : ''; }   // phone: the dice come down into the line
function lineNow() {   // {t: text, b: buttons}
  if (G.phase === 'over') return { t: 'The year is over.', b: '' };
  if (UI.cap) return { t: UI.cap, b: UI.capB || '' };
  if (UI.rvOn && !myTurn()) return { t: G.pl[UI.rv].name + ' plays now. Then it is your turn.', b: '' };
  if (!myTurn()) { var who = G.phase === 'play' ? PP.sideToAct(G) : -1; return { t: who >= 0 && who !== UI.view ? G.pl[who].name + ' plays now. Then it is your turn.' : '', b: '' }; }
  var Q = G.q, p = G.pl[UI.view], x = UI.sel, undo = UI.undo.length ? aBtn('undo', 'Undo') : '';
  if (UI.gsDie != null) return { t: 'This die is ' + foodName(G.feeder[UI.gsDie]) + '. Which one?', b: PP.dieFoods(G.feeder[UI.gsDie]).map(function (f) { return mvBtn({ t: 'die', i: UI.gsDie, f: f }, foodIcon(f) + cap1(f)); }).join('') + aBtn('cancel', 'Back') };
  if (x && x.k === 'row' && !Q) {
    var n = PP.rowYield(p, x.h, G), brown = p.board[x.h].filter(function (s) { return !s.fill && PP.power(s.id).col === 'brown'; }).length, room = roomFor(p), t;
    t = x.h === 0 ? 'Take ' + n.n + ' food' : x.h === 1 ? (room ? 'Lay ' + pl(Math.min(n.n, room), 'egg') + ' on your birds' : 'No nest has room for an egg: pick another row') : 'Take ' + pl(n.n, 'bird card');
    if (brown) t += brown === 1 ? ', then 1 bird uses its power' : ', then ' + brown + ' birds use their power';
    var idle = x.h === 1 && !room && !brown; return { t: t + '.', b: aBtn('go', idle ? 'Use it anyway' : 'Use the ' + HABN[x.h], idle ? '' : 'pri') + aBtn('cancel', 'Cancel') };
  }
  if (x && x.k === 'card') {
    var b = B[x.id], inf = playOf(x), rs = rowsFor(x.id);
    var ov = overFor(x.id);
    if (!rs.length && !ov.length) return { t: whyCant(x.id), b: aBtn('read', 'Read card') + aBtn('cancel', 'Back') };
    var tight = isPhone() && rs.length + ov.length > 1, no = aBtn('cancel', tight ? '✕' : 'Cancel', '', 'aria-label="Cancel"'), rd = aBtn('read', tight ? '?' : 'Read card', '', 'aria-label="Read card"');
    if (!inf) return { t: 'Where shall ' + b.n + ' live?', b: rs.map(function (h) { var c = PP.slotCost(p.board[h].length); return aBtn('put', cap1(HABN[h]) + (c ? ' ' + c + eggIcon() : ''), 'pri', 'data-h="' + h + '"'); }).join('') +
      ov.map(function (o) { return aBtn('put', 'On ' + esc(B[p.board[o.h][o.c].id].n.split(' ').pop()), '', 'data-h="' + o.h + '" data-c="' + o.c + '" data-over="1"'); }).join('') + no + rd };
    var pay = inf.pays[x.n % inf.pays.length], alone = b.pw === 'wPlay' && !G.q && !G.pl[UI.view].hand.some(function (id) { return id !== x.id && rowsFor(id).indexOf(b.x[0] === '*' ? x.h : 'FGW'.indexOf(b.x[0])) >= 0; }), sum = function (y) { return PP.PURSE.reduce(function (a, f) { return a + (y[f] || 0); }, y.cards || 0); }, few = sum(inf.pays[0]);
    var np = inf.pays.length, now = x.n % np, ways = inf.pays.map(function (y, j) { return j; }).filter(function (j) { return j !== now && (x.all || sum(inf.pays[j]) === few || inf.pays[j].cards); }).sort(function (a, c) { return (a - now + np) % np - (c - now + np) % np; });
    if (ways.length > 4) ways = ways.slice(0, 4).sort(function (a, c) { return a - c; }); else ways.sort(function (a, c) { return a - c; });   // more than 4: the next 4, so touching one shows others
    var other = ways.map(function (j) { var y = inf.pays[j]; return aBtn('payset', foodIcons(y), 'sm pay', 'data-k="' + j + '" aria-label="Pay with ' + PP.PURSE.filter(function (f) { return y[f]; }).map(function (f) { return y[f] + ' ' + f; }).concat(y.cards ? [y.cards + ' hand cards'] : []).join(', ') + ' instead"'); }).join('');
    if (!x.all && inf.pays.some(function (y) { return sum(y) > few; })) other += aBtn('paymore', 'Pay with 2 for 1', 'sm');
    return { t: 'Play ' + b.n + (inf.eggs && other ? '' : ' for ' + pl(b.p, 'point')) + (x.over != null ? '. ' + B[p.board[x.h][x.over].id].n + ' goes under it.' : inf.eggs ? '. Another egg? Touch that bird.' : other ? '. Or pay with:' : '. The lifted food pays.') + (alone ? ' No second bird can follow.' : ''),
      b: aBtn('go', 'Play it: ' + (foodIcons(pay) || 'free') + (inf.eggs ? ' + ' + inf.eggs + eggIcon() : ''), 'pri') + aBtn('cancel', 'Cancel') + other + aBtn('read', 'Read card', 'laptop') };
  }
  var sp = PP.validMoves(G, UI.view).filter(function (m) { return m.t === 'spare'; }).map(function (m) { return mvBtn(m, '<i class="tk">' + tokenSVG(UI.view) + '</i>' + (m.w ? 'New birds' : 'New dice'), 'sm'); }).join('');
  var did = isPhone() && humans().length === 1 && UI.last && UI.last.sum;
  if (!Q) return { t: (did ? did + ' Your turn: touch a row or a bird.' : 'Your turn: touch a row to use it, or a bird to play it.') + (isPhone() && p.hand.length > 2 ? ' ' + p.hand.length + ' birds: swipe.' : ''), b: aBtn('plan', 'A plan?') + sp };
  var q = qLine(Q, p); q.b += sp + undo; return q;
}
function qLine(Q, p) {
  if (Q.h === 'x') return xLine(Q);
  if (UI.give === Q) return { t: Q.h === 'pwTrade' ? 'Pay an egg for ' + (Q.d.k === 'eggFood' ? Q.d.n + ' food' : '2 cards') + ': touch the bird that gives it.' : Q.d.kind === 'egg' ? 'Pay 1 egg for 1 more card: touch the bird that gives it.' : Q.h === 'pwTuck' ? 'Tuck a card for 1 point: touch it.' : 'Give a card, get 1 more ' + (Q.d.act === 1 ? 'egg' : 'food') + ': touch the card.', b: aBtn('ungive', 'Back') };
  var n = Q.d && Q.d.n, me = UI.view, more = mvBtn({ t: 'done' }, 'No more', 'sm'), bn = Q.d && Q.d.h != null && p.board[Q.d.h] && p.board[Q.d.h][Q.d.c] ? B[p.board[Q.d.h][Q.d.c].id] : Q.d && B[Q.d.id], nm = bn ? bn.n + ': ' : '', pk = bn && PP.power(Q.d.as || bn.id), skip = mvBtn({ t: 'skip' }, 'No, thanks');
  switch (Q.h) {
    case 'hum': return humLine(); case 'step': return stepLine();
    case 'mark': return { t: markLine(), b: mvBtn({ t: 'mark', i: -1 }, 'Keep it for later') };
    case 'die': return { t: (Q.d.src === 'share' ? 'Everyone takes 1 food: touch your die' : 'Take ' + n + ' food: touch a die') + '.', b: lineDice(function () { return true; }) + (PP.allSame(G) ? mvBtn({ t: 'reroll' }, 'Throw all 5 again') : '') + more };
    case 'egg': return { t: (Q.d.nest ? nm + 'lay 1 egg on a ' + NESTW[Q.d.nest] + ' nest.' : Q.d.only ? nm + 'lay 1 egg on a lit bird.' : 'Lay ' + pl(n, 'egg') + ': touch a lit bird.'), b: (n >= 2 ? aBtn('eggall', 'Lay all ' + n + ' for me') : '') + more };
    case 'draw': return { t: 'Take ' + pl(n, 'card') + ': touch a bird below, or the deck.', b: more };
    case 'renew': return { t: 'Pay 1 food first for ' + (Q.d.h ? '3 new birds for sale?' : 'a new throw of all 5 dice?'), b: PP.PURSE.filter(function (f) { return p.food[f]; }).map(function (f) { return mvBtn({ t: 'renew', f: f }, foodIcon(f), 'sm pay'); }).join('') + skip };
    case 'bonus': return Q.d.kind === 'card' ? { t: 'Give a card for 1 more food?', b: aBtn('give', gate(Q), 'pri') + mvBtn({ t: 'bonus', yes: false }, 'No, thanks') } : Q.d.kind === 'food' ? { t: Q.d.also ? 'Give a food or a card for 1 more egg?' : 'Pay 1 food for 1 more egg?', b: PP.PURSE.filter(function (f) { return p.food[f]; }).map(function (f) { return mvBtn({ t: 'bonus', yes: true, f: f }, foodIcon(f), 'sm pay'); }).join('') + (Q.d.also ? aBtn('give', 'A card') : '') + mvBtn({ t: 'bonus', yes: false }, 'No, thanks') } :
      { t: 'Give 1 egg' + (Q.d.nec ? ' or 1 nectar' : '') + ' for 1 more card?', b: (PP.eggsOn(p) ? aBtn('give', gate(Q), 'pri') : '') + (Q.d.nec ? mvBtn({ t: 'bonus', yes: true, f: 'nectar' }, foodIcon('nectar'), 'sm pay') : '') + mvBtn({ t: 'bonus', yes: false }, 'No, thanks') };
    case 'pwTuck': return { t: nm + 'tuck a hand card for 1 point' + ({ tuckEgg: ' and 1 egg', tuckDraw: ' and 1 new card', tuckFood: ' and 1 food' }[Q.d.k] || '') + '?', b: aBtn('give', gate(Q), 'pri') + skip };
    case 'toss': return { t: 'Touch a hand card to put it away.', b: '' };
    case 'pwTrade': return { t: nm + (Q.d.k === 'eggFood' ? 'pay an egg for ' + Q.d.n + ' food?' : 'pay an egg for 2 cards?'), b: aBtn('give', gate(Q), 'pri') + skip };
    case 'pwMay': if (Q.d.good) return { t: nm + shortPower((Q.d.t && Q.d.t.as) || Q.d.id).txt.replace(/^when a rival [^,]*, /, ''), b: mvBtn({ t: 'use' }, 'Use it', 'pri') + (pk && pk.col === 'brown' ? mvBtn({ t: 'useall' }, 'Use all', 'sm') : '') + skip };
      return { t: nm + (Q.d.k === 'payTuck' ? 'pay 1 ' + pk.x[0] + ' to tuck 2 cards, 2 points?' : Q.d.k === 'fewest' ? 'use it? A rival has as few birds there.' : Q.d.k === 'layAll' ? 'everyone lays 1 egg, you lay 2. Use it?' : (Q.d.k === 'allFood' ? 'everyone gets 1 ' + pk.x[0] + '. Use it?' : Q.d.k === 'allDraw' ? 'everyone draws 1 card. Use it?' : 'others gain too. Use it?')), b: mvBtn({ t: 'use' }, 'Use it', 'pri') + skip };
    case 'pwStore': return { t: nm + 'store the ' + Q.d.f + ' here, or keep it to spend?', b: mvBtn({ t: 'store' }, 'Store it: 1 point', 'pri') + mvBtn({ t: 'keepf' }, 'Keep ' + foodIcon(Q.d.f)) };
    case 'pwGive': return { t: nm + 'swap which food?', b: PP.PURSE.filter(function (f) { return p.food[f]; }).map(function (f) { return mvBtn({ t: 'give', f: f }, foodIcon(f), 'sm pay'); }).join('') + skip };
    case 'pwGain': return { t: nm + 'take which food?', b: Q.d.opts.map(function (f) { return mvBtn({ t: 'gain', f: f }, foodIcon(f) + '<em>' + cap1(f) + '</em>', 'sm pay'); }).join('') };
    case 'pwStart': return { t: nm + 'who takes a die first?', b: PP.validMoves(G, me).filter(function (m) { return m.t === 'start'; }).map(function (m) { return mvBtn(m, m.s === me ? 'Me first' : esc(G.pl[m.s].name) + ' first'); }).join('') + skip };
    case 'pwMove': return { t: nm + 'move it? Touch a lit space.', b: mvBtn({ t: 'skip' }, 'Stay here') };
    case 'pwCopy': return { t: nm + 'touch a lit bird to use its power again.', b: skip };
    case 'pwPick': return { t: nm + 'keep one card.', b: '' };
    case 'bonusPick': return { t: 'Keep one bonus card.', b: '' };
    case 'play2': return { t: 'You may play another bird' + (Q.d.hab == null ? '' : ' in your ' + HABN[Q.d.hab]) + (Q.d.off ? ', for ' + (Q.d.off > 2 ? 'no eggs' : '1 egg less') : Q.d.less ? ', for 1 ' + Q.d.less + ' less' : '') + (Q.d.col != null ? ' in column ' + (Q.d.col + 1) : '') + (Q.d.free ? ', for free' : '') + '.', b: Q.d.must ? '' : skip };
  }
  return { t: '', b: '' };
}
// a question of a box power: what can be touched is lit, the rest are buttons
function xLine(Q) {
  var b = B[Q.d.id], own = Q.d.t && Q.d.t.seat !== UI.view, on = {};
  var w = b && /^(tuckSmall|trayHunt)$/.test(b.pw) && /^tuck which/.test(Q.d.txt) ? ' Wings under ' + b.x[0] + ' cm.' : '';
  return { t: (b ? b.n + ': ' : '') + Q.d.txt + w, b: lineDice(function (d) { return Q.d.opts.some(function (o) { return o.d === d; }); }) + Q.d.opts.map(function (o, i) {
    var lab = o.no ? o.w : o.w ? o.w : o.f ? foodIcon(o.f) + '<em>' + cap1(o.f) + '</em>' : o.s != null ? (o.s === UI.view ? 'Me' : esc(G.pl[o.s].name)) : o.r != null ? cap1(HABN[o.r]) : '';
    if (!lab || on[lab]) return ''; on[lab] = 1; return mvBtn({ t: 'x', n: i }, lab, o.no ? '' : o.f ? 'sm pay' : 'pri'); }).join('') };
}
function xPick(Q) {   // cards shown for this question only: birds, or bonus cards
  var z = Q.d.opts.map(function (o, i) { return { o: o, i: i }; }).filter(function (y) { return (y.o.id && y.o.z) || y.o.b; }), tk = {}; if (!z.length) return '';
  z.forEach(function (y) { if (y.o.tk) tk[y.o.id] = y.i; });
  return z.filter(function (y) { return !y.o.tk; }).map(function (y) {
    var m = 'data-a="mv" data-m="' + esc(JSON.stringify({ t: 'x', n: y.i })) + '"'; if (y.o.b) { var bc = PP.BON[y.o.b]; return '<button type="button" class="bon" ' + m + '><b>' + esc(bc.n) + '</b><span>' + esc(bc.txt) + '</span><span>' + bonusTiers(bc) + '</span><u>You have ' + PP.bonusScore(G.pl[UI.view], y.o.b).n + '</u></button>'; }
    return birdHTML(y.o.id, m, '', tk[y.o.id] != null ? '<span class="tk2">' + mvBtn({ t: 'x', n: y.i }, 'Keep', 'sm') + mvBtn({ t: 'x', n: tk[y.o.id] }, 'Tuck', 'sm') + '</span>' : ''); }).join('');
}
function drawLine() {
  var l = lineNow(), Q = myTurn() && G.q;
  setH($('#line'), '<span class="lt' + (l.t.length > 80 ? ' long' : '') + '" role="status" aria-live="polite">' + esc(l.t) + '</span><span class="lb">' + l.b + '</span>');
  $('#line').classList.toggle('mine', myTurn());
  // two cards to choose from (a bonus card, a turned-up bird) are laid over my hand, never over a mat
  setH($('#pick'), !Q ? '' : Q.h === 'x' ? xPick(Q) : Q.h === 'bonusPick' ? Q.d.opts.map(function (id, i) { var bc = PP.BON[id]; return '<button type="button" class="bon" data-a="mv" data-m="' + esc(JSON.stringify({ t: 'pickb', i: i })) + '"><b>' + esc(bc.n) + '</b><span>' + esc(bc.txt) + '</span><span>' + bonusTiers(bc) + '</span><u>You have ' + PP.bonusScore(G.pl[UI.view], id).n + '</u></button>'; }).join('') :
    Q.h === 'pwPick' ? Q.d.opts.map(function (id, i) { return birdHTML(id, 'data-a="mv" data-m="' + esc(JSON.stringify({ t: 'pick', i: i })) + '"'); }).join('') : '');
  if (Q && isPhone() && !$('#pick').firstChild && (Q.h === 'draw' || Q.h === 'x' && Q.d.opts.some(function (o) { return o.id && o.y != null; }))) setH($('#pick'), shopHTML(S()));   // phone: the birds for sale come down under the line
  $('#pick').hidden = !$('#pick').firstChild;
}

// ---------------- what I may touch now is lit; the rest stays as it is
function idleRow(h) { var p = G.pl[UI.view]; return h === 1 && !roomFor(p) && !p.board[1].some(function (s) { return !s.fill && PP.power(s.id).col === 'brown'; }); }   // the grassland with nothing to give
function lightUp(s) {
  $$('#tb [data-legal]').forEach(function (e) { e.removeAttribute('data-legal'); }); $$('#tb .using').forEach(function (e) { e.classList.remove('using'); });
  if (!myTurn()) return;
  var Q = G.q, x = UI.sel, add = function (sel) { $$(sel).forEach(function (e) { e.setAttribute('data-legal', ''); }); }, may = function (sel) { $$(sel).forEach(function (e) { e.classList.add('may'); }); }, ph = isPhone();
  var die = function (i) { add((ph ? '#line .dl' : '#fdr .die') + '[data-p="' + i + '"]'); }, shop = ph ? '#pick' : '#shop';
  $$('#tb .may').forEach(function (e) { e.classList.remove('may'); }); $('#tb').classList.toggle('idle', !Q && !x);
  if (UI.gsDie != null) return;
  if (x && x.k === 'row' && !Q) { $('#mat .mr[data-h="' + x.h + '"]').classList.add('using'); return; }   // the answer stands in the line; the row can still be touched again
  if (x && x.k === 'card') { overFor(x.id).forEach(function (o) { may('#mat .pc[data-h="' + o.h + '"][data-c="' + o.c + '"]'); }); rowsFor(x.id).forEach(function (h) { var c = G.pl[UI.view].board[h].length; may('#mat .cell[data-h="' + h + '"][data-c="' + c + '"]>*'); }); return; }
  if (!Q) { PP.validMoves(G, UI.view).forEach(function (m) { if (m.t === 'act' && !idleRow(ACTS.indexOf(m.a))) add('#mat .mhd[data-h="' + ACTS.indexOf(m.a) + '"]'); }); add('#hand .bird.can'); return; }
  add('#pick:not(:has(.deck))>.bird,#pick>.bon'); if (gate(Q)) return;
  if (Q.h === 'hum' || Q.h === 'step') { lightHum(add); return; }
  if (Q.h === 'mark') { Q.d.opts.forEach(function (i) { add((isPhone() ? '#mapbig' : '#goals') + ' .ms[data-i="' + i + '"]'); }); return; }
  if (Q.h === 'x') { Q.d.opts.forEach(function (o) {
    if (o.id && o.y != null) add(shop + ' .bird[data-i="' + o.y + '"]'); else if (o.id && o.i != null) add('#hand .bird[data-id="' + o.id + '"]'); else if (o.h != null) add('#mat .pc[data-h="' + o.h + '"][data-c="' + o.c + '"]'); else if (o.d != null) die(placeOf(o.d)); else if (o.r != null) add('#mat .mhd[data-h="' + o.r + '"]');
  }); return; }
  PP.validMoves(G, UI.view).forEach(function (m) {
    if (m.t === 'die') { for (var i = 0, k = -1; i < 5; i++) if (UI.dice[i] && ++k === m.i) die(i); }
    if (m.t === 'egg' || m.t === 'trade' || (m.t === 'bonus' && m.h != null && UI.give === Q)) add('#mat .pc[data-h="' + m.h + '"][data-c="' + m.c + '"]');
    if (m.t === 'tray') add(shop + ' .bird[data-i="' + m.i + '"]');
    if (m.t === 'deck') add(shop + ' .deck');
    if (m.t === 'tuck' || m.t === 'toss' || (m.t === 'bonus' && m.i != null && UI.give === Q)) add('#hand .bird');
    if (m.t === 'play') add('#hand .bird.can');
    if (m.t === 'move') add('#mat .cell[data-h="' + m.h + '"][data-c="' + G.pl[UI.view].board[m.h].length + '"]>*');
    if (m.t === 'copy') add('#mat .pc[data-h="' + Q.d.h + '"][data-c="' + Q.d.opts[m.i].c + '"]');
  });
}

// ---------------- a plan for this turn, only when I ask: the computer's own choice, in words
function planNow() {
  if (!myTurn()) return; var m = null, why = '';
  var first = UI.mode === 'first' && !G.q && PP.validMoves(G, UI.view).filter(function (y) { return y.t === 'play' && y.over == null; }).sort(function (a, c) { return B[G.pl[UI.view].hand[c.i]].p - B[G.pl[UI.view].hand[a.i]].p; })[0];   // the lesson starts with playing a bird
  try { m = first || PPAI.hint(G, UI.view); why = first ? 'It scores ' + pl(B[G.pl[UI.view].hand[m.i]].p, 'point') + ' and stays on your mat.' : PPAI.why(G, UI.view, m); } catch (e) { }
  if (!m) return;
  var t = m.t === 'act' ? 'Use the ' + HABN[ACTS.indexOf(m.a)] : m.t === 'play' ? 'Play ' + B[G.pl[UI.view].hand[m.i]].n + ' in the ' + HABN[m.h] : 'One way';
  var at = m.t === 'act' ? '#mat .mhd[data-h="' + ACTS.indexOf(m.a) + '"]' : m.t === 'play' ? '#hand .bird[data-id="' + G.pl[UI.view].hand[m.i] + '"]' : m.t === 'die' ? '#fdr' : m.t === 'tray' ? '#shop .bird[data-i="' + m.i + '"]' : m.t === 'egg' ? '#mat .pc[data-h="' + m.h + '"][data-c="' + m.c + '"]' : '#line';
  tip($(at), 'A plan: ' + t.charAt(0).toLowerCase() + t.slice(1) + '.' + (why ? ' ' + why : ''), 'plan');
}

// ---------------- taps
function nope(el, word) {   // a short sideways shake and a few words where I touched
  if (!el) return; sfx('tap'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); setTimeout(function () { el.classList.remove('nope'); }, 420);
  var d = document.createElement('div'); d.className = 'nopefx'; d.textContent = word; d.setAttribute('data-volatile', ''); d.setAttribute('role', 'status'); document.body.appendChild(d);
  var r = el.getBoundingClientRect(), w = d.offsetWidth; d.style.left = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px'; d.style.top = Math.max(4, r.top + 4) + 'px'; setTimeout(function () { dropEl(d); }, 1600);
}
function qWhy(Q) { return { die: 'Take a die first', egg: 'Lay the egg on a lit bird', draw: 'Take a card first', pwTuck: 'Touch a hand card', toss: 'Touch a hand card', x: 'Choose one of the lit things', pwTrade: 'Touch a bird with an egg' }[Q.h] || 'Answer the line first'; }
try { document.body.onclick = function () { }; } catch (e) { }   // iOS Safari sends no click to a plain div when the only handler is on document
document.addEventListener('click', function (e) {   // while something plays, a tap ends the step on screen; "Skip" plays the rest fast
  if (!UI.wake || !e.target.closest || e.target.closest('.gx-bar,.gx-drawer,#pop,.tip,[data-a="undo"],[data-a="tab"]')) return;
  if (e.target.closest('[data-a="skiprv"]')) UI.speed = 25;
  UI.wake();
}, true);
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a]'); if (!t || UI.dragged) return;
  var a = t.dataset.a, h = +t.dataset.h, c = +t.dataset.c, i = +t.dataset.i, id = t.dataset.id;
  if (a === 'popx') { $('#pop').hidden = true; return; }
  if (!G) return;
  if (touchHum(a, t)) return;
  if (a === 'mapup') { UI.mapUp = false; mapSheet(); return; }
  if (a === 'mark') { var mo = markOpts(), mi = +t.dataset.i; if (mo && mo.indexOf(mi) >= 0) { human({ t: 'mark', i: mi }); return; } if (isPhone() && !t.closest('#mapbig')) { UI.mapUp = true; mapSheet(); return; } nope(t, mo ? 'It does not fit this bird' : cap1(HABN['FGW'.indexOf(PP.PMAP[mi][0])]) + ': ' + (MARKW[PP.PMAP[mi][1]] || PP.PMAP[mi][1])); return; }
  if (a === 'tab') { UI.tab = t.dataset.t; UI.need = null; document.body.dataset.tab = UI.tab; $$('#tabs button').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); return; }
  if (a === 'rvtab') { UI.rv = +t.dataset.s; $('#rvl')._h = null; drawRivals(S()); if (isPhone()) openOpp(UI.rv); return; }
  if (a === 'oppb') { var s0 = S(), ob = id ? null : s0.pl[+t.dataset.s].board[h][c]; if (id || ob) showCard(id || ob.id, ob); return; }
  if (a === 'skiprv') return;
  if (a === 'mysc') { showScore(); return; }
  if (a === 'heap') { nope(t, 'One cube is one turn'); return; }
  if (a === 'ebox') { nope(t, 'Each egg in a nest is 1 point'); return; }
  if (a === 'fd') { nope(t, cap1(t.dataset.f) + ' pays for birds. Any 2 food count as 1.'); return; }
  if (a === 'phead') { nope(t, 'Cubes used to play birds'); return; }
  if (a === 'undo') { undoMove(); return; }
  if (a === 'again') { replayRival(); return; }
  var mine = myTurn(), Q = G.q, p = G.pl[UI.view], x = UI.sel;
  // a tap at the end of a question that lands again on the same place within a blink is the same tap
  var lt = UI.lastTap || { t: 0 }; UI.lastTap = { t: Date.now(), x: e.clientX, y: e.clientY };
  if (e.isTrusted && Date.now() - (UI.qT || 0) < 250 && Date.now() - lt.t < 350 && Math.abs(e.clientX - lt.x) < 36 && Math.abs(e.clientY - lt.y) < 36) return;
  sfx('tap');
  if (!mine) {   // not my turn: a tap just reads the card
    if (a === 'bird') { var st = S().pl[UI.view].board[h][c]; if (st) showCard(st.id, st); } else if (a === 'hand') showCard(id); else if (a === 'tray' && S().tray[i]) showCard(S().tray[i]); return;
  }
  if (a === 'plan') { planNow(); return; }
  if (a === 'read') { if (x && x.id) showCard(x.id); return; }
  if (a === 'cancel') { UI.sel = null; UI.gsDie = null; render(); return; }
  if (a === 'mv') { UI.gsDie = null; human(JSON.parse(t.dataset.m)); return; }
  if (a === 'go') { go(); return; }
  if (a === 'give' || a === 'ungive') { UI.give = a === 'give' ? Q : null; render(); return; }
  if (a === 'humrow') { UI.humRow = h; render(); return; }
  if (a === 'put') { if (t.dataset.over) UI.sel = { k: 'card', id: x.id, n: 0, eggs: [], h: h, over: c }; else holdCard(x.id, h); render(); return; }
  if (a === 'payset') { x.n = +t.dataset.k; render(); return; }
  if (a === 'paymore') { x.all = 1; render(); return; }
  if (a === 'eggall') { UI.eggAll = true; var m1 = eggPick(); if (m1) human(m1); return; }
  if (!Q || Q.h === 'play2') {
    if (a === 'hand') { if (x && x.id === id) { UI.sel = null; render(); return; } if (Q && !canPlay(id)) { nope(t, 'Not in this row, or too dear'); return; } holdCard(id); render(); return; }
    if (x && x.k === 'card' && (a === 'row' || a === 'slot' || a === 'bird')) {
      var inf = playOf(x), ov = a === 'bird' && overFor(x.id).filter(function (o) { return o.h === h && o.c === c; })[0];
      if (ov) { if (x.over === c && x.h === h) { go(); return; } UI.sel = { k: 'card', id: x.id, n: 0, eggs: [], h: h, over: c }; render(); return; }
      if (a === 'bird' && inf && inf.eggs) { payEgg(t, h, c, inf); render(); return; }
      if (inf && x.h === h && a !== 'bird') { go(); return; }
      if (rowsFor(x.id).indexOf(h) < 0) { nope(t, slotWhy(x.id, h)); return; }
      holdCard(x.id, h); render(); return;
    }
    if (!Q && (a === 'row' || a === 'slot')) { if (x && x.h === h) { go(); return; } UI.sel = { k: 'row', h: h }; render(); return; }
    if (a === 'bird') { showCard(p.board[h][c].id, p.board[h][c]); return; }
    if (a === 'tray') { showCard(G.tray[i], null, '<span class="hw">The wetland row takes birds from here.</span>'); return; }
    if (a === 'deck') { nope(t, 'The wetland row takes cards'); return; }
    if (a === 'die') { nope(t, 'The forest row takes food'); return; }
    return;
  }
  var legal = PP.validMoves(G, UI.view), pick = function (f) { return legal.filter(f)[0]; }, m = null;
  if (Q.h === 'x') { var xi = Q.d.opts.findIndex(function (o) { return a === 'die' ? o.d === dieAt(+t.dataset.p) : a === 'bird' ? o.h === h && o.c === c : a === 'tray' ? o.id && o.y === i : a === 'hand' ? o.i != null && o.id === id : a === 'row' ? o.r === h : a === 'fd' ? o.f === t.dataset.f : false; }); if (xi >= 0) { human({ t: 'x', n: xi }); return; } }
  if (a === 'die' && Q.h === 'die') { i = dieAt(+t.dataset.p); if (PP.dieFoods(G.feeder[i]).length > 1) { UI.gsDie = i; render(); return; } m = pick(function (y) { return y.t === 'die' && y.i === i; }); }
  if (a === 'bird') m = pick(function (y) { return (y.t === 'egg' || y.t === 'trade' || (y.t === 'bonus' && y.yes)) && y.h === h && y.c === c || y.t === 'copy' && Q.d.h === h && Q.d.opts[y.i].c === c; });
  if (a === 'tray') m = pick(function (y) { return y.t === 'tray' && y.i === i; });
  if (a === 'deck') m = pick(function (y) { return y.t === 'deck'; });
  if (a === 'hand') m = pick(function (y) { return (y.t === 'tuck' || y.t === 'toss' || (y.t === 'bonus' && y.yes)) && y.i === handIx(id); });
  if (a === 'slot') m = pick(function (y) { return y.t === 'move' && y.h === h; });
  if (!m) { nope(t, a === 'bird' && Q.h === 'egg' && p.board[h][c].eggs >= B[p.board[h][c].id].e ? 'Nest full' : qWhy(Q)); return; }
  human(m);
});
document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role=button][data-a]')) { e.preventDefault(); e.target.click(); } });
$('#pop').addEventListener('click', function (e) { if (!e.target.closest('.card') && Date.now() - (UI.popT || 0) > 400) e.currentTarget.hidden = true; });
// do what lies ready
function go() {
  var x = UI.sel; if (!x || !myTurn()) return;
  if (x.k === 'row') { UI.sel = null; human({ t: 'act', a: ACTS[x.h] }); return; }
  var inf = playOf(x); if (!inf) return;
  if (x.over != null) { UI.sel = null; human({ t: 'play', i: handIx(x.id), id: x.id, h: x.h, over: x.over, pay: inf.pays[x.n % inf.pays.length] }); return; }
  var m = { t: 'play', i: handIx(x.id), id: x.id, h: x.h, pay: inf.pays[x.n % inf.pays.length] }; if (inf.eggs) m.eggs = x.eggs.map(function (y) { return y.slice(); });
  UI.sel = null; human(m);
}
function payEgg(t, h, c, inf) {
  var s = G.pl[UI.view].board[h][c], n = UI.sel.eggs.filter(function (y) { return y[0] === h && y[1] === c; }).length;
  if (!s || s.eggs <= n) { nope(t, 'No egg to take there'); return; }
  UI.sel.eggs.push([h, c]); while (UI.sel.eggs.length > inf.eggs) UI.sel.eggs.shift();
}
function eggPick() {   // "for me": the next egg goes where the computer would put it
  if (!G.q || G.q.h !== 'egg' || PP.sideToAct(G) !== UI.view) return null;
  var legal = PP.validMoves(G, UI.view).filter(function (m) { return m.t === 'egg'; }), m = null; try { m = PPAI.sub(G, UI.view, 'normal'); } catch (e) { }
  return m && m.t === 'egg' && legal.some(function (x) { return x.h === m.h && x.c === m.c; }) ? m : legal[0] || null;
}
// ---------------- drags: a cube to a row, a card up to its space, a card sideways to put my hand in order
(function () {
  var d = null;
  document.addEventListener('pointerdown', function (e) {
    UI.dragged = false; var t = e.target.closest && e.target.closest('#hand .bird,#heap'); if (!t || !G || e.button) return;
    d = { t: t, x: e.clientX, y: e.clientY, id: t.dataset.id || null, cube: t.id === 'heap', touch: e.pointerType === 'touch' };
  });
  document.addEventListener('pointermove', function (e) {
    if (!d) return; var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.g) {
      if (Math.hypot(dx, dy) < 10) return;
      if (d.touch && d.id && Math.abs(dx) > Math.abs(dy)) { d = null; return; }   // sideways on the phone: the hand slides
      var up = myTurn() && !(G.q && G.q.h !== 'play2');
      if (d.cube && (!up || G.q)) { d = null; return; }
      if (d.id && up && canPlay(d.id)) { holdCard(d.id); UI.sel.h = null; render(); d.t = $('#hand .bird[data-id="' + d.id + '"]') || d.t; }
      var r = d.t.getBoundingClientRect(); d.g = d.cube ? document.createElement('div') : d.t.cloneNode(true); if (d.cube) d.g.innerHTML = cube(UI.view);
      d.g.classList.add('drag'); d.g.removeAttribute('data-a'); d.g.style.width = (d.cube ? 48 : r.width) + 'px'; d.g.style.height = (d.cube ? 48 : r.height) + 'px'; document.body.appendChild(d.g); d.w = d.cube ? 24 : r.width / 2; d.h = d.cube ? 24 : Math.min(r.height / 2, 90); UI.dragged = true;
    }
    e.preventDefault(); d.g.style.left = e.clientX - d.w + 'px'; d.g.style.top = e.clientY - d.h + 'px';
    var over = rowAt(e); if (d.cube && over !== d.over) { d.over = over; UI.sel = over != null ? { k: 'row', h: over } : null; render(); }
  }, { passive: false });
  function rowAt(e) { var el = document.elementFromPoint(e.clientX, e.clientY), r = el && el.closest('#mat .mr'); return r ? +r.dataset.h : null; }
  function end(e) {
    var o = d; d = null; if (!o || !o.g) return; dropEl(o.g); setTimeout(function () { UI.dragged = false; }, 60);
    var h = rowAt(e), el = document.elementFromPoint(e.clientX, e.clientY);
    if (e.type === 'pointercancel') { UI.sel = null; render(); return; }
    if (o.cube) { if (h != null && UI.sel) go(); else { UI.sel = null; render(); } return; }
    if (h != null && UI.sel && UI.sel.id === o.id && rowsFor(o.id).indexOf(h) >= 0) { holdCard(o.id, h); render(); return; }   // it stands there, pale: "Play it" confirms
    if (h != null) { nope($('#mat .mhd[data-h="' + h + '"]'), slotWhy(o.id, h)); }
    var on = el && el.closest('#hand .bird'); if (on && on.dataset.id !== o.id) { var ord = UI.ord[UI.view], b = on.getBoundingClientRect(); ord.splice(ord.indexOf(o.id), 1); ord.splice(ord.indexOf(on.dataset.id) + (e.clientX > b.left + b.width / 2 ? 1 : 0), 0, o.id); }
    UI.sel = null; render();
  }
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
// how my points add up, and the rival's
function showScore() {
  var o = [UI.view].concat(rivals()), sc = G.pl.map(function (p, i) { return PP.scoreOf(G, i); }), el = $('#pop');
  el.innerHTML = '<div class="card scored" role="dialog" aria-label="How the points add up"><h3>Most points after ' + G.rounds + ' rounds wins</h3><table class="sctab"><tr><th></th>' + o.map(function (i) { return '<th>' + esc(whoIs(i)) + '</th>'; }).join('') + '</tr>' +
    srcs().map(function (r) { return '<tr><td><b>' + r[1] + '</b><small>' + r[2] + '</small></td>' + o.map(function (i) { return '<td>' + sc[i][r[0]] + '</td>'; }).join('') + '</tr>'; }).join('') +
    '<tr class="tot"><td><b>Total</b></td>' + o.map(function (i) { return '<td>' + sc[i].total + '</td>'; }).join('') + '</tr></table><div class="acts"><button type="button" class="btn pri" data-a="popx">Close</button></div></div>';
  el.hidden = false; UI.popT = Date.now();
}
