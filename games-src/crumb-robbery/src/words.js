/* Every sentence of the table (global SAY). One line, at most 7 words, a verb first; the picture shows the rest. tools/play.js checks it. */
const SAY = (() => {
  const T = CREngine.T, NAME = {}, ACT = {}; T.raccoons.forEach(r => NAME[r.id] = r.name); T.actions.forEach(a => ACT[a.id] = a);
  let V = null, mine = () => false; const set = (v, f) => { V = v; mine = f; };
  const me = i => i !== undefined && mine(i);
  const car = (c, roof) => c ? (roof ? 'roof ' : 'car ') + c : 'the engine', LOOT = { bag: 'a bag of crumbs', cherry: 'a cherry', tin: 'the Cake Tin' };
  const PLAN = { dash: 'Run one car along. On a roof, up to three.', climb: 'Go up to the roof, or back inside.', pop: 'Shoot a rival in the next car; on a roof, any distance. The cork clogs their hand.', grab: 'Take one piece of loot from your car or roof.', shove: 'Push a raccoon beside you to the next car. They drop loot.', whistle: 'Move the cat, the Inspector, one car. Whoever he catches gets a useless card.' };
  const AFTER = { inspector: 'Avoid the Inspector\'s roof at the end.', branch: 'Expect roofs swept to the last car.', brake: 'Expect roofs to slide towards the engine.', tin: 'Expect a second Cake Tin afterwards.', uproar: 'End on a roof: tickets inside.', alone: 'End alone by a bag: free.', fine: 'Avoid the Inspector\'s roof at the end.', tip: 'End at the engine: 250 crumbs.' };
  const HAPPENS = { inspector: 'Watch the Inspector check his own roof.', branch: 'Duck! A low lamp sweeps the roofs.', brake: 'Hold on! A cat on the line.', tin: 'Watch the Inspector find another tin.', uproar: 'Listen: everybody inside wakes up!', alone: 'Look around: who stands alone?', fine: 'Watch the Inspector fine his roof.', tip: 'Look: who rides on the engine?' };   // what the event does, in words
  const EVENT = {}; CREngine.R.cards.forEach(c => EVENT[c.event] = c.name.replace('Station: ', ''));
  function event(L) {
    const e = L[0], B = L.map(x => x.b), my = B.some(me), i = my ? B.find(me) : e.b, w = 'Watch ' + (B.length > 1 ? B.length + ' raccoons' : i === undefined ? '' : NAME[V.b[i].who]), N = j => NAME[V.b[j].who];
    switch (e.e) {
      case 'step': return my ? `Run your plan: ${ACT[e.k].name}.` : `${w}: ${ACT[e.k].name}.`;
      case 'dash': return (my ? 'Run' : w + ' run') + ` to ${car(e.to, e.roof)}.`;
      case 'climb': return (my ? 'Climb' : w + ' climb') + (e.roof ? ' onto the roof.' : ' inside.');
      case 'flee': return my ? 'Flee! The Inspector caught you.' : `${w} flee from the Inspector.`;
      case 'ticket': return my ? 'Take a ticket: one useless card.' : `${w} get ${B.length > 1 ? 'tickets' : 'a ticket'}.`;
      case 'noticket': return 'Skip the tickets: too few are left.';
      case 'grab': return `${my ? 'Grab' : w + ' grab'} ${LOOT[e.k]}.`;
      case 'pop': return my ? `Hit ${N(e.at)} with your cork!` : me(e.at) ? `Take a cork: ${N(i)} hit you.` : `${w} hit ${N(e.at)}.`;
      case 'shove': return my ? `Shove ${N(e.at)} over to ${car(e.to, V.b[e.at].roof)}.` : me(e.at) ? `Fall back: ${N(i)} shoved you.` : `${w} shove ${N(e.at)}.`;
      case 'drop': return `${my ? 'Lose' : w + ' lose'} ${LOOT[e.k]}.`;
      case 'nodrop': return my ? 'Drop nothing: you have no loot.' : `${w} drop nothing.`;
      case 'snatch': return my ? 'Keep the bag: quick paws!' : me(e.from) ? `Lose your bag: ${N(i)} keeps it.` : `${w} keep the bag.`;
      case 'stay': return /is there/.test(e.why) ? '' : my ? 'Stay here: the train ends.' : `${w} stay put.`;
      case 'slide': return e.why === 'shoved' ? '' : e.why === 'branch' ? (my ? 'Hold on: swept to the last roof.' : `${w} swept to the tail.`) : my ? `Slide to ${car(e.to, V.b[i].roof)}.` : `${w} slide one car.`;
      case 'inspector': return my && e.b !== undefined ? `Send the Inspector to ${car(e.to)}.` : `Watch the Inspector walk to ${car(e.to)}.`;
      case 'spared': return L[0].mine ? 'Leave Dimple: too small, always goes last.' : '';
      case 'nothing': if (e.k === 'pop' && /cork/.test(e.why)) return my ? 'Fire nothing: no corks left.' : `${w} fire nothing: no corks.`;
        if (e.oops && e.k) { const o = e.oops, by = o.by === undefined ? '' : me(o.by) ? 'you' : N(o.by); if (o.t === 'late') return my ? `Grab nothing: ${by} was faster!` : `${w} grab air: ${by} ${by === 'you' ? 'were' : 'was'} faster!`; if (o.t === 'left') return my ? `${e.k === 'pop' ? 'Fire' : 'Shove'} nothing: ${by} left in time.` : `${w} ${e.k === 'pop' ? 'aim' : 'shove'}, but ${by} left.`; if (o.t === 'shoved') return my ? `${ACT[e.k].name} nothing: ${by} shoved you off.` : `${w} ${ACT[e.k].name.toLowerCase()} air after a shove.`; if (o.t === 'cat') return my ? 'Grab nothing: the cat chased you off.' : `${w} grab air: the cat came.`; }
        return my && e.k ? { grab: 'Grab nothing: no loot here.', pop: 'Fire nothing: nobody in sight.', shove: 'Shove nobody: you stand alone.' }[e.k] || 'Do nothing: it cannot be done.' : e.k ? { grab: `${w} grab at nothing.`, pop: `${w} find no target.`, shove: `${w} shove the air.` }[e.k] || `${w} do nothing.` : e.b === undefined ? 'Shrug: nobody was there.' : my ? 'Get nothing this time.' : `${w} get nothing.`;
      case 'event': return HAPPENS[e.id];
      case 'tin': return 'Watch the second Cake Tin arrive.';
      case 'fine': return my ? 'Pay a fine: your smallest bag.' : `${w} pay a bag.`;
      case 'tip': return my ? 'Take the driver\'s tip: 250.' : `${w} get 250 as tip.`;
      default: return '';
    }
  }
  return { set, event, PLAN, AFTER, NAME, ACT, EVENT };
})();
