// The journey with real taps: node journey-test.js [402x724,2048x1146]      needs a build. SHOTS=<folder> saves pictures.
// title -> map -> scene -> stop 1 -> lost twice: easier game -> won: scene, result, my piece walks on; a shut stop stays shut; levels; an old 15-chapter save keeps its place;
// all 20 cards fit; the plate hides nothing; every line of every scene is on the stage, uncut and readable.
//   --play[=1,10,20]: these stops played to their end by taps only, about 2 minutes each: one run per stop, side by side
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2), PLAY = (ARG.find(a => /^--play/.test(a)) || '').replace(/^--play=?/, '') || (ARG.includes('--play') ? '1,10,20' : ''), SIZES = (ARG.find(a => /^\d/.test(a)) || (PLAY ? '402x724,2048x1146' : '402x724,2048x1146,375x667,1366x768')).split(',').map(s => s.split('x').map(Number));
const LIVE = path.join(__dirname, '../../../games/kaiten-kitchen'), FILE = path.join(__dirname, 'kaiten.html'), SHOTS = process.env.SHOTS, STORY = require('../journey-story.json');
const MT = { '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0, n = 0;
// one line on the stage: what is cut, hidden, too small or pale
const look = () => {
  const s = GXStory.now, out = [], q = x => s.root.querySelector(x).getBoundingClientRect(), L = q('.gxs-label'), T = q('.gxs-text'), F = q('.gxs-foot'), N = q('.gxs-name'), l = s.lines[s.i], P = Object.values(s.on).sort((a, b) => a.at - b.at);
  if (T.bottom > F.top + 1) out.push('words run into the button'); if (L.bottom > innerHeight || L.right > innerWidth || L.left < 0) out.push('label off the screen'); if (N.left < L.left - 1 || N.right > L.right + 1) out.push('name off the label');
  if (!s.on[l.who] && !l.acts.includes('-' + l.who)) out.push(l.who + ' is not on the stage'); P.forEach((a, i) => { if (i && a.at - P[i - 1].at < 8) out.push(a.who + ' hides ' + P[i - 1].who); }); if (!s.bg.firstChild) out.push('no backdrop');
  l.acts.split(/\s+/).forEach(t => { const m = /^\w+>(\w+)$/.exec(t); if (m && !KK_FIG.things(m[1])) out.push('no thing ' + m[1]); });
  const lum = c => c.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
  for (const x of ['.gxs-name', '.gxs-skip', '.gxs-go']) { const c = getComputedStyle(s.root.querySelector(x)), a = lum(c.color), b = lum(c.backgroundColor); if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5) out.push(x + ' hard to read'); }
  const small = Math.min(...[...s.root.querySelectorAll('button,p,.gxs-name')].map(e => parseFloat(getComputedStyle(e).fontSize))); if (small < (innerWidth > 800 ? 16 : 14)) out.push('letters of ' + small);
  return out.map(o => s.id + ' "' + l.say.slice(0, 24) + '": ' + o);
};
async function run(b, url, W, H) {
  const touch = W < 600, ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + W + ': ' + m); } };
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, reducedMotion: 'no-preference' }), p = await c.newPage(); p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.setDefaultTimeout(15000);
  const J = (f, a) => p.evaluate(f, a), tap = s => touch ? p.tap(s) : p.click(s), txt = s => p.textContent(s), shot = async t => SHOTS && (await p.waitForTimeout(700), await p.screenshot({ path: path.join(SHOTS, t + '-' + W + '.png') }));
  const save = (k, more) => J(([k, more]) => { const ch = {}; for (let i = 1; i <= k; i++) ch['c' + i] = { beaten: true, stars: 1 + i % 3, tries: 1, losses: 0 }; localStorage.setItem('gns-campaign-kaiten', JSON.stringify(Object.assign({ v: 1, ch, unlocked: [], last: null }, more))); GXC.load(); GXC.open(); }, [k, more || {}]);
  const scene = async () => { let k = 0; await p.waitForSelector('.gxs-root'); while (await p.$('.gxs-root')) { await p.waitForFunction(() => !GXStory.now || GXStory.now.lines); if (!await p.$('.gxs-root')) break; const out = await J(look); ok(!out.length, out.join(' | ')); await tap('.gxs-go'); k++; } return k; };
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#start .tbtn.story');
  if (PLAY) {
    for (const stop of PLAY.split(',').map(Number)) {
      await save(stop - 1); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); ok(await scene() >= 3, 'stop ' + stop + ': no scene before'); await p.waitForFunction(i => G && UI.camp && UI.camp.id === 'c' + i && G.phase === 'pick', stop); await J(() => { AIDELAY = 60; });
      let picks = 0; const t0 = Date.now();
      while (Date.now() - t0 < 170000 && !await p.$('.gxs-root')) {
        const at = await J(() => { const hit = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return r.width > 7 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && t && (e.contains(t) || t.contains(e)) ? [x, y] : null; };
          for (const s of ['#kkgoal .kgo', '#pc [data-a=take],#pc [data-a=cont]', '.gxh-bub.on button', '#rs [data-a=rsnext]', '#stage .goon']) for (const e of document.querySelectorAll(s)) { const h = !e.closest('[hidden]') && hit(e); if (h) return h; }
          if (!canPick() || UI.busy || UI.cards.length) return null; const a = [...document.querySelectorAll('#belt .hc')].map(hit).filter(Boolean); return a.length ? [...a[Math.floor(Math.random() * a.length)], 1] : null; });
        if (at) { if (at[2]) picks++; await (touch ? p.touchscreen.tap(at[0], at[1]) : p.mouse.click(at[0], at[1])); await p.waitForTimeout(120); } else await p.waitForTimeout(60);
      }
      const r = await J(() => ({ over: G.phase === 'over', won: G.winner === 0, pts: G.final && G.final.totals })); ok(r.over, 'stop ' + stop + ' did not end by taps'); ok(await scene() >= 1, 'stop ' + stop + ': no scene after'); if (await p.$('.gxs-root')) await scene();
      await p.waitForSelector('.gxj-card'); ok(new RegExp(r.won ? 'done' : 'Not this time').test(await txt('.gxj-card')), 'stop ' + stop + ': wrong result'); console.log('  ' + W + ': stop ' + stop + ' by taps, ' + picks + ' picks, ' + r.pts.join(' to ') + (r.won ? ', won' : ', lost') + ', ' + Math.round((Date.now() - t0) / 1000) + ' s'); await shot('end' + stop);
    }
    return c.close();
  }
  await tap('#start .tbtn.story'); await p.waitForSelector('.gxj-call'); ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 20, '20 stops'); ok(/Stop 1/.test(await txt('.gxj-call')), 'stop 1 is next');
  await J(() => document.querySelector('[data-stop="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(/Win stop 5 first/.test(await txt('.gxj-card')) && !(await p.$('.gxj-row .gxj-go')), 'a shut stop has no Play'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); ok(/Pip/.test(await txt('.gxj-card')), 'card names the rival'); await tap('.gxj-row .gxj-go'); ok(await scene() === 12, 'opening and stop 1 are told'); await p.waitForFunction(() => GXC.active() && G && UI.camp && UI.camp.id === 'c1');
  const end = won => J(w => { clearTimeout(UI.tm); UI.seq++; G.phase = 'over'; G.rs = [G.players.map(() => ({ total: 9, maki: 0, dumpling: 0, sashimi: 0, tempura: 0, nigiri: 0, wasabi: 0, counts: {} }))]; G.final = { totals: G.players.map((q, i) => i ? 30 : w ? 40 : 20), puddingPts: G.players.map(() => 0), pudding: G.players.map(() => 0) }; G.winner = w ? 0 : 1; showFinal(); }, won);
  for (let k = 0; k < 2; k++) { await end(false); ok(await scene() === 1, 'lost: one line'); await p.waitForSelector('.gxj-card'); ok(/Not this time/.test(await txt('.gxj-card')), 'lost: says so'); ok(!!(await p.$('.gxj-row .gxj-sec:has-text("Easier")')) === (k === 1), 'easier game only after 2 losses'); await tap(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && G && G.phase === 'pick'); }
  ok(await J(() => GXC.active().easy === true && G.skill < .1), 'the easier game runs with a weaker rival'); await end(true); ok(await scene() === 2, 'won: two lines'); await p.waitForSelector('.gxj-card'); ok(/Stop 1 done/.test(await txt('.gxj-card')) && /crate/.test(await txt('.gxj-card')), 'won: what happened and what I got'); await shot('result');
  const x0 = await J(() => document.querySelector('.gxj-me').getAttribute('transform')); await tap('.gxj-row .gxj-go'); await p.waitForTimeout(350); ok(x0 !== await J(() => document.querySelector('.gxj-me').getAttribute('transform')), 'my piece walks'); await p.waitForSelector('.gxj-card h3:has-text("A List of Three")'); await tap('.gxj-x');
  // an old save: the 15-chapter story up to chapter 9, then the finished one
  await save(9, { last: 'c9' }); ok(/Stop 10/.test(await txt('.gxj-call')), 'an old save goes on at its place'); ok(await J(() => GXC.unlocked().some(u => u.id === 'midnight-belt')), 'old prizes stay'); await save(15); ok(/Stop 16/.test(await txt('.gxj-call')), 'a finished old story opens the hill');
  await save(9); const sk = []; for (const l of ['Easy', 'Medium', 'Hard']) { await tap('.gxj-lv button:has-text("' + l + '")'); sk.push(await J(() => GXJ.prepare(CAMPAIGN.chapters[9]).setup.skill)); } ok(sk[0] < sk[1] && sk[1] < sk[2], 'levels change the rivals: ' + sk); await tap('.gxj-lv button:has-text("Medium")');
  await tap('.gxj-bx button:has-text("My place")'); ok(/9 of 20 gifts/.test(await txt('.gxj-card')), 'my place counts the gifts'); await tap('[data-cloth="2"]'); ok(await J(() => localStorage.getItem('kk_cloth')) === '2' && !!(await p.$('.kk-place')), 'the curtain changes its colour'); await shot('place'); await tap('.gxj-x');
  for (let i = 0; i < 20; i++) {   // the card fits and says goal and new; the plate is on the screen and hides neither me nor the neighbours
    const s = await J(i => { GXJ.card(CAMPAIGN.chapters[i]); const c = document.querySelector('.gxj-card').getBoundingClientRect(), b = document.querySelector('.gxj-cb'), t = document.querySelector('.gxj-card').textContent; GXJ.shut(); return { fit: c.top >= 0 && c.bottom <= innerHeight + 1 && b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1, t }; }, i); ok(s.fit, 'card of stop ' + (i + 1) + ' does not fit'); ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN/.test(s.t), 'card text of stop ' + (i + 1));
    await save(i); const m = await J(i => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4); return { on: a.left >= 0 && a.right <= innerWidth && a.top >= R('.gxj-head').bottom && a.bottom <= innerHeight, me: hit(R('.gxj-me image')), nb: [i - 1, i + 1].filter(k => k >= 0 && k < 20).some(k => hit(R('[data-stop="' + k + '"] .top'))) }; }, i); ok(m.on && !m.me && !m.nb, 'plate of stop ' + (i + 1) + ' ' + JSON.stringify(m));
    if ([0, 7, 15].includes(i)) await shot('map' + (i + 1));
  }
  await save(19); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); ok(await scene() === 4, 'stop 20 is told'); await p.waitForFunction(() => G && UI.camp && UI.camp.id === 'c20' && G.phase === 'pick'); await end(true); const last = await scene() + (await p.$('.gxs-root') ? await scene() : 0);
  ok(last === 20, 'the ending: 20 lines in two places, got ' + last); await p.waitForSelector('.gxj-card'); ok(/Stop 20 done/.test(await txt('.gxj-card')) && /name over your door/.test(await txt('.gxj-card')), 'the last result'); await tap('.gxj-row .gxj-go');
  await save(20); ok(/Journey done/.test(await txt('.gxj-call')), 'the end of the map'); await shot('map21');
  // every line of every scene, by taps
  let lines = 0; const all = Object.keys(STORY.stops).flatMap(s => ['before', 'won', 'won:close', 'won:big', 'lost'].map(q => [s, ...q.split(':')])).concat(Object.keys(STORY.scenes).map(s => [s, '']));
  for (const a of all) { await J(a => { GXStory.play(a[0], a[1], null, a[2]); }, a); await p.waitForFunction(() => GXStory.now && GXStory.now.lines); while (await J(() => !!GXStory.now)) { const out = await J(look); lines++; ok(!out.length, out.join(' | ')); if (touch) await p.touchscreen.tap(W / 2, H * .4); else await p.mouse.click(W / 2, H * .4); } }
  console.log('  ' + W + ': ' + lines + ' lines of the story read'); await c.close();
}
srv.listen(0, async () => { const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/', jobs = SIZES.slice(); await Promise.all([0, 1].map(async () => { for (let s; (s = jobs.shift());) await run(b, url, s[0], s[1]).catch(e => { bad++; console.log('  FAIL ' + s[0] + ': stopped, ' + e.message.split('\n').slice(0, 4).join(' ')); }); })); await b.close(); srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0); });
