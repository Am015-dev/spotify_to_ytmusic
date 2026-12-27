// The scenes of the two tutorial films, in the order and the words of SCRIPT.md. Every move is a real tap or a move of the game's own computer player.
// `story` in the page plays one fixed game from the start to a named point, so every scene can be recorded on its own.
const story = (point) => {
  const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: 365, map: 'A', first: 0 });
  const top = () => G.pend[G.pend.length - 1], mine = () => top() && top().seat === 0 && top().k === 'turn', keep = ['s213', 's235', 'a495', 'a472'];   // what Suggest marks
  const ai = me => WH.apply(G, !top().seat && top().k === 'sell' ? { t: 'stop' } : !top().seat && top().k === 'finalDrop' ? { t: 'dropFinal', f: 'f009' } : WHAI.choose(G, top().seat ? 'easy' : me));   // no card is sold: an empty hand would leave an empty table
  const on = me => { let i = 0; while (!G.over && !mine() && i++ < 500) ai(me); }, use = (a, pick, me) => { WH.apply(G, { t: 'act', a, x: 0 }); WH.apply(G, WH.legal(G).find(pick)); if (me) on(me); };
  const at = p => p === point;
  if (at('keep')) return G; while (top().k === 'keep') WH.apply(G, top().seat === 0 ? { t: 'keep', c: keep.shift() } : WHAI.choose(G, 'easy'));
  if (at('start')) return G; use('build', m => m.b === 'enc4', 'easy');
  if (at('pen')) return G; use('animals', m => m.c === 'a495', 'easy');
  if (at('cards')) return G; use('cards', m => m.t === 'draw', 'easy');
  if (/^(partner|africa)$/.test(point)) {   // film 2 takes a partner zoo here, then four quiet turns up to the project
    if (at('partner')) return G; use('assoc', m => m.k === 'zoo' && m.c === 'afr', 'easy'); use('sponsors', m => m.t === 'sbreak', 'easy'); use('cards', m => m.t === 'draw', 'easy');
    use('animals', m => m.c === 'a472', 'easy'); use('build', m => m.b === 'pavilion', 'easy'); return G;
  }
  if (at('sponsors')) return G; use('sponsors', m => m.t === 'sbreak');
  if (at('break')) return G; on('easy'); use('animals', m => m.c === 'a472', 'easy');
  if (at('project')) return G;
  use('assoc', m => m.k === 'proj' && m.p === 'p103' && m.slot === 2); WH.apply(G, { t: 'left', i: 5 }); WH.apply(G, { t: 'choose', o: 'worker' }); on('normal');
  let r = 151 * 7919 + 17; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647;   // this mix of careful and quick turns ends with one plain animal that takes the markers past each other
  while (G.turn < 76) { const me = rnd() < .25 ? 'easy' : 'normal'; ai(me); on(me); }
  WH.apply(G, { t: 'act', a: 'animals', x: 0 }); if (top().k === 'animRep') WH.apply(G, { t: 'animRep', yes: false });
  if (at('end')) return G; WH.apply(G, WH.legal(G).find(m => m.c === 'a434' && m.from === 'hand')); if (top().seat === 0 && top().k === 'animals') WH.apply(G, { t: 'done' });
  let i = 0; while (!G.over && i++ < 500) WH.apply(G, WHAI.choose(G, 'normal')); if (G.pl[0].endBk && WH.vp(G, 0) !== 7) throw new Error('the last game ends otherwise now'); return G;
};
const act = k => `[data-act="${k}"]`, card = c => `.wht-hand [data-hand="${c}"]`, mk = (k, s) => `[data-k="mk-${k}-${s}"]`, hex = '#wh-map .wh-hex.wh-legal .wh-hit', play = '.wht-tok.wht-prim', coin = '.wht-purse';
const word = (sel, re) => `() => [...document.querySelectorAll('${sel}')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 2 && ${re}.test(e.textContent); }).pop()`;
const lane = () => [...document.querySelectorAll('.whm-lane')].filter(e => e.getBoundingClientRect().width > 2)[0];
const inwards = () => { const m = k => document.querySelector('[data-k="mk-' + k + '-0"]').getBoundingClientRect(), a = m('appeal'), c = m('cons'), y = a.top + a.height / 2; return [[a.right + 8, y, a.right + 52, y], [c.left - 8, y, c.left - 52, y]]; };
// one ring around several things: what `sel` finds, kept when `re` fits the words
const around = (sel, re = '/^/') => `() => { const r = [...document.querySelectorAll('${sel}')].filter(e => ${re}.test(e.textContent.trim()) && e.textContent.length < 120).map(e => e.getBoundingClientRect()).filter(q => q.width > 2); if (!r.length) return null; const x = Math.max(4, Math.min(...r.map(q => q.left)) - 7), y = Math.min(...r.map(q => q.top)) - 6; return [x, y, Math.min(innerWidth - 4, Math.max(...r.map(q => q.right)) + 7) - x, Math.min(innerHeight - 5, Math.max(...r.map(q => q.bottom)) + 6) - y]; }`;
const row = around('[data-act]'), hand = around('.wht-hand [data-hand]'), pen = i => `#wh-map .wh-bld[data-bld="${i}"]`, beast = c => `() => document.querySelector('#wh-map .wh-animal[data-an="${c}"]')`;
const tok = re => word('.wht-tok, .wh-choice, [data-tok]', re), first = word('#wh-title button', '/First game/');
const wait = ctx => ctx.F(() => { WHP.hold = () => true; }), goOn = ctx => ctx.F(() => { WHP.hold = null; });   // Juniper waits while the words about my turn are read
const load = (ctx, fn, point = '') => goOn(ctx).then(() => ctx.cut(`(${fn})('${point}')`, true));

