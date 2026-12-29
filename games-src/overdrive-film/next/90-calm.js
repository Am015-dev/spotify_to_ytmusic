/* CALM: less beside the road, so that road, cars and next corner are read first. `?calm=0` = without this file.
   No loose leaf blades in the city (one million triangles), rings of places lie small and flat on the road, thicker lamp posts, thicker tyres. Looks only: the game measures none of them. */
if (new URLSearchParams(location.search).get('calm') !== '0') {
  LF.on = false;
  /* lamp: a post one sees from far, lantern in amber. The near lamp of the parts kit has holes between post, lantern and cap (it looked broken in pieces): the same whole lamp near and far */
  LDS.L.p = [[20, 0], [8, 12], [5.5, 152], [9, 166], [11, 188], [16, 189], [11, 197], [0, 200]]; LDS.L.c = [[166, '#30343c'], [190, '#f0a83c'], [999, '#30343c']];
  const post = LDS_lamp(6.57), size = new THREE.Vector3(), flat = new WeakSet(), fat = new WeakSet();
  const mark = new THREE.TorusGeometry(4.5, .3, 6, 40).scale(1, 1, .15);   // the game makes the ring itself pulse, so its shape is changed and not its size
  const ring = o => { if (o.isMesh && o.geometry !== mark && o.geometry.type === 'TorusGeometry' && Math.abs(o.rotation.x - Math.PI / 2) < .01 && o.geometry.parameters.radius >= 7 && !flat.has(o)) { flat.add(o); o.geometry = mark; } };
  /* tyres wider along their own axle, body as it is */
  const tyre = s => { for (const o of s.mesh && s.mesh.userData.gbM || []) { if (!o.userData.r || fat.has(o) || !o.geometry) continue; fat.add(o); o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(size); const a = size.x < size.y ? size.x < size.z ? 'x' : 'z' : size.y < size.z ? 'y' : 'z'; o.scale[a] *= 1.3; } };
  /* what the camera passes from close by never fills the picture: "?" boxes and pieces of the track that lie nearer than the car are left out whole */
  THREE.ShaderChunk.project_vertex += '\n#if defined( CALM_NEAR ) && defined( USE_INSTANCING )\nif(distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition)<CALM_NEAR)gl_Position=vec4(2.,2.,2.,1.);\n#endif';
  const near = (o, r) => { const m = o.material; if (!o.isInstancedMesh || !m.isMeshStandardMaterial || m.defines && 'CALM_NEAR' in m.defines) return; m.defines = Object.assign(m.defines || {}, { CALM_NEAR: r }); m.needsUpdate = true; };
  const isBox = o => { if (!o.isInstancedMesh || !o.material.map || o.name) return false; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.max; return Math.abs(b.x - 1.3) < .01 && Math.abs(b.y - 1.41) < .01; };
  const nears = () => { if (WORLD) WORLD.traverse(o => { if (/^tk-/.test(o.name)) near(o, '6.'); }); for (const o of scene.children) if (isBox(o)) near(o, '8.5'); };
  startRace = (f => function () { const r = f.apply(this, arguments); nears(); return r; })(startRace); nears();
  let next = 0;
  composer.render = (f => function () { const t = performance.now(); for (const m of RO.marks || []) if (m.sp && RO.on) { const d = Math.hypot(m.x - RO.x, m.z - RO.z); m.sp.scale.setScalar(clamp(d * .09, 2.5, 8)); m.sp.position.y = 6; } if (t > next || t < next - 2000) { next = t + 500; if (RO.grp) { RO.grp.traverse(ring); const pads = HUB.grp && HUB.grp.children.find(o => o.name === 'ring'); if (pads && !flat.has(pads)) { flat.add(pads); pads.geometry = pads.geometry.clone(); pads.geometry.computeBoundingBox(); pads.geometry.boundingBox.getSize(size); size.y < size.z ? pads.geometry.scale(.5, .15, .5) : pads.geometry.scale(.5, .5, .15); } const m = window.__as && __as.A && __as.A.nm && __as.A.nm.p_lamp; if (m && m.geometry !== post) { Object.assign(post.userData, m.geometry.userData); m.geometry = post; } } for (const s of ships) tyre(s); } return f.apply(this, arguments); })(composer.render);
}
