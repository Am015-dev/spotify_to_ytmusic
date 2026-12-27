// Fireside Rings: the rules and the disc physics. No page, no clock, no Math.random. Units: millimetres, seconds. Board seen from above, x right, y up, hole at 0,0.
// Same G + same shot = same result. A shot steps in fixed 1 ms steps; the page may step createSim() itself and sees exactly what the rules saw.
// Every number of B is explained, with its source, in rules-notes.md ("The board and the discs").
const B = {
  R: 330.2, RING15: 101.6, RING10: 203.2, START: 304.8, LINE: 1.6,   // edge of the board, the three circles, line width
  HOLE: 17.4625, DEPTH: 6, DISC: 16, THICK: 10, PEG: 4.7625, PEGS: 8, DITCH: 50.8, DROP: 12.7,
  G: 9810, MU: 0.12, E_DISC: 0.85, E_PEG: 0.7, E_RAIL: 0.5,          // gravity, sliding friction, how much of the speed a knock gives back
  LIP: 1.5, BEVEL: 3, VMAX: 5000, DT: 0.001
};
B.TIP = Math.sqrt(B.HOLE * B.HOLE - B.DISC * B.DISC);  // middle of the disc nearer than this to the middle of the hole: nothing carries it any more, it tips
B.PLAY = B.HOLE - B.DISC;                              // room the disc has once it lies in the hole
B.HANG = 5.8;                                          // a disc that stops between HANG and TIP leans on the rim and stays
const PEG_XY = [1, 3, 5, 7, 9, 11, 13, 15].map(k => [B.RING15 * Math.cos(k * Math.PI / 8), B.RING15 * Math.sin(k * Math.PI / 8)]); // 22.5 degrees off the quadrant lines
const RAD = Math.PI / 180, r4 = x => Math.round(x * 1e4) / 1e4;

// discs = [singles, each player in pairs]; score 'diff': the better side gets the difference, 'two': 2 points for the round, 1 each when level.
// hide, only when no rival disc lies on the board. 'mine': the shot disc must end in or on the 15 ring; 'any': it or an own disc it moved; 'inside': all of it inside; 'off': no such rule.
// wide: the disc may stick out over my quadrant line as long as it touches it; else half of it must be in my quadrant.
const RULES = {
  home:   { discs: [12, 6], score: 'diff', target: 100, rounds: 0, hide: 'mine', must: true },
  tour:   { discs: [8, 6],  score: 'two',  target: 0,   rounds: 4, hide: 'any',  must: true, wide: true },
  youth:  { discs: [6, 6],  score: 'two',  target: 0,   rounds: 4, hide: 'any',  must: true, wide: true },
  race:   { discs: [8, 6],  score: 'two',  target: 9,   rounds: 0, hide: 'any',  must: true, wide: true }
};

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function newGame(o = {}) {
  const n = o.players === 4 ? 4 : 2, rules = Object.assign({}, RULES[o.rules || 'home'], o.change || {}), seed = (o.seed == null ? 1 : o.seed) >>> 0;
  const G = { v: 1, seed, rules, n, seats: [], score: [0, 0], round: 1, lead: o.lead != null ? o.lead : Math.floor(rng(seed)() * n), shots: 0, over: false, winner: null, history: [] };
  for (let i = 0; i < n; i++) G.seats.push({ side: i % 2, q: n === 2 ? i * 2 : i }); // q: quadrant, clockwise from the bottom; partners and single rivals sit opposite
  deal(G); return G;
}
function deal(G) { const k = G.rules.discs[G.n === 4 ? 1 : 0]; G.left = G.seats.map(() => k); G.twenties = [0, 0]; G.ditch = [0, 0]; G.discs = []; G.nextId = 1; G.turn = G.lead; }

