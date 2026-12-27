// ===================== "The lost scholar": the free story of four chapters alone, base box pieces only. Its pieces on the table, its book, what is kept between the chapters (engine side: scholar.js) =====================
const S1KEY = 'vinegrave-story1', in1 = () => { const S = stS(); return S && S.ch > 10 ? S : null; };
const s1Get = () => { try { const C = JSON.parse(localStorage.getItem(S1KEY) || 'null'); return C && C.v === 1 ? C : null; } catch (e) { return null; } }, s1Put = C => { try { localStorage.setItem(S1KEY, JSON.stringify(C)); } catch (e) { } };
HERO[11] = () => PIC.guard('bone-heron') + PIC.obj('journal') + PIC.obj('seaplane'); HERO[12] = () => PIC.obj('rope') + PIC.site('fern-steps') + PIC.obj('hatchet'); HERO[13] = () => PIC.guard('temple-cat') + PIC.site('echo-pit') + PIC.guard('moss-golem'); HERO[14] = () => PIC.obj('world-seed') + PIC.temple() + PIC.obj('rain-drum') + `<span class="hwv">${wave('#6cb8dc')}</span>`;
const s1On = () => BOXES().saga1 !== false, s1Btn = () => s1On() ? '<button type="button" class="btn" data-a="s1">The lost scholar<small>four chapters, alone</small></button>' : '';
const s1Chip = () => boxChip('saga1', '', s1On(), 'The lost scholar', 'a story of four chapters'), rowW = r => r === TOP() ? 'the temple' : 'step ' + r;
// ---------------------------------------------------------------- on the table
function band1(S) {   // chapter 1: which steps are open
  if (!S.rows) return ''; let h = ''; for (let r = 1; r <= TOP(); r++) h += `<span class="rowm${S.rows[r] ? ' on' : ''}" style="top:${stoneAt(r, 0)[1]}%" aria-label="${cap1(rowW(r))} is ${S.rows[r] ? 'open' : 'closed'}">${S.rows[r] ? '' : '<i></i>'}</span>`; return h;
}
function place1(S, x, i) {
  let h = ''; if (S.box && S.box[i]) h += `<span class="mtg" aria-label="A story marker">${PIC.encBack(S.ch - 10)}</span>`; if (S.wreck && S.wreck.i === i) h += `<span class="cnt w5" aria-label="Pay 5 coins for the plane">5${ic('coin')}</span>`; return h;
}
const shut1 = (S, x, i) => x.lvl === 0 ? 'under water' : S.ch === 14 ? 'not yet' : 'closed';
function site1(S, x, i) {
  let h = ''; if (x.shut) h += `<p class="no">${x.lvl === 0 ? 'The sea took this camp.' : S.tun ? 'Opens when the tunnel below is empty.' : S.ch === 14 ? 'The wreck is washed ashore after round 1.' : S.ch === 12 ? 'Deep ruins open when your magnifier is on step 4.' : 'Nobody goes that deep in this chapter.'}</p>`;
  if (S.box && S.box[i]) h += S.tun ? '<p class="sm">Beat every guardian here for a story card.</p>' : '<p><b>A story marker</b> lies here. Find the place, read a card, open a step of the climb.</p>';
  if (S.wreck && S.wreck.i === i) h += `<div class="grow">${PIC.obj('seaplane')}<p><b>${esc(V.CARDS.seaplane.name)}</b> for 5 coins, into your hand. No explorer needed.<br>${esc(cap1(V.opText(V.CARDS.seaplane.ops)))}.</p></div>` + plane1(); return h;
}
const plane1 = () => { const m = myTurn() && !G.q && VG.moves(G).find(m => m.t === 'plane'); return m ? mvBtn(m, 'Mend the plane ' + price({ coin: 5 }), 'go') : '<p class="sm">The plane at the wreck costs 5 coins, on your turn.</p>'; };
const back1 = ms => { const m = ms.find(m => m.t === 'back' && !m.tag), t = ms.find(m => m.tag); return (m ? mvBtn(m, `Give back a tile worth 2 for ${ic('compass')}`, 'alt') : '') + (t ? mvBtn(t, `Make ${esc(helpName(in1().tag))} ready again`, 'go') : ''); };
const hoard1 = S => S.hoard ? `<div class="wl">${[3, 4, 5].map(k => { const id = S5.HOARD1[k]; return `<div class="${S.hoard[k] ? '' : 'done'}"><span class="qp">${PIC.obj(id)}</span><span><b>${esc(V.CARDS[id].name)}</b><small>${S.hoard[k] ? 'under ' + pl1(G.temple[k], 'tile') + ' for ' : 'yours'}</small></span><span class="gb">${S.hoard[k] ? price(V.bd(G).TEMPLE[k].cost) : ''}</span></div>`; }).join('')}</div>` : '', pl1 = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function climb1(S, ms) {
  let h = ''; if (S.rows) { const no = VG.ST.marks(G); h += `<p><b>Open: ${esc(list(Object.keys(S.rows).map(Number).sort((a, b) => a - b).map(rowW)))}.</b> ${no.length ? 'Find a ruin to open one more.' : ''}</p>`; }
  if (S.tide != null) { const t = G.phase === 'play' ? S5.WATER1[G.round] : 0; h += `<p><b>Tonight the water comes to step ${t}.</b> Your magnifier must be higher, or all is lost. The notebook takes a Dread card for each step up to the dry one.</p>` + hoard1(S) + back1(ms); }
  if (S.tide == null) h += back1(ms); if (S.ch === 12 && G.p[UI.view].guards.length) h += '<p class="sm">A guardian you beat can pay a step. It leaves the game.</p>'; return h;
}
function chip1(S, L) { const g = VG.ST.goals(G), n = g.filter(x => x[1]).length; return `<button type="button" class="fnd ch5${L.some(m => m.t === 'back') ? ' glow' : ''}" data-a="chap" data-k="0" aria-label="Chapter ${S.ch - 10}: ${n} of ${g.length} goals reached">${PIC.encBack(S.ch - 10)}<b>${n}/${g.length}</b></button>`; }
const T1PIC = { 11: [() => PIC.note('#f2bb3b'), () => PIC.obj('journal'), () => PIC.glass('#f2bb3b')], 12: [() => PIC.idol('idol-sun'), () => catPic('dread')], 13: [() => PIC.temple(), () => PIC.temple(), () => catPic('dread')], 14: [() => PIC.note('#f2bb3b'), () => PIC.guard('ash-jaguar'), () => catPic('dread')] };
const tasks1 = (ch, S) => `<div class="wl tk">${S5.TASK[ch].map((a, i) => { const n = S ? Math.min(a.of, a.n(G, S, G.p[UI.view])) : 0, ok = S && n >= a.of; return `<div class="${ok ? 'done' : ''}"><span class="qp">${T1PIC[ch][i]()}</span><span><b>${esc(a.say)}</b><small>${ok ? 'done so far' : S ? n + ' of ' + a.of : 'at the end'}</small></span><span class="gb"><b>${a.vp}</b>${ic('star', 'points')}</span></div>`; }).join('')}</div>`;
const goals1 = S => `<ul class="s1g">${VG.ST.goals(G).map(x => `<li class="${x[1] ? 'on' : ''}">${x[1] ? '✓ ' : ''}${esc(x[0])}</li>`).join('')}</ul>`;
function slip1(S, ms) {
  let h = `<h3>${esc(S5.CH[S.ch].title)}</h3><b>Goals, all of them by the end of round 5:</b>${goals1(S)}`; if (S.wreck) h += plane1(); if (S.tun) h += `<p>Guardians left in the tunnels: ${S.tun.map(i => VG.ST.left(G, S, i)).join(', ')}.</p>`; h += hoard1(S) + back1(ms);
  return h + `<b>Tasks for more points:</b>${tasks1(S.ch, S)}<button type="button" class="btn alt" data-a="chrules">The rules of this chapter</button>`;
}
function mark1(ms) {   // where does the story marker go
  const S = in1(), p = G.p[UI.view], nx = [p.glass + 1, p.note + 1], T = V.bd(G).TRACK; return `<h3>Open a step of the climb</h3><p>Your magnifier is ${p.glass ? 'on step ' + p.glass : 'at the start'}, the notebook ${p.note ? 'on step ' + p.note : 'at the start'}. Open: ${esc(list(Object.keys(S.rows).map(Number).sort((a, b) => a - b).map(rowW)))}.</p><div class="s1m">${ms.map(m => mvBtn(m, `<b>${cap1(rowW(m.v))}</b><small>${price(T[m.v].sp[0].c)}</small>`, m.v === nx[0] ? 'go' : '')).join('')}</div>`;
}
const card1 = q => { const N = q.d && (q.d.why === 'tale' || q.d.why === 'gate') && in1() && in1().now; return N ? `<h3>${esc(N.name)}</h3><p>${esc(N.say)}${q.d.why === 'gate' ? ' Or take a temple extra.' : ''}</p>` : ''; };
function news1(was) {
  const L = G.log.slice(-Math.max(0, G.log.length - was.log.length) || G.log.length), K = L.map(l => l.t).filter(t => /water|sea takes|wreck is|Lund|story marker|Heron|artifacts are|frees the|walks away/i.test(t)); UI.s5 = K.slice(-2); if (K.length && G.phase === 'play') UI.tip = K[K.length - 1];
}
// ================================================================ the book
const T1 = { page: 0, ch: 1, n: 0, add: 0, fund: false, solo: false };
UIACT.s1 = () => { closeSlip(); const C = s1Get(); T1.page = 0; T1.add = 0; if (C && C.ask.length) return ask1(); if (C && C.end && !C.end.seen) return end1(); book1(); };
function book1() {
  const C = s1Get(), t = C ? C.scores.reduce((n, s) => n + s.vp, 0) : 0; taleShow(`<h2>The lost scholar</h2><p class="tag2">${C ? (C.end ? 'The story is told. Play a chapter alone, or start anew.' : 'Chapter ' + C.ch + ' is next. ' + pts(t) + ' so far.') : 'Professor Lund went to the island and never came back.'}</p>
    <div class="s5c">${[1, 2, 3, 4].map(i => { const s = C && C.scores.find(x => x.ch === i), now = C ? C.ch === i && !C.end : i === 1; return `<button type="button" class="btn${now ? ' now' : ''}" data-a="s1pick" data-v="${i}"><span class="s5n">${roman[i]}</span><span><b>${esc(S5.CH[10 + i].title)}</b><small>${s ? 'won, ' + pts(s.vp) : now ? 'next' : 'alone'}</small></span></button>`; }).join('')}</div>
    <div class="tbtns row">${C && !C.end ? `<button type="button" class="btn go" data-a="s1pick" data-v="${C.ch}">Go on</button><button type="button" class="btn" data-a="s1new">Start anew</button>` : '<button type="button" class="btn go" data-a="s1new">Start the story</button>'}<button type="button" class="btn alt" data-a="talex">Close</button></div>`, 'book');
}
const level1 = () => `<b>How strong is the crew?</b><div class="seg s1n">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<button type="button" class="chipb num${!T1.fund && T1.n === v ? ' on' : ''}" data-a="s1n" data-v="${v}" aria-pressed="${!T1.fund && T1.n === v}">${v}</button>`).join('')}</div>`;
function how1() { taleShow(`<h2>The lost scholar</h2><p>Four chapters. Reach every goal of a chapter to go on; else play it again.</p>${level1()}<p class="sm">0 to 2 is right for a first time. It stays for the whole story.</p><button type="button" class="btn wide${T1.fund ? ' on' : ''}" data-a="s1fund" aria-pressed="${T1.fund}">Or: strength 10 and a purse<small>15 coins to spread over the story</small></button><div class="tbtns row"><button type="button" class="btn go" data-a="s1begin">Begin</button><button type="button" class="btn alt" data-a="s1book">Back</button></div>`); }
UIACT.s1new = t => { const C = s1Get(); if (C && !C.end && !t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Really start anew?'; return; } T1.page = -1; how1(); };
UIACT.s1n = t => { T1.n = +t.dataset.v; T1.fund = false; T1.page < 0 ? how1() : page1(); }; UIACT.s1fund = () => { T1.fund = !T1.fund; how1(); }; UIACT.s1book = () => { T1.page = 0; book1(); };
UIACT.s1begin = () => { s1Put(S5.fresh1(T1.n, T1.fund)); UIACT.s1pick({ dataset: { v: 1 } }); };
UIACT.s1pick = t => { const C = s1Get(); T1.ch = +t.dataset.v; T1.solo = !(C && !C.end && C.ch === T1.ch); T1.page = 1; T1.add = 0; page1(); };
UIACT.s1next = () => { T1.page++; page1(); }; UIACT.s1back = () => { T1.page--; if (T1.page < 1) book1(); else page1(); }; UIACT.s1add = t => { const C = s1Get(); T1.add = Math.max(0, Math.min(C.fund, T1.add + +t.dataset.v)); page1(); };
const carry1 = C => { const L = [C.item, C.art].filter(Boolean).map(id => `<div class="grow">${PIC.obj(id)}<p><b>${esc(V.CARDS[id].name)}</b> lies under your deck.</p></div>`); if (C.help) L.push(`<div class="grow">${PIC.help(V.HELP[C.help].job)}<p><b>${esc(helpName(C.help))}</b> comes along.</p></div>`); return L.join(''); };
function page1() {
  const c = S5.CH[10 + T1.ch], C = s1Get(), nav = (go, a) => `<div class="tbtns row"><button type="button" class="btn go" data-a="${a || 's1next'}">${go}</button><button type="button" class="btn alt" data-a="s1back">Back</button></div>`, head = `<h2>${roman[T1.ch]}. ${esc(c.title)}</h2>`;
  if (T1.page === 1) return taleShow(`${head}<div class="tpic s5h" aria-hidden="true">${HERO[10 + T1.ch]()}</div><p>${esc(c.intro)}</p><p class="s5g"><b>Goal:</b> ${esc(c.goal)}</p>${nav('What is new?')}`);
  if (T1.page === 2) return taleShow(`${head}<ul class="s5r">${c.rules.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${nav('The tasks')}`);
  taleShow(`${head}<p><b>Tasks</b> bring points${T1.ch < 4 ? ' and a better choice for the next chapter' : ''}.</p>${tasks1(10 + T1.ch)}${T1.solo ? level1() : carry1(C)}${!T1.solo && C.fund != null ? `<b>Coins from your purse: ${T1.add} of ${C.fund}</b><div class="seg"><button type="button" class="chipb" data-a="s1add" data-v="-1">One less</button><button type="button" class="chipb" data-a="s1add" data-v="1">One more</button></div>` : ''}${nav('Start the chapter', 's1go')}`);
}
UIACT.s1go = () => { const C = s1Get(), o = T1.solo || !C ? S5.alone1(T1.ch, T1.n) : S5.options1(C, T1.add); $('#stagec').hidden = true; $('#start').hidden = true; startTale(o); };
// ---------------------------------------------------------------- the end of a chapter
function result1(S) {
  const r = VG.ST.result(G), c = S5.CH[S.ch], box = $('#rs'), C = s1Get(), mine = !S.alone && C && C.ch === S.ch - 10 && !C.end; if (r.win && mine && !UI.resDone) { UI.resDone = true; const W = S5.close1(C, r, G); if (W.fund != null) W.fund -= Math.min(W.fund, UI.taleOpt && UI.taleOpt.story.add || 0); s1Put(W); }
  box.innerHTML = `<div class="tbox rbox tale"><h2>${r.win ? 'Chapter won' : 'Chapter lost'}</h2><p>${esc(r.win ? c.win : (/^Not reached/.test(r.why) ? '' : r.why + ' ') + c.loss)}</p>${goals1(S)}${r.win ? `<p class="tag2">You ${r.mine}, the crew ${r.rival}${r.add ? ', tasks +' + r.add : ''}: chapter score ${String(r.vp).replace('-', '−')}.</p>` : ''}<div class="rplayers">${scoreTable()}</div>
    <div class="tbtns row">${r.win ? '<button type="button" class="btn go tbtn" data-a="s1on">Go on</button>' : '<button type="button" class="btn go tbtn" data-a="taleagain">Try again</button><button type="button" class="btn" data-a="s1on">The book</button>'}<button type="button" class="btn" data-a="look">See the island</button></div></div>`; box.hidden = false; musicSync(); sfx.play(r.win ? 'win' : 'fear');
}
UIACT.s1on = () => { closeRes(); showTitle(); UIACT.s1(); };
const again1 = S => { const C = s1Get(); return S.alone || !C ? S5.alone1(S.ch - 10, S.n) : S5.options1(C, 0); };
function ask1() {
  const C = s1Get(), a = C.ask[0], W = { item: ['What do you take along?', 'It lies under your deck in the next chapter.'], art: ['Which artifact do you take along?', 'It lies under your deck in the next chapter.'], help: ['Who comes along?', 'Ready from the first round on.'] }[a.k];
  taleShow(`<h2>${W[0]}</h2><p>${W[1]}</p><div class="s5p">${a.L.map(id => a.k === 'help' ? `<button type="button" class="btn" data-a="s1take" data-v="${id}"><span class="qp">${PIC.help(V.HELP[id].job)}</span><span><b>${esc(helpName(id))}</b><small>${esc(cap1(V.opText(V.HELP[id].s)))}</small></span></button>` : `<button type="button" class="btn" data-a="s1take" data-v="${id}"><span class="qp">${PIC.obj(id)}</span><span><b>${esc(V.CARDS[id].name)}</b><small>${esc(cap1(V.opText(V.CARDS[id].ops)))}</small></span></button>`).join('')}</div>`, 'signs');
}
UIACT.s1take = t => { s1Put(S5.choose1(s1Get(), t.dataset.v)); sfx.play('tap'); UIACT.s1(); };
function end1() { const C = s1Get(); C.end.seen = 1; s1Put(C); taleShow(`<h2>The scholar is found</h2><div class="tpic s5h" aria-hidden="true">${HERO[14]()}</div><p>${esc(S5.END1[C.end.band])}</p><p class="tag2">Four chapters: ${pts(C.end.total)}.</p><div class="tbtns row"><button type="button" class="btn go" data-a="s1book">Close the book</button></div>`); }
