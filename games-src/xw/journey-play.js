// Plays stops of the journey to their end with real taps only: node journey-play.js [stops=c1,n3,c7] [402x724,2048x1146] [folder for pictures]
// card -> scene -> every prompt of the battle -> scene -> result card. The computer's suggested maneuver is taken for the dials.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const IDS = (process.argv[2] || 'c1,n3,c7').split(','), SIZES = (process.argv[3] || '402x724,2048x1146').split(',').map(s => s.split('x').map(Number)), DIR = process.argv[4], LIVE = path.join(__dirname, '../../games/nebula-aces'), MT = { '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? path.join(__dirname, 'nebula.html') : path.join(LIVE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html; charset=utf-8' : MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
async function one(b, id, W, H) {
  const touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errs = [], name = id + ' ' + W; let taps = 0; p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => localStorage.setItem('na_tour', '1'));
  const tap = async (x, y) => { taps++; if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/?story=none', { waitUntil: 'load' });
  await p.evaluate(id => { ANIM = 0; AIDELAY = 0; const ch = {}, l = CAMPAIGN.chapters; for (const q of l) { if (q.id === id) break; ch[q.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }; } localStorage.setItem('gns-campaign-nebula', JSON.stringify({ v: 1, ch, unlocked: [], last: null })); GXC.load(); GXC.open(); GXJ.card(l.find(q => q.id === id)); }, id);
  const t0 = Date.now(); let last = '', same = 0, res = '', shot = 0;
  while (Date.now() - t0 < 80000) {
    const s = await p.evaluate(() => {   // the button a player would press now, and where it is
      const vis = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null; const t = document.elementFromPoint(x, y); return t && (e === t || e.contains(t)) ? [x, y] : null; };
      const from = (sel, pick) => { const l = [...document.querySelectorAll(sel)].filter(e => !e.disabled && vis(e)); const e = pick ? pick(l) : l[0]; return e && { at: vis(e), k: (e.dataset.a || e.dataset.act || e.dataset.k || '') + '|' + e.textContent.trim().slice(0, 22) }; };
      const st = G ? [G.round, G.phase, G.oi, G.ships.map(s => s.dial).join('')].join() : ''; let r;
      if (window.GXStory && GXStory.now) r = from('.gxs-go'); else if (document.querySelector('.gxj-card')) { const t = document.querySelector('.gxj-card').textContent; if (/Not this time|Stop \d+ done/.test(t)) return { end: t.slice(0, 60) }; r = from('.gxj-row .gxj-go'); }
      else r = from('#modal button', l => l.find(b => b.classList.contains('primary')) || l[0]) || from('.bftgt.rec') || from('.bftgt') || from('.bfact.rec') || from('[data-bf="fly"]') || from('[data-bf="auto"]') || from('#bfbtns button', l => { l = l.filter(b => !/^(back|stats|briefset)$/.test(b.dataset.bf || '')); return l.find(b => b.dataset.act === 'fire' && b.dataset.w !== 'skip') || l.find(b => b.classList.contains('primary')) || l[0]; }) || from('#bfl button,#bfl [data-act],[data-bf="skiprival"]');
      return { ...(r || {}), st, over: G && G.winner };
    }).catch(() => ({}));
    if (s.end) { res = s.end; break; }
    if (s.at) { if (process.env.LOG) console.log(name, s.st, '->', s.k); await tap(...s.at); } await p.waitForTimeout(s.at ? 25 : 120);
    if (DIR && !shot && /combat/.test(s.st || '')) { shot = 1; await p.screenshot({ path: path.join(DIR, 'play-' + id + '-' + W + '.png') }); }
    const sig = s.st + s.k; same = sig === last ? same + 1 : 0; last = sig; if (same > 120) { res = ''; break; }
  }
  if (DIR) await p.screenshot({ path: path.join(DIR, 'end-' + id + '-' + W + '.png') });
  const ok = !!res && !errs.length; console.log((ok ? 'PASS ' : 'FAIL ') + name + ': ' + (res || 'stopped at ' + last) + ', ' + taps + ' taps, round ' + await p.evaluate(() => G && G.round) + (errs.length ? ' errors ' + errs.slice(0, 3).join(' | ') : '')); await c.close(); return ok;
}
srv.listen(0, async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const r = await Promise.all(IDS.flatMap(i => SIZES.map(s => one(b, i, ...s).catch(e => { console.log('FAIL ' + i + ' ' + s[0] + ' ' + e.message.split('\n')[0]); return false; })))); await b.close(); srv.close(); process.exit(r.every(Boolean) ? 0 : 1); });