// The shooter's own view: straight ahead is the hole. a: degrees along the start line, right is plus. dir: degrees off the line from the disc to the hole, right is plus. v: mm/s.
const turnQ = (q, x, y) => { for (; q > 0; q--) [x, y] = [y, -x]; return [x, y]; };
const placeR = shot => shot.r == null ? B.START : shot.r;
function start(G, shot, seat = G.turn) {
  const q = G.seats[seat].q, a = shot.a * RAD, d = (shot.dir || 0) * RAD, sa = Math.sin(a), ca = Math.cos(a), sd = Math.sin(d), cd = Math.cos(d), r = placeR(shot);
  const [x, y] = turnQ(q, r * sa, -r * ca), [ux, uy] = turnQ(q, -sa * cd + ca * sd, sa * sd + ca * cd);
  return { x: r4(x), y: r4(y), vx: r4(ux * shot.v), vy: r4(uy * shot.v) };
}
const maxA = (G, r = B.START) => 45 + (G.rules.wide ? Math.asin(B.DISC / r) / RAD : 0);
// Why a shot may not be played, or null. Which kind of "no" is a code; the page has the sentence.
function check(G, shot) {
  if (G.over) return 'game-over';
  if (![shot.a, shot.v, shot.dir || 0, placeR(shot)].every(Number.isFinite)) return 'not-a-shot';
  if (Math.abs(shot.a) > maxA(G, placeR(shot))) return 'not-my-quadrant';
  if (Math.abs(placeR(shot) - B.START) > B.DISC + B.LINE / 2) return 'not-on-the-line';
  if (!(shot.v > 0) || shot.v > B.VMAX) return 'no-such-force';
  const s = start(G, shot);
  if (G.discs.some(d => (d.x - s.x) ** 2 + (d.y - s.y) ** 2 < 4 * B.DISC * B.DISC)) return 'a-disc-is-in-the-way';
  return null;
}

