/* LIVE LAMPS and BRICKS for the free city. `?cityoff=lamps,bricks` = without that part
   LAMPS    7,800 lanterns stood dark at night and lit nothing. The 60 nearest now burn, and the ground round each takes the light: the pool multiplies what lies there (road, leaves, lines), it is no painted disc. A lantern knocked over goes out
   BRICKS   loose pieces shrank away in the air after 1 to 1.5 s: now they fly lower, land on the ground that is there, turn flat and lie for a few seconds */
if (FILM.city) {
  const off = (new URLSearchParams(location.search).get('cityoff') || '').split(','), use = k => !off.includes(k), LL = FILM.city.lamps = { err: null, n: 0 }, MAX = 60;
  const bad = e => { if (!LL.err) { LL.err = String(e && e.stack || e); console.error('film 89-live-lamps', e); } };

  if (use('lamps')) {
    const K = { value: 0 }, own = (geo, vs, fs, blend) => { const im = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial(Object.assign({ uniforms: { uK: K }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: vs, fragmentShader: fs }, blend)), MAX); im.count = 0; im.frustumCulled = false; im.raycast = () => { }; im.userData.keep = 1; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return im; };
    const pool = own(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), 'varying vec2 v;varying float f;void main(){v=uv*2.-1.;vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);f=smoothstep(165.,110.,-p.z);gl_Position=projectionMatrix*p;}',
      'varying vec2 v;varying float f;uniform float uK;void main(){float r=length(v),k=pow(max(0.,1.-r),1.7)*smoothstep(.02,.13,r)+.10*max(0.,1.-r);gl_FragColor=vec4(vec3(5.2,3.3,1.45)*k*f*uK,1.);}', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -18, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    /* the flame: a hot heart and a soft ring round it, always turned to the lens */
    const glow = own(new THREE.PlaneGeometry(2, 2), 'varying vec2 v;varying float f;void main(){v=uv*2.-1.;vec4 p=viewMatrix*vec4(instanceMatrix[3].xyz,1.);f=smoothstep(175.,120.,-p.z);p.xyz+=vec3(position.xy*1.5,.35);gl_Position=projectionMatrix*p;}',
      'varying vec2 v;varying float f;uniform float uK;void main(){float r=length(v);gl_FragColor=vec4((vec3(6.,4.3,2.1)*smoothstep(.20,.10,r)+vec3(.55,.33,.13)*pow(max(0.,1.-r),2.6))*f*uK,1.);}', { blending: THREE.AdditiveBlending });
    pool.name = 'll_pool'; glow.name = 'll_glow'; pool.renderOrder = 1; glow.renderOrder = 3; const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), R = 10; let tick = 0;
    const near = () => { const L = [], kx = Math.floor(RO.x / 16), kz = Math.floor(RO.z / 16), fx = Math.sin(RO.h) * 50, fz = Math.cos(RO.h) * 50; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) for (const p of HUB.pgrid.get((kx + a) * 10000 + kz + b) || []) if (p.t === 'lamp' && p.alive) L.push([Math.hypot(p.x - RO.x - fx, p.z - RO.z - fz), p]);
      L.sort((a, b) => a[0] - b[0]); const n = Math.min(MAX, L.length); for (let i = 0; i < n; i++) { const { x, y, z } = L[i][1], g = (a, b) => groundAt(x + a, z + b, y + 1.5), s = 4, dx = clamp((g(s, 0) - g(-s, 0)) / (2 * s), -.4, .4), dz = clamp((g(0, s) - g(0, -s)) / (2 * s), -.4, .4); X.set(R, dx * R, 0); Z.set(0, dz * R, R); Y.set(-dx, 1, -dz).normalize(); M.makeBasis(X, Y, Z).setPosition(x, y + .12, z); pool.setMatrixAt(i, M); M.makeTranslation(x, y + 6.1, z); glow.setMatrixAt(i, M); }
      pool.count = glow.count = LL.n = n; pool.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true; };
    LL.step = on => { K.value = on ? clamp(((MOOD.lamps || 0) - .15) / .5, 0, 1) : 0; const lit = K.value > 0; if (lit && pool.parent !== scene) scene.add(pool, glow); pool.visible = glow.visible = lit; if (lit && !(tick++ % 20)) near(); };
    composer.render = (f => function () { try { LL.step(state === 'roam' && RO.on && !!HUB.pgrid && !!HUB.grp && HUB.grp.visible); } catch (e) { pool.visible = glow.visible = false; bad(e); } return f.apply(this, arguments); })(composer.render);
  }

  /* the burst when a car changes its shape: 16 blocks as large as a wheel hid the whole car. Half the size, along the ground */
  if (use('bricks')) xfBurst = (f => function () { const r = f.apply(this, arguments), b = XFB[XFB.length - 1]; if (b && state === 'roam') for (const d of b.L) { d.k *= .42; d.v.y *= .45; } return r; })(xfBurst);
  if (use('bricks')) { const E = new THREE.Euler(), Q = new THREE.Quaternion();
    debris = (f => function (at) { const L = DEB && DEB.list, had = L && state === 'roam' ? new Set(L) : null, r = f.apply(this, arguments); if (had) for (const d of L) if (!had.has(d)) { d.v.multiplyScalar(.62); d.life = 4 + Math.random() * 3; d.floor = Math.min(d.p.y, groundAt(d.p.x, d.p.z, d.p.y + .5) + d.s.y * .5); d.lie = 1; } return r; })(debris);
    updDebris = (f => function (dt) { const r = f.apply(this, arguments); if (DEB && state === 'roam') for (const d of DEB.list) if (d.lie) { if (d.p.y > d.floor + .3) { d.floor = Math.min(d.p.y, groundAt(d.p.x, d.p.z, d.p.y + .5) + d.s.y * .5); continue; } /* on the ground: it turns on to its flat side and stops */ E.setFromQuaternion(d.q, 'YXZ'); E.x = E.z = 0; d.q.slerp(Q.setFromEuler(E), Math.min(1, dt * 9)); d.w.multiplyScalar(Math.max(0, 1 - dt * 6)); d.v.x *= 1 - dt * 3; d.v.z *= 1 - dt * 3; } return r; })(updDebris); }
}
