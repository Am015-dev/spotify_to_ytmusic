// Whole acts by real taps: the planning player of ../bot.js chooses each move on a copy of the table, this file only TAPS it (visible, uncovered things; tap-lib checks).
// Stops when the act is beaten or the climb is over. Run: [VW=402 VH=724] [ACT=1] [SEED0=0] [TRIES=6] [OUT=dir] [HEROES=ws] [EASY=1] [FIRST=1: the big button "First game", on Easy with the coach] node tools/act-taps.js   (PC=1: mouse, no touch)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { serve, sleep, tap } = require('./tap-lib'), bot = require('../bot.js'), { E, D } = require('../core.js');
const V = process.env, VW = +(V.VW || 402), VH = +(V.VH || 724), PC = !!V.PC, ACT = +(V.ACT || 1), OUT = V.OUT || path.join(__dirname, '..', 'shots', 'act-taps-' + VW); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { srv, base } = await serve(), br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: VW, height: VH }, hasTouch: !PC, isMobile: !PC }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  let slow = 0, taps = 0, bad = 0, n = 0, skip = ''; const T = async s => { const r = await tap(pg, !PC, s); if (r) skip = r; else taps++; if (V.DEBUG && await pg.$('.itip')) { console.log('  SLIP after', typeof s === 'string' ? s : 'el', await pg.evaluate(() => document.querySelector('.itip').innerText.slice(0, 60).replace(/\n/g, ' ') + ' | sel ' + UI.sel + ' busy ' + UI.busy)); } return !r; };
  const nth = async (sel, i) => (await pg.$$(sel))[i], txt = async (sel, re) => { for (const x of await pg.$$(sel)) if (re.test((await x.innerText({ timeout: 500 }).catch(() => '')).trim()) && await x.isVisible()) return x; return null; };
  const seen = {}, snap = async k => { if (seen[k]) return; seen[k] = 1; await sleep(700); await pg.screenshot({ path: path.join(OUT, String(++n).padStart(2, '0') + '-' + k + '.png') }); };
  const S = () => pg.evaluate(() => { const g = EC.E.G(); return { mode: UI.mode, ov: UI.ov, busy: !!(UI.busy || UI.rolling), inv: g && UI.mode === 'game' ? EC.E.checkInvariants().join() : '', G: g && JSON.stringify(Object.assign({}, g, { q: [] })) }; });
  async function doMove(m, G) {
    const b = G.b;
    switch (m.t) {
      case 'go': return T(await nth('#map .node', m.n));
      case 'play': { const c = '.hand .card[data-c="' + m.c + '"]'; if (!(await pg.$(c + '.sel')) && !(await T(c))) { const v = await pg.evaluate(q => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); if (!r) return null; const x = r.left + 14, y = r.top + r.height * .6; return e.contains(document.elementFromPoint(x, y)) ? [x, y] : null; }, c); if (!v) { if (await pg.$('.hand .card.sel')) await T('.w7now'); return false; } if (PC) await pg.mouse.click(...v); else await pg.touchscreen.tap(...v); taps++; } /* many cards lie on each other: the free strip on the left is what a finger takes */ await sleep(120); return m.e != null ? T('[data-w="e' + m.e + '"]') : T('.hand .card.sel'); }
      case 'shiv': if (!(await T('#shiv'))) return false; if (b.en.filter(e => !e.dead).length > 1) return T('[data-w="e' + m.e + '"]'); return true;
      case 'mir': return T('#mir'); case 'cube': return T('#cube'); case 'end': return T('#end');
      case 'use': { if (!(await pg.$('#relic-use')) && !(await T(await pg.$('.tvr[data-r="' + m.r + '"]')))) return false; await sleep(150); return T(await pg.$('#relic-use') || await txt('button', /^Use/)); }
      case 'pw': return T(await txt('button.pwc', /^Use/));
      case 'pot': if (!(await pg.$('.ec-potpop')) && !(await T(await nth('.pots .pot', m.p)))) return false; await sleep(150); return T(await nth('.ec-potpop .potdrink', m.e != null && b ? b.en.map((e, i) => i).filter(i => !b.en[i].dead).indexOf(m.e) : 0));
      case 'dm': return m.ok ? T('#die-ok') : T(m.n ? await txt('.dw .dset', new RegExp('^' + m.n + '$')) : await pg.$('.dw .pkrow:last-of-type button'));
      case 'ch': if (!b.pk) return false; if (m.i < 0 && /^(foe|hero|orb)$/.test(b.pk.k)) return T('.pkbar button'); if (b.pk.k === 'foe') return T('[data-w="e' + b.en.indexOf(E.src()[m.i]) + '"]'); return m.i < 0 ? T('#pk-done') : T('[data-ch="' + m.i + '"]');
      case 'scry': for (let i = 0; i < b.pk.n; i++) if (m.keep.indexOf(i) < 0) await T(await nth('.pkw .grid .card', i)); return T('#scry-done');
      case 'td': { const t = G.td[0]; if (m.i < 0) return T('#td-skip'); if (t.ids) return T('[data-td="' + m.i + '"]'); const l = G.hs[t.h].deck.map((c, i) => i).filter(i => E.tdOk(G.hs[t.h].deck[i])); if (!(await T(await nth('.tdw .grid .card', l.indexOf(m.i))))) return false; return t.k === 'upg' ? T('#upg-ok') : true; }
      case 'takepot': return T(await nth('.reward > button.item', m.i)); case 'relic': return T(await nth('.reward .picks button.item', m.i)); case 'pick': return T('[data-pick="' + m.i + '"]'); case 'skip': return T(await txt('.rwact .btn', /^Skip/));
      case 'heal': return T('#rest-heal'); case 'norest': return T('#rest-none'); case 'upg': { if (!(await T('#rest-smith'))) return false; const d = G.hs[m.h].deck, l = d.map((c, i) => i).filter(i => E.canUp(d[i])); await T(await nth('.ov .grid .card', l.indexOf(m.c))); await snap('smith'); return T('#upg-ok'); }
      case 'buy': return await T(await nth('.shoptile', m.i)) && T('#buy'); case 'remove': { if (!(await T('.t-rm'))) return false; const l = []; G.hs.forEach((h, hi) => h.deck.forEach((c, i) => { if (E.canRem(c) && G.shop.remh.indexOf(hi) < 0) l.push(hi + ':' + i); })); return T(await nth('.ov .grid .card', l.indexOf(m.h + ':' + m.c))); }
      case 'opt': return T(await nth('.reward .opts button', m.i)); case 'leave': return T(G.scr === 'shop' ? '#shop-leave' : G.scr === 'event' ? '#ev-leave' : '#leave');
      case 'swap': return T('[data-w="h' + m.h + '"]');
    } return false;
  }
  let res = '', dbg = '', lastMv = ''; const tips = new Set();
  for (let run = +(V.SEED0 || 0); run < +(V.SEED0 || 0) + +(V.TRIES || 6) && !bad; run++) {
    await pg.goto(base); await pg.waitForSelector('#title'); await pg.evaluate(() => { localStorage.clear();  }); await pg.goto(base); await pg.waitForSelector('#title'); await snap('title');
    let r = bot.rng(run * 31 + 5), q = [], same = 0, last = '', t0 = Date.now(), from = taps; res = ''; const rooms = [];
    for (let i = 0; i < 9000; i++) {
      await sleep(60); const s = await S(); if (s.inv) { console.log('FAIL invariants', s.inv); bad++; break; }
      if (s.G + s.ov + s.mode === last) same++; else { if (Date.now() - t0 > 6000) { slow++; console.log('  waited', Date.now() - t0, 'ms', lastMv, skip); } same = 0; t0 = Date.now(); } last = s.G + s.ov + s.mode;
      if (V.DEBUG && Date.now() - t0 > 12000 && !(s.G && dbg === s.G)) { dbg = s.G; await pg.screenshot({ path: path.join(OUT, 'stall-' + (++n) + '.png') }); console.log('  STALL', same, lastMv, skip, JSON.stringify(q[0] || null), await pg.evaluate(() => JSON.stringify([UI.busy, UI.rolling, UI.sel, UI.fxEnd - Date.now(), UI.cap, document.querySelector('.w7now') && document.querySelector('.w7now').textContent]))); }
      if (same > 120 && Date.now() - t0 > 60000) { await pg.screenshot({ path: path.join(OUT, 'stuck.png') }); const G = JSON.parse(s.G || '{}'); console.log('FAIL stuck', s.mode, s.ov, G.scr, JSON.stringify(q[0] || null), skip, JSON.stringify(G.b && { pk: G.b.pk, ph: G.b.ph, ei: G.b.ei, oi: G.b.oi, ord: G.b.ord, en: G.b.en.map(e => [e.id, e.hp, e.dead]) }), await pg.evaluate(() => JSON.stringify([UI.busy, UI.rolling, UI.phaseE, UI.actor, UI.cap, UI.fxEnd - Date.now()]))); bad++; break; }
      if (s.mode === 'title') { if (await pg.$('#play')) { const want = (V.HEROES || 'w').split(''), have = await pg.evaluate(() => UI.pick.slice()), add = want.find(k => have.indexOf(k) < 0) || have.find(k => want.indexOf(k) < 0); if (add) { await T('[data-hero="' + add + '"]'); continue; } if (V.EASY && !(await pg.$('[data-diff=g][aria-pressed=true]'))) { await T('[data-diff=g]'); continue; } } const b = await pg.$('#play') || await pg.$(V.FIRST ? '#firstT' : '#playT'); if (b) await T(b); continue; }
      const G = JSON.parse(s.G); E.set(G); if (G.act > ACT) { res = 'WON act ' + ACT; await snap('act-beaten'); break; } if (G.scr === 'over') { await snap('over-run' + run); res = (G.won ? 'WON the climb' : 'fell') + ' in act ' + G.act + ' floor ' + G.floor + ' to ' + G.killer; break; }
      if (s.busy || (G.b && G.b.ph !== 'p')) continue;
      if (s.ov) { const x = await pg.$('.ov .x'); if (x) await T(x); continue; }
      if (G.scr !== 'battle') await snap('a' + G.act + '-' + G.scr + (G.evn && G.scr === 'event' ? '-' + (G.evn.id || 'blessing') + (G.evn.res ? '-result' : '') : '') + (G.td.length ? '-' + G.td[0].k : '')); else await snap('a' + G.act + '-fight-' + G.b.kind + '-' + G.b.en[0].id + (G.b.pk ? '-choice-' + G.b.pk.k : G.b.dw ? '-die' : ''));
      if (G.scr === 'battle') { const key = G.b.turn + ':' + G.hs.map(h => h.draw.length + '/' + h.hand.length).join(); if (!q.length || q.key !== key || same > 20) { q = bot.plan(r, 60).slice(); if (!q.length) q = [E.aiMove(r)]; } }
      else q = [bot.build(r, 5)];
      E.set(G); const m = q[0]; if (!m) continue; if (m.t !== 'leave' && !E.validMoves().some(v => JSON.stringify(v) === JSON.stringify(m))) { q = []; if (same > 30) q = [E.aiMove(r)]; else continue; }   // the hand changed under the plan: plan again if (G.scr === 'map' && m.t === 'go') rooms.push(G.map[m.n].t);
      if (V.FIRST) { const tip = await pg.evaluate(() => UI.tipShown()); if (tip && !tips.has(tip)) { tips.add(tip); console.log('  coach:', tip, '(' + tip.split(/\s+/).length + ' words)'); } }
      lastMv = JSON.stringify(m); if (m.t !== 'use' && await pg.$('.itip-x')) await T('.itip-x'); if (m.t === 'ch' && !(G.b && G.b.pk)) { q = []; continue; } if (!(await doMove(m, G))) { await sleep(150); if (same < 2) continue; }
      for (let k = 0; k < 20; k++) { const t = await S(); if (t.G !== s.G) { const g2 = JSON.parse(t.G); q.shift(); q.key = g2.b ? g2.b.turn + ':' + g2.hs.map(h => h.draw.length + '/' + h.hand.length).join() : ''; if (!g2.b || (G.b && g2.b.turn !== G.b.turn)) q = []; else { E.set(G); E.performMove(m); const g3 = E.G(); if (JSON.stringify(g3.hs) !== JSON.stringify(g2.hs)) q = []; } break; } await sleep(50); }
    }
    console.log(VW + 'x' + VH, 'run', run, res || 'no result', '|', taps - from, 'taps | rooms', rooms.join('')); if (/WON/.test(res)) break;
  }
  if (errs.length) { bad++; console.log('FAIL page errors', errs.slice(0, 3).join(' | ')); } if (!/WON/.test(res)) bad++;
  await br.close(); srv.close(); console.log(bad ? 'ACT-TAPS FAIL' : 'ACT-TAPS PASS'); process.exit(bad ? 1 : 0);
})();
