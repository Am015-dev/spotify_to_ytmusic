// partners: the Partners box on the table. Owns the seventh patron in every list, two-in-one cards, the team prompts (first town, asking the partner, playing for both) and team names.
function gods() { return VT.gods(G); }
function teamed() { return !!(G && G.team); }
function mateOf(pi) { return VT.mate(G, pi); }
function teamTotal(pi) { return VT.score(G, pi).total + VT.score(G, mateOf(pi)).total; }
function dualWhat(c) { return D.ACTS[c.acts[0]].n + ' or ' + D.ACTS[c.acts[1]].n; }
function whoAre(i) { return G.pl[i].name === 'You' ? 'your' : G.pl[i].name + '’s'; }
// what a human has to know before he picks a card in a team turn; '' in other games
function teamHint(pi) {
  var t = G.tt; if (!teamed() || !t) return '';
  if (G.act == null) return 'Your partner does the same after you.';
  if (t.alone) return 'Only for you: your partner has bought a card.';
  return t.tip != null ? G.pl[mateOf(pi)].name + ' would like the ' + D.CARDS[t.tip].n + '. It counts for you both.' : 'Your partner asked you: it counts for you both.';
}
// true = this prompt is mine
function partnerPrompt(pi, me) {
  var pd = G.pend; if (!pd || (G.drop && G.drop.length)) return false;
  if (pd.h === 'dual') {
    say(me + 'Use it as which role?'); acts(D.CARDS[pd.card].acts.map(function (a) { return { t: D.ACTS[a].n, glow: true, f: function () { move({ t: 'pick', a: a }); } }; }));
    if (teamed() && G.tt && !G.tt.alone) $('#prompt').insertAdjacentHTML('beforeend', '<small>Your partner gets the other one.</small>'); return true;
  }
  if (pd.h === 'start') { sayMore(me + 'Tap a town: your first pieces start there', VT.validMoves(G).map(function (m) { return VT.CITY[m.c]; })); acts([]); return true; }
  if (pd.h === 'legat') { say(me + 'Which card should your partner play?'); acts([{ t: 'Choose', glow: true, f: openAsk }, { t: 'You decide', alt: true, f: function () { closeSheet(); move({ t: 'done' }); } }]); if (!UI.sheet && UI._auto !== 'l' + G.turn) { UI._auto = 'l' + G.turn; openAsk(); } return true; }
  return false;
}
function openAsk() {
  var m = mateOf(VT.sideToAct(G));
  openSheet('Ask ' + (G.pl[m].name === 'You' ? 'your partner' : G.pl[m].name), '<p class="lead">Your partner’s hand. The card counts for you both</p><div class="mrow">' + G.pl[m].hand.map(function (id, i) { return '<div class="mc can">' + cardHTML(id, 'glow', 'data-ask="' + i + '"') + '</div>'; }).join('') + '</div>');
  $('#sheet').querySelectorAll('[data-ask]').forEach(function (b) { b.onclick = function () { closeSheet(); move({ t: 'suggest', i: +b.getAttribute('data-ask') }); }; });
}
function winnerLine(w) {
  if (lone() && G.lone.mode === 'third') return w === G.np ? 'Nemo wins' : null;
  if (!teamed()) return null; var m = mateOf(w);
  return UI.mode !== 'hot' && (w === 0 || m === 0) ? 'Your team wins!' : G.pl[w].name + ' and ' + G.pl[m].name + ' win' + (UI.mode === 'hot' ? '!' : '');
}
