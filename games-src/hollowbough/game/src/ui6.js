// ===================== part 6: coach, drawers (log, rules, menu, rivals), start screen, events, phone mode, boot =====================
// (the old guided-game advice cards are gone: first-time help is the gx-help kit, see ui11.js)
// ---- drawers
function logHTML() { const e = h('div.logl'); for (let i = G.log.length - 1; i >= Math.max(0, G.log.length - 150); i--) e.appendChild(h('div.ll', h('span.lt', G.log[i].turn), ' ' + G.log[i].t)); return e; }
function renderRival(seat) {
  const b = $('#rivalbody'); if (!b || !G) return; b.innerHTML = ''; seat = seat == null ? (UI.rseat != null ? UI.rseat : (G.np > 1 ? (Math.max(0, viewSeat()) + 1) % G.np : (G.grim ? 'G' : 0))) : seat;   // W763: the rivals button opens on a rival, not on you UI.rseat = seat;
  const tabs = h('div.rtabs'); for (let s = 0; s < G.np; s++) tabs.appendChild(h('button.btn' + (s === seat ? '.on' : '.alt'), { 'data-a': 'rtab', 'data-seat': s, type: 'button' }, pawn(s, 14), ' ' + G.players[s].name));
  if (G.grim) tabs.appendChild(h('button.btn' + (seat === 'G' ? '.on' : '.alt'), { 'data-a': 'rtab', 'data-seat': 'G', type: 'button' }, D.soloName));
  b.appendChild(tabs);
  if (seat === 'G') {
    const g = HB.grimScore(G); b.appendChild(h('div.kv', h('span', 'Points so far'), h('b', g.total)));
    b.appendChild(h('p.sm', D.soloName + (G.x && G.x.spider ? ' turns over a card each turn and does what it says. Her city:' : ' picks a meadow card with a die each turn. His city:')));
    G.grim.city.forEach(id => b.appendChild(rowCard(id)));
    return;
  }
  const p = G.players[seat], sc = score(seat);
  b.appendChild(h('div.rhead', pawn(seat, 28), h('div', h('b', p.name), h('div.sm', (p.ai ? 'Computer' + (/^j:/.test(p.ai) ? '' : ' (' + p.ai + ')') : 'Player') + ' · ' + SEASN[p.season] + (p.passed ? ' · passed' : '')))));
  b.appendChild(h('div.kv', h('span', 'Points so far'), h('b', sc.total)));
  [['Cards in the city', sc.cards, 'points printed on your buildings and critters'], ['Point tokens', sc.tokens, 'tokens from cards and places'], ['Events', sc.events, 'flags you claimed (3 each for basic events)'], ['Bonus cards', sc.bonus, 'prosperity bonuses'], ['Journey', sc.journey, 'workers on the Long Road']].forEach(r => { if (r[1] || r[0] === 'Cards in the city') b.appendChild(h('div.kv.why', h('span', r[0] + ': ' + r[2]), h('b', '+' + r[1]))); });
  b.appendChild(h('div.kv', h('span', 'Workers'), h('b', availW(p) + ' free of ' + p.workers)));
  b.appendChild(h('div.kv', h('span', 'Cards in hand'), h('b', p.hand.length)));
  const rr = h('div.rrow'); RESK.forEach(k => rr.appendChild(h('span.rs', ic(k, 20), h('b', p.res[k])))); rr.appendChild(h('span.rs', ic('point', 20), h('b', p.pts))); b.appendChild(rr);
  const evs = []; G.bev.forEach(e => { if (e.o === seat) evs.push(D.basicEvents[e.k].name); }); G.sev.forEach(e => { if (e.o === seat) evs.push(D.specialEvents[e.k].name); });
  b.appendChild(h('div.kv', h('span', 'Events'), h('b.l', evs.join(', ') || 'none')));
  b.appendChild(h('h4', 'City (' + HB.cityCount(G, seat) + '/15)'));
  p.city.forEach(e => b.appendChild(rowCard(e.id, e)));
  if (!p.city.length) b.appendChild(h('p.sm', 'Empty so far.'));
}
function rowCard(id, e) {
  const c = cdef(id); const bits = []; if (e) { if (e.occ) bits.push('occupied'); if (e.tok) bits.push(e.tok + ' tokens'); if (e.w) bits.push(e.w + ' workers'); if (e.on != null) bits.push('shares the space of ' + cname(e.on)); if (e.pris && e.pris.length) bits.push(e.pris.length + ' prisoners'); }
  return h('div.rc', cardEl(id, 54, { entry: e }), h('div', h('b', c.name), h('div.sm', TYPEN[c.type] + ' · ' + c.pts + ' pt' + (bits.length ? ' · ' + bits.join(', ') : '')), ...textLines(c.text).map(t => h('div.sm', t))));
}
function renderDrawers() {
  if (!GX.open || !G) return;
  if (GX.open === 'logd') { const b = $('#logbody'); b.innerHTML = ''; b.appendChild(logHTML()); }
  if (GX.open === 'rivald') renderRival();
}
// ---- start screen
// The boxes a player can switch on: only printed content, and only a box whose printed rules all work. Everything else in HB.EXTRA stays in the engine
// so that an old save still opens and plays on; a saved choice of such a box is dropped here. Chosen on the title, remembered on this device (key hb_boxes2)
const OFFER = ['river', 'railway', 'trail', 'jubilee', 'cubs', 'news', 'schemers', 'renown', 'renownx', 'allots', 'founder', 'morepow', 'trailx'], BOXPICK = ['river', 'jubilee', 'cubs', 'news', 'schemers'];
// as before: of these three big boxes, one at a time
const CLASH = ['river', 'railway', 'trail'];
function oneBig(o, keep) { if (keep === 'morepow' && o.morepow) o.jubilee = true; if (keep === 'trailx' && o.trailx) { o.trail = true; keep = 'trail'; } const w = o[keep] && CLASH.includes(keep) ? keep : CLASH.find(c => o[c]); CLASH.forEach(c => { if (c !== w && o[c]) o[c] = false; }); for (const [a, b] of [['morepow', 'jubilee'], ['trailx', 'trail']]) if (o[a] && !o[b]) o[a] = false; return o; }   // these two need their big box
const BOXNAME = Object.fromEntries(HB.EXTRA.map(e => [e.box, HB[e.box.toUpperCase()].name]));
const BOXADDS = { river: 'The river box: frog, pearls, keepsakes, great works, 20 cards.', jubilee: 'Market, ribbon prize, a power for you, more places and events.',
  railway: 'Station cards with wagon rewards, guests, tickets. Not with the river or the mountain box.', trail: 'Weather, finds, maps and a closing journey. Not with the river or the station box.',
  cubs: 'Little cubs and their school, 6 cards.', news: 'A morning sheet, a fair and a ball ground, 15 cards.', schemers: 'Three schemers who bother your rivals.',
  renown: 'A legend building and a legend critter for everybody, 10 cards.', renownx: 'Ten other legends, alone or mixed with the first ten.',
  allots: 'Eight new allotments in place of the plain ones.', founder: 'Five strong cards about the founder of the wood.', morepow: 'More to choose from. Turns The Jubilee on.', trailx: 'Nine more finds, three of them great beasts. Turns The Mountain Trail on.' };
