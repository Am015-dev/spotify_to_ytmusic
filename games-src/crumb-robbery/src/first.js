/* The first game (global FIRST): ONE real game of five rounds against easy rivals, told in four stages. Everything is on the table from the start; a stage only says what matters now. */
const FIRST = (() => {
  const E = CREngine, ST = [
    { name: 'Plan and grab', goal: 'Hold 2 pieces of loot', test: F => F.loot >= 2, show: F => F.sum > 250 ? `You hold ${F.sum} crumbs, ${F.sum - 250} more than at the start.` : `You hold ${F.sum} crumbs. Loot you grab adds to them.` },
    { name: 'Corks and tunnels', goal: 'Hit a rival with Pop or Shove', tag: 'Hit a rival', test: F => F.hits > 0, show: F => F.hits ? `Your Pops and Shoves this round: ${F.hits} hit${F.hits === 1 ? '' : 's'}.` : 'You hit nobody: they had moved away.' },
    { name: 'The Inspector', goal: 'Take no ticket this round', tag: 'Take no ticket', test: F => !F.tix, show: F => F.tix ? `You took ${F.tix} ticket${F.tix === 1 ? '' : 's'}.` : 'You took no ticket.' },
    { name: 'Two rounds on your own', goal: 'Most crumbs after round 5' }];
  const INTRO = [   // one short sentence each, the aim first
    '<h2>Steal the most crumbs in five rounds</h2><p class="aim">' + ['bag', 'cherry', 'tin'].map(k => `<span>${ART.loot(k)}${{ bag: '250 to 500', cherry: 500, tin: 1000 }[k]}</span>`).join('') + '</p><p>Lay one card a turn: your raccoon\'s plan.</p><p>Then all plans run, in the order laid.</p>',
    '<h3>Next: hit a rival</h3><p><b>Pop</b>: the rival you hit gets a useless card. It clogs their hand.</p><p>Most hits wins 1000 at the end.</p>',
    '<h3>Next: dodge the cat</h3><p>He is the <b>Inspector</b>.</p><p>Caught by him? You take a useless card.</p>',
    '<h3>Next: play on your own</h3><p>Two rounds are left. Most crumbs wins.</p>'];
  const fresh = st => ({ st, tip: '', turns: 0, hits: 0, tix: 0, seen: {} });
  const card = (n, done) => `${n ? `<h2>Stage ${n} of 4 is finished</h2>` : ''}${done || ''}${INTRO[n]}<div class="col"><button class="btn main" data-v="go">${n ? 'Go on' : 'Start'}</button>${n && n < 3 ? '<button class="quiet" data-v="skip">I know this, stop helping</button>' : ''}</div>`;
  async function round(S, e) {
    const F = S.first, n = e.n; if (n === 1) { await WIN.open(card(0), { must: 1 }); return; } if (n > 4 || F.st > 2) return true; const mine = S.V.b[0]; F.loot = mine.n.bag + mine.n.cherry + mine.n.tin; F.sum = mine.sum; const s = ST[F.st], ok = s.test(F), top = OOPS.html(OOPS.best(), 'Mishap of the round') + `<p class="done">${s.show(F)}</p>` + (F.st ? `<p class="fired">${ART.S.cork} Cork hits so far: ${S.V.b.map(b => `${b.seat ? SAY.NAME[b.who] : 'You'} ${6 - b.corks}`).join(', ')}. Most wins 1000 at the end.</p>` : ''); SND.play(ok ? 'win' : 'lose');
    const v = await WIN.open(card(F.st + 1, top), { must: 1 }), st = v === 'skip' ? 3 : F.st + 1; Object.assign(F, fresh(st), { seen: F.seen }); GAME.save();
  }
  function see(S, e) { const F = S.first, m = i => i !== undefined && S.G.b[i].seat === 0; if ((e.e === 'pop' || e.e === 'shove') && m(e.b)) F.hits++; if (e.e === 'ticket' && m(e.b)) F.tix++; }
  const who = (S, k) => { const L = [...new Set((E.options(S.G, 0, k).opts || []).map(o => SAY.NAME[S.G.b[o.b].who]))]; return L.length > 2 ? 'A rival you pick' : L.join(' or '); };
  function rules(S) {   // rule, from stage, matters now, card to light, line with its reason
    const G = S.G, q = G.seq[G.at], b = G.b[0], loot = here(S).length > 0, beside = G.b.some((x, i) => i && x.car === b.car && x.roof === b.roof), pop = who(S, 'pop');
    return [['grab', 0, loot, 'grab', 'Tap Grab: most loot wins.'],
      ['T', 0, q.sign === 'T', '', 'Pick any plan: tunnel cards stay hidden.'],
      ['D', 0, q.sign === 'D', '', 'Pick two plans: everybody goes twice.'],
      ['R', 0, q.sign === 'R', '', 'Pick a plan: turns go backwards now.'],
      ['whistle', 2, Math.abs(b.car - G.insp) < 2, 'whistle', `Tap Whistle: the Inspector is ${b.car === G.insp ? 'in your car' : 'one car away'}.`],
      ['shove', 1, beside, 'shove', `Tap Shove: ${who(S, 'shove')} drops loot to grab.`],
      ['pop', 1, !!pop, 'pop', `Tap Pop: ${pop} gets a useless card.`],
      ['dash', 0, !loot, 'dash', 'Tap Dash: no loot lies here.'],
      ['climb', 0, !loot, 'climb', 'Tap Climb: look for loot up there.']];
  }
  const here = S => { const b = S.G.b[0]; return Object.entries(S.V.spot).filter(([t, p]) => p !== 'side' && p[0] === b.car && !!p[1] === !!b.roof).map(([t]) => t); };   // the loot where I stand
  const inHand = S => S.G.p[0].hand.map(c => S.G.c[c].k);
  function turn(S) {   // what the line says on my turn: at most one new rule, told the first time it matters, with its reason
    const F = S.first, H = inHand(S); F.tip = F.last = F.note = ''; F.peek = 0; F.turns++; help(S);
    const r = F.st < 3 && rules(S).find(([k, st, now, card]) => F.st >= st && now && !F.seen[k] && (!card || H.includes(card)));
    if (r) { F.seen[r[0]] = 1; F.last = r[0]; F.tip = r[3]; }
    // the first round of a first game: two cards lit, each with a fact on it; which one is mine to say
    const two = F.st === 0 && S.G.round === 0 ? (here(S).length ? ['grab', 'dash'] : ['dash', 'climb']).filter(k => H.includes(k)) : [];
    if (two.length === 2) F.tip = two.join(' '); F.quiet = F.turns === 1 && two.length === 2;   // the very first turn: two cards speak, the rest is silent
    // one thing on the table explained, the first time it matters: a price, "or more", a car number
    const n = here(S).length && !F.seen.n_price ? 'n_price' : F.turns > 1 && S.V.b.some(b => b.seat && b.n.bag) && !F.seen.n_more ? 'n_more' : /whistle|dash/.test(F.tip) && !F.seen.n_car ? 'n_car' : '';
    if (n && !(F.quiet && n === 'n_car')) { F.seen[n] = 1; F.note = n; }
    return two.length === 2 ? two[0] === 'grab' ? 'Lit: Grab takes, Dash moves.' : 'Lit: Dash moves, Climb goes up.' : r ? r[4] : '';
  }
  function note(S) {   // { text, x, y } beside the thing, or null. A card for Dash or Whistle in my hand makes the car numbers matter too
    const F = S.first; if (!F || !S.turn || !S.view || !S.view.drawn) return null; if (/^(dash|whistle)/.test(S.sel || '') && !F.seen.n_car) { F.seen.n_car = 1; F.note = 'n_car'; }
    if (F.note === 'n_price') { const t = here(S)[0]; if (t === undefined) return null; const k = S.V.kind[t], p = S.view.loot(+t); return p[0] < 0 ? null : { text: { bag: 'This bag is worth 250 to 500 crumbs.', cherry: 'This cherry is worth 500 crumbs.', tin: 'This Cake Tin is worth 1000 crumbs.' }[k], x: p[0], y: p[1] + 26 }; }
    if (F.note === 'n_more') { const e = document.querySelector('.seat:not(.me) small.more'); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return { text: '"Or more": a rival\'s bag may hold 500.', x: r.x + r.width / 2, y: r.bottom + 10 }; }
    if (F.note === 'n_car') { const c = S.G.b[0].car, p = S.view.drawn().plates[c]; return p && c ? { text: `Cars count from the engine: this is car ${c}.`, x: p.x, y: p.y + p.r + 8 } : null; }
    return null;
  }
  function help(S) {   // about 8 seconds without a move: what fits now and why, one card lit. It goes when the player moves
    const t = S.turn; setTimeout(() => {
      const F = S.first; if (!t || S.turn !== t || S.mode !== 'plan' || S.G.phase !== 'plan' || (F.tip && !S.sel)) return;
      if (S.sel) return GAME.say(S.sel === 'deck' ? 'Tap Draw, or Back to choose.' : 'Tap Lay it, or Back.', true);
      const H = inHand(S), r = rules(S).find(([k, st, now, card]) => card && F.st >= st && now && H.includes(card));
      if (r) { F.tip = r[3]; GAME.all(); return GAME.say(r[4], true); }
      GAME.say(S.G.p[0].hand.some(c => S.G.c[c].s !== undefined) ? 'Tap any card: each plan moves you closer.' : 'Tap Draw below: you need new plans.', true);
    }, 8000);
  }
  return { start() { GAME.start({ seats: 4, seed: 29, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], level: 'easy', first: fresh(0), fix: { expert: false, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] } }); }, round, see, turn, note, tag: (F, n) => F.st > 2 ? null : [F.st === 0 && n.bag + n.cherry + n.tin > 1 || F.st === 1 && F.hits > 0 ? 'Goal reached' : 'Your goal now', ST[F.st].tag || ST[F.st].goal] };
})();
