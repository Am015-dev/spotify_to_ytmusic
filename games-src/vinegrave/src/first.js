// ===================== the first game teaches the rules: the aim, what a turn is, then every kind of action once, when it can really be done =====================
/* State in G.fg (saved with the game, taken back with a move): did = kinds of action done at least once, one = the first main action is over. Off in every other mode. */
const fgOn = () => UI.mode === 'first' && !!G && !!G.fg;
const FGK = {   // in the order they are taught. b = the order on the line, w = why, n = the row on the card
  free: { n: 'Play a card with a lightning', d: 'free, as many as you like', b: 'Play a lightning card. It is free.', w: 'It gives goods and does not use up your turn.', pic: () => PIC.obj('grant') },
  dig: { n: 'Send an explorer to a camp', d: 'you get its goods', b: 'Send an explorer to a lit camp.', w: 'A card with a boot pays the trip. You get the goods of the camp.', pic: () => PIC.pawn(HEX[0]) },
  beat: { n: 'Beat a guardian beside you', d: '5 points', b: 'Beat the guardian beside you.', w: 'It is worth 5 points. Leave it standing and you take a Dread card.', pic: () => PIC.guard('stone-ape') },
  disc: { n: 'Find a hidden ruin', d: 'an idol, 3 points', b: 'Find a hidden ruin.', w: 'You get its goods and an idol for 3 points. But a guardian wakes.', pic: () => PIC.idol('idol-sun') },
  climb: { n: 'Climb one step', d: 'pay goods, get the prize of the step', b: 'Climb one step to the temple.', w: 'You pay goods and take the prize of the step. High steps give the most points.', pic: () => PIC.glass(HEX[0]) },
  buy: { n: 'Buy a card at the stall', d: 'better cards, and points at the end', b: 'Buy a card at the stall.', w: 'Items cost coins, artifacts compasses. It is points at the end too.', pic: () => PIC.obj('crate') },
  pass: { n: 'Pass', d: 'when nothing good is left', b: 'Nothing good left? Then pass.', w: 'When all have passed, the round ends and your explorers come home.', pic: null }
};
const FGMAIN = ['dig', 'disc', 'beat', 'climb', 'buy'];
function fgKind(m) {
  const c = m.t === 'play' ? V.CARDS[G.p[UI.view].hand[m.i]] : null;
  return c ? (c.free && !m.b ? 'free' : null) : m.t === 'res' || m.t === 'temple' ? 'climb' : FGK[m.t] ? m.t : null;
}
// what is taught now: the first kind not done yet that is possible, else null (then the line is the usual one)
function fgNow(L) {
  if (!fgOn() || !myTurn() || G.q) return null; const D = G.fg.did, of = k => L.filter(m => fgKind(m) === k);
  const k = Object.keys(FGK).find(k => !D[k] && k !== 'pass' && of(k).length); if (k) return { k, L: of(k) };
  return !D.pass && !L.some(m => FGMAIN.indexOf(fgKind(m)) >= 0) ? { k: 'pass', L: of('pass') } : null;
}
function fgLight(x) {   // light only what belongs to the lesson: the other things keep working, but do not glow
  $$('.lit').forEach(e => e.classList.remove('lit', 'l-ruin', 'l-climb', 'l-card', 'l-guard')); const cl = { dig: 'l-ruin', disc: 'l-ruin', beat: 'l-guard', climb: 'l-climb' }[x.k] || 'l-card', E = [];
  if (x.k === 'climb') E.push(...$$('.st.nx')); else if (x.k === 'pass') E.push($('#passbtn'));
  else x.L.forEach(m => E.push(x.k === 'free' ? $(`#hand .cd[data-i="${m.i}"]`) : x.k === 'buy' ? $(`#row .cd[data-r="${m.r}"]`) : $(`.site[data-i="${m.s}"]`)));
  if (x.k === 'buy' && phone() && !UI.stall) E.push($('#stallB')); $$('.glow').forEach(e => { if (E.indexOf(e) < 0) e.classList.remove('glow'); }); if (x.k !== 'climb') $$('.st.nx').forEach(e => e.classList.remove('nx'));
  E.forEach(e => { if (e) e.classList.add('lit', cl); });
}
function fgSay(x) { const F = FGK[x.k], t = x.k === 'buy' && phone() && !UI.stall ? 'Open the stall and buy a card.' : F.b; if (phone()) { say(t); $('#note').textContent = F.w; } else say(t, F.w); }
// the two cards before the first move; the second one opens again with "Your turn"
const fgRow = (pic, n, d, v, on) => `<li${on ? ' class="on"' : ''}><i class="fp" aria-hidden="true">${pic}</i><span><b>${n}</b><small>${d}</small></span>${v ? `<em>${v}</em>` : on ? '<em class="tick">done</em>' : ''}</li>`;
function fgCard(html) { const f = $('#stagec'); f.innerHTML = `<div class="tbox fg">${html}</div>`; f.hidden = false; UI.busy = true; clearTimeout(idleHelp.t); }
function fgAim() {
  const st = ic('star', 'points');
  fgCard(`<h2>The aim</h2><p class="fgl">Have the <b>most points</b> after <b>5 rounds</b>. Points come from:</p><ul class="fgr">${
    fgRow(PIC.temple(), 'The climb', 'the higher, the more. First in the temple:', templeVP() + st)}${fgRow(PIC.guard('stone-ape'), 'Guardians', 'each one you beat', V.GUARD_VP + st)}${fgRow(PIC.idol('idol-sun'), 'Idols', 'each one you find in a ruin', '3' + st)}${
    fgRow(PIC.obj('crate'), 'Cards', 'the star on each card you buy', st)}${fgRow(PIC.obj('dread'), 'Dread', 'each card of fear in your deck', '−1' + st)}</ul><div class="tbtns"><button type="button" class="btn go" data-a="fgturn">Next: what I do on my turn</button></div>`);
}
function fgTurn() {
  const D = G.fg.did, row = k => fgRow(FGK[k].pic(), FGK[k].n, FGK[k].d, '', D[k]);
  fgCard(`<h2>Your turn</h2><p class="fgl">Do <b>one</b> of these. Then your rival does one.</p><ul class="fgr">${FGMAIN.map(row).join('')}</ul><p class="fgl">Before or after it, for <b>free</b>:</p><ul class="fgr">${row('free')}</ul>
    <p class="fgn">Use each hand card once a round: for what it does, <b>or</b> for the travel sign in its corner, to pay a trip.</p><p class="fgn"><b>Pass</b> when nothing good is left. When both have passed, the explorers come home and the next round starts with new cards.</p><div class="tbtns"><button type="button" class="btn go" data-a="fggo">${G.fg.seen ? 'Back to the table' : 'Start my first turn'}</button></div>`);
}
UIACT.fgturn = () => { if (fgOn() && (!$('#stagec').hidden || myTurn())) { UI.sel = null; closeSlip(); fgTurn(); } };
UIACT.fggo = () => { $('#stagec').hidden = true; UI.busy = false; G.fg.seen = 1; save(); CH.w = 0; render(); goOn(); };
