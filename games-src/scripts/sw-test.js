// Service worker test: node games-src/scripts/sw-test.js  (<60 s). Serves a temp copy of games/sw.js with fake games; 5 checks.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (_) { ({ chromium } = require('/usr/lib/node_modules/playwright')); }
const SW = fs.readFileSync(path.join(__dirname, '../../games/sw.js'));
const state = { html: '<!doctype html><title>kept</title><p>OLD</p>', delay: 0, hits: {} };
const AUDIO = Buffer.alloc(2000, 7);
const srv = http.createServer((q, s) => {
  const p = q.url.split('?')[0]; state.hits[p] = (state.hits[p] || 0) + 1;
  const send = (t, b, c = 200) => setTimeout(() => { s.writeHead(c, { 'content-type': t, 'cache-control': 'no-cache' }); s.end(b); }, p.endsWith('.html') || p.endsWith('/') ? state.delay : 0);
  if (p === '/sw.js') return send('text/javascript', SW);
  if (p === '/sands-of-qamar/' || p === '/sands-of-qamar/index.html') return send('text/html', state.html);
  if (p === '/sands-of-qamar/offline.json') return send('application/json', '{"files":[]}');
  if (p === '/sands-of-qamar/a.mp3') return send('audio/mpeg', AUDIO);
  if (p === '/sunglaze/') return send('text/html', '<p>not kept</p>');
  if (p === '/' || p === '/index.html' || p === '/sync.html') return send('text/html', '<p>shelf</p>');
  send('text/plain', 'x', 404);
}).listen(0);
const ok = [], fail = m => { console.log('FAIL', m); process.exitCode = 1; };
const check = (n, c) => { (c ? ok : []).push(n); console.log(c ? 'PASS' : 'FAIL', n); if (!c) process.exitCode = 1; };
(async () => {
  const B = 'http://localhost:' + srv.address().port + '/';
  const br = await chromium.launch({ args: ['--no-sandbox'] }), ctx = await br.newContext(), pg = await ctx.newPage();
  await pg.goto(B); await pg.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await pg.reload(); await pg.waitForFunction(() => navigator.serviceWorker.controller);
  // keep the game the way sync.html does: put the files into the GAMES cache under their plain keys
  await pg.evaluate(async b => {
    const c = await caches.open('gns-games-v2'), put = (u, t, body) => c.put(b + u, new Response(body, { status: 200, headers: { 'content-type': t } }));
    await put('sands-of-qamar/index.html', 'text/html', '<p>OLD</p>'); await put('sands-of-qamar/offline.json', 'application/json', '{"files":[]}'); await put('sands-of-qamar/a.mp3', 'audio/mpeg', 'AAAA');
  }, B);
  const G = B + 'sands-of-qamar/', txt = () => pg.evaluate(() => document.body.innerText.trim());
  // 1+2: new html on disk, ONE reload shows it
  state.html = '<!doctype html><title>kept</title><p>NEW-MARKER</p>';
  await pg.goto(G); check('1 first open after deploy shows the new html', (await txt()) === 'NEW-MARKER');
  // media still cache first (server not asked again for the mp3)
  const n0 = state.hits['/sands-of-qamar/a.mp3'] || 0;
  const len = await pg.evaluate(async u => (await (await fetch(u)).text()).length, G + 'a.mp3?v=3');
  check('2 media served from cache without the network', len === 4 && (state.hits['/sands-of-qamar/a.mp3'] || 0) === n0);
  // 3: offline, kept game loads the latest stored html; range audio from cache
  await ctx.setOffline(true);
  await pg.goto(G).catch(() => { });
  const off = await txt(), rg = await pg.evaluate(async u => { const r = await fetch(u, { headers: { range: 'bytes=0-1' } }); return r.status + ':' + (await r.text()); }, G + 'a.mp3');
  check('3 offline: kept game has latest html, audio range 206 from cache', off === 'NEW-MARKER' && rg === '206:AA');
  // 4: not kept game offline = friendly page
  await pg.goto(B + 'sunglaze/').catch(() => { });
  check('4 not-kept game offline shows the friendly page', /not on this device/.test(await txt()));
  // 5: slow network (5 s) falls back to cache after ~3 s
  await ctx.setOffline(false); state.delay = 5000; state.html = '<!doctype html><p>SLOWER</p>';
  const t = Date.now(); await pg.goto(G, { timeout: 15000 }); const dt = Date.now() - t;
  check('5 slow network: cache after ~3 s (' + dt + ' ms)', (await txt()) === 'NEW-MARKER' && dt > 2500 && dt < 4800);
  await br.close(); srv.close();
  console.log(process.exitCode ? 'SW TEST FAILED' : 'SW TEST OK ' + ok.length + '/5');
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
