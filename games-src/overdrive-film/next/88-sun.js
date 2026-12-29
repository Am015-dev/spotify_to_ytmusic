/* SUN ON TRACKS: the game throws sun shadows in the city only; a race track had none, so its light looked flat. `?sun=0` = without this file.
   Track, houses, stands, trees and boards stand still, so their shadow picture is drawn once and again only after 14 metres: next to no extra drawing. Cars keep their own shadows.
   The sun stands still over a track (in the city it walks with the driver). Only on computers at quality high, like the city. */
if (new URLSearchParams(location.search).get('sun') !== '0') {
  const SU = FILM.sunny = { on: false, az: 0, at: new THREE.Vector3(1e9, 0, 0), half: 85, step: 14, n: 0, world: null }, SM = renderer.shadowMap, sh = moonL.shadow, c = new THREE.Vector3(), d = new THREE.Vector3();
  const want = () => !!WORLD && WORLD.visible && !RO.on && (state === 'race' || state === 'countdown' || state === 'finished') && SET.q === 'high' && !matchMedia('(pointer:coarse)').matches && !SP_S.on && !(MOOD.cloud > .5) && !(FILM.light.night > .9);
  GFX_sunFollow = (f => function () { const r = f.apply(this, arguments); if (!RO.on && WORLD && WORLD.visible) { const k = Math.cos(TUNE.gfxEl) * 700; GFX_SUN[0] = Math.cos(SU.az) * k; GFX_SUN[1] = Math.sin(TUNE.gfxEl) * 700; GFX_SUN[2] = Math.sin(SU.az) * k; } return r; })(GFX_sunFollow);
  /* towers throw none: between them the whole road would lie in the dark. Stands, trees, lamps, arches and boards draw it in stripes */
  const box = new THREE.Box3(), tall = o => { if (/^tk-/.test(o.name)) return false; box.setFromObject(o); return box.max.y - Math.max(box.min.y, 0) > 26; };
  function dress() { SU.world = WORLD; const F = frameAt(TF, 0, mkF()); SU.az = Math.atan2(F.t.z, F.t.x) + 1.05; const cars = new Set(ships.map(s => s.mesh));
    const walk = o => { if (cars.has(o)) return; if (o.isMesh && !/^tk-air/.test(o.name)) { const m = [].concat(o.material)[0]; if (m && m.isMeshStandardMaterial && !m.transparent) { o.receiveShadow = true; o.castShadow = !(m.defines && 'FILM_ROAD' in m.defines) && !tall(o); } } for (const q of o.children) walk(q); }; walk(WORLD); }
  function step() {
    const on = want(); if (on !== SU.on) { SU.on = on; if (on || !RO.on) { SM.enabled = on; moonL.castShadow = on; } SU.at.x = 1e9; if (on) { SM.type = THREE.PCFSoftShadowMap; sh.mapSize.set(2048, 2048); if (sh.map) { sh.map.dispose(); sh.map = null; } const q = sh.camera; q.left = q.bottom = -SU.half; q.right = q.top = SU.half; q.near = 50; q.far = 900; q.updateProjectionMatrix(); sh.bias = -.0006; sh.normalBias = .6; if (!moonL.target.parent) scene.add(moonL.target); } }
    if (!on || !pl) return; SM.autoUpdate = false;   /* the game's own loop switches it on again before each picture */ if (SU.world !== WORLD) dress(); c.copy(pl.mesh.position); camera.getWorldDirection(d); d.y = 0; c.addScaledVector(d.normalize(), 45);
    if (c.distanceTo(SU.at) > SU.step) { SU.at.copy(c); SM.needsUpdate = true; SU.n++; }
    moonL.target.position.copy(SU.at); moonL.position.set(...GFX_SUN).setLength(400).add(SU.at); moonL.target.updateMatrixWorld(); moonL.updateMatrixWorld();
  }
  composer.render = (f => function () { try { step(); } catch (e) { if (!SU.err) console.error('film sun', SU.err = e); } return f.apply(this, arguments); })(composer.render);
}
