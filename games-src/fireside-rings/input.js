// Fireside Rings: from a finger to a shot. Pure: points come in as board millimetres (the page turns its picture back into the board first), a shot for engine.js comes out.
const FI = typeof require !== 'undefined' ? require('./engine.js') : FireEngine;
const IN = { PULL: 160, DEAD: 12, VMIN: 300, HOLD: 60, GAIN: 1, SHOW: 90 }; // mm of pull for full force, mm that count as "not yet", slowest shot, ms of a flick that count, finger speed to disc speed, length of the aim line
const D2 = 180 / Math.PI, half = t => ((t + 540) % 360) - 180;
const seatView = (G, p, seat) => { const q = G.seats[seat == null ? G.turn : seat].q; return FI.turnQ((4 - q) % 4, p.x, p.y); };
// The finger slides the disc along my part of the start line.
function place(G, p) { const [x, y] = seatView(G, p); const m = FI.maxA(G); return Math.max(-m, Math.min(m, Math.atan2(x, -y) * D2)); }
function aimed(G, a, ux, uy, v) { // direction of the shot in the seat's own view -> dir
  const s = a / D2, dir = half((Math.atan2(Math.cos(s), -Math.sin(s)) - Math.atan2(uy, ux)) * D2);
  return { a, dir, v: Math.min(FI.B.VMAX, v) };
}
const force = k => IN.VMIN * Math.pow(FI.B.VMAX / IN.VMIN, Math.max(0, Math.min(1, k))); // equal steps of the finger are equal ratios of force: fine control where shots for the hole live
// Drag back like a sling: the disc goes the other way, the length is the force. null = too short, let go = nothing happens.
function dragBack(G, a, from, to) { const [fx, fy] = seatView(G, from), [tx, ty] = seatView(G, to), x = fx - tx, y = fy - ty, len = Math.hypot(x, y); return len < IN.DEAD ? null : aimed(G, a, x / len, y / len, force((len - IN.DEAD) / (IN.PULL - IN.DEAD))); }
// Flick: points = [{x, y, t in ms}], the last 60 ms before the finger leaves decide direction and force. null = the finger stood still or pulled backwards.
function flick(G, a, points) {
  const end = points[points.length - 1], pts = points.filter(p => end.t - p.t <= IN.HOLD), p0 = pts[0], ms = end.t - p0.t; if (!(ms > 0)) return null;
  const [ax, ay] = seatView(G, p0), [bx, by] = seatView(G, end), x = bx - ax, y = by - ay, len = Math.hypot(x, y), v = len / ms * 1000 * IN.GAIN;
  if (len < 2 || v < IN.VMIN) return null; const s = aimed(G, a, x / len, y / len, v); return Math.abs(s.dir) > 90 ? null : s;
}
// The aim line: direction only. Always the same short length, so it tells neither the force nor where the shot ends.
function preview(G, shot) { const s = FI.start(G, Object.assign({}, shot, { v: 1000 })); return { x1: s.x, y1: s.y, x2: s.x + s.vx / 1000 * IN.SHOW, y2: s.y + s.vy / 1000 * IN.SHOW }; }
const FireInput = { IN, place, dragBack, flick, preview, force };
if (typeof module !== 'undefined') module.exports = FireInput;
