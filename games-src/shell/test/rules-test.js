#!/usr/bin/env node
// rules-test: the rules book (gx-rules) of one or more staged games, on the laptop and the phone, with real taps.
//   node shell/test/rules-test.js slug[,slug] [--shots DIR] [--html FILE] [--only phone|laptop]      (build first: scripts/build-all.py <slug> --no-check)
// Starts a game, opens the book the way a player does, taps every entry of the contents and every Next, and fails on: a page over 90 words or without content,
// a picture that did not load, something wider than the page or cut, a dead jump link, small text, a book that does not close back to the same game or forgets its page.
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), gx = require('../../scripts/gx-serve');
const A = process.argv.slice(2), SHOTS = A.includes('--shots') ? A[A.indexOf('--shots') + 1] : '';
const HTML = A.includes('--html') ? path.resolve(A[A.indexOf('--html') + 1]) : '';   // another build of ONE game, e.g. the game's own build.py output
const SIZES = { laptop: { viewport: { width: 2048, height: 1146 }, deviceScaleFactor: 1.25 }, phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } };
const LOOK = () => {
  const a = document.querySelector('#gxr article'), bad = [], R = a.getBoundingClientRect(), clone = a.cloneNode(true); clone.querySelectorAll('svg,.gxr-pic,.gxr-ex').forEach(e => e.remove());
  const words = [...clone.querySelectorAll('h2,h3,p,li b,li>div,td,th,figcaption')].filter(e => !e.parentElement.closest('li>div')).map(e => e.innerHTML.replace(/<[^>]*>/g, ' ')).join(' ').replace(/&\w+;/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  if (words > 90) bad.push(words + ' words'); if (a.scrollWidth > a.clientWidth + 1) bad.push('wider than the page');
  a.querySelectorAll('img').forEach(i => { if (!i.complete || !i.naturalWidth) bad.push('picture missing ' + i.src.slice(-40)); });
  a.querySelectorAll('.gxr-pic,.gxr-ex').forEach(p => { if (!p.firstElementChild || p.firstElementChild.getBoundingClientRect().height < 8) bad.push('empty picture'); });
  a.querySelectorAll('.gxr-a').forEach(l => { if (!GXR.pages().some(p => p.id === l.dataset.gxr)) bad.push('dead link ' + l.dataset.gxr); });
  a.querySelectorAll('h2,h3,p,b,td,th,li>div,figcaption').forEach(e => { const r = e.getBoundingClientRect(), f = parseFloat(getComputedStyle(e).fontSize); if (r.right > R.right + 1) bad.push('cut: ' + e.textContent.slice(0, 30)); if (f < (innerWidth > 819 ? 17.9 : 15.9) && !e.closest('.gxr-pic,.gxr-ex')) bad.push('small ' + f + ' ' + e.textContent.slice(0, 20)); });
  const lefts = new Set([...a.children].map(e => Math.round(e.getBoundingClientRect().left))); if (lefts.size > 1) bad.push(lefts.size + ' left edges');
  document.querySelectorAll('#gxr button,#gxr header b').forEach(b => { if (!b.offsetParent) return; const r = b.getBoundingClientRect(); if (r.width && (r.left < 0 || r.right > innerWidth + 1 || b.scrollWidth > b.clientWidth + 2)) bad.push('button cut ' + b.textContent.slice(0, 20)); });
  return { t: a.querySelector('h2').textContent, words, bad, scroll: a.scrollHeight - a.clientHeight > 4, pics: a.querySelectorAll('.gxr-pic,.gxr-ex').length };
};
(async () => {
  const br = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let fails = 0;
  for (const slug of A[0].split(',')) await Promise.all(Object.keys(SIZES).filter(z => !A.includes('--only') || A[A.indexOf('--only') + 1] === z).map(async size => {
    const F = [], ctx = await br.newContext(SIZES[size]), p = await ctx.newPage(); p.on('pageerror', e => F.push('error ' + (e.stack || e.message).split('\n').slice(0, 3).join(' ').slice(0, 300)));
    await p.goto(await gx.url(slug, { query: '?dev=1', ...(HTML ? { file: HTML } : {}) }), { waitUntil: 'load' }); await p.waitForFunction(() => window.GXDEV_ACT && window.GXR, null, { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(async () => { try { await GXDEV_ACT('newGame', {}); } catch (e) { } await new Promise(r => setTimeout(r, 700)); try { await GXDEV_ACT('move', { index: 0 }); } catch (e) { } }); await p.waitForTimeout(700);
    await p.addStyleTag({ content: '[id^=gxdev],[class*=gxdev]{display:none!important}' });
    await p.evaluate(() => { GXR.open(); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 300); const c = document.createElement('style'); c.textContent = 'canvas:not(#gxr *),video{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(c); });    // the table is hidden and nearly stands still from here: software 3D takes minutes
    const N = await p.evaluate(() => GXR.pages().length), rows = [];
    const tap = s => p.click(s, { timeout: 15000 }).catch(e => F.push('cannot tap ' + s + ': ' + ((e.message.match(/.*intercepts.*|.*not stable.*|.*not visible.*|.*detached.*/) || ['too slow'])[0].trim().slice(0, 160)))), cur = () => p.evaluate(() => document.querySelector('#gxr article h2').textContent);
    for (let i = 0; i < N; i++) {
      const id = await p.evaluate(i => GXR.pages()[i].id, i); if (size === 'phone') await tap('#gxr .gxr-toc'); if (SHOTS && size === 'phone' && !i) await p.screenshot({ path: path.join(SHOTS, `${slug}-phone-contents.png`) });
      await tap(`#gxr nav [data-gxr="${id}"]`); await p.waitForFunction(() => [...document.querySelectorAll('#gxr article img')].every(i => i.complete), null, { timeout: 5000 }).catch(() => { });
      const r = await p.evaluate(LOOK); rows.push(r); r.bad.forEach(b => F.push(`${id}: ${b}`)); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${slug}-${size}-${String(i + 1).padStart(2, '0')}.png`) });
    }
    if (size === 'phone') await tap('#gxr .gxr-toc'); await tap('#gxr nav [data-gxr]'); for (let i = 1; i < N; i++) { await tap('#gxr footer .go'); if (await cur() !== rows[i].t) F.push('Next does not reach ' + rows[i].t); }
    await p.keyboard.press('ArrowLeft'); const last = await cur(); if (N > 1 && last !== rows[N - 2].t) F.push('arrow key'); await p.keyboard.press('Escape');
    if (await p.evaluate(() => GXR.isOpen())) F.push('Escape does not close'); await p.evaluate(() => GXR.open()); if (await cur() !== last) F.push('last page forgotten'); await tap('#gxr .gxr-x'); if (await p.evaluate(() => GXR.isOpen())) F.push('X does not close');
    const w = rows.map(r => r.words); fails += F.length; console.log(`${F.length ? 'FAIL' : 'PASS'} ${slug} ${size}: ${N} pages, words ${w.join(' ')} (most ${Math.max(...w)}), scrolling pages ${rows.filter(r => r.scroll).length}, without a picture: ${rows.filter(r => !r.pics).map(r => r.t).join(', ') || 'none'}`); F.forEach(f => console.log('   ' + f)); await ctx.close();
  }));
  await br.close(); process.exit(fails ? 1 : 0);
})();
