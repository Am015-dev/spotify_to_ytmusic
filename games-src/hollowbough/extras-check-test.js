// Independent check of the extra boxes in every mix: each alone, every pair, all, none and random mixes, rules checked after every move
// against a second count written from the rule pages.   node extras-check-test.js   (MIXES=100 random mixes, PART=0/4 a quarter of the tables)
const { HB, X } = require('./box-tlib.js'), KEYS = HB.EXTRA.map(e => e.box), MIXES = +(process.env.MIXES || 100), [PT, PN] = (process.env.PART || '0/1').split('/').map(Number);
const W = HB.WATER, R = HB.RIDGE, F = HB.FAIR, L = HB.RAILS, Q = HB.FOG, M = HB.PLANS, sum = a => a.reduce((x, y) => x + y, 0);
let seed = 20261223; const rnd = n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
const EXTRA = { water: 14, ridge: 14, fair: 10, rails: 13, fog: 13, lodgers: 3, players: 15, plans: 0, promos: 6, ridgex: 0, waterx: 0 }, NEED = { ridgex: 'ridge', waterx: 'water' }, boxOf = {}; HB.EXTRA.forEach(e => e.cards.forEach(c => { boxOf[c.key] = e.box; }));
const USE = { water: /^water:/, ridge: /^ridge:/, fair: /^fair:/, rails: /^rails:/, fog: /^fog:/, plans: /^plans:/, ridgex: /^ridgex:|^ridge:(ledge:(marten_cache|spring_basin|old_lookout|stone_garden)|song:(kitchen|beams|banner|rings|purse))$/, waterx: /^forest:forest_(otter_slide|wishing_pool|duck_ferry|drying_nets)|^sev:sev_(lantern_parade|regatta_day|fish_supper|heron_post|bridge_of_boats|high_tide)/ };
const def = id => HB.cardOf(id), city = p => p.city.map(e => def(e.id)), col = (p, c) => city(p).filter(x => x.color === c).length, cols = p => new Set(city(p).map(c => c.color)).size, own = (p, k) => city(p).filter(c => c.key === k).length, goods = p => sum(Object.values(p.res)), kinds = (p, k) => city(p).filter(c => c.kind === k).length;
const spaces = p => HB.cityCount({ players: [p] }, 0);
// what the boxes add to a finished score, counted again from the rule pages
function again(G, s) {
  const p = G.players[s], x = G.x || {}; let n = 0;
  if (x.lodgers) n += own(p, 'crooked_house') * Math.min(6, 15 - spaces(p));
  if (x.players) n += own(p, 'grand_finale') * ['green', 'tan', 'red', 'blue', 'purple'].filter(c => col(p, c) >= 2).length;
  if (x.promos) n += own(p, 'moon_garden') * Math.min(4, p.hand.length >> 1);
  if (x.plans) n += sum(x.plans.pl[s].done.map(k => M.plans[k].pts));
  if (x.water) {
    const w = x.water, me = w.pl[s], mine = w.fl.map(f => f.by.map((b, i) => b === s ? [2, 4, 8][i] : 0)), parts = sum(w.fl.map(f => f.by.filter(b => b === s).length));
    n += sum(mine.map(sum)) + Math.floor(me.lan / 2) + own(p, 'regatta_stand') * Math.min(5, parts); const q = W.promises[me.promise], evs = G.bev.concat(G.sev).filter(e => e.o === s).length; if (q.x) { if (!x.waterx) bad(G, null, 'a promise of a box that is off'); n += ({ company: kinds(p, 'critter') >= 7, timber: kinds(p, 'construction') >= 8, banners: evs >= 2, hulls: w.fl.filter(f => f.by[0] === s).length >= 2 })[q.key] ? 4 : 0; } else
    if (q.color ? col(p, q.color) >= q.n : q.floats ? w.fl.filter(f => f.by.includes(s)).length >= 2 : q.lantern ? me.lan >= 3 : spaces(p) >= 15) n += q.pts;
  }
  if (x.ridge) {
    const r = x.ridge, me = r.pl[s], c = sum(r.cairn.map((a, t) => a.filter(b => b === s).length * [1, 1, 2, 2][t])), nc = sum(r.cairn.map(a => a.filter(b => b === s).length)); n += c + own(p, 'bell_foundry') * Math.min(4, 2 * me.rang);
    for (const k of me.songs) n += ({ barn: Math.min(5, col(p, 'green') >> 1), doors: Math.min(6, 2 * col(p, 'red')), council: Math.min(6, 2 * col(p, 'blue')), road: Math.min(6, 2 * col(p, 'tan')), hall: Math.min(6, 2 * col(p, 'purple')), stones: Math.min(6, nc), sack: goods(p) <= 2 ? 5 : 0, thanks: 3, kitchen: Math.min(5, kinds(p, 'critter') >> 1), beams: Math.min(5, kinds(p, 'construction') >> 1), banner: Math.min(6, 2 * G.bev.concat(G.sev).filter(e => e.o === s).length), rings: Math.min(6, 2 * me.rang), purse: Math.min(5, p.pts >> 1) })[R.songs[k].key];
  }
  if (x.fair) {
    const f = x.fair, t = F.talents[f.pl[s].talent].key;
    for (const c of f.con) { const all = c.sum.concat(G.grim ? [c.bear] : []).filter(v => v > 0).sort((a, b) => b - a), v = c.sum[s]; if (v > 0) n += v === all[0] ? 7 : v === all[1] ? 3 : 0; }
    if (t === 'collector') n += cols(p); n += own(p, 'jury_bench') * f.con.filter(c => c.num[s]).length;
  }
  if (x.rails) n += 2 * x.rails.posts.filter(o => o === s).length + own(p, 'platform_stork') * Math.min(5, x.rails.pl[s].done);
  if (x.fog) {
    const me = x.fog.pl[s]; n += (me.wisps >> 1) + own(p, 'mist_tower') * Math.min(6, 2 * me.has.length);
    for (const k of me.has) n += ({ starlit_jar: 3, glass_acorn: 5, silver_thread: 7, moon_pool: 9, whisper_shell: 3, frost_flower: 3, night_map: 1 + cols(p), lost_key: Math.min(7, p.city.length >> 1), owl_feather: 2 + Math.min(6, 2 * (me.has.length - 1)), hush_stone: 3 })[Q.wonders[k].key];
  }
  return n;
}
const LIMIT = { sail: ['skiffwrights_shed', 2], climb: [null, 2], drive: ['signal_box', 2], enter: [null, 2] }, seen = {}, stat = { games: 0, moves: 0, tables: 0 };
function bad(G, t, w) { throw new Error(w + ' | seed ' + G.seed + ', ' + G.np + ' players, boxes ' + Object.keys(G.x || {}).join('+') + (t ? ' | ' + t.label : '')); }
function play(on, np, sd, ai) {
  const asked = on; on = on.filter(b => !NEED[b] || on.includes(NEED[b]));   // a small box without its big one is not in the game
  const G = HB.newGame({ players: Array.from({ length: np }, (_, i) => ({ name: 'S' + i, ai: ai ? 'normal' : null })), solo: np === 1 ? { difficulty: 1 + sd % 3 } : null, seed: sd, boxes: Object.fromEntries(KEYS.map(k => [k, asked.includes(k)])) }); let k = 0;
  if (!on.length && G.x !== undefined) bad(G, null, 'no box, but box state'); if (on.length && Object.keys(G.x).sort().join() !== on.slice().sort().join()) bad(G, null, 'wrong boxes');
  if (HB.cardCount(G) !== 128 + sum(on.map(b => EXTRA[b]))) bad(G, null, 'deck of ' + HB.cardCount(G));
  for (const id of G.deck.concat(G.meadow, ...G.players.map(p => p.hand))) if (boxOf[HB.cardKey(id)] && !on.includes(boxOf[HB.cardKey(id)])) bad(G, null, 'card of a box that is off');
  const did = G.players.map(() => ({})), extra = G.players.map(() => 0);
  while (G.phase !== 'over') {
    if (k++ > 9000) bad(G, null, 'stuck'); const s = HB.actor(G), ms = HB.moves(G, s); if (!ms.length) bad(G, null, 'nothing to do');
    for (const m of ms) if (m.box && !on.includes(m.box)) bad(G, m, 'move of a box that is off');
    let l = ms; if (G.players[s].season < 3 && ms.length > 1) l = ms.filter(m => m.type !== 'pass'); const boxed = l.filter(m => m.box); if (boxed.length && rnd(3) === 0) l = boxed;
    const m = l[rnd(l.length)], p = G.players[s], season = p.season, r0 = goods(p), pos = m.type === 'climb' ? G.x.ridge.pl[s].pos : 0;
    if (LIMIT[m.type]) {
      const key = m.type + season, n = did[s][key] = (did[s][key] || 0) + 1; let max = 2;
      if (m.type === 'sail') { max += own(p, 'skiffwrights_shed') ? 1 : 0; max += extra[s]; if (m.to <= G.x.water.pl[s].pos || m.to > G.x.water.pl[s].pos + 3) bad(G, m, 'sail back or too far'); }
      if (m.type === 'drive') { max += own(p, 'signal_box') ? 1 : 0; const d = (m.i - G.x.rails.at + 6) % 6; if (d < 1 || d > 3 || r0 < d - 1) bad(G, m, 'drive too far or unpaid'); }
      if (m.type === 'climb') { max = ({ long_evening: 3, snow: 1 })[R.skies[G.x.ridge.sky[season]].key] || 2; if (!G.x.ridge.songs.length || pos > 2) bad(G, m, 'climb without a song'); }
      if (m.type === 'enter') { max += F.talents[G.x.fair.pl[s].talent].key === 'show_off' ? 1 : 0; if (G.x.fair.con[m.i].num[s] >= 3) bad(G, m, 'a fourth card'); }
      if (n > max) bad(G, m, n + ' times in a season, ' + max + ' allowed');
    }
    const herons = G.players.map(q => own(q, 'towpath_heron')); if (m.type === 'prepare') extra[s] = 0;
    if (m.type === 'plan') { const q = M.plans[G.x.plans.pl[s].has[m.i]]; if (q.before && season >= 2) bad(G, m, 'plan too late'); if (q.hand && p.hand.length < 7 || q.goods && r0 < 7 || q.city && p.city.length < 6 || q.colours && cols(p) < 5 || q.green && col(p, 'green') < 3) bad(G, m, 'plan not met'); }
    const r = HB.apply(G, m); if (!r.ok) bad(G, m, 'refused: ' + r.error); stat.moves++; G.players.forEach((q, i) => { extra[i] += Math.max(0, own(q, 'towpath_heron') - herons[i]); });
    const e = HB.checkInvariants(G); if (e.length) bad(G, m, e.join('; '));
    if (G.x && G.x.rails && G.x.rails.posts.some((o, i) => o >= 0 && G.x.rails.posts.filter(y => y === o).length > 3)) bad(G, m, 'a fourth lamp post');
    if (G.x && G.x.fog && G.x.fog.on.length > 5) bad(G, m, 'fog on more than 5');
  }
  for (const u in G.used) { seen[u] = 1; for (const b in USE) if (USE[b].test(u) && !on.includes(b)) bad(G, null, 'trace of ' + b); }
  G.players.forEach((p, s) => { const o = HB.score(G, s), det = sum((o.detail || []).filter(d => boxOf[HB.cardKey(d.card)]).map(d => d.bonus)), got = (o.boxes || 0) + det, want = again(G, s); if (got !== want) bad(G, null, 'seat ' + s + ' boxes score ' + got + ', counted again ' + want);
    if (o.total !== o.cards + o.tokens + o.bonus + o.events + o.journey + (o.boxes || 0)) bad(G, null, 'total off'); });
  stat.games++;
}
const sets = [[], KEYS.slice(), ...KEYS.map(k => [k])]; for (let i = 0; i < KEYS.length; i++) for (let j = i + 1; j < KEYS.length; j++) sets.push([KEYS[i], KEYS[j]]);
const fixed = sets.length; while (sets.length < fixed + MIXES) sets.push(KEYS.filter(() => rnd(2)));
let fail = 0; const t0 = Date.now();
sets.forEach((on, i) => { for (let np = 1; np <= 4; np++) { if ((i * 4 + np) % PN !== PT) continue; stat.tables++; for (let g = 0; g < 2; g++) { seed = (i * 1000 + np * 10 + g + 7) * 2654435 >>> 0; try { play(on, np, 5000 + i * 8 + np * 2 + g); } catch (e) { fail++; if (fail < 12) console.log('FAIL', e.message.split('\n')[0]); } } } });
const all = [...W.landings.map(l => 'water:land:' + l.key), ...R.ledges.map(l => 'ridge:ledge:' + l.key), ...R.songs.map(l => 'ridge:song:' + l.key), ...F.contests.map(l => 'fair:contest:' + l.key), ...F.talents.map(l => 'fair:talent:' + l.key), ...L.stations.map(l => 'rails:station:' + l.key), ...L.parcels.map(l => 'rails:parcel:' + l.key), ...Q.wonders.map(l => 'fog:wonder:' + l.key), ...M.plans.map(l => 'plans:' + l.key), ...HB.RIDGEX.beasts.map(l => 'ridgex:beast:' + l.key), ...HB.DATA.forest.filter(l => l.x).map(l => 'forest:' + l.key)], no = all.filter(u => !seen[u]);
if (no.length && MIXES >= 100 && PN === 1) { fail++; console.log('FAIL never seen: ' + no.join(', ')); }
console.log((fail ? 'FAIL ' : 'PASS ') + 'extras-check: ' + fixed + ' fixed mixes and ' + MIXES + ' random ones, ' + stat.tables + ' tables, ' + stat.games + ' games, ' + stat.moves + ' moves, ' + fail + ' wrong, ' + Math.round((Date.now() - t0) / 1000) + ' s'); process.exit(fail ? 1 : 0);
