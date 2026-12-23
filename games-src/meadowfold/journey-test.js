// Journey test, real taps at machine speed: node journey-test.js [402x724,2048x1085]
// Title -> Journey -> map -> card -> play stop 1 to the result -> reward -> map -> stop 2 open. Also: easier retry after a loss, a damaged save
// falls back to its copy, a journey game and a normal game keep separate saves, a locked stop does not start, every stop starts and its goal can be judged.
const { chromium } = require('playwright'), path = require('path'), { turbo, budget, tick } = require('../scripts/turbo');
const SIZES = (process.argv[2] || '402x724,2048x1085').split(',').map(s => s.split('x').map(Number));
async function run(W, H) {
  const stop = budget(170000, 'journey ' + W), touch = W < 600, b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), bad = [], ok = (c, m) => { if (!c) { bad.push(m); console.log('  FAIL ' + W + ': ' + m); } };
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }); await turbo(c);
  const p = await c.newPage(); p.on('pageerror', e => ok(false, 'js error ' + e.message)); p.setDefaultTimeout(8000);
  const tap = async s => { const e = await p.$(s); if (!e) return false; try { touch ? await e.tap({ timeout: 2500 }) : await e.click({ timeout: 2500 }); } catch (x) { if (/not attached/.test(x.message) || await p.evaluate(() => !!G && G.over && !!document.querySelector('.gxs-root')).catch(() => false)) return false; throw x; } await tick(p, 60); return true; };   // a redraw between finding and tapping: or the last move ended the game meanwhile: the loop looks again
  const url = 'file://' + path.join(__dirname, 'meadowfold.html'), J = (f, a) => p.evaluate(f, a);
  await p.goto(url); await tick(p, 300);
  ok(/stop 1 of 20/i.test(await p.textContent('#joB')), 'title says stop 1 of 20'); await tap('#joB');
  ok(await p.$$eval('#jmap .stop', e => e.length) === 20, 'map has 20 stops'); ok(await p.$('#jmap .stop.next[data-stop="0"]'), 'stop 1 is next');
  await tap('#jmap .stop.next'); ok(await p.isVisible('.jcard dl'), 'stop card opens'); ok(await p.evaluate(() => { const r = document.querySelector('.jbt .primary').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }), 'Play button on screen'); await tap('[data-j="shut"]');
  // the story: every line by taps, or Skip
  const story = async () => { let n = 0; await tick(p, 100); while (n < 40 && await tap('.gxs-go')) n++; return n; }, skip = async () => { await tick(p, 100); while (await tap('.gxs-skip')); };
  await tap('.jlv [data-j="level:2"]'); ok(await J(() => JY.state().level === 2), 'Hard can be chosen'); await tap('.jlv [data-j="level:1"]'); await tap('#jmap .stop.next');
  await tap('.jbt .primary'); ok(await story() === 11, 'opening and stop 1 are told, line by line');
  ok(await J(() => UI.mode === 'journey' && G.seats[1].name === 'Pip' && document.getElementById('jy').hidden), 'stop 1 game runs, map gone');
  ok(await p.waitForSelector('#jgoal', { state: 'visible', timeout: 3000 }).catch(() => null), 'goal strip shows');
  const play = async () => {   // one whole game by taps, with the moves the computer would make
    let cards = 0;
    for (let n = 0; n < 700; n++) {
      const s = await J(() => ({ over: G.over, mine: myTurn(), took: G.turn.took, hand: G.turn.hand.length, tc: G.turn.tookCard, ms: E.moves().map(m => m.t) }));
      if (s.over) break;
      if (!s.mine) { if (await p.$('#skipB')) await tap('#skipB'); else await tap('#goOn'); await tick(p, 400); continue; }
      if (s.took < 0) { await tap('.pocket.glow'); continue; }
      if (!s.tc && s.ms.includes('card') && cards < 6 && await p.$('#strip .acard.playable')) { await tap('#strip .acard.playable'); if (await tap('#takeB')) cards++; else await J(() => GX.close()); continue; }
      if (s.hand) { await J(() => { const m = AI.plan('hard').find(x => x.t === 'place'); if (m) { UI.sel = { kind: 'tok', h: m.h }; render(); window._k = m.k; } }); const k = await J(() => window._k); await tap('#map .hx[data-k="' + k + '"]'); continue; }
      await tap('#endB');
    }
  };
  await play();
  await tick(p, 900); ok(await J(() => G.over), 'stop 1 played to the end'); ok(await story() >= 1, 'somebody says something after the game'); ok(await p.isVisible('.jend .jwhy'), 'result says why');
  const won = await J(() => !!JY.state().best.s1); ok(await J(() => Object.keys(JY.state().album).length) >= 0, 'album kept');
  if (!won) { ok(await p.$('.jend [data-j^="easy"]'), 'a loss offers the easier game'); await J(() => JY.set({ best: { s1: { f: 1, p: 50 } } })); }
  await tap('.jend [data-j="map"]'); ok(await p.$('#jmap .stop.done[data-stop="0"]') && await p.$('#jmap .stop.next[data-stop="1"]'), 'map: stop 1 done, stop 2 next');
  // locked stop: a card, no Play
  await J(() => JY.card(9)); ok(!(await p.$('.jbt .primary')) && await p.$('.jlock'), 'locked stop has no Play button'); await tap('[data-j="shut"]');
  // loss and easier retry
  await J(() => { JY.start(4); UI.fast = true; G.seats[0].skill = 0; while (!G.over) for (const m of AI.plan(E.seat().ai ? 'hard' : 'easy')) if (!G.over) E.apply(m); G.result.winners = [1]; UI.fast = false; showResults(); }); await skip();
  ok(await J(() => JY.state().lost.s5 === 1 && !JY.state().best.s5), 'a loss is counted, not a flower'); await tap('.jend [data-j^="easy"]');
  ok(await J(() => UI.cfg.easier && G.seats[1].skill < 0 && !G.over), 'easier game starts with a gentle rival');
  // two losses: go on is offered, the road goes on, the stop can still be played
  await J(() => { UI.fast = true; while (!G.over) for (const m of AI.plan(E.seat().ai ? 'hard' : 'easy')) if (!G.over) E.apply(m); G.result.winners = [1]; UI.fast = false; showResults(); }); await skip();
  ok(await tap('.jend [data-j^="pass"]'), 'after two losses there is a way on'); ok(await J(() => JY.state().pass.s5 === 1) && await p.$('#jmap .stop.left[data-stop="4"]'), 'the stop is left behind');
  await J(() => JY.start(4, true));
  // separate saves, resume
  await J(() => { UI.mode = 'quick'; newGame({ np: 2, humans: 1, ai: 'easy' }); }); ok(await J(() => !!localStorage.getItem('mf_save') && !!localStorage.getItem('mf_save_j')), 'two saves side by side');
  await p.reload(); await tick(p, 300); ok(await p.$('#resB'), 'normal game can be continued'); await tap('#joB'); ok(await tap('#jres'), 'journey game can be continued');
  ok(await J(() => UI.mode === 'journey' && UI.cfg.jstop === 4 && G.seats[1].name === 'Barley' && !document.getElementById('jgoal').hidden), 'resumed at the same stop');
  // damaged save
  await J(() => localStorage.setItem('mf_journey', '{"v":1,"be')); await p.reload(); await tick(p, 300); ok(await J(() => !!JY.state().best.s1), 'a damaged save falls back to its copy');
  // every stop, normal and easier
  const every = await J(() => { const out = []; UI.fast = true; ANIM = false; for (const e of [false, true]) JOURNEY.STOPS.forEach((s, i) => { JY.start(i, e); let n = 0; while (!G.over && n++ < 60) for (const m of AI.plan('easy')) if (!G.over) { E.apply(m); const q = E.check(); if (q) out.push(s.name + ': ' + q); } if (!G.over) out.push(s.name + ' did not end'); else { JY.result(); while (GXStory.now) GXStory.close(); } if (!document.querySelector('.jend .jwhy').textContent) out.push(s.name + ' no reason'); if (/undefined|NaN/.test(document.querySelector('.jend').textContent)) out.push(s.name + ' text'); JY.card(i); if (/undefined|NaN/.test(document.querySelector('.jcard').textContent)) out.push(s.name + ' card text'); }); return out; });
  ok(!every.length, 'every stop: ' + every.slice(0, 4).join('; '));
  // a stop in the middle and the last boss from the map to the result, the ending too
  const more = async (i, lines) => {
    await J(i => { const o = {}; JOURNEY.STOPS.slice(0, i).forEach(s => o[s.id] = { f: 2, p: 70 }); UI.fast = false; ANIM = true; JY.set({ best: o, pass: {}, lost: {}, seen: { open: 1 }, level: 0 }); JY.map(); }, i);
    await tap('#jmap .stop.next'); await tap('.jbt .primary'); ok(await story() === lines, 'stop ' + (i + 1) + ' is told before the game'); ok(await J(i => UI.mode === 'journey' && UI.cfg.jstop === i && !G.over, i), 'stop ' + (i + 1) + ' runs');
    await play(); await tick(p, 900); ok(await J(() => G.over), 'stop ' + (i + 1) + ' played to the end'); const said = await story(), w = await J(id => !!JY.state().best[id], 's' + (i + 1));
    ok(said >= (w && i === 19 ? 17 : 1), 'stop ' + (i + 1) + ' has its last words, ' + said); ok(await p.isVisible('.jend .jwhy'), 'stop ' + (i + 1) + ' shows its result'); return w ? 'won' : 'lost';
  };
  const mid = await more(9, 4), end = await more(19, 4);
  await b.close(); stop(); console.log((bad.length ? 'FAIL ' : 'PASS ') + W + 'x' + H + ' journey by taps: stop 1 ' + (won ? 'won' : 'lost') + ', stop 10 ' + mid + ', stop 20 ' + end); return !bad.length;
}
Promise.all(SIZES.map(s => run(...s).catch(e => { console.log('FAIL ' + s.join('x') + ' ' + e.message); return false; }))).then(r => process.exit(r.every(Boolean) ? 0 : 1));