// ---- physics ----
// Every disc slides (it cannot roll), so friction takes the same speed off every millisecond.
// shortcut: discs do not spin, so the small sideways throw of a spinning disc is missing; add it if a player of the real board misses it.
function createSim(discs, shotDisc) {
  const S = { t: 0, n: 0, moving: true, events: [], touch: [], b: discs.concat(shotDisc ? [shotDisc] : []).map(d => ({ id: d.id, side: d.side, x: d.x, y: d.y, vx: d.vx || 0, vy: d.vy || 0, st: 'on', z: 0, vz: 0, clear: false, dead: false })) };
  S.step = () => step(S); return S;
}
function knock(S, a, b) { // b may be a disc in the hole: it does not move
  const dx = b.x - a.x, dy = b.y - a.y, dd = dx * dx + dy * dy, D = 2 * B.DISC;
  if (dd >= D * D - 1e-9) return;
  const fix = b.st === 'sunk', rvx = b.vx - a.vx, rvy = b.vy - a.vy, vv = rvx * rvx + rvy * rvy, rv = dx * rvx + dy * rvy;
  let back = 0; // go back to the moment they met, so that the angle of the knock is right
  if (rv < 0 && vv > 1e-6) { back = (rv + Math.sqrt(Math.max(0, rv * rv - vv * (dd - D * D)))) / vv; if (!(back >= 0 && back <= 2 * B.DT)) back = 0; }
  const ax = a.x - a.vx * back, ay = a.y - a.vy * back, bx = b.x - b.vx * back, by = b.y - b.vy * back;
  let nx = bx - ax, ny = by - ay, d = Math.sqrt(nx * nx + ny * ny) || 1; nx /= d; ny /= d;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    const j = -(1 + B.E_DISC) * vn * (fix ? 1 : 0.5);
    a.vx -= j * nx; a.vy -= j * ny; if (!fix) { b.vx += j * nx; b.vy += j * ny; }
    if (!S.touch.some(t => (t[0] === a.id && t[1] === b.id) || (t[0] === b.id && t[1] === a.id))) S.touch.push([a.id, b.id, a.dead || b.dead]);
    if (vn < -10) S.events.push({ t: S.t, type: 'knock', a: a.id, b: b.id, v: Math.round(-vn) });
  }
  a.x = ax + a.vx * back; a.y = ay + a.vy * back; if (!fix) { b.x = bx + b.vx * back; b.y = by + b.vy * back; }
  const ex = b.x - a.x, ey = b.y - a.y, e = Math.sqrt(ex * ex + ey * ey) || 1, gap = D - e;
  if (gap > 0) { const m = fix ? gap : gap / 2; a.x -= ex / e * m; a.y -= ey / e * m; if (!fix) { b.x += ex / e * m; b.y += ey / e * m; } }
}
function step(S) {
  const dt = B.DT, slow = B.MU * B.G * dt, bs = S.b; S.t = ++S.n * dt; let any = false;
  for (const p of bs) {
    if (p.st === 'air') { // over the edge: it falls into the ditch, or springs back off the wall before it has fallen
      p.vz += B.G * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const r = Math.sqrt(p.x * p.x + p.y * p.y), wall = B.R + B.DITCH - B.DISC;
      if (r > wall) { const nx = p.x / r, ny = p.y / r, vn = p.vx * nx + p.vy * ny; if (vn > 0) { p.vx -= (1 + B.E_RAIL) * vn * nx; p.vy -= (1 + B.E_RAIL) * vn * ny; S.events.push({ t: S.t, type: 'wall', a: p.id, v: Math.round(vn) }); } p.x = nx * wall; p.y = ny * wall; }
      else if (r < B.R && p.z <= B.BEVEL) { p.st = 'on'; p.z = p.vz = 0; p.dead = true; S.events.push({ t: S.t, type: 'back', a: p.id }); }
      else if (r < B.R || p.z >= B.DROP) { p.st = 'out'; p.vx = p.vy = 0; }
      any = true; continue;
    }
    if (p.st !== 'on') continue;
    let d2 = p.x * p.x + p.y * p.y, s = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    if (d2 < B.TIP * B.TIP && !bs.some(o => o.st === 'sunk')) {
      const d = Math.sqrt(d2) || 1e-9, out = (p.x * p.vx + p.y * p.vy) / d;
      if (p.clear && s < 100) p.clear = false;
      if (!p.clear) {
        p.vz += B.G * dt; p.z = Math.min(B.DEPTH, p.z + p.vz * dt);
        if (d > B.PLAY && out > 0) { // its front edge meets the far rim: caught if it has dropped below the rim, over it if not
          if (d >= B.HANG || p.z <= B.LIP) { p.clear = true; p.z = p.vz = 0; }
          else { p.vx -= 1.2 * out * p.x / d; p.vy -= 1.2 * out * p.y / d; }
        }
        if (!p.clear) {
          if (d <= B.PLAY + 0.05 && p.z >= B.DEPTH) { p.st = 'sunk'; p.x = p.y = p.vx = p.vy = 0; S.events.push({ t: S.t, type: 'sunk', a: p.id }); any = true; continue; }
          const pull = B.G * B.DEPTH / (2 * B.DISC) * Math.min(1, (B.TIP - d) / (B.TIP - 5.05)); // it slides down its own slope
          if (d > B.PLAY && (s > 0 || pull > B.MU * B.G)) { p.vx -= p.x / d * pull * dt; p.vy -= p.y / d * pull * dt; s = Math.sqrt(p.vx * p.vx + p.vy * p.vy); }
          if (d <= B.PLAY) any = true;
        }
      }
    } else { p.z = p.vz = 0; p.clear = false; }
    if (s === 0) continue;
    any = true;
    const ns = s > slow ? s - slow : 0, m = (s + ns) / 2 * dt / s;
    p.x += p.vx * m; p.y += p.vy * m; p.vx *= ns / s; p.vy *= ns / s;
    d2 = p.x * p.x + p.y * p.y;
    if (d2 > B.R * B.R) { p.st = 'air'; p.z = p.vz = 0; S.events.push({ t: S.t, type: 'edge', a: p.id }); continue; }
    const near = B.DISC + B.PEG;
    if (d2 < (B.RING15 + near) ** 2 && d2 > (B.RING15 - near) ** 2) for (let k = 0; k < 8; k++) {
      const ex = p.x - PEG_XY[k][0], ey = p.y - PEG_XY[k][1], e2 = ex * ex + ey * ey; if (e2 >= near * near) continue;
      const vv = p.vx * p.vx + p.vy * p.vy, rv = ex * p.vx + ey * p.vy; let back = 0; // back to the moment it met the peg
      if (rv < 0 && vv > 1e-6) { back = (rv + Math.sqrt(Math.max(0, rv * rv - vv * (e2 - near * near)))) / vv; if (!(back >= 0 && back <= 2 * dt)) back = 0; }
      const cx = ex - p.vx * back, cy = ey - p.vy * back, e = Math.sqrt(cx * cx + cy * cy) || 1, nx = cx / e, ny = cy / e, vn = p.vx * nx + p.vy * ny;
      if (vn < 0) { p.vx -= (1 + B.E_PEG) * vn * nx; p.vy -= (1 + B.E_PEG) * vn * ny; if (vn < -10) S.events.push({ t: S.t, type: 'peg', a: p.id, peg: k, v: Math.round(-vn) }); }
      p.x = PEG_XY[k][0] + nx * near + p.vx * back; p.y = PEG_XY[k][1] + ny * near + p.vy * back;
    }
  }
  if (any) for (let pass = 0, again = true; pass < 2 && again; pass++) { again = false; // only pairs with a moving disc; a second look only after a knock
    for (let i = 0; i < bs.length; i++) { const a = bs[i]; if (a.st !== 'on' || (a.vx === 0 && a.vy === 0)) continue;
      for (let j = 0; j < bs.length; j++) { const b = bs[j]; if (j === i || (b.st !== 'on' && b.st !== 'sunk')) continue; const dx = b.x - a.x; if (dx >= 32 || dx <= -32) continue; const dy = b.y - a.y; if (dx * dx + dy * dy < 1024) { knock(S, a, b); again = true; } } } }
  S.moving = any; return any;
}
function run(S, frame) { let g = 0; while (S.moving && g++ < 20000) { step(S); if (frame) frame(S); } if (S.moving) throw new Error('a shot that never ends'); return S; }

