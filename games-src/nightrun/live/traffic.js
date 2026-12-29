/* Nightrun live: the cars. LIVE.traffic(world, z of the ship, t, z of the eye, air) -> { list: for cam.cars, nearest first, lines: their lamps, near: those that drive }. A pure function of place and second.
   On the road and, with air, in two lanes above it (not in the game: a player takes them for foes), and what is parked at the kerb (world.parked). */
(function () {
  const TAXI = [.46, .24, .02], PAINT = [[.22, .030, .022], [.035, .07, .14], [.075, .035, .028], [.24, .24, .25], [.03, .10, .085], [.035, .035, .04], [.40, .39, .36]], L = window.LIVE;
  const hash = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const mat = (p, s) => new Float32Array([0, 0, s, 0, 0, 1, 0, 0, -s, 0, 0, 0, ...p, 1]);   // nose +x to +z (s = 1) or -z
  const pt = (m, a) => [0, 1, 2].map(i => m[i] * a[0] + m[4 + i] * a[1] + m[8 + i] * a[2] + m[12 + i]);
  L.traffic = (w, Z, t, eyeZ, sky) => { const cars = [], near = [], lines = [];
    for (let i = 0; i < (sky ? 20 : 14); i++) { const air = i >= 14, dir = i % 2 ? 1 : -1, lane = air ? dir * 7.5 : dir * (i % 4 < 2 ? 5.5 : 1.9), row = air ? 20 + i % 2 : i % 4, v = air ? 15 + 6 * hash(row) : 9 + 5 * hash(row + 9), span = 300, z0 = (Math.floor((air ? i - 14 : i) / (air ? 2 : 4)) + hash(i + 40) * .75) * span / (air ? 3 : 4) + hash(row) * 60 + dir * v * t, z = Z - 40 + (((z0 - Z + 40) % span) + span) % span, x = lane + .25 * Math.sin(t * .7 + i), y = air ? 29.5 + 2.5 * hash(i + 3) : .072 - .16 * Math.abs(x) / 11, kind = air ? 2 : [0, 3, 1, 0, 0, 3, 1][i % 7], m = mat([x, y, z], dir);
      const o = { m, kind, paint: kind === 3 ? TAXI : PAINT[i % 7], on: 1 }; cars.push(o); near.push(o); if (z - Z > 245) continue; if (air) for (const s of [-1, 1]) lines.push({ a: pt(m, [-2, .12, s * .92]), b: pt(m, [2, .12, s * .92]), w: .07, c: [.3, 1.5, 2.2] });   // one thin line of light along each sill
      for (const s of [-1, 1]) { const [h, hz, b, bz] = [[2.36, .70, -2.3, .82], [2.5, .8, -2.6, .95], [2.3, .56, -2.25, .74], [2.36, .74, -2.4, 1.02]][kind], q = kind === 1 ? .8 : .62, tail = pt(m, [b, bz, s * q]), head = pt(m, [h, hz, s * q]); if (dir > 0) lines.push({ a: tail, b: tail, w: .55, c: [.16, .008, .004] }); else lines.push({ a: head, b: head, w: .75, c: kind === 2 ? [.05, .045, .035] : [.16, .14, .11] }); } }
    for (let k = Math.floor((Z - 60) / w.len); k <= Math.floor((Z + 260) / w.len); k++) for (const p of w.parked) { const z = k * w.len + p.z; if (z < Z - 60 || z > Z + 175) continue; cars.push({ m: mat([p.x, p.y, z], p.dir > 0 ? 1 : -1), kind: p.kind, paint: p.kind === 3 ? TAXI : PAINT[p.paint], on: 0 }); }
    const far = o => Math.abs(o.m[14] - eyeZ); cars.sort((a, b) => far(a) - far(b)); near.sort((a, b) => far(a) - far(b)); return { list: cars, near, lines }; };
})();
