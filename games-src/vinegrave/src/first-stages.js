// ===================== the first game as 5 named stages, one per round: bar line, opening card, "I know this", one-time lines =====================
/* In G.fg (saved with the game): op = the last round whose opening card was closed, skip = rounds the player knows, said = one-time lines and the turn they were said on. */
const STG = [null,   // [name, what is new and my goal, pictures (stages 1 and 4 open with the map of points: stAim)]
  ['Explore', 'Most points after 5 rounds wins. Each turn do one: explore, fight, climb or buy. Then Tamsin does one. Lightning cards are free.'],
  ['Helpers', () => `New: the climb. Magnifier steps score ${V.bd(G).GLASS_VP.slice(1, TOP()).join(', ')}, temple ${templeVP()}. Notebook follows, hires helpers. Goal: climb a step.`, () => PIC.glass(HEX[0]) + PIC.note(HEX[0]) + PIC.help('digger')],
  ['Idol gifts', () => G.p[UI.view].idols.some(d => d.used) ? 'Idol gifts cost shrine points: the first 1, then 2, 3 and 4. Goal: use the next one only when it brings you more.' : VG.loose(G.p[UI.view]) ? 'New: set an idol you found in a shrine and get a gift. That shrine then gives no points. Goal: use one.' : 'New: an idol set in a shrine gives a gift. You hold none yet. Goal: pay 3 compasses, find a ruin, get one.', () => PIC.idol('idol-sun') + PIC.temple()],
  ['Count the points', 'Two rounds left. Goal: pick your points: climb, guardians, idols, or cards with stars.'],
  ['The finish', 'The last round. Leftover goods score nothing. Goal: turn them all into points.', () => PIC.obj('crate') + PIC.temple() + PIC.guard('stone-ape')]
];
const stName = r => `Stage ${r} of ${G.rounds}: ${STG[r][0]}`;
const stSkip = () => !!(G.fg.skip && G.fg.skip[G.round]);
function stBar() { document.body.classList.add('fgbar'); $('#barstat').innerHTML = `<span class="stg"><b>Stage ${G.round} of ${G.rounds}:</b> ${STG[G.round][0]}</span>`; }
function stOpen() {
  const r = G.round, [, t, pic] = STG[r];
  if (r === 1 || r === 4) return stAim(r);
  fgCard(`<h2>${stName(r)}</h2><div class="newt"><div class="tpic" aria-hidden="true">${pic()}</div><p>${typeof t === 'function' ? t() : t}</p></div><div class="tbtns"><button type="button" class="btn go" data-a="stplay">Play stage ${r}</button><button type="button" class="btn" data-a="stknow">I know this</button></div>`);
}
// the aim card: the score map of the game, every number from the data; stage 1 says the aim, stage 4 says what is left
const mi = n => n < 0 ? '−' + -n : '' + n;
function stAim(r) {
  const s = VG.score(G, UI.view), A = V.bd(G).ARRIVE, nb = Math.max(...V.bd(G).NOTE_VP), cv = G.row.filter(Boolean).map(id => V.CARDS[id].vp), cr = cv.length ? Math.min(...cv) + ' to ' + Math.max(...cv) : 'none now';
  const C = [[PIC.glass(HEX[0]), 'Magnifier', `first in the temple ${A[0]}, next ${A[1]}`, '1 to ' + A[0]], [PIC.note(HEX[0]), 'Notebook', 'climbs behind it', 'to ' + nb], [PIC.temple(), 'Temple tiles', 'in the temple, for goods', [...new Set(V.bd(G).TEMPLE.map(x => x.vp))].reverse().join(', ')], [PIC.idol('idol-sun'), 'Idols', 'one in every ruin', V.IDOL_VP + ' each'], [PIC.guard('stone-ape'), 'Guardians', 'one wakes at a ruin', V.GUARD_VP + ' each'], [PIC.obj('crate'), 'Cards', 'in the Stall, by the star', cr], [SYM('star'), 'Empty shrines', V.IDOL_SLOT_VP.join('+') + ', less if filled', V.IDOL_SLOT_VP.reduce((a, b) => a + b)], [PIC.obj('dread'), 'Dread', 'until you drop the card', mi(V.CARDS.dread.vp) + ' each']]
    .map(z => `<div class="aimx"><i aria-hidden="true">${z[0]}</i><b>${z[1]}</b><em>${z[3]}</em><small>${z[2]}</small></div>`).join('');
  const now = `<div class="aimx now"><i aria-hidden="true">${PIC.pawn(HEX[0])}</i><b>You now</b><em>${s.total}</em><small>${s.slots} shrines, ${mi(s.fear)} Dread</small></div>`;
  fgCard(`<h2>${stName(r)}</h2><div class="newt"><p>${STG[r][1]}</p></div><div class="aimr">${C + now}</div><div class="tbtns two"><button type="button" class="btn go" data-a="stplay">Play stage ${r}</button><button type="button" class="btn" data-a="stknow">I know this</button></div>`);
  $('#stagec').classList.add('aimc'); stRings();
}
// rings round the places the aim card names, drawn over the table; a target that is not on screen gets no ring
function stRings() {
  const c = $('#stagec'); c.querySelectorAll('.aring').forEach(e => e.remove()); if (!c.classList.contains('aimc') || c.hidden) return;
  const z = parseFloat(document.documentElement.style.zoom) || 1, box = c.querySelector('.tbox'), bb = box ? box.getBoundingClientRect() : null, B = V.bd(G), slots = VG.score(G, UI.view).slots;
  const T = [[document.querySelector('.st.top'), B.ARRIVE[0] + ' first'], [document.querySelectorAll('.site.l1.hid')[0], 'idol ' + V.IDOL_VP], [document.querySelectorAll('.site.l1.hid')[2], 'guardian ' + V.GUARD_VP], [[...document.querySelectorAll('#stallB, #row .cd')].find(e => e.getBoundingClientRect().width > 0), 'cards ★'], [$('#shr'), 'shrines ' + slots], [$('#hand .cd[data-id="dread"]'), 'Dread ' + mi(V.CARDS.dread.vp)]];
  T.forEach(([el, label]) => {
    if (!el) return; const r = el.getBoundingClientRect(); if (!r.width) return; const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (bb && cx > bb.left && cx < bb.right && cy > bb.top && cy < bb.bottom) return;
    const g = document.createElement('span'); g.className = 'aring'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `left:${(r.left - 4) / z}px;top:${(r.top - 4) / z}px;width:${(r.width + 8) / z}px;height:${(r.height + 8) / z}px`; g.innerHTML = `<b>${label}</b>`; c.appendChild(g);
  });
}
addEventListener('resize', () => stRings());
function stClose(known) { if (!fgOn()) return; G.fg.op = G.round; G.fg.seen = 1; if (known) (G.fg.skip || (G.fg.skip = {}))[G.round] = 1; $('#stagec').hidden = true; UI.busy = false; save(); CH.w = 0; render(); goOn(); }
const stVal = (c, k) => (c[k] || 0) - (k === 'idols' ? c.slots || 0 : 0);   // sourcesOf counts the empty shrines with the idols; here they have a row of their own
// the round card's table in the first game: all seven rows, the total now and this round's change
function stTable(a, b, M) {
  const sg = n => (n > 0 ? '+' : '') + mi(n), pw = x => `<span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span>${esc(short(x.i))}`;
  const rows = CATS.map(z => `<tr><td>${catPic(z[1])}${z[2]}</td>${[a, b].map(x => { const n = stVal(x.sc, z[0]), d = n - stVal(M[x.i] || {}, z[0]); return `<td>${d ? `<small>${sg(d)}</small>` : ''}${mi(n)}</td>`; }).join('')}</tr>`).join('');
  return `<table class="sct"><tr><th></th><th>${pw(a)}</th><th>${pw(b)}</th></tr>${rows}<tr class="tot"><td>Points</td><td>${a.n}</td><td>${b.n}</td></tr></table>`;
}
// the line "Still open to you": the part of the game where the rival is furthest ahead of me, only where it can still be had now
function stOpenLine(a, b) {
  const me = G.p[UI.view], val = (x, k) => stVal(x.sc, k), C = [];
  if (G.sites.some(x => x.guard) || G.sites.some(x => !x.tile)) C.push(['guards', `guardians, 5 points each. You beat ${me.guards.length} so far.`]);
  if (G.sites.some(x => !x.tile)) C.push(['idols', 'idols, 3 points each. One lies in every hidden ruin.']);
  if (G.row.some(Boolean)) C.push(['cards', 'cards. Each scores the number at its star. Items cost coins, artifacts compasses.']);
  if (me.glass < TOP()) C.push(['research', `the temple, ${templeVP()} points. You are ${TOP() - me.glass} steps below it.`]); else C.push(['temple', 'temple tiles, 2, 6 or 11 points.']);
  const best = C.map((z, i) => ({ z, i, d: val(b, z[0]) - val(a, z[0]), mine: val(a, z[0]) })).sort((x, y) => y.d - x.d || x.mine - y.mine || x.i - y.i)[0];
  return best.d > 0 ? `${best.z[1]} ${short(b.i)} is ${best.d} ahead there.` : best.z[1];
}
UIACT.stplay = () => stClose(false); UIACT.stknow = () => stClose(true);
// what no lesson covers: the two words on ruins, said once each, when such a ruin can first be found, with that ruin lit
const STWORD = { drop: '“drop 1” means: throw one of your cards away for good.', wake: '“wake”: a used helper works again. No helper yet? Then it does nothing.' };
function stTip(L, x) {
  if (!fgOn() || stSkip() || (x && (x.k === 'disc' || x.k === 'pass'))) return; const S = G.fg.said || (G.fg.said = {}), k = turnKey();
  for (const w in STWORD) {
    if (S[w] && S[w] !== k) continue;
    const e = L.filter(m => m.t === 'disc').map(m => $(`.site[data-i="${m.s}"]`)).find(e => e && e.textContent.includes(w)); if (!e) continue;
    S[w] = k; e.classList.add('lit', 'l-ruin'); $('#note').textContent = STWORD[w]; return;
  }
}
