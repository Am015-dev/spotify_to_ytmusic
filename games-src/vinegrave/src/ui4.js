// ===================== part 9 (last: it starts the page): the first game, the card after each round, Story (gx-campaign), boot =====================
/* The first game IS the full game on the full table against a gentle rival. Nothing is hidden or locked: a round only decides what is explained. Saved in its own slot. */
const STAGE = {   // round 1 is taught on the table (first.js); from round 2 the card after the round says what is new
  2: { t: 'New: helpers on the climb', p: 'Climb with the magnifier first: it brings the points. The notebook follows it and hires helpers. A helper does something for you every round, for free.', pic: () => PIC.glass(HEX[0]) + PIC.note(HEX[0]) + PIC.help('digger') },
  3: { t: 'New: gifts for idols', p: 'Touch an idol you found and set it in a shrine of your mat: you get a gift at once. The idol keeps its 3 points, only the small number under it is gone.', pic: () => PIC.idol('idol-sun') + PIC.temple() + PIC.glass(HEX[0]) },
  4: { t: 'Two rounds left: count the points', p: 'Choose where your points come from now: the climb, a guardian, a ruin with an idol, or cards with stars.', pic: () => PIC.guard('stone-ape') + PIC.temple() + PIC.idol('idol-sun') },
  5: { t: 'The last round', p: 'Goods you keep are worth nothing at the end. Turn them all into points: climb, beat guardians, buy cards with stars.', pic: () => PIC.obj('crate') + PIC.temple() + PIC.guard('stone-ape') }
};
function startFirst() { startGame('first', { np: 2, lvl: 'gentle', seed: 21, setup: g => { g.fg = { did: {} }; } }); }
function firstDone() { UI.prefs.firstDone = true; savePrefs(); try { localStorage.removeItem(FIRSTKEY); } catch (e) { } }
function idleHelp() {   // about 10 seconds without a move in the first game: the line says where help is
  clearTimeout(idleHelp.t); if (UI.mode !== 'first' || !myTurn()) return; const k = turnKey(); idleHelp.t = setTimeout(() => { if (G && myTurn() && turnKey() === k && !UI.sel && !G.q && !fgNow(legal())) { $('#note').textContent = 'Touch anything to see it. The lamp shows a plan.'; const b = $('#pacts [data-a=hint]'); if (b) b.classList.add('call'); } }, 10000);
}
function roundCard(was) {   // a new round: explorers are home, new cards in hand. In the first game a card says what happened and what is new
  const me = G.p[UI.view], got = was.p[UI.view], mine = me.hand.filter(id => V.CARDS[id].t === 'item' && got.hand.indexOf(id) < 0); UI.fresh = mine; UI.undo = []; UI.chain = []; UI.rung = {}; UI.got = null; UI.lastR = ''; const all = !!UI.batch; if (all) endBatch(); else { UI.seen = []; UI.tip = ''; }
  const fled = (G.ev || []).some(e => e.k === 'fear' && e.s === UI.view); if (fled) { sfx.play('fear'); UI.tip = 'You left a guardian standing: one Dread card. ' + (UI.tip || ''); } if (!UI.tip && G.x && G.x.red) UI.tip = once('red', 'Red moon: each round two items and two artifacts leave the stall.'); if (!UI.tip) UI.tip = mine.length ? `Your ${V.CARDS[mine[0]].name} is in your hand.` : 'Everyone is home. You drew up to 5 cards.';
  if (UI.humans.length > 1 || UI.fast || inLesson()) { toast('Round ' + G.round + ' of ' + G.rounds + (G.round === G.rounds ? ': the last one' : '')); markRound(); return false; }
  const T0 = table(), M = G.mark || {}, a = T0.P.find(x => x.i === UI.view), b = T0.P.filter(x => x !== a).sort((x, y) => y.n - x.n)[0], st = UI.mode === 'first' && STAGE[G.round], up = (x, k) => x.sc[k] - ((M[x.i] || {})[k] || 0), sg = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', sum = x => SRC.reduce((n, z) => n + up(x, z[0]), 0), S = SRC.filter(z => up(a, z[0]) || up(b, z[0]));
  const ln = a.n === b.n ? `You and ${short(b.i)} are level at ${a.n}.` : `${a.n > b.n ? 'You lead' : short(b.i) + ' leads'} ${Math.max(a.n, b.n)} to ${Math.min(a.n, b.n)}${T0.why ? ', by ' + T0.why : ''}.`, c = $('#stagec'), pw = x => `<span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span>${esc(short(x.i))}`;
  c.innerHTML = `<div class="tbox"><h2>Round ${was.round} gave</h2><table class="sct"><tr><th></th><th>${pw(a)}</th><th>${pw(b)}</th></tr>${S.map(z => `<tr><td>${catPic(z[1])}${z[2] === 'Guards' ? 'Guardians' : z[2]}</td><td>${sg(up(a, z[0]))}</td><td>${sg(up(b, z[0]))}</td></tr>`).join('') || '<tr><td>No points yet</td><td>0</td><td>0</td></tr>'}<tr class="tot"><td>This round</td><td>${sg(sum(a))}</td><td>${sg(sum(b))}</td></tr></table><p class="tag2">${esc(ln)}</p>${storyLine()}${st ? `<div class="newt"><div class="tpic" aria-hidden="true">${st.pic()}</div><p><b>${st.t}.</b> ${st.p}</p></div>` : ''}<div class="tbtns"><button type="button" class="btn go" data-a="stagego">Go on: round ${G.round}${G.round === G.rounds ? ', the last' : ''}</button></div></div>`;
  markRound(); save(); c.hidden = false; UI.busy = true; return true;
}
function markRound() { G.mark = {}; table().P.forEach(x => { G.mark[x.i] = x.sc; }); }   // where the points stood when this round began
UIACT.stagego = () => { $('#stagec').hidden = true; UI.busy = false; CH.w = 0; render(); goOn(); };
// ---------------------------------------------------------------- Story
function campStart(def) { return startGame('vs', Object.assign(VG.stopGame(def), { camp: def })); }
function campMetrics(g) {
  const me = VG.score(g, 0), p = g.p[0], best = Math.max(...g.p.slice(1).map((x, i) => VG.score(g, i + 1).total));
  return { won: g.winner === 0, score: me.total, margin: me.total - best, guards: p.guards.length, found: p.found || 0, glass: p.glass, helpers: p.helpers.length, shrines: p.idols.filter(d => d.used).length, bought: p.deck.concat(p.play, p.hand).filter(k => V.CARDS[k].cost).length, first: g.templeOrder[0] === 0 ? 1 : 0, rounds: g.round };
}
function campIsWon(g, def) { const m = campMetrics(g), t = def.goal.test; return m.won && (!t || m[t.k] >= t.v); }
function campLine() { try { const pr = GXC.progress(), ch = window.CAMPAIGN.chapters, n = ch.findIndex(c => !(pr.ch[c.id] && pr.ch[c.id].beaten)); return n < 0 ? 'All ' + ch.length + ' stops done' : 'Stop ' + (n + 1) + ' of ' + ch.length; } catch (e) { return ''; } }
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  GXC.init({ game: 'vinegrave', data: window.CAMPAIGN,
    startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    journey: Object.assign({}, VG_PLACE, campHooks),
    onExit: () => { UI.camp = null; showTitle(); },
    scores: g => g.p.map((p, i) => VG.score(g, i).total), seats: g => g.p.map((p, i) => ({ name: i === 0 ? 'You' : p.name, me: i === 0, ai: p.ai || undefined })) });
}
function storyOpen() { if (typeof GXC === 'undefined') return; closeSlip(); $('#start').hidden = true; GXC.open(); }
// ---------------------------------------------------------------- boot
function boot() {
  GX.init({ key: 'vg' }); drawers(); refInit(); menu(); campInit(); musicInit();
  if (window.GNS && GNS.achievements) try { GNS.achievements('vinegrave', [{ id: 'win', name: 'Expedition leader', how: 'Win a game against computer explorers.', test: r => r.won && r.mode === 'vs' }, { id: 'sixty', name: 'Temple scholar', how: 'Score 60 or more.', test: r => r.score >= 60 }]); } catch (e) { }
  if (window.GXV) GXV.watch(() => { if (G && UI.started) { CH.w = 0; render(); } });
  UI.fast = new URLSearchParams(location.search).get('fast') === '1';
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const ov = document.querySelector('body > .gxc:not([hidden])'); if (ov && !(typeof GXC !== 'undefined' && GXC.active())) { try { GXC.close(); } catch (x) { } if (!G || G.phase !== 'play') showTitle(); } });
  showTitle();
}
window.UI = UI; Object.defineProperty(window, 'G', { get: () => G, configurable: true });
boot();
