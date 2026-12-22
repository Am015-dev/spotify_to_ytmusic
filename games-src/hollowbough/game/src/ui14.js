// ===== The laptop table (#bd.lap): the places are clearings in a drawn wood, joined by paths. ui2.js pvRender calls these two. =====
// centres of the clearings in percent of the board: the forest places and the trading burrow stand at the wood's edge above, the eight basic places below
function lapSpots(nForest) {
  const up = nForest + 1, xs = Array.from({ length: up }, (_, k) => 50 + (k - (up - 1) / 2) * (up > 4 ? 19.6 : 24.4)), four = [13.4, 37.8, 62.2, 86.6];
  const row = (l, y, j) => l.map((x, k) => [x, y + (k % 2 ? j : 0)]);
  return { basic: row(four, 34.6, 1.6).concat(row(four, 67.4, 1.6)), forest: row(xs, 1.4, 1.2) };   // top edge of each clearing
}
function lapWood(w, h, pts, ph) {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4711), n1 = v => v.toFixed(1), C = pts.map(p => [p[0] * w / 100, p[1] * h / 100 + ph * .55]);
  let s = '';
  const dab = (x, y, rx, ry, f, o) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}" opacity="${o}"/>`;
  for (let i = 0; i < 26; i++) s += dab(rnd() * w, rnd() * h, 40 + rnd() * 90, 18 + rnd() * 36, rnd() < .5 ? '#d9e6ab' : '#a9c680', .5);
  // the brook runs between the wood's edge and the lower places
  const by = h * .318, brook = `M${-20} ${n1(by - 16)}C${n1(w * .2)} ${n1(by + 26)} ${n1(w * .34)} ${n1(by - 30)} ${n1(w * .5)} ${n1(by)}S${n1(w * .82)} ${n1(by + 28)} ${w + 20} ${n1(by - 12)}`;
  s += `<g fill="none" stroke-linecap="round"><path d="${brook}" stroke="#6f8f4c" stroke-width="24"/><path d="${brook}" stroke="#8cc3cf" stroke-width="18"/><path d="${brook}" stroke="#cdeaf0" stroke-width="3" stroke-dasharray="26 34"/></g>`;
  // paths: along each row and down the middle
  const rows = {}; C.forEach((c, i) => { const k = Math.round(pts[i][1] / 20); (rows[k] = rows[k] || []).push(c); });
  let d = ''; const R = Object.values(rows);
  R.forEach(r => { r.sort((a, b) => a[0] - b[0]); r.forEach((c, i) => { if (i) { const a = r[i - 1], mx = (a[0] + c[0]) / 2; d += `M${n1(a[0])} ${n1(a[1])}Q${n1(mx)} ${n1((a[1] + c[1]) / 2 + 16)} ${n1(c[0])} ${n1(c[1])}`; } }); });
  for (let i = 1; i < R.length; i++) [0, .5, 1].forEach(t => { const a = R[i - 1][Math.round(t * (R[i - 1].length - 1))], b = R[i][Math.round(t * (R[i].length - 1))]; d += `M${n1(a[0])} ${n1(a[1])}C${n1(a[0] + 30)} ${n1((a[1] + b[1]) / 2)} ${n1(b[0] - 30)} ${n1((a[1] + b[1]) / 2)} ${n1(b[0])} ${n1(b[1])}`; });
  s += `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#a98a54" stroke-width="25"/><path d="${d}" stroke="#ead9a6" stroke-width="20"/><path d="${d}" stroke="#d3bb7e" stroke-width="4" stroke-dasharray="2 15"/></g>`;
  // each place is an open clearing of trodden grass
  C.forEach(c => { const a = ph * .92, b = ph * .74, y = c[1] + ph * .16; s += dab(c[0], y, a + 5, b + 5, '#87a457', 1) + dab(c[0], y, a, b, '#f0e6b4', 1) + dab(c[0] - a * .2, y + b * .3, a * .6, b * .4, '#f8f1cc', .8); });
  // trees, bushes, toadstools and stones where there is room
  const free = (x, y, r) => C.every(c => { const dx = Math.abs(x - c[0]), dy = y - r * .8 - c[1]; return Math.hypot(dx, dy) > ph * .62 + r * .55 && (dx > w * .085 + r * .6 || dy < 0 || dy > ph * .55 + 66); }) && Math.abs(y - by) > 22;
  const oak = (x, y, r) => { const f = ['#e39a3b', '#cf6f35', '#8dac49', '#6f9445', '#e6b84d'][rnd() * 5 | 0], k = '#4c3820'; return `<g stroke="${k}" stroke-width="2.4"><path d="M${n1(x - r * .16)} ${n1(y)}L${n1(x - r * .1)} ${n1(y - r)}h${n1(r * .2)}L${n1(x + r * .16)} ${n1(y)}Z" fill="#8d6238"/><path d="M${n1(x - r * .9)} ${n1(y - r)}a${n1(r * .5)} ${n1(r * .5)} 0 0 1 ${n1(r * .4)} ${n1(-r * .8)}a${n1(r * .55)} ${n1(r * .55)} 0 0 1 ${n1(r)} 0a${n1(r * .5)} ${n1(r * .5)} 0 0 1 ${n1(r * .4)} ${n1(r * .8)}q${n1(-r * .9)} ${n1(r * .5)} ${n1(-r * 1.8)} 0Z" fill="${f}"/></g><path d="M${n1(x - r * .4)} ${n1(y - r * 1.5)}q${n1(r * .3)} ${n1(-r * .35)} ${n1(r * .7)} ${n1(-r * .2)}" stroke="#fff3c0" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`; };
  const bits = [];
  for (let i = 0; i < 1500 && bits.length < 46; i++) { const x = rnd() * w, y = 26 + rnd() * (h - 30), big = bits.length < 30, r = big ? 13 + rnd() * 12 : 7; if (!free(x, y, r) || bits.some(b => Math.abs(b.x - x) < r + b.r && Math.abs(b.y - y) < (r + b.r) * .7)) continue; bits.push({ x, y, r, big, t: rnd() }); }
  bits.sort((a, b) => a.y - b.y).forEach(b => { s += b.big ? oak(b.x, b.y, b.r) : b.t < .5
    ? `<g stroke="#4c3820" stroke-width="1.8"><path d="M${n1(b.x - 3)} ${n1(b.y)}v-9h6v9Z" fill="#fbf1d8"/><path d="M${n1(b.x - 10)} ${n1(b.y - 8)}a10 9 0 0 1 20 0Z" fill="#c8452f"/></g>`
    : `<path d="M${n1(b.x - 11)} ${n1(b.y)}q2-13 11-11q11 0 12 11Z" fill="#c9c3b4" stroke="#5c5346" stroke-width="1.8"/>`; });
  const g = document.createElement('div'); g.className = 'lap-wood'; g.setAttribute('aria-hidden', 'true');
  g.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#c3d796"/>${s}</svg>`;
  return g;
}
