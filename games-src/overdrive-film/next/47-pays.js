/* PAYS: every skill pays at once and says so: slide, inside line, clean landing, slipstream, box. One sign for all of them: a green line "INSIDE LINE +18 km/h" and the speed box turns green. `?pays=0` = without this file.
   Track races of cars, my car only: the rivals have their own tow and tank (32-rivals.js). The push itself is RD.go in 39-race-drive.js, the words are RD.words there. What each one is worth in seconds a lap: fun-skill.cjs. Report: proof/game/REPORT-fun.md */
if (FILM.rd && FILM.touch && !/[?&]pays=0/.test(location.search)) {
  const RD = FILM.rd, PY = FILM.pays = { line: [.1, .8], tow: [.18, 1.2], hit: [.2, 1.3], turbo: [.3, 2], hold: .8 }, B = { sg: 0, in: false, hurt: -9, top: 0 }; let tow = 0, wait = 0, blocked = 0;
  /* the wake of the last kilometre was as wide as the road and pulled everybody along, whoever did nothing too: one has to get behind the car now */ Object.assign(FILM.touch.sprint, { wide: 3, cone: .045 });
  const go = (k, why) => RD.go(pl, PY[k][0], PY[k][1], why || k);
  /* a bend counts from 1/220 on; the inside is the strip of kerb plates there. A wall in the same bend takes the prize away */
  function line(s) { const k = kAt(TD, s.dist), sg = Math.abs(k) > 1 / 220 ? Math.sign(k) : 0; if (s.air || s.dead > 0) { B.sg = 0; return; }
    if (sg && sg !== B.sg) { end(s); B.sg = sg; B.in = false; B.at = raceT; } if (B.sg) { const E = R15_b(s, s.x); if ((B.sg > 0 ? E[1] - s.x : s.x + -E[0]) < 5.2 && s.sf !== 2) B.in = true; if (!sg && Math.abs(k) < 1 / 400) end(s); } }
  function end(s) { if (B.sg && B.in && !((s.wlT ?? -9) > B.at) && s.v > s.stats.top0 * .5 && !s.hbDir) go('line'); B.sg = 0; }
  /* .8 s right behind a car, then the air throws me forward: I have to go round it */
  function slip(s) { if (raceT < wait) return; tow = clamp(tow + (s.tow ? H : -H * 2), 0, 1); if (tow > PY.hold) { tow = 0; wait = raceT + 3; go('tow'); } }
  stepSim = (f => function () { const r = f.apply(this, arguments); if (state === 'race' && RD.on() && pl && !pl.finished) { line(pl); slip(pl); const n = FILM.boxes ? FILM.boxes.n.blocked : 0; if (n > blocked) go('hit', 'block'); blocked = n; } return r; })(stepSim);
  useItem = (f => function (s) { const k = s.item, r = f.apply(this, arguments); if (s === pl && RD.on() && state === 'race' && k === 'turbo' && !s.item) go('turbo'); return r; })(useItem);
  hitShip = (f => function (s, dmg, slow, spin, by) { const h = s.hull, r = f.apply(this, arguments); if (by === pl && s !== pl && RD.on() && state === 'race' && s.hull < h && raceT > (PY.hitAt || 0)) { PY.hitAt = raceT + .5; go('hit'); } return r; })(hitShip);
  startRace = (f => function () { tow = wait = PY.hitAt = B.sg = 0; blocked = FILM.boxes ? FILM.boxes.n.blocked : 0; return f.apply(this, arguments); })(startRace);
}
