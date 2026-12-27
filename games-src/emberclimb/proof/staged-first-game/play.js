// Plays the four stages of the first game by real taps (402x724, 1366x768; flat look on the phone run too). Run from anywhere: NODE_PATH=... node play.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const G = path.resolve(__dirname, '../..'), PUB = path.join(G, '../../games/emberclimb'), sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let p = path.join(G, u); if (!fs.existsSync(p)) p = path.join(PUB, u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(d); }); });
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [name, w, h, q] of [['phone', 402, 724, ''], ['flat', 402, 724, '&look=flat'], ['laptop', 1366, 768, '']].filter(x => !process.env.ONLY || x[0] === process.env.ONLY)) {
    const pg = await br.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700 }), shots = [], seen = {}, said = {}, errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/emberclimb.html?anim=0' + q); await sleep(1200);
    const shot = async k => { if (seen[k]) return; seen[k] = 1; const f = path.join(require('os').tmpdir(), 'ec-' + name + '-' + shots.length + '.png'); await pg.screenshot({ path: f }); shots.push(f); };
    // a real tap at the middle of the thing (breathing buttons are never "stable" for el.click)
    const tap = async sel => { const el = await pg.$(sel); if (!el || !await el.isVisible() || !await el.isEnabled()) return false; await el.scrollIntoViewIfNeeded({ timeout: 800 }).catch(() => { }); const b = await el.boundingBox(); if (!b) return false; await pg.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(150); return true; };
    await shot('title'); if (!/learn in 4 stages/.test(await pg.textContent('#firstT'))) fail(name + ' title button'); await tap('#firstT'); await sleep(600);
    let skipped = false, reloaded = false, i = 0, stage = 0;
    for (; i < 900 && stage < 4; i++) { if (process.env.DBG && i % 20 === 0) console.log(name, i, JSON.stringify(await pg.evaluate(() => { const g = EC.E.G(); return [g.scr, g.stg, g.fights, g.floor, UI.busy, UI.ov, (document.querySelector('#game') || {}).textContent.slice(0, 120)]; })));
      const s = await pg.evaluate(() => { const g = EC.E.G(), c = document.querySelector('.ecstg'), t = document.querySelector('.ectip'), p = document.querySelector('.ecpoint');
        const a = t && t.getBoundingClientRect(), b = p && p.getBoundingClientRect();
        return { scr: g.scr, stg: g.stg && g.stg.s, card: c && c.getAttribute('data-k'), text: c && c.textContent, bar: (document.querySelector('#ecstgbar') || {}).textContent, tip: t && t.textContent, busy: UI.busy,
          cover: a && b ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / (b.width * b.height) : 0 }; });
      if (s.tip && !said[s.tip]) { said[s.tip] = 1; await shot('tip ' + s.tip); if (s.cover > 0.25) fail(name + ' tip covers its thing: ' + s.tip); }
      if (s.scr === 'over') break;
      if (s.stg && !/Stage [1-4] of 4: /.test(s.bar || '')) fail(name + ' no bar line at ' + s.scr);
      if (s.card) {
        await shot('card ' + s.stg + s.card);
        if (s.card === 'open' && s.stg === 4) stage = 4;
        if (s.card === 'open' && s.stg === 2 && !reloaded) { reloaded = true; await pg.reload(); await sleep(1200); if (!await tap('#contT')) fail(name + ' no Continue'); await sleep(600);
          if (await pg.evaluate(() => EC.E.G().stg.s) !== 2 || !await pg.$('.ecstg')) fail(name + ' not back at stage 2'); continue; }
        if (s.card === 'open' && s.stg === 3 && !skipped && name === 'flat') { skipped = true; await tap('#stgSkip'); continue; }
        await tap(s.card === 'open' ? '#stgGo' : '#stgNext'); continue;
      }
      if (s.busy) { await sleep(250); continue; }
      if (s.scr === 'battle') {
        await pg.evaluate(() => { const g = EC.E.G(); g.hs[0].hp = g.hs[0].mhp; });   // the script is not a good climber: it must not die
        if (await tap('#die-ok') || await tap('#pk-done') || await tap('#scry-done')) continue;
        if (await pg.$('.hand .card.sel')) { if (!await tap('.en.glow .tvfig') && !await tap('.en.glow')) await tap('.hand .card.sel'); continue; }
        const atk = await pg.evaluate(() => { const g = EC.E.G(), h = g.hs[0]; return h.hand.findIndex(c => EC.E.canPlay(h, c) && EC.E.cost(h, c) <= h.en && EC.E.eff(c).type === 'A'); });
        if (atk >= 0 && await tap('.hand .card[data-c="' + atk + '"]')) continue;
        if (await tap('.hand .card.ok') || await tap('#end')) { await sleep(150); continue; }
        await tap('.ov .picks > *') || await tap('.ov .grid .card'); await sleep(200); continue;
      }
      if (!(await tap('#upg-ok') || await tap('.ov.tdw .picks > *') || await tap('.ov.tdw .grid .card') || await tap('#td-skip') || await tap('.node.glow') || await tap('#ev-leave') || await tap('.opts button:not([disabled])') || await tap('#rest-heal') || await tap('#rest-none') || await tap('#shop-leave') || await tap('#leave') || await tap('.rwact .primary') || await tap('.rwact button:last-child') || await tap('#boss-skip') || await tap('.reward .picks > *'))) await sleep(250);
    }
    if (stage !== 4) fail(name + ' did not reach stage 4 (step ' + i + ', ' + JSON.stringify(await pg.evaluate(() => [EC.E.G().scr, EC.E.G().stg])) + ')');
    else { await tap('#stgGo'); await sleep(900); await shot('stage 4 play'); }
    if (errs.length) fail(name + ' page errors: ' + errs.slice(0, 2).join(' | '));
    console.log(name, 'steps', i, 'lines said:', Object.keys(said).join(' / '));
    await pg.close();
    execFileSync('python3', ['-c', `
import sys
from PIL import Image
ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
n=6 if ims[0].width<700 else 3
w=300 if n==6 else 440; h=int(ims[0].height*w/ims[0].width)
c=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)),'black')
for i,m in enumerate(ims): c.paste(m.resize((w,h)),((i%n)*w,(i//n)*h))
q=80
while True:
    c.save(sys.argv[1],quality=q)
    import os
    if os.path.getsize(sys.argv[1])<300000: break
    if q>30: q-=10
    else: c=c.resize((c.width*4//5,c.height*4//5))
`, path.join(__dirname, name + '.jpg'), ...shots]);
  }
  await br.close(); srv.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
})();
