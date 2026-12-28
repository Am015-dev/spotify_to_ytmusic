#!/usr/bin/env node
/* Bakes media/toys.webp + toys.json and proof/toys45*.jpg from the toys by code (TABLE.md 5). node tools/bake.js */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const cards = require(path.join(root, 'content/cards.json')).cards.filter(c => c.kind === 'building');
const names = {}; cards.forEach(c => { names[c.id] = c.name; });
(async () => {
  const t0 = Date.now(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(__dirname, 'bake.html'));
  const out = await page.evaluate(([ids, n]) => BAKE(ids, n), [cards.map(c => c.id), names]).catch(e => { console.error(errors.join('\n')); throw e; });
  await browser.close();
  const save = (file, url) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(root, file), b); console.log(file, Math.round(b.length / 1024) + ' KB'); };
  save('media/toys.webp', out.sheet); save('proof/toys45.jpg', out.proof); save('proof/toys45-ink.jpg', out.ink);
  fs.writeFileSync(path.join(root, 'media/toys.json'), JSON.stringify(out.order) + '\n');
  const bad = errors.slice(); let most = 0;
  for (const [id, s] of Object.entries(out.stats)) {
    most = Math.max(most, s.tris);
    const why = [s.w > 1.6 && 'width ' + s.w.toFixed(2), s.d > 1.2 && 'depth ' + s.d.toFixed(2), s.h > 2.4 && 'height ' + s.h.toFixed(2), Math.abs(s.y0) > .02 && 'bottom ' + s.y0.toFixed(3), s.tris > 1500 && 'triangles ' + s.tris, s.nan && 'NaN'].filter(Boolean);
    if (why.length) bad.push(id + ': ' + why.join(', '));
  }
  const n = Object.keys(out.stats).length; if (n !== 45) bad.push('buildings: ' + n + ', not 45');
  console.log(n + ' buildings, ' + Object.keys(out.order).length + ' cells, most triangles ' + most + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  if (bad.length) { console.error('FAIL\n' + bad.join('\n')); process.exit(1); }
  console.log('OK');
})().catch(e => { console.error(e.message); process.exit(1); });