const offered = o => Object.fromEntries(OFFER.map(k => [k, !!(o && o[k])]));
const boxSet = l => oneBig(offered(Object.fromEntries(l.map(k => [k, true]))));
function boxesOn() { try { const b = JSON.parse(localStorage.getItem('hb_boxes2')); if (b) return oneBig(offered(b)); }   // a saved choice stays as it is
  catch (e) { } return boxSet(BOXPICK); }
// is box b in the game on the table (G.x holds it), or on the title while no game runs
function boxShown(b) { return G && UI.started ? !!(G.x && G.x[b]) : !!boxesOn()[b]; }
function boxLine() { const on = OFFER.filter(b => boxesOn()[b]).map(b => BOXNAME[b]); return on.length ? 'With ' + on.length + (on.length === 1 ? ' extra: ' : ' extras: ') + on.join(', ') : 'Base box only'; }
function boxWhy() { return 'One of river, station and mountain at a time. Fewer boxes make a shorter game.'; }
// the first time something of a box can be used: one line under the prompt, once on this device, one per turn; its rules are one tap away
const BOXNEW = { renown: 'New: Legends. Two strong cards of your own.', renownx: 'New: Legends. Two strong cards of your own.', railway: 'New: Yard. Station cards, guests and tickets.', trail: 'New: Trail. Your finds and the weather.', river: 'New: River. Send your frog for pearls.', plans: 'New: two secret Plans. Meet them for points.', ridge: 'New: Ridge. Pay goods, climb, score.', water: 'New: Stream. Sail to landings for rewards.', fair: 'New: Fair. Enter spare cards for points.', jubilee: 'New: Jubilee. A market, a ribbon and your power.', rails: 'New: Train. Deliver parcels for points.', fog: 'New: Fog. Catch wisps, buy wonders.' };
function boxNew() {
  if (!G || !G.x || UI.cards.length || G.q || UI.hold || !UI.cfg || !UI.cfg.boxes || /[?&]scn=/.test(location.search)) return null;
  const s = HB.actor(G), at = G.turn + ':' + s; if (s < 0 || G.players[s].ai) return null; if (UI.boxNote && UI.boxNote.at === at) return UI.boxNote;
  let seen = {}; try { seen = JSON.parse(localStorage.getItem('hb_seen') || '{}'); } catch (e) { }
  const mm = myMoves(), own = G.players[s].hand.concat(G.meadow.filter(c => c != null && c >= 0)), k = Object.keys(BOXNEW).concat('lodgers', 'players', 'promos').filter(b => UI.cfg.boxes[b] && !seen[b]).find(b => b === 'plans' || (BOXNEW[b] ? mm.some(m => m.box === b) : own.some(c => cdef(c).box === b)));
  if (!k) return null; seen[k] = 1; try { localStorage.setItem('hb_seen', JSON.stringify(seen)); } catch (e) { }
  return UI.boxNote = { at, t: BOXNEW[k] || 'New: ' + cdef(own.find(c => cdef(c).box === k)).name + ', a pack card.', page: BOXNEW[k] ? k : 'packs' };
}

