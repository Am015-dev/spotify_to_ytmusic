/* PAYS: every skill pays at once and says so: slide, inside line, clean landing, slipstream, box. One sign for all of them: a green line "INSIDE LINE +18 km/h" and the speed box turns green. `?pays=0` = without this file.
   Track races of cars, my car only: the rivals have their own tow and tank (32-rivals.js). The push itself is RD.go in 39-race-drive.js, the words are RD.words there. What each one is worth in seconds a lap: fun-skill.cjs. Report: proof/game/REPORT-fun.md */
if (FILM.rd && FILM.touch && !/[?&]pays=0/.test(location.search)) {
  const RD = FILM.rd, PY = FILM.pays = { line: [.1, .8], tow: [.25, 1.6], hit: [.25, 1.6], turbo: [.32, 2.4], hold: .6 }, B = { sg: 0, in: false, hurt: -9, top: 0 }; let tow = 0, wait = 0, blocked = 0, had = null;
  /* on the brake, in a slide or at top speed a push shows nothing ("+51 km/h" stood there while the speed fell): then it is a boost for the tank, and says that */
  const go = (k, why = k) => { const s = pl; if (s.hbDir || s.bkA > .1 || s.air || s.stats.top * (1.07 + PY[k][0]) - s.v < 5) { RD.fill(s, RD.cost); RD.pop(`${RD.words[why]} +1 BOOST`, '#5dffb0'); RD.n[why] = (RD.n[why] || 0) + 1; } else RD.go(s, PY[k][0], PY[k][1], why); if (why !== 'block') RD.did(k === 'turbo' ? 'hit' : k); };
  PY.tow01 = () => tow / PY.hold;
  /* a bend counts from 1/220 on; the inside is the strip of kerb plates there. A wall in the same bend takes the prize away */
  function line(s) { const k = kAt(TD, s.dist), sg = Math.abs(k) > 1 / 220 ? Math.sign(k) : 0; if (s.air || s.dead > 0) { B.sg = 0; return; }
    if (sg && sg !== B.sg) { end(s); B.sg = sg; B.in = false; B.at = raceT; } if (B.sg) { const E = R15_b(s, s.x); if ((B.sg > 0 ? E[1] - s.x : s.x + -E[0]) < 5.2 && s.sf !== 2) B.in = true; if (!sg && Math.abs(k) < 1 / 400) end(s); } }
  function end(s) { if (B.sg && B.in && !((s.wlT ?? -9) > B.at) && s.v > s.stats.top0 * .5 && !s.hbDir) go('line'); B.sg = 0; }
  /* .6 s right behind a car, then the air throws me forward: I have to go round it */
  function slip(s) { if (raceT < wait) return; tow = clamp(tow + (s.tow ? H : -H * 2), 0, 1); if (tow > PY.hold) { tow = 0; wait = raceT + 3; go('tow'); } }
  stepSim = (f => function () { const r = f.apply(this, arguments); if (state === 'race' && RD.on() && pl && !pl.finished) { if (pl.item && !had) { /* the box itself is a boost, what is in it comes on top: worth leaving the line for */ RD.did('box'); RD.fill(pl, RD.cost); RD.pop('BOX +1 BOOST', '#5dffb0'); RD.n.box = (RD.n.box || 0) + 1; } had = pl.item; line(pl); slip(pl); const n = FILM.boxes ? FILM.boxes.n.blocked : 0; if (n > blocked) go('hit', 'block'); blocked = n; } return r; })(stepSim);
  useItem = (f => function (s) { const k = s.item, r = f.apply(this, arguments); if (s === pl && RD.on() && state === 'race' && k === 'turbo' && !s.item) go('turbo'); return r; })(useItem);
  hitShip = (f => function (s, dmg, slow, spin, by) { const h = s.hull, r = f.apply(this, arguments); if (by === pl && s !== pl && RD.on() && state === 'race' && s.hull < h && raceT > (PY.hitAt || 0)) { PY.hitAt = raceT + .5; go('hit'); } return r; })(hitShip);
  /* what is in front of me and what it is good for, one line, twice a race at most and never again once it has worked (RD.hint in 39-race-view.js) */
  RD.tips = s => { const near = (p, a, b) => { const d = tdd(p.s, s.dist); return d > a && d < b; }; if (s.air) return ['jump', 'LAND STRAIGHT = 2 BOOSTS']; if (s.item) return ['hit', `TAP ${FILM.boxes && FILM.boxes.KIND[s.item] ? FILM.boxes.KIND[s.item].w : 'THE BOX'} BY THE BRAKE`];
    if (FILM.fun && FILM.fun.P.some(p => p.kind === 'ramp' && near(p, 50, 150))) return ['jump', 'TAKE THE RAMP = 2 BOOSTS']; if (pads.some(p => p.type === 'item' && !(p.cd > 0) && near(p, 40, 130))) return ['box', 'TAKE A BOX = 1 BOOST']; if (ships.some(o => o !== s && !(o.dead > 0) && !o.air && o.dist - s.dist > 8 && o.dist - s.dist < 45 && Math.abs(o.x - s.x) < 7) && Math.abs(kAt(TD, s.dist + 40)) < 1 / 300) return ['tow', 'STAY RIGHT BEHIND A CAR = PUSH'];
    return Math.abs(kAt(TD, s.dist + s.v * .8)) > 1 / 220 && Math.abs(kAt(TD, s.dist)) < 1 / 300 ? ['line', 'TOUCH THE INSIDE KERB = PUSH'] : ['', '']; };
  startRace = (f => function () { tow = wait = PY.hitAt = B.sg = 0; had = null; blocked = FILM.boxes ? FILM.boxes.n.blocked : 0; return f.apply(this, arguments); })(startRace);
}
