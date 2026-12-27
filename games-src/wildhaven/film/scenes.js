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
  use('cards', m => m.t === 'draw', 'easy');
  if (at('sponsors')) return G; use('sponsors', m => m.t === 'sbreak');
  if (at('break')) return G; on('easy'); use('animals', m => m.c === 'a472', 'easy');
  if (at('project')) return G; use('assoc', m => m.k === 'proj' && m.p === 'p103' && m.slot === 2); WH.apply(G, { t: 'left', i: 5 }); WH.apply(G, { t: 'choose', o: 'worker' }); on('normal');
  if (at('cards5')) { while (!(mine() && G.pl[0].slots[4] === 'cards' && !G.pl[0].up.cards)) ai('normal'); return G; }
  let r = 151 * 7919 + 17; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647;   // this mix of careful and quick turns ends with one plain animal that takes the markers past each other
  while (G.turn < 76) { const me = rnd() < .25 ? 'easy' : 'normal'; ai(me); on(me); }
  WH.apply(G, { t: 'act', a: 'animals', x: 0 }); if (top().k === 'animRep') WH.apply(G, { t: 'animRep', yes: false });
  if (at('end')) return G; WH.apply(G, WH.legal(G).find(m => m.c === 'a434' && m.from === 'hand')); if (top().seat === 0 && top().k === 'animals') WH.apply(G, { t: 'done' });
  let i = 0; while (!G.over && i++ < 500) WH.apply(G, WHAI.choose(G, 'normal')); if (G.pl[0].endBk && WH.vp(G, 0) !== 7) throw new Error('the last game ends otherwise now'); return G;
};
// another game, played by the computer up to a turn with a sponsor in hand that brings a building
const grove = () => {
  const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: 386, map: 'A', first: 0 }), top = () => G.pend[G.pend.length - 1];
  while (!(G.turn >= 14 && top().seat === 0 && top().k === 'turn')) WH.apply(G, WHAI.choose(G, top().seat ? 'easy' : 'normal')); return G;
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

