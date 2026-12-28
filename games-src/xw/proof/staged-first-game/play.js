// Plays the first game's three stages by real taps at 402x724 and 1366x768; fails on a page error, a missing stage line, a card over its target or a stuck game.
//   node play.js   (frames go into ./frames)
const PW = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch (e) { return require('playwright'); } })();
const fs = require('fs'), path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../../nebula.html'), sleep = ms => new Promise(r => setTimeout(r, ms));
const bad = [];
async function run(name, W, H) {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true })).newPage();
  p.on('pageerror', e => bad.push(name + ' page error: ' + e.message));
  await p.goto(URL_); await sleep(1500); await p.evaluate(() => { try { ANIM = 0; AIDELAY = 0; } catch (e) {} });
  const dir = path.join(__dirname, 'frames'); fs.mkdirSync(dir, { recursive: true });
  const seen = new Set(), shot = async k => { if (seen.has(k)) return; seen.add(k); await sleep(300); await p.screenshot({ path: path.join(dir, name + '-' + String(seen.size).padStart(2, '0') + '-' + k + '.png') }); };
  const tap = async (x, y) => { await p.touchscreen.tap(x, y); await sleep(350); };
  await shot('title');
  await p.locator('[data-first="1"]').first().tap(); await sleep(1500);
  let reloaded = false, done = false, idle = 0, last = '';
  for (let i = 0; i < 1500 && !done; i++) {
    if (!seen.has('rule-dice') && await p.$('.bfd-r .die')) await sleep(2500);   // the dice tumble first, then the line shows
    const s = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || e.disabled) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? [x, y] : null; };
      const first = (sel, re) => { for (const e of document.querySelectorAll(sel)) { if (re && !re.test(e.textContent)) continue; const v = vis(e); if (v) return v; } return null; };
      const card = document.querySelector('#nacard h2'), rule = document.querySelector('#narule'), chip = document.getElementById('phchip');
      const o = { card: card && card.textContent, rule: rule && rule.dataset.rule, stage: G && G.na && G.na.stage, line: chip && chip.dataset.stage, round: G && G.round, phase: G && G.phase, win: !!(G && G.winner) };
      if (rule) { const a = rule.firstChild.getBoundingClientRect(), c = rule.lastChild.getBoundingClientRect(); o.over = a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom; }
      o.at = (card && first('#nacard button')) || (rule && first('#narule button')) || first('[data-ph="briefok"]') || first('button', /Start ▶/) || first('button', /Fly ▶/) || first('button', /^Set/) || first('#bfdial .ditem.g') || (G && G.round === 1 && !window.__dial ? first('.bfring.need') : null) || first('button', /★ Auto/)||
        first('[data-bfa]') || first('[data-bft], .bftgt') || first('button', /Continue|Done|Confirm|Keep|Roll|Apply|OK|Next|Got it|Hold fire|Skip|Pass/) || first('#bfbtns button');
      o.btns = [...document.querySelectorAll('button')].filter(e => vis(e)).map(e => e.textContent.trim().slice(0, 14)).join('|');
      return o;
    });
    if (s.win && !s.card) { await sleep(500); continue; }
    if (s.round >= 1 && !s.win && !s.line) bad.push(name + ' no stage line in round ' + s.round);
    const sig = [s.card, s.rule, s.round, s.phase, s.btns].join(); idle = sig === last ? idle + 1 : 0; last = sig;
    if (idle > 25) { bad.push(name + ' stuck ' + sig); await shot('stuck'); break; }
    if (s.card) {
      const k = s.card.replace(/\W+/g, '-'); await shot(k + (seen.has(k) ? '-b' : ''));
      if (/won|Battle over/.test(s.card)) { done = true; break; }
      if (s.card.startsWith('Stage 2 of') && !reloaded) { reloaded = true; await p.reload(); await sleep(1500); await p.evaluate(() => { try { ANIM = 0; AIDELAY = 0; } catch (e) {} }); await p.locator('[data-first="1"]').first().tap(); await sleep(1500); if (await p.evaluate(() => G && G.first && G.na && G.na.stage) !== 2) bad.push(name + ' did not resume stage 2'); continue; }
    }
    if (s.rule) { await shot('rule-' + s.rule); if (s.rule === 'dial') await p.evaluate(() => { window.__dial = 1; }); if (s.over) bad.push(name + ' line covers its target: ' + s.rule); }
    if (!s.card && !s.rule && s.round >= 1) await shot('s' + s.stage + '-' + s.phase);
    if (s.at) await tap(s.at[0], s.at[1]); else await sleep(400);
  }
  if (!done) bad.push(name + ' did not reach the end');
  for (const k of ['rule-cards', 'rule-dial', 'rule-arc', 'rule-dice']) if (!seen.has(k)) bad.push(name + ' never said: ' + k);
  console.log(name, [...seen].join(' '));
  await b.close();
}
(async () => { await run('phone', 402, 724); await run('laptop', 1366, 768); console.log(bad.length ? bad.join('\n') : 'OK'); process.exit(bad.length ? 1 : 0); })();
