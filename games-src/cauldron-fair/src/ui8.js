// ===================== part 8: the journey "The One That Worked" (campaign.json, journey-story.json) on the shared map, stage and save (shell/gx-journey.js, gx-story.js, gx-campaign.js) =====================
// A stop is a normal game with the stop's books, rivals and one rule for everybody (G.rule, engine.js). Map: place.js. People: folk.js. Backdrops: scenes.js. Difficulty: opponent.skill, JOURNEY.md, journey-sim.js.
UI.camp = null;
const CAMP_CHAR = { wynne: 0, odo: 1, tamsin: 2, mirabel: 3, vesper: 2, hask: 0, duke: 2, rat: 0 };      // whose colour a rival has at the table
const CAMP_ME = [3, 2, 1, 0];                                                    // my colour: the first one no rival has
const CAMP_KEY = 'gns-campaign-cauldron', CAMP_OLD = { c1: 1, c2: 2, c3: 5, c4: 6, c5: 8, c6: 10, c7: 11, c8: 13, c9: 16, c10: 20 };   // where the ten chapters of the old story lie on the road
const campCast = seat => UI.camp && UI.started && G && G.players[seat] ? (seat ? [UI.camp.opponent.cast].concat(UI.camp.setup.with || [])[seat - 1] : 'you') : null;   // who sits there
const campHead = (id, size) => '<svg class="camphead" width="' + size + '" height="' + size + '" viewBox="' + (id === 'rat' ? '-4 -2 116 116' : '4 8 116 116') + '" aria-hidden="true">' + FOLK.actor(id).svg('') + '</svg>';
const campFace = id => /^(you|duke|rat)$/.test(id) ? FOLK.src(id) : 'media/camp-' + id + '.webp';   // the painted portrait where there is one
// act 1 teaches with the full coach; later acts have none. The player's own guide setting comes back outside the story.
function campCoach(def) {
  if (def) { if (UI.coachPref == null) UI.coachPref = UI.coach.level; UI.coach.level = def.hints ? 'full' : 'off'; }
  else if (UI.coachPref != null) { UI.coach.level = UI.coachPref; UI.coachPref = null; }
}
function campMetrics(g) {
  const mine = g.hist.filter(x => x.seat === 0), won = g.winner === 0, vp = g.players[0].vp;
  const best = Math.max.apply(null, g.players.slice(1).map(p => p.vp));
  return { won, score: vp, margin: vp - best, winScore: won ? vp : 0, booms: mine.filter(x => x.boom).length,
    best: mine.reduce((a, x) => Math.max(a, x.space || 0), 0), bought: mine.reduce((a, x) => a + ((x.bought && x.bought.length) || 0), 0), rounds: g.round };
}
function campIsWon(g, def) {
  const m = campMetrics(g), gl = def.goal || {};
  return m.won && (!gl.k || (gl.op === '<=' ? m[gl.k] <= gl.value : m[gl.k] >= gl.value));
}
function campStart(def) {
  const s = def.setup, cast = [def.opponent.cast].concat(s.with || []), rv = cast.map(c => CAMP_CHAR[c]), who = window.CAMPAIGN.cast;
  UI.seed = s.seed != null ? s.seed : null;
  return newGame('vs', { camp: def, np: s.players, me: CAMP_ME.find(c => rv.indexOf(c) < 0), seats: rv, sets: s.sets, tubes: !!s.tubes,
    ai: [null].concat(cast.map(c => 's' + def.opponent.skill + ':' + c)), names: [null].concat(cast.map(c => who[c].name.split(' ').pop())) });
}
function campFinish() { try { GXC.finish(G); } catch (e) { console.error(e); } }
function campOpen() { if (typeof GXC === 'undefined') return; GXC.open(); }
function campGoalToast() { const d = UI.camp; if (d) say('Goal: ' + d.goal.text + ' ' + d.stop.new); }
const campRead = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, campWrite = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
function campLine() {
  const P = GXC.progress().ch, l = window.CAMPAIGN.chapters, k = l.findIndex(c => !(P[c.id] && P[c.id].beaten));
  return k < 0 ? 'all ' + l.length + ' stops done' : k ? 'stop ' + (k + 1) + ' of ' + l.length : l.length + ' stops';
}
// a save of the old story keeps its place and its stars; the new stops before the furthest one count as passed, a win there still brings the bottle
function campMigrate() {
  const p = campRead(CAMP_KEY); if (!p || !p.ch || p.road) return; let far = 0;
  Object.keys(CAMP_OLD).forEach(k => { if (p.ch[k] && p.ch[k].beaten) far = Math.max(far, CAMP_OLD[k]); });
  window.CAMPAIGN.chapters.slice(0, far).forEach(c => { if (!p.ch[c.id] || !p.ch[c.id].beaten) p.ch[c.id] = { beaten: true, passed: true, stars: 0, tries: 0, losses: 0 }; });
  p.road = 1; campWrite(CAMP_KEY, p);
}
// ---- my wagon: the bottles won so far, and which bag and table cloth I use (looks only)
const WAGON_LOOKS = { cardback: [['plain', 'Plain bag', 'bag'], ['moss-bag', 'Moss bag', 'bag-moss'], ['ember-bag', 'Ember bag', 'bag-ember']], table: [['plain', 'Wooden table', 'table'], ['market-cloth', 'Market cloth', 'table-market-cloth'], ['judges-tent', 'Judges\' tent', 'table-judges-tent']] };
function campWagon() {
  const P = GXC.progress().ch, won = window.CAMPAIGN.chapters.map(c => !!(P[c.id] && P[c.id].beaten && !P[c.id].passed)), n = won.filter(Boolean).length, have = GXC.unlocked().map(u => u.id), stop = id => window.CAMPAIGN.chapters.findIndex(c => c.unlock.some(u => u.id === id)) + 1;
  const pick = t => '<div class="wg-row" role="group" aria-label="' + (t === 'table' ? 'Table' : 'Bag') + '">' + WAGON_LOOKS[t].map(([id, nm, f]) => { const ok = id === 'plain' || have.indexOf(id) >= 0, src = id === 'plain' ? BAG0[t] : MEDIA + f + '.webp'; return '<button type="button" class="wg" data-t="' + t + '" data-id="' + id + '" aria-pressed="' + ((unl(t) || 'plain') === id) + '"' + (ok ? '' : ' disabled') + '><img src="' + src + '" alt=""><b>' + nm + '</b>' + (ok ? '' : '<span>Prize of stop ' + stop(id) + '</span>') + '</button>'; }).join('') + '</div>';
  GXJ.sheet('My wagon', '<h3>My wagon</h3><p class="gxj-line">' + (n ? n + ' of 20 bottles. ' : 'Every stop won brings a bottle. ') + 'Choose what lies on your table.</p><svg class="wg-pic" viewBox="-120 -150 240 172" role="img" aria-label="' + n + ' of 20 bottles">' + PLACE.wagon(won) + '</svg>' + pick('cardback') + pick('table'), [], GXJ.shut);
  document.querySelectorAll('.wg').forEach(b => b.addEventListener('click', () => { const w = campRead('cf_wagon') || {}; w[b.dataset.t] = b.dataset.id; campWrite('cf_wagon', w); document.querySelectorAll('.wg[data-t="' + b.dataset.t + '"]').forEach(x => x.setAttribute('aria-pressed', x === b)); bagApply(); tableApply(); }));
}
function campStage() {
  const T = {}; FOLK.things.forEach(n => { const t = FOLK.tall[n]; T[n] = { box: t ? [t[0], t[1]] : [100, 100], svg: t ? '<g transform="translate(0 ' + t[2] + ')">' + FOLK.thing(n) + '</g>' : FOLK.thing(n) }; });
  GXStory.init({ story: window.JSTORY, theme: 'cf-story', figures: id => FOLK.color[id] && FOLK.actor(id), things: T, colours: FOLK.color, backdrops: n => ({ box: [1000, 500], svg: SCENES.svg(n) }) });
  return GXStory.hooks({ how: () => { const m = campMetrics(G).margin; return m <= 3 ? 'close' : m >= 15 ? 'big' : ''; } });
}
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  campMigrate(); const story = campStage(), fig = id => ({ src: FOLK.src(id), ar: FOLK.ar(id) });
  GXC.init({
    game: 'cauldron', artBase: 'media/', data: window.CAMPAIGN,
    startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    journey: { wide: PLACE.wide, tall: PLACE.tall, markName: 'star', done: 'The Duke is asleep. Not so loud. No: louder!', figure: fig, me: () => fig('you'), face: id => ({ src: campFace(id), ar: 1 }),
      mark: on => '<path d="M12 1.500l3 6.200 6.800 .9-5 4.700 1.300 6.700-6.100-3.300-6.100 3.300 1.300-6.700-5-4.700 6.800-.9z" fill="' + (on ? '#f2b52c' : '#dccba4') + '" stroke="' + (on ? '#8a5a00' : '#97845a') + '" stroke-width="1.400" stroke-linejoin="round"/>',
      levelSetup: (d, l) => { const s = Math.max(0, d.opponent.skill[['easy', 'medium', 'hard'].indexOf(l)] - (d.easy ? 25 : 0)); d.opponent.skill = s; d.opponent.aiLevel = s < 35 ? 'easy' : s < 75 ? 'normal' : 'hard'; },
      buttons: () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-hb'; b.textContent = 'My wagon'; b.addEventListener('click', campWagon); return [b]; },
      beforeStop: story.beforeStop, afterStop: story.afterStop },
    onExit: () => { UI.camp = null; campCoach(null); showStart(); },
    scores: g => g.players.map(p => p.vp),
    seats: g => g.players.map((p, i) => ({ name: i === 0 ? 'You' : p.name, me: i === 0, ai: p.ai ? UI.camp && UI.camp.opponent.aiLevel || 'normal' : undefined }))
  });
}
campInit();
