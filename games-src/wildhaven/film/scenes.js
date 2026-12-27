// The scenes of the tutorial film, in the order and the words of SCRIPT.md. Every move is a real tap or a move of the game's own computer player.
module.exports = async ({ phone, F, clear, run, say, tap, cut, scene, tickQuiet }, { SEED, ANIMAL }) => {
  const up = phone ? -.3 : -.12, act = k => `[data-act="${k}"]`, card = c => `.wht-hand [data-hand="${c}"]`, mk = (k, s) => `[data-k="mk-${k}-${s}"]`, hex = '#wh-map .wh-hex.wh-legal .wh-hit';
  const word = (sel, re) => `() => [...document.querySelectorAll('${sel}')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 2 && ${re}.test(e.textContent); }).pop()`;
  const lane = () => { const r = [...document.querySelectorAll('.whm-lane')].filter(e => e.getBoundingClientRect().width > 2)[0]; return r; };
  const inwards = () => { const m = k => document.querySelector('[data-k="mk-' + k + '-0"]').getBoundingClientRect(), a = m('appeal'), c = m('cons'), y = a.top + a.height / 2; return [[a.right + 8, y, a.right + 52, y], [c.left - 8, y, c.left - 52, y]]; };
  const row = () => { const r = [...document.querySelectorAll('[data-act]')].map(e => e.getBoundingClientRect()).filter(q => q.width > 2), x = Math.min(...r.map(q => q.left)) - 7, y = Math.min(...r.map(q => q.top)) - 9; return [x, y, Math.max(...r.map(q => q.right)) + 6 - x, Math.max(...r.map(q => q.bottom)) + 6 - y]; };
  const hand = () => { const r = [...document.querySelectorAll('.wht-hand [data-hand]')].map(e => e.getBoundingClientRect()), x = Math.min(...r.map(q => q.left)) - 6, y = Math.min(...r.map(q => q.top)) - 6; return [x, y, Math.max(...r.map(q => q.right)) + 6 - x, Math.min(innerHeight - 5, Math.max(...r.map(q => q.bottom)) + 6) - y]; };
  const eight = () => { const h = [...document.querySelectorAll('.wht-hand [data-hand]')].map(e => e.getBoundingClientRect()), s = [...document.querySelectorAll('.wht-tok')].filter(e => /Suggest/.test(e.textContent)).pop().getBoundingClientRect(), x = Math.min(...h.map(q => q.left)) - 6, y0 = Math.min(...h.map(q => q.top)) - 6, y = s.top < y0 + 20 && s.bottom > y0 ? s.bottom + 9 : y0; return [x, y, Math.max(...h.map(q => q.right)) + 6 - x, Math.max(...h.map(q => q.bottom)) + 6 - y]; };   // the button lies over the cards on the laptop
  // both zoos played on by the computer players: to my turn number `turn`, then `then` more of my moves
  const ahead = (turn, then) => cut(([turn, then]) => {
    const G = WHP.game(), top = () => G.pend[G.pend.length - 1], ai = () => WH.apply(G, WHAI.choose(G, top().seat ? 'easy' : 'normal')); let i = 0;
    while (!G.over && i++ < 9000 && !(top().seat === 0 && top().k === 'turn' && G.turn >= turn)) ai();
    for (i = 0; i < then && !G.over; i++) ai();
    WHP.load(G, WHP.opts());
  }, [turn, then || 0]);
  const next = () => F(() => { if (WHP.plan().next) WHP.plan().next(); });
  const rival = word('div,button,span,p', '/Tap to go on/');

  scene(1);
  await run(.2); await say('Build a zoo and beat your rival, Juniper.');
  await cut(([seed, animal]) => {
    WHP.newGame({ rivals: 1, level: 'easy', seed, first: 0, map: 'A' }); const G = WHP.game(), top = () => G.pend[G.pend.length - 1];
    while (top().k === 'keep') { const L = WH.legal(G); WH.apply(G, top().seat === 0 && L.find(m => m.c === animal) || WHAI.choose(G, top().seat ? 'easy' : 'normal')); }
    WHP.render();
  }, [SEED, ANIMAL]);
  await say('Appeal: visitors like your zoo. Conservation: you help wild animals.', [mk('appeal', 0), mk('cons', 0), '.whm-racehd']);
  await say("When one zoo's two markers meet, the game ends. Furthest past wins.", [lane], { arrows: inwards });

  scene(2);
  await say('Your zoo, five actions, your cards.', ['#wh-map', row, hand], { tags: [['#wh-map', 'zoo', .5, .06], [act('cards'), 'actions', .5, up], [card(ANIMAL), 'cards', 1, 1.04]] });

  scene(3);
  await say('Each turn, play one action. Its number is its strength.', [row]);

  scene(4);
  await say('This animal needs size 4. My pen is size 3.', [card(ANIMAL), '#wh-map .wh-bld[data-bld="1"]']);
  await say('So I build a size 4 pen for 8 money.', [act('build')]);
  await tap(act('build')); await tap('[data-chip="enc4"]'); await tap(hex); await tap(word('.wht-tok', '/Build here/'), { wait: .4 });
  await clear(); await run(3, `() => !!WHP.plan().next`);

  scene(5);
  await say('Now Juniper plays one action too.', [`() => (${rival})().closest('.wht-tray, .wht-turn, .wht-rcard') || (${rival})().parentElement.parentElement`]);
  await tap(rival, { wait: .9 }); await tap(rival, { wait: 1.2, till: () => !WHP.state().ai });

  scene(6);
  await tickQuiet(600);
  await say('Build is used: it drops from 5 to 1.', [act('build')], { tags: [[act('build'), '5 → 1', .5, up]] });
  await say('The others moved up. Animals went from 1 to 2.', ['animals', 'sponsors', 'cards', 'assoc'].map(act), { tags: ['animals', 'sponsors', 'cards', 'assoc'].map((k, i) => [act(k), `${i + 1} → ${i + 2}`, .5, up]) });
  await say('An action grows stronger the longer you leave it.', [row]);

  scene(7);
  await say('Strength 1 brings no animal. Strength 2 brings one.', [act('animals')]);
  await tap(act('animals')); await tap('.wht-tok.wht-prim'); await tap(card(ANIMAL), { wait: .6 });
  await say('It costs 14 money. Size 4 fits my new pen.', [word('.gx-drawer.on *', '/^14$/'), word('.gx-drawer.on *', '/^Size 4$/'), '.wht-liftgo']);
  await tap('.wht-liftgo'); await tap(hex, { wait: 2.2 });
  await say('4 appeal, 1 conservation: 114 to go is now 108.', [lane]);

  scene(8);
  await ahead(8); scene(8, 'a few turns later');
  await say('Cards draws cards. Association runs projects. Sponsors can bring money.', ['cards', 'assoc', 'sponsors'].map(act));

  scene(9);
  await ahead(8, 2);
  for (let i = 0; i < 12 && !await F(() => !!document.querySelector('#wh-brkpay')); i++) { await next(); await tickQuiet(1500); }
  await say('Break: every few turns, zoos get paid. More appeal, more money.', [word('.wh-payrow', '/You/')]);

  scene(10);
  await F(() => { document.querySelector('#wh-paygo').click(); }); await ahead(24); scene(10, 'later');
  await run(.2);
  await tap(act('assoc'));
  await say('Projects need strength 5. Association has 3, two X-tokens add 2.', [act('assoc'), '[data-xd]', '[data-xd]:last-of-type']);
  await tap('[data-xd]', { wait: .4 }); await tap('[data-xd]:not(.wht-xused)', { wait: .4 }).catch(() => tap('[data-xd]', { wait: .4 })); await tap('.wht-tok.wht-prim');
  await say('This project wants 2 Africa icons. I have 2.', [word('.wht-tok', '/Savanna Trust/')]);
  await tap(word('.wht-tok', '/Savanna Trust/'), { wait: .2 });
  // the bonus from the left edge is a detail for later: taken off camera, the one the computer player takes
  await cut(() => { const G = WHP.game(); WH.apply(G, WHAI.choose(G, 'normal')); WHP.render(); });
  await say('It gives 2 conservation: 101 to go is now 97.', [lane]);

  scene(11);
  await ahead(70, 2); scene(11, 'much later');
  await say('Only 10 to go. This bear brings 8 appeal.', [lane, card('a416')]);
  await tap(card('a416'), { wait: .5 }); await tap('.wht-liftgo'); await tap(hex, { wait: 1.8 });
  await say('My markers met! Juniper gets one last turn.', [lane]);
  await ahead(999); await tickQuiet(4000);
  const boxes = [word('#wh-final *', '/^You ?19/'), word('#wh-final *', '/^Juniper ?-9/')];
  await say('A secret goal took me to 19 past. Juniper is 9 short.', boxes);
  await say('I win. With Juniper ahead, I would have lost.', boxes);

  scene(12);
  await cut(() => { document.querySelectorAll('#wh-final').forEach(e => e.remove()); localStorage.clear(); WHP.title(); });
  await say('Now you: tap Play.', ['#wh-start']); await tap('#wh-start');
  const pick = t => `() => { const e = [...document.querySelectorAll('.wh-seg button, button')].filter(e => e.getBoundingClientRect().width > 2 && e.textContent.trim() === '${t}').pop(); return e; }`;
  await say('For a first game: Basic, Base box only and Easy.', [pick('Basic'), pick('Base box only')]);
  for (const t of ['Basic', 'Base box only', 'Easy']) { await F(t => { const e = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 2 && e.textContent.trim() === t).pop(); e.scrollIntoView({ block: 'center' }); }, t); await tap(pick(t)); }
  await tap('#wh-qstart', { wait: 1.6 });
  await say('Keep four cards. Suggest picks good ones for you.', [eight, word('.wht-tok', '/Suggest/')]);
  await tap(word('.wht-tok', '/Suggest/'), { wait: 1.3 });
};
