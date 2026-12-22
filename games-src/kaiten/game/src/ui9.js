// ===================== part 9: the journey (campaign.json, the shared kits gx-campaign.js and gx-journey.js, the map place.js) =====================
// A stop is a real 3-round meal against named chefs. House rules exist only here; the quick game never changes.
UI.camp = null;
const CAMP_BASE = { makiFut: KK.AI.params.makiFut, pudFut: KK.AI.params.pudFut };
function campParams(def) {
  const P = KK.AI.params, t = def && def.twist; P.makiFut = CAMP_BASE.makiFut; P.pudFut = CAMP_BASE.pudFut;
  if (t && t.id === 'roll-fever') P.makiFut = CAMP_BASE.makiFut * (t.param || 1);
  if (t && t.id === 'sweet-tooth') P.pudFut = CAMP_BASE.pudFut * (t.param || 1);
}
function campMetrics(g) {
  const sum = f => g.rs.reduce((a, r) => a + (r[0][f] || 0), 0), T = g.final ? g.final.totals : [0, 0];
  let rollWins = 0; g.rs.forEach(r => { const m = Math.max(...r.map(x => x.maki)); if (m > 0 && r[0].maki === m) rollWins++; });
  const over = g.phase === 'over';
  return { won: over && g.winner === 0, score: T[0], margin: T[0] - Math.max(...T.slice(1).filter((x, i) => !g.players[i + 1].dummy)), bunPts: sum('dumpling'), fishPts: sum('sashimi'), rollPts: sum('maki'), rollWins,
    pasteBonus: sum('wasabi'), custardPts: g.final ? g.final.puddingPts[0] : 0, bestRound: Math.max(...g.rs.map(r => r[0].total)), wastedPaste: g.rs.reduce((a, r) => a + (r[0].counts.wasabiUnused || 0), 0) };
}
function campIsWon(g, def) {
  if (!g || g.phase !== 'over' || g.winner !== 0) return false; const m = campMetrics(g), gl = def.goal || {};
  if (gl.type === 'score') return m.score >= gl.value;
  if (gl.type === 'custom') return m[gl.key] >= gl.value;
  return true;
}
function campStart(def) {
  const s = def.setup || {}, t = def.twist || null;
  campParams(def);
  UI.seed = s.seed != null ? s.seed : null;
  newGame('vs', { camp: def, np: s.np, seats: s.seats, level: def.opponent.aiLevel, lv: Array(4).fill(def.opponent.aiLevel), twist: t });
  UI.camp = def;
  UI.coach.level = def.hints ? 'full' : 'off'; UI.coach.keep = !!def.hints; UI.coach.userOff = !def.hints; UI.tip = null; render();
  toast(def.stop.new);
}
function campFinish() { clearTimeout(toast.t); $('#toast').classList.remove('on'); try { GXC.finish(G); } catch (e) { console.error(e); } }
function storyOpen() { if (typeof GXC !== 'undefined' && window.CAMPAIGN) campOpen(); }
function campOpen() { if (typeof GXC === 'undefined') return; closeRS(); GXC.open(); }
function campOn() { return !!(UI.camp && typeof GXC !== 'undefined' && GXC.active()); }
{ const _ng = newGame; newGame = function (mode, o) { if (!(o && o.camp)) { if (UI.camp) { UI.coach.keep = false; UI.coach.userOff = false; } UI.camp = null; campParams(null); } return _ng.apply(this, arguments); }; }
{ const _sf = showFinal; showFinal = function () { if (campOn()) { UI.overShown = true; closeRS(); campFinish(); return; } return _sf.apply(this, arguments); }; }
function campLine() {
  try {
    const p = GXC.progress(), ch = window.CAMPAIGN.chapters, k = ch.findIndex(c => !(p.ch[c.id] && p.ch[c.id].beaten));
    return k < 0 ? 'All ' + ch.length + ' stops done' : 'Stop ' + (k + 1) + ' of ' + ch.length;
  } catch (e) { return ''; }
}
const campFig = id => ({ src: KK_FIG.src(id), ar: KK_FIG.ar });
// the colour of the cloth over my own door, the one thing I choose for my restaurant
const clothNo = () => +lsGet('kk_cloth') || 0;
const JOURNEY = {
  markName: 'chopstick', extra: 'diner', done: 'The whole town eats at your place.', figure: campFig, me: () => campFig('mina'),
  mark: on => { const c = on ? '#c5362a' : '#cdbfa6', t = on ? '#8f5a00' : '#a99c80'; return `<g fill="none" stroke-linecap="round" stroke-width="3.400"><path d="M4 17L20 3M4 3L20 17" stroke="${c}"/><path d="M4 17l3 -2.600M20 17l-3 -2.600" stroke="${t}"/></g>`; },
  // the level is only how well the rivals pick (campsim.js measures it); an easier try makes them pick worse
  levelSetup: (d, l) => { const s = d.setup.skill = Math.max(-1, d.setup.skill[['easy', 'medium', 'hard'].indexOf(l)] - (d.easy ? .4 : 0)); d.opponent.aiLevel = s < .3 ? 'easy' : s < .8 ? 'normal' : 'hard'; },
  showReward: u => u.type === 'relic' || u.type === 'cardback' || u.type === 'table',
  buttons: () => [['My place', placeOpen]].concat(innerWidth >= 900 ? [['First game', () => { GXC.close(); fgStart(); }]] : []).map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); return b; })
};
const campGifts = () => { const p = GXC.progress().ch; return window.CAMPAIGN.chapters.filter(c => p[c.id] && p[c.id].beaten).length; };
function placeOpen() {
  const n = campGifts(), last = n ? window.CAMPAIGN.chapters[n - 1].unlock[0].text : '';
  GXJ.sheet('My place', '<h3>My place</h3><p class="gxj-line kk-pl">' + (n ? n + ' of 20 gifts. The newest: ' + esc(last.charAt(0).toLowerCase() + last.slice(1)) + '.' : 'One stool and a cloth roof. Every stop you win adds something.') + '</p><svg class="kk-place" viewBox="-66 -276 544 296" role="img" aria-label="My restaurant">' + KK_PLACE.mine(n, clothNo()) + '</svg>' +
    (n > 1 ? '<div class="kk-cloth" role="group" aria-label="Colour of the curtain">' + ['Blue', 'Red', 'Green', 'Plum'].map((t, i) => `<button type="button" data-cloth="${i}" aria-pressed="${i === clothNo()}"><i style="background:${KK_PLACE.CLOTH[i]}"></i>${t}</button>`).join('') + '</div>' : ''), [], GXJ.shut);
  $$('[data-cloth]').forEach(b => b.addEventListener('click', () => { lsSet('kk_cloth', b.dataset.cloth); GXC.open(); placeOpen(); }));
}
// the story on its stage: words ../../journey-story.json, stage shell/gx-story.js, people figures.js, backdrops scenes.js
function storyInit() {
  if (typeof GXStory === 'undefined' || !window.JSTORY) return {};
  const figures = { you: KK_FIG.stage('mina') }; ['suzu', 'pip', 'kofi', 'odile', 'taro', 'ume'].forEach(k => { figures[k] = KK_FIG.stage(k); });
  GXStory.init({ story: window.JSTORY, theme: 'kk-story', figures, things: KK_FIG.things,
    backdrops: name => ({ box: [1000, 600], svg: () => KK_BG(name.replace(/\d+$/, ''), +(/\d+$/.exec(name) || [0])[0], KK_PLACE.colour()) }),   // 'mine19' = my place with 19 gifts
    colours: { you: '#a8482a', suzu: '#33456f', pip: '#3f7d3f', kofi: '#6b5a2e', odile: '#a3284a', taro: '#1f6b72', ume: '#7d5a86' } });
  const how = (def, r) => { const m = campMetrics(G); return m.margin <= 3 ? 'close' : m.margin >= 20 ? 'big' : ''; }, h = GXStory.hooks({ how });
  // the very end has two places: the Counter, then my own restaurant
  return { beforeStop: h.beforeStop, afterStop: (def, r) => h.afterStop(def, r).then(() => def.id === 'c20' && r.won ? new Promise(ok => GXStory.play('after', '', ok)) : null) };
}
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  KK_PLACE.gifts = campGifts; KK_PLACE.colour = clothNo;
  GXC.init({
    game: 'kaiten', artBase: 'media/', journey: Object.assign({ wide: KK_PLACE.wide, tall: KK_PLACE.tall }, JOURNEY, storyInit()), data: window.CAMPAIGN, startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    onExit: () => { UI.camp = null; campParams(null); showStart(); },
    scores: g => (g.final ? g.final.totals : g.players.map(() => 0)), seats: g => g.players.map((p, i) => ({ name: i === 0 ? 'You' : p.name, me: i === 0, ai: p.ai || undefined })).filter((x, i) => !g.players[i].dummy)
  });
}
campInit();
