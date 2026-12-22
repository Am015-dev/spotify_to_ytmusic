// ===================== part 9: the journey "Kestrel at Nine" (campaign.json, journey-story.json; the map is shell/gx-journey.js, the drawings scenery.js and place.js) =====================
// The rules of a stop and the help from the ground come from journey-rules.js; the normal game never changes. How it is told: JOURNEY.md.
UI.camp = null;
const CAMP_KEY = 'gns-campaign-approach', HANGAR_KEY = 'fa-hangar';
const CAMP_SEATS = () => [{ name: 'You', me: true }, { name: 'Ravi', ai: 'normal' }];
const campStop = id => window.CAMPAIGN.chapters.find(c => c.id === id);
// the easier try after two losses: three more steps of help
function campHelp(def) { const lad = FAJ.ladder(def), at = def.help[['easy', 'medium', 'hard'].indexOf(def.level || 'medium')] || 0; return lad[Math.min(lad.length - 1, at + (def.easy ? 3 : 0))]; }
function campSetup(g, def) { FAJ.prepare(g, def.setup, campHelp(def), hangar().kit); }   // right after FA.newGame (ui3.js)
function campHelpText(def) {
  const h = campHelp(def), n = (k, one, many) => h[k] ? h[k] + ' ' + (h[k] === 1 ? one : many) : '', k = FAJ.KIT[hangar().kit], and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const set = [n('g', 'pair of wheels down', 'pairs of wheels down'), n('f', 'flap out', 'flaps out'), n('b', 'brake set', 'brakes set'), n('i', 'brake column swept free', 'brake columns swept free')].filter(Boolean), have = [n('c', 'coffee', 'coffees'), n('r', 'reroll', 'rerolls')].filter(Boolean);
  const all = have.concat(set, h.p ? [h.p + (h.p === 1 ? ' plane' : ' planes') + ' sent away'] : []);
  return [all.length ? 'Help from the ground: ' + and(all) + '.' : '', k ? k.name + ' on board: ' + k.text : ''].filter(Boolean).join(' ');
}
function campMetrics(g) {
  const u = g.used || {};
  return { won: !!(g.result && g.result.win), maxTilt: u.maxTilt || 0, coffee: g.coffee, rerolls: g.rrHand, fuel: g.pl.kero, coffeeSpent: u.coffeeSpend || 0, radio: u.radioClear || 0, brakeMargin: g.landSpeed >= 0 ? (g.landBrake >= 0 ? g.landBrake : FA.brakeVal(g)) - g.landSpeed : 0 };
}
function campStart(def) {
  const s = def.setup; UI.seed = null; closeRS(); try { GX.close(); } catch (e) { }
  newGame('vs', { scenario: s.scenario, role: s.role || 0, level: 'normal', abil: s.abil || [], camp: def, tipsOff: !def.hints });
  UI.camp = def; UI.coach.level = def.hints ? 'full' : 'off'; toast(def.goal.text);
}
// after the landing: what happened is told first, then the kit's card shows what it earned
function campFinish() {
  const def = UI.camp, g = G, won = FAJ.won(g, def), m = campMetrics(g), n = won ? 1 + def.stars.slice(1).filter(x => GXC.testStar(x.test, m)).length : 0;
  const hg = hangar(), got = won ? def.boss ? 5 : 3 : 1; hg.miles += got; hangarSave(hg);
  campTell(def.id, won ? 'won' : 'lost', n === 3 ? 'big' : n === 1 && m.brakeMargin === 0 ? 'close' : '').then(() => { try { GXC.finish(g); const l = document.querySelector('.gxj-card dl'); if (l) l.insertAdjacentHTML('beforeend', '<dt>Miles</dt><dd>' + got + ' more, ' + hg.miles + ' in all</dd>'); } catch (e) { console.error(e); } });
}
function campOpen() { if (typeof GXC === 'undefined') return; closeRS(); GXC.open(); }
function campOn() { return !!(UI.camp && typeof GXC !== 'undefined' && GXC.active()); }
{ const _ng = newGame; newGame = function (mode, o) { if (!(o && o.camp)) UI.camp = null; return _ng.apply(this, arguments); }; }
// the acted scenes run on the shared stage (shell/gx-story.js)
function campTell(id, phase, how) { return new Promise(done => { if (typeof GXS === 'undefined' || !GXS.play) return done(); GXS.play(id, phase, done, how); }); }

