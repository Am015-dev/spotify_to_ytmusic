// Fireside Rings, 3D: the regulars of the inn, carved and painted like the figures on a mountain clock. Units: 1 = 100 mm. Drawn from simple solids, no files.
window.FireFolk = (() => {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // many painted solids -> one mesh with colours in its corners
  function carve(parts, rough) {
    const P = [], N = [], C = [], c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), nm = new THREE.Matrix3(), v = V3(0, 0, 0);
    for (const [g0, col, p, r, s] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.position, b = g.attributes.normal; c.set(col); q.setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))); m.compose(V3(...(p || [0, 0, 0])), q, typeof s === 'number' ? V3(s, s, s) : V3(...(s || [1, 1, 1]))); nm.getNormalMatrix(m);
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough == null ? .58 : rough, metalness: 0 })); o.castShadow = true; o.receiveShadow = true; return o;
  }
  const ball = (r, w, h) => new THREE.SphereGeometry(r, w || 20, h || 14), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12), cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 24), ringG = (r, t, a) => new THREE.TorusGeometry(r, t, 9, 28, a || Math.PI * 2), turned = p => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 26);
  const dome = (r, a) => new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, a);
  const LOOK = {
    korbin: { skin: '#e2a07a', hair: '#a8481c', coat: '#3f5a36', vest: '#8a2f1e', shirt: '#efe2c6', hat: 'felt', hatC: '#4c5b31', beard: 'full', brow: 1.25, wide: 1.12 },
    resi: { skin: '#eeb591', hair: '#5b2f18', coat: '#a83a3e', vest: '#f3ead6', shirt: '#fbf3e0', hair2: 'bun', cheeks: 1, wide: 1 },
    tilo: { skin: '#dba27c', hair: '#2b1c14', coat: '#27467a', vest: '#27467a', shirt: '#e9d9b4', hat: 'cap', hatC: '#1f3a68', beard: 'tache', brass: 1, wide: .94 },
    vroni: { skin: '#d9936b', hair: '#d3a14d', coat: '#4d7a78', vest: '#e2c48b', shirt: '#f6ead0', hat: 'scarf', hatC: '#cf5b2b', hair2: 'plaits', cheeks: 1, wide: .92 },
    jost: { skin: '#e9b596', hair: '#eee9df', coat: '#6a4630', vest: '#7a7f45', shirt: '#eadfc6', beard: 'long', glasses: 1, hat: 'wool', hatC: '#7d2230', brow: 1.5, wide: .96 }
  };
  function headOf(L) {
    const S = L.skin, H = L.hair, D = '#24140c', p = [[ball(1, 26, 20), S, [0, 0, 0], 0, [.93, 1.08, .95]], [ball(.2), S, [0, -.1, .98], 0, [.95, 1.05, 1.1]], [ball(.22), S, [-.93, -.02, .02], 0, [.5, 1, .8]], [ball(.22), S, [.93, -.02, .02], 0, [.5, 1, .8]], [cyl(.46, .56, .9), S, [0, -1.15, -.08]]];
    for (const s of [-1, 1]) {
      p.push([ball(.155), '#fffaf0', [s * .35, .2, .83], 0, [1, 1.12, .55]], [ball(.098), D, [s * .345, .185, .925], 0, [1, 1.1, .5]], [ball(.03), '#ffffff', [s * .345 + .035, .23, .975]], [ball(.17), L.cheeks ? '#dd6b55' : '#d2795c', [s * .55, -.2, .74], [0, s * .62, 0], [1, .72, .2]]);
      p.push([cap(.055 * (L.brow || 1), .22), H === '#eee9df' ? '#d9d3c6' : H, [s * .36, .47, .88], [0, 0, Math.PI / 2 - s * .2]]);
      if (L.glasses) p.push([ringG(.24, .028), '#b98a34', [s * .35, .18, .97]]);
    }
    if (L.glasses) p.push([cap(.022, .16), '#b98a34', [0, .2, 1.03], [0, 0, Math.PI / 2]]);
    p.push([ringG(.24, .042, Math.PI * .8), '#8e2f22', [0, -.36, .84], [.25, 0, Math.PI * 1.1]]);
    if (L.hat !== 'wool' && L.hat !== 'scarf') p.push([dome(1.04, 1.45), H, [0, .06, -.09], [-.34, 0, 0], [.99, 1.07, 1.02]]);
    if (L.hair2 === 'bun') p.push([ball(.42), H, [0, 1.12, -.3], 0, [1, .85, 1]], [ringG(.3, .07), '#a83a3e', [0, .98, -.24], [1.35, 0, 0]], [ball(.3), H, [-.72, .52, .28], 0, [.55, 1, .9]], [ball(.3), H, [.72, .52, .28], 0, [.55, 1, .9]]);
    if (L.hair2 === 'plaits') for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) p.push([ball(.2 - i * .012), H, [s * (.92 + i * .035), -.32 - i * .28, .12 + i * .07], 0, [1, .85, 1]]); p.push([ringG(.13, .05), '#cf5b2b', [s * 1.09, -1.66, .43], [1.5, 0, 0]], [ball(.15), H, [s * 1.1, -1.8, .45], 0, [.8, 1.1, .8]], [ball(.3), H, [s * .5, .72, .55], [0, 0, s * .5], [1, .4, .6]]); }
    if (L.hat === 'scarf') p.push([dome(1.13, 1.55), L.hatC, [0, .06, -.1], [-.5, 0, 0], [.98, 1.06, 1]], [ringG(1.0, .06), '#ffe1a6', [0, .22, .02], [1.05, 0, 0], [.96, 1.02, 1]], [ball(.2), L.hatC, [0, -.4, -1.05], 0, [1.6, .8, .7]]);
    if (L.hat === 'wool') p.push([dome(1.1, 1.42), L.hatC, [0, .2, -.06], [-.22, 0, 0], [.98, 1.12, 1]], [ringG(.97, .16), '#e9dcc0', [0, .4, 0], [1.38, 0, 0], [.98, 1.02, 1]], [ball(.24), '#e9dcc0', [0, 1.42, -.3]]);
    if (L.hat === 'felt') p.push([cyl(1.42, 1.5, .09, 30), L.hatC, [0, .66, -.04], [-.14, 0, .04], [1, 1, .95]], [turned([[0, 1.05], [.42, 1.0], [.74, .82], [.93, 0]]), L.hatC, [0, .66, -.04], [-.14, 0, .04]], [cyl(.95, .97, .2, 30), '#7a2417', [0, .8, -.06], [-.14, 0, .04]], [cap(.05, .8), '#efe6d4', [.86, 1.3, -.15], [-.3, 0, -.45], [1.8, 1, .6]], [cap(.05, .5), '#a8481c', [.98, 1.15, -.12], [-.3, 0, -.75], [1.8, 1, .6]]);
    if (L.hat === 'cap') p.push([cyl(1.12, 1.0, .5, 28), L.hatC, [0, .8, -.08], [-.12, 0, 0]], [cyl(1.02, 1.0, .1, 28), '#d8a637', [0, .6, -.05], [-.12, 0, 0]], [cyl(.95, .95, .06, 24), '#151d2b', [0, .55, .52], [.22, 0, 0], [.9, 1, .75]], [ball(.15), '#d8a637', [0, .84, 1.0], 0, [1, 1, .5]]);
    if (L.beard === 'full') p.push([ball(.86, 22, 16), H, [0, -.62, .22], 0, [1.02, .86, .92]], [ball(.27), H, [-.27, -.31, .86], [0, 0, .45], [1.3, .6, .7]], [ball(.27), H, [.27, -.31, .86], [0, 0, -.45], [1.3, .6, .7]], [ringG(.17, .05, Math.PI * .8), '#7c2418', [0, -.46, 1.03], [.1, 0, Math.PI * 1.1]]);
    if (L.beard === 'long') p.push([turned([[0, -1.25], [.3, -1.05], [.62, -.55], [.8, 0], [.6, .3], [0, .4]]), H, [0, -.62, .3], [-.16, 0, 0], [1, 1, .78]], [ball(.25), H, [-.26, -.31, .88], [0, 0, .5], [1.35, .55, .7]], [ball(.25), H, [.26, -.31, .88], [0, 0, -.5], [1.35, .55, .7]]);
    if (L.beard === 'tache') p.push([cap(.095, .3), H, [-.24, -.29, .95], [0, -.3, 1.25]], [cap(.095, .3), H, [.24, -.29, .95], [0, .3, -1.25]], [cap(.06, .1), H, [-.49, -.2, .84], [0, 0, .4]], [cap(.06, .1), H, [.49, -.2, .84], [0, 0, -.4]]);
    return carve(p);
  }
  function bodyOf(L) {
    const w = L.wide, p = [[turned([[0, -2.6], [1.45, -2.6], [1.62, -1], [1.7, .6], [1.45, 1.35], [.8, 1.82], [.5, 1.95], [0, 1.95]]), L.coat, [0, 0, 0], 0, [w, 1, .72]], [ball(.62), L.coat, [-1.45 * w, 1.12, 0], 0, [1, .95, .95]], [ball(.62), L.coat, [1.45 * w, 1.12, 0], 0, [1, .95, .95]]];
    p.push([turned([[0, -2.6], [1.1, -2.6], [1.2, .2], [.85, 1.5], [.4, 1.8], [0, 1.8]]), L.vest, [0, 0, .2], 0, [w * .88, 1, .86]], [ringG(.52, .13), L.shirt, [0, 1.86, .06], [1.45, 0, 0]], [cap(.17, .5), L.shirt, [-.24, 1.6, .74], [.45, 0, .55], [1, 1, .4]], [cap(.17, .5), L.shirt, [.24, 1.6, .74], [.45, 0, -.55], [1, 1, .4]]);
    for (let i = 0; i < 4; i++) p.push([ball(.085), L.brass ? '#e0b045' : '#ead7ac', [0, 1.15 - i * .5, 1.12 + (i === 0 ? -.13 : i === 1 ? -.02 : .02)]]);
    return carve(p, .7);
  }
  // The hand that aims. Its finger tip is at 0,0,0 and it points along +x.
  function handOf(L) {
    const g = new THREE.Group(), S = L.skin, p = [[ball(.4), S, [-.95, .32, 0], [0, 0, -.16], [1.1, .52, .84]]];
    for (let i = 0; i < 3; i++) p.push([cap(.088, .22), S, [-.6 - i * .05, .28, .13 + i * .165], [0, 0, Math.PI / 2 - .3]], [cap(.084, .16), S, [-.5 - i * .06, .15, .13 + i * .16], [0, 0, .7]]);
    p.push([cap(.1, .32), S, [-.66, .2, -.3], [0, .5, Math.PI / 2 + .12]], [cyl(.27, .3, .4, 18), S, [-1.42, .38, 0], [0, 0, Math.PI / 2 - .1], [.8, 1, 1]]); const palm = carve(p), f = new THREE.Group(); f.position.set(-.68, .33, -.06);
    f.add(carve([[cap(.092, .28), S, [.17, .02, 0], [0, 0, Math.PI / 2 - .12]], [cap(.085, .24), S, [.47, -.13, .02], [0, 0, Math.PI / 2 + .52]], [ball(.06), '#f7d3bb', [.62, -.15, .02], 0, [.9, .4, 1]]])); g.add(palm, f); g.finger = f; return g;
  }
  const sleeve = (L, a, b, len) => carve([[cyl(a, b, len, 18), L.coat, [0, 0, 0]], [ball(a, 16, 12), L.coat, [0, len / 2, 0]], [ball(b, 16, 12), L.coat, [0, -len / 2, 0]]], .7);
  const UP = V3(0, 1, 0);
  function between(m, a, b, len) { const d = b.clone().sub(a), l = d.length() || 1; m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, l / len, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); }
  // A person at the table. Own frame: the board's middle is at 0,0,0, the chair at +z (like my own seat); turned by the seat's quadrant.
  function sit(who, q, lean, far, k) {
    const L = LOOK[who], root = new THREE.Group(), me = new THREE.Group(), head = headOf(L), body = bodyOf(L), nk = new THREE.Group(); root.rotation.y = -q * Math.PI / 2; me.position.set(0, k < 1 ? -1.35 : .1, far); me.rotation.set(lean, 0, 0); body.position.y = .2; nk.position.set(0, 3.42, .06); head.scale.setScalar(1.18); nk.add(head); me.add(body, nk); me.scale.setScalar(k);
    const turn = new THREE.Group(); turn.rotation.y = Math.PI; turn.add(me); me.position.z = -far; me.rotation.x = -lean; root.add(turn);
    const arms = [1, -1].map(s => { const h = handOf(L), u = sleeve(L, .3 + .2 * k, .36, 1), f = sleeve(L, .36, .29, 1), cu = carve([[cyl(.33, .35, .2, 18), L.shirt, [0, 0, 0]]]); root.add(h, u, f, cu); return { s, h, u, f, cu }; });
    const W = { who, q, root, head: nk, arms, bob: 0 }, sh = V3(0, 0, 0), inv = new THREE.Matrix4();
    // reach(i, tip, angle, flick): tip in my own frame
    W.reach = (i, tip, ang, flick) => {
      const A = arms[i], h = A.h; h.position.copy(tip); h.rotation.set(0, ang, 0); h.scale.set(1, 1, A.s); const fl = flick || 0; h.finger.scale.set(fl < 0 ? 1 + fl * .48 : 1 + fl * .28, 1, 1); h.finger.rotation.z = fl < 0 ? fl * .75 : fl * .22; root.updateMatrixWorld(true);
      sh.set(-A.s * 1.45 * L.wide, 1.3, 0).applyMatrix4(me.matrixWorld).applyMatrix4(inv.copy(root.matrixWorld).invert()); const w = V3(-1.55, .42, 0).applyMatrix4(h.matrix.compose(h.position, h.quaternion, V3(1, 1, 1))), d = sh.distanceTo(w), l = Math.max(1.1 + k * .6, d * .53), up = Math.sqrt(Math.max(.05, l * l - d * d / 4)), el = sh.clone().add(w).multiplyScalar(.5).add(V3(A.s * .75 * up, .45 * up, .3 * up)); if (el.y < .3) el.y = .3;
      between(A.u, sh, el, 1); between(A.f, el, w, 1); A.cu.position.copy(w).lerp(el, .07); A.cu.quaternion.copy(A.f.quaternion);
    };
    W.lay = V3(1.5, 0, far - .75); W.rest = () => { W.reach(0, W.lay, Math.PI * .8, 0); W.reach(1, V3(-1.5, 0, far - .75), Math.PI * .2, 0); nk.rotation.set(.3, 0, 0); };
    W.rest(); return W;
  }
  return { sit, carve, ball, cap, cyl, ringG, turned, LOOK, V3 };
})();
