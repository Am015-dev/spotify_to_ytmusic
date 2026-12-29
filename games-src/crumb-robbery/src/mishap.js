/* Who spoiled whose plan, and the one great mishap of a round (global OOPS). It only reads the events in their order; the rules know nothing of it. */
const OOPS = (() => {
  let V = null, me = () => false, R = null, night = null; const key = (c, u) => c * 2 + (u ? 1 : 0), GOOD = { bag: 'a bag', cherry: 'a cherry', tin: 'the Cake Tin' }, TRIED = { grab: 'grabbed', pop: 'fired', shove: 'shoved' };
  const N = i => me(i) ? 'You' : SAY.NAME[V.b[i].who], n = i => me(i) ? 'you' : SAY.NAME[V.b[i].who];
  let told = 0; const joke = L => L[told % L.length];   // another word each round
  const round = () => { R = { moved: {}, taken: {}, left: {}, lost: {}, corks: {}, fails: {}, nab: {}, air: [], cause: null, best: null }; told++; };
  function note(score, head, to, by, sad = true) { if (me(to)) score += 2; else if (by !== undefined && me(by)) score += 1; const m = { score, head, to, by: by === to ? undefined : by, sad }; if (!R.best || score > R.best.score) R.best = m; if (!night || score > night.score) night = m; return m; }
  function fail(e) {   // why a plan came to nothing: {t: late, shoved, cat, left; by}
    const b = V.b[e.b], k = key(b.car, b.roof), T = R.taken[k], M = R.moved[e.b];
    if (e.k === 'grab') return T !== undefined && T !== e.b ? { t: 'late', by: T } : M ? { t: M.how, by: M.by } : null; if (/cork/.test(e.why)) return null;
    const by = (e.k === 'shove' ? [k] : [k - 2, k + 2]).map(q => R.left[q]).filter(x => x && x.b !== e.b).sort((p, q) => q.at - p.at)[0]; return by ? { t: 'left', by: by.b } : null;
  }
  let clock = 0; const leave = i => { const b = V.b[i]; R.left[key(b.car, b.roof)] = { b: i, at: ++clock }; };
  function see(e) {   // before the event is applied to V. Gives back the mishap if this event is one
    const b = e.b, c = R.cause; if (['grab', 'pop', 'shove'].includes(e.e)) R.air = [];   // somebody did hit something: the row of misses ends
    switch (e.e) {
      case 'step': R.cause = { by: b, how: e.k }; return;
      case 'event': R.cause = { how: 'event', id: e.id }; return;
      case 'dash': case 'climb': leave(b); return;
      case 'slide': leave(b); if (c && c.by !== undefined) R.moved[b] = { how: 'shoved', by: c.by }; return;
      case 'flee': { leave(b); const by = c && c.by, how = c && c.how; if (by !== undefined && by !== b) e.sent = { by, how }; if (by !== b) R.moved[b] = { how: 'cat', by };
        if ((R.nab[b] = (R.nab[b] || 0) + 1) > 1) return note(8 + R.nab[b], `The cat caught ${n(b)} ${R.nab[b] === 2 ? 'twice' : R.nab[b] + ' times'} in one round. ${me(b) ? 'You' : 'They'} are almost friends.`, b, by === b ? undefined : by);
        return by === undefined ? note(5, `The cat walked in on ${n(b)}. Nobody knocked.`, b) : how === 'whistle' ? by === b ? note(9, `${N(b)} whistled for the cat, and the cat came. Good hearing.`, b) : note(7, `${N(by)} whistled the cat right onto ${n(b)}. Good kitty.`, b, by) : by === b ? note(6, `${N(b)} ${how === 'climb' ? 'climbed' : 'ran'} straight into the arms of the cat. Bold plan.`, b) : note(9, `${N(by)} ${how === 'pop' ? 'blew' : 'shoved'} ${n(b)} straight to the cat. Special delivery!`, b, by); }
      case 'grab': { const L = R.lost[e.tok]; R.taken[key(e.car, e.roof)] = b; if (e.k === 'tin') { const m = V.b.findIndex((x, i) => i !== b && x.car === e.car), mine = V.b.findIndex((x, i) => i !== b && me(i) && x.car === e.car), w = mine >= 0 ? mine : m; return w < 0 ? undefined : note(7, `${N(b)} walked off with the Cake Tin. ${N(w)} stood beside it.`, w, b); }
        if (L !== undefined && L !== b) return note(e.k === 'bag' ? 5 : 8, `${N(L)} lost ${GOOD[e.k]}. ${N(b)} took it. ${joke(['Sharing is caring.', 'Finders keepers.', 'So kind.'])}`, L, b); return; }
      case 'drop': R.lost[e.tok] = b; return note({ bag: 3, cherry: 5, tin: 9 }[e.k], `${c && c.by !== undefined ? N(c.by) : 'Somebody'} knocked ${GOOD[e.k]} out of ${me(b) ? 'your' : n(b) + "'s"} paws. Butterfingers!`, b, c ? c.by : undefined);
      case 'pop': { const L = R.corks[e.at] = R.corks[e.at] || []; L.push(b); if ((R.corks[b] || []).includes(e.at)) return note(4, `${N(e.at)} shot ${n(b)}. ${N(b)} shot back. Now ${me(b) || me(e.at) ? 'you' : 'they'} are even.`, e.at, b); if (L.length > 1) return note(1 + L.length, `${N(e.at)} took ${L.length} corks in one round. A walking cork board.`, e.at, b); return; }
      case 'nothing': { if (e.b === undefined || !e.k) return; const w = e.oops = fail(e), f = R.fails[b] = (R.fails[b] || 0) + 1; R.air.push(b); e.air = R.air.length;
        if (e.air === 3) { const g = [...new Set(R.air)], m = note(10, g.length === 1 ? `${N(b)} missed three times in a row. The air has holes now.` : `${g.map((i, j) => j ? n(i) : N(i)).join(g.length > 2 ? ', ' : ' and ').replace(/, (\w+)$/, ' and $1')} hit nothing, three times in a row. ${joke(['The train feels very safe.', 'The air has holes now.', 'The cat takes notes.'])}`, g.find(me) === undefined ? b : g.find(me)); m.gang = g; return m; } if (f > 1) return note(3 + 2 * f, `${N(b)} made ${f} plans and caught only air. ${joke(['Very fresh air.', 'Not one crumb.', 'What a workout.'])}`, b); if (!w) return note(1, `${N(b)} ${TRIED[e.k]} at thin air.`, b);
        if (w.t === 'late') return note(5, `${N(b)} reached for the loot. ${N(w.by)} had it already. Early paws win.`, b, w.by); if (w.t === 'left') return note(3, `${N(b)} ${TRIED[e.k]} at thin air. ${N(w.by)} had left.`, b, w.by);
        return note(6, w.t === 'cat' ? `The cat came, and ${n(b)} ${TRIED[e.k]} at thin air.` : `One shove from ${n(w.by)}, and ${n(b)} ${TRIED[e.k]} at thin air.`, b, w.by); }
    }
  }
  function swept(L) { if (L.length > 1 && L[0].why === 'branch') return note(5, `The low lamp swept ${L.length} raccoons to the tail. Mind your head!`, (L.find(x => me(x.b)) || L[0]).b); if (L.length > 1 && L[0].why === 'brake') return note(5, `A cat on the line! ${L.length} raccoons slid forward.`, (L.find(x => me(x.b)) || L[0]).b); if (L.length > 1 && L[0].why === 'inside the train') return note(5, `Everybody woke up: ${L.length} tickets at once. Good morning!`, (L.find(x => me(x.b)) || L[0]).b); }
  const html = (m, t) => m ? `<div class="news"><span class="duo">${m.by === undefined ? '' : `<img alt="" src="${ART.src(V.b[m.by].who, 'grab')}">`}<img alt="" src="${ART.src(V.b[m.to].who, 'stars')}"></span><p><small>The Night Crumb · ${t}</small>${m.head}</p></div>` : '';
  return { start(v, f) { V = v; me = f; night = null; round(); }, set(v) { V = v; }, round, see, swept, best: () => R && R.best, night: () => night, html };
})();
