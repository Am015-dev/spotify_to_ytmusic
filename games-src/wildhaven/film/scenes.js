// The scenes of the tutorial film, in the order and the words of SCRIPT.md. Every move is a real tap or a move of the game's own computer player.
// `story` in the page plays one fixed game from the start to a named point, so every scene can be recorded on its own.
const story = (point) => {
  const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: 365, map: 'A', first: 0 });
  const top = () => G.pend[G.pend.length - 1], ai = me => WH.apply(G, WHAI.choose(G, top().seat ? 'easy' : me)), mine = () => top() && top().seat === 0 && top().k === 'turn', keep = ['s213', 's235', 'a495', 'a472'];   // what Suggest marks
  const on = me => { let i = 0; while (!G.over && !mine() && i++ < 500) ai(me); }, use = (a, pick, me) => { WH.apply(G, { t: 'act', a, x: 0 }); WH.apply(G, WH.legal(G).find(pick)); if (me) on(me); };
  const at = p => p === point;
  if (at('keep')) return G; while (top().k === 'keep') WH.apply(G, top().seat === 0 ? { t: 'keep', c: keep.shift() } : WHAI.choose(G, 'easy'));
  if (at('start')) return G; use('build', m => m.b === 'enc4', 'easy'); use('animals', m => m.c === 'a495', 'easy');
  if (at('cards')) return G; use('cards', m => m.t === 'draw', 'easy');
  if (at('sponsors')) return G; use('sponsors', m => m.t === 'sbreak', at('break') ? null : 'easy');
  if (at('break')) return G; use('animals', m => m.c === 'a472', 'easy');
  if (at('project')) return G; use('assoc', m => m.k === 'proj' && m.p === 'p103' && m.slot === 2); WH.apply(G, { t: 'left', i: 5 }); WH.apply(G, { t: 'choose', o: 'worker' }); on('normal');
  let r = 45 * 7919 + 17; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647;   // this mix of careful and quick turns ends with one plain animal that takes the markers past each other
  while (G.turn < 78) { const me = rnd() < .25 ? 'easy' : 'normal'; ai(me); on(me); }
  WH.apply(G, { t: 'act', a: 'animals', x: 0 }); if (top().k === 'animRep') WH.apply(G, { t: 'animRep', yes: false });
  if (at('end')) return G; WH.apply(G, WH.legal(G).find(m => m.c === 'a407' && m.from === 'hand')); if (top().seat === 0 && top().k === 'animals') WH.apply(G, { t: 'done' });
  let i = 0; while (!G.over && i++ < 500) ai('normal'); return G;
};

