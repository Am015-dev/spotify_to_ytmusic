/* The page: the street at rest, one button for the moment, one for the evening. ?q=0..3 quality  ?fps=1 speed  ?grey=1 movement only  ?weight=0  ?evening=1  ?t=3.2 stand at a second */
var Q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); }, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.get('motion');
var PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 || Q.get('phone') === '1', E, M, SET, REST, live = false, now = +Q.get('t') || 0, run = 0, dirty = true, ROUNDS = +(Q.get('rounds') || (PHONE ? 24 : 64)), stat = { ms: 0 }, last = 0, slow = 0, fine = 0;
function groups(t) { var c = carAt(M, t), P = [], i; P[G.car] = c; c.W.forEach(function (w, j) { P[2 + j] = w; }); FOLK.forEach(function (_, j) { manAt(M, j, t).forEach(function (g, k) { P[G.man + j * 3 + k] = g; }); }); for (i = 0; i < REST.length; i++) { if (t <= M.hit.t) P[G.loose + i] = { p: REST[i].p, q: Q0 }; else { var g = P[G.loose + i] = { p: [0, 0, 0], q: [0, 0, 0, 1] }; fallAt(M, i, t, g.p, g.q); } } return P; }
function stage(t, view) { var P = groups(t), c = P[G.car], a = innerWidth / innerHeight, cam = view || camAt(M, t, a, CALM), f = [cam.at[0] - cam.eye[0], cam.at[2] - cam.eye[2]], l = Math.hypot(f[0], f[1]) || 1; E.pose(P); E.dust(dustAt(M, t)); return { cam: cam, o: { t: t, car: c.p, q: c.q, focus: [c.p[0] + f[0] / l * 6, 0, c.p[2] + f[1] / l * 6] } }; }
function picture(t) { var s = stage(t); E.draw(s.cam, s.o); E.show(Q.get('keep') ? 0 : t * 60 | 0); }
function start() { try { SET = buildSet(); var L = new Pile(); racer(L); REST = kiosk(L); people(L); M = bakeFall(bakeMoment(Q.get('weight') === '0' ? 0 : 1), REST); E = Engine($('#view'), { set: SET, live: L, phone: PHONE, keep: !!Q.get('keep'), grey: +Q.get('grey') || 0, dpr: +Q.get('dpr') || 0 }); } catch (e) { $('#say').textContent = 'This browser cannot draw the street: ' + e.message.slice(0, 160); $('#bar').classList.add('off'); console.error(e); return; }
  if (Q.get('q')) E.level = +Q.get('q'); if (Q.get('evening')) mood(1); if (Q.get('fps')) $('#fps').hidden = false; size(); addEventListener('resize', size); window.READY = true; wake(); }
function size() { E.size(innerWidth, innerHeight, devicePixelRatio || 1); dirty = true; wake(); }
function mood(n) { E.mood(n); $('#eve').textContent = n ? 'Day' : 'Evening'; $('#eve').setAttribute('aria-pressed', !!n); dirty = true; if (window.READY) wake(); }
function wake() { if (!live && !Q.get('keep')) { live = true; last = 0; requestAnimationFrame(tick); } }
$('#go').onclick = function () { if (run) return; if (now > 0) { now = 0; $('#go').textContent = 'Drift'; dirty = true; wake(); return; } if (CALM) { now = M.T; over(); wake(); return; } run = performance.now(); $('#go').disabled = true; wake(); };
$('#eve').onclick = function () { mood(E.night ? 0 : 1); };
function over() { run = 0; $('#go').disabled = false; $('#go').textContent = 'Back to the start'; $('#say').textContent = 'Kiosk in ' + REST.length + ' pieces. Nobody hurt.'; dirty = true; }
/* steps itself down after half a second of slow pictures; never up again during the same drive */
function pace(dt) { slow = dt > (PHONE ? 42 : 24) ? slow + 1 : Math.max(0, slow - .5); if (slow > 10 && E.level < 3 && !Q.get('q')) { E.level++; slow = -8; size(); } }
function tick(ms) { var dt = last ? ms - last : 0, more = true; last = ms;
  if (run) { now = Math.min(M.T, (performance.now() - run) / 1000); picture(now); if (dt) pace(dt); if (now >= M.T) over(); }
  else if (dirty) { E.n = 0; E.kept = null; picture(now); dirty = false; if (now === 0) $('#say').textContent = 'The corner is wet. The kiosk is open.'; }
  else if (E.n < ROUNDS && E.level < 3 && !Q.get('grey')) { var s = E.n ? HOLD : (HOLD = stage(now)); s.cam.lens = .06; E.add(s.cam, s.o); if (E.n > 15 && E.n % 4 === 0 || E.n === ROUNDS) E.showAdded(); } else { more = false; E.kept = null; }
  if (dt) stat.ms = stat.ms ? stat.ms + (dt - stat.ms) * .12 : dt; if (Q.get('fps')) $('#fps').textContent = (more ? stat.ms.toFixed(1) + ' ms = ' + (1000 / Math.max(1, stat.ms)).toFixed(0) + ' pictures/s' : 'at rest, nothing drawn') + ' | quality ' + E.level + ' | ' + $('#view').width + 'x' + $('#view').height + ' | ' + E.calls + ' calls, ' + (E.tris / 1000 | 0) + 'k triangles | rounds ' + E.n;
  if (more) requestAnimationFrame(tick); else live = false; }
var HOLD; start();
