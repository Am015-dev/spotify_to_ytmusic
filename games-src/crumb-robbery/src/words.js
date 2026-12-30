/* Every sentence of the table (global SAY). One line, at most 7 words, a verb first; the picture shows the rest. tools/play.js checks it. */
const SAY = (() => {
  const T = CREngine.T, NAME = {}, ACT = {}; T.raccoons.concat(T.extra || []).forEach(r => NAME[r.id] = r.name); NAME.insp = 'the Inspector'; T.actions.forEach(a => ACT[a.id] = a); ACT.idea = { id: 'idea', name: 'Bright Idea' }; ACT.catch = { id: 'catch', name: 'Catch' };
  let V = null, mine = () => false; const set = (v, f) => { V = v; mine = f; };
  const me = i => i !== undefined && mine(i);
  const car = (c, roof, coach) => coach || c === 9 ? roof ? 'the coach roof' : 'the coach' : c ? (roof ? 'roof ' : 'car ') + c : 'the engine', X1 = CREngine.BOX.x1, GUEST = {}, LOOT = { flask: 'a flask of cocoa', bag: 'a bag of crumbs', cherry: 'a cherry', tin: 'the Cake Tin', sack: 'a mail sack', perfume: 'a perfume', cake: 'the Royal Cake', wanted: 'a poster' };
  if (X1) { X1.guests.forEach(g => GUEST[g.id] = g); ACT.ride = { id: 'ride', name: 'Ride', text: 'Jump on a horse beside your car: up to three cars either way, or into the coach. You end inside.' }; }
  const PLAN = { ride: 'Take a horse beside your car: up to three cars, or into the coach.', dash: 'Run one car along. On a roof, up to three.', climb: 'Go up to the roof, or back inside.', pop: 'Shoot a rival in the next car; on a roof, any distance. The cork clogs their hand.', grab: 'Take one piece of loot from your car or roof.', shove: 'Push a raccoon beside you to the next car. They drop loot.', whistle: 'Move the cat, the Inspector, one car. Whoever he catches gets a useless card.' };
  const AFTER = { inspector: 'Avoid the Inspector\'s roof at the end.', branch: 'Expect roofs swept to the last car.', brake: 'Expect roofs to slide towards the engine.', tin: 'Expect another Cake Tin after this round.', uproar: 'End on a roof: tickets inside.', alone: 'End alone by a bag: free.', fine: 'Avoid the Inspector\'s roof at the end.', tip: 'End at the engine: 250 crumbs.', rumour: 'Expect to learn one of his goals.', lift: 'Expect loot to move up to his roof.', reflex: 'Keep a good card for the end.', guilt: 'Remember: the poorest may win with him.', fall: 'Mind the edge: roofs are deadly now.', crime: 'Stay out of the cell at the end.' };
  if (X1) { Object.assign(AFTER, { pant: 'Expect a tired horse to stay behind.', shot: 'Expect the Inspector to like cocoa.', faster: 'Expect roofs and coach to slide back.', rage: 'Stay away from the coach: tickets.', share: 'Stand alone, or share your tins.', escape: 'Leave the train, or be caught.', mortal: 'Avoid hits: each costs 150 now.' }); }
  const HAPPENS = { pant: 'Look: a horse needs a rest.', shot: 'Look: does he find cocoa?', faster: 'Hold on! Full steam ahead.', rage: 'Hiss! The Goose has had enough.', share: 'Look around: who shares the tin?', escape: 'Whistle! The train is locked.', mortal: 'Ouch: count your sore paws.', inspector: 'The Inspector tickets everybody on his roof.', branch: 'Duck! A low lamp sweeps the roofs.', brake: 'Hold on! A cat on the line.', tin: 'Watch the Inspector find another tin.', uproar: 'Listen: everybody inside wakes up!', alone: 'Look around: who stands alone?', fine: 'Watch the Inspector fine his roof.', tip: 'Look: who rides on the engine?', rumour: 'Listen: somebody talks about his goals.', lift: 'Watch his loot go up.', reflex: 'Play one more card, everybody!', guilt: 'Look: who is the poorest?', fall: 'Look down: who fell off?', crime: 'Look: who sits in the cell?' };   // what the event does, in words
  const EVENT = {}; CREngine.R.cards.concat(X1 ? X1.cards : []).forEach(c => EVENT[c.event] = c.name.replace('Station: ', ''));
  const tell = t => t.replace(/^Watch (the Inspector|the second Cake Tin|\d+ raccoons|\w+)(: | (\w+))/, (_, who, x, v) => who[0].toUpperCase() + who.slice(1) + (v ? ' ' + (/raccoons|swept/.test(who + v) ? v : v === 'do' ? 'does' : v + 's') : x));   // a rival's deed is told, not ordered: "Dimple grabs a cherry"
  const event = L => { const t = tell(line(L) || ''); return t && t[0].toUpperCase() + t.slice(1); };
  function line(L) {
    if (L[0].e === 'npc') return L[0].say;
    const e = L[0], B = L.map(x => x.b), my = B.some(me), i = my ? B.find(me) : e.b, w = 'Watch ' + (B.length > 1 ? B.length + ' raccoons' : i === undefined ? '' : NAME[V.b[i].who]), N = j => NAME[V.b[j].who];
    const own = X2.line(e, V, me, N) ?? PACK.line(e, V, me, N); if (own !== undefined) return own;
    switch (e.e) {
      case 'step': if (V.own && V.stack[e.i] && V.own[V.stack[e.i].c]) return `${w}: ${V.own[V.stack[e.i].c]}.`; return my ? `Run your plan: ${ACT[e.k].name}.` : `${w}: ${ACT[e.k].name}.`;
      case 'dash': return (my ? 'Run' : w + ' run') + ` to ${car(e.to, e.roof, e.coach)}.`;
      case 'ride': return (my ? 'Ride' : w + ' ride') + ` to ${car(e.to, false, e.coach)}.`;
      case 'away': return my ? 'Ride off into the night: safe!' : `${w} ride off for good.`;
      case 'arrive': return my ? `Jump into ${car(e.car)}.` : B.length > 1 ? `${B.length} raccoons jump into ${car(e.car)}.` : `${w} jump into ${car(e.car)}.`;
      case 'gallop': return e.n ? `Clip clop: ${e.n} still ride.` : '';
      case 'hiss': return my ? 'Hiss! You met the Goose.' : `Hiss! ${N(i)} met the Goose.`;
      case 'goose': return my ? 'Shove the Goose off her tin!' : `${N(i)} shoves the Goose off!`;
      case 'coach': return `Watch the coach roll to ${car(e.to)}.`;
      case 'guest': return `${my ? 'Take along' : w + ' take'} the ${GUEST[e.guest].name}.`;
      case 'tired': return e.cars.length ? 'A tired horse stays behind.' : 'Shrug: no horse is left.';
      case 'drink': return e.old ? 'He drinks strong cocoa. He runs!' : 'The Inspector drinks the cocoa.';
      case 'flask': return my ? (e.old ? 'Strong cocoa: lay two plans.' : 'Cocoa: three cards, then lay one.') : `${w} drink cocoa.`;
      case 'reveal': return 'Turn them over: all at once!';
      case 'climb': return (my ? 'Climb' : w + ' climb') + (e.roof ? ' onto the roof.' : ' inside.');
      case 'flee': if (e.sent && B.length < 2) { const by = me(e.sent.by) ? 'you' : N(e.sent.by), how = e.sent.how, s = /whistle|shoo/.test(how), did = how === 'shoo' ? 'shooed' : 'whistled'; if (how === 'swap') return `${my ? 'Caught!' : N(i) + ' is caught:'} ${by} swapped with the cat.`; return my ? `Caught! ${by} ${s ? did + ' the cat here' : 'sent you to him'}.` : `Caught! ${by === 'you' ? 'You' : by} ${s ? did + ' the cat onto' : 'sent'} ${N(i)}${s ? '' : ' to the cat'}.`; } return my ? 'Caught! You flee from the Inspector.' : `${w} flee from the Inspector.`;
      case 'ticket': return my ? 'You get a ticket: one useless card.' : `${w} get ${B.length > 1 ? 'tickets' : 'a ticket'}.`;
      case 'noticket': return 'Skip the tickets: too few are left.';
      case 'grab': return `${my ? 'Grab' : w + ' grab'} ${LOOT[e.k]}.`;
      case 'pop': return my ? `Hit ${N(e.at)} with your cork!` : me(e.at) ? `Ouch! ${N(i)} corked you: useless card.` : `${w} hit ${N(e.at)}.`;
      case 'shove': return my ? `Shove ${N(e.at)} over to ${car(e.to, V.b[e.at].roof, e.coach)}.` : me(e.at) ? `${N(i)} shoves you over!` : `${w} shove ${N(e.at)}.`;
      case 'drop': return `${my ? 'You lose' : w + ' lose'} ${LOOT[e.k]}.`;
      case 'nodrop': return my ? 'Drop nothing: you have no loot.' : `${w} drop nothing.`;
      case 'snatch': if (e.k === 'wanted') return my ? 'Take a poster: 500 crumbs for you!' : `${w} earn a poster: 500.`; if (e.k === 'cherry') return me(e.from) ? `Lose a cherry: ${N(i)} takes it.` : `${w} steal a cherry.`; return my ? 'Keep the bag: quick paws!' : me(e.from) ? `Lose your bag: ${N(i)} keeps it.` : `${w} keep the bag.`;
      case 'stay': return /is there/.test(e.why) ? '' : my ? 'Stay here: the train ends.' : `${w} stay put.`;
      case 'slide': return e.why === 'bolt' ? '' : e.why === 'shoved' ? (my ? `Tumble to ${car(e.to, V.b[i].roof, e.coach)}.` : '') : e.why === 'goose' ? (my ? `Flee to ${car(e.to, true)}.` : `${w} flee from the Goose.`) : e.why === 'branch' ? (my ? 'Hold on: swept to the last roof.' : `${w} swept to the tail.`) : my ? `Slide to ${car(e.to, V.b[i].roof)}.` : `${w} slide one car.`;
      case 'inspector': return my && e.b !== undefined ? `Send the Inspector to ${car(e.to)}.` : `Watch the Inspector walk to ${car(e.to)}.`;
      case 'spared': return L[0].mine ? 'Dimple hides: somebody else comes first.' : '';
      case 'nothing': if (e.k === 'pop' && /cork/.test(e.why)) return my ? 'Fire nothing: no corks left.' : `${w} fire nothing: no corks.`;
        if (e.oops && e.k) { const o = e.oops, by = o.by === undefined ? '' : me(o.by) ? 'you' : N(o.by); if (o.t === 'late') return my ? `Grab nothing: ${by} was faster!` : `${w} grab air: ${by} ${by === 'you' ? 'were' : 'was'} faster!`; if (o.t === 'left') return my ? `${e.k === 'pop' ? 'Fire' : 'Shove'} nothing: ${by} left in time.` : `${w} ${e.k === 'pop' ? 'aim' : 'shove'}, but ${by} left.`; if (o.t === 'shoved') return my ? `${ACT[e.k].name} nothing: ${by} shoved you off.` : `${w} ${ACT[e.k].name.toLowerCase()} air after a shove.`; if (o.t === 'cat') return my ? 'Grab nothing: the cat chased you off.' : `${w} grab air: the cat came.`; }
        return my && e.k ? { grab: 'Grab nothing: no loot here.', pop: 'Fire nothing: nobody in sight.', shove: /goat/.test(e.why) ? 'The goat forbids shoving.' : 'Shove nobody: you stand alone.', ride: /hen/.test(e.why) ? 'The hen will not ride.' : 'No horse stands here.', dash: 'No way through the coach: climb.' }[e.k] || 'Do nothing: it cannot be done.' : e.k ? { grab: `${w} grab at nothing.`, pop: `${w} find no target.`, shove: `${w} shove the air.`, ride: `${w} find no horse.` }[e.k] || `${w} do nothing.` : e.b === undefined ? 'Shrug: nobody was there.' : my ? 'Get nothing this time.' : `${w} get nothing.`;
      case 'event': return V.him === undefined ? HAPPENS[e.id] : { inspector: 'The Inspector may pop, then walk.', fine: 'Watch the Inspector fine his whole car.' }[e.id] || HAPPENS[e.id];
      case 'tin': return 'Watch the second Cake Tin arrive.';
      case 'fine': return my ? 'Pay a fine: your smallest bag.' : `${w} pay a bag.`;
      case 'tip': return my ? 'Take the driver\'s tip: 250.' : `${w} get 250 as tip.`;
      default: return '';
    }
  }
  const aim = e => me(e.b) ? `Fire at ${NAME[V.b[e.at].who]}!` : me(e.at) ? `${NAME[V.b[e.b].who]} fires at you!` : `${NAME[V.b[e.b].who]} fires at ${NAME[V.b[e.at].who]}.`;   // while the cork flies; event() says the hit when it lands
  const two = (x, y) => { const p = e => `${NAME[V.b[e.b].who]} ${e.e === 'dash' ? 'to ' + car(e.to, e.roof) : e.e === 'climb' ? e.roof ? 'climbs up' : 'climbs inside' : e.e === 'grab' ? 'grabs' : { grab: 'finds nothing', pop: 'hits nobody', shove: 'shoves air' }[e.k] || 'waits'}`; return `${p(x)}, ${p(y)}.`; };   // two at once, 7 words at most
  const plans = L => L.length === 1 ? L[0].k ? `${NAME[L[0].who]} plans to ${ACT[L[0].k].name.toLowerCase()}.` : `${NAME[L[0].who]} ${L[0].draw ? 'draws cards.' : 'hides a plan.'}` : 'Plans: ' + L.map(x => `${NAME[x.who]} ${x.k ? ACT[x.k].name.toLowerCase() : x.draw ? 'draw' : 'hidden'}`).join(', ') + '.';   // what the rivals laid, in one sentence
  return { GUEST, car, set, event, aim, two, plans, PLAN, AFTER, NAME, ACT, EVENT };
})();
