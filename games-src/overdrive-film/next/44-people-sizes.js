/* PEOPLE AND SIZES. `?who=0` = without this file, `?sizes=0` = without the sizes only, `?folk=0` = without the new people only.
   SIZES  one scale: a grown person is 1.80 m. The city is in metres. The circuits are 1.44 times as large (a car of 4.45 m is 6.4 m there), so a person there is 2.59 m.
          Before: my driver 1.01 m, somebody on foot 1.80, passers-by 2.70, groups at the road 4.10. The table: node sizes-check.cjs */
if (!/[?&]who=0/.test(location.search)) {
const PS = FILM.people = { h: 1.8, race: 1.44, log: {}, err: null }, bad = e => { if (!PS.err) { PS.err = String(e && e.stack || e); console.error('film people', e); } };
const SIZES = !/[?&]sizes=0/.test(location.search);

/* ---------- SIZES ---------- */
if (SIZES) { FILM.sizes = PS;
  SC_K.ped = PS.h / 4.18;   // the game's passer-by is 4.18 units tall; 80-near.js no longer makes them 1.5 times as large
  /* street things: the factor that brings each to its true height. Radius with it, so that one touches what one sees. Left alone: crates (they stand on each other), what lies within 15 percent */
  const THING = { hydrant: .78, cone: .64, barrier: .69, bench: .78, dumpster: .6, planter: .62, sign: .56, clight: .5, parasol: .62, table: .86, stall: .78, stop: .84, post: .82, container: .46, fence: [1, .82, 1] };
  kmProps = (f => function () { const D = f.apply(this, arguments); try { for (const t in THING) { const d = D[t], k = THING[t]; if (!d || d.psK) continue; d.psK = k; if (!k.length) d.r *= k; for (const g of new Set([d.g, d.gOld, d.gFar])) if (g && !g.userData.psK) { g.scale(...(k.length ? k : [k, k, k])); g.userData.psK = 1; g.computeBoundingBox(); g.computeBoundingSphere(); } } } catch (e) { bad(e); } return D; })(kmProps);
  /* the truck was lower than a car, the van taller than a truck */
  const CAR = { truck: [1.12, 1.9], 'ld:van:v7731_1': [1, .86] };
  buildHubTraffic = (f => function () { const r = f.apply(this, arguments); try { HCAR.forEach((nm, k) => { const S = CAR[nm], im = HUB.cim && HUB.cim[k]; if (!S || !im || im.userData.psK) return; im.userData.psK = 1; for (const q of [im, im.userData.w, im.userData.g]) if (q && q.geometry) q.geometry = q.geometry.clone().scale(S[0], S[1], 1); }); } catch (e) { bad(e); } return r; })(buildHubTraffic);

  /* whoever sits at a wheel: grown about the seat, the hands stay on a wheel that grows with them. Was 1.01 m in the city and 1.49 m on a circuit */
  PS.k = 1.72; const SEAT = GAR_TY + .36 * GAR_K;
  GB_piece = (f => function (t, c, M, L) { if (!/^drv(R|L|LR|N_\w+)?$/.test(t)) return f.apply(this, arguments); const P = GB_PC[t]; if (!P) return;
    const nm = /^drvN_/.test(t) ? t.slice(5) : null, lo = t !== 'drv' && t !== 'drvR'; if (lo && typeof CR_LO !== 'undefined' && CR_LO) return;
    const W = P.w * GB_U, D = P.d * GB_U, col = GB_BC[c] || c, TY = GAR_TY - (lo ? .65 : 0), hip = TY + .36 * GAR_K, tm = [], tl = [], look = nm && PS.looks && PS.looks[nm] || (t === 'drv' || t === 'drvL' ? GB_figGet() : GAR_riv(col)); GAR_fig(look, tm, tl, true, lo); const n = tm.length; GAR_wheel(tm, 0);
    for (const [A, B, w] of [[tm, M, 1], [tl, L, 0]]) A.forEach((g, i) => { if (!(w && i >= n)) g.scale(GAR_K, GAR_K, GAR_K); g.translate(0, -.36 * GAR_K, 0); g.scale(PS.k, PS.k, PS.k); g.translate(0, hip, GAR_TZ + .1); B.push(g); });
    M.push(CR_bb(-W / 2 + .15, W / 2 - .15, 0, Math.max(.12, hip), -D / 2 + .12, D / 2 - .1, CR_K)); M.push(CR_bb(-W / 2 + .1, W / 2 - .1, .25, lo ? 1.7 : 2.3, D / 2 - .22, D / 2 + .04, CR_K)); })(GB_piece);
  /* 84-real-world.js: groups at the road and people on the footbridge stood 4.10 m tall */
  PS.groups = G => { try { const k = PS.h / 4.1; for (let i = 0; i < 5; i++) if (G['g' + i]) G['g' + i].scale(k, k, k); if (G.kerb) G.kerb.scale(1, .5, 1); const a = G.bridge && G.bridge.attributes.position; if (a) for (let i = 0; i < a.count; i++) for (const [x, z] of [[-6, -1.6], [-4.4, -1.7], [6.6, -1.6]]) if (a.getY(i) > 9.2 && Math.hypot(a.getX(i) - x, a.getZ(i) - z) < 1.05) { a.setXYZ(i, x + (a.getX(i) - x) * k, 9.2 + (a.getY(i) - 9.2) * k, z + (a.getZ(i) - z) * k); break; } } catch (e) { bad(e); } };
  /* spectators: the circuits' own (2.1 m) and those of the races through the city, whose blocks 20-track.js swaps for people */
  const tall = (o, to) => { const g = o.geometry; if (g.userData.psK || !o.count) return; g.computeBoundingBox(); const e = o.instanceMatrix.array, h = (g.boundingBox.max.y - g.boundingBox.min.y) * Math.hypot(e[4], e[5], e[6]); if (!(h > .3)) return; g.userData.psK = to / h; g.scale(1, to / h, 1); PS.log[o.name || 'city race crowd'] = [+h.toFixed(2), to]; };
  let W0 = null, R0 = null; PS.crowds = () => { if (WORLD !== W0) { W0 = WORLD; if (W0) W0.traverse(o => { if (o.name === 'tk-man') tall(o, PS.h * PS.race); }); } const r = window.RDS && RDS.g; if (r !== R0) { R0 = r; if (r) r.traverse(o => { if (o.userData.rdT === 'body') tall(o, PS.h); }); } };
}
composer.render = (f => function () { try { if (SIZES) PS.crowds(); if (PS.step) PS.step(); } catch (e) { bad(e); } return f.apply(this, arguments); })(composer.render);
}