// ---- rules ----
const ptsAt = (x, y) => { const e = Math.sqrt(x * x + y * y) + B.DISC, w = B.LINE / 2; return e < B.RING15 - w ? 15 : e < B.RING10 - w ? 10 : e < B.START - w ? 5 : 0; }; // on a line = the lower number; 0 = on the start line = out
const touches15 = p => Math.sqrt(p.x * p.x + p.y * p.y) - B.DISC <= B.RING15 + B.LINE / 2;
// What one shot does, G untouched: { discs, twenties, gone, foul, valid, events }. The computer rival looks ahead with it, play() makes it real.
function resolve(G, shot, frame) {
  const seat = G.turn, me = G.seats[seat].side, id = G.nextId, S = run(createSim(G.discs, Object.assign({ id, side: me }, start(G, shot))), frame);
  const by = {}; for (const p of S.b) by[p.id] = p;
  const rivals = G.discs.some(d => d.side !== me), gone = [], ev = [], struck = new Set([id]);
  for (const [a, b] of S.touch) { struck.add(a); struck.add(b); }
  const mine = S.b.filter(p => p.side === me && struck.has(p.id)); let foul = null, off = [];
  if (rivals && G.rules.must) {
    const hit = S.touch.some(([a, b, dead]) => !dead && by[a].side !== by[b].side); // directly, off a peg, or with another disc of mine
    if (!hit) { foul = 'no-rival-hit'; off = mine; }
  } else if (!rivals && G.rules.hide !== 'off') {
    const p = by[id], live = q => q.st === 'sunk' || (q.st === 'on' && !q.dead && ptsAt(q.x, q.y) > 0 && touches15(q));
    if (G.rules.hide === 'any') { if (!mine.some(live)) { foul = 'not-in-the-middle'; off = mine; } }
    else if (!(G.rules.hide === 'inside' ? p.st === 'sunk' || (p.st === 'on' && !p.dead && ptsAt(p.x, p.y) === 15) : live(p))) { foul = 'not-in-the-middle'; off = [p]; }
  }
  const offSet = new Set(off.map(p => p.id)), discs = [], twenties = [0, 0];
  for (const p of S.b) {
    const why = p.st === 'out' ? 'over-the-edge' : p.dead ? 'came-back-from-the-ditch' : offSet.has(p.id) ? foul : p.st === 'on' && ptsAt(p.x, p.y) === 0 ? 'on-the-start-line' : null;
    if (why) { gone.push({ id: p.id, side: p.side, why }); ev.push({ type: 'gone', seat, disc: p.id, side: p.side, why }); }
    else if (p.st === 'sunk') { twenties[p.side]++; ev.push({ type: 'twenty', seat, disc: p.id, side: p.side, why: p.id === id ? 'shot-in' : 'knocked-in' }); }
    else discs.push({ id: p.id, side: p.side, x: r4(p.x), y: r4(p.y) });
  }
  return { seat, side: me, id, rivals, discs, twenties, gone, foul, time: S.t, events: S.events, facts: ev };
}
const count = (discs, twenties) => { const s = [20 * twenties[0], 20 * twenties[1]]; for (const d of discs) s[d.side] += ptsAt(d.x, d.y); return s; };

