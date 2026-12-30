/* WIDE BENDS: the two wide courses were one round ring (0 to 2 bends a lap that ask for a slide), so a good driver had nothing to be better at. Two S of about 100 m radius after the start, before the first side road; jumps, side roads and cliffs stay where they are. `?wide=0` = without this file */
if (!/[?&]wide=0/.test(location.search)) for (const [id, size] of [['fra_ufer', 15], ['ath_akti', 15]]) {
  const d = TRACK_DEFS.find(t => t.id === id); if (!d || !d.ro) continue; const cut = [1, 2], cp = [];
  d.cp.forEach((p, i) => { cp.push(p); if (!cut.includes(i)) return; const q = d.cp[i + 1], dx = (q[0] - p[0]) * S, dz = (q[2] - p[2]) * S, l = Math.hypot(dx, dz), a = size * (l / 260) ** 2 / S; for (const [u, g] of [[.25, 1], [.75, -1]]) cp.push([p[0] + (q[0] - p[0]) * u - dz / l * a * g, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u + dx / l * a * g, p[3]]); });
  /* side roads, cliffs and the sea are told by the number of a point */ const to = i => i + 2 * cut.filter(c => c < i).length; for (const r of [...d.ro.routes, ...d.ro.cliffs, d.ro.sea]) if (r) { r.a = to(r.a); r.b = to(r.b); }
  d.cp = cp; }
