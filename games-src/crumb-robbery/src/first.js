/* The first game (global FIRST): ONE real game of five rounds against easy rivals, told in four stages. Everything is on the table from the start; a stage only says what matters now. */
const FIRST = (() => {
  const E = CREngine, ST = [
    { name: 'Plan and grab', goal: 'Hold 2 pieces of loot', test: F => F.loot >= 2, show: F => `You hold ${F.loot} piece${F.loot === 1 ? '' : 's'} of loot, worth ${F.sum} crumbs.`, miss: 'Loot goes to whoever gets there first. More rounds are coming.' },
    { name: 'Corks and tunnels', goal: 'Hit a rival with Pop or Shove', tag: 'Hit a rival', test: F => F.hits > 0, show: F => `You hit ${F.hits} time${F.hits === 1 ? '' : 's'}. At the table, ${F.lost} plan${F.lost === 1 ? '' : 's'} found nobody or nothing there.`, miss: 'Rivals moved away before your card ran. That is the joke of this game.' },
    { name: 'The Inspector', goal: 'Take no ticket this round', tag: 'Take no ticket', test: F => !F.tix, show: F => F.tix ? `You took ${F.tix} ticket${F.tix === 1 ? '' : 's'}.` : 'You took no ticket.', miss: 'Tickets and corks fill your hand with cards you cannot lay.' },
    { name: 'Two rounds on your own', goal: 'Most crumbs after round 5' }];
  const INTRO = [
    '<p>You are <b>Quickpaw</b> in red. Five rounds. <b>Most crumbs wins.</b></p><p>All raccoons lay plan cards on one pile. Then the pile runs, card by card. By then the train looks different.</p><p class="leg">' + ART.S.bag + '250 to 500' + ART.S.cherry + '500' + ART.S.tin + '1000</p>',
    '<p><b>Pop</b> puts your cork into a rival\'s cards. It is a dead card for the rest of the game.</p><p>Fire the most corks and you win <b>1000 crumbs</b> as Top Popper.</p><p>In a <b>tunnel</b> turn, plans go face down.</p>',
    '<p>The <b>Inspector</b> sends everybody in his car to the roof, with a ticket: a dead card.</p><p><b>Whistle</b> moves him one car. After this run he also gives a ticket to everybody on his roof, then walks on.</p>',
    '<p>You know it all now. Watch the sign at the top: something happens <b>after</b> each run.</p><p>At the end count loot and the Top Popper prize.</p>'];
  const fresh = st => ({ st, tip: '', turns: 0, hits: 0, tix: 0, lost: 0, seen: {} });
  const card = (n, done) => `${done || ''}<h2>Stage ${n + 1} of 4: ${ST[n].name}</h2>${INTRO[n]}<p>Goal: <b>${ST[n].goal}</b>.</p><div class="col"><button class="btn main" data-v="go">Start stage ${n + 1}</button>${n && n < 3 ? '<button class="btn" data-v="skip">I know this, play on without help</button>' : ''}</div>`;
  async function round(S, e) {
    const F = S.first, n = e.n; if (n === 1) { await WIN.open(card(0), { must: 1 }); return; } if (n > 4 || F.st > 2) return; const mine = S.V.b[0]; F.loot = mine.n.bag + mine.n.cherry + mine.n.tin; F.sum = mine.sum; const s = ST[F.st], ok = s.test(F), top = `<h2>${ok ? 'Goal reached' : 'Not this time'}</h2><p>${s.show(F)}${ok ? '' : ' ' + s.miss}</p>`; SND.play(ok ? 'win' : 'lose');
    const v = await WIN.open(card(F.st + 1, top + '<hr>'), { must: 1 }), st = v === 'skip' ? 3 : F.st + 1; Object.assign(F, fresh(st)); GAME.save();
  }
  function see(S, e) { const F = S.first, m = i => i !== undefined && S.G.b[i].seat === 0; if ((e.e === 'pop' || e.e === 'shove') && m(e.b)) F.hits++; if (e.e === 'ticket' && m(e.b)) F.tix++; if (e.e === 'nothing' && e.k) F.lost++; }
  function turn(S) {   // what the line says on my turn; one pointed card per new rule, the first time it matters
    const F = S.first, G = S.G, H = G.p[0].hand.map(c => G.c[c].k), q = G.seq[G.at], b = G.b[0]; F.tip = ''; F.turns++; const point = (k, t) => { if (!H.includes(k) || F.seen[k]) return ''; F.seen[k] = 1; F.tip = k; return t; };
    if (F.st === 0) return F.turns === 1 ? point('grab', 'Loot lies in your car. Plan to grab it.') : F.turns === 2 ? 'Two goes now. Grab again, or Dash to car 3?' : F.turns === 3 ? '' : 'Last plan. Where will you stand by then?';
    if (F.st === 1) return (q.sign === 'T' ? '' : point('pop', 'Pop fills a rival\'s hand with a cork.')) || (q.sign === 'T' && !F.seen.T ? (F.seen.T = 1, 'Tunnel: nobody sees this plan. Tap a card.') : '');
    if (F.st === 2) return point('whistle', 'Whistle can send the Inspector to a rival.') || (q.sign === 'R' ? 'Reversed: the last player goes first now.' : '');
    return '';
  }
  return { start() { GAME.start({ seats: 4, seed: 29, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], level: 'easy', first: fresh(0), fix: { expert: false, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] } }); }, round, see, turn, tag: (F, n) => F.st > 2 ? null : [F.st === 0 && n.bag + n.cherry + n.tin > 1 || F.st === 1 && F.hits > 0 ? '✓ Goal reached:' : `Stage ${F.st + 1} of 4, goal:`, ST[F.st].tag || ST[F.st].goal] };
})();
