/* The page's part of the boxes with a raccoon the game runs (global PACK): signs, words, the one question. Rules only in boxes/x4.js, boxes/x5.js. Every function does nothing in a game without such a box. */
const PACK = (() => {
  const E = CREngine, npc = G => G && G.x && G.x.npc, spot = c => 'c' + c;   // a firecracker is no loot: it has a name of its own among the things on the train
  Object.assign(ART.LOOK, { whiff: 'whiff', fuse: 'fuse' }); Object.assign(ART.COL, { whiff: '#7a48b4', fuse: '#9ab82a' }); ART.DARK.fuse = 1;
  ART.S.perfume = ART.svg('<path d="M9 8h5v3c4 1 6 4 6 7 0 3-2 4-4 4H7c-2 0-4-1-4-4 0-3 2-6 6-7z" fill="#35a75c" stroke="#123f22" stroke-width="1.300" stroke-linejoin="round"/><rect x="8.500" y="5" width="6" height="3.500" rx="1" fill="#ffd24a" stroke="#7a5610" stroke-width="1.200"/><path d="M14.500 6.500c2 0 2-1.500 3-2" fill="none" stroke="#3a2a22" stroke-width="1.500"/><circle cx="19.500" cy="4.500" r="3" fill="#e0688a" stroke="#7a1f3a" stroke-width="1.200"/><path d="M11.500 19l-2.500-2.500c-1-2 1.500-3 2.500-1 1-2 3.500-1 2.500 1z" fill="#fff3d6"/>');
  ART.S.arrow = ART.svg('<path d="M4 20L16 8" stroke="#6b4320" stroke-width="2.400" stroke-linecap="round"/><path d="M2.500 17.500l1.500-2.500 2.500 2.500L9 20l-2.500 1.500H2.500z" fill="#a27be0" stroke="#3d2166" stroke-width="1.100" stroke-linejoin="round"/><path d="M21.500 2.500l-2 8c-1.500 1-2 3-3.200 3-1.500 0-.8-2-2.300-3.500S10.500 9.200 10.500 7.700c0-1.200 2-1.700 3-3.200z" fill="#8fce2f" stroke="#33550c" stroke-width="1.300" stroke-linejoin="round"/>');
  ART.S.out = ART.svg('<circle cx="12" cy="13" r="9" fill="#ffd24a" stroke="#7a5610" stroke-width="1.400"/><rect x="9.500" y="1.500" width="5" height="4" fill="#c8402f" stroke="#5b1610" stroke-width="1"/><path d="M6.500 9.500h11v6h-11z" fill="#a8324a" stroke="#5b1626" stroke-width="1"/><path d="M8.500 11h2.500v2H8.500zM13 11h2.500v2H13z" fill="#fff3d6"/><circle cx="9" cy="16.500" r="1.700" fill="#2a2030"/><circle cx="15" cy="16.500" r="1.700" fill="#2a2030"/>');
  ART.S.cracker = ART.svg('<path d="M4 9h5v12H4zM15 9h5v12h-5zM9 7.500h6V21H9z" fill="#d23a2b" stroke="#5b1610" stroke-width="1.300" stroke-linejoin="round"/><path d="M3.500 14h17" stroke="#f3d3a0" stroke-width="2.200"/><path d="M12 7.500c0-3 2-3 4-4" fill="none" stroke="#3a2a22" stroke-width="1.500"/><circle cx="17.500" cy="3.500" r="2.200" fill="#ffd24a" stroke="#c86a10" stroke-width="1"/>');
  SAY.ACT.bang = { id: 'bang', name: 'Bang' };

  /* ---- what the table shows ---- */
  const seat = (V, s) => V.b.filter(b => b.seat === s);
  function from(G, V) {
    const x = npc(G); if (!x) return; V.b.forEach((b, i) => { b.npc = G.b[i].npc; b.side = G.b[i].out === 'side'; }); V.pack = x.id;
    if (x.id === 'x4') V.b.forEach(b => { b.n.arrow = b.seat < G.seats ? CRX4.arrows(G, b.seat) : 0; });
    if (x.id === 'x5') { V.cars.forEach((_, c) => { V.kind[spot(c)] = 'cracker'; }); x.tnt.forEach(c => { V.spot[spot(c)] = [c, false]; }); }
  }
  function apply(V, e, G) {
    if (!V.pack) return; const b = V.b[e.b];
    switch (e.e) {
      case 'pop': if (e.own === 'arrow') { V.b[e.at].stuck--; seat(V, V.b[e.at].seat).forEach(x => { x.n.arrow++; }); } break;
      case 'cure': b.n.perfume--; seat(V, e.s).forEach(x => { x.n.arrow--; }); V.b.find(x => x.npc).corks++; V.spot[e.tok] = [e.car, false]; break;
      case 'tnt': V.spot[spot(e.car)] = [e.car, false]; break;
      case 'bang': e.cars.forEach(c => { delete V.spot[spot(c)]; }); for (const t in V.spot) { const p = V.spot[t]; if (p !== 'side' && e.cars.includes(p[0])) V.spot[t] = [p[0], !p[1]]; } break;
      case 'thrown': b.side = true; break; case 'back': b.side = false; b.roof = false; b.car = e.car; break;
      case 'badge': V.b[e.from].n.out--; b.n.out++; V.b[e.from].sum -= G.tok[e.tok].v; b.sum += G.tok[e.tok].v; break;
    }
  }

  /* ---- words: at most seven ---- */
  const A = { bag: 'a bag', cherry: 'a cherry', tin: 'the tin' };
  function line(e, V, me, N) {
    if (!V.pack) return; const i = e.b, my = me(i), w = 'Watch ' + (V.b[i] ? N(i) : '');
    switch (e.e) {
      case 'step': { const c = GAME.S.G.stack[e.i] && GAME.S.G.c[GAME.S.G.stack[e.i].c]; return V.b[i].npc && c && c.own ? `${w}: ${E.BOX[V.pack].text[c.own][0]}.` : undefined; }
      case 'pop': return e.own !== 'arrow' ? undefined : me(e.at) ? 'Ouch! A stink arrow hit you.' : `${w} hit ${N(e.at)} with an arrow.`;
      case 'snatch': return e.why === 'Quickpaw' ? undefined : me(e.from) ? `Lose ${A[e.k || 'bag']}: ${N(i)} takes it.` : `${w} take ${A[e.k || 'bag']} from ${N(e.from)}.`;
      case 'cure': return my ? 'Spray one stink arrow away!' : `${w} spray one arrow away.`;
      case 'tnt': return e.car ? `Mind the firecracker in car ${e.car}!` : 'Mind the firecracker in the engine!';
      case 'bang': return 'Duck! All firecrackers go off.';
      case 'thrown': return my ? 'Fall off the train!' : `${w} fall off the train.`;
      case 'badge': return me(e.from) ? `Lose a pass: 500 go to ${N(i)}.` : `${w} take ${N(e.from)}'s pass.`;
      case 'back': return my ? 'Climb back in: this plan is lost.' : `${w} climb back in.`;
      case 'nothing': return e.why === E.WHY.bang ? `${w} find no firecracker.` : e.why === E.WHY.arrows ? `${w} lack arrows for everybody.` : undefined;
    }
  }

  /* ---- my question at the end of a round ---- */
  async function choose(a) {
    const most = a.opts.length - 1;
    return X2.ask('Stinkers lose: wash it off?', a.opts.map((o, i) => [ART.loot(o.n ? 'perfume' : 'arrow'), !o.n ? 'Keep the arrow' : most > 1 ? `Spray ${o.n} off` : 'Spray it off', i]).reverse());
  }

  /* ---- windows ---- */
  const row = (p, t) => `<div class="row">${p}<span>${t}</span></div>`;
  const about = i => { const G = GAME.S.G, x = npc(G), b = G.b[i]; return x && b && b.npc && E.BOX[x.id].fig ? row(`<img alt="" src="${ART.src(b.who, 'stand')}">`, `<b>${E.BOX[x.id].name}</b> ${E.BOX[x.id].about}`) : ''; };
  const more = i => { const V = GAME.S.V, b = V.b[i], m = b.seat === 0; return V.pack === 'x4' ? row(ART.S.perfume, `${b.n.perfume} perfume${b.n.perfume === 1 ? '' : 's'}: each takes off one arrow after a round`) + (b.npc ? '' : row(ART.S.arrow, b.n.arrow ? `<b>${b.n.arrow} stink arrow${b.n.arrow > 1 ? 's' : ''}</b> ${m ? 'You' : 'It'} cannot win like this.` : 'No stink arrow')) : V.pack === 'x5' ? row(ART.S.out, `${b.n.out} train pass${b.n.out === 1 ? '' : 'es'}, 500 each`) : ''; };
  const rules = () => { const x = npc(GAME.S.G), B = x && document.body.dataset.mode !== 'title' && E.BOX[x.id]; return B ? `<h3>${B.name}</h3><p>${B.rules}</p>${B.cards.map(([own, n, k]) => row(ART.glyph(k), `<b>${B.text[own][0]}</b> ${B.text[own][1]}${n > 1 ? ` (${n} cards)` : ''}`)).join('')}` : ''; };
  const ends = (G, R) => { const L = R.seats.map((x, s) => x.arrows ? s : -1).filter(s => s >= 0), nm = s => s === 0 ? 'You' : G.b.filter(b => b.seat === s).map(b => SAY.NAME[b.who]).join(' and '); return !L.length ? '' : row(ART.S.arrow, `<b>${L.map(nm).join(', ')}</b> could not win: a stink arrow was left.`); };
  return { from, apply, line, choose, about, more, rules, ends, asks: { x4: 1 } };
})();
