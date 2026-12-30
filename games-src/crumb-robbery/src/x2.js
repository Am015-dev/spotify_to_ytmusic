/* The page's part of the second extra box (global X2): words, signs, questions and windows. Rules only in boxes/x2.js. Every function does nothing in a game without the box. */
const X2 = (() => {
  const E = CREngine, B = CRX2, st = G => G && G.x && G.x.x2, him = V => V.b.findIndex(b => b.npc === 'x2'), last = V => V.cars.length - 1;
  Object.assign(ART.LOOK, { skitter: 'nim' }); Object.assign(ART.COL, { insp: '#33549c', skitter: '#159a95' });
  ART.S.J = ART.svg('<rect x="5" y="3" width="14" height="18" rx="2" fill="#fff3d6" stroke="currentColor" stroke-width="1.600"/><path d="M12.800 5.500L8.500 12.500h3l-1 6 5-8h-3.200z" fill="#a8324a"/>');
  ART.S.sack = ART.svg('<path d="M9 7c-4 3-6 7-5 11 1 3 15 3 16 0 1-4-1-8-5-11z" fill="#7d8faa" stroke="#26344a" stroke-width="1.300"/><path d="M8 3.500h8L15 7H9z" fill="#7d8faa" stroke="#26344a" stroke-width="1.300"/><path d="M8 11h8v5.500H8zM8 11l4 3 4-3" fill="#fff3d6" stroke="#a8324a" stroke-width="1"/>');
  const NEWS = [['idea', 'Bright Idea', 'Copy the last plan. In the lock-up: get out, or free somebody.'], ['catch', 'Catch', 'The Inspector locks up a raccoon beside him.']];
  Object.assign(SAY.PLAN, { idea: 'Do what the last raccoon did. In the lock-up: get out, or free somebody.', catch: 'A raccoon beside you goes to the cell.' });
  const HIS = { pop: 'Pop one raccoon, or two at once. Every cork has a trick.', dash: 'Run one car along. On a roof, up to three.', climb: 'Go up to the roof, or back inside.' };
  const TRICK = { pop: 'no Pop this round', climb: 'no Climb this round', shove: 'no Shove this round', pal: 'takes a prisoner', sack: 'takes a mail sack', gold: 'the last cork, no trick' };
  const LENT = { hush: 'Lay hidden', ledger: 'Seven cards', dimple: 'Hard to hit', quickpaw: 'Keep his bag', upshot: 'Pop the roof', kickback: 'Pops push', skitter: 'Climb aslant' };
  const goal = (g, G) => g[0] === '@' ? ['Catch ' + SAY.NAME[g.slice(1)], 'Once is enough.'] : B.GOALS[g];

  /* ---- what the table shows ---- */
  function from(G, V) { const x = st(G); if (!x) return; V.him = x.i; V.b.forEach((b, i) => { b.npc = G.b[i].npc; b.cell = G.b[i].out === 'cell'; b.off = G.b[i].out === 'off'; b.pal = G.b[i].pal || null; }); V.b[x.i].corks = x.piles[0].length + x.piles[1].length; V.b[x.i].sum = 0; V.pals = x.pals.slice(); }
  function apply(V, e, G) {
    const b = V.b[e.b], x = V.b[e.at]; if (e.e === 'climb' && e.from !== undefined) b.car = e.car; if (V.him === undefined) return;
    switch (e.e) {
      case 'catch': x.car = e.to; x.roof = false; x.cell = true; break; case 'escape': b.cell = false; b.car = e.car; b.roof = e.roof; break; case 'off': b.off = true; break; case 'pal': b.pal = e.pal; V.pals = V.pals.filter(p => p !== e.pal); break; case 'palgone': b.pal = null; break;
      case 'sackgone': b.n.sack--; b.sum -= G.tok[e.tok].v; break; case 'lift': e.L.forEach(t => { V.spot[t] = [e.car, true]; }); break; case 'sting': break;
    } V.insp = V.b[V.him].car;
  }

  /* ---- words: at most seven, a verb first ---- */
  function line(e, V, me, N) {
    const i = e.b, my = me(i), w = 'Watch ' + (V.b[i] ? N(i) : ''), at = e.at === undefined ? '' : N(e.at), pal = p => SAY.NAME[p] + '\'s friend';
    switch (e.e) {
      case 'catch': return me(e.at) ? 'Caught! Off to the cell.' : my ? `Lock ${at} up in the cell!` : `${w} lock ${at} up.`;
      case 'escape': return me(e.by) ? `Free ${N(i)}: you get paid.` : e.by !== undefined ? my ? `Thank ${N(e.by)}: you are free.` : `${w} walk free.` : my ? 'Slip out of the cell!' : `${w} slip out of the cell.`;
      case 'pal': return my ? `Free ${pal(e.pal)}: new trick!` : `${w} free ${pal(e.pal)}.`; case 'palgone': return my ? 'Lose your friend: locked up again.' : `${w} lose the friend.`; case 'sackgone': return my ? 'Lose the mail sack to him.' : `${w} lose the mail sack.`;
      case 'sting': return my ? `Ouch: ${TRICK[e.own]}.` : `Look: ${TRICK[e.own]} for ${N(i)}.`; case 'brawl': return my ? `Take ${e.worth} for shoving him!` : `${w} earn ${e.worth} for that.`;
      case 'copy': return my ? `Copy the last plan: ${SAY.ACT[e.k].name}.` : `${w} copy a ${SAY.ACT[e.k].name}.`; case 'off': return my ? 'Fall off the train: game over.' : `${w} fall off the train!`; case 'lift': return e.L.length ? 'Watch his loot go up there.' : 'Shrug: no loot in his car.'; case 'rumour': return `Listen: his goal is "${goal(e.goal)[0]}".`;
      case 'nothing': return e.why === E.WHY.cell ? my ? 'Sit still: locked in the cell.' : `${w} sit in the cell.` : e.why === E.WHY.stung ? my ? 'Do nothing: his cork stops you.' : `${w} fail: his cork sticks.` : e.why === E.WHY.off ? `Skip ${my ? 'your plan' : N(i)}: off the train.` : e.why === E.WHY.catch ? my ? 'Catch nobody: you stand alone.' : `${w} catch nobody.` : e.why === E.WHY.copy ? 'Copy nothing: no plan ran yet.' : e.why === E.WHY.free ? 'Free nobody: the cell is empty.' : undefined;
    }
  }

  /* ---- my questions: one row of yellow cards ---- */
  const pic = (who, p = 'stand') => `<img alt="" src="${ART.src(who, p)}">`;
  function ask(html, L) { return new Promise(res => { const h = GAME.$('#hand'), draw = () => { h.className = 'picks own'; h.innerHTML = ''; L.forEach(([img, t, v]) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'pick'; e.innerHTML = img + `<span>${t}</span>`; e.onclick = () => { GAME.S.asking = null; SND.play('pick'); h.innerHTML = ''; res(v); }; h.append(e); }); }; GAME.S.asking = { near: () => false, draw }; draw(); GAME.say(html, true, GAME.S.G.ask.b); }); }   // draw again: a resize or a late picture clears the hand
  async function choose(A) {   // answers with the number of the choice, or with a shorter list for the usual question
    const G = GAME.S.G, V = GAME.S.V, nm = i => SAY.NAME[V.b[i].who], img = i => pic(V.b[i].who), all = A.opts.map((o, i) => ({ o, i })), skip = all.find(q => q.o.skip); let L = all.filter(q => !q.o.skip), v = E.view(G, 0), loot = q => { const T = v.tok[q.o.tok], k = T.k; return [ART.loot(k), `${{ bag: 'Bag', cherry: 'Cherry', tin: 'Cake Tin', sack: 'Mail sack' }[k]} ${T.v || (k === 'sack' ? '?' : '')}`, q.i]; };
    if (A.what === 'cell') return ask('Pick your way out of the cell.', L.map(q => [pic(V.b[A.b].who, q.o.roof ? 'climb' : 'run'), q.o.roof ? 'To the roof' : 'To the corridor', q.i]));
    if (A.what === 'free') return ask('Pick who you set free.', L.map(q => q.o.pal ? [pic(q.o.pal, 'face'), `${SAY.NAME[q.o.pal]}'s friend<small>${q.o.pal === V.b[A.b].who ? 'Grab two' : LENT[q.o.pal]}</small>`, q.i] : [pic(V.b[q.o.free].who, 'stars'), `${nm(q.o.free)}<small>Pays you</small>`, q.i]));
    if (A.what === 'pay') return ask(`Pick what ${nm(A.to)} gets.`, L.map(loot)); if (A.what === 'second') return ask('Pick a second piece, or stop.', [...L.map(loot), [pic(V.b[A.b].who, 'grab'), 'Enough', skip.i]]);
    if (A.what === 'reflex') return ask('Pick one more plan, or skip.', [...L.map(q => { const C = G.c[q.o.card]; return [ART.face(V.b[C.b].who, C.k), SAY.ACT[C.k].name, q.i]; }), ['', 'Skip', skip.i]]);
    if (skip) { const go = await ask(A.k === 'pop' ? 'Pop now without a card?' : 'Walk now without a card?', [[pic('insp', A.k === 'pop' ? 'cork' : 'run'), SAY.ACT[A.k].name, 1], ['', 'Skip', 0]]); if (!go) return skip.i; }
    if (V.b[A.b].npc === 'x2' && A.k === 'pop') {
      const top = p => { const P = st(G).piles[p]; return G.c[P[P.length - 1]].own; }, who = q => q.o.b + ',' + (q.o.b2 === undefined ? '' : q.o.b2), both = q => q.o.b2 === undefined ? [q.o.b] : [q.o.b, q.o.b2], one = [...new Set(L.flatMap(both))]; let a = one[0];
      if (one.length > 1) { a = await ask('Pick who gets your cork.', one.map(i => [img(i), nm(i), i])); L = L.filter(q => both(q).includes(a)); } const D = [...new Set(L.map(who))]; let w = D[0];
      if (D.length > 1) w = await ask('Pick a second one, or no more.', D.map(d => { const o = d.split(',').filter(Boolean).map(Number).find(i => i !== a); return o === undefined ? ['', 'Only ' + nm(a), d] : [img(o), 'And ' + nm(o), d]; })); L = L.filter(q => who(q) === w); if (L.length < 2) return L[0].i;
      return ask(L[0].o.b2 === undefined ? 'Pick your cork.' : `Pick the cork for ${nm(L[0].o.b)}.`, L.map(q => [ART.S.cork, TRICK[top(q.o.pile)], q.i]));
    }
    return { L };
  }

  /* ---- windows ---- */
  const row = (p, t) => `<div class="row">${p}<span>${t}</span></div>`;
  const goals = G => { const x = E.view(G, 0).x.x2; return x.goals.map((g, i) => g ? row(ART.S.O, `<b>${goal(g)[0]}</b> ${goal(g)[1]}`) : row('<span></span>', i <= G.round ? 'A goal you do not know' : 'Comes in round ' + (i + 1))).join(''); };
  const intro = G => { const me = st(G).s === 0; return WIN.open(`<h2>${me ? 'You are the Inspector' : 'The Inspector is a player now'}</h2><p>${me ? 'You have five goals. <b>Reach four and you win.</b> One is shown every round.' : 'He wins with four of his five secret goals. <b>If he fails, most crumbs wins.</b>'}</p>${me ? row(pic('insp', 'grab'), '<b>Catch</b> A raccoon beside you goes to the cell.') + row(pic('insp', 'cork'), '<b>Pop</b> Two raccoons at once. Every cork has a trick.') + row(ART.S.D, '<b>Plus cards</b> Lay one more card at once.') + goals(G) : row(pic('insp', 'cork'), 'No tickets, no flight. He pops, and he locks up who stands beside him.') + row(pic('insp', 'stars'), '<b>Shove him</b> 800, then 500, then 300 crumbs.') + row(ART.glyph('idea'), '<b>Bright Idea</b> ' + NEWS[0][2])}<div class="col foot"><button class="btn main" data-v="go">Go</button></div>`); };
  const rules = () => `<h3>The Inspector Plays</h3><p>He lays cards like you, from the engine on. He wins with four of five secret goals, one new goal a round. If he fails, most crumbs wins. No tickets and no flight when you meet him.</p>${row(ART.glyph('idea'), '<b>Bright Idea</b> Does what the last raccoon\'s plan did. In the cell: you get out. In the lock-up car or on its roof: you free a prisoner or a caught raccoon, who pays you one piece. Instead of drawing three you may look for this card.')}${row(ART.glyph('catch'), '<b>Catch</b> One raccoon beside him goes to the cell. No other plan works there.')}${row(ART.S.cork, '<b>His corks</b> Two piles of six, in this order: ' + ['pop', 'climb', 'shove', 'pal', 'sack', 'gold'].map(k => TRICK[k]).join(', ') + '.')}${row(ART.S.D, '<b>Plus cards</b> On an open turn he may lay one more card at once.')}${row(ART.S.J, '<b>Jolt</b> Nobody lays Pop or Shove on this turn.')}<p><b>Prisoners</b> Each lends the trick of his raccoon. Your own friend: grab two pieces at once. 200 at the end.</p><p><b>Never caught</b> 500 at the end. <b>Shoving him</b> 800, 500, 300. <b>Mail sacks</b> 200 and 1200.</p><h3>His goals</h3>${Object.values(B.GOALS).map(g => row('<span></span>', `<b>${g[0]}</b> ${g[1]}`)).join('')}${row('<span></span>', '<b>Two warrants</b> Catch this raccoon once.')}<h3>His round cards</h3>${B.ROUNDS.filter((c, i, L) => L.findIndex(q => q.event === c.event) === i).map(c => row('<span></span>', `<b>${c.name.replace('Station: ', '')}</b> ${B.EVENTS[c.event]}`)).join('')}${row('<span></span>', '<b>The Cross Inspector</b> ' + B.EVENTS.inspector)}${row('<span></span>', '<b>The Fine</b> ' + B.EVENTS.fine)}<h3>Skitter</h3><p>${E.T.extra[0].text}</p>`;
  const ends = (G, R) => !R.guard ? '' : `<details open><summary class="quiet">The Inspector reached ${R.guard.n} of 5 goals${R.guard.n < 4 ? ', he needed 4' : ''}</summary>${R.guard.goals.map((g, i) => row(`<b class="${R.guard.done[i] ? 'yes' : 'nay'}">${R.guard.done[i] ? '✓' : '✕'}</b>`, `<b>${goal(g)[0]}</b> ${goal(g)[1]}`)).join('')}</details>`;
  return { st, him, last, from, apply, line, ask, choose, goals, intro, rules, ends, HIS, TRICK, eventText: (G, e) => st(G) && B.EVENTS[e] || E.R.events[e] || B.EVENTS[e] || '' };
})();