// which marker is which: one label above its marker, one below
const names = (phone, a, c) => [[mk('appeal', 0), a + 'appeal', a ? .5 : 1.6, -.75], [mk('cons', 0), c + 'conservation', a ? .5 : -1, 1.8]];

const film1 = async ctx => {
  const { phone, F, run, say, tap, cut, scene, tickQuiet } = ctx, up = phone ? -.3 : -.12, to = p => load(ctx, story, p);
  scene(1);
  await run(.2); await say('You build a zoo. Juniper is your rival.');
  await to('keep');
  await say('Your two markers meet: game over. The zoo that got further wins.', [lane], { arrows: inwards, tags: names(phone, '', '') });

  scene(2);
  await say('Keep 4 of 8 cards. Not sure? Tap Suggest.', [hand, tok('/Suggest/')]);
  await tap(tok('/Suggest/'), { wait: .4 });
  const picks = await F(() => (WHP.ui().picks || []).slice().sort().join()); if (picks !== 'a472,a495,s213,s235') throw new Error('Suggest marks other cards now (' + picks + '): the story needs a new hand');
  await say('2 animals, 2 sponsors: fine. Sponsors give bonuses.', ['s213', 's235', 'a495', 'a472'].map(card), { tags: [[card('s235'), 'sponsors', phone ? 0 : 0, phone ? -.02 : -.06], [card('a495'), 'animal', .5, phone ? -.02 : -.06], [card('a472'), 'animal', .5, 1]] });
  await say('Yellow number: price. Purple number: strength you need.', [card('s235'), card('a495')], { tags: [[card('s235'), 'needs strength 3', .5, -.04], [card('a495'), '14 money', .5, -.04], [card('a495'), 'pen size 4', .5, 1.02]] });
  await tap(tok('/^Keep/'), { wait: .2 });

  await to('start'); scene(3);
  await say('One action each turn. Its number is its strength.', [row]);

  scene(4);
  await tap(card('a495'), { wait: .5 });
  await say('Red line: not yet. This animal needs a size 4 pen.', [around('.gx-drawer.on *', '/^An empty pen/')]);
  await tap(word('.gx-drawer.on button', '/Close|×/'), { wait: .2 });
  await say('Tap Build.', [act('build')]);
  await tap(act('build'), { wait: .7 }); await tap('[data-chip="enc4"]', { wait: .6 }); await tap(hex, { wait: .3 });
  await say('The new pen must touch your zoo.', [around('#wh-map .wh-hex.wh-ghost'), tok('/Build here/')]);
  await wait(ctx); await tap(tok('/Build here/'), { wait: 1.2 }); await tickQuiet(1500);
  await say('It covered a symbol: that pays +1 X-token.', [pen(2)], { tags: [[pen(2), '+1 X-token', phone ? 1.6 : 1.8, .3]] });

  await to('pen'); scene(5);
  const others = ['animals', 'sponsors', 'cards', 'assoc'];
  await say('Used: Build drops to 1. Those before it move up.', [act('build'), ...others.map(act)], { tags: [[act('build'), '5 → 1', .5, up], ...others.map((k, i) => [act(k), `${i + 1} → ${i + 2}`, .5, up])] });

  scene(6);
  await tap(act('animals'), { wait: .3 }); await tap(play, { wait: .3 }); await tap(card('a495'), { wait: .5 });
  await say('All green. One animal needs Animals at strength 2.', [around('.gx-drawer.on *', '/: met$/')]);
  await tap('.wht-liftgo', { wait: .3 });
  await wait(ctx); await tap(hex, { wait: 1.6 }); await tickQuiet(1500);
  await say('+4 appeal, +1 conservation: your markers come closer.', [lane]);

  await to('sponsors'); scene(7);
  await say('Little money? Sponsors: play a sponsor card, or take money.', [act('sponsors')]);
  await tap(act('sponsors'), { wait: .4 }); await tap(play, { wait: .5 }); await wait(ctx); await tap(tok('/Take 4 money/'), { wait: .6 });
  await say('Drawing cards and taking money fill the break track.', [], { track: { name: 'Break track', of: 9, steps: [[2, 'Cards: +2'], [4, '4 money: +4'], [3, 'Juniper: full!']] } });

  await to('break'); scene(8);
  const quiet = async (till, look) => { for (let i = 0; i < 20 && !await F(till); i++) { await F(look => { const G = WHP.game(), t = G.pend[G.pend.length - 1]; if (t && t.seat === 0 && t.k === 'handLimit' && !WHP.state().ai) look || WHP.act(WHAI.choose(G, 'easy')); else if (WHP.plan().next) WHP.plan().next(); }, look); await tickQuiet(1500); } };
  await quiet(() => { const t = WHP.game().pend.slice(-1)[0], h = document.querySelector('.wht-hand [data-hand]'); return t.seat === 0 && t.k === 'handLimit' && !WHP.state().ai && !WHP.state().aiTap && h && h.getBoundingClientRect().width > 2; }, true);
  await say('Track full: break! Discard down to 3 cards.', [hand]);
  await tap(card('p132'), { wait: .4 });
  if (await F(() => { const e = document.querySelector('.wht-liftgo'); return !!e && e.offsetWidth > 2; })) await tap('.wht-liftgo', { wait: .3 });
  await ctx.clear();
  await quiet(() => !!document.querySelector('#wh-brkpay'));
  await say('Then payday. More appeal, more money.', [word('.wh-payrow', '/You/')]);

  await F(() => { document.querySelector('#wh-paygo').click(); }); await to('end'); scene(9, 'much later');
  await F(c => document.querySelector(c).scrollIntoView({ inline: 'center', block: 'nearest' }), card('a434')); await tickQuiet(200);
  await say('Much later: this animal is enough.', [lane, card('a434')], { tags: names(phone, '35 ', '29 ') });
  await tap(card('a434'), { wait: .3 }); await tap('.wht-liftgo', { wait: .2 }); await wait(ctx); await tap(hex, { wait: 1.6 }); await tickQuiet(1500);
  await say('Your markers passed. Juniper gets one last turn, then goals count.', [lane], { tags: names(phone, '41 ', '29 ') });
  await to('final'); await tickQuiet(4000);
  const boxes = [word('#wh-final *', '/^You ?7/'), word('#wh-final *', '/^Juniper ?-22/')];
  await say('You: 7 past. Juniper: 22 short. You win!', boxes);

  scene(10);
  await cut(() => { document.querySelectorAll('#wh-final').forEach(e => e.remove()); localStorage.clear(); WHP.title(); });
  await say('Now you: tap First game.', [first]); await tap(first, { wait: .6 });
};

