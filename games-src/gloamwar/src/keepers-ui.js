/* Box "keepers" on the screen: words for its moves, its questions, its windows, its pages. Rules: keepers.js. Called from ask.js, desk.js, seats.js and tab2.js only in a war with this box. */
var KUI = {};
FACE_ICON.Q = 'event'; FACE_ICON.B = 'golem'; FACE_INK.Q = FACE_INK.B = '#1d2f5a'; NAMES.dice.Q = 'Draw'; NAMES.dice.B = 'The Thing';
DICE.SHORT.D.Q = DICE.SHORT.G.Q = 'draw a card'; DICE.SHORT.G.B = 'wake, lead it'; DICE.USE.D.Q = DICE.USE.G.Q = 'Draw a card from either deck.'; DICE.USE.G.B = 'Wakes the Thing Below. Awake: march or attack with its army, or move it alone.';
KUI.lampN = function (k) { return 'The Lamp of ' + (k === 'third' ? CHARS.orrin.short : SPNAME[k]); };
KUI.who = function (G, c) { var f = c === 'orrin' ? G.form.orrin === 'third' : isAlt(G, c); return f && FORMTEXT[c] ? FORMTEXT[c] : c === 'marshal' && isChief(G) ? FORMC.chief : c === 'voice' && isOldVoice(G) ? FORMC.old : null; };
function charText(G, c, beside) { var x = G.sp && KUI.who(G, c); return x ? x.out : beside && CHARS[c].guide ? CHARS[c].guide : CHARS[c].out; }   // what this person does, in the form he has now
function champs(G) { var l = G.sp ? MINIONS.concat('below', 'vardas') : MINIONS; return G.gv ? l.concat(CAPT) : l; }
KUI.label = function (m) {   // [title, what it costs or does, place]; null = not a move of this box
  switch (m.t) {
    case 'sp': return [SPNAME[m.die].replace(/^the /, 'The ') + ': ' + DICE.word(m.f), m.f === 'Y' ? 'It goes to the watch box' : KUI.goes(m.die) ? 'Then this die leaves the game' : DICE.short(UI.side, m.f), null];
    case 'keep': return m.v ? ['Keep this die', 'The Lamp of Lychnia goes to the Court', null] : ['Let it go', 'The Lamp stays yours', null];
    case 'tok': return m.k === 'fly' ? ['Move Wraiths and champions', 'Once in this war, without a die', null] : ['Move a nation one step', 'Once in this war, without a die', null];
  }
  if (m.a === 'minion' && m.f) return m.f === 'black' ? ['The marshal turns black', 'Leadership 2, all Empire nations wake', m.to] : m.f === 'chief' ? [isOnMap(G, 'marshal') ? 'The marshal turns chief' : 'Call the Chief of the Wraiths', 'To the relic itself, nobody wakes', m.to] : ['Call the old sorcerer', '+1 action die, he leads with Levy dice', m.to];
  if (m.a === 'minion' && (m.c === 'below' || m.c === 'vardas') || m.a === 'hero' && (m.c === 'abbot' || m.c === 'abbess')) return ['Call ' + CHARS[m.c].short, 'Brings a special die, uses this die', m.to];
  switch (m.a) {
    case 'third': return [NATIONS[m.n].short + ' to war', CHARS.orrin.short + ' gives his Lamp to the Court for it', null]; case 'lull': return ['Put the Thing to sleep', G.C.below === AT.mine ? 'It stays in its hall' : 'Away from its hall it dies', null];
    case 'thing': return G.below === 'awake' ? ['Lead the Thing', 'March, attack, or it walks alone', null] : ['Wake the Thing', 'Level 2: it walks', null]; case 'fray': return m.k === 'r' ? ['Vardas raises 1 skutatos', 'In his army', null] : ['Vardas arms a cataphract', 'In the place of a skutatos', null];
  }
  return null;
};
KUI.goes = function (d) { var x = ((G.sp.show || {})[d === 'thing' || d === 'vardas' ? 'G' : 'D'] || []).filter(function (y) { return y.die === d; })[0]; return !!(x && x.go && isOnMap(G, d === 'thing' || d === 'vardas' ? 'marshal' : 'kindled')); };
KUI.extra = function (m) { return m.t === 'die' && (/^(third|lull|thing|fray)$/.test(m.a) || m.a === 'minion' && m.f === 'black'); };   // actions without a lit place: a button beside the die
KUI.say = function (p) {
  switch (p.h) { case 'spdie': return 'Only one special die counts. Which?'; case 'keepdie': return CHARS.abbot.short + ' can keep the ' + DICE.word(G.dice.D[p.d.i]) + ' die for you'; case 'token': return 'A hero left early. Which free action do you take?'; case 'forms': return 'Who sets out?'; case 'slip': return CHARS[p.d.c].short + ' got away. Tap where he turns up'; case 'lore': return 'A keeper\'s die shows the Watch: turn one of your dice'; }
  if (p.h === 'tileq') return { noreturn: 'A wretch tile! 2 corruption for a card?', back: 'Tile: ' + (p.d.t ? tileName(p.d.t) : '') + '. Send it back into the cup?', mother: 'The Watch! ' + CHARS.abbess.short + ' can put it out', gates: 'The relic meets your gates', chief: 'The relic shows itself at ' + rn(G.F.loc) }[p.d.k];
  var o = p.h === 'effect' && p.d.cur && p.d.cur.o; return o && { armygo: T2.from ? 'Tap where they go' : p.d.cur.c ? 'Tap its army, or where the Thing walks alone' : 'This army may march or attack: tap it', raid: 'Tap the army that is struck', lampget: 'Which Lamp comes back?', wind: G.table.G.length ? 'Which card of the Court blows away?' : 'The Court\'s hand lies open: discard one' }[o] || '';
};
KUI.chips = function (out) {   // buttons that belong to no die: heroes at home, free actions, which Lamp is spent
  if (!T2.myTurn() || SIMPLE.pending || T2.auto() || G.pend) return out; var ms = validMoves(G), h, me = T2.me();
  if (G.phase === 'company' && (h = ms.filter(function (m) { return m.t === 'home'; })).length) out.push({ id: 'home', t: 'Send a hero home first', s: 'He starts in his own land', quiet: 1, go: function () { KUI.win('Who left early?', 'He starts in his land, not beside the relic, and wakes nobody by it. For one hero the Court gets one free action, for two or more both.', h, function (m) { return [CHARS[m.c].short, 'Starts in ' + rn(m.to)]; }); } });
  if (G.phase === 'act' && T2.sel < 0 && !T2.lamp && (h = ms.filter(function (m) { return m.t === 'token'; })).length) out.push({ id: 'tok', t: 'A free action', s: 'Without a die, one a round', quiet: 1, go: function () { KUI.win('Free action', 'It costs no die. Each can be used once in the war.', h, function (m) { return m.k === 'fly' ? ['Move Wraiths and champions', 'Like an Envoy die'] : [NATIONS[m.n].short, 'One step nearer war']; }); } });
  if (T2.lamp && me === 'D') lampsOf(G, 'D').forEach(function (k, i, l) { if (l.length > 1) out.push({ id: 'l' + k, t: KUI.lampN(k), s: { lychnia: G.C.abbot === 'dead' ? 'Its keeper fell' : 'Can also keep a used die', argyra: G.C.abbess === 'dead' ? 'Its keeper fell' : 'Can also put out a Watch tile', third: G.form.orrin === 'third' ? 'Can also send a nation to war' : 'Has no other use' }[k], on: KUI.lampK() === k, go: function () { KUI.lk = k; T2.sfx('knock'); render(); } }); });
  return out;
};
KUI.lampK = function () { var l = lampsOf(G, 'D'); return l.indexOf(KUI.lk) >= 0 ? KUI.lk : l[0]; };
KUI.lampOK = function (m) { return !G.sp || !m.k || m.k === KUI.lampK(); };
// ---------------------------------------------------------------- windows
KUI.win = function (t, x, ms, f, must) {
  T2.zoom('<div class="scard dkwin stq kpq"><h3>' + t + '</h3><p>' + x + '</p><div class="strow two">' + ms.map(function (m, i) { var L = f(m); return '<button type="button" class="stb" data-q="' + i + '"><b>' + L[0] + '</b><small>' + L[1] + '</small></button>'; }).join('') + '</div></div>', null);
  var z = document.getElementById('t2zoom'), c = z.querySelector('.zx'); if (must && c) c.remove();
  z.onclick = function (e) { var b = e.target.closest('[data-q]'); if (b) { e.stopPropagation(); z.onclick = null; T2.zoomClose(); T2.sfx('card'); apply(ms[+b.dataset.q]); } };
};
KUI.ask = function () {
  var p = G.pend; if (!p || !/^(forms|lore)$/.test(p.h) || !T2.myTurn() || DIR.busy() || SIMPLE.pending || document.querySelector('#t2zoom .kpq')) return;
  if (p.h === 'lore') { KUI.win('The Lore of the Lamps', 'A keeper\'s die shows the Watch. Turn one of your dice to another face.', validMoves(G), function (m) { return m.i === -1 ? ['Leave them', 'The card stays on the table'] : [(m.i === 'y' ? DICE.word('Y') : DICE.word(G.dice.G[m.i])) + ' to ' + DICE.word(m.f), m.f === 'Y' ? 'Into the watch box' : DICE.short('G', m.f)]; }, 1); return; }
  var q = p.d.q.slice(), on = {}, show = function () {
    T2.zoom('<div class="scard dkwin stq kpq"><h3>Who sets out?</h3><p>' + (q.length > 1 ? 'Each hero has two forms. Not sure? Let them set out as they are.' : CHARS.orrin.short + ' has two forms. Tap to change.') + '</p>' + q.map(function (c) { return '<div class="hrow">' + PH.tok(c, '') + '<span><b>' + CHARS[c].short + '</b> ' + (on[c] ? FORMTEXT[c].n : 'As you know him') + '<em>' + T2.esc(on[c] ? FORMTEXT[c].out : CHARS[c].guide || CHARS[c].out) + '</em></span><button type="button" class="phdo" data-f="' + c + '">Change</button></div>'; }).join('').replace(/As you know him/g, function () { return 'The usual form'; }) + '<button type="button" class="phdo" id="kpGo">They set out</button></div>', null);
    var z = document.getElementById('t2zoom'), x = z.querySelector('.zx'); if (x) x.remove();
    z.onclick = function (e) { var b = e.target.closest('[data-f]'); if (b) { e.stopPropagation(); on[b.dataset.f] = !on[b.dataset.f]; T2.sfx('card'); var s = z.querySelector('.scard').scrollTop; show(); z.querySelector('.scard').scrollTop = s; return; }
      if (e.target.closest('#kpGo')) { e.stopPropagation(); z.onclick = null; T2.zoomClose(); T2.sfx('card'); q.forEach(function (c, i) { var m = { t: 'form', c: c, v: on[c] ? 1 : 0 }; if (i < q.length - 1) performMove(G, m); else apply(m); }); } };
  }; show();
};
// ---------------------------------------------------------------- the pages of the rules book
XBOX.keepers.pages = [
  { id: 'box-keepers', title: 'Box: Keepers of the lamps', blocks: [
    ['heading', 'Special dice'], ['line', 'Keepers and lesser champions each bring a die of their own. It is rolled with the others. Of several you use one, the rest wait for the next round.'],
    ['line', 'A Watch face must be chosen: it goes to the watch box, also for the Empire.'], ['line', 'New faces: <b>Draw</b> a card from either deck. <b>The Thing</b> wakes or leads the Thing Below. A Lamp never changes a special die.'],
    ['line', 'Some faces cost the die for good, once ' + CHARS.kindled.short + ' (Empire) or the Marshal (Court) is in play.'],
    ['heading', 'Three Lamps, three keepers'], ['line', 'Each Lamp may still turn a die. Or its keeper gives it away for his gift. That is besides the one Lamp a round, and then the Court holds it.']] },
  { id: 'box-keepers-2', title: 'The keepers', blocks: [
    ['row', function () { return PH.tok('abbot', ''); }, CHARS.abbot.n, 'A Levy die brings him into ' + REG.lanternvale.n + ' once the Throne or the Monks are at war. Leadership 2, cataphracts there lead too. His Lamp keeps a die you just used.'],
    ['row', function () { return PH.tok('abbess', ''); }, CHARS.abbess.n, 'The same in ' + REG.silverbough.n + '. You may raise troops there in a siege. Her Lamp puts out a drawn Watch tile for good.'],
    ['row', function () { return PH.tok('orrin', ''); }, CHARS.orrin.n + ', other form', 'Your choice before the war. ' + FORMTEXT.orrin.out],
    ['row', function () { return PH.tok('tame', ''); }, CHARS.tame.n, 'Two wretch tiles lie in the cup. The first one drawn does no harm and brings him. ' + CHARS.tame.guide + ' Then the card It Comes Back lies on the table: once, the Court may refuse a tile.']] },
  { id: 'box-keepers-3', title: 'The lesser champions', blocks: [
    ['row', function () { return PH.tok('below', 'g'); }, CHARS.below.n, 'A Levy die brings it into ' + REG.hollowdeep.n + ', with one Throne unit. Monks and Smiths take a step toward war. ' + CHARS.below.out],
    ['row', function () { return PH.tok('vardas', 'g'); }, CHARS.vardas.n, 'A Levy die brings him into ' + REG.wraithpass.n + ' once the Throne is at war, while the black Marshal is not in play. ' + CHARS.vardas.out],
    ['row', function () { return PH.tok('marshal', 'g'); }, 'The Marshal, other form', FORMC.chief.out], ['row', function () { return PH.tok('voice', 'g'); }, 'The Voice, other form', 'Comes when the Empire has a point, or the relic is on the Furnace Road. ' + FORMC.old.out]] },
  { id: 'box-keepers-4', title: 'The council', blocks: [
    ['line', 'If you like: six heroes have another form too. The Empire chooses before the war, in secret.']].concat(['darian', 'brokk', 'sylwen', 'pell', 'kestrel'].map(function (c) { return ['row', function () { return PH.tok(c, ''); }, c === 'pell' ? CHARS.pell.short + ' and ' + CHARS.hobb.short : CHARS[c].short, FORMTEXT[c].out]; }), [
    ['heading', 'Home early'], ['line', 'In round 1 heroes in this form may start at home. For one the Court gets a free action, for more both: move Wraiths and champions, or move a nation one step. One a round, without a die.']]) }];
