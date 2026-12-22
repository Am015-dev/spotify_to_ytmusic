/* Gloamwar pacing helpers: PACE.mode / PACE.setMode are the Speed setting (calm = the default, fast, or tap = wait for my tap; localStorage 'gw-pace').
   PACE.mean says what a rival move means for you (the live screen, tab2.js, does its own pacing). */
var PACE = {};
PACE.mode = function () {
  var v = null; try { v = localStorage.getItem('gw-pace'); } catch (e) { }
  return v === 'fast' || v === 'tap' ? v : 'calm';
};
PACE.setMode = function (v) { try { localStorage.setItem('gw-pace', v); } catch (e) { } };
var P_RANK = { capture: 9, battle: 8, tile: 7, hunt: 6, death: 6, char: 5, card: 5, move: 4, rider: 4, recruit: 3, pol: 3, company: 2, road: 2, reveal: 2 };
// ---------------------------------------------------------------- what a rival move means for you: <= 8 words, the places, the why
function pNatUnits(n) { var u = 0; ['A', 'IN'].forEach(function (k) { for (var r in G[k]) { var a = G[k][r][n]; if (a) u += a[0] + a[1]; } }); return u; }
function pNatRegs(n) { var v = function (r) { return REG[r].set === 'strong' ? 0 : REG[r].set === 'city' ? 1 : 2; }; return Object.keys(REG).filter(function (r) { return REG[r].nat === n; }).sort(function (a, b) { return v(a) - v(b); }); }
function pMine(rid) { return !!REG[rid] && (controller(G, rid) === UI.side || !!armyAt(G, rid, UI.side)); }
function pMean(e) {
  var me = UI.side, foe = other(me), lan = me === 'D' ? 'your relic' : 'the relic', Lan = me === 'D' ? 'Your relic' : 'The relic', here = REG[G.F.loc] && G.F.road < 0 ? [G.F.loc] : [];
  switch (e.k) {
    case 'pol': if (!NATIONS[e.n] || !G.pol[e.n]) return null; var nn = NATIONS[e.n].n, pl = /s$|folk$/.test(nn), st = G.pol[e.n].s, foeN = natSide(e.n) !== me, regs = pNatRegs(e.n);
      if (st === 0) return foeN ? { t: nn + (pl ? ' join' : ' joins') + ' the ' + sideName(foe) + ': ' + pNatUnits(e.n) + ' more enemy troops', why: 'Their armies can now march, attack you and raise troops.', rids: regs }
        : { t: nn + (pl ? ' go' : ' goes') + ' to war on your side', why: 'Their armies can now march and attack for you.', rids: regs };
      return { t: nn + ' now ' + st + ' step' + (st > 1 ? 's' : '') + ' from war', why: foeN ? 'Once at war, their armies can attack you.' : 'Once at war, their armies fight for you.', rids: regs.slice(0, 1) };
    case 'move': if (e.s !== foe || !REG[e.to]) return null;
      if (pMine(e.to)) return { t: 'Enemy army enters your ' + rn(e.to), why: 'Your army or city there must fight or fall.', rids: [e.to] };
      var nb = adj(e.to).filter(pMine); if (nb.length) return { t: 'Enemy army now next to ' + rn(nb[0]), why: 'It can attack ' + rn(nb[0]) + ' with its next march.', rids: [e.to, nb[0]] };
      return { t: 'Enemy army moves to ' + rn(e.to), why: 'No threat to your places yet.', rids: [e.to] };
    case 'capture': if (e.s !== foe) return null; return { t: (ownerSide(e.rid) === me ? 'You lose ' : 'Enemy takes ') + rn(e.rid), why: 'Cities are victory points: the rival has ' + vpOf(G, foe) + ' now.', rids: [e.rid] };
    case 'battle': if (e.s !== foe) return null; return { t: 'Enemy attacks you at ' + rn(e.to), why: 'Lose the battle and you lose troops or the region.', rids: [e.to] };
    case 'recruit': if (!NATIONS[e.nat] || natSide(e.nat) === me) return null; return { t: 'New enemy troops at ' + rn(e.rid), why: 'More troops make its attacks stronger.', rids: [e.rid] };
    case 'card': if (e.s !== foe || !CARD[e.c]) return null; return { t: 'Rival card: ' + CARD[e.c].n, why: CARD[e.c].text || 'It bends the rules once.', rids: [] };
    case 'hunt': if (!e.rolls.length) return null; return e.hits ? { t: 'The Watch finds ' + lan, why: 'Found: the relic takes corruption. Corruption 12 loses for the Empire.', rids: here } : { t: Lan + ' slips past the Watch', why: 'No corruption this time.', rids: [] };
    case 'tile': if (!(e.dmg > 0)) return null; return { t: Lan + ' takes ' + e.dmg + ' corruption', why: 'Corruption is ' + G.F.taint + ' of 12. At 12 the Empire loses.', rids: here };
    case 'company': if (me === 'D') return null; return { t: 'The relic slips toward the Furnace', why: 'Watch it down before it reaches the Furnace.', rids: REG[e.rid] ? [e.rid] : [] };
    case 'rider': if (me === 'G') return null; return { t: 'A rider closes in on ' + rn(e.to), why: 'Riders near the relic make the Watch stronger.', rids: [e.to] };
    case 'char': if (!CHARS[e.c] || (CHARS[e.c].side || 'D') === me) return null; return { t: 'Enemy champion ' + CHARS[e.c].short + ' arrives', why: 'Each champion gives the rival one more die a turn.', rids: REG[e.rid] ? [e.rid] : [] };
    case 'death': if (!CHARS[e.c]) return null; return { t: CHARS[e.c].short + ' falls', why: (CHARS[e.c].side || 'D') === me ? 'You lose that hero for good.' : 'One enemy champion fewer: one die less for the rival.', rids: [] };
    case 'road': return { t: 'The relic reaches the Furnace Road', why: 'Only a few steps remain to the Furnace.', rids: [] };
    case 'reveal': return { t: 'The Watch sees ' + lan, why: 'It must hide again before it can walk.', rids: here };
  }
  return null;
}
PACE.mean = function (acc) {
  if (!acc || acc.side === UI.side || !G) return null;
  var best = null, br = -1; acc.evs.forEach(function (e) { var r = P_RANK[e.k] || 0; if (r > br) { var m = null; try { m = pMean(e); } catch (x) { } if (m) { br = r; best = m; } } });
  if (!best && acc.evs.some(function (e) { return e.k === 'log' && e.c === 'draw'; })) best = { t: 'The rival draws a card', why: 'It can play the card on a later move.', rids: [] };
  return best;
};
