// Wickdeep legality oracle: on N random game states, what the UI offers == what the engine allows.
// Hex choices: glowing hexes vs legal hexes. Targets: glowing foes vs legal targets. Buttons (Skip, Use/No, Rest/No, Take it, Lose 2 played,
// Attack/Turn for area shapes) vs legal move kinds. Card choice: cards shown and Rest button vs legal selections. Then a random legal move.
// node oracle.js [states=500]
const { chromium } = require('playwright'), path = require('path');
const N = +process.argv[2] || 500;
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(1200);
  let checked = 0, bad = [], games = 0, seed = 1; const hist = {};
  const newGame = async () => { games++; await p.evaluate(s => { UI.fast = true; localStorage.removeItem('wickdeep-game-v1'); CAMP = WDC.newCamp([['warden', 'ringer'], ['ratter', 'lamp'], ['digger', 'veil']][s % 3], 0); WDUI.startScenario(1 + (s * 7) % 22, { seed: s, noStart: s % 2 }); }, seed++); await p.waitForTimeout(300); };
  await newGame();
  let guard = 0;
  while (checked < N && guard++ < N * 40) {
    const r = await p.evaluate(() => {
      if (!G || G.done) return { over: 1 };
      if (UI.busy || !G.ask || UI.insp) { if (UI.insp && typeof closeInsp === 'function') closeInsp(); return { wait: 1 }; }
      const A = G.ask, vm = WD.validMoves(G), kinds = new Set(vm.map(m => m.t)), btns = [...document.querySelectorAll('#pbtns button')].filter(x => !x.disabled).map(x => x.textContent.trim());
      const glow = UI.glow || {}, out = { h: A.h, issues: [] }, eq = (a, b2) => JSON.stringify([...a].sort()) === JSON.stringify([...b2].sort());
      const hexAsk = { move: 1, summon: 1, push: 1, start: 1, place: 1 };
      if (hexAsk[A.h]) { const legal = vm.filter(m => m.t === 'hex').map(m => m.k), ui = Object.keys(glow).filter(k => glow[k] === 'mv'); if (!eq(legal, ui)) out.issues.push('hexes ui ' + ui.length + ' vs legal ' + legal.length); }
      if (A.h === 'target' || A.h === 'heal') { const legal = vm.filter(m => m.t === 'tgt').map(m => WD.fig(G, m.id).pos), ui = Object.keys(glow).filter(k => glow[k] === 'atk' || glow[k] === 'heal'); if (!eq(legal, ui)) out.issues.push('targets ui ' + ui.length + ' vs legal ' + legal.length); }
      if (A.h === 'aoe') { const op = A.opts[UI.aoeI || 0]; const ui = Object.keys(glow).filter(k => glow[k] === 'atk'); if (!op || !eq(op.ids.map(id => WD.fig(G, id).pos), ui)) out.issues.push('area preview differs'); if (!btns.includes('Attack') || (A.opts.length > 1 && !btns.includes('Rotate'))) out.issues.push('area buttons'); }
      if (['move', 'target', 'heal', 'summon', 'recover', 'aoe'].includes(A.h) && kinds.has('skip') !== btns.includes('Skip')) out.issues.push('skip button ' + btns.includes('Skip') + ' vs legal ' + kinds.has('skip'));
      if (A.h === 'consume' && !(btns.includes('Use') && btns.includes('No'))) out.issues.push('consume buttons');
      if (A.h === 'srest' && (btns.includes('Rest') !== kinds.has('srest') || btns.includes('No') !== kinds.has('nosrest'))) out.issues.push('short rest buttons');
      if (A.h === 'block') { if (!btns.some(b => /^Take it/.test(b))) out.issues.push('take button'); if (btns.includes('Lose 2 played') !== kinds.has('block2')) out.issues.push('lose-2 button'); const cards = document.querySelectorAll('#tray .cd').length; if (cards !== vm.filter(m => m.t === 'block').length) out.issues.push('block cards ui ' + cards + ' vs legal ' + vm.filter(m => m.t === 'block').length); }
      if (A.h === 'sel') { const hs = WD.liveHeroes(G), h = hs[UI.tab] || hs[0]; if (h && !G.sel[h.id]) { const shown = document.querySelectorAll('#tray .cd').length; if (shown && shown !== h.hand.length) out.issues.push('hand cards shown ' + shown + ' vs ' + h.hand.length); } }
      // then one random legal move (two-stage: kind, then move), as a player would
      const ks = [...kinds].filter(k => k !== 'item'), k = ks[Math.floor(Math.random() * ks.length)], pool = vm.filter(m => m.t === k), mv = pool[Math.floor(Math.random() * pool.length)];
      try { doMove(mv); } catch (e) { out.issues.push('doMove threw ' + e.message); }
      return out;
    });
    if (r.over) { await newGame(); continue; }
    if (r.wait) { await p.waitForTimeout(60); continue; }
    checked++; hist[r.h] = (hist[r.h] || 0) + 1; if (r.issues.length) bad.push(r.h + ': ' + r.issues.join('; '));
    await p.waitForTimeout(20);
  }
  console.log(JSON.stringify({ states: checked, games, asks: hist, mismatches: bad.length, sample: bad.slice(0, 12), errors: errs.slice(0, 5) }, null, 1));
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
