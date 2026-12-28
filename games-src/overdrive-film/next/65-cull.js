/* CULL: sends only what can be seen, and keeps the shadow of still things. Changes no picture, only the work behind it.
     ?cull=0         off, as before
     FILM.cull.on    may be switched while the game runs     FILM.cull.keep   the same for the kept shadow alone     FILM.cull.st   numbers of the last test
   1 Still sets (houses, trees, wall parts) are tested piece by piece every .25 s, and at once when the camera has used up the margin of the last test: nothing can be missing.
     The game's own lists are never changed: a short copy takes their place while a picture is drawn.
   2 The shadow of still things is drawn once and kept; each picture copies it and adds only what moves. New when the sun, the place or a still thing changes. */
if (new URLSearchParams(location.search).get('cull') !== '0') {
  const Q = FILM.cull = { on: true, keep: true, step: 250, st: { sets: 0, inst: 0, seen: 0, tests: 0, ms: 0, max: 0, still: 0, live: 0, redraw: 0, prep: 0 } }, gl = renderer.getContext(), V = new THREE.Vector3(), M4 = new THREE.Matrix4(), SPH = new THREE.Sphere();
  const main = c => c === camera && !(typeof SP_S !== 'undefined' && SP_S.on);
  const solid = m => m && !Array.isArray(m) && !m.transparent && !m.isShaderMaterial && m.visible;
  const same = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };

  /* ---- merged houses and ground: triangles sorted into fields of 64 m, once, before the game hands them to the card and forgets them ---- */
  const CELLS = new WeakMap(), FIELD = 64, multi = renderer.extensions.get('WEBGL_multi_draw');
  function sortCells(o) {
    const g = o.geometry, P = g.attributes.position, I = g.index, n = (I ? I.count : P.count) / 3 | 0, p = P.array, ix = I && I.array, key = new Float64Array(n), ord = new Uint32Array(n);
    for (let t = 0; t < n; t++) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { const i = (ix ? ix[t * 3 + k] : t * 3 + k) * 3; x += p[i]; z += p[i + 2]; } key[t] = (Math.floor(x / 3 / FIELD) + 4096) * 8192 + Math.floor(z / 3 / FIELD) + 4096; ord[t] = t; }
    ord.sort((a, b) => key[a] - key[b] || a - b);
    const move = (A, w) => { const s = A.slice(); for (let t = 0; t < n; t++) { const f = ord[t] * w; for (let k = 0; k < w; k++) A[t * w + k] = s[f + k]; } };
    if (ix) move(ix, 3); else for (const k in g.attributes) move(g.attributes[k].array, g.attributes[k].itemSize * 3);
    const R = [], b = new THREE.Box3(), s = new THREE.Sphere();
    for (let a = 0, t = 1; t <= n; t++) if (t === n || key[ord[t]] !== key[ord[a]]) { b.makeEmpty(); for (let i = a * 3; i < t * 3; i++) b.expandByPoint(V.fromArray(p, (ix ? ix[i] : i) * 3)); b.getBoundingSphere(s); R.push(a * 3, (t - a) * 3, s.center.x, s.center.y, s.center.z, s.radius); a = t; }
    CELLS.set(g, { R, n: R.length / 6, type: ix && (ix.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT), size: ix && ix.BYTES_PER_ELEMENT });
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
  function hook(o, S) { /* several fields of one mesh: the first run goes the normal way, the others follow with everything still bound */
    const a = o.onBeforeRender, b = o.onAfterRender;
    o.onBeforeRender = function () { a.apply(this, arguments); S.go = S.swapped && S.k > 0; if (S.go) this.geometry.setDrawRange(S.st[0], S.ct[0]); };
    o.onAfterRender = function (R) { if (S.go) { S.go = false; this.geometry.setDrawRange(0, Infinity); const n = S.k - 1, C = S.C, mode = gl.TRIANGLES;
      if (n) { if (multi) { if (C.type) multi.multiDrawElementsWEBGL(mode, S.ct, 1, C.type, S.by, 1, n); else multi.multiDrawArraysWEBGL(mode, S.st, 1, S.ct, 1, n); } else for (let i = 1; i <= n; i++) C.type ? gl.drawElements(mode, S.ct[i], C.type, S.by[i]) : gl.drawArrays(mode, S.st[i], S.ct[i]);
        let c = 0; for (let i = 1; i <= n; i++) c += S.ct[i]; R.info.update(c, mode, 1); } } b.apply(this, arguments); };
  }
  function find() {
    const L = []; scene.traverseVisible(o => { if (!o.isMesh || !solid(o.material)) return; const g = o.geometry, C = CELLS.get(g);
      if (C && !o.isInstancedMesh) { let S = DATA.get(o); if (!S) { S = { o, C, st: new Int32Array(C.n), ct: new Int32Array(C.n), by: new Int32Array(C.n), k: 0, at: null }; DATA.set(o, S); hook(o, S); } L.push(S); return; }
      if (!o.isInstancedMesh || o.instanceMatrix.usage !== THREE.StaticDrawUsage || o.count < 3 || o.userData.sky || HUB.cim && HUB.cim.includes(o)) return;
      const P = g.attributes.position; if (!P || (g.index || P).count / 3 * o.count < 600) return; let S = DATA.get(o); if (S && S.off) return;
      if (!S) { const ex = Object.keys(g.attributes).filter(k => g.attributes[k].isInstancedBufferAttribute); if (ex.length && !g.attributes.aDim) return; DATA.set(o, S = { o, ex, src: null, my: null, k: 0, cap: 0, sum: -1, at: null, late: 0, t: 0 }); }
      L.push(S); });
    SETS = L; Q.st.sets = L.length;
  }
  const fresh = S => { const o = S.o; if (S.C) return S.at && same(S.at, o.matrixWorld.elements); return S.src === o.instanceMatrix && S.ver === o.instanceMatrix.version && S.n === o.count && S.g === o.geometry && S.cs === o.instanceColor && (!S.cs || S.cv === S.cs.version) && same(S.at, o.matrixWorld.elements); };
  function read(S) { /* where every piece stands, in the world */
    const o = S.o, W = o.matrixWorld, g = o.geometry; S.at = Float32Array.from(W.elements); S.sum = -1;
    if (S.C) { const R = S.C.R, b = S.b = new Float32Array(S.C.n * 4); for (let i = 0; i < S.C.n; i++) { SPH.center.set(R[i * 6 + 2], R[i * 6 + 3], R[i * 6 + 4]); SPH.radius = R[i * 6 + 5]; SPH.applyMatrix4(W); b.set([SPH.center.x, SPH.center.y, SPH.center.z, SPH.radius + .5], i * 4); } S.at = Float64Array.from(W.elements); return; }
    S.at = Float64Array.from(W.elements); S.src = o.instanceMatrix; S.ver = S.src.version; S.n = o.count; S.g = g; S.cs = o.instanceColor; S.cv = S.cs && S.cs.version; if (!g.boundingSphere) g.computeBoundingSphere();
    const D = g.attributes.aDim, b = S.b = S.b && S.b.length >= S.n * 4 ? S.b : new Float32Array(S.n * 4); if (!S.ix || S.ix.length < S.n) S.ix = new Uint32Array(S.n);
    for (let i = 0; i < S.n; i++) { M4.fromArray(S.src.array, i * 16).premultiply(W); if (D) { SPH.center.set(0, 0, 0); SPH.radius = Math.hypot(D.array[i * 3], D.array[i * 3 + 1], D.array[i * 3 + 2]); } else SPH.copy(g.boundingSphere); SPH.applyMatrix4(M4); b[i * 4] = SPH.center.x; b[i * 4 + 1] = SPH.center.y; b[i * 4 + 2] = SPH.center.z; b[i * 4 + 3] = SPH.radius + 1; }
  }

  /* ---- the test: a piece stays when it could come into view by turning T.a or moving T.d from here ---- */
  const T = { t: -1e9, p: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), px: 0, py: 0, a: 0, d: 0, N: new Float64Array(12), fr: new THREE.Frustum(), cp: new THREE.Vector3(), cq: new THREE.Quaternion(), sc: new THREE.Vector3() };
  function test(S) {
    const b = S.b, N = T.N, x0 = T.p.x, y0 = T.p.y, z0 = T.p.z, sn = Math.sin(T.a), far = camera.far * 1.5, C = S.C, n = C ? C.n : S.n; let k = 0, sum = 7;
    for (let i = 0; i < n; i++) { const j = i * 4, x = b[j] - x0, y = b[j + 1] - y0, z = b[j + 2] - z0, r = b[j + 3], l = Math.sqrt(x * x + y * y + z * z), m = r + T.d + (l + r) * sn;
      if (l - r > far || N[0] * x + N[1] * y + N[2] * z < -m || N[3] * x + N[4] * y + N[5] * z < -m || N[6] * x + N[7] * y + N[8] * z < -m || N[9] * x + N[10] * y + N[11] * z < -m) continue;
      if (C) { const a = C.R[i * 6], c = C.R[i * 6 + 1]; if (k && S.st[k - 1] + S.ct[k - 1] === a) S.ct[k - 1] += c; else { S.st[k] = a; S.ct[k] = c; S.by[k] = a * (C.size || 0); k++; } } else { S.ix[k++] = i; sum = Math.imul(sum, 31) + i | 0; } }
    S.k = k; if (C) return; Q.st.inst += n; Q.st.seen += k; if (sum === S.sum && k === S.kk) return; S.sum = sum; S.kk = k; S.all = k === n; if (!k || S.all) return;
    if (k > S.cap) { S.cap = Math.min(n, Math.ceil(k * 1.4) + 8); const mk = w => { const a = new THREE.InstancedBufferAttribute(new Float32Array(S.cap * w), w); a.setUsage(THREE.DynamicDrawUsage); return a; }; S.my = [mk(16)]; if (S.cs) S.my[1] = mk(S.cs.itemSize); S.mx = S.ex.map(e => mk(S.g.attributes[e].itemSize)); }
    const put = (A, B) => { const w = B.itemSize, s = A.array, d = B.array; for (let i = 0; i < k; i++) { const f = S.ix[i] * w, t = i * w; for (let c = 0; c < w; c++) d[t + c] = s[f + c]; } B.clearUpdateRanges(); B.addUpdateRange(0, k * w); B.needsUpdate = true; };
    put(S.src, S.my[0]); if (S.cs) { if (!S.my[1] || S.my[1].itemSize !== S.cs.itemSize) { S.cap = 0; S.sum = -1; S.all = true; return; } put(S.cs, S.my[1]); } S.ex.forEach((e, i) => put(S.g.attributes[e], S.mx[i]));
  }
  function look(now) {
    const c = camera, e = c.projectionMatrix.elements; c.matrixWorld.decompose(T.cp, T.cq, T.sc); const mv = T.cp.distanceTo(T.p), an = 2 * Math.acos(Math.min(1, Math.abs(T.cq.dot(T.q)))), dt = now - T.t, zoom = e[0] < T.px * .985 || e[5] < T.py * .985;
    const used = mv > T.d || an + .012 > T.a || zoom, due = dt > Q.step; let bad = used || due && (mv > .05 || an > .001) || due;
    if (due) find();
    if (bad) { const s = Math.max(16, dt) / 1000, jump = mv > 60; T.d = jump ? 6 : clamp(mv / s * .3, 4, 40); T.a = jump ? .14 : clamp(an / s * .3, .14, .6); T.p.copy(T.cp); T.q.copy(T.cq); T.px = e[0]; T.py = e[5]; T.t = now; M4.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); T.fr.setFromProjectionMatrix(M4); for (let i = 0; i < 4; i++) T.fr.planes[i].normal.toArray(T.N, i * 3); Q.st.inst = Q.st.seen = 0; Q.st.tests++; }
    for (const S of SETS) { const ok = fresh(S); if (!ok) { if (S.at && !S.C) { if (now - S.t < 2000 && ++S.late > 6) { S.off = true; S.all = true; continue; } if (now - S.t >= 2000) { S.t = now; S.late = 0; } } read(S); } if (bad || !ok) test(S); }   // a set the game writes again and again is left alone
    SETS = SETS.some(S => S.off) ? SETS.filter(S => !S.off) : SETS;
  }
  const put = () => { for (const S of SETS) { if (S.swapped) continue; const o = S.o; S.swapped = true; S.lay = o.layers.mask; if (!S.k) { o.layers.mask = 0; continue; } if (S.C || S.all) continue; S.cnt = o.count; o.count = S.k; o.instanceMatrix = S.my[0]; if (S.cs) o.instanceColor = S.my[1]; S.ex.forEach((e, i) => { S.old = S.old || []; S.old[i] = S.g.attributes[e]; S.g.attributes[e] = S.mx[i]; }); S.sw = true; } };
  const back = () => { for (const S of SETS) { if (!S.swapped) continue; const o = S.o; S.swapped = false; o.layers.mask = S.lay; if (!S.sw) continue; S.sw = false; o.count = S.cnt; o.instanceMatrix = S.src; if (S.cs) o.instanceColor = S.cs; S.ex.forEach((e, i) => { S.g.attributes[e] = S.old[i]; }); } };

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
    if (!Q.on || !main(cam)) { if (K.half && (!Q.on || cam === camera)) shadowLook(0); return; } const t = performance.now(); try { look(t); shadowLook(t); shown = 1; put(); } catch (e) { back(); shadowBack(); shown = 0; Q.on = false; console.error('film cull', e); }
    const d = performance.now() - t; Q.st.ms = Q.st.ms * .95 + d * .05; Q.st.max = Math.max(Q.st.max, d); })(scene.onBeforeRender);
  scene.onAfterRender = (f => function () { const was = deep.pop(); if (shown) { back(); shadowBack(); shown = 0; } else if (was) { shown = 1; put(); } return f.apply(this, arguments); })(scene.onAfterRender);

  TUNE.shEvery = 1;   // the middle level drew its shadow in every second picture only; with the still part kept, moving things get theirs in each
}
