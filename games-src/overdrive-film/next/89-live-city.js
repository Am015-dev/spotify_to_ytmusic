/* LIVE CITY: the first 40 seconds of the free city. `?city=0` = without this file. Looks only: no collider, no speed, no rule.
     FILM.city = { on: { birds, marks, shade }, err }   leaf, tower, house and paint are built in at the start: compare them with `?city=0` or `?cityoff=leaf,tower,house,paint,birds,marks,shade`
   LEAF   a crown = 25 to 45 large lobed leaf plates round a dark heart, no cells   TOWER  the three-sided tower had square ledges from 84-real-world.js: their corners were the brown triangles
   BIRDS  sitting pigeons had the spread wings of 86-real-light.js, almost 4 m wide: the grey shards at the kerb   MARKS  the start arch turned like a wheel (the game adds dt to its rotation) and shone 2.2 times white:
          the cyan ring. Now an arch of bricks that stands; flat rings are paint and stay under the glow's threshold   HOUSE  the kit houses get bricks, joints, rain streaks and panes like the towers
   PAINT  my car mirrors the real sky of the hour, the row of houses at the horizon and the road   SHADE  dark contact under every tyre of my car and of the traffic */
if (!/[?&](city|real)=0/.test(location.search) && FILM.world && FILM.cars && FILM.realCars) {
  const off = (new URLSearchParams(location.search).get('cityoff') || '').split(','), use = k => !off.includes(k), LC = FILM.city = { on: { birds: use('birds'), marks: use('marks'), shade: use('shade') }, err: null, st: {} };
  const bad = e => { if (!LC.err) { LC.err = String(e && e.stack || e); console.error('film 89-live-city', e); } }, C = THREE.ShaderChunk;
  const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('live city: a shader has changed: ' + a.slice(0, 60)); return s.replace(a, () => b); };

  /* ---------- LEAF ---------- */
  if (use('leaf')) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, T = FILM.world.trees, c = new THREE.Color(), n = V(), u = V(), w = V(), p = V(), q = V(), e1 = V(), e2 = V();
    /* one plate: a lobed outline, domed, with a thick edge and a pale underside; it looks along `dir` */
    const plate = (K, at, dir, r, tint, k, seed) => { const N = K.n ? 10 : 6, th = r * (K.n ? .20 : .16), tw = rnd(seed) * 6.28; n.copy(dir).normalize(); u.set(-n.z, 0, n.x); if (u.lengthSq() < .01) u.set(1, 0, 0); u.normalize(); w.crossVectors(n, u);
      const ring = [], pt = (a, R, h) => { const x = Math.cos(a) * R, y = Math.sin(a) * R; return [at.x + u.x * x + w.x * y + n.x * h, at.y + u.y * x + w.y * y + n.y * h, at.z + u.z * x + w.z * y + n.z * h]; };
      for (let i = 0; i < N; i++) { const a = tw + i / N * 6.2832, R = r * (K.n ? (i % 2 ? .84 : 1.06) : 1) * (.96 + .08 * rnd(seed + i)); ring.push([a, R]); }
      const tri = (A, B, D, face, ka, kb, kd) => { e1.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); e2.set(D[0] - A[0], D[1] - A[1], D[2] - A[2]); if (p.crossVectors(e1, e2).dot(face) < 0) { [B, D] = [D, B]; [kb, kd] = [kd, kb]; } for (const [P, s] of [[A, ka], [B, kb], [D, kd]]) { K.P.push(...P); K.C.push(tint.r * s, tint.g * s, tint.b * s); } };
      const top = pt(0, 0, r * .05), low = pt(0, 0, -th), dn = q.copy(n).negate().clone(), up = n.clone();
      for (let i = 0; i < N; i++) { const a = ring[i], b = ring[(i + 1) % N], A = pt(a[0], a[1], 0), B = pt(b[0], b[1], 0), ka = k * (i % 2 ? .80 : 1.12), kb = k * (i % 2 ? 1.12 : .80); tri(top, A, B, up, k * .92, ka, kb);
        if (th) { const A1 = pt(a[0], a[1], -th), B1 = pt(b[0], b[1], -th), o = V((A[0] + B[0]) / 2 - at.x, (A[1] + B[1]) / 2 - at.y, (A[2] + B[2]) / 2 - at.z); tri(A, B, B1, o, k * .86, k * .86, k * .62); tri(A, B1, A1, o, k * .86, k * .62, k * .62); tri(low, A1, B1, dn, k * .42, k * .58, k * .58); } else tri(low, A, B, dn, k * .42, k * .58, k * .58); }
      if (K.n && r > .8) for (let h = 0; h < 3; h++) { const a = tw + h * 2.094, sx = Math.cos(a) * r * .46, sy = Math.sin(a) * r * .46, R = r * .15, H = r * .15, at2 = (g, z) => { const x = sx + Math.cos(g) * R, y = sy + Math.sin(g) * R; return [at.x + u.x * x + w.x * y + n.x * z, at.y + u.y * x + w.y * y + n.y * z, at.z + u.z * x + w.z * y + n.z * z]; }; for (let i = 0; i < 6; i++) { const g0 = i * 1.0472, g1 = g0 + 1.0472, o = V(...at2((g0 + g1) / 2, 0)).sub(V(at.x + u.x * sx + w.x * sy, at.y + u.y * sx + w.y * sy, at.z + u.z * sx + w.z * sy)); tri(at2(g0, 0), at2(g1, 0), at2(g1, H), o, k * .7, k * .7, k * 1.1); tri(at2(g0, 0), at2(g1, H), at2(g0, H), o, k * .7, k * 1.1, k * 1.1); if (i > 0 && i < 5) tri(at2(0, H), at2(g0, H), at2(g1, H), up, k * 1.2, k * 1.2, k * 1.2); } } };
    /* tiers of thick plates, each leaning out and down a little and lying on the one below; the gaps are turned from tier to tier. blobs: [x, y, z, radius, half height] */
    const crown = (K, blobs, tints, size, seed, lean) => { const cl = tints.map(x => new THREE.Color(x)); let y0 = 1e9, y1 = -1e9, m = 0; for (const b of blobs) { y0 = Math.min(y0, b[1] - b[4]); y1 = Math.max(y1, b[1] + b[4]); }
      const gap = size * (K.n ? .60 : .80); for (const [bi, b] of blobs.entries()) { plateHeart(K, b, cl[0]); const L = Math.max(2, Math.round(2 * b[4] / gap)); for (let l = 0; l < L; l++) { const v = (l + .5) / L * 2 - 1, R = b[3] * Math.sqrt(1 - Math.min(.97, v * v)), top = l === L - 1, N = top ? 1 : Math.max(3, Math.round(6.2832 * R * .92 / (size * 1.55)));
          for (let i = 0; i < N; i++) { const s = seed * 100 + bi * 40 + l * 9 + i, a = (i + (l % 2) * .5 + bi * .3) / N * 6.2832, q = top ? 0 : Math.max(0, R - size * .55), P = V(b[0] + Math.cos(a) * q, b[1] + v * b[4], b[2] + Math.sin(a) * q); if (blobs.some(o => o !== b && Math.hypot((P.x - o[0]) / o[3], (P.y - o[1]) / o[4], (P.z - o[2]) / o[3]) < .55)) continue;
            const t = (P.y - y0) / (y1 - y0), d = V(Math.cos(a) * lean * (top ? 0 : 1), 1, Math.sin(a) * lean * (top ? 0 : 1)); plate(K, P, d, size * (.94 + .14 * rnd(s)), cl[Math.min(4, Math.max(0, Math.round(t * 2.6 + rnd(s + 9) * 1.6 - .1)))], .72 + .38 * t, s); m++; } } } LC.st[seed + (K.n ? 'n' : 'm')] = m; };
    const plateHeart = (K, b, col) => { const g = new THREE.IcosahedronGeometry(1, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) { K.P.push(b[0] + a.getX(i) * b[3] * .72, b[1] + a.getY(i) * b[4] * .72, b[2] + a.getZ(i) * b[3] * .72); K.C.push(col.r * .16, col.g * .16, col.b * .16); } };
    const trunk = (K, h, r, forks) => { const N = K.n ? 7 : 5; for (let i = 0; i < 3; i++) K.seg([0, h * i / 3, 0], [0, h * (i + 1) / 3, 0], r * (1.25 - i * .2), r * (1.05 - i * .2), N, K.col('RB', i % 2 ? .62 : .78), K.col('RB', .85)); for (const [a, l, y] of forks) K.seg([0, h * y, 0], [Math.cos(a) * l, h * y + l * .8, Math.sin(a) * l], r * .55, r * .3, 5, K.col('RB', .6), K.col('RB', .8), false); };
    const TINT = { oak: ['#1f4a1a', '#2c6422', '#3f7f2a', '#5c9834', '#86ad42'], linden: ['#2d5a1c', '#417822', '#5d932b', '#80a938', '#a9ba49'], chest: ['#1c431f', '#275c28', '#377630', '#4f8d39', '#7aa748'], aut: ['#6b3414', '#934c1a', '#b96a22', '#d08a30', '#dba84a'], red: ['#6a2016', '#93301c', '#b74826', '#cf6b34', '#dd9650'], birch: ['#5c7c1e', '#7b9728', '#9aaa34', '#bdbd44', '#dacb58'], fir: ['#10301f', '#173f28', '#205232', '#2f663c', '#477c49'] };
    const round = (t, H, seed, k) => K => { trunk(K, H * .5, .42, [[.5, 1.7, .62], [2.7, 1.9, .7], [4.6, 1.6, .56]]); crown(K, [[0, H * .62, 0, 2.3 * k, 2.1], [1.7 * k, H * .52, .7, 1.6 * k, 1.3], [-1.6 * k, H * .55, .9, 1.7 * k, 1.35], [.1, H * .52, -1.8 * k, 1.6 * k, 1.3], [.2, H * .80, .1, 2.15 * k, 1.7]], TINT[t], 1.35, seed, .34); };
    Object.assign(T, { oak: round('oak', 9, 1, 1.12), linden: round('linden', 10, 2, .95), chestnut: round('chest', 9, 3, 1.1), oakAut: round('aut', 9, 4, 1.08), maple: round('red', 9.6, 5, .92), plane: round('linden', 9.4, 6, 1.15),
      birch: K => { K.seg([0, 0, 0], [0, 6.4, 0], .22, .14, 5, K.col('W', .85), K.col('W')); crown(K, [[0, 4.4, 0, 1.35, 1.4], [.5, 6.2, .3, 1.3, 1.5], [-.3, 8, -.1, .9, 1.4]], TINT.birch, .95, 7, .36); },
      fir: K => { trunk(K, 2, .36, []); crown(K, [[0, 2.2, 0, 2.7, .7], [0, 3.6, 0, 2.2, .7], [0, 5, 0, 1.7, .7], [0, 6.4, 0, 1.2, .7], [0, 7.8, 0, .7, .9]], TINT.fir, 1.25, 8, .5); },
      bush: K => crown(K, [[0, .5, 0, .95, .7], [.7, .35, .3, .65, .55]], TINT.oak, .62, 9, .3), bushFl: K => crown(K, [[0, .5, 0, .95, .7], [-.6, .4, -.3, .65, .55]], ['#2c6422', '#3f7f2a', '#5c9834', '#d9a0b4', '#f0e2cf'], .62, 10, .3) });
    /* the surface for leaves drew cells of .42 m, each with its own tint, shine and joint: that made them blocks */
    let s = swap(C.normal_fragment_maps, 'vec2 S=a.y>a.x&&a.y>a.z?vec2(.42):vec2(.42,.33); const float K=.42;', 'vec2 S=vec2(3.); const float K=0.;'); s = swap(s, 'vec3 vc=vColor.rgb; float met=', '\n  #ifdef RW_LEAF\n  h=.3; diffuseColor.rgb*=.80+.42*fmN(vFilm.xz*.9+vFilm.y*.7); v=0.;\n  #endif\n  vec3 vc=vColor.rgb; float met='); s = swap(s, '*(.075*smoothstep(-.2,.9,', '*(.15*smoothstep(-.2,.9,'); C.normal_fragment_maps = s;
  }

  /* ---------- TOWER ---------- */
  if (use('tower')) lmBuildAll = (f => function (bt, BM) { if (CID !== 'fra') return f.apply(this, arguments); const add = bt.add, L = LM_BY['Commerzbank'], b = new THREE.Box3();
    bt.add = function (g, m) { if (L && m === BM.plain) { g.computeBoundingBox(); b.copy(g.boundingBox); const w = b.max.x - b.min.x, d = b.max.z - b.min.z, h = b.max.y - b.min.y, x = (b.max.x + b.min.x) / 2 - L.x, z = (b.max.z + b.min.z) / 2 - L.z;
        if (Math.abs(x) < 20 && Math.abs(z) < 20 && g.attributes.position.count === 24 && w > 9 && d > 9 && h < 5.5 && Math.max(w / d, d / w) < 2) { LC.st.ledge = (LC.st.ledge || 0) + 1; if (w < 50) return; /* roof blocks of the square kind */ const y = (b.max.y + b.min.y) / 2; g = new THREE.CylinderGeometry(36.6, 36.6, h, 3, 1).rotateY(Math.PI / 3).translate(L.x, y, L.z); colorize(g, new THREE.Color('#5e4c3d')); } }
      return add.call(this, g, m); }; try { return f.apply(this, arguments); } finally { bt.add = add; } })(lmBuildAll);

  /* ---------- HOUSE ---------- */
  if (use('house')) {
    /* towers and houses: one size of brick, and the rain streaks of the towers down to a third: a judge took them for a smeared photo */
    { const a = C.normal_fragment_maps.indexOf('#ifdef RW_TOWER'), b = C.normal_fragment_maps.indexOf('#endif', a); let t = C.normal_fragment_maps.slice(a, b); if (a < 0 || t.split('vec2(1.92,.96)').length !== 3) throw Error('live city: the towers have changed'); t = swap(t.split('vec2(1.92,.96)').join('vec2(2.88,1.2)').split('floor(q.y/.96)').join('floor(q.y/1.2)'), 'uRW[2]*.42*smoothstep(.45,.72,run)', 'uRW[2]*.15*smoothstep(.45,.72,run)'); C.normal_fragment_maps = C.normal_fragment_maps.slice(0, a) + t + C.normal_fragment_maps.slice(b); }
    C.normal_fragment_maps += `
#ifdef LC_HOUSE
{ vec3 up=(vec4(normal,0.)*viewMatrix).xyz,W=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,c=diffuseColor.rgb; float hi=max(c.r,max(c.g,c.b));
  
  #ifdef USE_EMISSIVEMAP
  float pane=step(.25,max(texture2D(emissiveMap,vEmissiveMapUv).r,texture2D(emissiveMap,vEmissiveMapUv).g));
  #else
  float pane=0.;   /* the far houses are one body with painted corners: no list of panes */
  #endif
  vec3 stone=vec3(.300,.215,.150);
  #ifdef USE_EMISSIVEMAP
  float LCK=1.;
  #else
  float LCK=mix(.35,1.,smoothstep(.10,.30,hi)); stone*=LCK;
  #endif
 
  if(abs(up.y)<.5){ vec2 t=normalize(vec2(up.z,-up.x)),q=vec2(dot(W.xz,t),W.y),w=max(fwidth(q)*1.3,vec2(.004)),g=q/vec2(2.88,1.2); g.x+=.5*mod(floor(g.y),2.); vec2 i=floor(g),e=fract(g); float near=smoothstep(.55,.14,max(w.x,w.y)),h=fmH(i);
    vec3 wall=mix(stone,c/max(hi,.05)*LCK*mix(.24,.44,smoothstep(.1,.8,hi)),.86); wall*=mix(1.,.80+.36*h,smoothstep(1.3,.3,w.y)); vec2 j=smoothstep(vec2(.045,.09)+w/vec2(2.88,1.2),vec2(.0),min(e,1.-e)); float jo=max(j.x,j.y)*near; wall*=1.-.55*jo;
    float run=fmN(vec2(q.x*1.1,q.y*.045))*.6+fmN(vec2(q.x*3.1,q.y*.10+5.))*.4; wall*=1.-.16*smoothstep(.45,.72,run); wall*=.90+.20*fmN(q*.07+9.); wall=mix(wall,wall*1.45+.02,smoothstep(.70,.80,fmN(q*vec2(.9,1.3)+23.))*near*.5);
    vec3 V=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz),R=reflect(V,up); vec3 glass=mix(vec3(.10,.058,.034),vec3(.012,.024,.055),smoothstep(-.05,.45,R.y))*(.5+.8*fmN(q*.4));
    diffuseColor.rgb=mix(wall,glass,pane); roughnessFactor=mix(mix(.88,.70,h),.12,pane); metalnessFactor=0.; normal=normalize(normal+(viewMatrix*vec4(vec3(t.x,0.,t.y)*(fmH(i+5.)-.5)*.16+vec3(0.,(e.y>.5?1.:-1.)*j.y*.55,0.),0.)).xyz*near*(1.-pane)); }
  else { diffuseColor.rgb=mix(stone*.75,c,.30)*(.6+.6*fmN(W.xz*.5))*(.8+.4*fmN(W.xz*3.1)); roughnessFactor=.92; } }
#endif`;
    const done = new WeakSet(), look = () => { if (CID !== 'fra') return; scene.traverse(o => { const far = o.isMesh && 'wbLod' in o.userData; if (!far && !(o.isInstancedMesh && 'ks' in o.userData)) return; const m = o.material; if (m && !done.has(m) && m.isMeshStandardMaterial && (far || m.map && m.emissiveMap) && !(HUB.BM && Object.values(HUB.BM).includes(m))) { done.add(m); m.defines = Object.assign(m.defines || {}, { LC_HOUSE: '' }); m.needsUpdate = true; LC.st[far ? 'far' : 'house'] = (LC.st[far ? 'far' : 'house'] || 0) + 1; } }); }; LC.houses = look;
    ldPrewarm = (f => function () { try { look(); } catch (e) { bad(e); } return f.apply(this, arguments); })(ldPrewarm);
  }

  /* a few street trees came from an older set: stacked green steps. They get the plane tree of this file at their own height */
  let swapped = false; const steps = () => { const A = window.__as && __as.A, V = A && A.V && A.V.plane; if (swapped || !V || !HUB.grp || !use('leaf')) return; swapped = true; scene.traverse(o => { if (o.name !== 'a2_plane') return; const g = V.gm.clone(); g.computeBoundingBox(); const k = 6.2 / g.boundingBox.max.y; g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g; o.material = A.mat; }); };

  /* ---------- BIRDS ---------- */
  LV_birdStep = (f => function () { const r = f.apply(this, arguments), B = LV.birds; if (!LC.on.birds || !B || !B.real) return r; const b = B.b.instanceMatrix.array, w = B.w.instanceMatrix.array;
    for (const F of B.fl) if (F.on) { const s = F.gull ? .62 : .46, fold = F.st === 0 ? .20 : 1; for (const { k } of F.b) { const o = k * 16; for (let i = 0; i < 11; i++) { b[o + i] *= s; w[o + i] *= s * (i < 3 ? fold : 1); } for (let i = 12; i < 15; i++) w[o + i] = b[o + i]; } } return r; })(LV_birdStep);

  /* ---------- MARKS ---------- */
  const TONE = new THREE.Color(), arches = new Map(), archOf = col => { let g = arches.get(col); if (g) return g; const L = [], put = (w, h, d, x, y, z, c, a = 0) => { const q = cbox(w, h, d, 0, 0, 0, c); q.rotateZ(a); q.translate(x, y, z); L.push(q); };
    for (const s of [-1, 1]) { put(2.4, .7, 2.2, s * 7, .35, 0, '#77716a'); for (let i = 0; i < 4; i++) put(1.25, 1.0, 1.25, s * 7, 1.2 + i, 0, i % 2 ? '#e9e2d0' : col); } const n = 15; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI; put(1.15, 1.42, 1.15, Math.cos(a) * 7, 4.7 + Math.sin(a) * 5.4, 0, i % 2 ? '#e9e2d0' : col, a); if (i % 2 === 0) put(.34, .34, 1.4, Math.cos(a) * 7, 4.7 + Math.sin(a) * 5.4, 0, '#fff2c8', a); }
    g = mergeG(L); arches.set(col, g); return g; };
  const brick = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }); brick.defines = Object.assign(brick.defines || {}, { RW_PIECE: '' });
  let marked = null; const marks = () => { if (!RO.marks || marked === RO.marks && RO.marks.n89 === RO.marks.length) return; marked = RO.marks; RO.marks.n89 = RO.marks.length;
    for (const m of RO.marks) { if (m.kind !== 'otg' || !m.ring || !m.ring.isMesh || m.arch89) continue; const a = m.arch89 = new THREE.Mesh(archOf(m.col), brick); a.rotation.y = m.h; { const c = Math.cos(m.h) * 7, t = Math.sin(m.h) * 7, at = (x, z) => groundAt(x, z, m.g.position.y + 4), l = at(m.x - c, m.z + t), r = at(m.x + c, m.z - t); a.rotation.order = 'YZX'; a.rotation.z = Math.atan2(r - l, 14); a.position.y = (l + r) / 2 - m.g.position.y; }   /* both feet on a slope */ a.castShadow = true; m.g.add(a); m.ring.removeFromParent(); m.pane.removeFromParent(); /* the game goes on turning m.ring, out of sight */ }
    RO.grp.traverse(o => { const m = o.isMesh && o.geometry.type === 'TorusGeometry' && o.material; if (!m || !m.isMeshBasicMaterial) return; const k = Math.max(m.color.r, m.color.g, m.color.b); if (k > .8) m.color.multiplyScalar(.8 / k); }); };

  /* ---------- PAINT ---------- */
  if (use('paint')) { const FC = FILM.cars, U = { tLCs: SKYU.tReal, uLCt: SKYU.uTop, uLCm: SKYU.uMid, uLCh: SKYU.uHor };
    FC.fp += '\nuniform sampler2D tLCs; uniform vec3 uLCt,uLCm,uLCh;\n';
    FC.fm = swap(FC.fm, 'totalEmissiveRadiance+=mix(lo,hi,sk)*F*fcCoat*clamp(fcKeep,0.,1.)*uRX[8]*mix(.75,.30,smoothstep(.6,.95,(vec4(normal,0.)*viewMatrix).y));', `if(fcCoat>.5){ /* each panel is a little round, so the horizon runs across it */
      vec3 gn=normalize(vNormal)*(gl_FrontFacing?1.:-1.),un=(vec4(gn,0.)*viewMatrix).xyz; /* the clean face, not its scratches: they broke the mirror into noise */ float flat_=vFH.y>0.?clamp(vFP.y/max(vFH.y,.05),-1.,1.):0.; vec3 nn=normalize(gn+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(1.-abs(un.y))*(.12+.30*flat_)); vec3 Q=(vec4(reflect(-V,nn),0.)*viewMatrix).xyz; vec3 P=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
      vec4 k=texture2D(tLCs,vec2(atan(Q.z,Q.x)*.15915494+.5,max(Q.y,.002))); vec3 sky=mix(uLCh*1.25,mix(uLCm,uLCt,smoothstep(.25,.9,Q.y)),smoothstep(.0,.34,Q.y)); sky=mix(sky,uLCh*1.5+.12,max(k.r*.7,k.g*.8));
      vec2 g=P.xz+Q.xz*min(1.2/max(-Q.y,.01),60.); vec3 road=(hemisphereLights[0].groundColor*.10+uLCh*.12)*(.45+.9*fmN(g*.9))*mix(.55,1.5,smoothstep(-.5,-.04,Q.y)); float az=atan(Q.z,Q.x),roofs=.05+.13*fmH(vec2(floor(az*9.),3.)); vec3 far=mix(uLCh*.16,uLCm*.10,.5);
      vec3 m=mix(road,far,smoothstep(-.035,-.015,Q.y)); m=mix(m,sky,smoothstep(roofs-.01,roofs+.012,Q.y)); sky=mix(vec3(dot(sky,vec3(.3,.59,.11))),sky,.45)*vec3(1.08,1.,.92); m=mix(m,sky,smoothstep(roofs-.01,roofs+.012,Q.y)); float f=.26+.74*pow(1.-max(dot(V,nn),0.),4.); f*=clamp(.65+.35*fcKeep,0.,1.)*uRX[8]*(1.-.20*smoothstep(.7,.95,un.y)); diffuseColor.rgb*=1.-.75*f; totalEmissiveRadiance+=m*f*1.25; }`);
    const done = new WeakSet(), skin = m => { if (!m || done.has(m) || !m.isMeshStandardMaterial) return m; done.add(m); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); Object.assign(sh.uniforms, U); }; m.customProgramCacheKey = function () { return k.call(this) + '|city'; }; m.needsUpdate = true; return m; };
    FC.patch = (f => function (m) { const had = m && FC.U.has(m), r = f.apply(this, arguments); return had ? r : skin(r); })(FC.patch);
    FC.own = (f => function (m) { const c = f.apply(this, arguments); if (done.has(m)) done.add(c); else skin(c); return c; })(FC.own); for (const m of FC.mats) skin(m); }

  /* the gate ring of an event was one flat colour: blocks in turn coloured and pale, a joint between them, lit by the sun of the hour */
  OG_meshes = (f => function () { const r = f.apply(this, arguments), m = OG.imE.material, b = m.onBeforeCompile; m.onBeforeCompile = function (sh, R) { b.call(this, sh, R); sh.uniforms.uLCsun = { value: FILM.light.sun }; sh.vertexShader = 'varying vec3 vLn;varying vec2 vLu;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLn=mat3(modelMatrix)*mat3(instanceMatrix)*normal;vLu=uv;');
      sh.fragmentShader = 'varying vec3 vLn;varying vec2 vLu;uniform vec3 uLCsun;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float lu=vLu.x*20.,lj=smoothstep(.0,.07,min(fract(lu),1.-fract(lu)));outgoingLight=mix(outgoingLight,vec3(.82,.76,.64),step(.5,fract(lu*.5)));outgoingLight*=mix(.35,1.,lj)*(vec3(.34,.33,.42)+vec3(1.,.82,.60)*max(dot(normalize(vLn),uLCsun),0.));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'lc gate'; return r; })(OG_meshes);
  /* phones leave out houses beyond TUNE.wbLodRt (900 m), but not the roofs of the tall ones: they stood in the sky as triangles */
  let roofs = false; const caps = () => { if (roofs || !(TUNE.wbLodRt > 0) || !HUB.grp) return; for (const o of HUB.grp.children) if (o.isInstancedMesh && o.userData.cv && o.material.emissive && o.material.emissive.getHex() === 0x223344) { roofs = true; const m = o.material; if (m.defines && 'LC_CAP' in m.defines) continue; m.defines = Object.assign(m.defines || {}, { LC_CAP: (TUNE.wbLodRt - 100).toFixed(1) }); m.needsUpdate = true; } };
  C.project_vertex += '\n#if defined( LC_CAP ) && defined( USE_INSTANCING )\nif(distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz)>LC_CAP)gl_Position=vec4(2.,2.,2.,1.);\n#endif';

  /* lit arrows were 3.4 times white: with the glow of a computer they flooded the evening */
  C.normal_fragment_maps = swap(C.normal_fragment_maps, 'vec3(3.4,1.75,.22)*uRW[12]', 'vec3(.85,.45,.05)*uRW[12]');
  /* a dark wall of 84-real-world.js on the very place of a tree: its crown came through the plates. There the wall stays away */
  let filled = -1; const clear = () => { const w = FILM.world.im && FILM.world.im.high; if (!w || !HUB.pgrid || w.instanceMatrix.version === filled) return; const a = w.instanceMatrix.array; let n = 0;
    for (let i = 0; i < w.count; i++) { const o = i * 16, x = a[o + 12], z = a[o + 14], kx = Math.floor(x / 16), kz = Math.floor(z / 16); let hit = false; for (let p = -1; p < 2 && !hit; p++) for (let q = -1; q < 2 && !hit; q++) hit = (HUB.pgrid.get((kx + p) * 10000 + kz + q) || []).some(t => /^tree/.test(t.t) && Math.hypot(t.x - x, t.z - z) < 5.2); if (hit) { a.fill(0, o, o + 15); n++; } }
    if (n) w.instanceMatrix.needsUpdate = true; filled = w.instanceMatrix.version; LC.st.walls = n; };

  /* 160 flying cars of the game's first days, bare boxes with a shining plate: over this city they were stray chips in the sky */
  let air = null; const chips = on => { if (!air) { air = []; for (const o of scene.children) if (o.isInstancedMesh && o.instanceMatrix.count === 160 && o.geometry.type === 'BoxGeometry' && /^3(\.1)?,/.test(Object.values(o.geometry.parameters).join())) air.push(o); LC.st.air = air.length; } for (const o of air) if (o.visible === on) o.visible = !on; };

  let ask = 0;
  /* ---------- SHADE under the tyres: one draw call, flat soft spots that lie on the ground ---------- */
  const MAX = 180, spot = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -24, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 v;varying float f;void main(){v=uv*2.-1.;vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);f=smoothstep(90.,50.,-p.z);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;void main(){float d=length(v);gl_FragColor=vec4(vec3(.93,.92,.88)*(1.-pow(d,3.))*step(d,1.)*f,1.);}' }), MAX);
  spot.frustumCulled = false; spot.renderOrder = 1; spot.name = 'lc_contact'; spot.raycast = () => { }; spot.userData.keep = 1; spot.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const A = new THREE.Vector3(), M = new THREE.Matrix4(), Z = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let count = 0;
  const lay = (m, x, y, z, a, b, up) => { if (count >= MAX) return; X.setFromMatrixColumn(m, 0); Y.setFromMatrixColumn(m, 1); Z.setFromMatrixColumn(m, 2); A.set(x, y, z).applyMatrix4(m); if (up !== undefined) { if (A.y - up > .6) return; A.y = up; } A.y += .05; X.multiplyScalar(a); Z.multiplyScalar(b); Y.normalize(); M.makeBasis(X, Y, Z).setPosition(A); spot.setMatrixAt(count++, M); };
  const shade = () => { count = 0; const ud = pl && pl.mesh && pl.mesh.userData; if (LC.on.shade && ud && pl.mesh.visible && (pl.boatK || 0) < .5) { let bx = 0, bz = 0, bm = null, by = 0;
        for (const w of ud.gbM || []) if (w.userData.r && w.visible && w.parent) { bx = Math.max(bx, Math.abs(w.position.x)); bz = Math.max(bz, Math.abs(w.position.z)); bm = w.parent.matrixWorld; by = Math.max(by, w.userData.r); w.parent.updateWorldMatrix(true, false); const p = w.position, r = w.userData.r, m = w.parent.matrixWorld; A.copy(p).applyMatrix4(m); lay(m, p.x, p.y - r, p.z, r * 1.0, r * 1.75, groundAt(A.x, A.z, A.y + 1)); }
        if (bm) { A.set(0, by, 0).applyMatrix4(bm); lay(bm, 0, 0, 0, bx * 1.05, bz * 1.15, groundAt(A.x, A.z, A.y + 1)); } }
      if (LC.on.shade) for (const im of HUB.cim || []) { if (FILM.cars.kind.get(im.material) !== 1 || !im.visible) continue; const g = im.geometry; let b = g.boundingBox; if (!b) { if (!g.attributes.position.array) continue; g.computeBoundingBox(); b = g.boundingBox; } const a = im.instanceMatrix.array, r = (b.max.y - b.min.y) / 2;
        for (let i = 0; i < im.count; i++) { const o = i * 16; if (!a[o] && !a[o + 2] || Math.hypot(a[o + 12] - RO.x, a[o + 14] - RO.z) > 85) continue; im.getMatrixAt(i, HM); for (const x of [b.min.x + r * .35, b.max.x - r * .35]) for (const z of [b.min.z + r, b.max.z - r]) lay(HM, x, b.min.y, z, r * 1.0, r * 1.6); } }
      spot.count = count; spot.visible = count > 0; spot.instanceMatrix.needsUpdate = true; LC.st.spots = count; }, HM = new THREE.Matrix4();

  composer.render = (f => function () { try { const on = state === 'roam' && RO.on && !!HUB.grp && HUB.grp.visible; chips(on && CID === 'fra'); if (on) { if (spot.parent !== scene) scene.add(spot); if (LC.on.marks) marks(); steps(); caps(); clear(); if (LC.houses && !LC.st.far && ask < 7200 && !(ask++ % 60)) LC.houses(); /* the far houses are joined some time after the loading, on a computer later than on a phone */ shade(); } else spot.visible = false; } catch (e) { spot.visible = false; bad(e); } return f.apply(this, arguments); })(composer.render);
}