module.exports = async ({ phone, F, run, say, tap, cut, scene, tickQuiet }) => {
  const act = k => `[data-act="${k}"]`, card = c => `.wht-hand [data-hand="${c}"]`, mk = (k, s) => `[data-k="mk-${k}-${s}"]`, hex = '#wh-map .wh-hex.wh-legal .wh-hit', up = phone ? -.3 : -.12, play = '.wht-tok.wht-prim', coin = '.wht-purse';
  const word = (sel, re) => `() => [...document.querySelectorAll('${sel}')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 2 && ${re}.test(e.textContent); }).pop()`;
  const lane = () => [...document.querySelectorAll('.whm-lane')].filter(e => e.getBoundingClientRect().width > 2)[0];
  const inwards = () => { const m = k => document.querySelector('[data-k="mk-' + k + '-0"]').getBoundingClientRect(), a = m('appeal'), c = m('cons'), y = a.top + a.height / 2; return [[a.right + 8, y, a.right + 52, y], [c.left - 8, y, c.left - 52, y]]; };
  const around = sel => `() => { const r = [...document.querySelectorAll('${sel}')].map(e => e.getBoundingClientRect()).filter(q => q.width > 2), x = Math.max(4, Math.min(...r.map(q => q.left)) - 7), y = Math.min(...r.map(q => q.top)) - 7; return [x, y, Math.min(innerWidth - 4, Math.max(...r.map(q => q.right)) + 6) - x, Math.min(innerHeight - 5, Math.max(...r.map(q => q.bottom)) + 6) - y]; }`;
  const row = around('[data-act]'), hand = around('.wht-hand [data-hand]'), pen = i => `#wh-map .wh-bld[data-bld="${i}"]`, beast = c => `() => document.querySelector('#wh-map .wh-animal[data-an="${c}"]')`;
  const to = point => cut(`(${story})('${point}')`, true);
  const juniper = word('div,button,span,p', '/Tap to go on/'), panel = `() => { const e = (${juniper})(); return e.closest('.wht-tray, .wht-turn, .wht-rcard') || e.parentElement.parentElement; }`;
  const next = () => F(() => { const G = WHP.game(), t = G.pend[G.pend.length - 1]; if (t && t.seat === 0 && t.k === 'handLimit') { WHP.act(WHAI.choose(G, 'easy')); } else if (WHP.plan().next) WHP.plan().next(); });

  const tok = re => word('.wht-tok, .wh-choice, [data-tok]', re), chip = re => word('.gx-drawer.on *', re), africa = `() => document.querySelector('.gx-drawer.on [title="Africa"]')`, goals = phone ? '.wht-goalb' : '.wht-goals';
  const around2 = re => `() => { const r = [...document.querySelectorAll('.gx-drawer.on *')].filter(e => ${re}.test(e.textContent.trim()) && e.textContent.length < 70).map(e => e.getBoundingClientRect()).filter(q => q.width > 2), x = Math.min(...r.map(q => q.left)) - 7, y = Math.min(...r.map(q => q.top)) - 5; return [x, y, Math.max(...r.map(q => q.right)) + 7 - x, Math.max(...r.map(q => q.bottom)) + 5 - y]; }`;
  const shut = () => tap(word('.gx-drawer.on button', '/Close|×/'), { wait: .3 });

  scene(1);
  await run(.2); await say('You build a zoo. Juniper is your rival.');

  await to('keep'); scene(2);
  await say('First, keep 4 of 8 cards.', [hand], { tags: [[card('a495'), '14 money', .5, phone ? -.1 : 1.04], [card('s213'), 'strength 5, not money', phone ? 1.1 : 1.7, -.1]] });
  await tap(card('a418'), { wait: .7 });
  await say('Green needs are met. Red means: not yet.', [around2('/: (met|not yet)$/')]);
  await shut();
  await say('Keep cheap animals without red. Unsure? Tap Suggest, then Keep.', [tok('/Suggest/')]);
  await tap(tok('/Suggest/'), { wait: 1 });
  const picks = await F(() => (WHP.ui().picks || []).slice().sort().join()); if (picks !== 'a472,a495,s213,s235') throw new Error('Suggest marks other cards now (' + picks + '): the story needs a new hand');
  await tap(tok('/^Keep/'), { wait: .5 });

  await to('start'); scene(3);
  await say('Appeal: visitors like your zoo. Conservation: you help wild animals.', [mk('appeal', 0), mk('cons', 0), '.whm-racehd']);
  await say('Two markers meet: game over. Then the zoo that got further wins.', [lane], { arrows: inwards });

  scene(4);
  await say('Your zoo, your five actions, your cards.', ['#wh-map', row, hand, coin], { tags: [['#wh-map', 'zoo', .5, .06], [act('cards'), 'actions', .5, up], [card('a495'), 'cards', .5, 1.04], [coin, '25 money', phone ? 2.2 : .5, phone ? .5 : -.35]] });
  await say('2 secret goals: you keep one, it pays at the end.', [goals]);
  await say('Each turn, play one action. Its number is its strength.', [row]);

  scene(5);
  await tap(card('a495'), { wait: .6 });
  await say('It needs a bigger pen: size 4.', [around2('/^An empty pen/')]);
  await shut();
  await say('Your pen: size 3. Size 4 costs 8 money.', [pen(1), act('build')], { tags: [[pen(1), 'size 3', .5, -.15]] });
  await tap(act('build')); await tap('[data-chip="enc4"]', { wait: .5 }); await tap(hex, { wait: .5 });
  await say('It must touch your zoo. Covering a symbol gives its bonus.', [around('#wh-map .wh-hex.wh-ghost'), tok('/Build here/')]);
  await tap(tok('/Build here/'), { wait: .4 }); await run(3, `() => !!WHP.plan().next`);

  scene(6);
  await run(.3); await tap(juniper, { wait: .6 });
  await say('Ignore universities and reputation for now.', [panel]);
  await tap(juniper, { wait: 1.2, till: () => !WHP.state().ai }); await tickQuiet(600);

  scene(7);
  await say('Build is used: it drops from 5 to 1.', [act('build')], { tags: [[act('build'), '5 → 1', .5, up]] });
  await say('The others move up: waiting makes an action stronger.', ['animals', 'sponsors', 'cards', 'assoc'].map(act), { tags: ['animals', 'sponsors', 'cards', 'assoc'].map((k, i) => [act(k), `${i + 1} → ${i + 2}`, .5, up]) });

  scene(8);
  await tap(act('animals'), { wait: .9 }); await tap(play, { wait: .9 }); await tap(card('a495'), { wait: .6 });
  await say('Strength 2, a size 4 pen, 14 money: all there.', [around2('/: met$/')]);
  await tap('.wht-liftgo', { wait: .5 });
  await say('Now tap the pen.', [pen(2)], { tags: [[pen(2), 'tap the pen', .5, -.1]] });
  await tap(hex, { wait: 2.2 }); await run(.6);
  await say('Appeal: 1 step each. Conservation: 2 each, 3 after the tenth.', [lane], { sum: '4 appeal + 1 conservation = 4 + 2 = 6 steps', tags: [[lane, '114 - 6 = 108', .5, 1.35]] });

  await to('cards'); scene(9);
  await say('The Cards action draws cards. Strength 4: two.', [act('cards')]);
  await tap(act('cards')); await tap(play, { wait: .4 }); await tap('[data-deck]', { wait: 1.5 });
  await to('sponsors');
  await say('Sponsors: play a sponsor card, or take money. You take 4.', [act('sponsors')]);
  await tap(act('sponsors')); await tap(play, { wait: .4 }); await tap(tok('/Take 4 money/'), { wait: .5 });

  await to('break'); scene(10);
  for (let i = 0; i < 16 && !await F(() => !!document.querySelector('#wh-brkpay')); i++) { await next(); await tickQuiet(1500); }
  await say('Drawing cards and taking money fill the break track. Full: payday.', [word('.wh-payrow', '/You/')], { tags: [[word('.wh-payrow', '/You/'), 'more appeal, more money', .5, 1]] });

  await F(() => { document.querySelector('#wh-paygo').click(); }); await to('project'); scene(11, 'two turns later');
  await tap(beast('a495'), { wait: .6 });
  await say('It counts as Africa. You have two Africa animals.', [africa, around2('/^Adds to your zoo/')]);
  await shut();
  await tap(act('assoc'), { wait: .6 }); await tap(play, { wait: .6 });
  await say('This project needs strength 5 and 2 Africa animals.', [beast('a495'), beast('a472')], { big: tok('/Savanna Trust/'), tags: [[beast('a495'), 'Africa 1', 2, .5], [beast('a472'), 'Africa 2', 2, .5]] });
  await tap(tok('/Savanna Trust/'), { wait: .3 });
  await say('Any bonus will do. Unsure? Take money.', [], { big: tok('/12 money/') });
  await tap(tok('/12 money/'), { wait: .5 });
  await say('Upgrade an action or wake a helper: both good.', [], { big: tok('/helper/i') });
  await tap(tok('/helper/i'), { wait: .8 });
  await say('2 conservation, 4 steps: 103 to go is now 99.', [lane]);

  await to('end'); scene(12, 'much later');
  await say("Skipping ahead. Don't read the board.", [], { dim: 1 });
  await F(c => document.querySelector(c).scrollIntoView({ inline: 'center', block: 'nearest' }), card('a407')); await tickQuiet(200);
  await say('10 to go. This tiger brings 14 steps.', [lane, card('a407')], { sum: '8 appeal + 2 conservation = 8 + 3 + 3 = 14 steps' });
  await tap(card('a407'), { wait: .4 }); await tap('.wht-liftgo'); await F(() => { WHP.hold = () => true; }); await tap(hex, { wait: 1.8 });   // Juniper waits while the words are read
  await say('Your markers passed each other! Juniper gets one last turn.', [lane], { tags: [[lane, '14 - 10 = 4 past', .62, 1.35]] });
  await F(() => { WHP.hold = null; }); await to('final'); await tickQuiet(4000);
  const boxes = [word('#wh-final *', '/^You ?7/'), word('#wh-final *', '/^Juniper ?-20/')];
  await say('Your secret goal adds 3 steps. You: 7 past. Juniper: 20 short.', boxes, { tags: [[boxes[0], '1 conservation, 3 steps', .75, 1], [boxes[0], 'you win', .5, -.02]] });

  scene(13);
  await cut(() => { document.querySelectorAll('#wh-final').forEach(e => e.remove()); localStorage.clear(); WHP.title(); });
  const first = word('#wh-title button', '/First game/');
  await say('Now you: tap First game.', [first]); await tap(first, { wait: 1 });
};
