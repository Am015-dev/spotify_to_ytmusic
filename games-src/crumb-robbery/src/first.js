/* The first game (global FIRST): ONE real game of five rounds against easy rivals, told in four stages. Everything is on the table from the start; a stage only says what matters now. */
const FIRST = (() => {
  const E = CREngine, ST = [
    { name: 'Plan and grab', goal: 'Hold 2 pieces of loot', test: F => F.loot >= 2, show: F => `You hold ${F.sum} crumbs.` },
    { name: 'Corks and tunnels', goal: 'Hit a rival with Pop or Shove', tag: 'Hit a rival', test: F => F.hits > 0, show: F => F.hits ? `Your Pops and Shoves this round: ${F.hits} hit${F.hits === 1 ? '' : 's'}.` : 'You hit nobody: they had moved away.' },
    { name: 'The Inspector', goal: 'Take no ticket this round', tag: 'Take no ticket', test: F => !F.tix, show: F => F.tix ? `You took ${F.tix} ticket${F.tix === 1 ? '' : 's'}.` : 'You took no ticket.' },
    { name: 'Two rounds on your own', goal: 'Most crumbs after round 5' }];
  const INTRO = [
    '<h2>Steal the most crumbs in five rounds</h2><p class="aim">' + ['bag', 'cherry', 'tin'].map(k => `<span>${ART.loot(k)}${{ bag: '250 to 500', cherry: 500, tin: 1000 }[k]}</span>`).join('') + '</p><p><b>On your turn</b> lay one card: what your raccoon will do. Everybody starts with one bag of 250; what rivals hide in later bags shows at the end. When all have planned, it happens in that order: the small tiles above your cards.</p>',
    '<h2>Now hit a rival</h2><p><b>Pop</b> shoots a cork at a rival: a useless card in their hand. Shoot the most corks and win 1000 crumbs at the end.</p>',
    '<h2>Now stay away from the cat</h2><p>He is the <b>Inspector</b>. In his car, or on his roof when the round ends, you get a ticket: a useless card. <b>Whistle</b> moves him one car.</p>',
    '<h2>Now play on your own</h2><p>Two rounds are left. Most crumbs wins.</p>'];
  const fresh = st => ({ st, tip: '', turns: 0, hits: 0, tix: 0, seen: {} });
  const card = (n, done) => `${done || ''}${INTRO[n]}<div class="col"><button class="btn main" data-v="go">${n ? 'Go on' : 'Start'}</button>${n && n < 3 ? '<button class="quiet" data-v="skip">I know this, stop helping</button>' : ''}</div>`;
  async function round(S, e) {
    const F = S.first, n = e.n; if (n === 1) { await WIN.open(card(0), { must: 1 }); return; } if (n > 4 || F.st > 2) return true; const mine = S.V.b[0]; F.loot = mine.n.bag + mine.n.cherry + mine.n.tin; F.sum = mine.sum; const s = ST[F.st], ok = s.test(F), top = OOPS.html(OOPS.best(), 'Mishap of the round') + `<p class="done">${s.show(F)}</p>` + (F.st ? `<p class="fired">${ART.S.cork} Cork hits so far: ${S.V.b.map(b => `${b.seat ? SAY.NAME[b.who] : 'You'} ${6 - b.corks}`).join(', ')}. Most gets 1000.</p>` : ''); SND.play(ok ? 'win' : 'lose');
    const v = await WIN.open(card(F.st + 1, top), { must: 1 }), st = v === 'skip' ? 3 : F.st + 1; Object.assign(F, fresh(st)); GAME.save();
  }
  function see(S, e) { const F = S.first, m = i => i !== undefined && S.G.b[i].seat === 0; if ((e.e === 'pop' || e.e === 'shove') && m(e.b)) F.hits++; if (e.e === 'ticket' && m(e.b)) F.tix++; }
  function turn(S) {   // what the line says on my turn; one pointed card per new rule, the first time it matters
    const F = S.first, G = S.G, H = G.p[0].hand.map(c => G.c[c].k), q = G.seq[G.at], b = G.b[0]; F.tip = ''; F.turns++; const point = (k, t) => { if (!H.includes(k) || F.seen[k]) return ''; F.seen[k] = 1; F.tip = k; return t; };
    if (F.st === 0) return F.turns === 1 ? point('grab', 'Plan to grab the loot beside you.') : '';
    if (F.st === 1) return (q.sign === 'T' ? '' : point('pop', 'Pop a rival: tap this card.')) || (q.sign === 'T' && !F.seen.T ? (F.seen.T = 1, 'Pick a plan. Rivals cannot see it.') : '');
    if (F.st === 2) return Math.abs(b.car - G.insp) < 2 ? point('whistle', 'Whistle the Inspector away from you.') : '';
    return '';
  }
  return { start() { GAME.start({ seats: 4, seed: 29, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], level: 'easy', first: fresh(0), fix: { expert: false, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] } }); }, round, see, turn, tag: (F, n) => F.st > 2 ? null : [F.st === 0 && n.bag + n.cherry + n.tin > 1 || F.st === 1 && F.hits > 0 ? 'Goal reached' : 'Your goal now', ST[F.st].tag || ST[F.st].goal] };
})();
