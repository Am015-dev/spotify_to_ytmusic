// First flight test: plays it through the REAL page with taps. node tutor-test.js [sizes=402x724,2048x1085]   Exit code 1 on any problem.
// Per size, two pages at once: (a) a sensible pilot flies to the end card; every coach line has 12 words or fewer, comes once, never lies over a space, a die or a button; Undo restores the
// position; a closed control says when it opens; (b) a pilot who places the last legal die on the last legal space: no step refuses it, a loss offers the round again.
const PW = (() => { try { return require('playwright'); } catch (e) { return require(process.env.PW || (require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); } })();
const html = require('fs').readFileSync(require('path').join(__dirname, 'final-approach.html'));
const SIZES = (process.argv[2] || '402x724,2048x1085').split(',').map(s => s.split('x').map(Number)); let bad = 0;
const fly = async (b, W, H, odd) => {
  const tag = W + 'x' + H + (odd ? ' odd' : ''), fail = (c, d) => { bad++; console.log('FAIL', tag, c, d || ''); }, ph = W < 700;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: true });
  await ctx.route('**/*', r => new URL(r.request().url()).host === 'gns.test' ? r.fulfill({ status: 200, contentType: 'text/html', body: html }) : r.abort());
  const p = await ctx.newPage(); p.on('pageerror', e => fail('pageerror', e.message)); await p.goto('http://gns.test/?seed=77'); await p.waitForTimeout(800);
  const tap = async (s, o) => p.locator(s).first().tap(Object.assign({ timeout: 4000 }, o)).then(() => 1, e => { fail('tap ' + s, e.message.split('\n')[0]); return 0; });
  if (!await p.locator('.tbtn.go[data-a=offeryes]').count()) fail('First flight is the main button of a new player'); if (!await p.locator('[data-a=play]').count()) fail('Full flight on the title');
  await tap('[data-a=offeryes]'); await p.evaluate(() => { AIDELAY = 150; });
  const said = []; let undone = false, shut = false, retried = false, end = null;
  for (let n = 0; n < 400 && !end; n++) {
    const s = await p.evaluate(odd => {
      const c = document.querySelector('#prompt.coach'), q = c && c.getBoundingClientRect(), f = document.querySelector('.fa-fin'); let mv = null;
      const mine = G.phase === 'place' && !G.pend && G.turn === 0 && !G.result; if (mine) { const all = FA.validMoves(G, 0).filter(m => m.t === 'place' && !m.c); mv = odd ? all[all.length - 1] || { t: 'toss', d: FA.unusedDice(G, 0)[0] } : FA.AI.move(G, 0, 'normal', { noMC: true }); }
      return { key: G.round + ':' + G.evN, coach: c ? c.innerText.trim() : '', over: !!q && [...document.querySelectorAll('#pz .slot,#pz .die,#acts .btn')].some(e => { const r = e.getBoundingClientRect(); return r.width && q.top < r.bottom - 1 && q.bottom > r.top + 1 && q.left < r.right - 1 && q.right > r.left + 1; }), end: f && { t: f.innerText, win: G.result && G.result.win }, ro: !!document.querySelector('.fa-ro:not(.out)'), brief: G.phase === 'brief' && !G.ready[0], mv, round: G.round, undo: !!document.querySelector('[data-a=ffundo]'), slots: JSON.stringify(G.slots) };
    }, odd);
    if (s.coach) { if (s.over) fail('coach line over a space, die or button', s.coach); if (s.coach.split(/\s+/).length > 12) fail('more than 12 words', s.coach); const i = said.findIndex(x => x.t === s.coach); if (i < 0) said.push({ t: s.coach, k: s.key }); else if (said[i].k !== s.key && !undone && !s.brief) fail('said twice', s.coach); }
    if (s.end) { end = s.end; break; }
    if (s.ro) { await p.locator('.fa-ro [data-ro=go]').tap({ timeout: 1500 }).catch(() => { }); await p.waitForTimeout(260); continue; }
    if (s.brief) { if (!shut && s.round === 0) { shut = true; await tap('#pz .grp[data-g=gGear]'); const t = await p.evaluate(() => (UI.flash || {}).t || '') + await p.locator('#toast').innerText(); await p.evaluate(() => new Promise(r => setTimeout(r, Math.max(0, ((UI.flash || {}).until || 0) - Date.now() + 100)))); if (!/opens in round 2/.test(t)) fail('a closed control says when it opens', t); } await tap('#acts [data-a=ready]'); await p.waitForTimeout(200); continue; }
    if (s.mv) {
      if (!odd && s.undo && !undone && s.round === 1) { const was = await p.evaluate(() => { const g = JSON.parse(UI.ff.undo); return JSON.stringify([g.slots, g.dice[0].map(d => d.u)]); }); undone = true; await tap('[data-a=ffundo]'); const now = await p.evaluate(() => JSON.stringify([G.slots, G.dice[0].map(d => d.u)])); if (now !== was) fail('Undo restores the position', now); continue; }
      if (s.mv.t === 'rr') { await tap('#acts [data-a=rr]'); await tap('#acts [data-a=rr]'); await p.waitForTimeout(100); continue; }
      if (typeof s.mv.d === 'number') await tap('#pz .die[data-s="0"][data-d="' + s.mv.d + '"]');
      if (s.mv.t === 'toss') await tap('#acts [data-a=toss]');
      else { for (let c = 0; c < Math.abs(s.mv.c || 0); c++) await tap('[data-a=cof][aria-label="One ' + (s.mv.c > 0 ? 'more' : 'less') + '"]'); const sl = '#pz .slot[data-slot="' + s.mv.to + '"]'; await tap(sl); if (await p.evaluate(() => !!UI.warnK)) await tap(sl); }
    } else if (await p.locator('#acts [data-a=rrpick]').count()) await tap('#acts [data-a=rrpick]');
    await p.waitForTimeout(120);
  }
  if (!end) fail('no end card'); else if (!odd && !end.win) fail('the sensible pilot should land', end.t);
  if (end && !end.win) { retried = true; await tap('[data-a=ffretry]'); const r = await p.evaluate(() => [G.phase, !!G.result]); if (r[0] !== 'brief' || r[1]) fail('Try this round again', r.join()); }
  if (end && end.win) { await tap('.fa-fin [data-a=menu]'); await p.waitForTimeout(200); if (!await p.locator('.tbtn.go[data-a=play]').count()) fail('after landing, Full flight is the main button'); await tap('[data-a=play]'); await p.waitForTimeout(500); if (await p.evaluate(() => G.sid + ':' + G.keys.length) !== 'g1:' + await p.evaluate(() => FA.slotKeys(G.mods).length)) fail('Full flight starts the whole game'); }
  if (!odd) for (const w of ['You are the pilot', 'Axis', 'Engines', 'Radio', 'landing gear', 'Flaps', 'Brakes', 'reroll', 'Landing:']) if (!said.some(x => x.t.includes(w))) fail('never explained', w);
  console.log(tag, 'end', end && end.t.split('\n')[0], '| lines', said.length, '| undo', undone, '| closed control', shut, '| retry', retried); await ctx.close();
};
(async () => { const b = await PW.chromium.launch(); await Promise.all(SIZES.flatMap(([W, H]) => [fly(b, W, H, false), fly(b, W, H, true)])); await b.close(); console.log('PROBLEMS ' + bad); process.exit(bad ? 1 : 0); })();
