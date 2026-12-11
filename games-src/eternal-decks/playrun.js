// Full-run playtest with REAL taps: fresh profile, title -> run end -> next run, on WebKit iPhone 15 or Chromium PC 1366x768.
//   node playrun.js [webkit|pc] [runs=1] [outdir]   (webkit needs PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk, see scripts/webkit-shot.js)
// Decisions come from the bot (bot.js) but every action is a tap on the element a player would tap. Each step checks:
// page errors, stuck screens, overlapping controls, controls cut by the screen edge, text under 13px phone / 16px PC.
// Prints one line per defect (deduped) and a run summary; exit 1 if any defect. Shots of each new screen go to outdir (not committed).
const pw = require('playwright'); const gx = require('../scripts/gx-serve.js'); const path = require('path'), fs = require('fs');
const mode = process.argv[2] || 'webkit', RUNS = +(process.argv[3] || 1), OUT = process.argv[4] || '/tmp/ed-play'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const base = await gx.url('eternal-decks', { file: path.join(__dirname, 'eternal-decks.html') });
  const pc = mode === 'pc';
  const b = pc ? await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }) : await pw.webkit.launch();
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { ...pw.devices['iPhone 15'] });
  if (process.env.MUTE) await ctx.addInitScript(() => { try { localStorage.setItem('ed-opts', JSON.stringify({ fast: false, sound: false, music: false })); } catch (e) {} });   // isolate audio from layout/crash checks
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('response', r => { if (r.status() >= 400) errs.push('http ' + r.status() + ' ' + r.url().replace(/^.*?\/\/[^/]+/, '')); }); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console ' + m.text().slice(0, 160)); });
  await p.goto(base + (process.env.Q || '')); await p.waitForTimeout(1500);
  const defects = new Map(); const add = (k, v) => { if (!defects.has(k)) defects.set(k, v); };
  const T0 = Date.now(); const whys = []; let stall = 0, lastProg = ''; const shotSeen = new Set(); let runsDone = 0, steps = 0, lastSig = '', same = 0; const results = [];
  while (runsDone < RUNS && steps < 6000) {
    steps++;
    await p.waitForFunction(() => document.getAnimations().filter(x => x.playState === 'running' && x.effect && x.effect.getTiming().iterations !== Infinity).length === 0 && !document.querySelector('.fly'), null, { timeout: 1200, polling: 100 }).catch(() => {});
    let a; try { a = await p.evaluate(() => {
      const U = window.EDUI, R = U && U.R, D = ED.D;
      const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none'; };
      const q = s => [...document.querySelectorAll(s)].filter(vis)[0];
      const at = (e, why) => { if (!e) return { wait: 1, miss: why }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 30), why }; };
      // ---- defect scan (cheap, every step)
      const W = innerWidth, H = innerHeight, phone = W < 700, minF = W >= 1000 ? 16 : 13, bad = [];
      const scr = !R ? 'title' : R.screen;
      const ctrls = [...document.querySelectorAll('button, .card, .foe, .node, .chip, #prompt, .bub, .pile, #energy')].filter(vis).filter(e => !e.closest('#win:not(.on)'));
      const winOn = !!document.querySelector('#win.on'), seOpen = document.body.classList.contains('gxse-open');
      const layer = e => e.closest('#win') ? 'win' : e.closest('[class*="gxse"]') ? 'se' : (e.closest('.center[style*="fixed"]') ? 'ov' : 'main');
      const top = winOn ? 'win' : seOpen ? 'se' : document.querySelector('body > .center[style*="fixed"]') ? 'ov' : 'main';
      const live = ctrls.filter(e => layer(e) === top);
      const clipTo = (e, r) => { const sc = e.closest('#mapbox, .wb'); if (!sc) return r; const b = sc.getBoundingClientRect(); const l = Math.max(r.left, b.left), t = Math.max(r.top, b.top), ri = Math.min(r.right, b.right), bo = Math.min(r.bottom, b.bottom); return { left: l, top: t, right: ri, bottom: bo, width: ri - l, height: bo - t }; };
      const rr = live.map(e => [e, clipTo(e, e.getBoundingClientRect())]).filter(([e, r]) => r.width > 2 && r.height > 2);
      const name = e => (e.id ? '#' + e.id : '') + '.' + [...e.classList].slice(0, 2).join('.') + '[' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18) + ']';
      for (let i = 0; i < rr.length; i++) for (let j = i + 1; j < rr.length; j++) {
        const [e1, a1] = rr[i], [e2, a2] = rr[j]; if (e1.contains(e2) || e2.contains(e1)) continue;
        const ox = Math.min(a1.right, a2.right) - Math.max(a1.left, a2.left), oy = Math.min(a1.bottom, a2.bottom) - Math.max(a1.top, a2.top);
        if (ox <= 4 || oy <= 4) continue;
        const bub = e1.matches('.bub') ? e2 : e2.matches('.bub') ? e1 : null;
        if (bub && !bub.matches('.card.playable, .card.pickable, .node.can, .foe.tgt, .chip.glow, #b-end.glow, .btn.pri, [data-o], [data-b]')) continue;   // a bubble may cover chrome, never a choice
        const handPair = e1.closest('#hand') && e2.closest('#hand');
        if (handPair && ox < Math.min(a1.width, a2.width) * 0.45) continue;   // PC fan: small overlap by design
        if (e1.closest('#mapbox') && e2.closest('#mapbox')) { if (ox < 10 || oy < 10) continue; }
        bad.push(['overlap', scr + ': ' + name(e1) + ' x ' + name(e2) + ' (' + Math.round(ox) + 'x' + Math.round(oy) + ')']);
      }
      for (const [e, r] of rr) {
        let sc = false; for (let q = e.parentElement; q && !sc; q = q.parentElement) sc = /auto|scroll/.test(getComputedStyle(q).overflowY) && q.scrollHeight > q.clientHeight + 2;   // reachable by scrolling
        if (!sc && (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2)) bad.push(['clipped', scr + ': ' + name(e) + ' at ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')]);
      }
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!vis(el) || layer(el) !== top) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < minF - 0.5) bad.push(['tiny', scr + ': ' + Math.round(fs * 10) / 10 + 'px "' + t.slice(0, 24) + '" in ' + name(el)]); }
      // ---- the table shows the engine (RULES-SPEC E1-E6): checked whenever a fight is idle
      if (R && R.screen === 'combat' && R.c && !U.busy && !winOn && !document.querySelector('.fly') && document.querySelector('#hero') && document.querySelector('#energy')) {
        const C = R.c, txt = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null, num = s => s == null ? null : +((/-?\d+/.exec(s) || [])[0]);
        const tb = (k, want, got) => { if (want !== got) bad.push(['table', scr + ': ' + k + ' shows ' + got + ', engine ' + want]); };
        tb('energy', C.energy, num(txt(document.querySelector('#energy'))));
        tb('draw pile', C.draw.length, num(txt(document.querySelector('#p-draw b'))));
        tb('discard pile', C.disc.length, num(txt(document.querySelector('#p-disc b'))));
        const ex = document.querySelector('#p-exh b') || document.querySelector('#p-disc .gone'); tb('exhaust pile', C.exh.length, ex ? num(txt(ex)) : 0);
        tb('hand', C.hand.length, document.querySelectorAll('#hand .card').length);
        tb('your block', C.pl.blk, num(txt(document.querySelector('#hero .blk'))) || 0);
        tb('your hp', R.hp, num(txt(document.querySelector('#hero .bar b'))));
        const sts = (el, st) => { const want = Object.keys(st).filter(k => st[k]).sort().map(k => k + st[k]).join(','); const got = [...el.querySelectorAll('.st')].map(x => x.dataset.st + x.dataset.n).sort().join(','); return [want, got]; };
        { const [w, g] = sts(document.querySelector('#hero'), C.pl.st); tb('your statuses', w, g); }
        C.en.forEach((e, j) => { const f = document.querySelector('.foe[data-j="' + j + '"]'); if (!f) return; if (e.hp <= 0) return;
          tb('foe ' + j + ' hp', e.hp, num(txt(f.querySelector('.bar b')))); tb('foe ' + j + ' block', e.blk, num(txt(f.querySelector('.blk'))) || 0);
          const [w, g] = sts(f, e.st); tb('foe ' + j + ' statuses', w, g);
          const it = ED.intent(R, j), si = f.querySelector('.intent span'); if (it && it.a) tb('foe ' + j + ' intent', it.a + (it.x > 1 ? 'x' + it.x : ''), txt(si)); });
        // rule coverage seen on the table this run
        const cv = (window.__cov = window.__cov || {}); if (C.pl.blk) cv.block = 1; if (C.exh.length) cv.exhaust = 1; if (C.turn > 1) cv.turns = 1;
        Object.keys(C.pl.st).concat(...C.en.map(e => Object.keys(e.st))).forEach(k => cv['st:' + k] = 1); C.en.forEach((e, j) => { const it = ED.intent(R, j); if (it) it.kinds.forEach(k => cv['intent:' + k] = 1); if (e.blk) cv.foeblock = 1; });
      }
      // ---- state signature
      const sig = !R ? 'title' : [R.screen, R.act, R.floor, R.hp, R.gold, R.deck.length, R.c ? [R.c.turn, R.c.energy, R.c.hand.length, R.c.en.map(e => e.hp).join('/'), U.sel, U.busy] : '', winOn, seOpen].join('|');
      const info = { sig, scr, bad, turn: R && R.c ? R.c.turn + ':' + R.c.en.map(e => e.hp).join('/') : '', winOn, seOpen, act: R && R.act, floor: R && R.floor, hp: R && R.hp, maxhp: R && R.maxhp };
      // ---- next tap
      let t = null;
      if (U && U.busy) return { ...info, wait: 1 };
      t = q('#sc-next'); if (t) return { ...info, ...at(t, 'scene') };
      t = q('#bi-go'); if (t) return { ...info, ...at(t, 'boss intro') };
      if (seOpen) { const nb = [...document.querySelectorAll('button')].filter(vis).find(e => /next run|try again/i.test(e.textContent)); if (nb) return { ...info, ...at(nb, 'next run'), runEnd: 1 }; return { ...info, wait: 1 }; }
      if (winOn) {
        const w = document.querySelector('#win'), want = U.__want;
        if (want != null) { const c = w.querySelector('.card[data-i="' + want + '"]'); U.__want = null; if (c) return { ...info, ...at(c, 'window pick') }; }
        const use = w.querySelector('[data-use]'); if (use && U.__pot) { U.__pot = 0; return { ...info, ...at(use, 'drink/throw') }; }
        return { ...info, ...at(w.querySelector('.x'), 'close window') };
      }
      if (!R) return { ...info, ...at(q('#b-start'), 'start') };
      const S = ED.clone(R); S.ev = [];
      if (R.screen === 'bless') { EDBOT.runStep(S, U.M); const i = R.bless.findIndex((x, k) => true && S.relics.length !== R.relics.length ? D.BLESS[x][0] === 'relic' : false); const opts = [...document.querySelectorAll('[data-b]')]; const order = ['relic', 'card rare', 'maxhp 10', 'potion 2', 'upgrade', 'gold 100', 'remove']; let bi = 0, bs = 99; R.bless.forEach((x, k) => { let o = order.indexOf(D.BLESS[x][0]); if (o < 0) o = 50; if (o < bs) { bs = o; bi = k; } }); void i; return { ...info, ...at(opts[bi], 'blessing') }; }
      if (R.screen === 'map') { EDBOT.runStep(S, U.M); const nd = document.querySelector('.node[data-r="' + S.pos.r + '"][data-i="' + S.pos.i + '"]'); return { ...info, ...at(nd, 'room ' + nd.dataset.t) }; }
      if (R.screen === 'combat') {
        const C = R.c;
        if (C.pend) { const i = EDBOT.pickHand(R); return { ...info, ...at(document.querySelector('#hand .card[data-i="' + i + '"]'), 'pick ' + C.pend.op) }; }
        const tut = R.tut && U.tutStep < 6;
        if (tut) { t = q('.foe.tgt') || q('#hand .card.playable') || q('#b-end:not([disabled])'); if (t) return { ...info, ...at(t, 'tutorial') }; return { ...info, wait: 1 }; }
        if (!C.played && U.sel == null) for (let s = 0; s < R.potions.length; s++) { const id = R.potions[s]; if (!id) continue; const P = D.POTIONS[id], heal = /heal/.test(P.ops); if ((heal && R.hp < R.maxhp * 0.45) || (!heal && (C.kind !== 'n' || R.hp < R.maxhp * 0.35))) { U.__pot = 1; return { ...info, ...at(document.querySelector('[data-pot="' + s + '"]'), 'potion') }; } }
        const bp = EDBOT.bestPlay(R);
        if (!bp) { t = q('#b-end'); return { ...info, ...at(t, 'end turn') }; }
        if (U.sel !== bp.hi) return { ...info, ...at(document.querySelector('#hand .card[data-i="' + bp.hi + '"]'), 'card ' + D.CARDS[C.hand[bp.hi].id].name) };
        if (bp.j != null) return { ...info, ...at(document.querySelector('.foe[data-j="' + bp.j + '"] .pic'), 'target') };
        return { ...info, ...at(document.querySelector('#hero .pic'), 'self') };
      }
      if (R.screen === 'reward') {
        const rw = R.reward;
        if (rw.boss) { EDBOT.runStep(S, U.M); const k = rw.boss.findIndex(id => S.relics.indexOf(id) >= 0); return { ...info, ...at(document.querySelector('[data-br="' + Math.max(0, k) + '"]'), 'boss relic') }; }
        if ((t = q('#r-gold'))) return { ...info, ...at(t, 'gold') };
        if ((t = q('#r-relic'))) return { ...info, ...at(t, 'relic') };
        if (rw.potion && R.potions.indexOf(null) >= 0 && (t = q('#r-pot'))) return { ...info, ...at(t, 'potion') };
        EDBOT.runStep(S, U.M); const got = S.deck.length > R.deck.length ? S.deck[S.deck.length - 1].id : null;
        const k = got ? rw.cards.findIndex(c => c.id === got) : -1;
        return { ...info, ...at(k >= 0 ? document.querySelector('.cards .card[data-i="' + k + '"]') : q('#r-skip'), k >= 0 ? 'take card' : 'skip card') };
      }
      if (R.screen === 'rest') { EDBOT.runStep(S, U.M); if (S.hp > R.hp || !q('#rs-up')) return { ...info, ...at(q('#rs-heal'), 'rest') }; const k = S.deck.findIndex((c, i) => c.up && !R.deck[i].up); U.__want = k; return { ...info, ...at(q('#rs-up'), 'upgrade') }; }
      if (R.screen === 'shop') {
        const Sh = R.shop;
        let k = Sh.relics.findIndex(r => !r.sold && R.gold >= r.cost); if (k >= 0) return { ...info, ...at(document.querySelector('[data-sr="' + k + '"]'), 'buy relic') };
        k = Sh.cards.findIndex(c => !c.sold && R.gold >= c.cost && EDBOT.cardValue(R, c.id) >= 7); if (k >= 0) return { ...info, ...at(document.querySelector('[data-sc="' + k + '"]'), 'buy card') };
        let basic = R.deck.findIndex(c => D.CARDS[c.id].type === 'cur'); if (basic < 0) basic = R.deck.findIndex(c => D.CARDS[c.id].rar === 's' && D.CARDS[c.id].type === 'atk' && !c.et);
        if (!Sh.removed && basic >= 0 && R.gold >= Sh.remove) { U.__want = basic; return { ...info, ...at(q('#s-rem'), 'remove card') }; }
        return { ...info, ...at(q('#s-leave'), 'leave shop') };
      }
      if (R.screen === 'event') { const ev = D.EVENTS.find(e => e.id === R.event), ok = []; ev.opts.forEach((o, i) => { if (!o.need || R.gold >= o.need) { if (/hp -/.test(o.ops) && R.hp < 25) return; ok.push(i); } }); return { ...info, ...at(document.querySelector('[data-o="' + (ok.length ? ok[0] : ev.opts.length - 1) + '"]'), 'event option') }; }
      if (R.screen === 'pick') { EDBOT.runStep(S, U.M); const op = R.pend.op; let idx = -1; if (op === 'remove') { idx = R.deck.findIndex(c => D.CARDS[c.id].type === 'cur'); if (idx < 0) idx = R.deck.findIndex(c => D.CARDS[c.id].rar === 's' && !c.et); } else if (op === 'upgrade') idx = R.deck.findIndex(c => ED.canUpgrade(c)); else idx = R.deck.findIndex(c => D.CARDS[c.id].rar === 'r' || D.CARDS[c.id].rar === 'u'); return { ...info, ...at(idx >= 0 ? document.querySelector('#pk .card[data-i="' + idx + '"]') : q('#pk-skip'), 'deck pick') }; }
      if (R.screen === 'over' || R.screen === 'victory') return { ...info, ...at(q('#b-keep'), 'keep card'), end: R.screen, act: R.act, floor: R.floor };
      return { ...info, wait: 1 };
    }); } catch (e) { add('crash', { k: 'crash', v: String(e.message).slice(0, 80) + ' after taps: ' + whys.join(', ') + ' at ' + lastProg }); break; }
    if (a.miss) { if (++same > 12) { add('missing ' + a.scr + ' ' + a.miss, { k: 'stuck', v: a.scr + ': no element for ' + a.miss }); same = 0; } }
    for (const [k, v] of a.bad) { const kk = k + ' ' + v.replace(/\[[^\]]*\]|\(\d+x\d+\)|at [\d,-]+|[\d.]+px "[^"]*"/g, ''); if (!defects.has(kk)) { add(kk, { k, v, mode, step: steps }); if (defects.size < 40) await p.screenshot({ path: `${OUT}/${mode}-defect-${defects.size}.png` }); } }
    if (a.sig === lastSig && !a.wait) { if (++same > 12) { add('stuck ' + a.scr + ' ' + a.why, { k: 'stuck', v: a.scr + ' tapping ' + a.why + ' does nothing' }); same = 0; await p.evaluate(() => { const w = document.querySelector('#win.on .x'); if (w) w.click(); }); } } else { same = 0; lastSig = a.sig; }
    const key = a.scr + (a.winOn ? '-win' : '') + (a.seOpen ? '-se' : '');
    if (!shotSeen.has(key)) { shotSeen.add(key); await p.screenshot({ path: `${OUT}/${mode}-r${runsDone + 1}-${String(steps).padStart(4, '0')}-${key}.png` }); }
    whys.push(a.why || (a.wait ? 'wait' : '?')); if (whys.length > 12) whys.shift();
    const prog = [a.scr, a.act, a.floor, a.hp, a.turn].join('|');
    if (prog === lastProg) { if (++stall === 150) { add('stall ' + a.scr, { k: 'stall', v: a.scr + ' no progress in 150 steps; last taps: ' + whys.join(', ') }); await p.screenshot({ path: `${OUT}/${mode}-stall.png` }); break; } } else { stall = 0; lastProg = prog; }
    if (steps % 100 === 0) console.log(`.. step ${steps} ${a.scr} act ${a.act} floor ${a.floor} hp ${a.hp} ${Math.round((Date.now() - T0) / 1000)}s`);
    if (a.end && !results.length || a.end && results[results.length - 1].run !== runsDone) results.push({ run: runsDone, end: a.end, act: a.act, floor: a.floor, hp: a.hp });
    if (a.runEnd) runsDone++;
    if (a.wait) { await p.waitForTimeout(250); continue; }
    if (pc) await p.mouse.click(a.x, a.y); else await p.touchscreen.tap(a.x, a.y);
    await p.waitForTimeout(process.env.SLOW ? 500 : 140);
  }
  errs.forEach(e => add('error ' + e, { k: 'error', v: e }));
  const cov = await p.evaluate(() => Object.keys(window.__cov || {}).sort()).catch(() => []); console.log(mode + ' rules seen on the table: ' + cov.join(' '));
  for (const d of defects.values()) console.log(`DEFECT ${mode} [${d.k}] ${d.v}`);
  console.log(`${mode}: ${runsDone} runs, ${steps} steps, results ${JSON.stringify(results)}, ${defects.size} defects`);
  await b.close(); process.exit(defects.size ? 1 : 0);
})();
