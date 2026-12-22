// ===================== part 4: the first game (one real game in stages), Story (gx-campaign), boot =====================
/* The first game IS a full game against an easy rival. Round 1: camps, cards and the climb, already a whole small plan (two goods for one step).
   Round 2: ruins, idols, guardians, the notebook with its helpers. Round 3: the stall = the full game (G.gate, engine.js). Saved in its own slot. */
const STAGE = {
  1: { tip: 'Bring an arrowhead and a compass together: they pay the first step to the temple.' },
  2: { t: 'New: ruins and helpers', p: 'A hidden ruin holds an idol, and a guardian to beat for 5 points. Your notebook hires helpers.', tip: 'Three compasses open a ruin. Touch one to see what it costs.', pic: () => PIC.hidden(1, 0) + PIC.guard('stone-ape') + PIC.help('digger') },
  3: { t: 'New: the stall', p: 'Cards are points and work for you every round. This is now the full game.', tip: 'A card you buy now comes back while there are rounds left.', pic: () => PIC.obj('machete') + PIC.obj('crate') + PIC.obj('sun-disc') }
};
function startFirst() { startGame('first', { np: 2, lvl: 'easy', seed: 21, setup: g => { g.gate = 1; g.open = 0; } }); }
const stageNow = () => Math.min(3, Math.max(G.round, G.open || 0));
function firstEnter() { G.gate = stageNow(); UI.tip = STAGE[G.gate].tip; }
function firstDone() { UI.prefs.firstDone = true; savePrefs(); try { localStorage.removeItem(FIRSTKEY); } catch (e) { } }
function idleHelp() {   // about 10 seconds without a move in the first game: the line says where help is
  clearTimeout(idleHelp.t); if (UI.mode !== 'first' || !myTurn()) return; const k = turnKey(); idleHelp.t = setTimeout(() => { if (G && myTurn() && turnKey() === k && !UI.sel && !G.q) { say('Your turn.', 'Touch anything to see it. The lamp shows a plan.'); const b = $('#pacts [data-a=hint]'); if (b) b.classList.add('call'); } }, 10000);
}
function roundCard(was) {   // a new round: explorers are home, new cards in hand. In the first game a card says what happened and what is new
  const me = G.p[UI.view], got = was.p[UI.view], mine = me.hand.filter(id => V.CARDS[id].t === 'item' && got.hand.indexOf(id) < 0); UI.fresh = mine; UI.undo = []; UI.chain = []; UI.rung = {}; UI.lastR = ''; const all = !!UI.batch; if (all) endBatch(); else { UI.seen = []; UI.tip = ''; }
  const fled = (G.ev || []).some(e => e.k === 'fear' && e.s === UI.view); if (fled) { sfx.play('fear'); UI.tip = 'You left a guardian standing: one Dread card. ' + (UI.tip || ''); } if (!UI.tip) UI.tip = mine.length ? `Your ${V.CARDS[mine[0]].name} is in your hand.` : 'Everyone is home. You drew up to 5 cards.';
  if (UI.mode !== 'first') { toast('Round ' + G.round + ' of ' + G.rounds + (G.round === G.rounds ? ': the last one' : '')); return false; }
  const T0 = table(), old = G.gate, b = T0.P.find(x => x.i !== UI.view), a = T0.P.find(x => x.i === UI.view); G.gate = stageNow(); save(); if (G.gate === old) return false;
  const st = STAGE[G.gate], ln = a.n === b.n ? `You and ${short(b.i)} are level at ${a.n}.` : `${a.n > b.n ? 'You lead' : short(b.i) + ' leads'} ${Math.max(a.n, b.n)} to ${Math.min(a.n, b.n)}${T0.why ? ', by ' + T0.why : ''}.`; UI.tip = st.tip; const c = $('#stagec');
  c.innerHTML = `<div class="tbox"><p class="tag2">${esc(ln)}</p><div class="tpic" aria-hidden="true">${st.pic()}</div><h2>${st.t}</h2><p>${st.p}</p><div class="tbtns"><button type="button" class="btn go" data-a="stagego">Start round ${G.round}</button>${G.gate < 3 ? '<button type="button" class="link" data-a="knowall">I know this. Show the full game</button>' : ''}</div></div>`;
  c.hidden = false; UI.busy = true; return true;
}
UIACT.stagego = () => { $('#stagec').hidden = true; UI.busy = false; CH.w = 0; render(); goOn(); };
UIACT.knowall = () => { G.open = 3; G.gate = 3; UI.tip = STAGE[3].tip; save(); UIACT.stagego(); };
// ---------------------------------------------------------------- Story
const CAMP_OTHERS = { tamsin: ['Dr Okoro Bell'], quell: ['Tamsin Reed'], okoro: ['Mira Holt'], mira: ['Dr Okoro Bell'], sallow: ['Sallow (the other twin)'], vane: ['Mira Holt'], warden: [] };
function campStart(def) {
  const s = def.setup || {}, op = def.opponent || {}, np = s.players || 2, lv = def.id === 'c1' ? 'novice' : (op.aiLevel || 'normal');   /* stage 1: a gentler rival for a newcomer (R3 bug 3) */
  if (s.solo) return startGame('solo', { np: 1, solo: true, rivalLevel: lv, rivalName: 'Vane\'s crew', twist: def.twist, camp: def, seed: s.seed });
  const names = [op.name].concat(CAMP_OTHERS[op.cast] || []).slice(0, np - 1);
  return startGame('vs', { np, lvl: lv, names, twist: def.twist, camp: def, seed: s.seed });
}
function campMetrics(g) {
  const me = VG.score(g, 0), others = g.p.slice(1).map((p, i) => VG.score(g, i + 1).total).concat(g.rival ? [VG.rivalScore(g)] : []);
  const p = g.p[0];
  return { won: g.winner === 0, score: me.total, margin: me.total - Math.max.apply(null, others.length ? others : [0]), guards: p.guards.length, found: p.found || 0, research: me.research, glass: p.glass, idols: p.idols.length, rounds: g.round };
}
function campIsWon(g, def) { const m = campMetrics(g); if (!m.won) return false; if (def.goal.type === 'score') return m.score >= def.goal.value; if (def.id === 'c2') return m.found >= 2; return true; }
function campLine() { try { if (typeof GXC === 'undefined' || !window.CAMPAIGN) return ''; const pr = GXC.progress(), ch = window.CAMPAIGN.chapters, n = ch.filter(c => pr.ch[c.id] && pr.ch[c.id].beaten).length; return n ? n + ' of ' + ch.length + ' stages done' : ''; } catch (e) { return ''; } }
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  GXC.init({ game: 'vinegrave', data: window.CAMPAIGN,
    startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    portrait: who => { const f = 'portrait-' + who; return (window.VG_HAVE || []).indexOf(f) >= 0 ? 'media/' + f + '.webp' : null; },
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
  document.addEventListener('click', e => { const n = e.target.closest && e.target.closest('.gxc-node.locked'); if (!n) return; e.stopPropagation(); e.preventDefault(); toast('Win the stage before it to unlock this one.'); }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const ov = document.querySelector('body > .gxc:not([hidden])'); if (ov && !(typeof GXC !== 'undefined' && GXC.active())) { try { GXC.close(); } catch (x) { } if (!G || G.phase !== 'play') showTitle(); } });
  showTitle();
}
window.UI = UI; Object.defineProperty(window, 'G', { get: () => G, configurable: true });
boot();
