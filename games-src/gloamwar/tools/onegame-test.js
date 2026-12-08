// ONE-GAME acceptance (games-src/gloamwar/ONE-GAME.md). node tools/onegame-test.js [base=file://.../gloamwar.html]
// (0) the built page holds no trace of the archived side game, and one Start leads to one game (the chapters on the real table)
// (1) (the Night Court's dice roll by itself after its hunt choice, so its run has no Roll step to see)
// (1) INDICATOR-DIET: the ONE sentence names the engine phase at EVERY render (its data-ph = the phase from the rules; its words match that phase), full turns as the Empire and as the Night Court
// (2) the sentence is 4-10 words, never blank (same runs)
// (3) the one gold pulse: never more than one ring at a time, and a render that changes the table rings one of the changed regions (same runs)
// (4) the board takes >= 65% of the viewport on phone 402x874 and PC 1366x768, the whole map inside it (chapters 1-5 zoom to their corner), in 10 states
// (5) at most 12 numbers are visible on the table in those 10 states
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const BASE = process.argv[2] || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
const STATES = ['gw-table', 'gw-die', 'gw-army', 'gw-battle', 'gw-watch', 'gw-rival', 'gw-small', 'gw-gloam', 'gw-company', 'gw-card'];
const SIZES = [{ n: 'phone', w: 402, h: 874 }, { n: 'pc', w: 1366, h: 768 }];
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
// in the page: expected mat step for the engine phase (written from the rules, not from tab2.js)
const HOOK = () => {
  window.FT = { n: 0, stepBad: [], capBad: [], ringMiss: [], changes: 0, seen: {}, prev: null };
  const exp = () => { const P = SIMPLE.pending; if (G.win) return [5, G.win.side]; if (P === 'check') return [Date.now() - T2.chkT < 700 ? 5 : 0, UI.side]; if (G.phase === 'start') return [0, UI.side]; if (P === 'roll') return [3, UI.side]; const s = G.pend ? G.pend.side : G.act; return [{ company: 1, hunt: 2 }[G.phase] ?? 4, s]; };
  const snap = () => { const o = {}; REGIONS.forEach(r => { o[r.id] = JSON.stringify(G.A[r.id] || null) + controller(G, r.id); }); for (const c in G.C) if (REG[G.C[c]]) o[G.C[c]] += c; if (REG[G.F.loc] && UI.side === 'D') o[G.F.loc] += 'F'; return o; };
  const _p = T2.paint; T2.paint = function () {
    _p.apply(this, arguments); if (!T2.active() || !G) return; const F = window.FT; F.n++;
    const sy = document.querySelector('#t2mat .t2say'), e = exp(), i = T2.STEPS.findIndex(x => x[0] === sy.getAttribute('data-ph')), sd = sy.getAttribute('data-side'), c = (sy.textContent || '').trim();
    const RX = [/new turn|dice come back/i, /relic|road|city|acting/i, /watch|hunt|acting/i, /roll/i, /die|dice|card|march|troops|battle|round|done|glow|relic|hero|retreat|fight|army|attack|token|acting|place|watch|corruption|advance|press|stand|choose/i, /victory|won|win/i];
    const shotCap = window.DIR && DIR.cap && document.body.classList.contains('dirshot') && c === DIR.cap;   // CAMERA-CHECK: during a director shot the line is that shot's sentence
    if (!shotCap && (i !== e[0] || sd !== e[1] || !RX[e[0]].test(c) || (e[1] !== UI.side && !G.win && !/ is acting$/.test(c) && !/round|battle|Watch/.test(c)))) F.stepBad.push(`${G.phase}/${SIMPLE.pending}: sentence ${i}/${sd} "${c}" want ${e[0]}/${e[1]}`);
    F.seen[e[0] + e[1]] = 1;
    const w = c ? c.split(/\s+/).length : 0; if (w < 4 || w > 10) F.capBad.push(`"${c}" (${w})`);
    const s = snap(); if (F.prev) { const ch = Object.keys(s).filter(r => s[r] !== F.prev[r]); F.changes += ch.length; const rg = [...document.querySelectorAll('#t2R [data-r]')].map(x => x.getAttribute('data-r')); if (rg.length > 1) F.ringMiss.push('rings ' + rg.length); else if (ch.length && !ch.some(r => rg.includes(r)) && !rg.length) F.ringMiss.push(ch[0] + '@' + G.turn); } F.prev = s;
  };
};
const drive = async (p, side, turns) => p.evaluate(async ({ side, turns }) => {
  const sl = ms => new Promise(r => setTimeout(r, ms));
  SIMPLE.on = true; UI.fast = false; window.ANIM = false; PACE.mode = () => 'instant'; startGame({ side, seed: 5, simple: true, noGoal: true }); window.FT.prev = null;
  let k = 0;
  while (G && !G.win && G.turn <= turns && k++ < 1500) {
    await sl(45); document.getElementById('t2zoom') && T2.zoomClose();
    const P = SIMPLE.pending; if (P === 'roll') { SIMPLE.act('roll'); continue; } if (P === 'round' || P === 'hunt') { SIMPLE.act('cont'); continue; } if (P) continue;
    if (T2.myTurn() && SIMPLE.cur) { const m = AI.move(G, 'normal'); if (m) T2.play(m); }
  }
  return { turn: G.turn, win: G.win, k };
}, { side, turns });
(async () => {
  { const fs = require('fs'), html = fs.readFileSync(path.join(__dirname, '..', 'gloamwar.html'), 'utf8'); const hits = (html.match(/Phone Edition|Classic Edition|Classic|gwpe/g) || []);
    say(!hits.length, `no side-game string in the built page: ${hits.length} found ${hits.slice(0, 3).join(' ')}`); }
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  { const p = await (await b.newContext({ viewport: { width: 402, height: 874 } })).newPage(); await p.goto(BASE); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const vis = e => e && e.offsetParent && e.getBoundingClientRect().width > 0; const btns = [...document.querySelectorAll('#title button')].filter(vis).map(b => b.id || b.textContent.trim()); return { btns, quick: vis(document.getElementById('quickB')) }; });
    await p.click('#startB'); await p.waitForTimeout(900); const camp = await p.evaluate(() => !!document.querySelector('.gxc-btn, .gxc-screen, [class*=gxc]') && UI.mode !== 'lesson' && UI.mode !== 'tut');
    await p.evaluate(() => startTutorial()); for (let k = 0; k < 12 && await p.evaluate(() => UI.mode !== 'camp'); k++) { await p.evaluate(() => { const c = document.querySelector('.gxc-btn.go'); if (c) c.click(); }); await p.waitForTimeout(500); } const tut = await p.evaluate(() => ({ mode: UI.mode, scn: G && G.scn && G.scn.id }));
    say(!r.quick && camp && tut.mode === 'camp', `one Start, one game: title buttons ${r.btns.join(',')}; Start opens the chapters ${camp}; the old tutorial entry opens chapter 1 on the table (${tut.mode} ${tut.scn})`); await p.close(); }
  // 1-3: full turns on both sides
  for (const side of ['D', 'G']) {
    const p = await (await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForFunction(() => typeof startGame === 'function' && window.T2 && window.SIMPLE); await p.evaluate(HOOK);
    const r = await drive(p, side, 2); const F = await p.evaluate(() => window.FT);
    const steps = Object.keys(F.seen).sort().join(' ');
    say(!F.stepBad.length && (side === 'D' ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 4, 5]).every(i => Object.keys(F.seen).some(k => k[0] === String(i))) && !errs.length, `sentence = engine phase (${side}): ${F.n} renders to turn ${r.turn}, steps seen ${steps}, mismatches ${F.stepBad.length} ${F.stepBad.slice(0, 3).join(' | ')} ${errs.slice(0, 2).join(' | ')}`);
    say(!F.capBad.length, `sentence 4-10 words (${side}): ${F.n} renders, bad ${F.capBad.length} ${F.capBad.slice(0, 4).join(' | ')}`);
    say(!F.ringMiss.length && F.changes > 0, `one gold pulse on what changed (${side}): ${F.changes} region changes, missed ${F.ringMiss.length} ${F.ringMiss.slice(0, 6).join(' ')}`);
    await p.close();
  }
  // 4-5: board area and visible numbers in 10 states x 2 sizes
  for (const sz of SIZES) for (const id of STATES) {
    const p = await (await b.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.w < 700, isMobile: sz.w < 700 })).newPage();
    await p.goto(BASE + '?scn=' + id); await p.waitForTimeout(2600); await p.evaluate(() => T2.zoomClose());
    const r = await p.evaluate(() => {
      const b = document.getElementById('board').getBoundingClientRect(), vb = { l: Math.max(0, b.left), t: Math.max(0, b.top), r: Math.min(innerWidth, b.right), b: Math.min(innerHeight, b.bottom) };
      const area = (vb.r - vb.l) * (vb.b - vb.t) / (innerWidth * innerHeight), c = T2.corners(), cover = c && (T2.small() || c.l >= b.left - 2 && c.r <= b.right + 2 && c.t >= b.top - 2 && c.b <= b.bottom + 2);
      const vis = e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || q.bottom < vb.t - 1 && q.top < 0 || q.right < 0 || q.left > innerWidth || q.top > innerHeight || q.bottom < 0) return false; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; } return true; };
      const nums = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { const t = n.textContent, e = n.parentElement; if (!/\d/.test(t) || !e || e.closest('script,style,#t2zoom,[role=dialog],#gxscn-tag,#gxlab-bar,.sheet') || !vis(e)) continue; if (e.closest('#map')) { const q = e.getBoundingClientRect(); if (q.right < b.left || q.left > b.right || q.bottom < b.top || q.top > b.bottom) continue; } (t.match(/\d+/g) || []).forEach(x => nums.push(x)); }
      return { area: +(area * 100).toFixed(1), cover: !!cover, nums: nums.length, list: nums.join(',') };
    });
    say(r.area >= 65 && r.cover, `board ${sz.n} ${id}: ${r.area}% of the viewport, whole map inside ${r.cover}`);
    say(r.nums <= 12, `numbers ${sz.n} ${id}: ${r.nums} visible (${r.list})`);
    await p.close();
  }
  await b.close(); console.log(bad ? `onegame-test: ${bad} FAIL` : 'onegame-test: ALL PASS'); process.exit(bad ? 1 : 0);
})();
