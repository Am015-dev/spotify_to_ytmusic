/* SEE MY CAR: in the city nothing that is only drawn stands between camera and car. `?see=0` = without this file. Check: qa/hunt-cover.cjs (before: 2 % of the time covered over 30 %)
   Trees, hedges, bins, signs and flying bricks are pieces of sets (InstancedMesh) that neither the wall grid nor FC_step of the game knows. A piece whose box lies on the line from the camera to the car is not drawn
   while it lies there; its shadow stays. The test runs in the vertex step: no discard (a phone would pay for that in every picture), no camera that jumps. Each shape carries its box as one value (aSeeC, aSeeH).
   What a mission puts there as a single thing gets the same test in script. Houses and walls stay: they stop the camera. */
if (!/[?&]see=0/.test(location.search)) {
  const A = { x: 0, y: 0, z: 0, w: 0 }, B = { x: 0, y: 0, z: 0, w: 0 }, SEE = FILM.see = { A, B, on: true, n: 0, hid: [] }, U = { uSeeA: { value: A }, uSeeB: { value: B } };   // plain objects: three copies vectors for each material, these it shares
  for (const k of ['standard', 'physical', 'lambert', 'phong', 'basic', 'toon']) if (THREE.ShaderLib[k]) Object.assign(THREE.ShaderLib[k].uniforms, U);
  THREE.ShaderChunk.batching_pars_vertex = `#ifdef USE_INSTANCING
uniform vec4 uSeeA,uSeeB; attribute vec3 aSeeC,aSeeH;
/* A.xyz camera, A.w on; B.xyz a little before the car, B.w height of the road there */
bool seeWay(mat4 m){ vec3 L=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)),h=aSeeH*L; if(min(L.x,min(L.y,L.z))<1e-4||max(h.x,max(h.y,h.z))>14.)return false;
  vec3 c=(m*vec4(aSeeC,1.)).xyz-uSeeA.xyz; mat3 R=mat3(m[0].xyz/L.x,m[1].xyz/L.y,m[2].xyz/L.z); if(length(c)>45.||c.y+uSeeA.y+dot(abs(vec3(R[0].y,R[1].y,R[2].y)),h)<uSeeB.w+.35)return false;
  vec3 o=-c*R,d=(uSeeB.xyz-uSeeA.xyz)*R,H=h+.75; d=mix(d,vec3(1e-4),lessThan(abs(d),vec3(1e-4))); vec3 a=(-H-o)/d,b=(H-o)/d,n=min(a,b),f=max(a,b); float t0=max(n.x,max(n.y,n.z)),t1=min(f.x,min(f.y,f.z)); return t0<t1&&t1>0.&&t0<1.; }
#endif
` + THREE.ShaderChunk.batching_pars_vertex;
  THREE.ShaderChunk.project_vertex += `
#ifdef USE_INSTANCING
if(uSeeA.w>.5&&aSeeH.y>.03&&seeWay(modelMatrix*instanceMatrix))gl_Position=vec4(2.,2.,2.,1.);
#endif
`;
  const done = new WeakSet(), one = v => new THREE.InstancedBufferAttribute(new Float32Array([v.x, v.y, v.z]), 3, false, 1e6), c = new THREE.Vector3(), h = new THREE.Vector3();
  const box = g => { if (!g || done.has(g)) return; done.add(g); if (Object.values(g.attributes).some(a => a.isInstancedBufferAttribute) || !g.attributes.position) return; if (!g.boundingBox) { if (!g.attributes.position.array) return; g.computeBoundingBox(); } g.boundingBox.getCenter(c); g.boundingBox.getSize(h).multiplyScalar(.5); if (!isFinite(h.x + h.y + h.z + c.x + c.y + c.z)) return; g.setAttribute('aSeeC', one(c)); g.setAttribute('aSeeH', one(h)); SEE.n++; };
  /* other cars and people are many pieces each: half a man is worse than one in the way */
  SEE.scan = () => { const no = new Set(); for (const im of HUB.cim || []) if (im) for (const q of [im, im.userData.w, im.userData.g]) if (q) no.add(q.geometry); for (const k in HUB.pP || {}) if (HUB.pP[k] && HUB.pP[k].geometry) no.add(HUB.pP[k].geometry); box(XFB_GEO); scene.traverse(o => { if (o.isInstancedMesh && !no.has(o.geometry)) box(o.geometry); }); };
  let next = 0; const bb = new THREE.Box3(), ray = new THREE.Ray(), p = new THREE.Vector3(), q = new THREE.Vector3();
  const back = () => { for (const o of SEE.hid) o.visible = true; SEE.hid.length = 0; };
  function step() { const on = SEE.on && state === 'roam' && RO.on && pl && (!RO.foot || RO.foot === 'car') && !(M1 && M1.cs) && (SET.rcam || 'chase') !== 'high'; back(); A.w = on ? 1 : 0; if (!on) return;
    if (T > next || T < next - 9) { next = T + 2; SEE.scan(); }
    p.copy(camera.position); q.set(RO.x, RO.y + 1, RO.z); const l = p.distanceTo(q); if (l < 3 || l > 40) { A.w = 0; return; } q.lerp(p, 1.8 / l); A.x = p.x; A.y = p.y; A.z = p.z; B.x = q.x; B.y = q.y; B.z = q.z; B.w = RO.y;
    /* single things of a mission */ if (!RO.ch) return; ray.origin.copy(p); ray.direction.copy(q).sub(p); const far = ray.direction.length(); ray.direction.divideScalar(far);
    for (const o of RO.ch.objs || []) { const m = o && o.m; if (!m || !m.visible || m.isInstancedMesh) continue; m.getWorldPosition(c); if (c.distanceTo(p) > far + 9) continue; bb.setFromObject(m); if (bb.isEmpty() || bb.max.y - bb.min.y > 25) continue; bb.expandByScalar(.6); if (ray.intersectBox(bb, h) && h.distanceTo(p) < far) { m.visible = false; SEE.hid.push(m); } } }
  /* after every layer of the camera (36-drive.js works in drawTraffic too, wrapped earlier). A thing hidden here is given back before the next step of the rules */
  drawTraffic = (f => function (dt) { const r = f.apply(this, arguments); if (FILM.rview && FILM.rview.frame && dt > 0) FILM.rview.frame(Math.min(dt, .1)); try { step(); } catch (e) { if (!SEE.err) console.error('film 92-see-car', SEE.err = e); A.w = 0; back(); } return r; })(drawTraffic);
  HIT_dt = (f => function () { back(); return f.apply(this, arguments); })(HIT_dt);
}
