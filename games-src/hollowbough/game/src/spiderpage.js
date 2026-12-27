// ===================== the spider rival on the screen (rules spider.js): her choices on the title, her figures, her place in the meadow, the line that says what she did =====================
HB.onTable = () => UI.started ? G : null;   // so her name stands wherever the solo rival is named
const spOn = () => !!(G && G.x && G.x.spider);
const SPQ = HB.SPIDER, spStore = () => { try { return JSON.parse(localStorage.getItem('hb_spider') || '{}'); } catch (e) { return {}; } };
// { lv, mood, plan, plots, who } from the pickers; extra: '' | 'plots' | a plan; who: '' alone | 'ai' with a computer player | 'hot' two people (plans and plots are for one person)
function spiderOpt() {
  const s = spStore(), lv = s.lv == null ? 1 : +s.lv, two = s.who === 'ai' || s.who === 'hot', plan = two ? null : SPQ.plans.find(p => p.key === s.extra && lv >= (p.min || 0));
  return { lv, mood: s.mood || (plan && plan.mood ? 'vain' : ''), plan: plan ? plan.key : '', plots: !two && s.extra === 'plots', who: two ? s.who : '' };
}
function spiderBlock(more) {
  const o = spiderOpt(), pick = (l, k, v, list) => h('label.seg.sppick', h('span.lbl', l), h('select', { 'data-sp': k }, list.map(([a, b]) => h('option', { value: a, selected: String(a) === String(v) ? true : null }, b))));
  const mood = SPQ.moods.find(m => m.key === o.mood), plan = SPQ.plans.find(p => p.key === o.plan);
  const alone = o.mood || o.plan || o.plots, n = Object.keys(SPQ.with(o, boxesOn())).length;
  return [h('div.spgroup',
    pick('Who plays', 'who', o.who, [['', 'Just you'], ['ai', 'You and the computer'], ['hot', 'Two people, one screen']]),
    o.who ? h('p.sm', 'Each plays alone. The most points win, but only with more than ' + SPQ.short + ' has.') : null,
    alone ? h('p.sm', o.who ? 'Moods go with the base box only.' : 'Moods and schemes go with the base box only.') : null,
    pick('She is', 'lv', o.lv, SPQ.levels.map((x, i) => [i, x.name])),
    pick('Her mood', 'mood', o.mood, [['', 'None']].concat(SPQ.moods.map(m => [m.key, m.name]))), mood ? h('p.sm', mood.text) : null,
    o.who ? null : pick('Her schemes', 'extra', o.plots ? 'plots' : o.plan, [['', 'None'], ['plots', 'A new plot each season']].concat(SPQ.plans.filter(p => o.lv >= (p.min || 0)).map(p => [p.key, 'Long plan: ' + p.name]))),
    o.plots ? h('p.sm', 'At each of her Prepares she turns over 1 of 33 plots.') : plan ? h('p.sm', plan.text) : null,
    more('The spider', 'spider', ({ ai: 'You, a computer player and ', hot: 'Two people on one screen and ' }[o.who] || 'Solo against ') + SPQ.name + (n ? '. With ' + n + (n === 1 ? ' extra' : ' extras') : '. Base box only')))];
}
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.sp; if (!k) return; const s = spStore(); s[k] = e.target.value; try { localStorage.setItem('hb_spider', JSON.stringify(s)); } catch (x) { } UI.moreOpen = true; renderStart(); });
// ---- her figures: small spiderlings on the places, she herself in the meadow
const spFig = (px, big) => '<svg viewBox="0 0 64 64" width="' + px + '" height="' + px + '" aria-hidden="true"><g fill="none" stroke="#2c1838" stroke-width="' + (big ? 3 : 4) + '" stroke-linecap="round"><path d="M22 34L10 24L5 34M22 38L9 36L5 48M24 42L13 47L12 58M42 34L54 24L59 34M42 38L55 36L59 48M40 42L51 47L52 58"/></g><ellipse cx="32" cy="24" rx="12" ry="15" fill="#5b3a8c" stroke="#2c1838" stroke-width="2.5"/><circle cx="32" cy="42" r="9.500" fill="#7d57b5" stroke="#2c1838" stroke-width="2.500"/><circle cx="28.500" cy="42" r="2.300" fill="#fff"/><circle cx="35.500" cy="42" r="2.300" fill="#fff"/><circle cx="28.800" cy="42.500" r="1.100" fill="#1b0f24"/><circle cx="35.200" cy="42.500" r="1.100" fill="#1b0f24"/>' + (big ? '<path d="M22 33Q32 27 42 33L40 29Q32 24 24 29Z" fill="#d9a441" stroke="#2c1838" stroke-width="1.500"/>' : '') + '</svg>';
function spPawn(px) { const w = h('span.pawnw.spfig', { html: spFig(px) }); w.style.setProperty('--pw', px + 'px'); return w; }
function spWhy(id) {
  if (!spOn()) return ''; const i = G.meadow.indexOf(id); if (i < 0 || !HB._.withG(G, () => HB.BOX.spider.shut(i))) return '';
  return { vain: SPQ.short + ' is vain: no card beside her can be built', greedy: SPQ.short + ' is greedy: you need 1 point token to take a card beside her', contrary: SPQ.short + ' is contrary: you hold no card of its colour to fill the gap' }[G.x.spider.mood] || '';
}
function spMeadow(e, i) {
  const s = G.x.spider; if (s.slot < 0) return;
  if (s.slot === i) { e.classList.remove('empty'); e.classList.add('spseat'); e.setAttribute('aria-label', SPQ.name + ' sits here'); e.appendChild(h('span.sphere', { html: spFig(72, true) }, h('b', SPQ.short))); return; }
  if (!s.mood || !(G.meadow[i] >= 0) || !HB._.withG(G, () => HB.BOX.spider.near(i))) return;
  const m = SPQ.moods.find(x => x.key === s.mood), shut = HB._.withG(G, () => HB.BOX.spider.shut(i));
  e.classList.add('spnear'); if (shut) e.classList.add('blocked'); const badge = h('span.wmarked.spweb', shut ? 'Not now' : { spiteful: 'She +' + Math.max(1, cdef(G.meadow[i]).pts), contrary: 'Fill the gap', greedy: '1 token', grabby: HB._.withG(G, () => HB.BOX.spider.adj(s.slot, true)).includes(i) ? 'Hers soon' : '', careless: 'All go', restless: 'She moves', famous: '+1 berry' }[s.mood] || m.name);
  if (badge.textContent) (e.querySelector('.pvc-art') || e).appendChild(badge); else e.classList.remove('spnear');
}
// ---- what she did stands in the quiet line until I act
// with a computer player its own line stands before hers
// two people: the log lines of the turn before mine, and hers since
function spSince() { const l = G.log.filter(x => x.turn === G.turn - 1 || (x.turn === G.turn && x.t.startsWith(SPQ.short + ':'))).map(x => x.t).filter(t => !/^A (solo )?game /.test(t)), hers = t => t.startsWith(SPQ.short + ':'); return l.filter(t => !hers(t)).concat(l.filter(hers)); }
function spLine() {
  if (!spOn() || G.phase === 'over') return;
  if (hotSeat()) { const a = G.players[HB.actor(G)], l = spSince(); if (l.length) { let t = l.join(' '); const mx = isPh() ? 90 : 170; if (t.length > mx) t = t.slice(0, Math.max(t.lastIndexOf(' ', mx - 12), 40)) + ', and more.'; UI.rline = { g: G, a: 'G', m: {}, t: isPh() ? t : t + ' ' + a.name + '\'s turn.' }; return; } } if (UI.rline && UI.rline.g === G && UI.rline.a !== 'G') UI.spPal = { g: G, turn: G.turn, t: UI.rline.t };
  const pal = UI.spPal && UI.spPal.g === G && UI.spPal.turn === G.turn ? UI.spPal.t.replace(/\.?$/, '. ') : '', a = G.players[HB.actor(G)], next = a.ai ? '.' : hotSeat() ? '. ' + a.name + '\'s turn.' : '. Your turn.';
  const s = G.x.spider, l = s.did.length ? s.did : s.last; let t = SPQ.short + ': ' + l.map(x => x[0].toLowerCase() + x.slice(1)).join(', '); const mx = Math.max(48, (isPh() ? 78 : 150) - (isPh() ? pal.length / 2 : 0)); if (t.length > mx) t = t.slice(0, Math.max(t.lastIndexOf(',', mx - 16), 20)) + ', and more'; UI.rline = l.length ? { g: G, a: 'G', m: {}, t: pal + t + (s.done ? '. Her year is over.' : isPh() ? '.' : next) } : null;
}
