// ===================== part 1: globals, helpers, prefs, text, view model =====================
var ANIM = 1, AIDELAY = 900;
var G = null;
var UI = { started: false, mode: 'vs', cfg: null, seat: 0, holder: -1, sel: -1, cof: 0, pop: null, busy: false, seq: 0, over: null, overShown: false, tm: null, rrm: [false, false, false, false],
  coach: { level: 'full', seen: {}, tip: '' }, prefs: { sound: true, music: true, gfx: 'auto', guide: 'full', diceShow: true }, hint: null, rt: null, lastPlace: null, seats: [0, 1], won: {}, ready: false };
const D = FA.DATA;
const $ = s => /^#[\w-]+$/.test(s) ? document.getElementById(s.slice(1)) : document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// painted art -> blob URLs (images in the DOM) and Image objects (Pixi). Without Blob URLs (jsdom) the DOM falls back to plain CSS.
const ART = {};
(function () {
  try {
    if (typeof FA_ART === 'undefined' || /jsdom/i.test(navigator.userAgent || '') || !window.URL || !URL.createObjectURL || !window.Blob || !window.atob) return;
    for (const k in FA_ART) { const p = FA_ART[k].split(','), mime = (/data:([^;]+)/.exec(p[0]) || [0, 'image/webp'])[1], bin = atob(p[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ART[k] = URL.createObjectURL(new Blob([u], { type: mime })); }
  } catch (e) { }
})();
function h(sel, at) {
  const m = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i.exec(sel) || [0, 'div', ''];
  const e = document.createElement(m[1] || 'div');
  const cls = []; (m[2] || '').replace(/([.#])([\w-]+)/g, (_, k, v) => { if (k === '#') e.id = v; else cls.push(v); });
  if (cls.length) e.className = cls.join(' ');
  let i = 2;
  if (at && typeof at === 'object' && !(at instanceof Node) && !Array.isArray(at)) { for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); } }
  else i = 1;
  for (; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(e, k) { if (k == null || k === false) return; if (Array.isArray(k)) k.forEach(x => add(e, x)); else e.appendChild(k instanceof Node ? k : document.createTextNode(String(k))); }
const isPh = () => document.documentElement.classList.contains('ph');
const clamp8 = t => { const w = String(t).trim().split(/\s+/); return w.length > 8 ? w.slice(0, 8).join(' ').replace(/[.,:;·]+$/, '') + '…' : String(t); };
// Addendum 7 (owner, 8 Nov 2026): three modes. Learn to play = the coached flight (bubbles live only there). Play = clean. Hints = top-bar toggle, off by default.
const hintsMode = () => !!(UI.prefs && UI.prefs.hints);
function toast(t) {
  if (UI.started && G && $('#prompt')) { UI.flash = { t: String(t), until: Date.now() + 5000 }; try { renderDock(); } catch (e) { } clearTimeout(toast.f); toast.f = setTimeout(() => { UI.flash = null; try { renderDock(); } catch (e) { } }, 5050); return; }   // Play: no floating toasts, the reason takes the one line
  const e = $('#toast'); if (!e) return; t = clamp8(t); e.textContent = t; e.dataset.n = String((+e.dataset.n || 0) + 1); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 5000); }
// ---------- names, wording ----------
const SEATN = ['Pilot', 'Co-pilot'], SEATC = ['#2f6fd0', '#e8821f'];
const SAYT = { adv0: 'Hold position this round', adv1: 'Move one space', adv2: 'Move two spaces', plane: 'Clear the traffic', level: 'Level the axis', gear: 'Landing gear next', flaps: 'Flaps next', brakes: 'Brakes soon', coffee: 'We need coffee', slow: 'Keep the speed low', fuel: 'Watch the fuel', trainee: 'Train the trainee', first: 'I would like to go first', ok: 'All good here' };
const SLOTG = { axis: 'Axis', engines: 'Engines', radio: 'Radio', gear: 'Landing gear', flaps: 'Flaps', brakes: 'Brakes', conc: 'Coffee', kero: 'Fuel', intern: 'Trainee', ice: 'Icy-runway brakes', alarm: 'Alarm' };
const ALSYS = { conc: 'Coffee', brakes: 'Brakes', gear: 'Gear', flaps: 'Flaps', radio0: 'Pilot radio', radio1: 'Co-pilot radio' }, alDie = i => { const a = FA.ALARMS[i]; return (a.s === null ? 'a ' : a.s ? 'orange ' : 'blue ') + a.v; };
function slotName(k) { const S = FA.SLOT[k]; if (S.grp === 'alarm') return 'Alarm: ' + ALSYS[FA.ALARMS[S.ix].sys]; return SLOTG[S.grp] + (S.grp === 'gear' || S.grp === 'flaps' || S.grp === 'brakes' ? ' ' + (S.ix + 1) : S.grp === 'ice' ? ' column ' + (S.ix + 1) + (S.row ? ' (lower)' : ' (upper)') : ''); }
function slotNeed(k) { const S = FA.SLOT[k]; if (S.vals) return S.vals.length === 1 ? 'needs a ' + S.vals[0] : 'needs ' + S.vals.join(' or '); return 'any die'; }
const crewAt = s => typeof UI !== 'undefined' && UI.camp && UI.camp.setup.role ? 1 - s : s;   // the journey: when you take the right seat, Ravi sits on the left
const name = s => (D.crew[s] && D.crew[crewAt(s)].short) || SEATN[s];   // one short name everywhere in play (tips, log lines, dock, cards); the full name only on the story / crew cards
const fullName = s => (G && G.names && G.names[s]) || D.crew[s].name;
const pname = s => SEATN[s];
// ---------- who sees what ----------
// viewSeat: the seat whose dice are shown face up. 'all' for watching computers, -1 when nobody may look (pass screen, spectators).
function viewSeat() {
  if (!G || !UI.started) return -1;
  if (UI.mode === 'net') return typeof NET !== 'undefined' && NET.mySeat >= 0 ? NET.mySeat : -1;
  if (UI.mode === 'hot') return UI.holder;
  if (UI.mode === 'watch') return 'all';
  return UI.seat;
}
// hot-seat: decisions that need nobody's hidden dice (the briefing, placing the public trainee token or cross-check die) are made on the shared
// screen without a pass card; the device is only handed over when the next decision needs a player's own dice.
function hiddenFree() { return !!G && !G.result && (G.phase === 'brief' || !!(G.pend && (G.pend.h === 'intern' || G.pend.h === 'sync'))); }
function sharedSeat() { if (!G || UI.mode !== 'hot' || UI.holder >= 0 || !hiddenFree()) return -1; const p = FA.pending(G).filter(s => !G.ai[s]); return p.length ? p[0] : -1; }
// actSeat: the seat this device acts for now (the viewer, or in hot-seat the seat deciding on the shared screen)
function actSeat() { const v = viewSeat(); if (UI.mode === 'hot' && (typeof v !== 'number' || v < 0)) { const s = sharedSeat(); if (s >= 0) return s; } return v; }
const isHuman = s => !!G && !G.ai[s];
function mayAct(s) {      // may this device make seat s's moves right now?
  if (!G || G.result || !UI.started) return false;
  if (UI.mode === 'net') return typeof NET !== 'undefined' && NET.mySeat === s && !G.ai[s];
  if (UI.mode === 'hot') return !G.ai[s] && (UI.holder === s || (UI.holder < 0 && sharedSeat() === s));
  if (UI.mode === 'watch') return false;
  return s === UI.seat && !G.ai[s];
}
const mySeatMoves = () => { const v = actSeat(); return typeof v === 'number' && v >= 0 && mayAct(v) ? FA.validMoves(G, v) : []; };
function prefs() { try { const p = JSON.parse(localStorage.getItem('fa_prefs') || '{}'); Object.assign(UI.prefs, p.prefs || {}); if (p.speed) AIDELAY = p.speed; UI.won = p.won || {}; } catch (e) { } }
function savePrefs() { try { localStorage.setItem('fa_prefs', JSON.stringify({ prefs: UI.prefs, speed: AIDELAY, won: UI.won })); } catch (e) { } }
function saveGame() { try { if (G && !G.result && UI.mode !== 'net' && !(UI.cfg && UI.cfg.tutorial)) { localStorage.setItem('fa_save', JSON.stringify({ G, mode: UI.mode, seat: UI.seat, holder: UI.holder, cfg: UI.cfg })); return true; } } catch (e) { } return false; }
function hasSave() { try { return !!localStorage.getItem('fa_save'); } catch (e) { return false; } }
function clearSave() { try { localStorage.removeItem('fa_save'); } catch (e) { } }
// ---------- derived numbers for the panel ----------
// the add-on boxes (boxes.js): off by default, the choice is remembered; every list of flights on the screen comes from here
const boxOn = id => !(UI.prefs.boxes2 && UI.prefs.boxes2[id] === false);   // on by default; a new key, so that everybody starts with the boxes on once
const boxesLine = () => { const b = boxesOn(); return b.length ? 'With ' + b.length + ' extra' + (b.length === 1 ? '' : 's') + ': ' + b.map(x => x.name).join(', ') + '.' : 'Base box only.'; };
const boxSays = () => { const n = boxesOn().length; return n === FA.BOXES.length ? 'with all extras' : n ? 'with ' + n + ' extra' + (n === 1 ? '' : 's') : 'base box only'; };
const boxesOn = () => FA.BOXES.filter(b => boxOn(b.id));
const flightList = () => D.scenarios.concat(...boxesOn().map(b => b.scenarios));
const boxMark = s => s.box ? h('i.bxm', FA.BOXES.find(b => b.id === s.box).name) : null;
const flies = () => G.keys.includes('en0') || !!G.mods.glide;   // the approach strip is in play
// every extra rule of a flight, as ids of D.mods: its modules and what its strip and its altitude track carry
const flightMods = sc => { const sp = D.tracks[sc.trk].sp, wx = D.alt[sc.alt].slice(sc.start ? 1 : 0).map(r => r[3] || '').join(); return sc.mods.concat(wx.includes('t') ? ['turb'] : [], wx.includes('v') ? ['vis'] : [], sp.some(s => (s[3] || '').includes('t')) ? ['trust'] : []); };
// small signs of box x3 (a painted media/exp-x3-<name>.webp replaces the drawing)
const SIGN = { bell: '<path d="M12 3a6 6 0 0 1 6 6v5l2 3H4l2-3V9a6 6 0 0 1 6-6zM10 20h4"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6"/>', waves: '<path d="M3 7c3-3 6 3 9 0s6 3 9 0M3 12c3-3 6 3 9 0s6 3 9 0M3 17c3-3 6 3 9 0s6 3 9 0"/>', fog: '<path d="M2 12c5-7 15-7 20 0-5 7-15 7-20 0zM4 20L20 4"/><circle cx="12" cy="12" r="3"/>', penguin: '<path d="M12 2c4 0 5 3 5 6 3 4 3 8 1 11l-3 3H9l-3-3c-2-3-2-7 1-11 0-3 1-6 5-6z" fill="#14202c"/><path d="M12 9c3 2 4 5 3 9H9c-1-4 0-7 3-9z" fill="#fff"/><path d="M11 7l3 1-3 1z" fill="#f29a3e"/>' };
const signEl = (n, label) => { const f = window.gxExp && gxExp('exp-x3-' + n); return h('i.sgn.s-' + n, label ? { role: 'img', 'aria-label': label, title: label } : { 'aria-hidden': 'true' }, f ? h('img', { src: f, alt: '' }) : h('span', { html: '<svg viewBox="0 0 24 24">' + SIGN[n] + '</svg>' })); };
const WXWORD = { t: 'Turbulence', v: 'Bad visibility', tv: 'Storm: both' }, wxSigns = w => [w.includes('t') ? signEl('waves', 'turbulence') : null, w.includes('v') ? signEl('fog', 'bad visibility') : null];
const trackOf = () => D.tracks[G.tk];
const scenOf = () => FA.scen(G.sid);
function altRows() { return D.alt[G.alt]; }
function dieFace(v, hidden) { return hidden ? '?' : String(v); }
// legal slots for the selected die with the selected coffee change
function legalSlotsFor(d, c) { return FA.validMoves(G, actSeat()).filter(m => m.t === 'place' && m.d === d && (m.c || 0) === c).map(m => m.to); }
function pendFor() { const v = actSeat(); return G && G.pend && typeof v === 'number' ? G.pend : null; }
