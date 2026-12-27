// The scenes of the tutorial film, in the order and the words of SCRIPT.md. Every move is a real tap or a move of the game's own computer player.
// `story` in the page plays one fixed game from the start to a named point, so every scene can be recorded on its own.
const story = (point) => {
  const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: 365, map: 'A', first: 0 });
  const top = () => G.pend[G.pend.length - 1], ai = me => WH.apply(G, WHAI.choose(G, top().seat ? 'easy' : me)), mine = () => top() && top().seat === 0 && top().k === 'turn';
  const on = me => { let i = 0; while (!G.over && !mine() && i++ < 500) ai(me); }, use = (a, pick, me) => { WH.apply(G, { t: 'act', a, x: 0 }); WH.apply(G, WH.legal(G).find(pick)); if (me) on(me); };
  while (top().k === 'keep') { const L = WH.legal(G); WH.apply(G, top().seat === 0 && L.find(m => m.c === 'a495') || WHAI.choose(G, top().seat ? 'easy' : 'normal')); }
  const at = p => p === point, done = () => G;
  if (at('start')) return done(); use('build', m => m.b === 'enc4', 'easy'); use('animals', m => m.c === 'a495', 'easy');
  if (at('cards')) return done(); use('cards', m => m.t === 'draw', 'easy');
  if (at('sponsors')) return done(); use('sponsors', m => m.t === 'sbreak', at('break') ? null : 'easy');
  if (at('break')) return done(); ai('easy'); on('easy');
  if (at('project')) return done(); use('assoc', m => m.k === 'proj' && m.p === 'p103' && m.slot === 2); WH.apply(G, { t: 'left', i: 1 }); on('normal');
  let r = 287 * 7919 + 17; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647;   // this mix of careful and quick turns ends with one plain animal
  while (G.turn < 66) { const me = rnd() < .25 ? 'easy' : 'normal'; ai(me); on(me); }
  WH.apply(G, { t: 'act', a: 'animals', x: 0 }); if (top().k === 'animRep') WH.apply(G, { t: 'animRep', yes: false });
  if (at('end')) return done(); WH.apply(G, WH.legal(G).find(m => m.c === 'a407' && m.from === 'hand')); if (top().seat === 0 && top().k === 'animals') WH.apply(G, { t: 'done' });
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

  scene(1);
  await run(.2); await say('You build a zoo. Juniper is your rival.');
  await to('start');
  await say('Appeal: visitors like your zoo. Conservation: you help wild animals.', [mk('appeal', 0), mk('cons', 0), '.whm-racehd']);
  await say("When one zoo's two markers meet, the game ends. Furthest past wins.", [lane], { arrows: inwards });

  scene(2);
  await say('Your zoo, your five actions, your cards.', ['#wh-map', row, hand], { tags: [['#wh-map', 'zoo', .5, .06], [act('cards'), 'actions', .5, up], [card('a495'), 'cards', 1, 1.04]] });
  await say('25 money to spend. 2 secret goals: a bonus at the end.', [coin, phone ? '.wht-goalb' : '.wht-goals']);

  scene(3);
  await say('Each turn, play one action. Its number is its strength.', [row]);

  scene(4);
  await tap(card('a495'), { wait: .7 });
  await say('This animal needs a size 4 pen and 14 money.', [word('.gx-drawer.on *', '/^14$/'), word('.gx-drawer.on *', '/^Size 4$/')]);
  await tap(word('.gx-drawer.on button', '/Close|×/'), { wait: .3 });
  await say('Your pen is size 3. Size 4 costs 8 money.', [pen(1), act('build')], { tags: [[pen(1), 'size 3', .5, -.15]] });
  await tap(act('build')); await tap('[data-chip="enc4"]', { wait: .5 }); await tap(hex, { wait: .5 });
  await say('It must touch your zoo. Covering a symbol gives its bonus.', [around('#wh-map .wh-hex.wh-ghost'), word('.wht-tok', '/Build here/')], { tags: [[around('#wh-map .wh-hex.wh-ghost'), 'X: +1 strength, once', phone ? 2.2 : 2, .2]] });
  await tap(word('.wht-tok', '/Build here/'), { wait: .4 }); await run(3, `() => !!WHP.plan().next`);

  scene(5);
  await run(.4); await tap(juniper, { wait: .8 });
  await say("Juniper gets a university and 2 reputation.", [panel]);
  await say('Reputation, universities, partner zoos, helpers: ignore them in your first game.', [panel]);
  await tap(juniper, { wait: 1.2, till: () => !WHP.state().ai }); await tickQuiet(600);

  scene(6);
  await say('Build is used: it drops from 5 to 1.', [act('build')], { tags: [[act('build'), '5 → 1', .5, up]] });
  await say('The others moved up. Animals went from 1 to 2.', ['animals', 'sponsors', 'cards', 'assoc'].map(act), { tags: ['animals', 'sponsors', 'cards', 'assoc'].map((k, i) => [act(k), `${i + 1} → ${i + 2}`, .5, up]) });
  await say('An action grows stronger the longer you leave it.', [row]);

  scene(7);
  await say('An animal needs strength 2, a big enough pen and the money.', [act('animals'), pen(2), coin], { tags: [[act('animals'), 'strength 2', .5, up], [pen(2), 'size 4', .5, -.1], [coin, '17 money', phone ? 2.2 : .5, phone ? .5 : -.35]] });
  await tap(act('animals')); await tap(play); await tap(card('a495'), { wait: .6 }); await tap('.wht-liftgo'); await tap(hex, { wait: 2.2 }); await run(.6);
  await say('Each appeal is 1 step, each conservation 2. Now 108 to go.', [lane], { sum: '4 appeal + 1 conservation = 4 + 2 = 6 steps' });

  await to('cards'); scene(8);
  await say('The Cards action draws cards. Strength 4 draws two.', [act('cards')]);
  await tap(act('cards')); await tap(play, { wait: .4 }); await tap('[data-deck]', { wait: 1.5 });
  await to('sponsors');
  await say('Sponsors: play a sponsor card, or take money. You take 4.', [act('sponsors')]);
  await tap(act('sponsors')); await tap(play, { wait: .4 }); await tap(word('.wht-tok', '/Take 4 money/'), { wait: .8 });

  await to('break'); scene(9);
  for (let i = 0; i < 16 && !await F(() => !!document.querySelector('#wh-brkpay')); i++) { await next(); await tickQuiet(1500); }
  await say('Break: every few turns, zoos get paid. More appeal, more money.', [word('.wh-payrow', '/You/')]);

  await F(() => { document.querySelector('#wh-paygo').click(); }); await to('project'); scene(10, 'two turns later');
  await say('Projects bring conservation. They need Association at strength 5.', [act('assoc')]);
  await tap(act('assoc')); await tap(play, { wait: .5 });
  await say('This project wants 2 Africa animals. You have 2.', [beast('a495'), beast('a472')], { big: word('.wht-tok', '/Savanna Trust/'), tags: [[beast('a495'), 'Africa 1', 2, .5], [beast('a472'), 'Africa 2', 2, .5]] });
  await tap(word('.wht-tok', '/Savanna Trust/'), { wait: .25 });
  await say('A project also gives one bonus. You take a free pen.', [], { big: word('.wht-tok', '/Take marker 2/') });
  await tap(word('.wht-tok', '/Take marker 2/'), { wait: .8 });
  await say('2 conservation is 4 steps: 103 to go is now 99.', [lane], { sum: '2 conservation = 2 + 2 = 4 steps' });

  await to('end'); scene(11, 'much later');
  await say('14 to go. This tiger brings 8 appeal and 2 conservation.', [lane, card('a407')]);
  await say('After 10 conservation, each one is 3 steps.', [lane, card('a407')], { sum: '8 appeal + 2 conservation = 8 + 6 = 14 steps' });
  await tap(card('a407'), { wait: .5 }); await tap('.wht-liftgo'); await F(() => { WHP.hold = () => true; }); await tap(hex, { wait: 1.8 });   // Juniper waits while the words are read
  await say('Your markers meet! Juniper gets one last turn.', [lane]);
  await F(() => { WHP.hold = null; }); await to('final'); await tickQuiet(4000);
  const boxes = [word('#wh-final *', '/^You ?12/'), word('#wh-final *', '/^Juniper ?-20/')];
  await say('Your secret goal adds 4 conservation. You end 12 past.', [boxes[0]], { sum: '4 conservation = 3 + 3 + 3 + 3 = 12 steps' });
  await say('Juniper is 20 short: you win. If Juniper gets further, you lose.', boxes);

  scene(12);
  await cut(() => { document.querySelectorAll('#wh-final').forEach(e => e.remove()); localStorage.clear(); WHP.title(); });
  const first = word('#wh-title button', '/First game/');
  if (await F(`!!(${first})()`)) { await say('Now you: tap First game.', [first]); await tap(first, { wait: 2.2 }); return; }
  // a build without the First game button: the way through Play
  await say('Now you: tap Play.', ['#wh-start']); await tap('#wh-start');
  const pick = t => `() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 2 && e.textContent.trim() === '${t}').pop()`;
  await say('For a first game: Basic, Base box only and Easy.', [pick('Basic'), pick('Base box only')]);
  for (const t of ['Basic', 'Base box only', 'Easy']) { await F(`(${pick(t)})().scrollIntoView({ block: 'center' })`); await tap(pick(t)); }
  await tap('#wh-qstart', { wait: 1.6 });
};
