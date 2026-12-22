// ===================== part 9: the journey (shell/gx-campaign.js + gx-journey.js + gx-story.js; stops campaign.json, rivals and own rules journey-rules.js, map place.js, animals folk.js, stages scenes.js) =====================
// A stop is a whole game on the normal rules with its own rivals; an own rule of a stop holds for everybody at the table.
UI.camp = null;
const campWho = id => ((window.CAMPAIGN.cast[id] || {}).name || id).replace(/ (the Regent|Quickpaw)$/, '');
function campTwist(def) { if (def && G && def.setup && def.setup.rivals) HBJ.apply(G, def); }   // called by newGame right after the deal
function campMetrics(g) {
  const ov = g.over; if (!ov) return { won: false };
  const me = ov.scores[0], p = g.players[0], sp = g.sev.filter(e => e.o === 0).length, col = c => p.city.filter(e => HB.cardOf(e.id).color === c).length;
  return { won: UI.camp ? HBJ.won(g, UI.camp, UI.camp.level) : HBJ.lead(g) > 0, score: me.total, margin: HBJ.lead(g), city: HB.cityCount(g, 0), events: g.bev.filter(e => e.o === 0).length + sp, specialEvents: sp,
    occupied: p.city.filter(e => e.occ).length, green: col('green'), purple: col('purple'), journey: me.journey, left: me.left };
}
const campIsWon = (g, def) => HBJ.won(g, def, def.level);
const campWon = () => HBJ.won(G, UI.camp, UI.camp.level);
// how it ended, for the words after a stop: close = just enough, big = far more than enough
function campHow(def) { const x = HBJ.lead(G) - HBJ.margin(def, def.level); return x <= 2 ? 'close' : x >= 12 ? 'big' : ''; }
function campStart(def) {
  const s = def.setup, R = UI.campResume; UI.campResume = null;
  UI.coach = { level: def.hints ? 'full' : 'off', seen: {} };
  if (R) { loadState(R); UI.camp = def; render(); schedule(); return; }
  newGame(s.solo ? 'solo' : 'vs', { camp: Object.assign({}, def, { names: s.rivals.map(campWho) }), np: s.n, levels: s.solo ? null : HBJ.levels(def, def.level), solo: HBJ.solo(def, def.level) || 1 });
  UI.camp = def; UI.coach.level = def.hints ? 'full' : 'off';
  try { toast('Goal: ' + def.goal.text); } catch (e) { }
}
function campFinish() { try { GXC.finish(G); } catch (e) { console.error(e); } }
function campOpen() { if (typeof GXC === 'undefined') return; try { GX.close(); } catch (e) { } GXC.open(); }
function campOn() { return !!(UI.camp && typeof GXC !== 'undefined' && GXC.active()); }
{ const _ng = newGame; newGame = function (mode, o) { if (!(o && o.camp)) UI.camp = null; return _ng.apply(this, arguments); }; }
function campLine() {
  try { const p = GXC.progress(), ch = window.CAMPAIGN.chapters, k = ch.findIndex(c => !(p.ch[c.id] && p.ch[c.id].beaten)); return k < 0 ? 'All ' + ch.length + ' stops done' : k ? 'Stop ' + (k + 1) + ' of ' + ch.length : 'Who took the city?'; } catch (e) { return ''; }
}
// old saves (ten chapters c1 to c10): what was won stays won; new stops before the furthest old win count as passed, so nobody goes back
function campOldSave() {
  try {
    const k = 'gns-campaign-hollowbough', P = JSON.parse(localStorage.getItem(k) || 'null'); if (!P || !P.ch || P.j) return;
    const ch = window.CAMPAIGN.chapters; let far = -1; ch.forEach((c, i) => { if (P.ch[c.id] && P.ch[c.id].beaten) far = i; });
    for (let i = 0; i < far; i++) { const r = P.ch[ch[i].id] = P.ch[ch[i].id] || {}; if (!r.beaten) { r.beaten = r.passed = true; r.stars = 0; } }
    P.j = 1; localStorage.setItem(k, JSON.stringify(P));
  } catch (e) { }
}
// the story on its stage
const campTale = (function () {
  if (typeof GXStory === 'undefined' || !window.JSTORY) return {};
  const UP = 30, SIZE = { you: .86, grim: 1.1, thistle: 1.04, bramble: .94 };   // room for long ears
  GXStory.init({
    story: window.JSTORY, theme: 'hb-tale',
    figures: id => HBFOLK.ids.includes(id) ? { box: [120, 184 + UP], size: SIZE[id] || 1, moods: ['oh', 'sad', 'cross', 'sly', 'flat', 'laugh', 'sleep'], svg: m => '<g transform="translate(0 ' + UP + ')">' + HBFOLK.svg(id, m, { noArms: 1 }) + '</g>',
      arms: { box: [24, 60], pivot: [12, 8], hand: [12, 46], at: [[35, 102 + UP], [85, 102 + UP]], svg: HBFOLK.arm(id) } } : null,
    things: n => { const t = HBFOLK.thing(n); return t ? { box: [60, 60], svg: t } : null; }, backdrops: n => ({ box: [1000, 500], svg: HBSCENE.inner(n) }), colours: id => (window.CAMPAIGN.cast[id] || { color: '#3f6f97' }).color
  });
  return GXStory.hooks({ how: campHow });
})();
// after a boss: one of two things for the great tree. Looks only.
const DECON = { swing: 'A swing', bell: 'A bell', lamps: 'Lanterns', flags: 'Flags', mill: 'A windmill', nest: 'A nest', star: 'A star', drum: 'A drum' };
function campPick(def) {
  const i = ['c4', 'c7', 'n3', 'n6'].indexOf(def.id); let T = {}; try { T = JSON.parse(localStorage.getItem('hb_tree') || '{}'); } catch (e) { }
  if (i < 0 || T[def.id]) return Promise.resolve();
  return new Promise(done => {
    GXJ.map({ at: window.CAMPAIGN.chapters.findIndex(c => c.id === def.id) });
    GXJ.sheet('Something for the tree', '<h3>What shall hang in the great tree?</h3><p class="gxj-line">You choose one, and it stays there.</p>', HB_PLACE.PICK[i].map(n => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-sec hb-pick'; b.dataset.pick = n; b.innerHTML = HB_PLACE.deco(n) + '<b>' + DECON[n] + '</b>';
      b.addEventListener('click', () => { T[def.id] = n; try { localStorage.setItem('hb_tree', JSON.stringify(T)); } catch (e) { } GXJ.shut(); done(); }); return b;
    }));
  });
}
const campFig = id => HBFOLK.ids.includes(id) ? { src: HBFOLK.pic(id, ''), ar: HBFOLK.BOX[2] / HBFOLK.BOX[3] } : null;
function campGoal(d) { const m = HBJ.margin(d, d.level); return !d.setup.margin ? d.goal.text : m < 1 ? 'End at most ' + -m + ' points behind Old Grimbeard.' : m === 1 ? 'Have more points than Old Grimbeard.' : 'Have ' + m + ' points more than Old Grimbeard.'; }
function campHooks() {
  const AC = '<path d="M4 9Q4 20 12 20Q20 20 20 9Z" ', CAP = '<path d="M2.500 9.500Q2.500 3 12 3Q21.500 3 21.500 9.500Q12 12.500 2.500 9.500Z" ', ST = '<path d="M12 3Q12 1 14 .6" fill="none" ';
  return Object.assign({}, window.HB_PLACE, {
    markName: 'acorn', done: 'Forty houses, and all of them are still there.', figure: campFig, me: () => campFig('you'),
    face: id => { const c = window.CAMPAIGN.cast[id]; return c ? { src: 'media/' + c.portrait, ar: 1 } : null; },
    mark: on => on ? AC + 'fill="#d9943a" stroke="#3a2417" stroke-width="1.400"/>' + CAP + 'fill="#8a5f3c" stroke="#3a2417" stroke-width="1.400"/>' + ST + 'stroke="#3a2417" stroke-width="2"/>' : AC + 'fill="#ede0bd" stroke="#9a8560" stroke-width="1.400"/>' + CAP + 'fill="#d9c79b" stroke="#9a8560" stroke-width="1.400"/>' + ST + 'stroke="#9a8560" stroke-width="2"/>',
    levelSetup: d => { d.setup = Object.assign({}, d.setup, { easier: !!d.easy }); d.goal = Object.assign({}, d.goal, { text: campGoal(d) }); },
    whoLine: d => { if (d.setup.solo) return D.soloLevels[HBJ.solo(d, d.level) - 1] + ' today'; const n = d.setup.rivals.length - 1; return { easy: 'Easy rival', normal: 'Good rival', hard: 'Tough rival' }[d.opponent.aiLevel] + (n ? ', with ' + d.setup.rivals.slice(1).map(campWho).join(' and ') : ''); },
    showReward: u => u.type === 'cardback' || u.type === 'table', beforeStop: campTale.beforeStop,
    afterStop: (d, r) => Promise.resolve(campTale.afterStop && campTale.afterStop(d, r)).then(() => r.won ? campPick(d) : null),
    buttons: () => innerWidth < 900 ? [] : [campBtn('Learn to play', () => { GXC.close(); tutStart(); })]
  });
}
function campBtn(t, f) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); return b; }
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return; campOldSave();
  GXC.init({
    game: 'hollowbough', artBase: 'media/', data: window.CAMPAIGN, journey: campHooks(), startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    onExit: () => { UI.camp = null; showStart(); },
    scores: g => g.over ? g.over.scores.map(s => s.total) : [], seats: g => g.players.map((p, i) => ({ name: p.name, me: i === 0, ai: i ? UI.camp && UI.camp.opponent.aiLevel : undefined }))
  });
}
campInit();
