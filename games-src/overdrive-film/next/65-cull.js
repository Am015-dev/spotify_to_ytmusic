/* CULL: sends only what can be seen, and keeps the shadow of still things. Changes no picture, only the work behind it.
     ?cull=0         off, as before          ?cull=1   on, also on phones
     FILM.cull.on    may be switched while the game runs     FILM.cull.keep   the same for the kept shadow alone (?keep=1; off since 29 Dec: its box is a fifth larger, so things further off got a shadow the game does not draw)     FILM.cull.st   numbers of the last test
   1 Still sets (houses, trees, wall parts) are tested piece by piece every .25 s, and at once when the camera has used up the margin of the last test: nothing can be missing.
     The game's own lists are never changed: a short copy takes their place while a picture is drawn.
   2 The shadow of still things is drawn once and kept; each picture copies it and adds only what moves. New when the sun, the place or a still thing changes.
   3 Races (28 Dec, owner's laptop, 15 pictures a second): the river's mirror drew the whole race a second time even when no river was in sight; all 192 places of the traffic were sent, 48 of them used; hidden parts of the cars were moved twice a picture. */
/* 29 Dec: repaired (proof/cull/REPORT.md). On for computers with a mouse; on phones OFF until the owner has seen the page (his note of 28 Dec 23:33). ?cull=1 on, ?cull=0 off, everywhere */
if ((q => q === '1' || q !== '0' && matchMedia('(pointer:fine)').matches)(new URLSearchParams(location.search).get('cull'))) {
  const Q = FILM.cull = { on: true, keep: new URLSearchParams(location.search).get('keep') === '1', step: 250, runs: 1, st: { sets: 0, inst: 0, seen: 0, tests: 0, ms: 0, max: 0, still: 0, live: 0, redraw: 0, prep: 0 } }, gl = renderer.getContext(), V = new THREE.Vector3(), M4 = new THREE.Matrix4(), SPH = new THREE.Sphere();
  const main = c => c === camera && !(typeof SP_S !== 'undefined' && SP_S.on);
  const solid = m => m && !Array.isArray(m) && !m.transparent && !m.isShaderMaterial && m.visible;
  const same = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };

  /* ---- merged houses and ground: triangles sorted into fields of 64 m, once, before the game hands them to the card and forgets them ---- */
  const CELLS = new WeakMap(), FIELD = 64;
  /* merged houses and ground: triangles sorted into fields of 64 m, once, before the game hands them to the card and forgets them.
     A geometry without index whose vertex count is a multiple of 36 moves whole blocks of 36 vertices (12 triangles): 60-ladder.js reads these shapes in blocks of 36 numbers, one box each, after the sorting */
  function sortCells(o) {
    const g = o.geometry, P = g.attributes.position, I = g.index, blk = !I && P.count % 36 === 0 ? 36 : 3, n = (I ? I.count : P.count) / blk | 0, p = P.array, ix = I && I.array, key = new Float64Array(n), ord = new Uint32Array(n);
    for (let t = 0; t < n; t++) { let x = 0, z = 0; for (let k = 0; k < blk; k++) { const i = (ix ? ix[t * blk + k] : t * blk + k) * 3; x += p[i]; z += p[i + 2]; } key[t] = (Math.floor(x / blk / FIELD) + 4096) * 8192 + Math.floor(z / blk / FIELD) + 4096; ord[t] = t; }
    ord.sort((a, b) => key[a] - key[b] || a - b);
    const move = (A, w) => { const s = A.slice(); for (let t = 0; t < n; t++) { const f = ord[t] * w; for (let k = 0; k < w; k++) A[t * w + k] = s[f + k]; } };
    if (ix) move(ix, 3); else for (const k in g.attributes) move(g.attributes[k].array, g.attributes[k].itemSize * blk);
    /* runs are counted in indices (with index) or in vertices (without); the bounding sphere is made from the real vertices */
    const u = ix ? 3 : blk, R = [], b = new THREE.Box3(), s = new THREE.Sphere();
    for (let a = 0, t = 1; t <= n; t++) if (t === n || key[ord[t]] !== key[ord[a]]) { b.makeEmpty(); for (let i = a * u; i < t * u; i++) b.expandByPoint(V.fromArray(p, (ix ? ix[i] : i) * 3)); b.getBoundingSphere(s); R.push(a * u, (t - a) * u, s.center.x, s.center.y, s.center.z, s.radius); a = t; }
    CELLS.set(g, { R, n: R.length / 6 });
  }
  SM_upload = (f => async function () {
    const t0 = performance.now(), geos = new Map(), atts = new Map(), add = (m, k) => m.set(k, (m.get(k) || 0) + 1);
    HUB.grp.traverse(o => { if (o.isMesh && o.geometry) { add(geos, o.geometry); if (geos.get(o.geometry) === 1) for (const k in o.geometry.attributes) add(atts, o.geometry.attributes[k]); } });
    const L = []; HUB.grp.traverse(o => { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.pw || !g || geos.get(g) !== 1 || !solid(o.material) || g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return;
      const P = g.attributes.position; if (!P || Object.values(g.attributes).some(a => !a.array || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || atts.get(a) !== 1) || (g.index ? !g.index.array : P.count % 3) || (g.index || P).count < 1800) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > FIELD * 1.5) L.push(o); });
    let t = t0; for (const o of L) { sortCells(o); if (performance.now() - t > 12) { await nextFrame(); t = performance.now(); } } Q.st.prep = Math.round(performance.now() - t0);
    return f.apply(this, arguments); })(SM_upload);

  /* ---- the list of sets ---- */
  const DATA = new WeakMap(); let SETS = [];
  /* a mesh with cells is drawn run by run through the game's own draw. The game's memory saver replaces onAfterRender after one drawing, which lost the old per-object code: the mesh stayed at its first field */
  const PART = { start: 0, count: 0, materialIndex: 0 }, draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (cam, sc, g, m, o, group) { const S = group ? null : DATA.get(o); if (!S || !S.C || !S.swapped || !S.k || S.C !== CELLS.get(g)) return draw.apply(this, arguments);
    for (let i = 0; i < S.k; i++) { PART.start = S.st[i]; PART.count = S.ct[i]; draw.call(this, cam, sc, g, m, o, PART); } };
  function find() {
    const L = []; scene.traverseVisible(o => { if (!o.isMesh || !solid(o.material)) return; const g = o.geometry, C = CELLS.get(g);
      if (C && !o.isInstancedMesh) { let S = DATA.get(o); if (!S || S.C !== C) { if (S && S.swapped) { o.layers.mask = S.lay; S.swapped = false; } S = { o, C, st: new Int32Array(C.n), ct: new Int32Array(C.n), k: 0, at: null }; DATA.set(o, S); } L.push(S); return; }
      if (!o.isInstancedMesh || o.instanceMatrix.usage !== THREE.StaticDrawUsage || o.count < 3 || o.userData.sky || HUB.cim && HUB.cim.includes(o)) return;
      const P = g.attributes.position; if (!P || (g.index || P).count / 3 * o.count < 600) return; let S = DATA.get(o); if (S && S.off) return;
      if (!S) { const ex = Object.keys(g.attributes).filter(k => g.attributes[k].isInstancedBufferAttribute && !k.startsWith('aSee') /* one value for the whole shape: 92-see-car.js */); if (ex.length && !g.attributes.aDim) return; DATA.set(o, S = { o, ex, src: null, my: null, k: 0, cap: 0, sum: -1, at: null, late: 0, t: 0 }); }
      L.push(S); });
    SETS = L; Q.st.sets = L.length;
  }
  const fresh = S => { const o = S.o; if (S.C) return CELLS.get(o.geometry) === S.C && S.at && same(S.at, o.matrixWorld.elements); return S.src === o.instanceMatrix && S.ver === o.instanceMatrix.version && S.n === o.count && S.g === o.geometry && S.cs === o.instanceColor && (!S.cs || S.cv === S.cs.version) && same(S.at, o.matrixWorld.elements); };
  function read(S) { /* where every piece stands, in the world */
    const o = S.o, W = o.matrixWorld, g = o.geometry; S.at = Float32Array.from(W.elements); S.sum = -1;
    if (S.C) { const R = S.C.R, b = S.b = new Float32Array(S.C.n * 4); for (let i = 0; i < S.C.n; i++) { SPH.center.set(R[i * 6 + 2], R[i * 6 + 3], R[i * 6 + 4]); SPH.radius = R[i * 6 + 5]; SPH.applyMatrix4(W); b.set([SPH.center.x, SPH.center.y, SPH.center.z, SPH.radius + .5], i * 4); } S.at = Float64Array.from(W.elements); return; }
    S.at = Float64Array.from(W.elements); S.src = o.instanceMatrix; S.ver = S.src.version; S.n = o.count; S.g = g; S.cs = o.instanceColor; S.cv = S.cs && S.cs.version; if (!g.boundingSphere) g.computeBoundingSphere();
    const D = g.attributes.aDim, b = S.b = S.b && S.b.length >= S.n * 4 ? S.b : new Float32Array(S.n * 4); if (!S.ix || S.ix.length < S.n) S.ix = new Uint32Array(S.n);
    for (let i = 0; i < S.n; i++) { M4.fromArray(S.src.array, i * 16).premultiply(W); if (D) { SPH.center.set(0, 0, 0); SPH.radius = Math.hypot(D.array[i * 3], D.array[i * 3 + 1], D.array[i * 3 + 2]); } else SPH.copy(g.boundingSphere); SPH.applyMatrix4(M4); b[i * 4] = SPH.center.x; b[i * 4 + 1] = SPH.center.y; b[i * 4 + 2] = SPH.center.z; b[i * 4 + 3] = SPH.radius + 1; }
  }

  /* ---- the test: a piece stays when it could come into view by turning T.a or moving T.d from here ---- */
  const T = { t: -1e9, p: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), px: 0, py: 0, a: 0, d: 0, k: 0, N: new Float64Array(12), fr: new THREE.Frustum(), cp: new THREE.Vector3(), cq: new THREE.Quaternion(), sc: new THREE.Vector3() };
  function test(S) {
    const b = S.b, N = T.N, x0 = T.p.x, y0 = T.p.y, z0 = T.p.z, sn = Math.sin(T.a), far = camera.far * 1.5, C = S.C, n = C ? C.n : S.n; let k = 0, sum = 7;
    for (let i = 0; i < n; i++) { const j = i * 4, x = b[j] - x0, y = b[j + 1] - y0, z = b[j + 2] - z0, r = b[j + 3], l = Math.sqrt(x * x + y * y + z * z), m = r + T.d + (l + r) * sn;
      if (l - r > far || r < l * T.k || N[0] * x + N[1] * y + N[2] * z < -m || N[3] * x + N[4] * y + N[5] * z < -m || N[6] * x + N[7] * y + N[8] * z < -m || N[9] * x + N[10] * y + N[11] * z < -m) continue;
      if (C) { const a = C.R[i * 6], c = C.R[i * 6 + 1]; if (k && S.st[k - 1] + S.ct[k - 1] === a) S.ct[k - 1] += c; else { S.st[k] = a; S.ct[k] = c; k++; } } else { S.ix[k++] = i; sum = Math.imul(sum, 31) + i | 0; } }
    /* at most Q.runs runs a mesh, each is one draw call: the two neighbours with the smallest gap between them are joined (the gap is drawn too: more is fine, less never) */
    if (C) while (k > Q.runs) { let best = 0, gap = Infinity; for (let j = 0; j + 1 < k; j++) { const g2 = S.st[j + 1] - (S.st[j] + S.ct[j]); if (g2 < gap) { gap = g2; best = j; } } S.ct[best] = S.st[best + 1] + S.ct[best + 1] - S.st[best]; for (let j = best + 1; j + 1 < k; j++) { S.st[j] = S.st[j + 1]; S.ct[j] = S.ct[j + 1]; } k--; }
    S.k = k; if (C) return; Q.st.inst += n; Q.st.seen += k; if (sum === S.sum && k === S.kk) return; S.sum = sum; S.kk = k; S.all = k === n; if (!k || S.all) return;
    if (k > S.cap) { S.cap = Math.min(n, Math.ceil(k * 1.4) + 8); const mk = w => { const a = new THREE.InstancedBufferAttribute(new Float32Array(S.cap * w), w); a.setUsage(THREE.DynamicDrawUsage); return a; }; S.my = [mk(16)]; if (S.cs) S.my[1] = mk(S.cs.itemSize); S.mx = S.ex.map(e => mk(S.g.attributes[e].itemSize)); }
    const put = (A, B) => { const w = B.itemSize, s = A.array, d = B.array; for (let i = 0; i < k; i++) { const f = S.ix[i] * w, t = i * w; for (let c = 0; c < w; c++) d[t + c] = s[f + c]; } B.clearUpdateRanges(); B.addUpdateRange(0, k * w); B.needsUpdate = true; };
    put(S.src, S.my[0]); if (S.cs) { if (!S.my[1] || S.my[1].itemSize !== S.cs.itemSize) { S.cap = 0; S.sum = -1; S.all = true; return; } put(S.cs, S.my[1]); } S.ex.forEach((e, i) => put(S.g.attributes[e], S.mx[i]));
  }
  function look(now) {
    const small = FILM.save && FILM.save.n >= 5 ? .008 : 0; if (small !== T.k) { T.k = small; T.t = -1e9; }   // last step of FILM.save: under about 8 points high
    const c = camera, e = c.projectionMatrix.elements; c.matrixWorld.decompose(T.cp, T.cq, T.sc); const mv = T.cp.distanceTo(T.p), an = 2 * Math.acos(Math.min(1, Math.abs(T.cq.dot(T.q)))), dt = now - T.t, zoom = e[0] < T.px * .985 || e[5] < T.py * .985;
    const used = mv > T.d || an + .012 > T.a || zoom, due = dt > Q.step; let bad = used || due && (mv > .05 || an > .001) || due;
    if (due) find();
    if (bad) { const s = Math.max(16, dt) / 1000, jump = mv > 60; T.d = jump ? 6 : clamp(mv / s * .3, 4, 40); T.a = jump ? .14 : clamp(an / s * .3, .14, .6); T.p.copy(T.cp); T.q.copy(T.cq); T.px = e[0]; T.py = e[5]; T.t = now; M4.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); T.fr.setFromProjectionMatrix(M4); for (let i = 0; i < 4; i++) T.fr.planes[i].normal.toArray(T.N, i * 3); Q.st.inst = Q.st.seen = 0; Q.st.tests++; }
    for (const S of SETS) { const ok = fresh(S); if (!ok) { if (S.at && !S.C) { if (now - S.t < 2000 && ++S.late > 6) { S.off = true; S.all = true; continue; } if (now - S.t >= 2000) { S.t = now; S.late = 0; } } read(S); } if (bad || !ok) test(S); }   // a set the game writes again and again is left alone
    SETS = SETS.some(S => S.off) ? SETS.filter(S => !S.off) : SETS;
  }
  const put = () => { for (const S of SETS) { if (S.swapped) continue; const o = S.o; S.swapped = true; S.lay = o.layers.mask; if (!S.k) { o.layers.mask = 0; continue; } if (S.C || S.all) continue; if (o.frustumCulled && !o.boundingSphere) o.computeBoundingSphere();   /* else three measures the short copy and keeps that */
    S.cnt = o.count; o.count = S.k; o.instanceMatrix = S.my[0]; if (S.cs) o.instanceColor = S.my[1]; S.ex.forEach((e, i) => { S.old = S.old || []; S.old[i] = S.g.attributes[e]; S.g.attributes[e] = S.mx[i]; }); S.sw = true; } if (!Q.watch) raceOut(); };
  const back = () => { for (const S of SETS) { if (!S.swapped) continue; const o = S.o; S.swapped = false; o.layers.mask = S.lay; if (!S.sw) continue; S.sw = false; o.count = S.cnt; o.instanceMatrix = S.src; if (S.cs) o.instanceColor = S.cs; S.ex.forEach((e, i) => { S.g.attributes[e] = S.old[i]; }); } raceBack(); };

  /* ---- races ---- */
  const inRace = () => state === 'race' || state === 'countdown' || state === 'finished', DYN = new WeakMap(), RC_ = { on: false, L: [], S: [], far: [], farT: 0 };
  /* single pieces of the track that look smaller than k (half their size over their distance), looked for four times a second */
  function tiny(at, p, k) { const now = performance.now(); if (now - at.farT < 250) return at.far; at.farT = now; at.far = []; if (WORLD) WORLD.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || o.isReflector || !solid(o.material)) return; const g = o.geometry; if (!g.boundingSphere) { if (!g.attributes.position || !g.attributes.position.array) return; g.computeBoundingSphere(); } SPH.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (SPH.radius < SPH.center.distanceTo(p) * k) at.far.push(o); }); return at.far; }
  Q.river = 0;   // 1 = always counts as seen (test)
  /* traffic: four sets of 48 places each, every car uses one place in one of them. Only cars in view go to the card, in a short copy; ground shadows, glow and the game's own lists stay as they are */
  function raceOut() {
    if (RC_.on || !inRace()) return; RC_.on = true; const N = T.N, p = T.cp;
    for (const o of TRM) for (const key in o) { const im = o[key]; if (!im || !im.isInstancedMesh || !im.visible) continue; const g = im.geometry, fI = g.attributes.fI, all = im.instanceMatrix.count; if (Object.keys(g.attributes).some(k => g.attributes[k].isInstancedBufferAttribute && k !== 'fI')) continue;
      let D = DYN.get(im); if (!D || D.n !== all) { const mk = w => { const a = new THREE.InstancedBufferAttribute(new Float32Array(all * w), w); a.setUsage(THREE.DynamicDrawUsage); return a; }; DYN.set(im, D = { im, n: all, M: mk(16), C: im.instanceColor && mk(im.instanceColor.itemSize), F: fI && mk(4) }); }
      if (!!D.C !== !!im.instanceColor) { D.C = im.instanceColor && new THREE.InstancedBufferAttribute(new Float32Array(all * im.instanceColor.itemSize), im.instanceColor.itemSize); } if (!D.F && fI) D.F = new THREE.InstancedBufferAttribute(new Float32Array(all * 4), 4);
      if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center, r = g.boundingSphere.radius + c.length() + 1, A = im.instanceMatrix.array, B = D.M.array; let k = 0;
      for (let i = 0; i < im.count; i++) { const j = i * 16; if (A[j] * A[j] + A[j + 1] * A[j + 1] + A[j + 2] * A[j + 2] < 1e-6) continue; const x = A[j + 12] - p.x, y = A[j + 13] - p.y, z = A[j + 14] - p.z, l = Math.sqrt(x * x + y * y + z * z);
        if (l - r > camera.far || r < l * T.k) continue; let out = false; for (let q = 0; q < 12; q += 3) if (RC_.N[q] * x + RC_.N[q + 1] * y + RC_.N[q + 2] * z < -r) { out = true; break; } if (out) continue;
        for (let q = 0; q < 16; q++) B[k * 16 + q] = A[j + q]; if (D.C) { const w = D.C.itemSize; for (let q = 0; q < w; q++) D.C.array[k * w + q] = im.instanceColor.array[i * w + q]; } if (D.F) for (let q = 0; q < 4; q++) D.F.array[k * 4 + q] = fI.array[i * 4 + q]; k++; }
      D.lay = im.layers.mask; D.cnt = im.count; D.m0 = im.instanceMatrix; D.c0 = im.instanceColor; D.f0 = fI; RC_.L.push(D); if (!k) { im.layers.mask = 0; continue; }
      const up = a => { if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true; } }; up(D.M); up(D.C); up(D.F); im.count = k; im.instanceMatrix = D.M; if (D.C) im.instanceColor = D.C; if (D.F) g.attributes.fI = D.F; }
    const hide = o => { RC_.S.push([o, o.layers.mask]); o.layers.mask = 0; };
    if (typeof ART8 !== 'undefined') { for (const t of ART8.ims) if (!t.count) hide(t);   // empty sets were set up like full ones
      for (const s of ART8.cars) if (s.a8m && s.a8m.visible && s.mesh.position.distanceTo(p) > ART8.far + 12) { s.a8m.visible = false; RC_.S.push([s.a8m]); } }   // its own program throws the shadow away beyond this distance, after the work
    if (T.k) for (const o of tiny(RC_, p, T.k)) hide(o);
  }
  function raceBack() { if (!RC_.on) return; RC_.on = false; for (const D of RC_.L) { const im = D.im; im.layers.mask = D.lay; im.count = D.cnt; im.instanceMatrix = D.m0; im.instanceColor = D.c0; if (D.f0) im.geometry.attributes.fI = D.f0; } RC_.L.length = 0; for (const [o, m] of RC_.S) if (m === undefined) o.visible = true; else o.layers.mask = m; RC_.S.length = 0; }
  /* the river: the card itself says whether a single point of it was seen (asked without waiting, the answer comes some pictures later). Drawn after the houses, so that hidden water does not count */
  function river() { const w = waterRefl; if (!w || w.userData.cullQ) return; const st = w.userData.cullQ = { q: [], seen: performance.now(), n: 0, size: 0, far: [], farT: 0 }; w.renderOrder = 1; const before = w.onBeforeRender, after = w.onAfterRender, rt = w.getRenderTarget(), W = rt.width, H = rt.height, T0 = 0x8C2F;
    w.onBeforeRender = function (R, sc, cam) { if (cam !== camera || !Q.on) return before.apply(this, arguments); const now = performance.now();
      while (st.q.length && gl.getQueryParameter(st.q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = st.q.shift(); if (gl.getQueryParameter(q, gl.QUERY_RESULT)) st.seen = now; gl.deleteQuery(q); }
      const save = FILM.save && FILM.save.n >= 1, k = save ? 2 : 1; if (st.size !== k) { st.size = k; rt.setSize(W / k, H / k); st.n = 0; }
      if ((Q.river || now - st.seen < 400) && !(save && st.n++ % 2)) { const S = [], hide = o => { if (o && o.visible) { o.visible = false; S.push(o); } };   // too small or too flat to be seen in moving water
        if (inRace()) { back(); if (typeof ART8 !== 'undefined') for (const s of ART8.cars) if (s.a8m) hide(s.a8m); for (const o of TRM) for (const key in o) hide(o[key]); hide(trShadow); hide(trGlow); for (const o of tiny(st, T.cp, .02)) hide(o); }
        Q.st.mirror = (Q.st.mirror | 0) + 1; const u = scene.updateMatrixWorld; scene.updateMatrixWorld = () => { }; try { before.apply(this, arguments); } finally { scene.updateMatrixWorld = u; for (const o of S) o.visible = true; if (shown) put(); } }
      if (st.q.length < 4) { st.ask = gl.createQuery(); gl.beginQuery(T0, st.ask); } };
    w.onAfterRender = function () { if (st.ask) { gl.endQuery(T0); st.q.push(st.ask); st.ask = null; } return after.apply(this, arguments); }; }
  /* where things stand: hidden branches wait until they are shown again (then all of it is worked out), and what has not moved is not worked out anew */
  { const walk = (o, force) => { if (!o.visible) { o.matrixWorldNeedsUpdate = true; return; }
      if (o.matrixAutoUpdate) { const p = o.position, q = o.quaternion, s = o.scale, c = o.__cm; if (!c || c[0] !== p.x || c[1] !== p.y || c[2] !== p.z || c[3] !== q._x || c[4] !== q._y || c[5] !== q._z || c[6] !== q._w || c[7] !== s.x || c[8] !== s.y || c[9] !== s.z || c[10] !== o.matrix.elements[12] || c[11] !== o.matrix.elements[0]) {
        o.updateMatrix(); const e = o.matrix.elements; o.__cm = [p.x, p.y, p.z, q._x, q._y, q._z, q._w, s.x, s.y, s.z, e[12], e[0]]; } }
      if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; }
      const own = !o.__carWalk && o.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld, ch = o.children; if (own) { o.updateMatrixWorld(force); return; } for (let i = 0; i < ch.length; i++) walk(ch[i], force); };
    const f = scene.updateMatrixWorld; scene.updateMatrixWorld = function (force) { if (!Q.on || force || !inRace()) return f.apply(this, arguments); for (const c of this.children) walk(c, false); };
    /* while a car is put on the road its 46 hidden parts (other bodies, far copies) are left out: the game goes through all parts six times a picture, for eight cars */
    let posing = false; const P = THREE.Object3D.prototype, seen = (o, cb) => { cb(o); for (const c of o.children) if (c.visible) seen(c, cb); };
    posShip = (g => function (s) { const m = s && s.mesh, b = m && m.userData.m; if (!Q.on || !b || !inRace()) return g.apply(this, arguments);
      if (!m.__carWalk) { m.__carWalk = 1; m.updateMatrixWorld = function (force) { if (!posing) return P.updateMatrixWorld.call(this, force); walk(this, force); }; }
      if (!b.__carWalk) { b.__carWalk = 1; b.traverse = function (cb) { if (!posing) return P.traverse.call(this, cb); seen(this, cb); }; }
      posing = true; try { return g.apply(this, arguments); } finally { posing = false; } })(posShip); }

  /* ---- the kept shadow ---- */
  const K = { on: false, dirty: true, map: null, size: 0, at: new THREE.Vector3(1e9, 0, 0), dir: new THREE.Vector3(), L: [], seen: new WeakMap(), t: 0, half: 0, slack: 0, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), copy: false }, sh = moonL.shadow, SM = renderer.shadowMap, D3 = new THREE.Vector3(), X3 = new THREE.Vector3(), Y3 = new THREE.Vector3();
  const mark = o => (o.isInstancedMesh ? o.instanceMatrix.version * 4096 + o.count : 0) + (o.geometry.attributes.position ? o.geometry.attributes.position.version : 0) * 1e9 + o.geometry.id * 1e-4;
  const near = o => { if (!o.frustumCulled) return true; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); SPH.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); SPH.copy(o.geometry.boundingSphere); } SPH.applyMatrix4(o.matrixWorld); const h = K.half + SPH.radius; V.copy(SPH.center).sub(K.at); return Math.abs(V.dot(X3)) < h && Math.abs(V.dot(Y3)) < h; };
  function collect(now) { /* still = never seen to move, or not for 2 s */
    const L = []; let live = 0; scene.traverseVisible(o => { if (!o.isMesh || !o.castShadow || !o.layers.test(camera.layers) || !near(o)) return; let r = K.seen.get(o); const m = mark(o), e = o.matrixWorld.elements;
      if (!r) K.seen.set(o, r = { e: Float64Array.from(e), m, t: now, o, mv: !!o.isInstancedMesh && o.instanceMatrix.usage !== THREE.StaticDrawUsage }); else if (r.m !== m || !same(r.e, e)) { r.m = m; r.e.set(e); r.t = now; r.mv = true; }
      if (o.isSkinnedMesh || o.morphTargetInfluences || r.mv && now - r.t < 2000) live++; else L.push(r); });
    Q.st.still = L.length; Q.st.live = live; return L;
  }
  function shadowLook(now) {
    K.on = Q.on && Q.keep && SM.enabled && moonL.castShadow && RO.shadowOn && state === 'roam' && !(typeof SP_S !== 'undefined' && SP_S.on); if (!K.on) { if (K.half) { K.half = 0; K.at.x = 1e9; if (sh.map) { sh.map.dispose(); sh.map = null; } } return; }
    D3.copy(moonL.position).sub(moonL.target.position); const far = D3.length(); D3.normalize(); V.copy(moonL.target.position);
    /* the game's own box and a fifth more to drive in, with as many more points: as sharp as before */
    K.box = sh.camera.right; K.pts = sh.mapSize.x; const w = Math.round(K.pts * 1.2); if (K.half !== K.box * 1.2) { K.half = K.box * 1.2; K.slack = K.box * .2; K.at.x = 1e9; }
    if (K.size !== w) { for (const t of [K.map, sh.map]) if (t) t.dispose(); K.map = sh.map = null; K.size = w; K.dirty = true; } else if (sh.map && sh.map.width !== w) { sh.map.dispose(); sh.map = null; }
    if (V.distanceTo(K.at) > K.slack || D3.dot(K.dir) < .9999965) { /* .15 degrees */ K.dir.copy(D3); X3.set(D3.z, 0, -D3.x).normalize(); Y3.crossVectors(D3, X3); const tx = K.half * 2 / K.size, x = V.dot(X3), y = V.dot(Y3); K.at.copy(V).addScaledVector(X3, Math.round(x / tx) * tx - x).addScaledVector(Y3, Math.round(y / tx) * tx - y); K.dirty = true; }
    for (const r of K.L) if (!r.o.visible || !r.o.castShadow || r.m !== mark(r.o) || !same(r.e, r.o.matrixWorld.elements)) { K.dirty = true; break; }
    if (K.dirty || now - K.t > Q.step) { K.t = now; const L = collect(now); if (!K.dirty) { K.dirty = L.length !== K.L.length; for (let i = 0; !K.dirty && i < L.length; i++) K.dirty = L[i] !== K.L[i]; } if (K.dirty) K.L = L; }
    K.pos.copy(moonL.position); K.tgt.copy(moonL.target.position); moonL.target.position.copy(K.at); moonL.position.copy(K.at).addScaledVector(K.dir, far); moonL.updateMatrixWorld(); moonL.target.updateMatrixWorld(); box(K.half); sh.mapSize.set(w, w); K.moved = true;
  }
  const box = h => { const c = sh.camera; c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); };
  const shadowBack = () => { if (!K.moved) return; K.moved = false; moonL.position.copy(K.pos); moonL.target.position.copy(K.tgt); moonL.updateMatrixWorld(); moonL.target.updateMatrixWorld(); box(K.box); sh.mapSize.set(K.pts, K.pts); };
  renderer.clear = (f => function () { if (!K.copy) return f.apply(this, arguments); const P = renderer.properties, w = K.size, to = P.get(sh.map).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(K.map).__webglFramebuffer); gl.blitFramebuffer(0, 0, w, w, 0, 0, w, w, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, to); })(renderer.clear);
  SM.render = (f => function (lights, sc, cam) {
    if (!shown || sc !== scene || cam !== camera) return f.apply(this, arguments);
    back(); try {
      if (!K.on || !K.moved || lights.length !== 1 || lights[0] !== moonL) return f.apply(this, arguments);
      const run = () => { SM.needsUpdate = true; f.call(this, lights, sc, cam); }, off = [], hide = o => { o.castShadow = false; off.push(o); }, show = () => { for (const o of off) o.castShadow = true; off.length = 0; };
      if (K.dirty) { const S = new Set(K.L.map(r => r.o)), live = sh.map; scene.traverseVisible(o => { if (o.isMesh && o.castShadow && !S.has(o)) hide(o); }); sh.map = K.map; try { run(); } finally { K.map = sh.map; sh.map = live; show(); } K.dirty = false; Q.st.redraw++; }
      for (const r of K.L) hide(r.o); K.copy = true; try { run(); } finally { K.copy = false; show(); }
    } finally { put(); } })(SM.render);

  /* ---- round every drawing of the scene ---- */
  let shown = 0; const deep = [];
  scene.onBeforeRender = (f => function (R, sc, cam) { f.apply(this, arguments); deep.push(shown);
    if (shown) { back(); shown = 0; return; }   // a mirror inside a picture sees everything
    if (!Q.on || !main(cam)) { if (K.half && (!Q.on || cam === camera) && !Q.watch) shadowLook(0); return; } const t = performance.now(); try { look(t); if (!Q.watch) river(); if (inRace()) { M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); T.fr.setFromProjectionMatrix(M4); RC_.N = RC_.N || new Float64Array(12); for (let i = 0; i < 4; i++) T.fr.planes[i].normal.toArray(RC_.N, i * 3); } if (!Q.watch) shadowLook(t); shown = 1; put(); } catch (e) { back(); shadowBack(); shown = 0; Q.on = false; console.error('film cull', e); }
    const d = performance.now() - t; Q.st.ms = Q.st.ms * .95 + d * .05; Q.st.max = Math.max(Q.st.max, d); })(scene.onBeforeRender);
  scene.onAfterRender = (f => function () { const was = deep.pop(); if (shown) { back(); shadowBack(); shown = 0; } else if (was) { shown = 1; put(); } return f.apply(this, arguments); })(scene.onAfterRender);

  const shOld = TUNE.shEvery; if (Q.keep) TUNE.shEvery = 1;   // the middle level drew its shadow in every second picture only; with the still part kept, moving things get theirs in each (shOld: back to this if the module is switched off)

  /* ---- watchman: every 5 s (first one 1 s after a start on roam or race) the still sets are drawn to a 64 x 64 picture with and without this module.
     More than 1 % of the 4096 points off by more than 24 in a channel, or a GL error, switches the module off for good ---- */
  const WT = new THREE.WebGLRenderTarget(64, 64), WA = new Uint8Array(4096 * 4), WB = new Uint8Array(4096 * 4), WM = { was: '', next: 0 };
  function cullOff(text) { Q.on = false; Q.dead = text; TUNE.shEvery = shOld; console.warn('film cull ' + text); if (window.__T) { window.__T.note.cull = text; window.__T.open = 1; } }
  function run() {
    const t0 = performance.now(), on0 = Q.on, prev = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate, mask = camera.layers.mask, keep = [], lit = [];
    scene.traverse(o => { if (o.isLight) lit.push(o); });
    const who = lit.concat(SETS.map(S => S.o).filter(o => o.layers.test(camera.layers)));   // tested with the camera's own mask, before it changes
    let k = 0, err = 0, fail = null, text = '';
    try {
      for (const o of who) { keep.push([o, o.layers.mask]); o.layers.enable(5); }
      camera.layers.mask = 1 << 5; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
      Q.watch = true; renderer.setRenderTarget(WT);
      Q.on = true; renderer.render(scene, camera); renderer.readRenderTargetPixels(WT, 0, 0, 64, 64, WA);
      Q.on = false; renderer.render(scene, camera); renderer.readRenderTargetPixels(WT, 0, 0, 64, 64, WB);
      for (let i = 0; i < 16384; i += 4) if (Math.abs(WA[i] - WB[i]) > 24 || Math.abs(WA[i + 1] - WB[i + 1]) > 24 || Math.abs(WA[i + 2] - WB[i + 2]) > 24) k++;
      err = gl.getError();
    } catch (e) { fail = e; }
    finally { Q.watch = false; Q.on = on0; renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = need; camera.layers.mask = mask; for (const [o, m] of keep) o.layers.mask = m; }
    const share = k / 4096;
    Q.st.watch = (Q.st.watch | 0) + 1; Q.st.watchDiff = share; Q.st.watchMs = performance.now() - t0;
    if (fail) text = 'watch failed (' + fail.message + ')'; else if (err) text = 'GL error ' + err + ' since the last check'; else if (k > 40.96) text = 'the still sets differ in ' + (share * 100).toFixed(2) + ' % of points';
    if (text) cullOff(text);
    return text || 'same';
  }
  Q.look5 = run;
  frame = (f => function (now) { const a = performance.now(), r = f.apply(this, arguments), d = performance.now() - a, t = performance.now();   // the picture is drawn by f; the check comes after it
    if (state !== WM.was) { WM.was = state; if (state === 'roam' || state === 'race') WM.next = t + 1000; }
    if (!(Q.on && !paused && !LD.on && (state === 'roam' || state === 'race')) || t < WM.next || d >= 12 && t - WM.next < 2000) return r;   // a busy frame waits for a quiet one, at most 2 s
    WM.next = t + 5000; run(); return r; })(frame);
}
