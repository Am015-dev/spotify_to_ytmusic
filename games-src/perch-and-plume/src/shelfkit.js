// ===================== part 4: sound (synth + music slots), help kit, story (campaign), boot =====================
var SND = { on: true, ctx: null };
try { SND.on = localStorage.getItem('pp-snd') !== '0'; } catch (e) { }
function sfx(k) {
  if (!SND.on || (window.GXS && GXS.on)) return;
  try {
    var C = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()); if (C.state === 'suspended') C.resume();
    var t = C.currentTime, o = C.createOscillator(), g = C.createGain(), v = 0.06;
    var P = { tap: [660, 700, .05], act: [392, 523, .12], chirp: [1800, 2600, .09], pink: [1400, 1000, .12], play: [523, 784, .18], egg: [880, 990, .07], dice: [220, 180, .1], goal: [523, 1046, .3], end: [392, 784, .5] }[k] || [600, 600, .05];
    o.type = k === 'chirp' || k === 'pink' ? 'sine' : 'triangle'; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[2] + .05);
    o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + P[2] + .08);
    if (k === 'chirp') { var o2 = C.createOscillator(), g2 = C.createGain(); o2.frequency.setValueAtTime(2400, t + .1); o2.frequency.exponentialRampToValueAtTime(3000, t + .17); g2.gain.setValueAtTime(v * .8, t + .1); g2.gain.exponentialRampToValueAtTime(0.0001, t + .22); o2.connect(g2); g2.connect(C.destination); o2.start(t + .1); o2.stop(t + .25); }
  } catch (e) { }
}
// music: games/perch-and-plume/music/<slot>-a|b.mp3; the build lists the files present (PP_MUSIC), silent until they exist
var MUS_SLOTS = [['menu', 'Title'], ['main', 'Game'], ['fight', 'Boss'], ['victory', 'Victory'], ['defeat', 'Defeat']], MUS_ON = false;
function musicInit() {
  var files = window.PP_MUSIC || []; if (!files.length || !window.GA || !window.GXMUS) return;
  var m = {}; files.forEach(function (f) { m[f.replace(/\.mp3$/, '')] = 'url:music/' + f; });
  try { GA.init({ key: 'pp', music: m }); if (GX.applyPrefs) GX.applyPrefs(); } catch (e) { return; }
  try { GXMUS.init({ key: 'pp', slots: MUS_SLOTS, loops: ['menu', 'main', 'fight'], slot: musicSlot, on: function () { return SND.on; } }); MUS_ON = true; } catch (e) { }
}
function musicSlot() {
  if (!G || !$('#title').hidden) return ['menu', 0];
  if (G.phase === 'over') { var w = Array.isArray(G.winner) ? G.winner : [G.winner]; return [w.some(isHuman) ? 'victory' : 'defeat', 1]; }
  return [UI.camp && UI.camp.boss ? 'fight' : 'main', 0];
}
function musicSync() { if (MUS_ON) try { GXMUS.sync(); } catch (e) { } }
// ---------------- help kit: first-time bubbles per phase + the hint bulb (from the computer's own choice)
function panelUp() { var m = document.querySelector('.gxc'); return !!((window.GX && GX.open) || (m && !m.hidden) || !$('#title').hidden || !$('#setup').hidden || !$('#result').hidden || !$('#pass').hidden || !$('#pop').hidden); }
// live chapter goal: always visible during a story chapter, with the count and a tick once met
var GOAL_LABEL = { forest: 'Forest birds', eggs: 'Eggs', birds: 'Birds played', goals: 'Round-goal points', bonus: 'Bonus points', score: 'Score', margin: 'Lead over the best rival' };
function campGoalLive(g, def) {
  var gl = def.goal || {}, m = campMetrics(g), k = gl.type === 'score' ? 'score' : gl.type === 'margin' ? 'margin' : gl.type === 'custom' ? gl.k : null;
  if (!k) return { label: 'Win the year', cur: m.margin > 0 ? 'ahead by ' + m.margin : m.margin === 0 ? 'level' : 'behind by ' + (-m.margin), met: m.won && g.phase === 'over', pending: g.phase !== 'over', lead: m.margin > 0 };
  var v = Math.max(0, m[k]); if (k === 'margin') v = m.margin;
  var met = campIsWon(g, def);
  return { label: GOAL_LABEL[k] || k, cur: v + ' of ' + gl.value, met: k === 'margin' ? m.won && m.margin >= gl.value : (v >= gl.value && (gl.winNotNeeded || m.won)), pending: g.phase !== 'over', num: v, need: gl.value, winNeeded: !gl.winNotNeeded };
}
// ---------------- story (shell/gx-campaign.js)
function campStart(def) {
  var su = def.setup || {}, op = def.opponent, seats = [{ name: 'You', kind: 'human', face: 'you' }];
  if (su.solo) seats.push({ name: op.name, kind: 'automa', lvl: op.aiLevel, face: op.cast });
  else seats.push({ name: op.name, kind: 'ai', lvl: op.aiLevel, face: op.cast });
  (su.extra || []).forEach(function (x) { seats.push({ name: x.name, kind: 'ai', lvl: def.easy ? 'easy' : (x.lvl || op.aiLevel), face: x.face }); });
  startGame({ seats: seats, mode: 'campaign', camp: def, twist: def.twist || null, seed: su.seed == null ? undefined : su.seed });
  if (def.twist) setTimeout(function () { if (G && G.phase !== 'over' && $('#setup').hidden) toast(def.twist.text, 3600); }, 1500);   // the goal itself lives in the live tracker and on the starting-hand screen
}
function campMetrics(g) {
  var me = g.final ? g.final[0] : PP.scoreOf(g, 0), best = 0; g.pl.forEach(function (p, i) { if (i) best = Math.max(best, (g.final ? g.final[i] : PP.scoreOf(g, i)).total); });
  return { won: g.winner === 0, score: me.total, margin: me.total - best, eggs: me.eggs, birds: PP.birds(g.pl[0]).length, forest: g.pl[0].board[0].length, goals: me.goals, bonus: me.bonus };
}
function campIsWon(g, def) {
  var m = campMetrics(g), gl = def.goal || {};
  if (gl.type === 'score') return m.score >= gl.value && (gl.winNotNeeded || m.won);
  if (gl.type === 'margin') return m.won && m.margin >= gl.value;
  if (gl.type === 'custom' && gl.k) return m[gl.k] >= gl.value && (gl.winNotNeeded || m.won);
  return m.won;
}
// the journey map: place.js is the picture, these hooks are the words. The level of the journey moves every rival one step (the first one is moved by the kit).
var CAMP_AI = ['easy', 'normal', 'hard'];
function campJourney() {
  return Object.assign({}, PP_PLACE, {
    levelSetup: function (d, l) { var by = { easy: -1, medium: 0, hard: 1 }[l]; (d.setup.extra || []).forEach(function (x) { x.lvl = CAMP_AI[Math.max(0, Math.min(2, CAMP_AI.indexOf(x.lvl || 'normal') + by))]; }); },
    startLine: function (d) { return d.easy && !d.twist ? 'No head start for anyone.' : ''; },
    showReward: function () { return false; },
    buttons: function () { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'First game'; b.addEventListener('click', function () { GXC.close(); tutStart(); }); return innerWidth >= 900 ? [b] : []; }
  });
}
function campInit() {
  if (!window.GXC || !window.CAMPAIGN) return;
  try {
    GXC.init({ game: 'perch-and-plume', data: window.CAMPAIGN, startChapter: campStart, isWon: campIsWon, metrics: campMetrics, journey: campJourney(),
      portrait: function (who, size, c) { var d = document.createElement('span'); d.style.cssText = 'display:block;width:100%;height:100%'; d.innerHTML = portraitHTML(who in window.CAMPAIGN.cast ? who : c && c.cast); return d; },
      headButtons: function () { var b = document.createElement('button'); b.type = 'button'; b.className = 'gxc-ib'; b.textContent = 'First game'; b.setAttribute('aria-label', 'Play the first game'); b.addEventListener('click', function () { GXC.close(); tutStart(); }); return [b]; },
      onExit: function () { if (G && G.phase !== 'over' && $('#title').hidden) { render(); return; } UI.camp = null; showTitle(); },   // opened from a running game's Menu: Back returns to that game
      scores: function (g) { return (g.final || g.pl.map(function (p, i) { return PP.scoreOf(g, i); })).map(function (s) { return s.total; }); },
      seats: function (g) { return g.pl.map(function (p, i) { return { name: p.name, me: i === 0, ai: p.kind !== 'human' ? p.lvl : undefined }; }); } });
  } catch (e) { }
}
// ---------------- boot
function boot() {
  try { GX.init({ key: 'pp' }); } catch (e) { }
  rowArtInit(); bootDrawers(); campInit(); musicInit();
  try { var go = GXC.open; GXC.open = function () { return go.apply(this, arguments); }; } catch (e) { }
  try { var gs = GX.show; GX.show = function () { return gs.apply(this, arguments); }; } catch (e) { }
  try { if (GX.onResize) GX.onResize(function () { if (G) render(); }); } catch (e) { }
  try { if (window.GNS && GNS.achievements) GNS.achievements('perch-and-plume', [
    { id: 'win', name: 'Field champion', how: 'Win a game against the computer.', test: function (r) { return r.won && r.mode === 'vs'; } },
    { id: 'eighty', name: 'Teeming aviary', how: 'Score 80 or more.', test: function (r) { return r.score >= 80; } },
    { id: 'story', name: 'A year well spent', how: 'Win a story chapter.', test: function (r) { return r.won && r.mode === 'campaign'; } }]); } catch (e) { }
  if (window.GXS && GXS.on) { if (GXS.id === 'menu' && GXS.boardOpen) GXS.boardOpen(); return; }   // a ?scn= scenario builds its own state; the shelf's menu check opens panels over a running game, as in real play
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var pp = $('#pop'); if (pp && !pp.hidden) { pp.hidden = true; e.preventDefault(); } } });
  showTitle();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
