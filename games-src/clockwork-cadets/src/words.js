/* Clockwork Cadets: every sentence of the table. window.CCWords. me = the seat of the player (-1: only watching). */
window.CCWords = (function () { 'use strict';
  var E = CC_ENGINE, D = CC_DATA, S = E.see, W = { me: 0 }, CN = { R: 'coal', G: 'cam', Y: 'spark', B: 'steel' };
  var nm = function (G, i) { return i === 'heart' ? 'The heart' : i === 'king' ? 'The king' : i === W.me ? 'You' : G.suits[i] ? D.CADET[G.suits[i].id].name : 'The beetles'; }, ob = function (G, i) { return i === W.me ? 'you' : i === 'heart' ? 'the heart' : nm(G, i); };
  var v = function (i, one, many) { return ' ' + (i === W.me ? one : many || one + 's') + ' '; }, pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var cn = function (k) { return k === 'drive' ? 'Overdrive' : (D.CARD[k] || D.PLAN[k] || D.DMG[k] || D.BOSS[k] || {}).name || ''; }, turnOf = function (f, d) { return ['ahead', 'right', 'back', 'left'][(d - f + 4) % 4]; };
  var dmgOpt = function (G, i, o) { return o.fix !== undefined ? 'Slot ' + (o.fix + 1) + ': ' + cn(G.suits[i].line[o.fix].dmg) : cn(o.sys); };

  /* the line of words and the buttons for a question of the engine */
  function ask(q, G) {
    var i = q.who, o = q.opts, go = [], line = '', s = G.suits[i] || {}, by = q.why ? cn(q.why) : '', b = function (f, t) { o.forEach(function (x, n) { if (f(x)) go.push({ t: typeof t === 'function' ? t(x) : t, i: n }); }); }, pre = by ? by + ': ' : '';
    switch (q.k) {
      case 'plan': line = q.left > 1 ? 'Choose 2 plans to bring along.' : 'Choose 1 more plan.'; break;
      case 'start': line = 'Touch the space where you start.'; break;
      case 'face': line = q.why === 'start' ? 'Which way do you look first? Touch an arrow.' : pre + 'touch the way you look.'; break;
      case 'pick': line = 'Touch a card to read it, then take it.'; break;
      case 'place': line = o[0].done ? 'Play a plan card, or go on.' : 'Put a card in a slot, or scrap it.'; b(function (x) { return x.done; }, 'Go on'); break;
      case 'before': line = 'Your line: run it now, or use a plan.'; b(function (x) { return x.go; }, function (x) { return x.rev ? 'Run it 6 to 1' : 'Run my line'; }); b(function (x) { return x.plan; }, function (x) { return cn(x.plan); }); b(function (x) { return x.drive; }, 'Overdrive'); break;
      case 'after': line = 'Your line is done. Use a plan now?'; b(function (x) { return x.done; }, 'No, go on'); b(function (x) { return x.plan; }, function (x) { return cn(x.plan); }); break;
      case 'turn': line = pre + 'touch the way you turn.'; break;
      case 'target': line = pre + (q.left > 1 ? 'touch a target, ' + q.left + ' to go.' : 'touch the target you hit.'); break;
      case 'far': line = pre + 'touch how far you walk.'; break;
      case 'way': line = pre + 'touch the way to go.'; break;
      case 'tow': line = 'Walk alone, or tow a neighbour along?'; b(function (x) { return x.alone; }, 'Walk alone'); b(function (x) { return x.tow; }, function (x) { return x.tow.bomb ? 'Tow the heart 1' : 'Tow ' + nm(G, x.tow.suit); }); break;
      case 'origin': line = pre + 'touch the suit it starts from.'; break;
      case 'copy': line = 'Touch the slot this card copies.'; break;
      case 'damage': line = 'You take ' + q.n + ' damage. Stop it?'; b(function (x) { return x.take; }, 'Take the damage'); b(function (x) { return x.boiler !== undefined; }, function (x) { return 'Boiler ' + (x.boiler + 1) + ': take none'; }); b(function (x) { return x.shield !== undefined; }, 'Hand in a beetle: 1 less'); b(function (x) { return x.plan; }, function (x) { return cn(x.plan) + (x.plan === 'roll' ? ': take none' : ''); }); break;
      case 'repair': line = (q.why === 'pad' ? 'You are on a pad: ' : 'You may repair: ') + 'touch 1 damage plate.'; b(function (x) { return x.no; }, 'Leave it'); b(function (x) { return x.sys; }, function (x) { return cn(x.sys); }); break;
      case 'cover': line = 'Touch the slot this fault covers.'; break;
      case 'search': line = 'Take 1 card out of the deck.'; break;
      case 'slot': line = 'Put this card in a slot.'; break;
      case 'colour': line = pre + 'choose a colour.'; break;
      case 'keep': line = 'Draw 1 damage and keep this plan?'; b(function (x) { return x.no; }, 'No'); b(function (x) { return x.keep; }, 'Keep it'); break;
      case 'sort': line = 'Touch the slot that comes to place ' + (o[0].to + 1) + '.'; break;
      case 'tile': line = 'Biggest Bang: touch a board tile.'; break;
      case 'swap': line = 'Touch two slots to swap them.'; break;
      case 'obey': line = by + ': ' + (o[0].face !== undefined ? 'turn that way' : o[0].way !== undefined ? 'walk ' + o[0].n + ' that way' : 'swap slots ' + (o[0].swap[0] + 1) + ' and ' + (o[0].swap[1] + 1)) + ', or take damage?'; b(function (x) { return !x.take; }, o[0].face !== undefined ? 'Turn' : o[0].way !== undefined ? 'Walk' : 'Swap'); b(function (x) { return x.take; }, function (x) { return 'Take ' + x.take + ' damage'; }); break;
      case 'unslot': line = 'Take 1 card out of the king\'s line.'; break;
      case 'kingway': line = 'The king walks to you. Touch his way.'; break;
      case 'space': line = pre + 'touch the space you are pulled to.'; break;
      case 'kingspace': line = 'Touch the space the king lands on.'; break;
      case 'order': line = 'Choose the order that joins his line.'; break;
      case 'bonus': line = 'Use ' + cn(o[1].use) + ' now?'; b(function (x) { return x.no; }, 'No'); b(function (x) { return x.use; }, 'Use it'); break;
      case 'predraft': case 'postdraft': line = 'Use ' + cn(o[1].plan) + ' now?'; b(function (x) { return x.no; }, 'Not now'); b(function (x) { return x.plan; }, 'Use it'); break;
      case 'bench': line = 'Scrap 1 card from your line too? Touch it.'; b(function (x) { return x.no; }, 'No'); break;
      case 'scrapfor': line = 'What do you scrap it for?'; b(function (x) { return x.scrap && x.fix === undefined && !x.sys && !x.swap; }, 'Throw away'); break;
      case 'now': line = 'Do slot ' + (q.slot + 1) + ' at once?'; b(function (x) { return x.no; }, 'No'); b(function (x) { return x.now; }, 'Do it now'); break;
      default: line = 'Choose one.'; b(function () { return true; }, 'This one');
    }
    return { line: line, go: go };
  }

  var five = function (G) { return G.kills < 4 ? ': ' + (G.kills + 1) + ' of 5 for a gear' : ''; };   /* told before the counter moves; the fifth has its own sentence */
  /* one sentence for what just happened, '' when the picture says it */
  var REASON = { fan: 'its flames burn the spaces ahead', dash: 'it burns left and right after the walk', saw: 'the first thing straight ahead', arc: 'the spark leaps on the slant', coil: 'sparks fly out on the slant', sickle: 'a target beside the suit', dart: 'a target in reach', boiler: 'the boiler bursts', barrage: 'beside the saw', slag: 'the slag covers it', kaboom: 'the nearest target each way', mines: 'it stands on that rune', jump: 'a target beside the suit', hex: 'near the big charge', inferno: 'it is on that tile', bombs: 'a bomb dropped on the way', charge: 'beside the last one', drive: 'overdrive' };
  var HURT = { beetles: function (n) { return pl(n, 'beetle') + (n === 1 ? ' bites ' : ' bite '); }, fire: 'The fire burns ', lava: 'Lava burns ', spikes: 'Spikes prick ', slag: 'The slag pushes ', boom: 'The hearts blow up near ' };
  function why(e, G) {
    var i = e.who, N = nm(G, i), k = e.why ? cn(e.why) : '';
    switch (e.e) {
      case 'rune': return e.why === 'who starts' ? '' : e.why === 'where the glass falls' ? 'The rune die: the glass falls that way.' : (k ? k + ': t' : 'T') + 'he rune die shows ' + CN[e.c] + (e.why === 'beetles walk' && G.m !== 2 ? '. Beetles walk that way.' : '.');
      case 'num': return e.why === 'which slot is covered' ? 'The die says slot ' + e.n + '.' : 'The die shows ' + e.n + '.';
      case 'over': return '';
      case 'hurt': { var h = HURT[e.why]; h = typeof h === 'function' ? h(e.n) : h || (k ? k + ' hits ' : 'Something hits '); return h + ob(G, i) + ': ' + e.n + ' damage.'; }
      case 'shield': return N + v(i, 'hand') + 'in a beetle: 1 damage less.';
      case 'boiler': return N + v(i, 'burst') + 'a Spare Boiler: no damage.';
      case 'fault': return (i === W.me ? 'Your damage: ' : N + ' draws ') + cn(e.id) + '. ' + (D.DMG[e.id].text.split(':')[0].length < 46 ? D.DMG[e.id].text : '');
      case 'cover': return cn(e.id) + ' covers slot ' + (e.slot + 1) + (i === W.me ? ' of your line.' : ' of ' + N + '.');
      case 'swap': return (i === W.me ? 'Your slots ' : N + ': slots ') + (e.a + 1) + ' and ' + (e.b + 1) + ' change places.';
      case 'turn': return k && D.DMG[e.why] ? k + ' turns ' + ob(G, i) + '.' : D.BOSS[e.why] || e.why === 'cam' ? N + v(i, 'have', 'has') + 'to turn.' : '';
      case 'switch': return N + ' and ' + ob(G, e.with) + ' change places.';
      case 'repair': return N + v(i, 'repair') + (e.id ? cn(e.id) : 'every fault') + '.';
      case 'heart': return e.n > 0 ? 'The pad mends the heart: ' + e.hp + '.' : ({ beetles: pl(-e.n, 'beetle') + ' at the heart', trample: 'The heart hits a beetle', lava: 'Lava under the heart', spikes: 'Spikes hit the heart', slag: 'The slag hits the heart', fuse: 'The fuse burns' }[e.why] || 'The heart') + ': ' + e.n + ', now ' + e.hp + '.';
      case 'home': return G.m === 7 ? 'A beetle got into the forge: ' + e.hp + ' left.' : 'A beetle got into the school: ' + e.hp + ' left.';
      case 'smash': return N + v(i, 'break') + 'a glass heart.';
      case 'catch': return N + v(i, 'keep') + 'hold of the glass.';
      case 'drop': return N + v(i, 'drop') + 'the glass.';
      case 'take': return N + v(i, 'pick') + 'up a piece of glass.';
      case 'deliver': return N + v(i, 'bring') + 'the glass home: ' + e.n + '.';
      case 'worse': return e.why === 'glass' ? 'More beetles come from now on.' : e.why === 'tile' ? 'From now on more rows of beetles come.' : '';
      case 'shieldrune': return e.who === 'king' ? '' : 'The ' + CN[e.c] + ' rune goes ' + (e.on ? 'on' : 'off') + '.';
      case 'trample': return N + v(i, 'run', 'runs') + 'over a beetle' + five(G) + '.';
      case 'hold': return N + v(i, 'keep') + 'that beetle as a shield.';
      case 'bump': return e.why === 'slag' ? '' : N + v(i, 'bump') + 'into something: the rest is lost.';
      case 'gate': return N + v(i, 'stop') + 'at the shut ' + CN[e.c] + ' gate.';
      case 'shove': return N + v(i, 'push', 'pushes') + ob(G, e.whom) + (e.whom === 'heart' ? ' on.' : ' aside.');
      case 'move': return e.pulled ? N + v(i, 'are', 'is') + 'pulled to the king.' : e.jump ? N + v(i, 'jump') + 'over everything.' : e.slide ? N + v(i, 'slide') + 'on over the oil.' : D.DMG[e.why] ? cn(e.why) + ' slides ' + ob(G, i) + '.' : '';
      case 'tow': return N + v(i, 'tow') + ob(G, e.whom) + ' along.';
      case 'hit': return (k || 'The slag') + ' fells a beetle' + (REASON[e.why] ? ', ' + REASON[e.why] : '') + five(G) + '.';
      case 'kinghit': return 'The king is hit: ' + e.hp + ' left. His ' + CN[e.c] + ' shield is back.';
      case 'kill': return e.gear ? 'Five beetles down: gear ' + e.gears + '.' : '';
      case 'card': return N + ': ' + cn(e.k) + (e.lv > 1 ? ', level ' + e.lv : '') + '.';
      case 'faulty': return 'Slot ' + (e.slot + 1) + ' has a fault: ' + cn(e.id) + '.';
      case 'plan': return N + v(i, 'use') + cn(e.id) + '.';
      case 'drive': return N + ': overdrive.';
      case 'line': return i === W.me ? 'Your line runs.' : N + '\'s line runs.';
      case 'put': return i === W.me ? '' : N + ' puts ' + cn(e.k) + ' in slot ' + (e.slot + 1) + (e.lv > 1 ? ': level ' + e.lv : '') + '.';
      case 'scrap': return i === W.me ? '' : N + ' scraps ' + cn(e.k) + '.';
      case 'deal': return e.who === W.me ? 'You pick first this round.' : N + ' picks first this round.';
      case 'late': return 'Time is up: the rest goes by chance.';
      case 'pick': return N + v(i, 'take') + cn(e.k) + '.';
      case 'walkedin': return '';
      case 'fire': return 'Coal: the fire burns inside the school.';
      case 'phase': return e.p === 'beetles' ? 'Beetles: they walk, then new ones come.' : e.p === 'attack' ? 'Beetles beside a suit or the heart bite.' : e.p === 'king' ? 'The king runs his own line.' : e.p === 'slag' ? 'The slag rolls up ' + e.speed + '.' : '';
      case 'faster': return 'The slag ran over a pad: it is faster now.';
      case 'pad': return 'Pad ' + e.n + ' of 3 reached.';
      case 'unslot': return cn(e.k) + ' is out of the king\'s line.';
      case 'king': return e.jump ? 'The king leaps.' : 'The king walks.';
      case 'kingcard': return 'The king: ' + (D.BOSS[e.k] ? cn(e.k) + ', level ' + e.lv : 'a small ' + e.k + ' order') + '.';
      case 'kingmend': return 'The king mends himself: ' + e.hp + '.';
      case 'kingslot': return cn(e.k) + ' joins his line' + (e.lv > 2 ? ': stop it this round.' : e.lv > 1 ? ', level 2.' : '.');
      case 'boom': return 'The last heart blows up: beetles everywhere.';
      default: return '';
    }
  }

  var STEP = { draft: 0, place: 1, lines: 2, beetles: 3, danger: 4 };
  function steps(G) { var L = ['Pick', 'Slot', 'Lines']; if (G.m > 0 || G.waves) L.push('Beetles'); if (G.boss) L.push('King'); else if (D.MISSION[G.m].wall) L.push('Slag'); var at = STEP[G.phase]; return { list: L, now: at === undefined ? -1 : Math.min(at, L.length - 1) }; }
  /* aim, how we lose, and the number that counts down */
  function aim(G) {
    var m = G.m, left = G.shards.filter(function (s) { return s.st !== 'gone'; }).length, top = G.suits.filter(function (s) { return s.r === 0; }).length, n = G.suits.length, gun = G.boss ? 'His gun: ' + Math.max.apply(null, D.BLINE.map(function (e) { return G.boss.line[e].length; })) + ' of 3 orders' : '', a = '', l = '', k = '', x = null;
    if (m === 0) { a = left ? 'Break ' + pl(left, 'glass heart') : 'Fell all beetles: ' + Object.keys(G.bt).length + ' left'; l = 'You cannot lose here'; }
    if (m === 1) { a = 'Push the heart onto the pad'; l = 'Heart left'; k = 'heart'; x = G.bomb.hp; }
    if (m === 2) { a = 'Bring glass into the school: ' + G.home + ' of 3'; l = 'Lost at 0'; k = 'heart'; x = G.hp; }
    if (m === 3) { a = 'Beat the king: ' + G.boss.hp + ' left'; l = gun; }
    if (m === 4) { a = 'All in the top row: ' + top + ' of ' + n; l = 'Lost: a beetle gets down'; }
    if (m === 5) { a = 'Heart to the pads: ' + G.pads + ' of 3'; l = 'Heart left'; k = 'heart'; x = G.bomb.hp; }
    if (m === 6) { a = left ? 'Break ' + pl(left, 'glass heart') : 'All to the top row: ' + top + ' of ' + n; l = gun; }
    if (m === 7) { a = 'Glass onto the 4 middle runes: ' + G.home; l = 'Lost at 0'; k = 'heart'; x = G.hp; }
    if (m === 8) { a = 'Push the heart onto the far pad'; l = 'Heart left'; k = 'heart'; x = G.bomb.hp; }
    if (m === 9) { a = 'All in the top row: ' + top + ' of ' + n; l = 'Lost: the slag pushes you'; }
    if (m === 10) { a = left ? 'Break ' + pl(left, 'glass heart') + ' first' : 'Beat the king: ' + G.boss.hp + ' left'; l = gun; }
    return { aim: a, lose: l, icon: k, n: x };
  }
  function coming(G) { var M = D.MISSION[G.m], L = [['Goal', M.goal], ['We lose', M.loss]]; M.rules.forEach(function (t) { L.push(['', t]); }); return L; }
  var slotSay = function (o, G, i) { return o.how === 'new' ? 'new' : o.how === 'over' ? 'replaces' : o.how === 'under' ? 'under it' : G.suits[i].line[o.put].st.length > 2 ? 'renew' : 'level ' + (G.suits[i].line[o.put].st.length + 1); };
  function slotNo(G, i, j, k) { var x = G.suits[i].line[j]; if (x.dmg) return 'A fault lies on slot ' + (j + 1) + '. Repair it first.'; if (k && x.st.length > 2) return 'Slot ' + (j + 1) + ' is full: 3 cards are the most.'; return x.st.length ? 'Slot ' + (j + 1) + ' cannot be used for this.' : 'Slot ' + (j + 1) + ' is empty.'; }
  var OVER = { heart: 'The heart burst.', pad: 'The heart stands on the pad.', pads: 'The heart reached all three pads.', glass: 'All glass is safe in the school.', school: 'Too many beetles got into the school.', zone: 'Too many beetles got into the forge.', king: 'The Tin King is beaten.', cannon: 'The king\'s great gun fired.', row: 'Everybody stands in the top row.', gate: 'A beetle reached the bottom row.', door: 'The door is open and all are through.', forge: 'The four pieces close the forge.', deploy: 'The heart stands on the far pad.', slag: 'The slag caught a suit.', yard: 'The yard is clean again.' };
  function ended(G) { var o = G.over; if (!o) return ''; if (o.why === 'pad' && !o.win) return 'The slag ran over a pad the heart needed.'; return OVER[o.why] || (o.win ? 'Mission done.' : 'Mission lost.'); }
  W.ask = ask; W.why = why; W.steps = steps; W.aim = aim; W.coming = coming; W.slotSay = slotSay; W.slotNo = slotNo; W.name = nm; W.card = cn; W.turnOf = turnOf; W.dmgOpt = dmgOpt; W.ended = ended; return W;
})();