const film1 = async ctx => {
  const { phone, F, run, say, tap, cut, scene, tickQuiet } = ctx, up = phone ? -.3 : -.12, to = p => load(ctx, story, p);
  scene(1);
  await run(.2); await say('You build a zoo. Juniper is your rival.');
  await to('keep');
  await say('Your two markers meet: game over. The zoo that got further wins.', [lane], { arrows: inwards });

  scene(2);
  await say('Keep 4 of 8 cards. Not sure? Tap Suggest.', [hand, tok('/Suggest/')]);
  await tap(tok('/Suggest/'), { wait: .4 });
  const picks = await F(() => (WHP.ui().picks || []).slice().sort().join()); if (picks !== 'a472,a495,s213,s235') throw new Error('Suggest marks other cards now (' + picks + '): the story needs a new hand');
  await say('2 animals, 2 sponsors: fine. Sponsors bring you bonuses.', ['s213', 's235', 'a495', 'a472'].map(card), { tags: [[card('s235'), 'sponsors', phone ? 0 : 0, phone ? -.02 : -.06], [card('a495'), 'animal', .5, phone ? -.02 : -.06], [card('a472'), 'animal', .5, 1]] });
  await tap(tok('/^Keep/'), { wait: .2 });

  await to('start'); scene(3);
  await say('One action each turn. Its number is its strength.', [row]);

  scene(4);
  await tap(card('a495'), { wait: .5 });
  await say('Red line: not yet. This animal needs a size 4 pen.', [around('.gx-drawer.on *', '/^An empty pen/')]);
  await tap(word('.gx-drawer.on button', '/Close|×/'), { wait: .2 });
  await tap(act('build'), { wait: .7 }); await tap('[data-chip="enc4"]', { wait: .6 }); await tap(hex, { wait: .3 });
  await say('The new pen must touch your zoo.', [around('#wh-map .wh-hex.wh-ghost'), tok('/Build here/')]);
  await wait(ctx); await tap(tok('/Build here/'), { wait: 1.2 }); await tickQuiet(1500);
  await say('Covered symbol: +1 X-token. Spend it later for +1 strength.', [pen(2)], { tags: [[pen(2), '+1 X-token', phone ? 1.6 : 1.8, .3]] });

  await to('pen'); scene(5);
  const others = ['animals', 'sponsors', 'cards', 'assoc'];
  await say('Used: Build drops to 1. The other four grow.', [act('build'), ...others.map(act)], { tags: [[act('build'), '5 → 1', .5, up], ...others.map((k, i) => [act(k), `${i + 1} → ${i + 2}`, .5, up])] });

  scene(6);
  await tap(act('animals'), { wait: .3 }); await tap(play, { wait: .3 }); await tap(card('a495'), { wait: .5 });
  await say('All green now. Placing one animal needs Animals at strength 2.', [around('.gx-drawer.on *', '/: met$/')]);
  await tap('.wht-liftgo', { wait: .3 });
  await say('Now tap the pen.', [pen(2)]);
  await wait(ctx); await tap(hex, { wait: 1.6 }); await tickQuiet(1500);
  await say('+4 appeal, +1 conservation: your markers come closer.', [lane]);

  await to('sponsors'); scene(7);
  await say('Little money? Sponsors: play a sponsor card, or take money.', [act('sponsors')]);
  await tap(act('sponsors'), { wait: .4 }); await tap(play, { wait: .5 }); await wait(ctx); await tap(tok('/Take 4 money/'), { wait: .6 });
  await say('Drawing cards and taking money fill the break track.', [], { track: { of: 9, steps: [[2, 'Cards: +2'], [4, '4 money: +4'], [3, 'Juniper: full!']] } });

  await to('break'); scene(8);
  const quiet = async (till, look) => { for (let i = 0; i < 20 && !await F(till); i++) { await F(look => { const G = WHP.game(), t = G.pend[G.pend.length - 1]; if (t && t.seat === 0 && t.k === 'handLimit' && !WHP.state().ai) look || WHP.act(WHAI.choose(G, 'easy')); else if (WHP.plan().next) WHP.plan().next(); }, look); await tickQuiet(1500); } };
  await quiet(() => { const t = WHP.game().pend.slice(-1)[0], h = document.querySelector('.wht-hand [data-hand]'); return t.seat === 0 && t.k === 'handLimit' && !WHP.state().ai && !WHP.state().aiTap && h && h.getBoundingClientRect().width > 2; }, true);
  await say('Track full: break! Too many cards? Discard down to 3.', [hand]);
  await tap(card('p132'), { wait: .4 });
  if (await F(() => { const e = document.querySelector('.wht-liftgo'); return !!e && e.offsetWidth > 2; })) await tap('.wht-liftgo', { wait: .3 });
  await ctx.clear();
  await quiet(() => !!document.querySelector('#wh-brkpay'));
  await say('Then payday. More appeal, more money.', [word('.wh-payrow', '/You/')]);

  await F(() => { document.querySelector('#wh-paygo').click(); }); await to('end'); scene(9, 'much later');
  await F(c => document.querySelector(c).scrollIntoView({ inline: 'center', block: 'nearest' }), card('a434')); await tickQuiet(200);
  await say('Much later. This animal is enough to finish.', [lane, card('a434')]);
  await tap(card('a434'), { wait: .3 }); await tap('.wht-liftgo', { wait: .2 }); await wait(ctx); await tap(hex, { wait: 1.6 }); await tickQuiet(1500);
  await say('Your markers passed each other. Juniper gets one last turn.', [lane]);
  await to('final'); await tickQuiet(4000);
  const boxes = [word('#wh-final *', '/^You ?7/'), word('#wh-final *', '/^Juniper ?-22/')];
  await say('Your secret goal adds 3. You got further: you win!', boxes, { tags: [[boxes[0], '4 + 3 = 7', .5, 1]] });

  scene(10);
  await cut(() => { document.querySelectorAll('#wh-final').forEach(e => e.remove()); localStorage.clear(); WHP.title(); });
  await say('Now you: tap First game.', [first]); await tap(first, { wait: .6 });
};

