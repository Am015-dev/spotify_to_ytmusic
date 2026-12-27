// ===================== part 12: painted extras (bag skins, table cloths, end art, fortune paintings) and music (per screen + the Music picker) =====================
const MEDIA = 'media/';
const MODELS = 'models/';
const BAG0 = { cardback: KIT.ART.bag, table: KIT.ART.table };
// a look won on the journey: the one chosen at my wagon, else the last one won
const unl = t => { try { const w = campRead('cf_wagon'); if (w && w[t]) return w[t] === 'plain' ? null : w[t]; const u = GXC.unlocked().filter(x => x.type === t); return u.length ? u[u.length - 1].id : null; } catch (e) { return null; } };
const IMG_OK = {};
const preImg = f => { if (IMG_OK[f] !== undefined) return; IMG_OK[f] = 0; const i = new Image(); i.onload = () => { IMG_OK[f] = 1; }; i.src = MEDIA + f + '.webp'; };
// ---- fortune cards: the painting on every place a fortune card is shown (the picture hides itself if the file is missing)
// the cards of the Night Distillers have no painting yet: a small drawing, until media/exp-x3-fortune-<id>.webp is there
const FORT_DRAW = (() => {
  const S = 'stroke="#3a2416" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"', P = (d, f) => `<path d="${d}" fill="${f || 'none'}" ${S}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>`, T = (x, y, t, f) => `<text x="${x}" y="${y}" font-family="Inter,sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="${f || '#3a2416'}">${t}</text>`;
  const drop = (x, y, f) => P(`M${x} ${y - 20}Q${x + 17} ${y + 2} ${x + 13} ${y + 11}Q${x} ${y + 24} ${x - 13} ${y + 11}Q${x - 17} ${y + 2} ${x} ${y - 20}z`, f || '#6cc4ea'), coin = (x, y) => C(x, y, 15, '#f2c14a') + P(`M${x - 9} ${y + 5}h18M${x - 5} ${y + 5}L${x} ${y - 9}L${x + 5} ${y + 5}`, '#7a5a9a'), ruby = (x, y) => P(`M${x - 13} ${y - 5}l6 -9h14l6 9l-13 17z`, '#e0455a'), flask = (x, y) => P(`M${x - 6} ${y - 20}h12v12l13 21q2 7 -6 7h-26q-8 0 -6 -7l13 -21z`, '#9be08a');
  const back = P('M74 64Q80 38 54 30M54 30l12 -6M54 30l10 9');
  return { lastdrop: drop(50, 46, '#9be08a') + P('M34 72h32'), bestnose: flask(50, 46) + P('M50 14l3 7h7l-6 5l3 7l-7 -4l-7 4l3 -7l-6 -5h7z', '#f2c14a'), pennyworth: coin(34, 50) + P('M52 50h12M60 44l7 6l-7 6') + C(78, 50, 10, '#e8862e'),
    whiteluck: C(50, 48, 22, '#f8f4ea') + T(50, 55, '3') + P('M50 12v7M22 26l6 5M78 26l-6 5'), softland: P('M24 60Q22 42 40 44Q46 28 60 40Q80 38 78 58Q76 70 60 68H36Q26 70 24 60z', '#fff') + P('M50 14l-5 13h9l-5 12', '#f2c14a'), bettertrade: C(30, 40, 14, '#3b82d6') + T(30, 47, '2', '#fff') + C(70, 58, 14, '#d6392f') + T(70, 65, '2', '#fff') + P('M48 30Q64 26 70 38M70 38l-9 -2M52 68Q36 72 30 60M30 60l9 2'),
    auntguest: C(50, 56, 18, '#f3d3b4') + P('M26 44h48l-12 -6l-4 -22h-16l-4 22z', '#5a2f86') + P('M42 58h3M55 58h3M43 66q7 5 14 0'), twofold: C(36, 48, 16, '#e8862e') + C(64, 48, 16, '#e8862e') + T(50, 80, '2 = 3'),
    redoffer: ruby(32, 40) + C(68, 40, 14, '#d6392f') + T(68, 46, '2', '#fff') + P('M26 70h44M60 62l10 8l-10 8'), nosy: P('M28 30Q48 30 50 56Q62 58 62 68Q52 74 42 68Q30 60 28 30z', '#f3d3b4') + C(42, 40, 4, '#3a2416') + T(70, 40, '?'),
    rattrade: back + C(32, 44, 14, '#3b82d6') + T(32, 51, '4', '#fff'), rubydraw: ruby(34, 36) + ruby(66, 36) + P('M30 56h40l-6 24H36z', '#c98a4a'), rathire: back + ruby(30, 42),
    kindreturn: C(36, 40, 16, '#f8f4ea') + T(36, 47, '3') + P('M54 34Q76 34 74 58M68 52l6 8l8 -7') + ruby(40, 72) + ruby(64, 72), ratcoin: coin(40, 40) + back,
    pennyback: coin(42, 52) + back, givetake: ruby(30, 46) + P('M46 40h14M54 34l7 6l-7 6M60 56H46M52 50l-7 6l7 6') + C(76, 48, 12, '#3fa04a'), fullbasket: P('M24 48h52l-7 26H31z', '#c98a4a') + P('M32 48Q34 20 50 20Q66 20 68 48') + C(40, 42, 8, '#e8862e') + C(58, 41, 8, '#3fa04a') + P('M28 60h44'), smallgift: P('M28 44h44v30H28z', '#7ab8d8') + P('M24 34h52v11H24z', '#d6392f') + P('M50 34v40M50 34Q34 18 32 28Q34 35 50 34Q66 18 68 28Q66 35 50 34', '#f2c14a'), strongdrop: drop(42, 50) + back };
})();
function fortSrc(c) {
  if (!FORT_DRAW[c.id]) return MEDIA + 'fortune-' + c.id + '.webp'; const f = window.gxExp && gxExp('fortune-' + c.id); if (f) return f;
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="' + (c.kind === 'blue' ? '#2f5f9e' : '#5a2f86') + '"/><circle cx="50" cy="47" r="42" fill="' + (c.kind === 'blue' ? '#cfe6fa' : '#e8d6f7') + '" stroke="#3a2416" stroke-width="3"/><path d="M20 90Q50 72 80 90V100H20z" fill="#c9973a" stroke="#3a2416" stroke-width="3"/>' + FORT_DRAW[c.id] + '</svg>');
}
function fortImg(c, cls) { const i = h('img.' + cls, { src: fortSrc(c), alt: '', draggable: 'false' }); i.onerror = () => i.remove(); return i; }
// ---- bag skins: the campaign unlocks moss-bag and ember-bag replace the painted bag (files bag-moss / bag-ember)
const BAGFILE = { 'moss-bag': 'bag-moss', 'ember-bag': 'bag-ember' };
let bagCur = '';
function bagApply() {
  const id = unl('cardback'), f = BAGFILE[id] || ''; if (f === bagCur) return;
  if (f) { preImg(f); if (!IMG_OK[f]) return; }
  bagCur = f; const u = f ? MEDIA + f + '.webp' : BAG0.cardback; KIT.ART.bag = u;
  document.querySelectorAll('img.bagimg,img.sbimg').forEach(i => { i.src = u; });
}
// ---- table: the painted market table behind the cauldron; campaign unlocks (market-cloth, judges-tent) replace it. The brown CSS gradient stays underneath while it loads, in the simple view and if a file is missing
let tblCur = '';
function tableApply() {
  const R = document.documentElement, id = unl('table'), ph = matchMedia('(max-aspect-ratio:4/5)').matches, f = id && /^(market-cloth|judges-tent)$/.test(id) ? 'table-' + id : ph ? 'table-phone' : '';
  const key = f || 'default'; if (key === tblCur) return;
  if (!f) { const a = KIT.ART.table; if (a) { tblCur = key; R.style.setProperty('--tbl-img', 'url(' + a + ')'); } return; }
  const im = new Image(); im.onload = () => { tblCur = key; R.style.setProperty('--tbl-img', 'url(' + MEDIA + f + '.webp)'); }; im.onerror = () => { if (f === 'table-phone' && KIT.ART.table) { tblCur = key; R.style.setProperty('--tbl-img', 'url(' + KIT.ART.table + ')'); } }; im.src = MEDIA + f + '.webp';
}
// ---- end art: a painted banner on top of the final scores
function cfWon() {
  if (!G || G.phase !== 'over') return true; const w = G.winners || [];
  if (typeof NET !== 'undefined' && NET.on) return w.indexOf(NET.mySeat) >= 0;
  const hs = humans(); if (!hs.length || hs.length > 1) return true;
  return w.indexOf(hs[0]) >= 0;
}
function endBanner() {
  const b = document.querySelector('#rs .rsbody'); if (!b || b.querySelector('.endart')) return;
  const won = cfWon(); if (!IMG_OK[won ? 'end-win' : 'end-lose']) return;
  b.insertBefore(h('div.endart.' + (won ? 'win' : 'lose'), { 'aria-hidden': 'true' }), b.firstChild);
}
// ---- music: five slots (Menu, Game, Last day, Victory, Defeat), two tracks each, saved choice a / b / shuffle / off
const MSLOTS = [['tavern', 'Menu'], ['main', 'Game'], ['fight', 'Last day'], ['victory', 'Victory'], ['defeat', 'Defeat']];
const MTITLE = { 'tavern-a': 'Potion Steam Waltz', 'tavern-b': 'Six Bells Over Kettlemoor','tavern-short-a': 'Short menu loop A','tavern-short-b': 'Short menu loop B', 'main-a': 'Cauldron Clockwork', 'main-b': 'Tiny Risky Potions', 'fight-a': 'Push the Pot', 'fight-b': 'Tremolo Gambit', 'victory-a': 'Fireworks Over the Fairground', 'victory-b': 'Brass and Confetti', 'defeat-a': 'Pfft!', 'defeat-b': 'The Slow Leak Waltz' };
const MDEF = { tavern:'all',main:'all',fight:'all', victory: 'a', defeat: 'a' };
const MUS = { pick: Object.assign({}, MDEF), res: {}, sh: {}, want: null, wslot: null, prev: null, prevT: 0, last: null, since: 0 };
// 'all' = shuffle through every looping song (menu, game and last-day tracks), a new one every ~2.5 min
const MLOOPS = ['tavern', 'main', 'fight'], MALL = Object.keys(MTITLE).filter(k => MLOOPS.includes(k.split('-')[0])), MALL_MS = 150000;
try { Object.assign(MUS.pick, JSON.parse(localStorage.getItem('cf_mpick') || '{}')); } catch (e) { }
function musicSlot() {
  const st = $('#start');
  if (!G || !UI.started || (st && !st.hidden)) return ['tavern', 0];
  if (G.phase === 'over' && UI.overShown) return [cfWon() ? 'victory' : 'defeat', 1];
  if (UI.mode !== 'tutorial' && ((UI.camp && UI.camp.boss) || G.round >= LASTD())) return ['fight', 0];
  return ['main', 0];
}
function musicName(slot) {
  const c = MUS.pick[slot] || MDEF[slot]; if (c === 'off') return '-';
  if (c === 'all') { if (!MUS.res[slot]) { const pool = MALL.filter(k => k !== MUS.last); MUS.res[slot] = pool[Math.floor(Math.random() * pool.length)]; } return MUS.res[slot]; }
  if (c === 'shuffle') { if (!MUS.res[slot]) { MUS.sh[slot] = MUS.sh[slot] === undefined ? (Math.random() < .5 ? 0 : 1) : 1 - MUS.sh[slot]; MUS.res[slot] = slot + '-' + 'ab'[MUS.sh[slot]]; } return MUS.res[slot]; }
  return slot + '-' + (c === 'b' ? 'b' : 'a');
}
function musicPick(slot, c) {
  MUS.pick[slot] = c; MUS.res[slot] = null; try { localStorage.setItem('cf_mpick', JSON.stringify(MUS.pick)); } catch (e) { }
  if (window.GA && c !== 'off' && c !== 'shuffle' && c !== 'all') try { GA.preload(musicName(slot)); } catch (e) { }
  if (MUS.wslot === slot && !MUS.prev) { MUS.want = null; musicSync(); }
}
// one cross-faded track at a time; called from a slow tick, the first tap and after the music button or a pick
function musicSync() {
  if (!window.GA || MUS.prev) return;
  if (UI.prefs.music === false) { MUS.want = null; GA.music(null, { fade: .6 }); return; }
  const w = musicSlot(); if (MUS.wslot !== w[0]) { MUS.wslot = w[0]; MUS.res[w[0]] = null; }
  else if (MUS.pick[w[0]] === 'all' && !w[1] && MUS.since && Date.now() - MUS.since > MALL_MS) MUS.res[w[0]] = null;
  const n = musicName(w[0]); if (MUS.want === n) return; MUS.want = n; MUS.since = Date.now(); if (n !== '-') MUS.last = n;
  if (n === '-') { GA.music(null, { fade: 1 }); return; }
  GA.music(n, { fade: w[1] ? .6 : 1, once: !!w[1] });
  if (w[0] === 'tavern' || w[0] === 'main') setTimeout(() => { try { const nx = w[0] === 'tavern' ? 'main' : 'fight', c = MUS.pick[nx]; if (c !== 'off' && c !== 'shuffle' && c !== 'all') GA.preload(musicName(nx)); } catch (e) { } }, 4000);
}
function musicPreview(slot) {
  if (!window.GA || UI.prefs.music === false || MUS.wslot === slot) return; try { GA.unlock(); } catch (e) { }
  const n = musicName(slot); if (n === '-') return;
  clearTimeout(MUS.prevT); MUS.prev = slot; MUS.want = null; GA.music(n, { fade: .5, once: true });
  MUS.prevT = setTimeout(() => { MUS.prev = null; MUS.want = null; musicSync(); renderMusic(); }, 8000);
}
function musicPreviewStop() { if (!MUS.prev) return; clearTimeout(MUS.prevT); MUS.prev = null; MUS.want = null; musicSync(); }
function renderMusic() {
  const b = $('#musicbody'); if (!b) return; const on = UI.prefs.music !== false; let vol = .5; try { vol = GA.state().musVol; } catch (e) { }
  const chip = (cls, at, t) => h('button.mchip' + cls, Object.assign({ type: 'button' }, at), t);
  const top = h('div.mtop', chip(on ? '.on' : '', { 'data-a': 'mmus' }, 'Music: ' + (on ? 'on' : 'off')), h('label.mvol', 'Volume ', h('input#mvol', { type: 'range', min: '0', max: '1', step: '0.05', value: String(vol), 'aria-label': 'Music volume' })));
  const sig = JSON.stringify([on, MUS.pick, MUS.prev, MUS.wslot]); if (b._sig === sig) return; b._sig = sig;
  b.innerHTML = ''; b.appendChild(top);
  const allOn = MLOOPS.every(k => MUS.pick[k] === 'all');
  b.appendChild(h('div.mtop', chip(allOn ? '.on' : '', { 'data-a': 'mall' }, '⇄ Shuffle all songs')));
  MSLOTS.forEach(([k, nm]) => {
    const cur = MUS.pick[k], act = MUS.wslot === k && on && cur !== 'off', row = h('div.mchips');
    ['a', 'b'].forEach(v => row.appendChild(chip(cur === v ? '.on' : '', { 'data-a': 'mpick', 'data-s': k, 'data-c': v }, MTITLE[k + '-' + v])));
    row.appendChild(chip(cur === 'shuffle' ? '.on' : '', { 'data-a': 'mpick', 'data-s': k, 'data-c': 'shuffle' }, '⇄ Shuffle'));
    if (MLOOPS.includes(k)) row.appendChild(chip(cur === 'all' ? '.on' : '', { 'data-a': 'mpick', 'data-s': k, 'data-c': 'all' }, '⇄ All songs'));
    row.appendChild(chip(cur === 'off' ? '.on' : '', { 'data-a': 'mpick', 'data-s': k, 'data-c': 'off' }, 'Off'));
    if (MUS.prev === k) row.appendChild(chip('.prev', { 'data-a': 'mprevx', 'data-s': k }, '■ Stop preview'));
    else if (!act && cur !== 'off' && on) row.appendChild(chip('.prev', { 'data-a': 'mprev', 'data-s': k }, '▶ Preview'));
    b.appendChild(h('div.mrow2', h('h5', nm, act ? h('small', ' playing now') : null), row));
  });
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'mvol' && window.GA) GA.setVolume('music', +e.target.value); });
function extrasBoot() {
  GX.drawer('musicd', 'Music', h('div#musicbody'));
  ['bag-moss', 'bag-ember', 'end-win', 'end-lose'].forEach(preImg);
  ['bag', 'chip'].forEach(n => { const i = new Image(); i.src = MODELS + n + '.webp'; });   // 3D sprites, loaded once
  tableApply();
  try { GXSK.init({ map: false, stars: false, banner: false, sets: { 'sk-awn': ['awning-c'], 'sk-stall': ['ui-stall-c', 'ui-stall-locked-c'], 'sk-slot': ['ui-slot'], 'sk-stop': ['btn-stop'], 'sk-boom': ['icon-boom'], 'sk-draw': ['btn-draw-c'], 'sk-chipbar': ['ui-chipbar'], 'sk-tail': ['ui-bubble-tail'], 'sk-row': ['ui-row-c'] } }); } catch (e) { }
  setInterval(() => { try { sndMusic(); bagApply(); tableApply(); } catch (e) { } }, 800);
}
// the final scores pick up the end art after each draw
(function () {
  const sf = showFinal; showFinal = function () { const r = sf.apply(this, arguments); try { endBanner(); } catch (e) { } return r; };
})();
