/* The table without 3D (global FlatTable): the same train out of paper, for machines that cannot draw the live one. Same places, same calls. */
const FlatTable = host => {
  let V, W, H, U, tall, pad, el, figs = [], cat, toks = {}, slot = {}, tslot = {}, C = [], cw, ch, arrow; const X = [-1, 1, 1, -1, -1, 1, 1], root = document.createElement('div'); root.className = 'flat'; host.prepend(root);
  const COL = { engine: '#2d6b4f', parlour: '#7d2f4c', tea: '#2b6ea6', fruit: '#cf7a2a', coats: '#5d8f3a', mail: '#2a8f8a', dining: '#7a56a6' };
  const free = (map, id, k, n) => { if (map[id] && map[id].k === k) return map[id].s; const used = Object.keys(map).filter(j => j !== String(id) && map[j].k === k).map(j => map[j].s); let s = 0; while (used.includes(s) && s < n) s++; map[id] = { k, s }; return s; };
  const SX = [-.17, .17, -.38, .38, 0, .28], home = i => { const b = i === 'cat' ? { car: V.insp, roof: false } : V.b[i], s = free(slot, i, b.car * 2 + b.roof, 5), c = C[b.car]; return [c[0] + SX[s] * cw * (b.car ? 1 : .7), b.roof ? c[1] - ch : c[1] - 3]; };
  const tokHome = t => { const p = V.spot[t]; if (p === 'side') return [C[0][0] - cw * .5, C[0][1] + 4]; const s = free(tslot, t, p[0] * 2 + p[1], 9), c = C[p[0]]; return [c[0] + ((s % 2 ? 1 : -1) * Math.ceil(s / 2) * .13) * cw * (p[0] ? 1 : .7), p[1] ? c[1] - ch : c[1] + 1]; };
  const put = (e, p, z) => { e.p = p; e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; if (z) e.style.zIndex = z; };
  function build(v, box) {
    V = v; pad = box; W = host.clientWidth; H = host.clientHeight; tall = W < H * 1.05; root.innerHTML = ''; const n = V.cars.length, rows = tall ? Math.ceil(n / 2) : 1, top = pad[0], h = H - pad[0] - pad[1]; const rh = Math.min(h / (rows + .35), 330); ch = rh * .56; cw = tall ? Math.min(W * .44, ch * 2.1) : Math.min(W * .96 / n - 10, ch * 2.1); if (!tall) ch = Math.min(ch, cw * .75);
    C = V.cars.map((id, i) => { const r = tall ? i >> 1 : 0; return [tall ? W / 2 + X[i] * (cw / 2 + 5) : W / 2 + (i - (n - 1) / 2) * (cw + 10), tall ? top + rh * (r + 1.2) - 14 : top + h * .72]; });
    [...new Set(C.map(c => c[1]))].forEach(y => { const e = document.createElement('div'); e.className = 'frail'; e.style.cssText = `top:${y + ch * .1}px;height:${ch * .34}px`; root.append(e); });
    V.cars.forEach((id, i) => { const e = document.createElement('div'); e.className = 'fcar' + (i ? '' : ' fengine'); e.style.cssText = `left:${C[i][0] - cw / 2}px;top:${C[i][1] - ch}px;width:${cw}px;height:${ch}px;--k:${COL[id]}`; root.append(e); });
    const add = (html, w, z) => { const e = document.createElement('div'); e.className = 'fig'; e.innerHTML = html; e.style.width = w + 'px'; e.style.zIndex = z; root.append(e); return e; }, fw = ch * 1.42;
    figs = V.b.map((b, i) => add(`<img alt="" src="${ART.src(b.who, 'stand')}">`, fw, 3)); cat = add(`<img alt="" src="${ART.src('insp', 'stand')}">`, fw * 1.05, 3); toks = {}; for (const t in V.kind) toks[t] = add(ART.S[V.kind[t]], ch * .33, 5); arrow = add('<b class="mark"></b>', 20, 6); arrow.hidden = true; U = ch; sync(V);
  }
  function sync(v) { V = v; slot = {}; tslot = {}; figs.forEach((e, i) => put(e, home(i))); put(cat, home('cat')); for (const t in toks) { toks[t].hidden = !V.spot[t]; if (V.spot[t]) put(toks[t], tokHome(t)); } }
  const pose = (e, who, p) => { e.firstChild.src = ART.src(who, p); }, mix = (a, b, u) => a + (b - a) * u;
  const move = (e, to, ms, h = 26) => { const a = e.p; return LOOP.run(ms, u => put(e, [mix(a[0], to[0], u), mix(a[1], to[1], u) - h * 4 * u * (1 - u)])); };
  async function play(e, v) {
    V = v; const f = typeof e.b === 'number' ? figs[e.b] : null, x = typeof e.at === 'number' ? figs[e.at] : null, w = f && V.b[e.b].who, xw = x && V.b[e.at].who; if (f) f.style.zIndex = 4;
    const as = async (p, ms, el = f, who = w) => { pose(el, who, p); await LOOP.wait(ms); pose(el, who, 'stand'); };
    if (['dash', 'slide', 'flee', 'climb'].includes(e.e)) { pose(f, w, e.e === 'climb' ? 'climb' : 'run'); await move(f, home(e.b), 720); pose(f, w, 'stand'); }
    else if (e.e === 'inspector') { pose(cat, 'insp', 'run'); await move(cat, home('cat'), 900, 12); pose(cat, 'insp', 'stand'); }
    else if (e.e === 'grab') { pose(f, w, 'grab'); await move(toks[e.tok], [f.p[0], f.p[1] - U * .9], 520); toks[e.tok].hidden = true; delete tslot[e.tok]; await LOOP.wait(300); pose(f, w, 'stand'); }
    else if (e.e === 'pop') { const k = document.createElement('div'); k.className = 'fig'; k.style.width = U * .16 + 'px'; k.innerHTML = ART.S.cork; root.append(k); k.p = [f.p[0], f.p[1] - U * .35]; await LOOP.wait(300); await move(k, [x.p[0], x.p[1] - U * .4], 420, 14); k.remove(); await as('stars', 850, x, xw); }
    else if (e.e === 'shove') await as('bonk', 620);
    else if (e.e === 'drop' || e.e === 'tin') { const t = toks[e.tok]; t.hidden = false; if (f) put(t, [f.p[0], f.p[1] - U * .5]); await move(t, tokHome(e.tok), 520, 40); }
    else if (e.e === 'nothing' && f) await as(e.k === 'shove' ? 'bonk' : 'stars', 700); else if (['ticket', 'tip', 'fine'].includes(e.e)) await LOOP.wait(500);
    if (f) f.style.zIndex = 3;
  }
  let nowB = -1;
  return { flat: true, build, sync, play, after: null, plate(car) { const c = C[car]; return { x: c[0] - cw * .3, y: c[1] + 7 }; }, draw() { if (this.after) this.after(); arrow.hidden = nowB < 0; if (nowB >= 0) put(arrow, [figs[nowB].p[0], figs[nowB].p[1] - U * .98], 6); }, now(i) { nowB = i; LOOP.poke(); }, place(car, up) { const c = C[car]; return up ? { x: c[0] - cw / 2, y: c[1] - ch - Math.min(56, U * .8), w: cw, h: Math.min(56, U * .8) } : { x: c[0] - cw / 2, y: c[1] - ch, w: cw, h: ch }; }, fig(i) { const e = i === 'cat' ? cat : figs[i]; return { x: e.p[0], y: e.p[1] - U * .9, h: U * .9 }; }, stats: () => ({ flat: 1 }), close() { root.remove(); } };
};