const film2 = async ctx => {
  const { phone, F, run, say, tap, cut, scene, tickQuiet } = ctx, to = p => load(ctx, story, p);
  const marker = i => tok(`/^Take marker ${i}/`);
  await to('project'); scene(1);
  await say('Association: a helper does one task.', [act('assoc')]);
  await tap(act('assoc'), { wait: .3 }); await tap(play, { wait: .5 });

  scene(2);
  const needs = (re, n) => ({ tags: [[tok(re), 'strength ' + n, phone ? .5 : -.27, phone ? n === 4 ? 1.4 : -.3 : .5]] });
  await say('Reputation: more of the cards on display come within reach.', [tok('/Gain reputation/'), ...(phone ? [] : [word('#wht *', '/^You reach card/')])], needs('/Gain reputation/', 2));
  await say('Partner zoo: animals from there cost 3 money less.', [tok('/Partner zoo/')], needs('/Partner zoo/', 3));
  await say('University: research signs some cards need, or hand limit 5.', [tok('/University/')], needs('/University/', 4));

  scene(3);
  await say('Project: this one counts Africa signs. You have two.', [beast('a495'), beast('a472'), tok('/Savanna Trust/')], { tags: [[beast('a495'), '1 ', 1.9, .5, 'afr'], [beast('a472'), '2 ', 1.9, .5, 'afr'], ...needs('/Savanna Trust/', 5).tags] });
  await tap(tok('/Savanna Trust/'), { wait: .5 });

  scene(4);
  await say('Pick one bonus. These four pay again at every break.', [1, 2, 3, 4].map(marker));
  await say('These three pay only once.', [5, 6, 7].map(marker));
  await wait(ctx); await tap(tok('/12 money/'), { wait: 1 }); await tickQuiet(800);
  await say('+2 conservation. Each is 2 steps; after the tenth, 3.', [lane]);

  scene(5);
  await say('Upgrade: one action becomes stronger, until the end.', [tok('/Upgrade/')]);
  await say('Helper: one more Association task before every break.', [tok('/helper/i')]);
  await tap(tok('/helper/i'), { wait: .6 });

  await load(ctx, grove); scene(6, 'another game');
  await tap(act('sponsors'), { wait: .2 }); await tap(play, { wait: .3 }); await tap(card('s248'), { wait: .4 }); await tap('.wht-liftgo', { wait: .4 });
  await say('Some sponsors bring a building. Tap its place.', [card('s248'), around('#wh-map .wh-hex.wh-legal')]);
  const cell = await F(() => { const l = WH.legal(WHP.game()).filter(m => m.c === 's248'), n = {}; l.forEach(m => m.cells.forEach(k => { n[k] = (n[k] || 0) + 1; })); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; });
  await tap(`#wh-map .wh-hex[data-cell="${cell}"] .wh-hit`, { wait: .4 });
  await say('Turn it as you like. Then tap Build here.', [around('#wh-map .wh-hex.wh-ghost'), tok('/Turn it/'), tok('/Build here/')]);
  await tap(tok('/Turn it/'), { wait: .5 }); await tap(tok('/Turn it/'), { wait: .5 }); await wait(ctx); await tap(tok('/Build here/'), { wait: 1 });

  await to('cards5'); scene(7);
  await tap(act('cards'), { wait: .4 }); if (await F(`!!document.querySelector('${play}')`)) await tap(play, { wait: .4 });
  await say('Cards: tap the deck to draw.', ['[data-deck]']);
  await say('With strength 5 you may take a shown card.', [0, 1, 2, 3, 4, 5].map(i => `[data-disp="${i}"].wht-lit`));
  await tap('[data-disp="2"].wht-lit', { wait: .4 }); await tap('.wht-liftgo', { wait: .5 });

  await to('start'); scene(8);
  await F(() => WHM.goalsWin()); await tickQuiet(1200);
  await say('Two secret goals. At 10 conservation you keep only one.', [], { dim: 0 });

  scene(9);
  await tap(word('.gx-drawer.on button', '/Close|×/'), { wait: .4 }); await cut(() => { localStorage.clear(); WHP.title(); });
  await say('Now you know it all.');
};

module.exports = { film1: { scenes: 10, play: film1 }, film2: { scenes: 9, play: film2 } };
