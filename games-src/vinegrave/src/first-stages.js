// ===================== the first game as 5 named stages, one per round: bar line, opening card, "I know this", one-time lines =====================
/* In G.fg (saved with the game): op = the last round whose opening card was closed, skip = rounds the player knows, said = one-time lines and the turn they were said on. */
const STG = [null,   // [name, what is new and my goal, pictures]
  ['Explore', 'Most points after 5 rounds wins. Each turn: explore, fight, climb or buy. Lightning cards are free. Goal: score points.', () => PIC.temple() + PIC.guard('stone-ape') + PIC.idol('idol-sun')],
  ['Helpers', 'New: your notebook follows the magnifier up and hires helpers. Goal: climb a step.', () => PIC.glass(HEX[0]) + PIC.note(HEX[0]) + PIC.help('digger')],
  ['Idol gifts', 'New: touch an idol you found, set it in a shrine, get a gift. Goal: use one.', () => PIC.idol('idol-sun') + PIC.temple()],
  ['Count the points', 'Two rounds left. Goal: pick your points: climb, guardians, idols, or cards with stars.', () => PIC.guard('stone-ape') + PIC.temple() + PIC.idol('idol-sun')],
  ['The finish', 'The last round. Leftover goods score nothing. Goal: turn them all into points.', () => PIC.obj('crate') + PIC.temple() + PIC.guard('stone-ape')]
];
const stName = r => `Stage ${r} of ${G.rounds}: ${STG[r][0]}`;
const stSkip = () => !!(G.fg.skip && G.fg.skip[G.round]);
function stBar() { document.body.classList.add('fgbar'); $('#barstat').innerHTML = `<span class="stg"><b>Stage ${G.round} of ${G.rounds}:</b> ${STG[G.round][0]}</span>`; }
function stOpen() {
  const r = G.round, [, t, pic] = STG[r];
  fgCard(`<h2>${stName(r)}</h2><div class="newt"><div class="tpic" aria-hidden="true">${pic()}</div><p>${t}</p></div><div class="tbtns"><button type="button" class="btn go" data-a="stplay">Play stage ${r}</button><button type="button" class="btn" data-a="stknow">I know this</button></div>`);
}
function stClose(known) { if (!fgOn()) return; G.fg.op = G.round; G.fg.seen = 1; if (known) (G.fg.skip || (G.fg.skip = {}))[G.round] = 1; $('#stagec').hidden = true; UI.busy = false; save(); CH.w = 0; render(); goOn(); }
UIACT.stplay = () => stClose(false); UIACT.stknow = () => stClose(true);
// what no lesson covers: the two words on ruins, said once each, when such a ruin can first be found, with that ruin lit
const STWORD = { drop: '“drop 1” means: throw one of your cards away for good.', wake: '“wake” means: a used helper is ready to work again.' };
function stTip(L, x) {
  if (!fgOn() || stSkip() || (x && (x.k === 'disc' || x.k === 'pass'))) return; const S = G.fg.said || (G.fg.said = {}), k = turnKey();
  for (const w in STWORD) {
    if (S[w] && S[w] !== k) continue;
    const e = L.filter(m => m.t === 'disc').map(m => $(`.site[data-i="${m.s}"]`)).find(e => e && e.textContent.includes(w)); if (!e) continue;
    S[w] = k; e.classList.add('lit', 'l-ruin'); $('#note').textContent = STWORD[w]; return;
  }
}
