/* The first game (global FIRST): ONE real game of five rounds against easy rivals, told in four stages. Everything is on the table from the start; a stage only says what matters now. */
const FIRST = (() => {
  const E = CREngine, ST = [
    { name: 'Plan and grab', goal: 'Hold 2 pieces of loot', test: F => F.loot >= 2, show: F => `You hold ${F.sum} crumbs.` },
    { name: 'Corks and tunnels', goal: 'Hit a rival with Pop or Shove', tag: 'Hit a rival', test: F => F.hits > 0, show: F => F.hits ? `Your Pops and Shoves this round: ${F.hits} hit${F.hits === 1 ? '' : 's'}.` : 'You hit nobody: they had moved away.' },
    { name: 'The Inspector', goal: 'Take no ticket this round', tag: 'Take no ticket', test: F => !F.tix, show: F => F.tix ? `You took ${F.tix} ticket${F.tix === 1 ? '' : 's'}.` : 'You took no ticket.' },
    { name: 'Two rounds on your own', goal: 'Most crumbs after round 5' }];
  const INTRO = [   // one short sentence each, the aim first
    '<h2>Steal the most crumbs in five rounds</h2><p class="aim">' + ['bag', 'cherry', 'tin'].map(k => `<span>${ART.loot(k)}${{ bag: '250 to 500', cherry: 500, tin: 1000 }[k]}</span>`).join('') + '</p><p>Lay one card a turn: your raccoon\'s plan.</p><p>Then all plans run, in the order laid.</p>',
    '<h2>Now hit a rival</h2><p><b>Pop</b>: the rival you hit gets a useless card.</p><p>Most corks shot wins 1000 at the end.</p>',
    '<h2>Now dodge the cat</h2><p>He is the <b>Inspector</b>.</p><p>Caught by him? You take a useless card.</p>',
    '<h2>Now play on your own</h2><p>Two rounds are left. Most crumbs wins.</p>'];
  const fresh = st => ({ st, tip: '', turns: 0, hits: 0, tix: 0, seen: {} });
  const card = (n, done) => `${done || ''}${INTRO[n]}<div class="col"><button class="btn main" data-v="go">${n ? 'Go on' : 'Start'}</button>${n && n < 3 ? '<button class="quiet" data-v="skip">I know this, stop helping</button>' : ''}</div>`;
  async function round(S, e) {
    const F = S.first, n = e.n; if (n === 1) { await WIN.open(card(0), { must: 1 }); return; } if (n > 4 || F.st > 2) return true; const mine = S.V.b[0]; F.loot = mine.n.bag + mine.n.cherry + mine.n.tin; F.sum = mine.sum; const s = ST[F.st], ok = s.test(F), top = OOPS.html(OOPS.best(), 'Mishap of the round') + `<p class="done">${s.show(F)}</p>` + (F.st ? `<p class="fired">${ART.S.cork} Cork hits so far: ${S.V.b.map(b => `${b.seat ? SAY.NAME[b.who] : 'You'} ${6 - b.corks}`).join(', ')}. Most gets 1000.</p>` : ''); SND.play(ok ? 'win' : 'lose');
    const v = await WIN.open(card(F.st + 1, top), { must: 1 }), st = v === 'skip' ? 3 : F.st + 1; Object.assign(F, fresh(st), { seen: F.seen }); GAME.save();
  }
  function see(S, e) { const F = S.first, m = i => i !== undefined && S.G.b[i].seat === 0; if ((e.e === 'pop' || e.e === 'shove') && m(e.b)) F.hits++; if (e.e === 'ticket' && m(e.b)) F.tix++; }
  function turn(S) {   // what the line says on my turn: at most one new rule, told the first time it matters, with its reason
    const F = S.first, G = S.G, H = G.p[0].hand.map(c => G.c[c].k), q = G.seq[G.at], b = G.b[0]; F.tip = F.last = ''; F.turns++; help(S);
    if (F.st > 2) return '';
    const loot = Object.entries(S.V.spot).some(([t, p]) => p !== 'side' && p[0] === b.car && !!p[1] === !!b.roof), beside = G.b.some((x, i) => i && x.car === b.car && x.roof === b.roof);
    const L = [   // rule, from stage, matters now, card to light, line
      ['grab', 0, loot, 'grab', 'Tap Grab: most loot wins.'],
      ['T', 0, q.sign === 'T', '', 'Pick any plan: tunnel cards stay hidden.'],
      ['D', 0, q.sign === 'D', '', 'Pick two plans: everybody goes twice.'],
      ['R', 0, q.sign === 'R', '', 'Pick a plan: turns go backwards now.'],
      ['whistle', 2, Math.abs(b.car - G.insp) < 2, 'whistle', 'Tap Whistle: move the Inspector away.'],
      ['shove', 1, beside, 'shove', 'Tap Shove: they drop loot to grab.'],
      ['pop', 1, !!(E.options(G, 0, 'pop').opts || []).length, 'pop', 'Tap Pop: they get a useless card.'],
      ['dash', 0, !loot, 'dash', 'Tap Dash: no loot lies here.'],
      ['climb', 0, !loot, 'climb', 'Tap Climb: look for loot up there.']];
    const r = L.find(([k, st, now, card]) => F.st >= st && now && !F.seen[k] && (!card || H.includes(card)));
    if (!r) return ''; F.seen[r[0]] = 1; F.last = r[0]; F.tip = r[3]; return r[4];
  }
  function help(S) {   // about 8 seconds without a move: say what the finger can do. It goes when the player moves
    const t = S.turn; setTimeout(() => { if (t && S.turn === t && S.mode === 'plan' && !(S.first.last && !S.sel)) GAME.say(S.sel === 'deck' ? 'Tap Draw, or Back to choose.' : S.sel ? 'Tap Lay it, or Back.' : S.G.p[0].hand.some(c => S.G.c[c].s !== undefined) ? 'Tap a card below to plan.' : 'Tap Draw below: take new cards.', true); }, 8000);
  }
  return { start() { GAME.start({ seats: 4, seed: 29, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], level: 'easy', first: fresh(0), fix: { expert: false, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] } }); }, round, see, turn, tag: (F, n) => F.st > 2 ? null : [F.st === 0 && n.bag + n.cherry + n.tin > 1 || F.st === 1 && F.hits > 0 ? 'Goal reached' : 'Your goal now', ST[F.st].tag || ST[F.st].goal] };
})();