const film2 = async ctx => {
  const { phone, F, run, say, tap, scene, tickQuiet } = ctx, to = p => load(ctx, story, p), hold = async () => { await tickQuiet(1500); };
  await to('cards'); scene(1);
  await tap(act('cards'), { wait: .5 }); await tap(play, { wait: .5 }); await hold();
  await say('Cards: tap the deck. At strength 4 you draw 2.', ['[data-deck]']);
  await say('At strength 5: or take a shown card.', [0, 1, 2, 3, 4, 5].map(i => `[data-disp="${i}"]`));
  await wait(ctx); await tap('[data-deck]', { wait: 1 }); await hold();
  await F(() => { const h = document.querySelector('.wht-hand'); h.scrollLeft = h.scrollWidth; }); await tickQuiet(200);
  await say('Two new cards.', ['a474', 'p132'].map(card));

  await to('partner'); scene(2);
  await tap(act('assoc'), { wait: .5 }); await tap(play, { wait: .5 });
  const open = await F(`!!(${tok('/Africa/')})()`), zoo = tok(open ? '/Africa/' : '/Partner zoo/');   // the laptop has room for all five zoos at once
  await say('Association: take a partner zoo. Some animals need one.', [zoo]);
  if (!open) await tap(zoo, { wait: .5 }); await wait(ctx); await tap(tok('/Africa/'), { wait: 1 }); await hold();
  await say('Now your Africa animals cost 3 money less.', [card('a472')], { tags: [[card('a472'), '12 → 9', .5, -.06]] });

  await to('africa'); scene(3, 'later');
  await tap(act('assoc'), { wait: .4 }); await tap(play, { wait: .4 });
  await say('A project: it needs 2 Africa signs.', [beast('a495'), beast('a472'), tok('/Savanna Trust/')], { tags: [[beast('a495'), '1 ', 1.9, .5, 'afr'], [beast('a472'), '2 ', 1.9, .5, 'afr']] });
  await tap(tok('/Savanna Trust/'), { wait: .5 });
  await say('Pick one bonus. We take 5 money, again at every break.', [FIVE]);
  await wait(ctx); await tap(FIVE, { wait: 1 }); await hold();
  await say('It pays 2 conservation. 1 conservation = 2 steps.', [lane], { tags: [[lane, '4 steps closer', .5, 1.6]] });

  scene(4);
  await say('You reached 2 conservation: choose upgrade or helper.', [tok('/Upgrade/'), tok('/helper/i')], { tags: phone ? [[tok('/Upgrade/'), 'stronger action', .4, 1.4], [tok('/helper/i'), 'one more task', .6, 1.4]] : [[tok('/Upgrade/'), 'stronger action', -.35, .5], [tok('/helper/i'), 'one more task', -.33, .5]] });
  await tap(tok('/helper/i'), { wait: .8 }); await ctx.clear(); await hold();
  await say('The bonus paid 5: you have 12 money.', [coin]);

  scene(5);
  await say('Everything else the game tells you when it comes.');
};
const FIVE = tok('/^\\+?5 money/');

module.exports = { film1: { scenes: 10, pace: [1, .4], play: film1 }, film2: { scenes: 5, pace: [1.1, .4], play: film2 } };