const CROWDSAY = np => 'With The Jubilee. Hand limit 7, no new worker in spring.' + (np > 5 && (boxesOn().renown || boxesOn().renownx) ? ' Both sets of legends.' : '');
function renderStart() {
  const s = $('#start'); s.hidden = false; s.innerHTML = '';
  if (NET.on) { netStartScreen(s); return; }
  const o = UI.opt = UI.opt || Object.assign({}, DEF);
  const seg = (l, key, vals, fmt) => h('div.seg', h('span.lbl', l), vals.map(v => h('button.chipb' + (o[key] === v ? '.on' : ''), { 'data-a': 'opt', 'data-k': key, 'data-v': v, type: 'button' }, fmt ? fmt(v) : v)));
  // one way in, one way to play, one journey; everything else waits under More
  const first = !FG.done() || !!FG.saved(), learn = (t, sub, big) => h('button.sbtn' + (big ? '.big' : ''), { 'data-a': 'learn', type: 'button' }, h('b', t), sub ? h('span', sub) : null);
  const play = h('button.sbtn' + (first ? '' : '.big'), { 'data-start': 'play', 'data-a': 'play', type: 'button' }, h('b', 'Play'), h('span', boxLine().replace(/:.*/, '') + ', against the computer'));
  const more = (t, m, sub) => h('button.sbtn', { 'data-a': 'start', 'data-m': m, type: 'button' }, h('b', t), h('span', sub));
  const card = h('div.scard',
    h('h1', h('span', { html: ICO.tree }), 'Hollowbough'),
    h('p.tag', 'Build a woodland city. Outlast the winter.'),
    hasSave() ? h('button.sbtn', { 'data-a': 'loadsave', type: 'button' }, h('b', 'Continue'), h('span', 'Your saved game')) : null,
    first ? FG.button() : null,
    play,
    h('div.opts', seg('Computer', 'level', ['easy', 'normal', 'hard'], v => v[0].toUpperCase() + v.slice(1)), seg('Players', 'np', [2, 3, 4, 5, 6]), o.np > 4 ? h('p.sm.crowd', CROWDSAY(o.np)) : null,
      h('details.more.xbox', { open: UI.boxOpen ? true : null }, h('summary', boxLine()), ...(UI.boxOpen ? [h('div.seg', [['none', 'Base box only'], ['all', 'All extras']].map(([k, t]) => h('button.chipb.quick', { 'data-a': 'boxes', 'data-v': k, type: 'button' }, t))), h('p.sm', boxWhy()), h('div.seg.boxes', OFFER.map(b => h('button.chipb' + (boxesOn()[b] ? '.on' : ''), { 'data-a': 'box', 'data-v': b, type: 'button', 'aria-pressed': boxesOn()[b] ? 'true' : 'false' }, h('b', BOXNAME[b] + ': ' + (boxesOn()[b] ? 'on' : 'off')), h('span', BOXADDS[b]))))] : []))),
    h('button.sbtn', { 'data-bx-open': '1', type: 'button' }, h('b', 'Boxes and cards'), h('span', 'Every card, box by box')),
    window.CAMPAIGN ? h('button.sbtn.jrn', { 'data-a': 'story', type: 'button' }, h('i', { html: '<img alt="" src="' + HBFOLK.pic('you', campLine() === 'Who took the city?' ? 'oh' : '') + '">' }), h('span.jt', h('b', 'Journey'), h('span', campLine()))) : null,
    h('details.more', { open: UI.moreOpen ? true : null }, h('summary', 'More'),
      first ? null : FG.button(), learn('Practise one rule', 'Short lessons, one rule each'),
      more('Solo', 'solo', 'You and Old Grimbeard, with a die'), seg('Old Grimbeard is', 'solo', [1, 2, 3, 'run'], v => v === 'run' ? 'All three in a row' : D.soloLevels[v - 1]),
      h('div.seg', h('span.lbl', 'And harder'), Object.keys(HB.HARDER).map(k => { const on = (o.solov || '').split(',').includes(k); return h('button.chipb' + (on ? '.on' : ''), { 'data-a': 'solov', 'data-v': k, type: 'button', 'aria-pressed': on ? 'true' : 'false', title: HB.HARDER[k][1] }, HB.HARDER[k][0]); })),
      o.solov ? h('p.sm', o.solov.split(',').map(k => HB.HARDER[k][0] + ': ' + HB.HARDER[k][1]).join(' ')) : null,
      ...spiderBlock(more), more('Pass and play', 'hot', 'Friends on one screen'), more('Watch', 'ai', 'The computers play each other'), netBlock()));
  s.appendChild(h('div.skylogo', { 'aria-hidden': 'true' }, 'Hollowbough', h('small', 'Build a woodland city. Outlast the winter.')));
  s.appendChild(card);
}
// the switches exist only while the list is open: nothing hidden lies under the buttons below it
document.addEventListener('toggle', e => { if (!e.target.matches || !e.target.matches('.xbox') || e.target.open === !!UI.boxOpen) return; UI.boxOpen = e.target.open; const mo = $('#start details.more:not(.xbox)'); UI.moreOpen = !!(mo && mo.open); renderStart(); }, true);
function showStart() { try { GX.close(); } catch (e) { } closePop(); UI.cards = []; clearTimeout(UI.tm); renderStart(); }
// card text in short lines (one idea per line, ~12 words): split at ; and at sentence ends, then at commas when still long
function textLines(t) { const out = []; String(t || '').split(/;\s*|(?<=\.)\s+/).forEach(s => { s = s.trim(); if (!s) return; if (s.split(/\s+/).length <= 12) { out.push(s); return; } let cur = ''; s.split(/,\s*/).forEach(c => { const n = cur ? cur + ', ' + c : c; if (cur && n.split(/\s+/).length > 12) { out.push(cur + ','); cur = c; } else cur = n; }); if (cur) out.push(cur); }); return out.flatMap(s => { const w = s.split(/\s+/); if (w.length <= 12) return [s]; const r = []; for (let i = 0; i < w.length; i += 10) r.push(w.slice(i, i + 10).join(' ')); return r; }); }
// ---- events
document.addEventListener('click', ev => {
  if (UI.zoomAt && Date.now() - UI.zoomAt < 450) { ev.preventDefault(); return; }
  const z = $('#zoom'); if (z && !z.hidden) { closeZoom(); return; }
  if (UI.lp) { UI.lp = false; return; }
  const t = ev.target.closest('[data-a],[data-start]');
  if (!t) { if (UI.sel && !ev.target.closest('[data-help]')) { UI.sel = null; render(); } return; }   // help (bulb, bubbles, rules cards) must not cancel an open choice
  const a = t.dataset.a, d = t.dataset;
  if (netClick(a, t)) return;
  if (d.start && !a) { newGame(d.start); return; }
  switch (a) {
    case 't': onTarget(d.t, t); break;
    case 'tm': { const m = UI.tm2 && UI.tm2[+d.mi]; if (m) { if (typeof tutGate === 'function' && !tutGate(UI.sel ? 'o:' + d.mi : tgOf(m), !!UI.sel)) break; UI.sel = null; actFrom(m, t); } break; }
    case 'selx': UI.sel = null; render(); break;
    case 'city': if (!UI.animBusy) { UI.sel = null; UI.cityOpen = { logN: G.logN }; snd('click', { vol: .4 }); render(); } break;
    case 'handtog': UI.handHide = !UI.handHide; snd('click', { vol: .4 }); render(); break;
    case 'cityx': UI.cityOpen = null; render(); break;
    case 'noop': break;
    case 'noprep': { const p = G && G.players[HB.actor(G)]; const n = p ? availW(p) : 0; toast(n > 0 ? 'Place your workers first (' + n + ' left)' : 'Prepare is not available now'); snd('error', { vol: .3 }); break; }
    case 'chip': UI.rseat = d.seat === 'G' ? 'G' : +d.seat; GX.show('rivald'); renderRival(UI.rseat); break;
    case 'rtab': renderRival(d.seat === 'G' ? 'G' : +d.seat); break;
    case 'cont': nextCard(); break;
    case 'reresult': if (G && G.phase === 'over' && !UI.cards.length) { UI.resultDone = true; queueOver(); } break;
    case 'take': takeDevice(); break;
    case 'again': { if (campOn()) { const dd = UI.camp; UI.cards = []; GXC.play(dd.id); break; } const m = UI.mode, c = UI.cfg || {}; UI.cards = []; newGame(m, { np: c.np, level: c.level, boxes: c.boxes && offered(c.boxes), spider: c.spider, solo: c.run ? 'run' : c.solo, run: c.run ? runNext(c.run, !!(G && G.over && G.over.win)) : 0 }); break; }
    case 'menu': UI.camp = null; showStart(); break;
    case 'story': storyOpen(); break;
    case 'campfin': campFinish(); break;
    case 'start': if (d.m === 'spider') { const go = () => newGame({ ai: 'vs', hot: 'hot' }[spiderOpt().who] || 'solo', { spider: spiderOpt(), np: 2 }); if (!tutOffer(go)) go(); break; } if (d.m !== 'ai' && tutOffer(() => newGame(d.m))) break; newGame(d.m); break;
    case 'play': { const m = (UI.opt && UI.opt.mode) || 'vs'; if (m === 'guided') { if (tutOffer(() => newGame('guided'))) break; newGame('guided'); break; } if (m === 'story') { storyOpen(); break; } if (m !== 'ai' && tutOffer(() => newGame(m))) break; newGame(m); break; }
    case 'learn': tutStart(); break;
    case 'guided': if (tutOffer(() => newGame('guided'))) break; newGame('guided'); break;
    case 'opt': { const mo = $('#start details.more:not(.xbox)'); UI.moreOpen = !!(mo && mo.open); UI.opt = UI.opt || Object.assign({}, DEF); UI.opt[d.k] = isNaN(+d.v) ? d.v : +d.v; renderStart(); break; }
    case 'solov': { UI.moreOpen = true; UI.opt = UI.opt || Object.assign({}, DEF); const l = (UI.opt.solov || '').split(',').filter(Boolean), i = l.indexOf(d.v); if (i < 0) l.push(d.v); else l.splice(i, 1); UI.opt.solov = l.join(','); renderStart(); break; }
    case 'wsw': UI.wPan = d.v; snd('click', { vol: .4 }); render(); break;
    case 'boxes': case 'box': { UI.boxOpen = true; const mo = $('#start details.more:not(.xbox)'); UI.moreOpen = !!(mo && mo.open); const b = a === 'box' ? boxesOn() : boxSet(d.v === 'all' ? OFFER : []); if (a === 'box') { b[d.v] = !b[d.v]; oneBig(b, d.v); } try { localStorage.setItem('hb_boxes2', JSON.stringify(b)); } catch (e) { } renderStart(); break; }
    case 'rules': GX.show('rulesd'); break;
    case 'lessons': try { GX.close(); } catch (e) { } if (typeof GXST !== 'undefined') GXST.picker(); break;
    case 'save': save(); toast('Game saved.'); break;
    case 'loadsave': if (!loadSave()) toast('No saved game.'); break;
    case 'speed': AIDELAY = +d.v; break;
    case 'sound': UI.sound = UI.sound === false; try { if (window.GA) { GA.setSfx(UI.sound); GA.setMusic(UI.sound); } } catch (e) { } GX.renderSettings(); break;
  }
});
// long-press on a card or a place: a big view with the details (the only place the details are written)
{ let lpT = 0, lpS = null;
  document.addEventListener('pointerdown', e => {
    const z = e.target.closest('[data-zoom]'); if (!z || (e.button != null && e.button > 0)) return;
    UI.lp = false; lpS = { x: e.clientX, y: e.clientY }; clearTimeout(lpT);
    lpT = setTimeout(() => { UI.lp = true; openZoom(z.dataset.zoom); try { navigator.vibrate && navigator.vibrate(12); } catch (x) { } }, 430);
  });
  // a plain tap on the draw pile / discards / seasons tile (nothing to play there) opens the same big view
  document.addEventListener('click', e => { const z = e.target.closest('.tile[data-zoom]'); if (z && ['deck', 'disc', 'tree'].includes(z.dataset.k) && !UI.lp && !z.classList.contains('glow')) openZoom(z.dataset.zoom); });
  document.addEventListener('pointermove', e => { if (lpS && Math.hypot(e.clientX - lpS.x, e.clientY - lpS.y) > 12) clearTimeout(lpT); });
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { clearTimeout(lpT); lpS = null; }));
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-zoom]')) e.preventDefault(); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (UI.sel) { UI.sel = null; render(); } closeZoom(); } });
// ---- phone mode
function applyPhone() {
  const q = /[?&]phone=(\d)/.exec(location.search); const vm = (window.GXV ? GXV.now() : { w: innerWidth, h: innerHeight }), w = vm.w, hh = vm.h, short = Math.min(w, hh);
  let ph = short <= 500 || (window.matchMedia && matchMedia('(pointer:coarse)').matches && short <= 600);
  if (q) ph = q[1] === '1';
  const r = document.documentElement.classList, was = r.contains('ph');
  r.toggle('ph', ph); r.toggle('ph-p', ph && w < hh); r.toggle('ph-l', ph && w >= hh);
  placePrompt(); if (was !== ph) { if (G && UI.started) render(); }
}
function onResize() { applyPhone(); if (G && UI.started) renderBoard(); }
// ---- boot
function boot() {
  GX.init({ key: 'hb' });
  GX.drawer('logd', 'Log', h('div#logbody'));
  GX.drawer('rivald', 'Cities and players', h('div#rivalbody'));
  extrasBoot();
  GX.onShow = id => { renderDrawers(); };
  kitBoot();
  applyPhone();
  if (window.GXV) GXV.watch(onResize); else { addEventListener('resize', onResize); addEventListener('orientationchange', onResize); }
  const bd = $('#board'); if (window.ResizeObserver) new ResizeObserver(() => { if (G && UI.started) renderBoard(); }).observe(bd);
  try { if (window.GA) { const A = typeof GA_DATA !== 'undefined' ? GA_DATA : {}; GA.init({ sfx: A.sfx || {}, music: A.music || {}, key: 'hb' }); GX.applyPrefs(); }; } catch (e) { }
  try { if (window.PerfHUD && PerfHUD.register) PerfHUD.register({ game: 'Hollowbough' }); } catch (e) { }
  if (/[?&]seed=(\d+)/.test(location.search)) UI.seed = +RegExp.$1;
  netInit();
  renderStart();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
