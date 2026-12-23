// ===================== part 9: the journey "Lantern Four" on the shared map (shell/gx-journey.js) and stage (shell/gx-story.js) =====================
// A stop is a real logbook dive with you, Dag and Sumi, and air for a few tries. Words: journey-story.json. People and things: figures.js. Map: place.js.
// Behind the people: backdrops.js. Difficulty: JOURNEY.md, journey-sim.js.
const CAMP_KEY = 'gns-campaign-lantern-dive', CAMP_OLD = { c1: 1, c2: 2, c3: 5, c4: 9, c5: 10, c6: 11, c7: 20, c8: 22, c9: 28, c10: 32 };   // where the ten chapters of the old story lie on the way down
UI.camp = null;
function campTanks(def) { def = def || UI.camp; return def ? def.setup.tanks : 0; }
function campIsWon(g) { return !!(g && g.phase === 'over' && g.result && g.result.ok); }
function campMetrics(g) { return { won: campIsWon(g), attempts: LD.tries(g), left: campTanks() - LD.tries(g), flare: g.distress ? 1 : 0, pings: g.pings.filter(p => p.seat === 0).length, myJobs: g.tasks.filter(t => t.owner === 0).length }; }
function campHow(def) { const n = def.setup.tanks; return LD.tries(G) === 1 ? 'big' : LD.tries(G) >= n ? 'close' : ''; }
// how hard: how well Dag and Sumi dive and how many tries the air is good for; an easier game: they play their best, and three more tries
function campLevel(d, l) {
  const q = d.setup.crew[l]; d.setup.mates = q[0]; d.setup.tanks = q[1];
  if (d.easy) { d.setup.mates = 'normal'; d.setup.tanks += 3; }
  d.opponent.aiLevel = l === 'medium' ? 'normal' : l;
}
function campStart(def) {
  const s = def.setup, m = s.mates;
  UI.seed = s.seed != null ? s.seed : null;
  newGame('vs', { camp: def, noGoal: true, np: s.np, kind: 'log', mission: s.mission, plus: s.plus || 0, seats: s.np > 3 ? [3, 2, 0] : [3, 2], lv: [m, m, m, m], level: 'normal', timer: false });
  if (G.np > 3) G.players[3].name = 'Brack';   // the Chief dives with you at the last two stops
  UI.camp = def; UI.coach.level = def.hints && UI.prefs.hints ? 'full' : 'off'; render();
}
function campFinish() { try { GXC.finish(G); } catch (e) { console.error(e); } }
function campOpen() { if (typeof GXC === 'undefined') return; closeRS(); GXC.open(); }
function campOn() { return !!(UI.camp && typeof GXC !== 'undefined' && GXC.active()); }
// result footer inside a stop (called from showResult)
function campResult(box, ok) {
  const left = campTanks() - LD.tries(G), bt = h('div.cbtns');
  if (!ok) box.append(h('p.camair', left > 0 ? 'Air for ' + left + ' more ' + (left === 1 ? 'try.' : 'tries.') : 'No air left. Up to the surface.'));
  if (!ok && left > 0) {
    bt.append(h('button.btn.go', { 'data-a': 'retrysame', type: 'button' }, LD.noJobs(G.mission) ? 'Try again' : 'Try again (same jobs)'));
    if (G.mission.sel !== 'fixed') bt.append(h('button.btn', { 'data-a': 'retrynew', type: 'button' }, 'Try again (new jobs)'));
  }
  bt.append(h('button.btn' + (ok || left <= 0 ? '.go' : '.alt'), { 'data-a': 'campfin', type: 'button' }, ok ? 'Go on' : left > 0 ? 'Give up the dive' : 'Go up'));
  bt.append(h('button.btn.alt', { 'data-a': 'rsclose', type: 'button' }, 'Look at the table'));
  box.append(bt);
}
{ const _ng = newGame; newGame = function (mode, o) { if (!(o && o.camp)) UI.camp = null; return _ng.apply(this, arguments); }; }
function campLine() {
  try { const p = GXC.progress(), ch = window.CAMPAIGN.chapters, k = ch.findIndex(c => !(p.ch[c.id] && p.ch[c.id].beaten)); return k < 0 ? 'All ' + ch.length + ' dives done' : k ? 'Dive ' + (k + 1) + ' of ' + ch.length : ch.length + ' dives, one story'; } catch (e) { return ''; }
}
// a save of the old story keeps its place and what it won: the new stops above the deepest one count as done
function campMigrate() {
  let p = null; try { p = JSON.parse(lsGet(CAMP_KEY)); } catch (e) { } if (!p || !p.ch || p.road) return;
  let far = 0; Object.keys(CAMP_OLD).forEach(k => { if (p.ch[k] && p.ch[k].beaten) far = Math.max(far, CAMP_OLD[k]); });
  window.CAMPAIGN.chapters.slice(0, far).forEach(c => { if (!p.ch[c.id] || !p.ch[c.id].beaten) p.ch[c.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }; });
  p.road = 1; lsSet(CAMP_KEY, JSON.stringify(p));
}
// what grows: a lamp burns at every dive that was won, and I choose the glass of the lamps of the next depth
const GLASS = { amber: ['Amber', '#ffd36a'], rose: ['Rose', '#ff9ea0'], green: ['Green', '#a8ee9a'], blue: ['Blue', '#a6dcff'], violet: ['Violet', '#d9b4ff'], white: ['White', '#fff8e0'] }, GLASS_OF = [['rose', 'green'], ['blue', 'amber'], ['violet', 'white'], ['rose', 'blue']];
function campGlass() { try { return JSON.parse(lsGet('ld_glass')) || []; } catch (e) { return []; } }
function campLit() {
  GXC.load(); const P = GXC.progress().ch, g = campGlass();
  LD_PLACE.lit = { on: window.CAMPAIGN.chapters.map(c => !!(P[c.id] && P[c.id].beaten && !P[c.id].passed)), glass: ['amber'].concat([0, 1, 2, 3].map(i => g[i] || 'amber')).map(k => (GLASS[k] || GLASS.amber)[1]) };
}
function campChoose(def) {
  const i = def.act - 1, g = campGlass(); if (!def.boss || i > 3 || g[i]) return Promise.resolve();
  return new Promise(done => {
    GXJ.map({ at: window.CAMPAIGN.chapters.findIndex(c => c.id === def.id) });
    GXJ.sheet('Glass for the lamps', '<h3>Which glass for the next lamps?</h3><p class="gxj-line">You leave a lamp at every dive, so that you find the way home. The next depth burns in this colour.</p>', GLASS_OF[i].map(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-sec ld-glass'; b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + LD_FIG.lantern(GLASS[k][1]) + '</svg><b>' + GLASS[k][0] + '</b>';
      b.addEventListener('click', () => { g[i] = k; lsSet('ld_glass', JSON.stringify(g)); GXJ.shut(); done(); }); return b;
    }));
  });
}
function campStory() {
  const now = () => GXStory.now ? GXStory.now.id : '', T = {}; LD_FIG.things.forEach(n => { T[n] = { svg: LD_FIG.thing(n) }; });
  GXStory.init({
    story: window.JSTORY, theme: 'ld-story', things: T, figures: who => LD_FIG.actor(who, now()), colours: who => (LD_FIG.WHO[who] || [])[4],
    cast: s => s.foe === 'dag' || s.foe === 'sumi' ? 'dag@20 you@50 sumi@80' : 'dag@14 you@37 sumi@59 ' + s.foe + '@84',
    backdrops: n => { const r = document.querySelector('.gxs-stage').getBoundingClientRect(); return LD_BACK(n, r.width, r.height); }   // drawn for the stage as it is, nothing is cut off
  });
  return GXStory.hooks({ how: campHow });
}
const CAMP_FACE = { brack: 1, bram: 1, dag: 1, echo: 1, lampless: 1, maze: 1, nerea: 1, sumi: 1, undertow: 1 };   // the owner's painted portraits (media/camp-*.webp)
function campFig(c) { const b = LD_FIG.box(c); return { src: LD_FIG.src(c), ar: (b[0] + 4) / (b[1] + 8) }; }
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  campMigrate(); const story = campStory();
  GXC.init({
    game: 'lantern-dive', artBase: 'media/', data: window.CAMPAIGN, startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    journey: {
      wide: LD_PLACE.wide, tall: LD_PLACE.tall, markName: 'shell', done: 'Thirty-two lamps burn, all the way to the sun.', figure: campFig, me: () => campFig('you'),
      face: c => CAMP_FACE[c] ? { src: 'media/camp-' + c + '.webp', ar: 1 } : campFig(c),
      mark: on => '<path d="M12 19L2.500 11Q2 3 7 2.500Q9 .8 12 1.500Q15 .8 17 2.500Q22 3 21.500 11z" fill="' + (on ? '#f7a072' : '#d5cdb8') + '" stroke="' + (on ? '#8a3a1c' : '#8d866f') + '" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 17V4M9.500 15L6.500 5M14.500 15l3 -10" fill="none" stroke="' + (on ? '#8a3a1c' : '#8d866f') + '" stroke-width="1.200" stroke-linecap="round"/>',
      levelSetup: campLevel, whoLine: d => 'You dive with Dag' + (d.setup.np > 3 ? ', Sumi and the Chief. ' : ' and Sumi. ') + (d.setup.mates === 'easy' ? 'They are still learning.' : 'They know their job.'),
      startLine: d => d.setup.tanks > 1 ? 'Air for ' + d.setup.tanks + ' tries.' : 'Air for one try.', lostLine: () => 'The air is gone, the dive is not done. All of you are safe.',
      buttons: () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ld-learn'; b.textContent = 'Learn to play'; b.addEventListener('click', () => { GXC.close(); tutStart(); }); return [b]; },
      beforeStop: story.beforeStop, afterStop: (d, r) => Promise.resolve(story.afterStop(d, r)).then(() => r.won ? campChoose(d) : null).then(campLit, campLit)
    },
    onExit: () => { UI.camp = null; showStart(); },
    scores: g => g.players.map(() => 0), seats: g => g.players.map((p, i) => ({ name: i === 0 ? 'You' : p.name, me: i === 0, ai: p.ai || undefined }))
  });
  const go = GXC.open; GXC.open = function () { campLit(); return go.apply(this, arguments); };
}
campInit();
