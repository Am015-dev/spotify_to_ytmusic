/* Every sentence of the table (global SAY). One line, at most 12 words, who and why. */
const SAY = (() => {
  const T = CREngine.T, NAME = {}, ACT = {}; T.raccoons.forEach(r => NAME[r.id] = r.name); T.actions.forEach(a => ACT[a.id] = a);
  let V = null, mine = () => false; const set = (v, f) => { V = v; mine = f; };
  const me = i => mine(i), n = i => me(i) ? 'You' : NAME[V.b[i].who], o = i => me(i) ? 'you' : NAME[V.b[i].who], v = (i, a, b) => me(i) ? a : b || a + 's';
  const car = c => c ? 'car ' + c : 'the engine', LOOT = { bag: 'a bag of crumbs', cherry: 'a cherry, 500', tin: 'the Cake Tin, 1000' }, list = L => { const N = L.map(n); return N.length < 2 ? N[0] : N.slice(0, -1).join(', ') + ' and ' + N[N.length - 1]; }, pl = (L, a, b) => L.length > 1 || me(L[0]) ? a : b;
  const PLAN = { dash: 'Dash: one car inside, or up to three on a roof.', climb: 'Climb: from inside to the roof, or back in.', pop: 'Pop: put one of your corks into a rival\'s cards.', grab: 'Grab: take one piece of loot where you stand.', shove: 'Shove: a raccoon beside you drops loot and moves a car.', whistle: 'Whistle: the Inspector walks one car.' };
  const EVENT = {}; CREngine.R.cards.forEach(c => EVENT[c.event] = c.name.replace('Station: ', ''));
  const NONE = { grab: i => `${n(i)} ${v(i, 'grab')} at nothing: no loot here.`, pop: (i, w) => /cork/.test(w) ? `${n(i)} ${v(i, 'have', 'has')} no corks left.` : `${n(i)} ${v(i, 'aim')}, but nobody is in sight.`, shove: i => `${n(i)} ${v(i, 'shove')} the air: nobody stands here.` };
  function event(L) {
    const e = L[0], B = L.map(x => x.b), i = e.b;
    switch (e.e) {
      case 'step': return me(i) ? `Your card: ${ACT[e.k].name}!` : `${n(i)}: ${ACT[e.k].name}.`;
      case 'dash': return `${n(i)} ${v(i, 'run')} to ${e.roof ? 'the roof of ' : ''}${car(e.to)}.`;
      case 'climb': return e.roof ? `${n(i)} ${v(i, 'climb')} onto the roof of ${car(e.car)}.` : `${n(i)} ${v(i, 'climb')} down into ${car(e.car)}.`;
      case 'flee': return `The Inspector! ${list(B)} ${pl(B, 'flee', 'flees')} to the roof.`;
      case 'ticket': return e.why === 'met the Inspector' ? `${list(B)} ${pl(B, 'get', 'gets')} a ticket: one useless card.` : `${list(B)} ${pl(B, 'get', 'gets')} a ticket: ${e.why.replace('the Inspector\'s', 'his')}.`;
      case 'noticket': return 'Not enough tickets left, so nobody gets one.';
      case 'grab': return `${n(i)} ${v(i, 'grab')} ${LOOT[e.k]}.`;
      case 'pop': return `Pop! ${n(i)} ${v(i, 'hit')} ${o(e.at)}: a cork in ${me(e.at) ? 'your' : 'their'} cards.`;
      case 'shove': return `${n(i)} ${v(i, 'shove')} ${o(e.at)} over to ${V.b[e.at].roof ? 'the roof of ' : ''}${car(e.to)}.`;
      case 'drop': return `${n(i)} ${v(i, 'drop')} ${LOOT[e.k]}.`;
      case 'nodrop': return `${n(i)} ${v(i, 'have', 'has')} no loot to drop.`;
      case 'snatch': return `Quick paws: ${o(i)} ${v(i, 'keep')} the bag from ${o(e.from)}.`;
      case 'stay': return /is there/.test(e.why) ? '' : `${list(B)} ${pl(B, 'stay', 'stays')}: the train ends here.`;
      case 'slide': return e.why === 'shoved' ? '' : e.why === 'Kickback' ? `Kickback! ${n(i)} ${v(i, 'slide')} to ${car(e.to)}.` : e.why === 'branch' ? `${list(B)} ${pl(B, 'are', 'is')} swept to the last roof.` : `${list(B)} ${pl(B, 'slide', 'slides')} one car towards the engine.`;
      case 'inspector': return e.b === undefined ? `The Inspector walks to ${car(e.to)}.` : `${n(i)} ${v(i, 'whistle')}: the Inspector goes to ${car(e.to)}.`;
      case 'spared': return 'Dimple\'s gift: you must pick somebody else in reach.';
      case 'nothing': return e.k ? NONE[e.k](i, e.why) : e.b !== undefined ? `Nothing for ${o(i)}: ${e.why}.` : `Nothing happens: ${e.why}.`;
      case 'event': return `${EVENT[e.id]}!`;
      case 'tin': return 'The second Cake Tin lands in the Inspector\'s car.';
      case 'fine': return `${list(B)} ${pl(B, 'lose', 'loses')} the smallest bag as a fine.`;
      case 'tip': return `The driver tips ${list(B).replace('You', 'you')} 250 crumbs.`;
      case 'mix': return ''; default: return '';
    }
  }
  return { set, event, PLAN, NAME, ACT, n, o, v, me, EVENT };
})();
