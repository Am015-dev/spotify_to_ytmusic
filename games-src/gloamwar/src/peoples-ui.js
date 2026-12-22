/* Box "peoples" on the screen: the figures on the map, words for its moves, its questions, its window, its pages. Rules: peoples.js. Called only in a war with this box. */
var PPL = {};
[['R', 'fist', 'Raise'], ['H', 'event', 'Play, draw'], ['I', 'horse', 'Raise, play'], ['J', 'key', 'Raise, draw'], ['K', 'crystal', 'All three']].forEach(function (x) { FACE_ICON[x[0]] = x[1]; FACE_INK[x[0]] = '#1d2f5a'; NAMES.dice[x[0]] = x[2]; ['D', 'G'].forEach(function (s) { DICE.SHORT[s][x[0]] = 'your peoples'; DICE.USE[s][x[0]] = 'For your peoples only: ' + FACE_NAME[x[0]].toLowerCase() + '. Raise figures or call a people, play one of their cards, or draw one.'; }); });
PPL.svg = function (G) {   // a small standee for each people in a region: its figure and how many
  var by = {}, s = ''; ppK().forEach(function (k) { var a = G.pp[k].at; for (var r in a) (by[r] = by[r] || []).push([k, a[r]]); });
  Object.keys(by).forEach(function (r) { by[r].forEach(function (x, i) { var sd = PEOPLE[x[0]].side, p = REG[r]; s += '<g class="tok ch ppl tbf" data-rid="' + r + '" data-tap="r:' + r + '" transform="translate(' + (p.x + 34 - i * 26) + ',' + (p.y + 26) + ')"><circle class="hit" cy="-14" r="24"/><g class="tc"><g class="figs" transform="scale(.72)">' + TB.base(sd === 'D' ? '#4f8f7c' : '#7a4a1e') + '<g class="fig f-lead"><g class="up"><g class="br">' + (window.PC && PC.leader ? '<use href="#fg-lead-' + x[0] + '"/>' : icoPath(PEOPLE[x[0]].icon, 0, -20, 40, '#fff')) + '</g></g></g>' + TB.plq(sd, TB.num(x[1])) + '</g></g></g>'; }); }); return s;
};
PPL.sN = function (k) { return PEOPLE[k].n; };
PPL.label = function (m) {
  var P = m.k && PEOPLE[m.k]; if (m.t === 'htrust') return [m.w, 'The card is used up', null];
  switch (m.a) {
    case 'people': return ['Call ' + P.n.replace(/^The /, 'the '), Object.keys(P.start).map(function (r) { return P.start[r] + ' at ' + rn(r); }).join(', ') + (ppK(P.side).some(function (k) { return G.pp[k].on; }) ? '' : ', and a die of their own'), null];
    case 'praise': return ['Raise ' + P.short, m.to ? '1 with your army at ' + rn(m.to) : '1 at ' + ppHome(G, m.k).map(function (r) { return rn(r); }).join(' and '), null];
    case 'poff': return ['Raise ' + P.short, 'From the card on the table', null]; case 'psail': return m.k === 'r' ? ['Raise a ship', 'Black Sails', null] : ['Sail the ships', 'Black Sails: up to 4 regions', null];
  }
  if (m.a === 'draw' && m.d[1] === 'P') return ['Draw a card of the peoples', 'The third deck', null]; return null;
};
PPL.extra = function (m) { return m.t === 'die' && /^(people|praise|poff|psail)$/.test(m.a); };
PPL.say = function (p) {
  if (p.h === 'pdiscard') return 'Too many cards of the peoples: one must go'; if (p.h !== 'effect' || !p.d.cur) return ''; var o = p.d.cur, F = T2.from;
  return { legjoin: 'Who walks with the drowned?', pextra: 'Where does one more stand?', pplose: 'Which figure do you give up?', ppfly: o.k ? F ? 'Tap where they go' : 'Tap your ' + PEOPLE[o.k].short.toLowerCase() + ', then where they go' : '', ppmore: 'One more card, or shuffle theirs back?', ppline: 'Long Lines in the Sky: what now?', fear: 'Tap a gold place to walk, a red army to strike', fearflee: 'The drowned struck: tap where you fall back to', fearin: 'The place is free: walk in?', duel: 'Tap where the eagles strike', duelflee: 'Where do the Wraiths flee to?',
    newwood2: 'Plant a second wood?', wmarch: 'Tap a gold place to march, a red army to strike', pswap: 'Which card do you give up?', pswap2: 'What do you take for it?', pcouncil: 'Which of the three do you keep?', pcouncil2: 'Where do the other two go?', ptake: 'Which played card comes back?', broadside: 'The relic is near your ships', keel: F ? 'Tap where they land' : 'Tap the army that sails', keelatk: F ? 'Tap whom they attack' : 'Tap the army that attacks', horsemen: F ? 'Tap whom they attack' : 'Tap your army with the tribes', sting: 'A weaver sits beside the relic', stung: 'The weavers have found you', feeling: 'One of these tiles may leave the game', longfight: 'Tap where they are driven off', anydraw: 'Which deck do you draw from?' }[o.o] || '';
};
PPL.LIST = /^(ptake|pswap|pswap2|pcouncil|ppmore|wind)$/;   // questions about cards: a window shows what each card says
PPL.ask = function () {
  var p = G.pend, o = p && p.h === 'effect' && p.d.cur; if (!o || !PPL.LIST.test(o.o) || !T2.myTurn() || DIR.busy() || SIMPLE.pending || document.querySelector('#t2zoom .kpq')) return; var ms = validMoves(G); if (ms.length < 2) return;
  KUI.win(PPL.say(p) || 'Choose a card', '', ms, function (m) { var c = CARD[m.v] || CARD[m.c]; return c ? [T2.esc(c.n), T2.esc(c.text)] : [T2.esc(m.w || 'No more'), '']; }, 1);
};
PPL.chips = function (out) {
  var p = G.pend; if (p && p.h === 'effect' && p.d.cur && p.d.cur.o === 'ppfly' && T2.myTurn() && !SIMPLE.pending && Object.keys(p.d.left || {}).some(function (r) { return p.d.left[r] > 1 && (!T2.from || T2.from === r); })) out.unshift({ id: 'pn', t: T2.ppn === 1 ? 'Only one goes' : 'All go together', s: 'Tap to change', quiet: 1, go: function () { T2.ppn = T2.ppn === 1 ? 0 : 1; T2.sfx('knock'); render(); } });
  if (p && p.h === 'effect' && p.d.cur && PPL.LIST.test(p.d.cur.o)) return [{ id: 'plist', t: 'Look at the cards', s: '', gold: 1, go: function () { PPL.ask(); } }]; return out;
};
PPL.NEEDT = { drowned: CHARS.kestrel.short + ' at ' + REG.teaselwick.n + ' or next to it', eagles: 'the relic has left ' + REG.lanternvale.n, wood: CHARS.vael.short + ' in play, a hero or the relic in ' + REG.whisperwood.n, ships: 'the Corsairs are at war', hills: CHARS.vael.short + ' in play', spiders: 'the relic has left ' + REG.lanternvale.n };
PPL.rows = function (s) { return ppK().sort(function (a, b) { return (PEOPLE[b].side === T2.me()) - (PEOPLE[a].side === T2.me()); }).map(function (k) { var P = G.pp[k], X = PEOPLE[k], w = P.out ? 'Gone from the war' : P.on ? Object.keys(P.at).map(function (r) { return P.at[r] + ' at ' + rn(r); }).join(', ') : ppCan(G, k) ? 'Can be called now' : 'Come when: ' + PPL.NEEDT[k]; if (P.card) w += ', ' + P.card + ' more wait'; if (P.tab) w += ', ' + P.tab + ' on a card'; return '<div class="hrow' + (P.out ? ' gone' : '') + '">' + PH.tok(k, X.side === 'G' ? 'g' : '') + '<span><b>' + X.n + '</b> ' + w + '<em>' + T2.esc(X.out) + '</em></span></div>'; }).join(''); };
PPL.win = function () { T2.zoom('<div class="scard dkwin"><h3>The peoples</h3><p>A Levy die calls a people once its time has come. The first one brings you a die. Each round you draw one card from their deck; you may hold ' + ppLimit(G, T2.me()) + '.</p>' + PPL.rows() + '</div>', null); };
// ---------------------------------------------------------------- pages of the rules book and the coach
XBOX.peoples.pages = [
  { id: 'box-peoples', title: 'Box: The hidden peoples', blocks: [
    ['line', 'Three peoples stand by the Empire, three by the Court. A Levy die or a raise face calls one, once its time has come.'], ['heading', 'Figures'], ['line', 'They are no troops: they hold no region, armies walk past them, and they never count for the 10 of an army. Cards and calls make them act.'],
    ['heading', 'Their die'], ['line', 'From the round after your first people you roll one more die: raise, play, draw, or two of these. It is only for the peoples. No Lamp changes it. One face of the Court shows the Watch.'], ['heading', 'Their deck'], ['line', 'You draw one of their cards every round and hold 4 at most. A card is played with its own die, a Decree die or a play face.'],
    ['heading', 'Calls to battle'], ['line', 'A people near a battle gives you two more battle cards. They come back after every round.']] },
  { id: 'box-peoples-2', title: 'Friends of the Empire', blocks: ['drowned', 'eagles', 'wood'].map(function (k) { return ['row', function () { return PH.tok(k, ''); }, PEOPLE[k].n, 'Come when: ' + PPL.NEEDT[k] + '. ' + PEOPLE[k].out]; }).concat([['heading', 'A strike'], ['line', 'The drowned and the wood strike outside a battle: give up one figure, throw 3 dice, each 4 or more hits. Nobody answers. When a whole army falls, its Wraiths and champions fall too.'], ['line', 'The wood in the empty tower of ' + REG.corvel.n + ' ends ' + CHARS.vael.short + '.']]) },
  { id: 'box-peoples-3', title: 'Friends of the Court', blocks: ['ships', 'hills', 'spiders'].map(function (k) { return ['row', function () { return PH.tok(k, 'g'); }, PEOPLE[k].n, 'Come when: ' + PPL.NEEDT[k] + '. ' + PEOPLE[k].out]; }).concat([['heading', 'With an army'], ['line', 'They march with an army of the Court when most of it goes. Tribes and weavers fall back and fall with it. Ships only go where they can sail.'], ['heading', 'They leave'], ['line', 'Ships when ' + REG.saltfang.n + ' is lost, tribes when both their towns are lost, weavers when none is left.']]) }];
XBOX.peoples.notes = [
  ['pcall', 'DG', function () { return FG.lift() === 'M' && ppK(T2.me()).some(function (k) { return ppCan(G, k); }); }, 'This Levy can call a people. The first one brings a die.', ''],
  ['pdie', 'DG', function () { return FG.idle() && G.dice[T2.me()].some(function (f, i) { return PFACE[f] && !G.used[T2.me()][i]; }); }, 'The die with the gold rim is only for your peoples.', '#t2tray .t2d.spd'],
  ['pcard', 'DG', function () { return G.turn === 1 && FG.idle() && G.phand[T2.me()].length > 0; }, 'You hold a card of the peoples. They have their own deck.', '.ob.decks']];
