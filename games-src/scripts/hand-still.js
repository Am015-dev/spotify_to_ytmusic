// Do the cards that stay in my hand keep their place while I choose and lay cards (PLAYBOOK-MISTAKES 1.6)?
//   node scripts/hand-still.js <base url> [slug...]      no slug = every game below; W=phone|laptop limits the size, SHOTS=dir keeps a picture of the worst moment
// Opens the game, starts a normal game with real taps, notes where every hand card lies when my turn starts, then lays, picks and takes back cards.
// SLIDES = a card that stayed moved more than 6 px before the turn was over or new cards came. "ends turn" = laying a card ends the turn at once (picking was still measured).
const { chromium } = require('playwright'); const fs = require('fs');
const SIZES = { phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 2048, height: 1085 }, deviceScaleFactor: 1.25 } };
// start: taps from the title. pass: buttons between two turns (windows, set-up). card: a hand card, key: what names it. can: a card worth a tap. lift: raised on purpose, not measured.
// dev: a legal move for the parts that are not about cards (map, workers, set-up), made through the dev hook; cards are always real taps.
// lay: taps that lay the picked card, in order, each only if it is there. back: takes a laid card back. sig: changes when my turn is over. mine: it is my turn to lay.
const GAMES = {
  'redline-rally': { start: ['#playB'], pre: ['#gears [data-g="3"]'], card: '#hand .cd', key: e => e.className.match(/\b(s\d|H|X|U)\b/)?.[0] + e.getAttribute('aria-label'), can: '#hand .cd:not(.dead):not(.still)', lift: '.up', back: '#mat .place .cd', end: '#goB', sig: G => G.round, mine: () => !!document.querySelector('#goB') },
  'vinegrave': { start: ['Play'], pass: ['Got it', 'Go on', 'Continue'], card: '#hand .cd', key: e => e.textContent, can: '#hand .cd', lift: '.on,.sel,.lift', lay: ['#slip .btn:not(.alt)'], sig: G => [G.round, G.turn, G.turns], mine: G => G.turn === 0 && !G.q },
  'thornbound': { start: ['Quick game', '[data-start="go"]'], pass: ['Got it', 'OK', 'Continue', 'Next', 'Done'], card: '#handw .hc', key: e => e.dataset.id, can: '#handw .hc.pl:not(.on)', lift: '.on,.rg', lay: ['#bidspot', '.region.glow'], sig: G => [G.round, G.phase, G.q && G.q.kind], mine: G => !!G.q },
  'wickdeep': { start: ['Skip', '#playbtn0', '#start .hpick:not(.on)', '#start .hpick:not(.on)', '#startcamp'], pass: ['#packnext', '#enterbtn', 'Skip', 'Got it', 'Enter', 'Begin', 'Continue', 'Next'], dev: (m, G) => G.ask.h === 'start', card: '#tray .fan .cd', key: e => e.dataset.c, can: '#tray .fan .cd:not(.sel):not(.on)', lift: '.sel,.on', sig: G => [G.round, G.phase, G.ask && G.ask.h], mine: G => G.ask && G.ask.h === 'sel', plays: 3 },
  'hoardbreakers': { start: ['Play', 'Go in'], pass: ['Go on', 'Go in', 'Got it', 'Skip', 'Continue'], dev: m => m.t !== 'power', card: '#hand .card', key: e => e.dataset.c, can: '#hand .card:not(.sel)', lift: '.sel', sig: G => [G.turn, G.cur], mine: G => G.phase === 'hero' },
  'emberclimb': { start: ['Quick game', '#play'], pass: ['Climb'], dev: (m, G) => G.scr !== 'battle', card: '.hand .card', key: e => e.textContent, can: '.hand .card.ok:not(.sel)', lift: '.sel', lay: ['.en.glow', '.hand .card.sel'], end: '#end', sig: G => G.b && [G.floor, G.b.turn, G.b.ph], mine: G => G.b && G.b.ph === 'p' },
  'hollowbough': { start: ['[data-a="play"]'], pass: ['Start', 'Got it', 'Skip to my turn', 'Continue', '#rivalhold'], dev: (m, G) => G.cur === 0 && !/play|build|pass/.test(m.type), card: '.hscroll .hc', key: e => e.dataset.id, can: '.hscroll .hc:is(.glow,.cango):not(.sel)', lift: '.sel', sig: G => [G.turn, G.cur], mine: G => G.cur === 0 && G.phase === 'play' },
  'kaiten-kitchen': { start: ['Quick game'], pass: ['Got it', 'Next', 'Continue'], card: '#belt .hc', key: e => e.dataset.id, can: '#belt .hc[data-i]:not(.locked)', lift: '.sel', sig: G => [G.round, G.turn], mine: G => G.phase === 'pick' && !G.players[0].picked },
  'lantern-dive': { start: ['Quick game', 'Start the dive'], pass: ['Dive', 'Ready', 'Got it', 'Continue'], dev: (m, G) => G.phase !== 'play', card: '#hand .hc', key: e => e.dataset.id, can: '#hand .hc.glow', lift: '.sel', sig: G => [G.att, G.tricks.length, G.trick && G.trick.turn], mine: G => G.phase === 'play' && G.trick && G.trick.turn === 0 },
  'doorkick-dungeon': { start: ['Quick game', '[data-start="F"]'], pass: ['Got it', 'Ready', 'OK', 'Kick', 'Open', 'Continue', 'Let it be', 'Done', 'End'], card: '.mine .hand > .card', key: e => e.dataset.card, can: '.mine .hand > .card.play:not(.bf-picked)', lift: '.bf-picked', lay: ['.bf-tgt', '[data-bfz]'], sig: G => [G.turn, G.phase], mine: G => G.active === 0 && !G.q },
  'via-tessera': { start: ['#tvs'], pass: ['Got it', 'Done', 'No trade', 'Skip', 'End'], card: '#hand .cd', key: e => e.dataset.card, can: '#hand .cd.glow:not(.sel):not([data-card="0"])', lift: '.sel', lay: ['#hand .cd.sel'], sig: G => G.turn, mine: G => G.cur === 0 && !G.pend },
  'wildhaven': { start: ['#wh-start', '#wh-qstart'], pass: ['Keep', 'Got it', 'Skip to my turn', 'Continue', 'OK'], dev: (m, G) => m.t === 'act' && m.a === 'animals' || m.t === 'act' && m.a === 'build' || m.t === 'build' || m.t === 'done', card: '[data-rk="hand"] [data-hand]', key: e => e.dataset.hand, can: '[data-rk="hand"] .wht-lit', lift: '.wht-sel', sig: G => G.turn, mine: () => true },
  'perch-and-plume': { start: ['Quick game', '[data-go]'], pre: ['.a4[data-k="play"]'], pass: ['Keep', 'Got it', 'Play a bird', 'Continue'], card: '#hand .bc', key: e => e.getAttribute('aria-label'), can: '#hand .bc:not(.sel):not(.cant)', lift: '.sel', sig: G => [G.round, G.turn, G.cur], mine: G => G.cur === 0 && G.phase === 'play' && /idle4|picking/.test(document.body.className) },
  'ochre-horizon': { start: ['Play', '[data-do="start"]'], pass: ['[data-corp="c00"]', '[data-do="ok"]', 'Keep', 'Got it', 'Buy', 'OK', 'Go on'], dev: m => m.t === 'setup' && m.corp === 'c00', card: '#hand .card', key: e => e.dataset.card, can: '#hand .card.can', lift: '.sel', lay: ['[data-play]'], sig: G => [G.gen, G.turn], mine: G => G.phase === 'action' && G.turn === 0 && !G.pending },
  'short-fuse': { start: ['Play', 'Go'], pass: ['Got it', '#mine .tile.glow', 'Continue', 'OK'], card: '#mine .tile', key: e => e.dataset.k || e.getAttribute('aria-label'), can: '#mine .tile', lift: '.sel', sig: G => [G.turn, G.cur], mine: G => G.phase !== 'setup' && G.cur === 0 },
  'eternal-decks': { start: ['.edj [data-go="quick"]'], pass: ['Got it', 'Go on'], card: '[data-hand]', key: e => e.dataset.hand, can: '[data-hand]:not(.on)', lift: '.on', lay: ['.slot.tgt'], sig: G => G.turn, mine: G => G.cur === 0 },
  'tidewake': { start: ['#quickgo', '#startbtn'], pass: ['Roll', 'Got it'], dev: m => m.a === 'start' || m.a === 'q', card: '.ps-tiles .pt', key: e => String([...e.parentNode.children].indexOf(e)), can: 'button.pt:not(.sel)', lift: '.sel', sig: G => [G.turn, G.cur], mine: G => G.phase !== 'setup' && !G.q },
  'twin-thrones': { none: 'no hand: every card is taken from the shared layout' },
};
const G0 = p => p.evaluate(() => { try { return GXDEV_GAME().G; } catch (e) { return null; } });
async function run(b, base, slug, size) {
  const g = GAMES[slug], c = await b.newContext(SIZES[size]), p = await c.newPage(), touch = size === 'phone', R = { slug, size, picks: 0, laid: 0, backs: 0, max: 0, what: '', min: 99, most: 0 };
  if (g.none) { await c.close(); R.v = 'no hand'; R.err = g.none; return R; }
  p.setDefaultTimeout(4000);
  const wait = ms => p.waitForTimeout(ms), sig = async () => { const s = await G0(p); try { return JSON.stringify(g.sig(s)); } catch (e) { return 'none'; } };
  const cards = () => p.evaluate(([sel, key, lift]) => { const k = eval(key); return [...document.querySelectorAll(sel)].filter(e => !e.matches('.gap') && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return { k: String(k(e)), x: r.x + r.width / 2, y: r.y + r.height / 2, up: !!lift && e.matches(lift) || !!e.closest(':hover') }; }); }, [g.card, g.key.toString(), g.lift || '']);
  // a real tap in the middle of the part of the element nothing covers
  const spot = (sel, n, scroll) => p.evaluate(([sel, n, scroll]) => { const L = [...document.querySelectorAll(sel)].filter(e => !e.disabled && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })); if (n >= L.length) n = L.length - 1; for (const e of L.slice(n).concat(L.slice(0, n))) { let r = e.getBoundingClientRect(); if (scroll && (r.x < 0 || r.right > innerWidth || r.y < 0 || r.bottom > innerHeight)) { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); r = e.getBoundingClientRect(); }
      for (const fy of [.5, .3, .7, .15, .85]) for (const fx of [.5, .25, .75, .1, .9]) { const x = r.x + r.width * fx, y = r.y + r.height * fy, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t) || t.closest(sel) === e)) return { x, y }; } } return null; }, [sel, n || 0, scroll]);
  const tap = async (sel, n) => { const at = await spot(sel, n, !sel.startsWith(g.can));
    if (!at) return false; if (touch) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); return true; };
  const btn = async t => { if (/^[#.\[]/.test(t)) return tap(t); const ok = await p.evaluate(t => { const re = new RegExp('^\\W*(' + t + ')', 'i'); const top = e => { const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return q && e.contains(q); }; document.querySelectorAll('[data-hs]').forEach(e => e.removeAttribute('data-hs')); const e = [...document.querySelectorAll('button,[role=button]')].find(e => !e.disabled && re.test(e.textContent.trim()) && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && top(e)); if (e) e.setAttribute('data-hs', 1); return !!e; }, t); return ok && tap('[data-hs]'); };
  const still = async () => { let a = '', n = 0; for (let i = 0; i < 40; i++) { const s = JSON.stringify((await cards()).map(x => [x.k, Math.round(x.x), Math.round(x.y)])); n = s === a ? n + 1 : 0; a = s; if (n >= 2) return; await wait(120); } };
  const ready = async () => { const s = await G0(p); if (!s) return false; const m = await p.evaluate(([f, G]) => { try { return !!eval(f)(G); } catch (e) { return false; } }, [g.mine.toString(), s]); return m && !!await spot(g.can, 0, false); };
  // watch the hand for ms; every card is compared with the nearest card of the same name at the start of the turn
  let base0 = null, sig0 = null, lifted = {}, raised = [];   // raised: already lifted when the turn began, so their resting place is not known
  const watch = async (what, ms) => { for (const t0 = Date.now(); Date.now() - t0 < ms;) { await wait(90); if (await sig() !== sig0) return 'over'; const now = await cards(), n = {}, m = {}; if (await sig() !== sig0) return 'over'; now.forEach(x => n[x.k] = (n[x.k] || 0) + 1); base0.forEach(x => m[x.k] = (m[x.k] || 0) + 1);
      if (Object.keys(n).some(k => n[k] > (m[k] || 0))) return 'drawn';
      for (const x of now) { if (raised.includes(x.k)) continue; if (x.up) { lifted[x.k] = Date.now(); continue; } if (Date.now() - (lifted[x.k] || 0) < 600) continue; const d = Math.min(...base0.filter(o => o.k === x.k).map(o => Math.hypot(o.x - x.x, o.y - x.y))); if (d > R.max) { R.max = d; R.what = `${what}: ${x.k.slice(0, 24)} moved ${Math.round(d)} px to ${Math.round(x.x)},${Math.round(x.y)}, ${now.length} of ${base0.length} cards left`; if (d > 6 && process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${slug}-${size}.png` }); } } } return ''; };
  try {
    await p.goto(`${base}/${slug}/?dev=1`); await wait(2500);
    for (const s of g.start) { for (let i = 0; i < 10 && !await btn(s); i++) await wait(400); await wait(1200); }
    const until = Date.now() + (+process.env.MS || 40000), turns = +process.env.TURNS || 2; let turn = 0;
    while (Date.now() < until && turn < turns) {
      if (!await ready()) { let hit = false; for (const s of g.pass || []) if (await btn(s)) { hit = true; break; } if (!hit && g.dev) hit = await p.evaluate(f => { try { const L = GXDEV_ACT('legal'), k = L.findIndex(x => eval(f)(x.move, GXDEV_GAME().G)); if (k >= 0) GXDEV_ACT('move', { index: k }); return k >= 0; } catch (e) { return false; } }, g.dev.toString()); await wait(hit ? 700 : 350); continue; }
      await still(); if (!await ready()) continue; for (const s of g.pre || []) { await tap(s); await wait(300); } await still(); base0 = await cards(); raised = base0.filter(x => x.up).map(x => x.k); sig0 = await sig(); turn++; if (process.env.V && turn === 1) await p.screenshot({ path: `${process.env.SHOTS}/${slug}-${size}-t1.png` }); R.min = Math.min(R.min, base0.length); R.most = Math.max(R.most, base0.length); let st = '';
      for (let k = 0; k < (g.plays || 3) && !st && await p.locator(g.can).count(); k++) {
        const had = (await cards()).length; if (!await tap(g.can, k)) break; R.picks++; st = await watch('pick', 700);
        for (const s of g.lay || []) { if (st) break; if (await btn(s)) st = await watch('lay', 900); }
        const left = (await cards()).length; if (!st && left < had) { R.laid++; if (g.back && await tap(g.back)) { R.backs++; st = await watch('take back', 700); if (!st) { await tap(g.can, k); st = await watch('lay again', 700); } } }
      }
      if (!st && g.end) { await btn(g.end); await watch('end of turn', 3000); }
      if (process.env.V) console.log(slug, size, 'turn', turn, JSON.stringify(R), st);
    }
    if (!turn) R.err = 'no turn of mine was reached'; else if (!R.picks) R.err = 'no card could be tapped';
  } catch (e) { R.err = e.message.split('\n')[0].slice(0, 120); }
  if (R.err && process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${slug}-${size}-err.png` }).catch(() => {});
  await c.close(); R.v = R.err ? 'ERR' : R.max > 6 ? 'SLIDES' : R.laid ? 'ok' : 'ends turn'; return R;
}
(async () => {
  const [base, ...a] = process.argv.slice(2), slugs = a.length ? a : Object.keys(GAMES), bad = slugs.filter(s => !GAMES[s]); if (!base || bad.length) { console.log('usage: hand-still.js <base url> [slug...]; unknown:', bad.join(' ')); process.exit(2); }
  const q = slugs.flatMap(s => Object.keys(SIZES).filter(z => !process.env.W || z === process.env.W).map(z => [s, z])), X = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(X) ? { executablePath: X } : {}), out = [];
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const r = await run(b, base, ...q.shift()); out.push(r); console.log(`${r.slug.padEnd(17)} ${r.size.padEnd(7)} ${r.v.padEnd(9)} ${String(Math.round(r.max)).padStart(4)} px  hand ${r.min === 99 ? '-' : r.min + '-' + r.most}  picks ${r.picks} laid ${r.laid} back ${r.backs}  ${r.err || (r.max > 6 ? r.what : '')}`); } }));
  await b.close(); const f = out.filter(r => r.v === 'SLIDES' || r.v === 'ERR'); console.log(`${f.length} of ${out.length} runs fail`); process.exit(f.length ? 1 : 0);
})();