// ---- the hangar: miles, three paint jobs, three pieces of kit
const PAINT = { blue: { name: 'Mail blue', c: '#2f6fd0', miles: 0 }, orange: { name: 'Ravi orange', c: '#e07a1f', miles: 8 }, rose: { name: 'Harbour rose', c: '#d0577b', miles: 8 }, green: { name: 'Lake green', c: '#2f8f74', miles: 10 } };
function hangar() { let h = null; try { h = JSON.parse(localStorage.getItem(HANGAR_KEY)); } catch (e) { } h = h && typeof h === 'object' ? h : {}; h.miles = h.miles | 0; h.own = Array.isArray(h.own) ? h.own : []; h.paint = PAINT[h.paint] ? h.paint : 'blue'; h.kit = FAJ.KIT[h.kit] && h.own.includes(h.kit) ? h.kit : ''; return h; }
function hangarSave(h) { try { localStorage.setItem(HANGAR_KEY, JSON.stringify(h)); } catch (e) { } }
function campPlane(c) { return { src: FAS.uri('jet' + c, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-38 -30 76 36" width="304" height="144">${FAS.jet(c)}</svg>`), ar: 76 / 36 }; }
function campHangar() {
  const hg = hangar(), row = (k, x, kind, pic) => { const own = !x.miles || hg.own.includes(k), on = hg[kind] === k; return `<button type="button" data-hg="${kind}:${k}" aria-pressed="${on}"${own || hg.miles >= x.miles ? '' : ' disabled'}>${pic}<b>${x.name}</b>${x.text ? '<span>' + x.text + '</span>' : ''}<em>${on ? 'On board' : own ? 'Take it' : x.miles + ' miles'}</em></button>`; };
  GXJ.sheet('Hangar', `<h3>Hangar</h3><p class="gxj-line fa-x">You have ${hg.miles} miles. A landing earns 3, a boss 5, a lost flight 1.</p><div class="fa-hg">${Object.keys(FAJ.KIT).map(k => row(k, FAJ.KIT[k], 'kit', '')).join('')}</div><p class="gxj-k">One piece of kit flies along. Tap it again to leave it here.</p><div class="fa-hg four">${Object.keys(PAINT).map(k => row(k, PAINT[k], 'paint', `<img src="${campPlane(PAINT[k].c).src}" alt="">`)).join('')}</div>`, [], () => GXC.open());
  document.querySelectorAll('[data-hg]').forEach(b => b.addEventListener('click', () => {
    const [kind, k] = b.dataset.hg.split(':'), x = kind === 'kit' ? FAJ.KIT[k] : PAINT[k], h = hangar();
    if (x.miles && !h.own.includes(k)) { if (h.miles < x.miles) return; h.miles -= x.miles; h.own.push(k); h[kind] = k; } else h[kind] = kind === 'kit' && h.kit === k ? '' : k;
    hangarSave(h); campHangar(); const q = document.querySelector(`[data-hg="${b.dataset.hg}"]`); if (q) q.focus();
  }));
}
// ---- the tape: one piece for every landing, played as one talk
function campTape() {
  const P = GXC.progress(), T = window.FA_STORY.tape, L = window.CAMPAIGN.chapters, got = c => { const s = P.ch[c.id]; return s && s.beaten && !s.skipped; }, n = L.filter(got).length, known = got(campStop('c13'));
  const two = c => T[c.id].length > 1;
  GXJ.sheet('The tape', `<h3>The tape</h3><p class="gxj-line fa-x">${n ? n + ' of ' + L.length + ' pieces.' : 'Empty.'} Every landing adds one.</p><ol class="fa-tape">${L.map((c, i) => got(c) ? `<li><b>${i + 1}</b><div>${T[c.id].map(t => `<p${t[0] === '+' ? ' class="her"' : ''}>${two(c) ? `<i>${t[0] === '+' ? known ? 'Left seat' : 'New voice' : 'Right seat'}</i>` : ''}${t.replace('+', '')}</p>`).join('')}</div></li>` : '').join('')}</ol>`, [], GXJ.shut);
}
function campLine() { try { const p = GXC.progress(), ch = window.CAMPAIGN.chapters, k = ch.findIndex(c => !(p.ch[c.id] && p.ch[c.id].beaten)); return k < 0 ? 'All ' + ch.length + ' landings done' : 'Stop ' + (k + 1) + ' of ' + ch.length; } catch (e) { return ''; } }
// a save of the old 15 chapters keeps its place: landings that are new in between count as passed over, without marks, and can be flown any time
function campOldSave() {
  try {
    const P = JSON.parse(localStorage.getItem(CAMP_KEY)); if (!P || P.v !== 1 || P.route) return; const L = window.CAMPAIGN.chapters, last = L.reduce((a, c, i) => P.ch[c.id] && P.ch[c.id].beaten ? i : a, -1);
    for (let i = 0; i < last; i++) if (!(P.ch[L[i].id] && P.ch[L[i].id].beaten)) P.ch[L[i].id] = Object.assign({ stars: 0 }, P.ch[L[i].id], { beaten: true, skipped: true });
    P.route = 1; localStorage.setItem(CAMP_KEY, JSON.stringify(P));
  } catch (e) { }
}
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  campOldSave();
  const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); return b; };
  GXC.init({
    game: 'approach', data: window.CAMPAIGN, startChapter: campStart, isWon: (g, def) => FAJ.won(g, def), metrics: campMetrics,
    onExit: () => { UI.camp = null; showStart(); }, scores: g => [g.result && g.result.win ? 1 : 0, 0], seats: CAMP_SEATS,
    journey: Object.assign({}, window.FA_PLACE, {
      markName: 'star', goOn: true, done: 'The route stays open.', figure: c => c ? FAS.picture(c) : null, me: () => campPlane(PAINT[hangar().paint].c),
      mark: on => `<path d="M12 1.6l3.1 5.9 6.7 1-4.8 4.6 1.1 6.4L12 16.4l-6.1 3.1L7 13.1 2.2 8.5l6.7-1z" fill="${on ? '#f2b01e' : '#d3dbe2'}" stroke="${on ? '#8d5c00' : '#8fa0af'}" stroke-width="1.4" stroke-linejoin="round"/>`,
      strength: d => d.setup.role ? 'Ravi flies as Pilot, you are the Co-pilot' : 'You fly as Pilot, Ravi is your Co-pilot', lostLine: () => 'No landing this time. The runway is still there.',
      levelSetup: d => { d.opponent.aiLevel = 'normal'; }, startLine: campHelpText, showReward: u => u.type === 'table' || u.type === 'cardback',
      beforeStop: d => { const s = GXC.progress().ch[d.id]; return s && s.tries > 1 ? null : campTell(d.id, 'before'); },
      buttons: () => [btn('The tape', campTape), btn('Hangar', campHangar)]
    })
  });
}
campInit();
