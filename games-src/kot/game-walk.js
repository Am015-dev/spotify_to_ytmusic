// A full game by touch as a new player (W500 gameplay gate): fresh storage, Play from the title, then only visible, uncovered taps
// (keep matching dice, roll, smash, buy an affordable card, stay/yield, end turn) until the result screen. Fails on any page error or a stuck screen.
// Usage: node game-walk.js [w] [h] [shotsDir]    shots: first-turn.png, mid-game.png, result.png
// STOP=c7 [LV=easy]: the same with a stop of the journey, from the map through its scene to the result card (the stops before it count as won)
const L = require('./playable/lib.js'), path = require('path'), fs = require('fs'), http = require('http');
const [W, H, SH] = [+process.argv[2] || 390, +process.argv[3] || 844, process.argv[4]];
const FILE = path.join(__dirname, 'kot2.html'), LIVE = path.resolve(__dirname, '../../games/crown-city-smash');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u === '/' ? FILE : path.join(LIVE, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await L.launch(), { p } = await L.open(b, W, H, url), shot = async n => { if (SH) await p.screenshot({ path: `${SH}/${n}.png` }) };
  const STOP = process.env.STOP, story = async () => { for (let i = 0, none = 0; i < 90 && none < 8; i++) { if (await L.tapSel(p, '.gxs-go')) none = 0; else none++; await L.sleep(150); if (await p.evaluate(() => { const c = document.querySelector('.gxj-card'); return !!c && !document.querySelector('.gxs-root'); })) break; } };
  if (STOP) { await p.evaluate(([id, lv]) => { const ch = {}, C = window.CAMPAIGN.chapters; C.slice(0, C.findIndex(c => c.id === id)).forEach(c => ch[c.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }); localStorage.setItem('gns-campaign-crown', JSON.stringify({ v: 1, ch, unlocked: [], last: null, level: lv })); GXC.load(); }, [STOP, process.env.LV || 'easy']);
    if (!await L.tapSel(p, '[data-camp=open]')) throw new Error('no Journey button'); await L.sleep(600); if (!await L.tapSel(p, '.gxj-call .gxj-go')) throw new Error('no Play on the map'); await L.sleep(400); if (!await L.tapSel(p, '.gxj-row .gxj-go')) throw new Error('no Play on the card'); await L.sleep(400); for (let i = 0; i < 40 && !await p.evaluate(() => !!(GXC.active() && G && G.camp)); i++) { await L.tapSel(p, '.gxs-go'); await L.sleep(150); } }
  else if (!await L.tapSel(p, '[data-start="solo"]')) throw new Error('no Play button');
  await L.sleep(2000);
  // rival turn timer (page side): one entry per computer turn, from its first moment as the active seat to the next seat
  await p.evaluate(() => { window.__rt = []; let a = -1, t = 0, steps = [];
    window.__rtLog = s => steps.push([Math.round(performance.now() - t), s]);
    setInterval(() => { if (typeof G === 'undefined' || !G || G.winner) return; const k = G.active, now = performance.now();
      if (k !== a) { if (a >= 0 && G.pl[a] && G.pl[a].human) window.__hEnd = now; if (G.pl[k] && G.pl[k].human && window.__hEnd) (window.__gap = window.__gap || []).push(Math.round(now - window.__hEnd)); if (a >= 0 && G.pl[a] && !G.pl[a].human && t) window.__rt.push({ who: a, ms: Math.round(now - t), steps }); a = k; t = now; steps = [] } }, 40) });
  if (process.env.RT_DUMP) await p.evaluate(() => { const o = aiStep; aiStep = function () { __rtLog(G.phase + (G.aiMarked ? '+m' : '') + ' r' + G.rolls); return o.apply(this, arguments) } });
  let taps = 0, idle = 0, buys = 0; const t0 = Date.now(), done = {};
  while (Date.now() - t0 < 480000) {
    const st = await p.evaluate(() => typeof G !== 'undefined' && G ? { w: G.winner, me: G.active === G.pl.findIndex(q => q.human), ph: G.phase, rolls: G.rolls, tid: G.tid, vp: Math.max(...G.pl.map(q => q.vp)), dead: G.pl.filter(q => !q.alive).length, choice: !!UI.choice, yld: !!(UI.choice && UI.choice.options && UI.choice.options.some(o => /yield|leave/i.test(o.l || ''))), hp: (G.pl.find(q => q.human) || {}).hp, city: inCity(G.pl.findIndex(q => q.human)), intro: !!UI.intro, dice: G.dice.map(d => d.f + (d.k ? '*' : '')) } : null);
    if (st && st.w) break;
    let a = null;
    if (st && st.me && !st.choice && !st.intro && st.ph === 'roll' && st.dice.length && st.rolls > 0) {
      if (!done.first) { done.first = 1; await L.sleep(800); await shot('first-turn') }
      // keep the dice a new player would: numbers with a pair or more, claws and energy
      // and hearts when below 7 hp outside Downtown (the reviewer's newcomer policy)
      const want = st.dice.map((d, i) => { const f = d[0], n = st.dice.filter(x => x[0] === f).length; return (!d.includes('*') && ((/[123]/.test(f) && n >= 2) || f === 'C' || f === 'E' || (f === 'H' && st.hp < 7 && !st.city))) ? i : -1 }).filter(i => i >= 0);
      for (const i of want) if (await L.tapSel(p, `#dice .die[data-die="${i}"]`)) { taps++; await L.sleep(250) }
      // then roll the rest (a newcomer uses every roll), SMASH only when nothing is left to roll
      const free = await p.evaluate(() => G.dice.filter(d => !d.k).length);
      if (free && await L.tapSel(p, '#pacts [data-act="reroll"]')) { taps++; await L.sleep(1200); continue }
    }
    if (st && st.me && !st.choice && st.ph === 'buy' && buys < 40) {
      const k = await p.evaluate(() => { const q = G.pl[G.active]; for (let i = 0; i < G.market.length; i++) if (canBuy(q, i)) return i; return -1 });
      if (k >= 0 && await L.tapSel(p, `#pshop [data-shop="${k}"], #buymini [data-card="${k}"]`)) { await L.sleep(400); await L.tapSel(p, `#obcard.on [data-obbuy="${k}"], #pshop [data-shop="${k}"], #buymini [data-card="${k}"]`); buys++; taps += 2; await L.sleep(900); continue }
      buys = 99;
    }
    if (st && st.me && st.ph === 'roll' && st.rolls === 2) buys = 0;
    if (st && !done.mid && (st.vp >= 9 || st.dead) ) { done.mid = 1; await L.sleep(600); await shot('mid-game') }
    if (st && st.yld) { const lv = st.hp <= 5; if (await L.tapSel(p, '#choice:not(.hidden) [data-opt]', { text: lv ? 'yield|leave' : 'stay' })) { taps++; await L.sleep(300); continue } }
    if (st && !st.me && await L.tapSel(p, '#aiwait button')) { idle = 0; taps++; await L.sleep(250); continue }   // the rival's turn waits for my tap: skip to my turn
    if (await L.tapSel(p, '#fgend [data-fg="next"]')) { idle = 0; taps++; await L.sleep(400); continue }   // the first game: the window at the end of a stage
    a = await L.step(p);
    if (a) { idle = 0; taps++ } else { idle++; await L.sleep(250) }
    if (idle > 400) { console.log('FAIL game-walk stuck: no tappable control for 100 s'); break }
    await L.sleep(120);
  }
  await L.sleep(3000); const w = await p.evaluate(() => typeof G !== 'undefined' && G && G.winner); await shot('result');
  const rt = await p.evaluate(() => window.__rt || []), hw = await p.evaluate(() => { const i = G.pl.findIndex(q => q.human); return G.winner === 'P' + (i + 1) });
  const ms = rt.map(r => r.ms).sort((x, y) => x - y), avg = ms.length ? Math.round(ms.reduce((x, y) => x + y, 0) / ms.length) : 0;
  const gp = await p.evaluate(() => window.__gap || []); console.log(`wait between my turns avg=${gp.length ? Math.round(gp.reduce((x, y) => x + y, 0) / gp.length) : 0}ms max=${Math.max(0, ...gp)}ms`);
  console.log(`rival turns n=${ms.length} avg=${avg}ms median=${ms[ms.length >> 1] || 0}ms max=${ms[ms.length - 1] || 0}ms · human ${hw ? 'WON' : 'lost'} · ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  console.log('final: ' + await p.evaluate(() => G.pl.map(q => `${q.human ? 'YOU ' : ''}${mname(q)} ${q.vp}★ ${q.hp}♥${q.alive ? '' : ' KO'}`).join(' | ') + ' · level ' + G.pl.filter(q => !q.human).map(q => q.lvl).join(',')));
  if (process.env.RT_DUMP) console.log(JSON.stringify(rt.slice(0, 6)));
  let card = true; if (STOP) { await story(); card = await p.evaluate(() => /Stop \d+ done|Not this time/.test((document.querySelector('.gxj-card') || {}).textContent || '')); await shot('card'); if (!card) console.log('no result card'); }
  const ok = !!w && !p.errs.length && card;
  console.log((ok ? 'PASS' : 'FAIL') + ` game-walk ${W}x${H} winner=${w} taps=${taps} errors=${p.errs.length} ` + p.errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL game-walk', e.message); process.exit(1) });
