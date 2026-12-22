/* The lesson (gx-tutor.js, TURN.md): two staged tricks on the real table, then the same table is handed over. First launch, menus, Story mission 1.
   TUT_DEAL is the fixed deal of the test scenarios (scn.js); LESSON_DEAL is the lesson's. */
var TUT_DEAL = [['r4', 'c9', 'c8', 'k2', 'k5', 't3', 't6', 'a4', 'a7', 'r1'], ['c7', 'k9', 'k7', 't9', 't8', 'a9', 'a8', 'r3', 'k3', 't1'],
  ['c1', 'c2', 'c3', 'k1', 'k4', 't2', 't4', 'a1', 'a2', 'r2'], ['c4', 'c5', 'c6', 'k6', 'k8', 't5', 't7', 'a3', 'a5', 'a6']];
var LESSON_DEAL = [['r4', 'r1', 'c9', 'c5', 'k9', 'k4', 't9', 't3', 'a9', 'a2'], ['c7', 't5', 'k8', 'k3', 'k1', 'a8', 'a7', 'a5', 'a3', 'r2'],
  ['t8', 't6', 'c1', 'c2', 'c3', 'k2', 'k5', 'a1', 'a4', 'r3'], ['c4', 'c6', 'c8', 't1', 't2', 't4', 't7', 'k6', 'k7', 'a6']];
function lessonPick(G, s) {   // the crew's cards in the two staged tricks
  var c = G.tricks.length === 0 ? [null, 'c7', 'c1', 'c4'][s] : [null, 't5', G.trick[0].c === 't3' ? 't8' : 't6', 't1'][s]; return { t: 'play', c: c };
}
function tutTakeBack() {   // the wrong lead was played out and lost Bram's task: put the cards back and choose again
  G = JSON.parse(UI.tut.snap); UI.goon = null; UI.hold = false; UI.showTrick = null; render(); try { GXT.goto('choice'); } catch (e) { }
}
function startTutorial(fromStory) {
  var q = function (s) { return function () { return document.querySelector(s); }; }, chart = q('#chart');
  var myLead = function (n) { return function () { return G && G.tricks.length === n && !G.trick.length && sideToAct(G) === 0 && !UI.hold && !UI.say; }; };
  var tap = function (what, f) { return { type: 'tap', match: function (a) { return a.what === what && (!f || f(a)); } }; }, laid = { type: 'event', match: function (a) { return a.what === 'laid'; } };
  var low = function () { var t = UI.showTrick ? UI.showTrick.cards : G.trick; return !!t.length && t[0].c === 't3'; }, rest = function () { return !!UI.goon; };
  try { if (GXT.active()) GXT.stop(); } catch (e) { }
  GXT.start({ game: 'deep-signal', story: true,
    setup: function () { startGame({ players: 4, mission: 1, seed: 7, deal: LESSON_DEAL, missionDef: Object.assign({}, DS_MISSIONS[0], { k: 3 }), taskCards: ['c7', 't5', 'k8'], owners: [0, 2, 0], mode: 'tut', noFlareOffer: true,
      tut: { sig: { p: 1, c: 't5', at: 1 }, only: [['c9'], ['t3', 't9']], pick: lessonPick } }); },
    steps: [
      { id: 'lead', title: 'You are the captain', say: 'The crew wins together. Your task: win Coral 7. Lead Coral 9.', target: q('#hand .cd[data-c="c9"]'), also: q('#mytasks .mini[data-c="c7"]'), ready: myLead(0), wait: tap('card', function (a) { return a.id === 'c9'; }), wrong: 'Not that one: tap Coral 9.' },
      { id: 'follow', title: 'The crew follows', say: 'Everyone must follow Coral if they can. Highest Coral wins.', target: chart, wait: laid },
      { id: 'won', title: 'Task done', say: 'You win the trick, so Coral 7 is home.', target: chart, also: function () { return [document.querySelector('#goB'), document.querySelector('#mytasks .mini[data-c="c7"]')]; }, ready: rest, wait: tap('goon'), wrong: 'Tap the cards to go on.' },
      { id: 'sig', title: 'A signal', say: 'Ines shows the crew one card. Tap it.', target: q('#seat1 .sgrow'), ready: myLead(1), wait: tap('seat', function (a) { return a.p === 1; }), wrong: 'Not that one: tap the card Ines shows.' },
      { id: 'choice', title: 'Your choice', say: 'Ines has one Tide: the 5. Bram must win it. Lead which?', target: q('#hand .cd[data-c="t3"]'), also: q('#hand .cd[data-c="t9"]'), ready: myLead(1), wait: tap('card', function (a) { return a.id === 't3' || a.id === 't9'; }), wrong: 'Tap Tide 3 or Tide 9.' },
      { id: 'watch', title: 'Watch the crew', say: function () { return low() ? 'Tide 3 is low. Can Bram beat it?' : 'Tide 9 is high. Can Bram beat it?'; }, target: chart, ready: function () { return G.trick.length > 0; }, wait: laid },
      { id: 'after', title: function () { return low() ? 'Bram did it' : 'Too high'; }, say: function () { return low() ? 'Bram wins Tide 5. That task is done too.' : 'You won Bram\u2019s card: mission lost. Tap to take it back.'; }, target: chart, also: q('#goB'), ready: rest, wait: tap('goon'), wrong: 'Tap the cards to go on.' }],
    endButtons: [{ id: 'on', label: 'Play on' }], endTitle: 'Your turn, alone', endText: 'Kelp 8 is still yours to win. The light bulb helps.',
    onDone: function () { ls('ds-played', 1); UI.tut = null; UI.mode = fromStory ? 'campaign' : 'quick'; tutSpeedBack(); render(); step(); },
    onExit: function () { ls('ds-played', 1); showTitle(); } });
}
