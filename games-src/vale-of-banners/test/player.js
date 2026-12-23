// A player for the page: touches only what a person can touch. step(page, tap) makes ONE touch and says which; policy 'hint' follows the bulb's move,
// 'lit' touches the first lit thing. Used by table-test.js, smoke.js and journey-test.js.
exports.where = page => page.evaluate(() => ({ rs: !document.getElementById('rs').hidden, tv: !document.getElementById('tv').hidden, over: !!(G && G.over), busy: UI.busy, gated: document.body.classList.contains('gated'), mine: !!G && myTurn() }));
exports.step = async (page, tap, policy) => {
  const st = await exports.where(page); if (st.rs) return 'result';
  if (st.tv) { const sel = await page.evaluate(() => (document.querySelector('#tv [data-ask]') && G.box && (() => { const m = hintMove(), a = [...document.querySelectorAll('#tv .acts .btn')]; const i = a.findIndex(b => b.dataset.ask && m && VB.same(JSON.parse(b.dataset.ask), m)); return i >= 0 ? '#tv .acts .btn:nth-child(' + (i + 1) + ')' : m && m.k === 'skip' ? '#tv .acts .btn:nth-child(' + (a.findIndex(b => /^(Skip it|Choose later)$/.test(b.textContent)) + 1) + ')' : null; })()) || document.querySelector('#tv .acts .btn:not(.alt)') ? '#tv .acts .btn:not(.alt)' : '#tv .acts .btn'); await tap(sel); return 'window'; }
  if (st.over && !st.busy) { await tap('#resB'); return 'over'; }
  if (st.gated) { await tap('#goon'); return 'gate'; }
  if (!st.mine) return null;
  const sel = await page.evaluate(policy => {
    const p = G.P[VB.actor(G)], row = s => L.row && !document.querySelector(s + '.open'), stall = v => '.stall[data-stall="' + v + '"]', first = s => document.querySelector(s) && s;
    if (policy === 'hint') {
      const m = hintMove(); if (!m) return null;
      if (m.k === 'end') return '#endB'; if (m.k === 'skip') return '#skipB'; if (m.k === 'discard') return '#st-' + m.s;
      if (m.k === 'buy' && (typeof m.slot !== 'string' || UI.die !== 's')) return UI.die !== 's' ? '#r-silver' : m.v && row(stall(m.v)) ? stall(m.v) : '#' + buyId(m);
      if (typeof m.die === 'number' && m.k !== 'oplace' && UI.die !== m.die || m.k === 'oplace' && typeof m.die === 'number' && UI.die !== m.die && UI.sel !== m.s) return '#die-' + m.die;
      if (typeof m.die === 'number') {
        if (UI.die !== m.die) return '#die-' + m.die;
        const d = m.k === 'workers' || m.c16 || !m.w && !bumpOf(m.die) ? 0 : ((m.v - effDie(m.die)) % 6 + 6) % 6; if (d) return (d <= 3 ? '#up-' : '#dn-') + m.die;
      }
      if (/^(otake|oplace|crest|wk|fetch|give|swap|lane|lay|put|copy|tbonus|gain|use|kind|vp|pay|drop)$/.test(m.k) || m.k === 'buy' && typeof m.slot === 'string') return touchFor(m);
      if (m.k === 'place' && document.getElementById('es').hidden) return '#orchB';
      if (m.k === 'place') return UI.sel !== m.s && new Set(lit().filter(x => x.k === 'place' && x.cell === m.cell).map(x => VB.tileStem(p.store[x.s]))).size > 1 ? '#st-' + m.s : '#ec-' + m.cell;
      if (m.k === 'workers') return '#r-workers'; if (m.k === 'sell') return '#gd-' + m.v;
      if (row(stall(m.v))) return stall(m.v); return m.k === 'ship' ? '#gs-' + m.v : '#mt-' + m.v + '-' + m.slot;
    }
    const open = first('#mk .stall.on:not(.open)');
    return first('#es .cell.glow') || first('#endB') || pend() && pend().t === 'discard' && '#st-0' || (L.row && !first('#mk .stall.on.open') && open) || first('#mk .stgoods.glow') || first('#mk .tilebtn.glow') || first('.gbtn.glow') || first('#r-workers.glow') || first('#skipB') || first('#dicerow .die:not(.used):not(.free)');
  }, policy);
  if (!sel) return null; await tap(sel); return sel;
};
