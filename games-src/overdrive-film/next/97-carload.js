/* CARLOAD (28 Dec, the owner's iPhone: no own car at all). Real cause: 128 cars of the garage are made of bricks from a file of their own (models/*.js).
   After a restart nobody asked for that file before the car was built: GB_dims met an unknown brick, threw, and the whole car stayed empty.
   Now: ask for it at the start, wait for it before the city is built, and build the car again if it still comes late. */
const carMiss = () => LD_probe(() => gbTeam(TEAMS[teamIdx], gbBuild()).gbB), carFile = () => { const m = carMiss(); return m.length ? LD_need(m) : Promise.resolve(); };
try { carFile(); } catch (e) { console.warn('car file', e); }
roamLoad = (f => async function () { try { await Promise.race([carFile(), new Promise(r => setTimeout(r, 15000))]); } catch (e) { console.warn('car file', e); } return f.apply(this, arguments); })(roamLoad);
shipMesh = (f => function (team) { const B = team && team.gbB, m = B ? LD_brMiss(B) : []; if (!m.length) return f.apply(this, arguments);
  // not here yet: the standard car drives until the file has arrived
  const g = f.call(this, Object.assign({}, team, { gbB: CR_DEF(), gbP: true }));
  LD_need(m).then(() => { if (LD_brMiss(B).length) return; try { GB_attach(g, B, team.gbF, true, team.gbP); if (team.gbP) CR_attachV(g); SC_ship(g, pl && pl.mesh === g); } catch (e) { console.warn('GB late', e); } }); return g; })(shipMesh);
