// Tidewake Journey test: all 20 voyages are reachable from the title, and the end of the story is shown.
//   cd games-src/tidewake/game && python3 build.py && node journey-test.js
// Pattern of lessons-test.js (playwright from games-src/node_modules, /opt/pw-browsers/chromium); the page is served by scripts/gx-serve.js.
// Prints one line per failure and "journey-test: N checks, M failed". Exit 1 when M>0.
const PW = (() => { try { return require(process.env.PW_DIR || 'playwright'); } catch (e) { try { return require('../../node_modules/playwright'); } catch (e2) { return require('/opt/node-tools/node_modules/playwright'); } } })();
const fs = require('fs'), path = require('path');
const gx = require('../../scripts/gx-serve.js');
const FILE = path.join(__dirname, 'tidewake.html');
let N = 0, M = 0;
const errs = [];
const check = (name, ok, detail) => { N++; if (!ok) { M++; console.log('FAIL ' + name + (detail ? ': ' + detail : '')); } };
const wonOf = k => { const v = {}; for (let i = 1; i <= k; i++) v['v' + i] = { full: 0 }; return v; };

(async () => {
  const b = await PW.chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--no-sandbox'] });
  let p = null;
  try {
    const url = await gx.url('tidewake', { file: FILE, query: '?2d=1' });
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
    p = await ctx.newPage(); p.setDefaultTimeout(15000);
    p.on('pageerror', e => errs.push(e.message.split('\n')[0]));
    await p.goto(url);
    const loaded = await p.waitForFunction(() => !!window.JR, null, { timeout: 30000 }).then(() => true, () => false);
    check('page loaded (window.JR present)', loaded);
    if (!loaded) throw new Error('window.JR missing: the page did not load');

    // save the given progress, reload so JR reads it, then open the title
    const seed = async v => {
      await p.evaluate(j => localStorage.setItem('tw_journey', j), JSON.stringify({ L: 0, ex: 1, v, met: {}, got: [], look: {} }));
      await p.reload();
      await p.waitForFunction(() => !!window.JR, null, { timeout: 30000 });
      await p.evaluate(() => showStart());
      await p.locator('[data-pg=journey]').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => { });
    };
    const titleBtn = () => p.locator('[data-pg=journey]').first();

    // 1) every progress from 0 to 20 won: the title shows the Journey button with the right line; stops are open
    for (let k = 0; k <= 20; k++) {
      await seed(wonOf(k));
      const btn = titleBtn(), vis = await btn.isVisible();
      check(`k=${k}: title shows a visible Journey button`, vis);
      const t = vis ? await btn.innerText() : '';
      if (k >= 1 && k <= 19) check(`k=${k}: title says "Voyage ${k + 1} of 20"`, t.includes(`Voyage ${k + 1} of 20`), JSON.stringify(t));
      if (k === 20) check('k=20: title says "The Far Light burns"', t.includes('The Far Light burns'), JSON.stringify(t));
      if (k <= 19) {
        const clicked = await btn.click({ timeout: 5000 }).then(() => true, e => { check(`k=${k}: Journey button clickable`, false, e.message.split('\n')[0]); return false; });
        if (clicked) await p.waitForSelector(`[data-j=stop][data-id="v${k + 1}"]`, { state: 'attached', timeout: 5000 }).catch(() => { });
        const st = await p.evaluate(id => { const e = document.querySelector(`[data-j=stop][data-id="${id}"]`); return e ? { exists: true, shut: e.classList.contains('shut') } : { exists: false }; }, 'v' + (k + 1));
        check(`k=${k}: stop v${k + 1} exists and is not shut`, st.exists && !st.shut, JSON.stringify(st));
      }
    }

    // 2) k won and two losses on the next voyage: the title still shows a visible Journey button, no page error
    for (const k of [18, 19]) {
      const e0 = errs.length, v = wonOf(k); v['v' + (k + 1)] = { lost: 2 };
      await seed(v);
      check(`k=${k} won, v${k + 1} lost twice: title shows a visible Journey button`, await titleBtn().isVisible());
      check(`k=${k} won, v${k + 1} lost twice: no page error`, errs.length === e0, errs.slice(e0).join(' | '));
    }

    // the sea chart: every island and picture whole inside the frame, none under a stop, a name or my junk, at the owner's two sizes
    for (const [w, h] of [[402, 724], [2048, 1085]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const k of [2, 9, 13, 17, 19]) {
        await seed(wonOf(k)); await titleBtn().click(); await p.waitForSelector('#start .seamap');
        const bad = await p.evaluate(() => {
          const R = e => e.getBoundingClientRect(), f = R(document.querySelector('#start .sea')), o = [], L = [...document.querySelectorAll('.seamap .lm')], S = [...document.querySelectorAll('.stop .d,.stop .n')];
          if (L.length < 6) o.push('only ' + L.length + ' pictures');
          for (const e of L) { const a = R(e); if (a.left < f.left || a.top < f.top || a.right > f.right || a.bottom > f.bottom) o.push('cut by the frame'); for (const s of S) { const b = R(s); if (a.right > b.left + 4 && a.left < b.right - 4 && a.bottom > b.top + 4 && a.top < b.bottom - 4 && (s.className === 'n' || Math.hypot((a.left + a.right - b.left - b.right) / 2, (a.top + a.bottom - b.top - b.bottom) / 2) < b.width / 2 + 6)) o.push('on ' + s.textContent); } }
          return o; });
        check(`chart ${w}x${h}, ${k} won`, !bad.length, bad.join('; '));
      }
    }
    await p.setViewportSize({ width: 1366, height: 768 });

    // 3) end of the story: v1..v19 won, sail v20, finish it, the end line and "See the Far Light" show, the chart opens
    await seed(wonOf(19));
    await p.evaluate(() => JR.sail('v20'));
    const started = await p.waitForFunction(() => typeof G !== 'undefined' && !!G && !!G.ships, null, { timeout: 15000 }).then(() => true, () => false);
    check('sailing v20 starts a game', started);
    await p.evaluate(() => { G.phase = 'over'; G.over = { win: [0], why: 'test' }; UI.busy = false; render(); });
    const end = await p.evaluate(() => VOYAGES[19].end);
    await p.waitForFunction(e => document.body.innerText.includes(e), end, { timeout: 10000 }).catch(() => { });
    const shownEnd = await p.evaluate(e => document.body.innerText.includes(e), end);
    check('end line of voyage 20 is visible', shownEnd, end);
    const see = p.locator('[data-j=chart]', { hasText: 'See the Far Light' }).locator('visible=true').first();
    check('"See the Far Light" button is visible', await see.isVisible());
    await see.click({ timeout: 5000 }).catch(e => check('"See the Far Light" clickable', false, e.message.split('\n')[0]));
    await p.locator('#start .seamap').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => { });
    check('sea chart opens (#start .seamap visible)', await p.locator('#start .seamap').first().isVisible());
    check("JR.won('v20') is true", (await p.evaluate(() => JR.won('v20'))) === true);
  } catch (e) {
    check('test ran to the end', false, e.message.split('\n')[0]);
  } finally {
    await b.close();
  }
  check('no page errors', errs.length === 0, errs.join(' | '));
  console.log(`journey-test: ${N} checks, ${M} failed`);
  process.exit(M ? 1 : 0);
})();