// Plays a shot. Returns { G, events, time }: a new G (the old one stays as it was, so undo = keep it) and everything that happened, in order, with who and why.
function play(G0, shot, frame) {
  const no = check(G0, shot); if (no) throw new Error('not allowed: ' + no);
  const G = JSON.parse(JSON.stringify(G0)), seat = G.turn, side = G.seats[seat].side, r = resolve(G, shot, frame);
  const ev = [{ type: 'shot', t: 0, seat, side, disc: r.id, a: shot.a, dir: shot.dir || 0, v: shot.v, plan: shot.plan || null, target: shot.target || null, must: r.rivals && G.rules.must ? 'hit-a-rival' : !r.rivals && G.rules.hide !== 'off' ? 'reach-the-middle' : null }, ...r.events];
  if (r.foul) ev.push({ type: 'foul', seat, side, why: r.foul });
  ev.push(...r.facts);
  G.discs = r.discs; G.nextId++; G.shots++; G.left[seat]--; for (const i of [0, 1]) G.twenties[i] += r.twenties[i]; for (const g of r.gone) G.ditch[g.side]++;
  if (G.left.some(k => k > 0)) { G.turn = (seat + 1) % G.n; ev.push({ type: 'turn', seat: G.turn, side: G.seats[G.turn].side }); return { G, events: ev, time: r.time }; }
  const c = count(G.discs, G.twenties), up = c[0] === c[1] ? null : c[0] > c[1] ? 0 : 1, won = [0, 0];
  if (G.rules.score === 'diff') { if (up != null) won[up] = Math.abs(c[0] - c[1]); } else if (up == null) won[0] = won[1] = 1; else won[up] = 2;
  G.score = [G.score[0] + won[0], G.score[1] + won[1]]; G.history.push({ round: G.round, lead: G.lead, count: c, twenties: G.twenties.slice(), won });
  ev.push({ type: 'round', round: G.round, count: c, twenties: G.twenties.slice(), won, side: up, score: G.score.slice() });
  const [x, y] = G.score, done = x !== y && (G.rules.target ? Math.max(x, y) >= G.rules.target : G.round >= G.rules.rounds); // level after the last round: one more round
  if (done) { G.over = true; G.winner = x > y ? 0 : 1; ev.push({ type: 'end', side: G.winner, score: G.score.slice(), why: G.rules.target ? 'target-reached' : 'rounds-played' }); }
  else { G.round++; G.lead = (G.lead + 1) % G.n; deal(G); ev.push({ type: 'turn', seat: G.turn, side: G.seats[G.turn].side }); } // the next to the left of the last leader begins
  return { G, events: ev, time: r.time };
}
// A flick without a thought, for the tests of law 3: any place, any direction over the board, any force.
function randomShot(G, rnd) { for (let i = 0; i < 200; i++) { const s = { a: rnd() * 90 - 45, dir: rnd() * 90 - 45, v: 300 + rnd() * (B.VMAX - 300) }; if (!check(G, s)) return s; } return { a: 0, dir: 0, v: 900, r: B.START + B.DISC }; } // this far back no disc can be in the way
function invariants(G) { // [] = sound
  const bad = [], per = G.rules.discs[G.n === 4 ? 1 : 0] * G.n / 2;
  for (const s of [0, 1]) { const left = G.left.reduce((n, k, i) => n + (G.seats[i].side === s ? k : 0), 0), on = G.discs.filter(d => d.side === s).length; if (left + on + G.twenties[s] + G.ditch[s] !== per) bad.push('side ' + s + ' lost or found a disc'); }
  G.discs.forEach((d, i) => { if (!ptsAt(d.x, d.y)) bad.push('disc ' + d.id + ' lies on or over the start line'); for (const e of G.discs.slice(i + 1)) if (Math.hypot(d.x - e.x, d.y - e.y) < 2 * B.DISC - 0.05) bad.push('discs ' + d.id + ' and ' + e.id + ' overlap'); });
  return bad;
}
const FireEngine = { B, PEG_XY, RULES, rng, newGame, maxA, start, check, createSim, run, resolve, play, ptsAt, touches15, count, randomShot, invariants, turnQ };
if (typeof module !== 'undefined') module.exports = FireEngine;
