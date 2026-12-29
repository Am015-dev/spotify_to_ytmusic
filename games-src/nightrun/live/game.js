/* The new street under the real flight: ?sky=live. Only the city is another one: my ship, foes, shots, pick-ups, hits, rules and camera stay those of ?sky=avenue&shot=1 (film/avenue-game.js), which stays the default.
   First script of the page: it turns ?sky=live into ?sky=avenue&shot=1&live=1, so that every other file finds the switches it knows. The files of the street lie in live/ beside the page and are loaded only with the switch.
   LIVEGAME.load(gl) -> 0 | 1 | -1 | draw(v, met, t, D, L): the street seen from the camera v of the flight, as light in S.b and depth in S.a.d of draw.js | tex() = both and how far the lens is open */
(function () {
  const Q = new URLSearchParams(location.search); if (Q.get('sky') === 'live') { Q.set('sky', 'avenue'); Q.set('shot', '1'); Q.set('live', '1'); history.replaceState(null, '', '?' + Q + location.hash); }
  if (Q.get('live') !== '1' || Q.get('sky') !== 'avenue' || !Q.get('shot')) return;
  // START: the flight begins in the lighter street of ?sky=avenue, at once. This one is built behind it: numbers in worker.js, the card in slices of a few ms between two pictures (rest), phone pictures in half size (s/). avenue-game.js changes over when up = 1
  const DIR = 'live/', FILES = ['world', 'surf-scan', 'surf', 'things', 'light', 'draw', 'cars', 'traffic'], phone = Math.min(screen.width, screen.height) < 700, L = window.LIVE = { DIR, GROUND: 'scan-ground/', SMALL: phone }; let up = 0, w = null, card = null, read = null, t0 = 0;
  const script = f => new Promise((ok, no) => { const s = document.createElement('script'); s.async = false; s.src = DIR + f + '.js'; s.onload = ok; s.onerror = () => no(Error('live street: ' + f + '.js')); document.head.append(s); });
  const busy = () => window.AVENUE && AVENUE.run, foot = () => typeof FOOT !== 'undefined' && FOOT.on;
  const numbers = () => new Promise((ok, no) => { const k = new Worker(DIR + 'worker.js' + location.search); k.onmessage = e => { k.terminate(); e.data.bad ? no(Error(e.data.bad)) : ok(e.data); }; k.onerror = e => { k.terminate(); no(Error(e.message || 'worker')); }; k.postMessage(0); });
  const build = async gl => {
    const rest = (again, wait) => { if (!wait && performance.now() - t0 < (busy() ? 4 : 24)) return; return new Promise((ok, no) => { const go = () => { if (card !== gl || gl.isContextLost()) return no(Error('another card')); if (foot()) return setTimeout(go, 300); t0 = performance.now(); if (again) again(); ok(); }; setTimeout(go, busy() ? 14 : 4); }); };   // on foot the card is lent to the other street
    await (read = read || Promise.all(FILES.map(script))); w = await numbers().catch(async e => { console.warn('live street without a worker: ' + e.message); const q = L.world(); await L.things(q); return q; }); await rest(null, true);
    const surf = await L.surf(gl, { n: phone ? 432 : 640, rest }); await rest(null, true); const light = await L.light(gl, w, DIR, rest); await rest(null, true); await L.cars(gl, DIR, phone ? 768 : 1024, rest); await rest(null, true); await L.start(gl, w, surf, light, { scale: .6, samples: phone ? 2 : 4, rest }); await rest(null, true); up = 1; };
  const START = 517;   // metres: the flight begins in the street of signs, past its walkway
  const flip = a => [a[0], a[1], -a[2]];
  window.LIVEGAME = { on: true, load: gl => { if (card !== gl) { card = gl; up = 0; build(gl).catch(e => { if (card === gl) { up = -1; console.warn('live street: ' + e.message); } }); } return up; }, ready: () => up === 1,   // 0 = being built, 1 = ready, -1 = not possible here, the lighter street stays
    draw: (v, met, t, D, hulls, k, bd = 0) => { met += START; const S = L.S, P2 = w.len * 2, off = Math.floor(met / P2) * P2, z0 = met - off, live = p => [p[0], p[1], z0 - p[2]]; S.k = k; L.rebind();
      // the four strongest lights of the fight fall on road and walls: engine, shots, fire
      const lamps = D.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3]).slice(0, 4).map(([p, c, q, r]) => ({ p: live(p), c: c.map(x => x * q * 26), r: r * 3.2 })), my = hulls.find(a => a.a.me);
      if (my) { const p = live(my.p); lamps.splice(3, 1); lamps.unshift({ p: [p[0], p[1] - 2, p[2] - 7], c: [140, 66, 26], r: 46 }); }   // the fire of my engines always falls on the road and on the cars under it
      const eye = live(v.eye), f = flip(v.fw), cars = L.traffic(w, met, t, met - v.eye[2], false); for (const o of cars.list) o.m[14] -= off;
      const lines = cars.lines.map(l => ({ ...l, a: [l.a[0], l.a[1], l.a[2] - off], b: [l.b[0], l.b[1], l.b[2] - off] }));
      L.draw({ eye, at: eye.map((x, i) => x + f[i]), up: flip(v.up), fov: Math.atan(v.ty) * 360 / Math.PI, t, lamps, lines, cars: cars.list, only: true, bend: [bd, 150], haze: .6 }, hulls.map(a => ({ m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...live(a.p), 1], me: a.a.me, kind: '', size: a.m.len * a.z * .5 }))); },
    // the colour the signs beside my ship throw on its left and on its right side; k = the painted stretch of the old avenue, keeps a little of it where no sign stands
    side: (d, k) => { const S = L.S, x = S.hero[0], c = k.map(v => v * .3); for (let i = 0; i < 4; i++) if ((S.np[i * 4] - x) * d > 0) for (let j = 0; j < 3; j++) c[j] += S.nc[i * 4 + j] * .5; const r = c[0]; if (r > c[2] && c[1] < r * .4) { const pink = c[2] > r * .32; c[1] = r * (pink ? .24 : .44); if (pink) { c[2] = r; c[0] = r * .5; } } /* no red here either, see KEEP in avenue-game.js */ const m = Math.max(...c, .01), own = q => { let s = .02; for (let i = 0; i < 4; i++) if ((S.np[i * 4] - x) * q > 0) s += Math.max(S.nc[i * 4], S.nc[i * 4 + 1], S.nc[i * 4 + 2]); return s; }, n = Math.min(1.5, 1.15 * Math.sqrt(m)) * (.20 + .95 * own(d) / (own(d) + own(-d))); return c.map(v => (v / m * .55 + .45) * n);   // not quite half white: a painted hull is lit by a sign, not dyed; the side of the stronger sign is light, the other one dark
      },
    tex: () => ({ c: L.S.b.t, d: L.S.a.d, ex: L.S.ex }), stat: () => L.S.stat };
})();
