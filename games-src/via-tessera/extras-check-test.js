// Independent check of the extra boxes in every mix: each alone, every pair, all, none, random mixes, every way to play and every map,
// checked after every move, the final score counted a second time.   node extras-check-test.js   (MIXES=100 random mixes, PART=0/4 a quarter of the tables)
global.VTD = require('./src/data.js');
const VT = require('./src/engine.js'), VAI = require('./src/ai.js'), D = VT.D, T = D.TILES, MIXES = +(process.env.MIXES || 100), [PT, PN] = (process.env.PART || '0/1').split('/').map(Number);
let fail = 0, checks = 0; const say = m => { fail++; if (fail < 14) console.log('FAIL', m); }, ok = (c, w) => { checks++; if (!c) say(w); }, sum = a => a.reduce((x, y) => x + y, 0), thrown = f => { try { f(); return false; } catch (e) { return true; } };
let sd = 5; const rnd = n => { sd = (sd * 48271) % 2147483647; return sd % n; }, KEYS = ['salt', 'forum', 'forum8', 'fish', 'venus', 'hill', 'auction', 'early', 'rich'];

if (PT === 0) {   // ---- rules written down from the published books
  const give = (G, act) => { G.pl[0].hand.push(D.CARDS.findIndex(c => c.act === act)); VT.performMove(G, { t: 'play', i: G.pl[0].hand.length - 1 }); return G; };
  // ash rain: a region at the second step gives no bonus good, so the Harbour Clerk has nothing to sell there
  const G = VT.newGame({ seed: 3, np: 2, first: 0, map: 'volcano', forum: true }), pv = D.PROVS.map(p => p.id).find(id => G.prov[id].g), free = D.PROVS.map(p => p.id).find(id => id !== pv && G.prov[id].g); G.pl[0].tiles = ['clerk']; G.forum.n = 99; G.prov[pv].ash = 1; give(G, 'pref');
  const c0 = G.pl[0].coins, ms = VT.validMoves(G).filter(m => m.t === 'prov'), g0 = sum(Object.values(G.pl[0].goods));
  ok(ms.some(m => m.p === pv) && !ms.some(m => m.p === pv && m.sell), 'ash region: ruled, but no bonus good to sell'); ok(ms.some(m => m.p === free && m.sell), 'the clerk sells the bonus good of every other region'); ok(thrown(() => VT.performMove(VT.clone(G), { t: 'prov', p: pv, sell: 1 })), 'ash region: a sale is refused');
  VT.performMove(G, { t: 'prov', p: pv }); ok(G.pl[0].coins === c0 && sum(Object.values(G.pl[0].goods)) === g0, 'ash region: neither good nor coins');
  // the small forum box alone: one blue tile or both green ones each, nothing open, never another tile
  const lots = {}; for (let s = 1; s <= 60; s++) for (const np of [2, 3, 4, 5]) { const H = VT.newGame({ seed: s, np, forum8: true }), all = H.pl.flatMap(p => p.tiles); H.pl.forEach(p => { lots[p.tiles.slice().sort().join('+')] = 1; }); if (H.forum.open.length || new Set(all).size !== all.length || H.pl.some(p => !(p.tiles.length === 1 && T[p.tiles[0]].blue || p.tiles.slice().sort().join() === 'bazaar,recall')) || all.length + H.forum.gone.length + H.forum.stack.length !== 8) say('small box alone, seed ' + s + ', ' + np + ' players'); }
  ok(Object.keys(lots).length === 7, 'all 7 lots are dealt: ' + Object.keys(lots)); { const H = VT.newGame({ seed: 9, np: 2, first: 0, forum8: true }); H.pl[0].disc = H.pl[0].hand.splice(0, 6); H.pl[0].disc.push(...[8, 9, 10, 11]); give(H, 'trib'); ok(!H.pend || H.pend.h !== 'forum', 'small box alone: a Herald brings no tile'); }
  for (const w of ['solo', 'coop']) { const H = VT.newGame({ seed: 4, np: w === 'solo' ? 1 : 2, forum8: true, lone: w, lvl: 0 }); ok(H.pl[H.np].tiles.length === 1 && T[H.pl[H.np].tiles[0]].blue && !H.forum.open.length, 'small box, ' + w + ': Nemo has one blue tile'); }
  // both forum boxes: 4 random blue tiles leave the game
  const out = {}; for (let s = 1; s <= 80; s++) { const H = VT.newGame({ seed: s, np: 3, forum: true, forum8: true }), all = H.pl.flatMap(p => p.tiles).concat(H.forum.stack, H.forum.open, H.forum.gone); if (all.length !== 31 || all.filter(t => T[t].blue).length !== 15) say('both boxes: ' + all.length + ' tiles'); Object.keys(T).forEach(t => { if (!all.includes(t)) out[t] = 1; }); }
  ok(Object.keys(out).length === 19 && Object.keys(out).every(t => T[t].blue), 'any blue tile may leave, never a green one');
}
const PRICE = { brick: 3, food: 4, tool: 5, wine: 6, cloth: 7, salt: 7 }, OWL = { brick: 3, food: 3, tool: 3, wine: 4, cloth: 5 };
function again(G, i) {   // the points of a player, counted from the rule book
  const p = G.pl[i], reg = c => D.CITIES.find(x => x.id === c).p, mk = c => G.city[c].g, H = p.houses, R = [...new Set(H.map(reg))], v = {};
  v.hearth = Math.floor((p.coins + sum(Object.keys(p.goods).map(g => p.goods[g] * PRICE[g])) + 3 * (p.fish || 0)) / 10); v.eagle = Math.min(15, H.filter(c => mk(c) !== 'brick').length); v.sickle = R.length;
  v.wing = 2 * new Set(H.map(mk).filter(g => g !== 'salt')).size; v.shield = 2 * p.cols.filter(c => c.at).length;
  const mate = G.team ? G.pl[VT.mate(G, i)] : null; v.rose = mate ? R.filter(r => mate.houses.some(c => reg(c) === r)).length : Math.min(14, 2 * R.filter(r => H.filter(c => reg(c) === r).length > 1).length);
  let n = 0; for (const id of p.hand.concat(p.disc)) for (const g of D.CARDS[id].gods || [D.CARDS[id].god]) { const c = D.CARDS[id]; if (g === 'owl') n += OWL[c.spec] ? OWL[c.spec] * H.filter(x => mk(x) === c.spec || mk(x) === 'salt').length : 0; else if (g) n += v[g] || 0; }
  return n - (p.bid || 0) + (p.pts || 0) + (p.tiles && p.tiles.includes('triumph') ? 5 : 0) + 7 * p.cols.filter(c => c.at && c.at.q).length + (p.byz || 0) + (p.laurel ? 7 : 0);
}
const stat = { tables: 0, games: 0, moves: 0 }, seen = {};
function play(on, np, way, map, seed) {
  const o = Object.assign({ seed, np, map }, Object.fromEntries(on.map(k => [k, true])), way === 'team' ? { team: true } : way !== 'vs' ? { lone: way, lvl: seed % 4 } : {}), tag = ' | ' + (on.join('+') || 'base') + ', ' + np + 'p ' + way + ' ' + map + ' seed ' + seed, bad = w => { throw new Error(w + tag); };
  const G = VT.newGame(o); sd = seed * 7919 + 1; let n = 0; const has = k => on.includes(k), forum = has('forum') || has('forum8'), market = has('fish') || has('hill');
  while (G.phase === 'play') {
    if (n++ > 4000) bad('did not end'); const s = VT.sideToAct(G), ms = VT.validMoves(G); if (!ms.length) bad('no move in ' + JSON.stringify(G.pend)); const ai = n > 1200, build = ms.filter(x => x.t === 'build' || x.t === 'buy'), m = !ai && build.length && rnd(4) ? build[rnd(build.length)] : ai ? VAI.choose(G, 'easy') : ms[rnd(ms.length)];
    if (m.t === 'grab' && !has('forum') || m.t === 'tile' && !forum || m.t === 'salt' && !has('salt') || m.t === 'offer' && !has('auction')) bad('move of a box that is off: ' + m.t);
    VT.performMove(G, m); stat.moves++; seen[m.t] = 1; const e = VT.checkInvariants(G); if (e.length) bad(e[0] + ' after ' + JSON.stringify(m));
    if (!has('salt') && (G.salt || G.pl.some(p => p.goods.salt) || Object.values(G.city).some(c => c.g === 'salt'))) bad('salt'); if (!market && (G.mk || G.pl.some(p => p.fish != null))) bad('fish'); if (!forum && (G.forum || G.pl.some(p => p.tiles))) bad('forum');
    if (forum && !has('forum') && G.forum.open.length) bad('an open forum with the small box alone'); if (!has('venus') && way === 'vs' && G.pl.some(p => p.hand.concat(p.disc).some(id => D.CARDS[id].gods || D.CARDS[id].act === 'dual' || id === D.SCHOLAR))) bad('partner card');
    if (!has('early') && G.early || !has('rich') && G.rich) bad('extra rule that is off');
  }
  G.pl.forEach((p, i) => { const sc = VT.score(G, i); if (p.bot) return; const w = again(G, i); if (sc.total !== w) bad('seat ' + i + ' scores ' + sc.total + ', counted again ' + w); if (!forum && (sc.by.triumph || sc.by.bid)) bad('forum points'); if (!has('venus') && !G.team && sc.by.rose && sc.by.rose.pts) bad('rose points'); });
  stat.games++;
}
const legal = l => !(l.includes('fish') && l.includes('hill')) && !(l.includes('auction') && !l.includes('forum') && !l.includes('forum8')), sets = [[], KEYS.filter(k => k !== 'hill'), KEYS.filter(k => k !== 'fish'), ...KEYS.map(k => [k])]; KEYS.forEach((a, i) => KEYS.slice(i + 1).forEach(b => sets.push([a, b])));
const list = sets.filter(legal), fixed = list.length; let r0 = 1; while (list.length < fixed + MIXES) { sd = 991 * r0++; const l = KEYS.filter(() => rnd(2)); if (legal(l)) list.push(l); }
const t0 = Date.now(); let k = 0;
list.forEach((on, i) => { for (let np = 1; np <= 6; np++) { if (k++ % PN !== PT) continue; sd = i * 77 + np * 13 + 1; const ways = np === 1 ? ['solo'] : np === 2 ? ['vs', 'vs', 'coop', 'third'] : np === 4 ? ['vs', 'vs', 'team'] : np === 6 ? ['team', 'vs'] : ['vs'], way = ways[rnd(ways.length)], maps = D.mapsFor(np).filter(m => way === 'vs' || way === 'team' || !D.MAPS[m].SEAS); stat.tables++;
  for (let g = 0; g < 2; g++) try { play(on, np, way, maps[(i + g * 5) % maps.length], 300 + i * 12 + np * 2 + g); } catch (e) { say(e.message.split('\n')[0]); } } });
console.log(`${fail ? 'FAIL' : 'PASS'} extras-check: ${checks} rule checks, ${fixed} fixed mixes and ${MIXES} random ones, ${stat.tables} tables, ${stat.games} games, ${stat.moves} moves, ${fail} wrong, ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(fail ? 1 : 0);
