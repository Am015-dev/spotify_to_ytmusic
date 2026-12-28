// Fireside Rings: the rivals. They see what everybody sees (all discs lie open), think of shots, try them in their head with the same physics, and then a hand that wobbles plays them.
const FE = typeof require !== 'undefined' ? require('./engine.js') : FireEngine;
// aim: wobble of the direction in degrees, force: wobble of the force (0.1 = 10 %), one standard deviation each. places, offs, speeds: how many shots come to mind.
// look: how many of the best are thought through with the own wobble, tries: how often each. guard: how much a disc in the open counts as already lost.
const LEVELS = {
  easy:   { aim: 1.7, force: 0.12, places: 5, offs: [0, -0.4, 0.4], speeds: [1600], look: 3, tries: 3, guard: 0 },
  fair:   { aim: 1.44, force: 0.104, places: 5, offs: [0, -0.35, 0.35], speeds: [1000, 2000], look: 4, tries: 3, guard: 0.1 },
  normal: { aim: 1.2, force: 0.094, places: 7, offs: [0, -0.3, 0.3, -0.65, 0.65], speeds: [900, 2200], look: 8, tries: 6, guard: 0.35 },
  hard:   { aim: 0.6, force: 0.055, places: 11, offs: [0, -0.2, 0.2, -0.45, 0.45, -0.7, 0.7, -0.9, 0.9], speeds: [500, 1200, 2400], look: 12, tries: 10, guard: 0.5 }
};
const AB = FE.B, DEG = 180 / Math.PI, slideV = mm => Math.sqrt(2 * AB.MU * AB.G * mm); // the force that dies after so many mm
const bell = rnd => { let s = -6; for (let i = 0; i < 12; i++) s += rnd(); return s; };
const wobble = (shot, L, rnd) => Object.assign({}, shot, { dir: (shot.dir || 0) + bell(rnd) * L.aim, v: Math.min(AB.VMAX, Math.max(100, shot.v * (1 + bell(rnd) * L.force))) });
const segFar = (ax, ay, bx, by, px, py) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(ax + t * dx - px, ay + t * dy - py); };
// Is the straight way free for a disc? skip: the disc it wants to meet.
const free = (ax, ay, bx, by, discs, skip) => !FE.PEG_XY.some(([x, y]) => segFar(ax, ay, bx, by, x, y) < AB.DISC + AB.PEG) && !discs.some(d => d !== skip && segFar(ax, ay, bx, by, d.x, d.y) < 2 * AB.DISC);