XBOX.keepers.notes = [   // the coach: [id, side, when, line, what it is about]
  ['kdie', 'DG', function () { return FG.idle() && !!G.sp[T2.me()] && G.sp[T2.me()].f !== 'Y'; }, function () { return 'The last die is special: ' + DICE.word(G.sp[T2.me()].f) + '. No Lamp changes it.'; }, '#t2tray .t2d.spd'],
  ['kabbot', 'D', function () { return FG.lift() === 'M' && G.C.abbot === 'out' && !!heroOK(G, 'abbot'); }, 'This Levy can bring a keeper. He adds a die of his own.', ''],
  ['kbelow', 'G', function () { return FG.lift() === 'M' && G.C.below === 'out'; }, 'This Levy can call the Thing Below or a lieutenant. Each brings a die.', ''],
  ['ktame', 'D', function () { return G.C.tame === 'F' && FG.idle(); }, 'The tame wretch guides now. He runs from your cities, so rest elsewhere.', '#company'],
  ['kawake', 'D', function () { return G.below === 'awake' && isOnMap(G, 'below') && FG.idle(); }, 'The Thing Below walks. An Any die puts it to sleep.', ''],
  ['klamp', 'D', function () { return T2.lamp; }, 'Each Lamp has a keeper. Choose which one you give away.', '']];
