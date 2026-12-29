/* The table (global SceneTable): the model train on the shelf at night. The set, the lamp light and every figure are path traced pictures (film/bake/play.py);
   this file only knows where things stand and lays the pictures on top of each other. Plain 2D canvas. At rest nothing is drawn: LOOP calls draw() only when something moved. */
const SceneTable = host => {
  const FLOOR = .53, ROOF = 2.22, SX = [-1.05, -.27, .5, -.66, .12, .95], EX = [.3, 1.0, .65, .12, 1.25, .85], RX = [-.4, .32, -1.1, .95, -.02, -.75], Q = new URLSearchParams(location.search), REAL = Q.get('look') !== 'old', PASS = +Q.get('pass') || 0, LOOT = .8, SIZE = REAL ? .94 : .87, KINDS = ['bag', 'cherry', 'tin'], WORTH = { bag: '250+', cherry: '500', tin: '1000' };
  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u), out = u => 1 - Math.pow(1 - u, 3), mix3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
  let speed = 0, roll = 0, last = 0;   // the train rolls while the plans run: far land and smoke pass, the ground is smeared
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), veil = document.createElement('canvas'), vx = veil.getContext('2d'); canvas.className = 'stage'; canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas);
  let V = null, box = [0, 0], W = 0, H = 0, dpr = 1, A = null, F = null, I = {}, kind = '', view = { s: 1, x: 0, y: 0 }, figs = [], cat = null, toks = {}, slot = {}, fx = [], nowB = -1, hurt = -1, lamp = null, glow = 0, draws = 0, dead = false, wake, gen = 0; const ready = new Promise(r => { wake = r; });

  /* ---- pictures: one size only, the set first ---- */
  const cache = {}, once = (url, f) => cache[url] || (cache[url] = f(url)), json = u => once(u, u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); })), img = u => once(u, async u => { const i = new Image(); i.src = u; await i.decode(); return i; });
  async function load(n) {
    if (REAL) return loadReal();
    const d = 'scene/' + kind + '-', my = ++gen, on = () => !dead && my === gen, figures = Promise.all([json(d + 'fig.json'), img(d + 'fig.webp')]), rest = Promise.all([img(d + `front${n}.webp`), img(d + `lit${n}.webp`)]);
    const [a, set] = await Promise.all([json(d + `set${n}.json`), img(d + `set${n}.webp`)]); if (!on()) return; A = a; I = { set }; frame(); if (F) sync(V); LOOP.poke();
    const [f, fig] = await figures, [front, lit] = await rest; if (!on()) return; F = f; I = { set, fig, front, lit }; sync(V); wake(); if (api.changed) api.changed();
  }
  /* the real look (real/README.md): one place on the hill at night, worked out by our own path tracer; ?pass=N shows it without one of the twelve passes */
  async function loadReal() {
    const d = 'scene/real/', k = kind + '-', my = ++gen, on = () => !dead && my === gen, no = PASS ? '-off' + PASS : '', pic = n => img(d + n + '.webp'), figures = Promise.all([json(`scene/${kind}-fig.json`), img(`scene/${kind}-fig.webp`)]);
    const [a, set, far, near] = await Promise.all([json(d + k + 'set.json'), pic(k + 'set' + no), pic('far'), pic('near')]); if (!on()) return; A = a; I = { set, far, near }; frame(); if (F) sync(V); LOOP.poke();
    const [f, fig] = await figures, [front, lit, smoke] = await Promise.all([pic(k + 'front' + no), pic(k + 'lit'), pic('smoke')]); if (!on()) return; F = f; I = { set, far, near, fig, front, lit, smoke }; sync(V); wake(); if (api.changed) api.changed(); pic(k + 'move').then(m => { if (on()) I.move = m; }, () => { });
  }
  /* figures in this light: the moon from the left on the roofs, the lamps above inside; a thin light edge ties them to the place (pass 10), the shadow lies where the light sends it (pass 6) */
  const made = {}; const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  function worn(name, s, l, flip) {   // a flat picture gets its roundness back: the blurred outline and the fur give the slope, then the light of the place falls on every point
    const id = name + l + flip; if (made[id]) return made[id]; const [X, Y, w, h] = s.r, c = sheet(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(I.fig, X, Y, w, h, 0, 0, w, h);
    const im = g.getImageData(0, 0, w, h), D = im.data, n = w * h, roof = l === 'r', R = Math.max(3, Math.round(w * .075)); let B = new Float32Array(n), T = new Float32Array(n); for (let i = 0; i < n; i++) B[i] = D[i * 4 + 3] / 255;
    for (let k = 0; k < 3; k++) for (const [m, o, st, so] of [[w, h, 1, w], [h, w, w, 1]]) { for (let q = 0; q < o; q++) { let t = 0; for (let i = -R; i < m; i++) { if (i + R < m) t += B[q * so + (i + R) * st]; if (i - R - 1 >= 0) t -= B[q * so + (i - R - 1) * st]; if (i >= 0) T[q * so + i * st] = t / (2 * R + 1); } } [B, T] = [T, B]; }
    const lum = i => (D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11) / 255, L0 = new Float32Array(n); for (let i = 0; i < n; i++) L0[i] = lum(i);
    const key = roof ? [-.80 * flip, .46, .38] : [-.42 * flip, .78, .46], kc = roof ? [1.00, 1.16, 1.50] : [2.05, 1.42, .86], am = roof ? [.17, .20, .30] : [.27, .185, .125], low = roof ? [.26, .13, .05] : [.30, .15, .06];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = D[i * 4 + 3]; if (!a) continue; const xa = Math.max(0, x - 1), xb = Math.min(w - 1, x + 1), ya = Math.max(0, y - 1), yb = Math.min(h - 1, y + 1), e = a > 250 ? 1.1 : 0;
      let nx = -(B[y * w + xb] - B[y * w + xa]) * R * 1.5 - (L0[y * w + xb] - L0[y * w + xa]) * e, ny = (B[yb * w + x] - B[ya * w + x]) * R * 1.5 + (L0[yb * w + x] - L0[ya * w + x]) * e; const q = Math.hypot(nx, ny), z = Math.sqrt(1 / (1 + q * q)); nx *= z; ny *= z;
      const d = Math.max(0, nx * key[0] + ny * key[1] + z * key[2]), dn = Math.max(0, -ny) * .8, down = 1 - (roof ? .25 : .45) * y / h, rim = PASS === 10 ? 0 : Math.pow(1 - z, 2.2) * d * 1.1;
      for (let j = 0; j < 3; j++) { const v = Math.pow(D[i * 4 + j] / 255, 2.2), o = v * .82 * (am[j] + kc[j] * d * down + low[j] * dn) + rim * kc[j] * .16; D[i * 4 + j] = 255 * Math.pow(Math.min(1, o), 1 / 2.2); } D[i * 4 + 3] = Math.max(0, Math.min(255, (a - 96) * 1.7)); }   // the pale fringe of the old picture goes
    g.putImageData(im, 0, 0); return made[id] = c;
  }
  function ghost(name, s) { const id = '*' + name; if (made[id]) return made[id]; const [x, y, w, h] = s.r, a = sheet(w / 7 + 4, h / 7 + 4), g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(I.fig, x, y, w, h, 2, 2, w / 7, h / 7); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05040c'; g.fillRect(0, 0, a.width, a.height); return made[id] = a; }
  function cast(name, s, p, o, h) {   // the outline of the figure laid flat on the floor, away from its light
    if (PASS === 6) return; const e = eye(p), k = e[2] / s.k * (o.k || 1), roof = o.l === 'r', c = A.C[carOf(p)], lamp = -.75, dir = roof ? [.95, 0, -.10] : [Math.max(-.5, Math.min(.5, (p[0] - c[0] - lamp) * .6)) + .1, 0, .34], q = eye([p[0] + dir[0], p[1], p[2] + dir[2]]), up = s.o[1] * 1, a = ghost(name, s), fade = clamp(1 - h * .8);
    if (o.thing) return soft(ctx, e[0] + .10 * e[2], e[1] - .01 * e[2], .34 * e[2], .10 * e[2], '3,2,8', fade);
    ctx.save(); ctx.globalAlpha = (roof ? .62 : .58) * fade; ctx.transform(1, 0, -(q[0] - e[0]) / (up * k), -(q[1] - e[1]) / (up * k), e[0], e[1]); ctx.scale(k * (o.flip || 1), k); ctx.drawImage(a, -s.o[0] - 14, -s.o[1] - 14, a.width * 7, a.height * 7); ctx.restore(); soft(ctx, e[0], e[1] - .01 * e[2], .40 * e[2], .13 * e[2], '3,2,8', fade);
  }
  /* ---- the camera of the bake: world -> picture -> page ---- */
  function eye(p) { const c = A.cam, d = p.map((v, i) => v - c.o[i]), q = a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], z = -q(c.z), k = c.ht / 2 / c.h / z; return [c.w / 2 + q(c.x) * k, c.ht / 2 - q(c.y) * k, k]; }
  const page = p => { const e = eye(p); return [e[0] * view.s + view.x, e[1] * view.s + view.y, e[2] * view.s]; };
  function frame() {   // the train fills the free part of the screen, the picture covers all of it
    const C = A.C, end = C[C.length - 1], t = eye([0, C[0][1] + ROOF + (REAL ? 1.4 : 1.12), C[0][2] + .3])[1], b = eye([REAL ? end[0] - 1.6 : 0, end[1] + 0 , end[2] + .8])[1], xs = C.flatMap((c, i) => [eye([c[0] - (i ? 1.6 : 1.95), c[1], c[2] + .7])[0], eye([c[0] + 1.62, c[1], c[2] + .7])[0]]), l = Math.min(...xs), r = Math.max(...xs), free = H - box[0] - box[1];
    const s = Math.max(Math.min(free / (b - t), (W - (kind === 'phone' ? 6 : W * .05)) / (r - l)), W / A.cam.w, H / A.cam.ht), keep = (v, size, full) => Math.min(0, Math.max(full - size * s, v)); view = { s, x: keep(W / 2 - (l + r) / 2 * s, A.cam.w, W), y: keep(REAL || V.b.some(x => x.roof && x.car < (kind === 'phone' ? 2 : 99)) ? Math.max(box[0] + 4 - t * s, Math.min(box[0] + free / 2 - (t + b) / 2 * s, H - box[1] - b * s)) : Math.min(box[0] + free / 2 - (t + b) / 2 * s, H - box[1] - b * s), A.cam.ht, H - box[1] + 46) };   // the picture may end behind the dark desk
  }
  function slide(from) { const to = view.y; if (Math.abs(from - to) < 1 || LOOP.still) return; view.y = from; LOOP.run(320, u => { view.y = mix(from, to, ease(u)); if (api.moved) api.moved(); }); }   // the room under the header changes with the phase
  function look() { const y = view.y; frame(); slide(y); }
  /* ---- places ---- */
  const key = (c, up) => c * 2 + (up ? 1 : 0), base = c => [A.C[c][0] + (c ? 0 : .72), A.C[c][1], A.C[c][2]];
  function seatOf(id, k) { const m = slot[id]; if (m && m.k === k) return m.s; const used = Object.keys(slot).filter(j => j !== String(id) && slot[j].k === k).map(j => slot[j].s); let s = 0; while (used.includes(s) && s < 5) s++; slot[id] = { k, s }; return s; }
  function spot(c, up, s, sack = 0) { const o = A.C[c]; return [o[0] + (c ? up ? RX : SX : EX)[s] + sack + (REAL && !up ? kind === 'phone' ? c ? .14 : .19 : .1 : 0), o[1] + (up ? ROOF : FLOOR), o[2] + (s < 3 && (c || s < 2) ? .33 : -.12)]; }
  const home = i => { const b = i === 'cat' ? { car: V.insp, roof: false } : V.b[i]; const s = seatOf(i, key(b.car, b.roof)); return spot(b.car, b.roof, s, b.who === 'ledger' && s === 0 && !b.roof ? .2 : 0);   // his sack needs room to the wall
  };
  const carOf = p => A.C.reduce((a, c, i) => { const d = Math.hypot(c[0] + (i ? 0 : .72) - p[0], (c[1] + 1.2 - p[1]) * 1.1); return d < a[0] ? [d, i] : a; }, [1e9, 0])[1];
  function lay() {   // the loot of every place, side by side at the front edge, one kind after the other
    const P = {}, groups = []; for (const t in V.spot) { const p = V.spot[t]; if (p === 'side') { const c = A.C[0]; P[t] = kind === 'phone' ? [c[0] - 1.72, c[1] + .06, c[2] + 1.12] : [c[0] - .1, c[1] + .04, c[2] + 1.45]; } else (groups[key(...p)] = groups[key(...p)] || []).push(t); }
    const tags = []; groups.forEach((L, k) => { const c = k >> 1, up = k % 2, b = base(c); L.sort((x, y) => KINDS.indexOf(V.kind[x]) - KINDS.indexOf(V.kind[y]) || x - y); const step = Math.min(.38, (c ? 1.95 : .95) / Math.max(1, L.length - 1)); L.forEach((t, i) => { P[t] = [b[0] + (c ? 1.02 : .5) - (L.length - 1 - i) * step, b[1] + (up ? ROOF : FLOOR), b[2] + (up ? .6 : .56)]; }); KINDS.forEach(n => { const G = L.filter(t => V.kind[t] === n); if (G.length) tags.push({ k, x: G.reduce((a, t) => a + P[t][0], 0) / G.length, y: b[1] + (up ? 1.98 : .36), z: b[2] + .84, t: (G.length > 1 ? G.length + '× ' : '') + WORTH[n] }); }); }); return { P, tags };
  }
  function build(v, b) {
    V = v; box = b; W = host.clientWidth; H = host.clientHeight; dpr = Math.min(devicePixelRatio || 1, REAL ? 3 : 2.5); canvas.width = W * dpr; canvas.height = H * dpr; veil.width = W / 2; veil.height = H / 2; const k = W < H * 1.05 ? 'phone' : 'laptop', n = V.cars.length; if (k !== kind) F = null; const same = k === kind && A && A.C.length === n; kind = k; figs = V.b.map(b => ({ who: ART.LOOK[b.who] })); cat = { who: 'cat' };
    if (same) { const from = view.y, moved = view.s; frame(); if (F) sync(V); if (moved === view.s) slide(from); LOOP.poke(); } else { A = null; load(n); }
  }
  function sync(v) { V = v; if (!A) return; slot = {}; fx = []; figs.concat(cat).forEach((f, i) => { rest(f, home(f === cat ? 'cat' : i)); }); const L = lay().P; toks = {}; for (const t in V.kind) toks[t] = { at: L[t] || null, k: 1, h: 0, rz: 0 }; LOOP.poke(); }
  function rest(f, at) { const c = carOf(at); f.at = at; f.h = 0; f.sy = 1; f.rz = 0; f.pose = 'stand'; f.flip = at[0] - base(c)[0] > .3 ? -1 : 1; f.front = at[1] - A.C[c][1] > 1.5; }

  /* ---- one picture ---- */
  const find = (who, l, pose) => F[`${who}.${l}.${pose}`] || F[`${who}.${l === 'i' ? 'r' : 'i'}.${pose}`] || F[`${who}.${l}.stand`] || F[`${who}.i.stand`];
  function stamp(s, p, o = {}, shadow) { const R = shadow ? s.sr : s.r, O = shadow ? s.so : s.o; if (!R) return; const e = eye(p), k = e[2] / s.k * (o.k || 1), sy = o.sy || 1; ctx.save(); ctx.globalAlpha = o.a === undefined ? 1 : o.a; ctx.translate(e[0], e[1]); if (o.rz) ctx.rotate(o.rz); ctx.scale(k * Math.pow(sy, -.5) * (o.flip || 1), k * sy); ctx.drawImage(I.fig, R[0], R[1], R[2], R[3], -O[0], -O[1], R[2], R[3]); ctx.restore(); }
  function real(s, name, p, o, l) { const R = s.r, e = eye(p), k = e[2] / s.k * (o.k || 1), sy = o.sy || 1, c = worn(name, s, l, o.flip || 1); ctx.save(); ctx.globalAlpha = o.a === undefined ? 1 : o.a; ctx.translate(e[0], e[1]); if (o.rz) ctx.rotate(o.rz); ctx.scale(k * Math.pow(sy, -.5) * (o.flip || 1), k * sy); ctx.drawImage(c, -s.o[0], -s.o[1], R[2], R[3]); ctx.restore(); }
  const title = (who, l, pose) => [`${who}.${l}.${pose}`, `${who}.${l === 'i' ? 'r' : 'i'}.${pose}`, `${who}.${l}.stand`, `${who}.i.stand`].find(n => F[n]);
  const light = f => f.front ? 'r' : 'i', up = (p, h) => [p[0], p[1] + h, p[2]];
  function shade(f) { if (f.noShade) return; if (REAL) { const n = title(f.who, light(f), f.pose); return cast(n, F[n], f.at, { flip: f.flip, k: SIZE, l: light(f) }, f.h); } const g0 = eye(f.at); soft(ctx, g0[0], g0[1] - .02 * g0[2], .46 * g0[2], .15 * g0[2], '10,5,2', .8 * clamp(1 - f.h * 2)); const s = find(f.who, light(f), f.pose), g = s.sr ? s : find(f.who, light(f), 'stand'); stamp(g, f.at, { flip: f.flip, k: SIZE, a: clamp(1 - f.h * 1.5) }, 1); }
  const body = f => REAL ? real(F[title(f.who, light(f), f.pose)], title(f.who, light(f), f.pose), up(f.at, f.h), { ...f, k: SIZE }, light(f)) : stamp(find(f.who, light(f), f.pose), up(f.at, f.h), { ...f, k: SIZE });
  function thing(t, l) { const o = toks[t], s = F[`${V.kind[t]}.${l}`]; if (REAL) { if (!o.fly) cast(`${V.kind[t]}.${l}`, s, o.at, { k: LOOT, l, thing: 1 }, 0); return real(s, `${V.kind[t]}.${l}`, up(o.at, o.h), { k: o.k * LOOT, rz: o.rz }, l); } if (!o.fly) stamp(s, o.at, { k: LOOT }, 1); stamp(s, up(o.at, o.h), { k: o.k * LOOT, rz: o.rz }); }
  function soft(c, x, y, rx, ry, col, a) { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.55, `rgba(${col},${a * .55})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  function draw() {
    if (!A || dead || !I.set) return; draws++; ctx.setTransform(1, 0, 0, 1, 0, 0); const q = view, base = () => ctx.setTransform(dpr * q.s, 0, 0, dpr * q.s, dpr * q.x, dpr * q.y); base(); ctx.imageSmoothingQuality = 'high'; if (REAL) land(); else ctx.drawImage(I.set, 0, 0); if (!F || !I.front) return; if (REAL) plume();
    const lit = glow > 0 && lamp ? lamp.filter(l => l.car !== undefined).map(l => (l.up ? 'r' : 'i') + l.car) : []; ctx.globalAlpha = glow; const crop = (c, n) => { const o = A.lit[n]; if (o) c.drawImage(I.lit, o.r[0], o.r[1], o.r[2], o.r[3], o.b[0], o.b[1], o.r[2], o.r[3]); }; lit.forEach(n => crop(ctx, n)); ctx.globalCompositeOperation = 'lighter'; lit.forEach(n => { ctx.globalAlpha = glow * (n[0] === 'r' ? .55 : .2); crop(ctx, n); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const all = figs.concat(cat), ids = Object.keys(toks).filter(t => toks[t].at && V.spot[t] !== 'side'), high = t => toks[t].fly || (V.spot[t] || [])[1], far = (a, b) => (a === figs[nowB]) - (b === figs[nowB]) || a.at[2] - b.at[2], inside = all.filter(f => !f.front).sort(far), outside = all.filter(f => f.front).sort(far);
    const back = fx.filter(e => e.behind); inside.forEach(shade); back.forEach(e => e.f(e.u)); inside.forEach(body); ids.filter(t => !high(t)).forEach(t => thing(t, 'i')); ctx.drawImage(I.front, 0, 0, A.cam.w, A.cam.ht); if (document.body.dataset.mode !== 'title') { tags(); base(); }
    outside.forEach(shade); if (back.length && figs[back[0].behind - 1].front) back.forEach(e => e.f(e.u)); outside.forEach(body); ids.filter(high).sort((a, b) => far(toks[a], toks[b])).forEach(t => thing(t, 'r')); fx.filter(e => !e.behind).forEach(e => e.f(e.u));
    if (glow > 0 && lamp) night(lit, all); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (nowB >= 0 && figs[nowB] && V.b[nowB].seat) name(figs[nowB], nowB); if (hurt >= 0 && figs[hurt] && V.b[hurt].seat) name(figs[hurt], hurt); if (api.after) api.after();
  }
  function land() {   // far land behind the window of the set, the set, and while the train rolls the same set with the ground smeared
    const now = performance.now(), dt = Math.min(60, last ? now - last : 16), go = !LOOP.still && document.body.dataset.mode === 'run' && LOOP.busy && !LOOP.pause ? 1 : 0, w = A.cam.w, h = A.cam.ht, H1 = h * (kind === 'phone' ? .40 : .42); last = now;
    if (!LOOP.pause) { speed += (go - speed) * Math.min(1, dt / 420); if (!go && speed < .02) speed = 0; roll += speed * dt / 1000; } if (speed) LOOP.poke(); else last = 0;
    ctx.fillStyle = '#39435a'; ctx.fillRect(0, 0, w, h);
    [[I.far, .035], [I.near, .22]].forEach(([p, v]) => { const L = H1 * p.width / p.height, x = (roll * v * H1 + (kind === 'phone' ? 0 : .1) * L) % L; for (let i = -1; i * L + x < w; i++) if ((i + 1) * L + x > 0) ctx.drawImage(p, i * L + x, 0, L + 1, H1); });
    ctx.drawImage(I.set, 0, 0, w, h); if (speed && I.move) { ctx.globalAlpha = speed; ctx.drawImage(I.move, 0, 0, w, h); ctx.globalAlpha = 1; }
  }
  function plume() {   // smoke from the chimney: each cloud grows, thins and drifts back; it stands still when the train does
    const o = A.C[0], N = 13; for (let i = N - 1; i >= 0; i--) { const u = ((i + roll * 1.9) % N) / N, back = .55 + 1.1 * speed, p = [o[0] - 1.86 + back * 2.6 * u * u + .1 * Math.sin(i * 2.3 + u * 3) * u, o[1] + 2.34 + 1.75 * Math.pow(u, .75) * (1 - .3 * speed), o[2] - .15 - .5 * u], e = eye(p), r = e[2] * (.16 + .78 * u); ctx.save(); ctx.globalAlpha = Math.min(1, u * 9) * Math.pow(1 - u, .8); ctx.translate(e[0], e[1]); ctx.rotate(.5 * Math.sin(i * 7.1) + u * .5); ctx.drawImage(I.smoke, 200 * (i % 4), 0, 200, 200, -r, -r, 2 * r, 2 * r); ctx.restore(); }
  }
  function night(lit, all) {   // the room goes dark, the places that can be chosen stay in the lamp light
    const w = veil.width, h = veil.height; vx.setTransform(1, 0, 0, 1, 0, 0); vx.globalCompositeOperation = 'source-over'; vx.clearRect(0, 0, w, h); vx.fillStyle = `rgba(7,9,30,${.6 * glow})`; vx.fillRect(0, 0, w, h); vx.globalCompositeOperation = 'destination-out'; const q = view; vx.setTransform(q.s / 2, 0, 0, q.s / 2, q.x / 2, q.y / 2);
    const hole = f => { const s = find(f.who, light(f), f.pose), e = eye(up(f.at, f.h)), k = e[2]; soft(vx, e[0], e[1] - .58 * k, .95 * k, 1.15 * k, '0,0,0', 1); soft(vx, e[0], e[1] - .58 * k, .8 * k, .95 * k, '0,0,0', 1); return s; };
    lit.forEach(n => { const o = A.lit[n]; if (o) vx.drawImage(I.lit, o.r[0], o.r[1], o.r[2], o.r[3], o.b[0], o.b[1], o.r[2], o.r[3]); }); all.forEach(f => { if (lit.includes((f.at[1] - A.C[carOf(f.at)][1] > 1.5 ? 'r' : 'i') + carOf(f.at))) hole(f); }); const who = lamp.filter(l => l.fig !== undefined).map(l => figs[l.fig]); who.concat(nowB >= 0 && figs[nowB] ? figs[nowB] : []).forEach(hole);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.drawImage(veil, 0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; who.forEach(f => { const p = page(f.at), k = p[2]; soft(ctx, p[0], p[1] - .7 * k, .9 * k, 1.2 * k, '255,176,84', .34 * glow); soft(ctx, p[0], p[1], .75 * k, .22 * k, '255,196,110', .6 * glow); }); ctx.globalCompositeOperation = 'source-over';
  }
  function label(t, x, y, px, bg, fg, edge) { ctx.font = `${px}px Bree,Georgia,serif`; const w = ctx.measureText(t).width + px * .8, h = px * 1.32; ctx.fillStyle = 'rgba(8,6,16,.55)'; ctx.beginPath(); ctx.roundRect(x - w / 2 + 1, y - h / 2 + 2, w, h, 3); ctx.fill(); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 3); ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + px * .06); return w; }
  function tags() {   // paper price tags on the sill: only for the loot I can reach, while I plan
    if (document.body.dataset.mode !== 'plan') return; const near = V.b.filter(b => !b.seat).map(b => key(b.car, b.roof));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const px = Math.max(14, Math.min(26, page(A.C[1])[2] * .235)), rows = {}; ctx.font = `${px}px Bree,Georgia,serif`; lay().tags.filter(g => near.includes(g.k)).forEach(g => (rows[g.k] = rows[g.k] || []).push(g));
    Object.values(rows).forEach(R => { const c = R[0].k >> 1; let right = page([A.C[c][0] + (c ? -1.08 : .3), R[0].y, R[0].z])[0]; const y = page([0, R[0].y, R[0].z])[1], T = R.map(g => { const w = ctx.measureText(g.t).width + px * .8, x = Math.max(page([g.x, g.y, g.z])[0], right + w / 2 + 2); right = x + w / 2; return [g.t, x]; }), over = Math.max(0, right - page([A.C[c][0] + 1.56, R[0].y, R[0].z])[0]); T.forEach(t => label(t[0], t[1] - over, y, px, '#fff3d6', '#2a2030', '#a8324a')); });
  }
  const beside = f => [nowB, hurt].some(i => { const g = figs[i]; if (!g || g === f || !V.b[i].seat || !g.at) return false; const a = page(f.at), b = page(g.at); return Math.abs(a[0] - b[0]) < (W < 900 ? 64 : W * .06) && Math.abs(a[1] - b[1]) < a[2] * 1.5; });   // a named rival stands here: my sign makes room
  function name(f, i) { const who = V.b[i].who, s = find(f.who, light(f), 'stand'), p = page(up(f.at, f.h)), px = W < 900 ? 14 : Math.max(19, W * .0135), y = Math.max(box[0] - 4 + px, p[1] - s.o[1] / s.k * SIZE * p[2] - px * 1.25), t = SAY.NAME[who]; if (low(f)) return label(t, p[0] + side(p) * (.44 * p[2] + px * (.4 + .27 * t.length)), p[1] - .32 * p[2], px, ART.COL[who], ART.DARK[who] ? '#2a2030' : '#fff', '#fff3d6'); ctx.fillStyle = ART.COL[who]; ctx.beginPath(); ctx.moveTo(p[0] - px * .5, y + px * .5); ctx.lineTo(p[0] + px * .5, y + px * .5); ctx.lineTo(p[0], y + px * 1.2); ctx.fill(); label(t, p[0], y, px, ART.COL[who], ART.DARK[who] ? '#2a2030' : '#fff', '#fff3d6'); }

  /* ---- moves: wind up, hop, squash, settle. Nothing longer than 1.5 s ---- */
  const run = (ms, f) => LOOP.run(LOOP.still ? Math.min(ms, 160) : ms, u => { if (!LOOP.still || u >= 1) f(u); });
  function effect(ms, f, behind) { if (LOOP.still) return Promise.resolve(); const e = { u: 0, f, behind }; fx.push(e); return LOOP.run(ms, u => { e.u = u; }).then(() => { fx = fx.filter(x => x !== e); }); }
  const dust = (p, k = 1) => effect(420, u => [-1, 0, 1].forEach(d => { const e = eye([p[0] + d * (.12 + .34 * out(u)) * k, p[1] + .05 + .1 * u, p[2] + .1]), r = e[2] * (.09 + .16 * out(u)) * k; soft(ctx, e[0], e[1], r * 1.3, r, '226,205,176', .42 * (1 - u) * (1 - u)); }));
  const settle = f => LOOP.run(LOOP.still ? 1 : 300, u => { if (!f.busy) f.sy = 1 - .16 * Math.exp(-5 * u) * Math.cos(u * 11); if (u >= 1 && !f.busy) f.sy = 1; });
  const pose = async (f, p, ms, g) => { f.pose = p; await run(ms, u => { if (g) g(u); }); };
  const swell = f => u => { f.sy = 1 - .12 * Math.sin(Math.min(1, u * 3) * 3.14) * (u < .34 ? 1 : 0); };   // a small squash whenever the pose changes
  function hop(f, to, ms, n, h, bulge, p) {   // toys move in hops: down, up, long in the air, flat again
    const a = f.at.slice(), d = Math.sign(to[0] - a[0]), outside = f.front || to[1] - A.C[carOf(to)][1] > 1.5; let last = 0; f.busy = true; if (Math.abs(to[0] - a[0]) > .2) f.flip = d;
    return run(ms, u => { const v = Math.min(.9999, u) * n, i = Math.floor(v), k = v - i, air = clamp((k - .14) / .72), e = (i + ease(air)) / n, z = bulge * 4 * e * (1 - e); f.at = mix3(a, to, e); f.at[2] += z; f.h = h * 4 * air * (1 - air); f.sy = k < .14 ? 1 - .16 * Math.sin(k / .14 * 1.57) : air < 1 ? 1.07 - .05 * air : .86; f.pose = p || (i % 2 ? 'run2' : 'run1'); f.front = outside || z > .4; f.noShade = z > .4 || Math.abs(to[1] - a[1]) > .5; if (i !== last) { last = i; dust(f.at, .7); } if (u >= 1) { f.at = to; f.h = 0; } }).then(() => { f.busy = false; f.noShade = false; rest(f, to); dust(to); settle(f); });
  }
  async function dash(f, from, i) {   // car by car, so that nobody flies through the rock
    const to = V.b[i].car, up = V.b[i].roof, d = Math.sign(to - from); for (let c = from + d; d && c !== to + d; c += d) await leg(f, c === to ? home(i) : spot(c, up, 0), up);
  }
  const leg = (f, to, up) => Math.abs(to[1] - f.at[1]) > 1 ? hop(f, to, 500, 1, .75, 1.3) : up ? hop(f, to, 400, 1, .5, .1) : hop(f, to, 640, 3, .17, .95);
  async function climb(f, to, down) {
    const c = carOf(f.at), C = A.C[c]; if (!c) return hop(f, to, 620, 1, .9, .9, down ? 'eek' : 'cheer'); const lo = [C[0] + 1.33, C[1] + .5, C[2] + 1.06], hi = [lo[0], C[1] + 1.95, lo[2]], a = down ? hi : lo, b = down ? lo : hi;
    await hop(f, a, 260, 1, .2, .01); f.front = f.noShade = f.busy = true; await run(520, u => { f.pose = Math.floor(u * 5) % 2 ? 'climb2' : 'climb1'; f.at = mix3(a, b, u); f.flip = 1; f.sy = 1 + .04 * Math.sin(u * 31); }); f.busy = false; await hop(f, to, 300, 1, .35, .01, 'cheer');
  }
  const low = f => kind === 'phone' && f.front && !f.busy, side = p => p[0] > W * .72 ? -1 : 1;   // on a roof of the phone the name stands beside the raccoon: above it is the next row
  const head = f => { const s = find(f.who, 'i', 'stand'); return f.at[1] + s.o[1] / s.k * SIZE; };
  async function carry(t, a, b, ms, h, spin) { const o = toks[t]; o.fly = true; await run(ms, u => { o.at = mix3(a, b, u); o.h = h * 4 * u * (1 - u); o.rz = (spin || 0) * (1 - u); }); o.at = b; o.h = o.rz = 0; }
  async function spread() { const L = lay().P, from = {}; for (const t in L) from[t] = toks[t].at || L[t]; await run(180, u => { for (const t in L) if (!toks[t].fly) toks[t].at = mix3(from[t], L[t], ease(u)); }); }
  function burst(f) {   // a hit: light on the walls and a cloud behind the one it hits, sparks in front
    const p = [f.at[0], f.at[1] + .62, f.at[2]], puff = F['puff.' + light(f)];
    effect(520, u => { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i * 2.4, q = (.35 + .1 * (i % 4)) * out(u) * 1.9, e = eye([p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q * .8 - .5 * u * u, p[2] + .35]); soft(ctx, e[0], e[1], e[2] * .09 * (1 - u), e[2] * .09 * (1 - u), '255,214,140', 1); } ctx.globalCompositeOperation = 'source-over'; });
    return effect(560, u => { const e = eye(p); ctx.globalCompositeOperation = 'lighter'; soft(ctx, e[0], e[1], e[2] * 2, e[2] * 1.6, '255,170,80', .95 * (1 - u)); soft(ctx, e[0], e[1], e[2] * .9, e[2] * .8, '255,236,190', .9 * (1 - u) * (1 - u)); ctx.globalCompositeOperation = 'source-over'; for (const x of [-.42, .42, 0]) stamp(puff, [p[0] + x * out(u), p[1] + (x ? .1 : .38) * out(u), p[2]], { k: .7 + .9 * out(u), a: .95 * (1 - u * u) }); }, figs.indexOf(f) + 1);
  }
  async function stars(f, d) { f.busy = false; burst(f); const a = f.at.slice(); await pose(f, 'ow', 240, u => { f.h = .42 * 4 * u * (1 - u); f.rz = .3 * d * Math.sin(u * 3.14); f.at = [a[0] + .16 * d * Math.sin(u * 3.14), a[1], a[2]]; }); f.at = a; f.h = f.rz = 0; dust(f.at, 1.1); await pose(f, 'stars', 430, u => { f.sy = 1 - .2 * Math.exp(-7 * u) * Math.cos(u * 18); f.flip = Math.floor(u * 4) % 2 ? -1 : 1; }); rest(f, f.at); settle(f); }
  async function shot(f, x) {   // aim, flash, cork through the air, stars
    const d = Math.sign(x.at[0] - f.at[0]) || 1, tr = f.who === 'toots', hit = [x.at[0], x.at[1] + .55, x.at[2] + .3], tilt = -d * Math.max(-.3, Math.min(.3, Math.atan2(hit[1] - f.at[1] - .55, Math.abs(hit[0] - f.at[0]) + .4))), far = Math.hypot(hit[0] - f.at[0], hit[1] - f.at[1]), arm = [d * (tr ? .9 : .63), tr ? .75 : .54], c = Math.cos(tilt), q = Math.sin(tilt); f.flip = d;
    await pose(f, 'aim', 320, u => { f.sy = 1 + .05 * u; f.rz = tilt * ease(Math.min(1, u * 2)); }); const m = [f.at[0] + arm[0] * c + arm[1] * q, f.at[1] + arm[1] * c - arm[0] * q, f.at[2] + .2];
    effect(130, u => { const e = eye(m); ctx.globalCompositeOperation = 'lighter'; soft(ctx, e[0], e[1], e[2] * 1.5, e[2] * 1.3, '255,180,90', .7 * (1 - u)); soft(ctx, e[0], e[1], e[2] * .4, e[2] * .35, '255,240,200', 1 - u); ctx.globalCompositeOperation = 'source-over'; }); effect(460, u => stamp(F['puff.' + light(f)], up(m, .25 * u), { k: .25 + .35 * out(u), a: .9 * (1 - u) })); run(130, u => { f.rz = tilt - .16 * d * (1 - u); });
    const way = u => up(mix3(m, hit, u), Math.min(.6, .08 * far) * 4 * u * (1 - u)); await effect(Math.min(460, 190 + 34 * far), u => { for (let i = 9; i > 0; i--) { const e = eye(way(Math.max(0, u - i * .055))); soft(ctx, e[0], e[1], e[2] * (.17 - .012 * i), e[2] * (.17 - .012 * i), '255,240,205', .75 - i * .07); } stamp(F['cork.r'], way(u), { rz: u * 9 * d, flip: d, k: 1.8 }); }); effect(620, u => { for (let i = 0; i <= 16; i++) { const e = eye(way(i / 16)); soft(ctx, e[0], e[1], e[2] * .08, e[2] * .08, '255,240,205', .8 * (1 - u)); } }); hurt = figs.indexOf(x); await stars(x, d); hurt = -1; rest(f, f.at);
  }
  async function play(e, v) {   // v already stands as it is AFTER the event; everybody finds the way there
    V = v; if (!A || !F) return LOOP.wait(300); if (['climb', 'dash', 'flee', 'slide'].includes(e.e)) look(); const f = typeof e.b === 'number' ? figs[e.b] : null, x = typeof e.at === 'number' ? figs[e.at] : null, t = e.tok;
    if (e.e === 'dash' || e.e === 'slide') return dash(f, e.from === undefined ? carOf(f.at) : e.from, e.b);
    if (e.e === 'climb') return climb(f, home(e.b), !e.roof);
    if (e.e === 'flee') { await pose(f, 'eek', 200, u => { f.h = .1 * Math.sin(u * 3.14); }); return hop(f, home(e.b), 560, 1, .8, 1.1, 'eek'); }
    if (e.e === 'inspector') { const w = f && pose(f, 'cheer', 420, u => { f.h = .1 * Math.abs(Math.sin(u * 6.3)); }).then(() => rest(f, f.at)); await LOOP.wait(f ? 260 : 60); await leg(cat, home('cat'), false); return w; }
    if (e.e === 'grab') { const o = toks[t], a = o.at.slice(), top = [f.at[0], head(f) + .1, f.at[2] + .1]; f.flip = Math.sign(a[0] - f.at[0]) || 1; await pose(f, 'duck', 240, swell(f)); f.sy = 1; f.pose = 'cheer'; pose(f, 'cheer', 620, u => { f.h = .12 * Math.abs(Math.sin(u * 6.28)); }); await carry(t, a, top, 300, .2); await LOOP.wait(200); await run(160, u => { o.k = 1 - .9 * u; }); toks[t] = { at: null, k: 1, h: 0, rz: 0 }; rest(f, f.at); settle(f); return spread(); }
    if (e.e === 'pop') return shot(f, x);
    if (e.e === 'shove') { const d = Math.sign(x.at[0] - f.at[0]) || 1; f.flip = d; await pose(f, 'wind', 340, u => { f.rz = -.08 * d * u; f.sy = 1 - .06 * u; }); f.pose = 'swing'; f.rz = .06 * d; f.sy = 1.05; const m = [x.at[0], x.at[1] + .6, x.at[2] + .3]; effect(700, u => stamp(F['down.' + light(x)], up(m, .2 * out(u) - .55 * u * u), { k: .4 + .7 * out(u), a: 1 - u * u * u })); burst(x); await pose(x, 'ow', 300, u => { x.h = 1.1 * u * (1 - u); x.rz = .32 * d * Math.sin(u * 3.14); }); rest(f, f.at); rest(x, x.at); return settle(f); }
    if (e.e === 'drop') { const o = toks[t], to = lay().P[t]; o.k = 1; const a = [f.at[0], f.at[1] + .7, f.at[2] + .3]; o.at = a; await carry(t, a, to, 400, .5, 6.28); o.fly = false; dust(to, .7); return spread(); }
    if (e.e === 'tin') { const to = lay().P[t]; await carry(t, toks[t].at.slice(), to, 800, 1.2); toks[t].fly = false; dust(to); return spread(); }
    if (e.e === 'nothing' && f) { if ((e.k === 'shove' || e.k === 'pop') && !/cork/.test(e.why || '')) for (let i = 0; i < 4; i++) { f.flip = i % 2 ? 1 : -1; await pose(f, e.k === 'pop' ? 'aim' : i % 2 ? 'swing' : 'wind', 150, swell(f)); } await pose(f, 'sad', 560, u => { f.rz = .05 * Math.sin(u * 12); }); return rest(f, f.at); }
    if (e.e === 'tip') { await pose(f, 'cheer', 640, u => { f.h = .13 * Math.abs(Math.sin(u * 9.4)); }); return rest(f, f.at); }
    if ((e.e === 'ticket' || e.e === 'fine') && f) { await pose(f, 'sad', 520, u => { f.rz = .05 * Math.sin(u * 14); }); return rest(f, f.at); }
  }
  const api = {
    build, sync, draw, play, ready, now(i) { nowB = i; LOOP.poke(); },
    light(l) { if (l) { lamp = l; glow = LOOP.still ? 1 : 0; run(260, u => { glow = u; }); } else { lamp = null; glow = 0; } LOOP.poke(); },
    place(c, up) { if (!A) return { x: 0, y: 0, w: 0, h: 0 }; const o = A.C[c], a = c ? -1.55 : -.1, b = 1.55, y = o[1] + (up ? 2.08 : .5), p = page([o[0] + a, y + (up ? 1.2 : 1.55), o[2] + .6]), q = page([o[0] + b, y, o[2] + .6]); const top = Math.max(p[1], box[0] + (up ? 6 : 20)); return { x: p[0], y: top, w: q[0] - p[0], h: Math.max(44, q[1] - top) }; },
    fig(i) { const f = i === 'cat' ? cat : figs[i]; if (!A || !F || !f.at) return { x: W / 2, y: H / 2, h: 0 }; const s = find(f.who, light(f), 'stand'), p = page(f.at), h = s.o[1] / s.k * SIZE * p[2]; return { x: p[0], y: p[1] - h, h, low: low(f), side: side(p), crowd: beside(f) }; },
    async cheer(L) { await Promise.all(L.map(i => pose(figs[i], 'cheer', 1400, u => { figs[i].h = .3 * Math.abs(Math.sin(u * 12.57)); figs[i].flip = Math.floor(u * 4) % 2 ? -1 : 1; }))); L.forEach(i => { rest(figs[i], figs[i].at); }); },
    loot(t) { const p = toks[t] && toks[t].at && A ? page(up(toks[t].at, .2)) : [-999, -999]; return [p[0], p[1]]; },
    stats: () => ({ kind, places: A && A.C.length, draws }), close() { dead = true; canvas.remove(); } };
  return api;
};