// 0 = hidden from every rival seat, 1 = open to all of the start line
function open(G, d, discs) {
  let n = 0, k = 0;
  for (const s of G.seats) if (s.side !== d.side) for (const a of [-40, -20, 0, 20, 40]) { const [x, y] = FE.turnQ(s.q, AB.START * Math.sin(a / DEG), -AB.START * Math.cos(a / DEG)); n++; if (free(x, y, d.x, d.y, discs, d)) k++; }
  return k / n;
}
function worth(G, r, L, side, last) { // points after the shot from my chair; a disc the rivals can still shoot at is worth less
  let s = 20 * (r.twenties[side] - r.twenties[1 - side]);
  for (const d of r.discs) { const p = FE.ptsAt(d.x, d.y); s += d.side === side ? p * (L.guard && !last ? 1 - L.guard * open(G, d, r.discs) : 1) : -p; }
  return s;
}
function ideas(G, L) {
  const seat = G.turn, me = G.seats[seat].side, q = G.seats[seat].q, out = [], rivals = G.discs.filter(d => d.side !== me);
  const at = i => L.places === 1 ? 0 : -42 + 84 * i / (L.places - 1), add = s => { if (Math.abs(s.dir) < 80 && s.v <= AB.VMAX && !FE.check(G, s)) out.push(s); };
  for (let i = 0; i < L.places; i++) {
    const a = at(i), p = FE.start(G, { a, dir: 0, v: 1 }), toHole = Math.atan2(-p.y, -p.x);
    const aimAt = (x, y) => { let t = (toHole - Math.atan2(y - p.y, x - p.x)) * DEG; while (t > 180) t -= 360; while (t < -180) t += 360; return t; };
    if (!rivals.length) for (const past of [0, 45, 75]) add({ a, dir: 0, v: slideV(AB.START + past), plan: 'hole' });
    if (!rivals.length) for (const d of G.discs) if (free(p.x, p.y, d.x, d.y, G.discs, d)) add({ a, dir: aimAt(d.x, d.y), v: slideV(Math.hypot(d.x - p.x, d.y - p.y) + 90), plan: 'push-on', target: d.id }); // my own disc stands in the way of the hole
    for (const d of rivals) {
      const dx = d.x - p.x, dy = d.y - p.y, far = Math.hypot(dx, dy), nx = -dy / far, ny = dx / far;
      for (const o of L.offs) {
        const x = d.x + nx * o * 2 * AB.DISC, y = d.y + ny * o * 2 * AB.DISC;
        if (!free(p.x, p.y, x - dx / far * 2 * AB.DISC, y - dy / far * 2 * AB.DISC, G.discs, d)) continue;
        const v0 = slideV(far); for (const v of L.speeds) add({ a, dir: aimAt(x, y), v: Math.sqrt(v0 * v0 + v * v), plan: 'take-out', target: d.id });
      }
    }
  }
  if (rivals.length) for (const d of rivals) for (const [x, y] of FE.PEG_XY) { // hidden behind a peg: play off another peg
    for (const a of [-40, -20, 0, 20, 40]) { const p = FE.start(G, { a, dir: 0, v: 1 }); if (free(p.x, p.y, d.x, d.y, G.discs, d)) continue; const t = Math.atan2(-p.y, -p.x), dir = (t - Math.atan2(y - p.y, x - p.x)) * DEG, w = ((dir + 540) % 360) - 180; for (const o of [-2.5, 2.5]) add({ a, dir: w + o, v: 2400, plan: 'off-a-peg', target: d.id }); }
  }
  return out;
}
// { meant, shot }: what it wants (to show the plan) and what its hand does. meant.plan: hole | push-on | take-out | off-a-peg | hide | hope; meant.target: a disc id.
function move(G, level = 'normal', noWobble) {
  const L = typeof level === 'string' ? LEVELS[level] : typeof level === 'number' ? strength(level) : level, rnd = FE.rng((G.seed ^ Math.imul(G.shots + 1, 0x9E3779B1)) >>> 0), side = G.seats[G.turn].side, last = !G.left.some((k, i) => k > 0 && G.seats[i].side !== side);
  let list = ideas(G, L); // easy looks at a third of what it sees
  if (L.look <= 3 && list.length > 12) list = list.filter(() => rnd() < 0.34);
  if (!list.length) list = [Object.assign(FE.randomShot(G, rnd), { plan: 'hope' })];
  const ranked = list.map(s => { const r = FE.resolve(G, s); return { s, r, w: worth(G, r, L, side, last) }; }).sort((x, y) => y.w - x.w);
  const top = []; for (const c of ranked) { if (top.length >= L.look) break; if (top.filter(t => t.s.target === c.s.target && t.s.a === c.s.a).length < 2) top.push(c); }
  for (const c of top) { let sum = c.w; for (let i = 0; i < L.tries; i++) sum += worth(G, FE.resolve(G, wobble(c.s, L, rnd)), L, side, last); c.w = sum / (L.tries + 1); }
  top.sort((x, y) => y.w - x.w);
  const best = top[0], meant = Object.assign({}, best.s), mine = best.r.discs.find(d => d.id === best.r.id);
  if (L.guard && meant.plan === 'take-out' && mine && !last && open(G, mine, best.r.discs) <= 0.2) meant.plan = 'hide'; // hits, and stops where the rivals cannot see it
  return { meant, shot: noWobble ? meant : wobble(meant, L, rnd) };
}
// a strength between the named ones, for the first game and the journey: 0 = below Easy, 1 = Easy, 2 = Fair, 3 = Normal, 4 = Hard. Only the hand and the care change, never a rule.
function strength(s) {
  const P = [Object.assign({}, LEVELS.easy, { aim: 3.6, force: 0.25 }), LEVELS.easy, LEVELS.fair, LEVELS.normal, LEVELS.hard], x = Math.max(0, Math.min(4, s)), i = Math.min(3, Math.floor(x)), k = x - i, o = Object.assign({}, P[k === 1 ? 4 : i]);
  for (const f of ['aim', 'force', 'guard']) o[f] = P[i][f] + (P[i + 1][f] - P[i][f]) * k; return o;
}
const FireAI = { LEVELS, level: strength, move, open, wobble, slideV, ideas };
if (typeof module !== 'undefined') module.exports = FireAI;
