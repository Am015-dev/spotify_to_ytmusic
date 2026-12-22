// ===================== part 4: the first game (one real game in stages), Story (gx-campaign), boot =====================
/* The first game IS a full game against an easy rival. Round = stage: 1 explorers and goods, 2 the stall, 3 ruins, 4 the climb = everything.
   What is not taught yet is not on the table (G.gate, engine.js). Saved in its own slot, so it goes on at the same round. */
const STAGE = {
  1: { tip: 'Put an explorer on a place by the shore.' },
  2: { t: 'New: the stall', p: 'A card you buy comes back to your hand in a later round. Cards are points too.', tip: 'Buy a card, or gather more first.', pic: () => PIC.obj('machete') + PIC.obj('sextant') + PIC.obj('crate') },
  3: { t: 'New: hidden ruins', p: '3 compasses find one. An idol inside is 3 points. Beat its guardian for 5 more.', tip: 'Got 3 compasses? Find a ruin.', pic: () => PIC.hidden(1, 0) + PIC.idol('idol-frog') + PIC.guard('stone-ape') },
  4: { t: 'New: the climb', p: 'Tablets, arrowheads and jewels take you up to the temple. A pink dot: extra for the first there. This is now the full game.', tip: 'Climb now, or go for ruins?', pic: () => PIC.glass(HEX[0]) + PIC.temple() + PIC.note(HEX[0]) }
};
const FIRST_ROW = ['machete', 'rope', 'sextant', 'crate', 'pickaxe', 'sun-disc'];
function startFirst() {
  startGame('first', { np: 2, lvl: 'easy', seed: 21, setup: g => {   // the stall starts with cards that only give goods: nothing on them needs a rule from a later round
    const plain = id => V.CARDS[id].ops.every(o => o.g), sort = d => d.filter(x => !plain(x)).concat(d.filter(plain));
    g.row.forEach((id, r) => { if (id) (V.CARDS[id].t === 'item' ? g.items : g.arts).push(id); }); g.items = g.items.filter(x => FIRST_ROW.indexOf(x) < 0); g.arts = g.arts.filter(x => FIRST_ROW.indexOf(x) < 0); g.items = sort(g.items); g.arts = sort(g.arts); g.row = FIRST_ROW.slice(); g.gate = 1; g.open = 0;
  } });
}
const stageNow = () => Math.min(4, Math.max(G.round, G.open || 0));
function firstEnter() { G.gate = stageNow(); UI.tip = STAGE[G.gate].tip; }
function firstDone() { UI.prefs.firstDone = true; savePrefs(); try { localStorage.removeItem(FIRSTKEY); } catch (e) { } }
function firstRate(m) {   // after a weak move: one calm sentence on my next turn, no stop
  UI.tip = ''; if (UI.mode !== 'first' || m.t === 'pass') return; if (!G.told) { G.told = 1; UI.tip = 'Stall, ruins and temple open in later rounds.'; return; } const E = evalMoves(), i = E.findIndex(x => VG.same(x.m, m) && VG.same(m, x.m)); if (i > 0 && E[0].v - E[i].v > 2.6) UI.tip = 'That works. Stronger was: ' + ideaOf(E[0]).t.replace(/^(\w+): /, (a, w) => w.toLowerCase() + ' ') + '.';
}
function idleHelp() {   // about 8 seconds without a move in the first game: the ideas wave once more
  clearTimeout(idleHelp.t); $('#ideas').classList.remove('nudge'); if (UI.mode !== 'first' || !myTurn()) return; const k = turnKey(); idleHelp.t = setTimeout(() => { if (G && myTurn() && turnKey() === k && !UI.sel && UI.ideas.length) { $('#ideas').classList.add('nudge'); say('Your turn.', 'Touch one of these ideas to see it.'); } }, 8000);
}
function roundCard(was) {   // a new round: explorers are home, new cards in hand. In the first game a card says what happened and what is new
  const me = G.p[UI.view], got = was.p[UI.view], mine = me.hand.filter(id => V.CARDS[id].t === 'item' && got.hand.indexOf(id) < 0); UI.fresh = mine; UI.undo = null; UI.seen = []; UI.rung = {}; UI.lastR = '';
  const fled = (G.ev || []).some(e => e.k === 'fear' && e.s === UI.view); UI.tip = fled ? 'You left a guardian standing: one Dread card.' : mine.length ? `Your ${V.CARDS[mine[0]].name} is in your hand.` : 'Explorers are home. You drew up to 5 cards.';
  if (fled) sfx.play('fear'); if (UI.mode !== 'first') { toast('Round ' + G.round + ' of ' + G.rounds); return false; }
  const T0 = table(), old = G.gate, b = T0.P.find(x => x.i !== UI.view), a = T0.P.find(x => x.i === UI.view); G.gate = stageNow(); save(); if (G.gate === old) return false;
  const st = STAGE[G.gate], ln = old === 1 ? `You brought home ${a.n} goods, ${short(b.i)} ${b.n}. You keep them all. Scores are now points: shrines 5, Dread −2.` : a.n === b.n ? `You and ${short(b.i)} are level at ${a.n}.` : `${a.n > b.n ? 'You lead' : short(b.i) + ' leads'} ${Math.max(a.n, b.n)} to ${Math.min(a.n, b.n)}${T0.why ? ', by ' + T0.why : ''}.`;
  if (!mine.length || G.gate !== 3) UI.tip = st.tip; const c = $('#stagec');
  c.innerHTML = `<div class="tbox"><p class="tag2">${esc(ln)}</p><div class="tpic" aria-hidden="true">${st.pic()}</div><h2>${st.t}</h2><p>${st.p}</p><div class="tbtns"><button type="button" class="btn go" data-a="stagego">Start round ${G.round}</button>${G.gate < 4 ? '<button type="button" class="link" data-a="knowall">I know this. Show the full game</button>' : ''}</div></div>`;
  c.hidden = false; UI.busy = true; return true;
}
UIACT.stagego = () => { $('#stagec').hidden = true; UI.busy = false; CH.w = 0; render(); goOn(); };
UIACT.knowall = () => { G.open = 4; G.gate = 4; UI.tip = STAGE[4].tip; save(); UIACT.stagego(); };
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
