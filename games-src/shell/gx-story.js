// ===== GX story: a small stage on which figures act out the story of a journey (opt-in; see CAMPAIGN.md 6) =====
//   GXStory.init({story, figures, things, backdrops, colours, frame})   GXStory.play(stopId | sceneId, 'before' | 'won' | 'lost', done, how)   how, only for 'won': 'close' | 'big'
//   GXStory.hooks({how}) -> {beforeStop, afterStop} for GXC.init({journey})   ?story=all reads everything, ?story=c4:won:big,r2 opens scenes
// The kit has the stage, the moves and the words' label. Every picture comes from the game.
(function (root) {
  'use strict';
  var doc = root.document, O = null, D = null, cur = null, U = 0, W = 0, H = 0, READ = false, NS = 'http://www.w3.org/2000/svg';
  function el(c, p, t) { var e = doc.createElement(t || 'div'); e.className = c; if (p) p.appendChild(e); return e; }
  function still() { var c = doc.documentElement.classList; return c.contains('gx-reduce') || c.contains('gx-noanim') || root.matchMedia('(prefers-reduced-motion:reduce)').matches; }
  function pick(set, name) { return typeof set === 'function' ? set(name) : set && set[name]; }

  // ---------- art: {box: [w, h], canvas: f(g, w, h, mood) | svg: 'markup' or f(mood) | src: 'url' or {'': url, sad: url}}
  function art(a, w, h, mood, fit) {
    var b = a.box || [100, 100], e;
    if (a.canvas) {
      var z = Math.min(2, root.devicePixelRatio || 1); e = doc.createElement('canvas'); e.width = Math.max(1, Math.round(w * z)); e.height = Math.max(1, Math.round(h * z));
      var g = e.getContext('2d'), s = e.height / b[1]; g.scale(s, s); a.canvas(g, e.width / s, b[1], mood || '');
    } else if (a.svg) {
      e = doc.createElementNS(NS, 'svg'); e.setAttribute('viewBox', '0 0 ' + b[0] + ' ' + b[1]); e.setAttribute('preserveAspectRatio', fit || 'xMidYMax meet');
      e.innerHTML = typeof a.svg === 'function' ? a.svg(mood || '') : a.svg;
    } else {
      e = doc.createElement('img'); e.alt = ''; e.draggable = false; e.src = typeof a.src === 'string' ? a.src : a.src[mood] || a.src['']; e.style.objectFit = fit ? 'cover' : 'contain';
    }
    e.setAttribute('aria-hidden', 'true'); return e;
  }
  function safe(f, what) { try { return f(); } catch (e) { root.console.error('story: ' + what, e); return null; } }   // a broken picture never stops the story
  var SHADE = { box: [100, 184], hand: [78, 112], svg: '<path d="M50 14a22 22 0 1 1 0 44a22 22 0 1 1 0-44M18 184q-4-112 32-112t32 112z" fill="#6b7280"/>' };   // stands in for a figure nobody registered
  var MARK = {   // for a figure that has no picture of its own for this mood
    oh: '<path d="M20 5v17M20 31v3"/>', sad: '<path d="M20 5q-11 15-11 20a11 11 0 0 0 22 0q0-5-11-20z"/>', cross: '<path d="M8 10l10 7M8 30l10-7M32 10l-10 7M32 30l-10-7"/>',
    sly: '<path d="M20 4l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/>', flat: '<path d="M7 20h2M19 20h2M31 20h2"/>'
  };

  // ---------- the figures
  function actor(who) {
    if (cur.on[who]) return cur.on[who];
    var f = pick(O.figures, who) || SHADE, b = f.box || [100, 100], a = cur.on[who] = { who: who, f: f, b: b, x: 50, at: 50, face: 1, mood: null };
    a.h = U * 1.84 * (f.size || 1); a.w = a.h * b[0] / b[1]; if (a.w > W * .46) { a.w = W * .46; a.h = a.w * b[1] / b[0]; } a.k = a.h / b[1];
    var e = a.e = el('gxs-actor', cur.act); e.dataset.who = who; e.style.cssText = 'left:50%;width:' + a.w + 'px;height:' + a.h + 'px;margin-left:' + -a.w / 2 + 'px';
    a.turn = el('gxs-turn', e); a.in = el('gxs-in', a.turn); a.pic = el('gxs-pic', a.in); if (f.faces === -1) a.pic.style.transform = 'scaleX(-1)';
    dress(a, '');
    if (f.arms) a.arm = [0, 1].map(function (i) {
      var A = f.arms, m = el('gxs-arm', a.in), p = A.pivot, k = a.k;
      m.style.cssText = 'width:' + A.box[0] * k + 'px;height:' + A.box[1] * k + 'px;left:' + (A.at[i][0] - p[0]) * k + 'px;top:' + (A.at[i][1] - p[1]) * k + 'px;transform-origin:' + p[0] * k + 'px ' + p[1] * k + 'px';
      var c = safe(function () { return art(A, A.box[0] * k, A.box[1] * k); }, 'arm of ' + who); if (c) m.appendChild(c); return m;
    });
    return a;
  }
  function dress(a, mood) {
    if (a.mood === mood) return; a.mood = mood; var own = !mood || (a.f.moods || []).indexOf(mood) >= 0;
    var c = safe(function () { return art(a.f, a.w, a.h, own ? mood : ''); }, 'figure ' + a.who) || art(SHADE, a.w, a.h);
    c.onerror = function () { if (c.parentNode) a.pic.replaceChild(art(SHADE, a.w, a.h), c); };
    a.pic.innerHTML = ''; a.pic.appendChild(c); if (a.sign) a.sign.remove(); a.sign = null;
    if (!own && MARK[mood]) { a.sign = el('gxs-mood', a.e); a.sign.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + MARK[mood] + '</svg>'; }
  }
  function arms(a, l, r) { if (!a.arm) return; a.arm[0].style.transform = 'rotate(' + l + 'deg)'; a.arm[1].style.transform = 'rotate(' + r + 'deg)'; if (a.prop) a.prop.style.transform = 'rotate(' + -r + 'deg)'; }
  function face(a, f) { a.face = f; a.turn.style.transform = 'scaleX(' + f + ')'; if (a.prop) a.prop.firstChild.style.transform = 'scaleX(' + f + ')'; }   // a held thing is never mirrored
  function fitX(x, a) { var m = (a.w * .47) / W * 100 + cur.edge; return x < 0 || x > 100 ? x : Math.max(m, Math.min(100 - m, x)); }   // nobody stands behind the curtain
  function T(s) { return { transform: s }; }
  function act(a, k, ms, n) { if (!still() && a.in.animate) a.in.animate(('none;' + (/!$/.test(k) ? k.slice(0, -1) : k + ';none')).split(';').map(T), { duration: ms, iterations: n || 1, easing: 'ease-in-out' }); }
  function swing(a, k, ms, n) { if (!still() && a.arm && a.arm[1].animate) a.arm[1].animate(k.map(function (d) { return T('rotate(' + d + 'deg)'); }), { duration: ms, iterations: n, easing: 'ease-in-out' }); }
  function move(a, x, now) {
    x = fitX(x, a); var far = Math.abs(x - a.x), t = now || still() ? 0 : Math.min(1100, 260 + far * 16); if (far > 1 && !now) face(a, x > a.x ? 1 : -1);
    a.x = a.at = x; a.e.style.transition = t ? 'left ' + t + 'ms cubic-bezier(.3,.1,.4,1)' : 'none'; if (!t) a.e.offsetWidth; a.e.style.left = x + '%';
    if (t) { var n = Math.max(1, Math.round(t / 380)); act(a, a.f.glides ? 'rotate(' + a.face * 3 + 'deg)' : 'translateY(-3.5%) rotate(-3deg);none;translateY(-3.5%) rotate(3deg)', a.f.glides ? t : t / n, a.f.glides ? 1 : n); } return t;
  }
  var DO = {
    wave: function (a) { arms(a, 12, -140); swing(a, [-140, -165, -125, -140], 480, 3); if (!a.arm) act(a, 'rotate(-6deg);rotate(6deg)', 420, 2); },
    point: function (a) { arms(a, 12, -88); act(a, 'translateX(' + (a.arm ? 4 : 9) + '%) rotate(' + (a.arm ? 3 : 7) + 'deg)', 420); },
    cheer: function (a) { arms(a, 150, -150); act(a, 'scaleY(.94);translateY(-14%);scaleY(.96)', 520, 2); }, shrug: function (a) { arms(a, 72, -72); act(a, 'translateY(-3%)', 600); },
    jump: function (a) { act(a, 'scaleY(.9);translateY(-16%);scaleY(.93)', 560); }, nod: function (a) { act(a, 'rotate(5deg) scaleY(.97)', 340, 2); }, shake: function (a) { act(a, 'rotate(-4deg);rotate(4deg)', 300, 3); },
    laugh: function (a) { act(a, 'translateY(-3%) rotate(-2deg);none;translateY(-3%) rotate(2deg)', 360, 4); }, bow: function (a) { arms(a, 12, -50); act(a, 'rotate(20deg);rotate(20deg)', 1000); },
    stitch: function (a) { arms(a, 34, -62); swing(a, [-62, -100, -62], 620, 4); }, sulk: function (a) { arms(a, -26, 26); a.in.style.transform = 'scaleY(.95) rotate(-3deg)'; }, hips: function (a) { arms(a, 46, -46); },
    hide: function (a) { arms(a, -30, 30); act(a, 'translateX(-3%)', 300, 2); }, fall: function (a) { arms(a, 130, -130); a.in.style.transform = 'rotate(84deg) translate(-14%,18%)'; act(a, 'rotate(-12deg);rotate(84deg) translate(-14%,18%)!', 620); },
    hug: function (a) { arms(a, -50, -78); act(a, 'rotate(6deg)', 900); }, flap: function (a) { act(a, 'translateY(-9%) rotate(-7deg);none;translateY(-6%) rotate(6deg)', 340, 3); }
  };

  // ---------- things to hold and drop. 'name:rest' asks for the thing 'name'; a thing may be a function (rest, stopId) -> art
  function thing(name, px) {
    var p = name.split(':'), t = pick(O.things, name) || pick(O.things, p[0]); if (typeof t === 'function') t = safe(function () { return t(p.slice(1).join(':'), cur.id); }, 'thing ' + name);
    if (!t) return null; var s = px * (t.size || 1), b = t.box || [100, 100], h = s * b[1] / b[0], c = safe(function () { return art(t, s, h); }, 'thing ' + name); return c && { c: c, w: s, h: h };
  }
  function hold(a, name) {
    if (a.prop) a.prop.remove(); a.prop = null; a.e.classList.toggle('holds', !!name); if (!name) return; var t = thing(name, U * .5); if (!t) return;
    var A = a.arm && a.f.arms, q = A ? A.hand || [A.box[0] / 2, A.box[1]] : a.f.hand || [a.b[0] * .8, a.b[1] * .6], e = a.prop = el('gxs-prop', A ? a.arm[1] : a.in);
    e.style.cssText = 'width:' + t.w + 'px;height:' + t.h + 'px;left:' + (q[0] * a.k - t.w / 2) + 'px;top:' + (q[1] * a.k - t.h / 2) + 'px'; e.appendChild(t.c); t.c.style.transform = 'scaleX(' + a.face + ')'; arms(a, 12, -66);
  }
  function drop(a) {
    if (!a.prop) return; var p = a.prop, w = p.offsetWidth, h = p.offsetHeight, x = W * a.at / 100 + a.face * a.w * .46; a.prop = null; a.e.classList.remove('holds');
    x = Math.max(w / 2, Math.min(W - w / 2, x)); p.className = 'gxs-lie'; p.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + (x - w / 2) + 'px'; cur.act.appendChild(p); arms(a, 12, -12);
    if (!still() && p.animate) p.animate([T('translateY(-' + U * .7 + 'px)'), T('translateY(0) rotate(14deg)'), T('translateY(-' + U * .1 + 'px)'), T('none')], { duration: 620, easing: 'ease-in' });
  }
  function swarm(name, n) { for (var i = 0; i < n; i++) { var t = thing(name, U * .26), m; if (!t) return; m = el('gxs-fly', cur.act); m.style.cssText = 'width:' + t.w + 'px;height:' + t.h + 'px;left:' + (12 + i * 76 / n) + '%;top:' + (16 + i * 37 % 34) + '%;--d:' + (3 + i % 3) + 's;animation-delay:-' + i * .7 + 's'; m.appendChild(t.c); } }

  // ---------- a line: "who(mood): words | acts". Acts: +who@x comes in, who@x walks, -who goes (-who< left, -who> right), ~who turns, who!move, who>thing holds, who> gives it away, who< drops it, *thing5 five of them fly about
  function parse(s) { var p = s.split('|'), m = /^(\w+)(?:\((\w+)\))?:\s?([\s\S]*)$/.exec(p[0]); return m ? { who: m[1], mood: m[2] || '', say: m[3].trim(), acts: p[1] || '' } : { who: '', mood: '', say: p[0].trim(), acts: p[1] || '' }; }
  function side(x) { return x > 50 ? 125 : -25; }
  function one(t, now) {
    var m, a;
    if ((m = /^~?(\w+)(?:[!<@>]|$)/.exec(t)) && t[0] !== '+' && !cur.on[m[1]] && !/^\w+@/.test(t)) one('+' + m[1] + '@50', now);   // whoever acts without having been called comes in
    if (m = /^\*([a-z]+)(\d*)$/i.exec(t)) return swarm(m[1], +m[2] || 6);
    if (m = /^\+(\w+)@(\d+)$/.exec(t)) { a = actor(m[1]); a.x = side(+m[2]); a.e.style.left = a.x + '%'; a.e.offsetWidth; move(a, +m[2], now); if (now) face(a, +m[2] < 50 ? 1 : -1); return; }
    if (m = /^-(\w+)([<>]?)$/.exec(t)) { a = cur.on[m[1]]; if (a) { delete cur.on[m[1]]; setTimeout(function () { a.e.remove(); }, move(a, m[2] ? (m[2] === '<' ? -25 : 125) : side(a.x), now)); } return; }
    if (m = /^(\w+)@(\d+)$/.exec(t)) { a = actor(m[1]); if (now) { a.x = a.at = fitX(+m[2], a); a.e.style.left = a.x + '%'; face(a, a.x < 50 ? 1 : -1); } else move(a, +m[2]); return; }
    if (m = /^~(\w+)$/.exec(t)) { a = actor(m[1]); return face(a, -a.face); }
    if (m = /^(\w+)!(\w+)$/.exec(t)) { a = actor(m[1]); a.in.style.transform = ''; return DO[m[2]] && DO[m[2]](a); }
    if (m = /^(\w+)>(.*)$/.exec(t)) return hold(actor(m[1]), m[2]);
    if (m = /^(\w+)<$/.exec(t)) return drop(actor(m[1]));
    root.console.error('story: act not understood: ' + t);
  }
  function acts(s, now) { (s || '').trim().split(/\s+/).forEach(function (t) { if (t) safe(function () { one(t, now); }, t); }); settle(now); }
  function settle(now) {   // nobody hides behind a neighbour: on a narrow stage they make room
    var L = Object.keys(cur.on).map(function (k) { return cur.on[k]; }).sort(function (a, b) { return a.x - b.x; }), n = L.length, i, need = 0, G = [0]; if (!n) return;
    for (i = 1; i < n; i++) need += G[i] = (L[i].w + L[i - 1].w) * .31 / W * 100;
    var lo = fitX(0, L[0]), hi = fitX(100, L[n - 1]), k = Math.min(1, (hi - lo) / (need || 1)), X = L.map(function (a) { return a.x; });
    X[0] = Math.max(X[0], lo); for (i = 1; i < n; i++) X[i] = Math.max(X[i], X[i - 1] + G[i] * k);
    X[n - 1] = Math.min(X[n - 1], hi); for (i = n - 2; i >= 0; i--) X[i] = Math.min(X[i], X[i + 1] - G[i + 1] * k);
    L.forEach(function (a, i) { if (Math.abs(a.at - X[i]) < .5) return; a.at = X[i]; if (now || still()) a.e.style.transition = 'none'; else if (a.e.style.transition.indexOf('left') < 0) a.e.style.transition = 'left .4s'; a.e.style.left = X[i] + '%'; });
  }

  // ---------- which scenes belong to a stop
  function bgOf(id) { var ids = Object.keys(D.stops), s = D.stops[id]; return s.bg || (D.bg && D.bg[Math.floor(ids.indexOf(id) / Math.ceil(ids.length / D.bg.length))]); }   // a stop without bg: the regions are equally long
  function script(id, phase, how) {
    var L = D.scenes && D.scenes[id], S = D.stops && D.stops[id], out = [], ln; if (L) return [L]; if (!S) return out;
    function add(cast, lines) { lines = lines.filter(Boolean); if (O.lines) lines = O.lines(id, phase, lines) || lines; if (lines.length) out.push({ bg: bgOf(id), cast: cast || S.cast || O.cast && O.cast(S) || Object.keys(D.cast)[0] + '@22 ' + S.foe + '@78', lines: lines }); }
    if (phase === 'before') { if (S.pre) out.push(D.scenes[S.pre]); add(0, [].concat(S.before || [])); }
    else if (phase === 'lost') add(S.after, [].concat(S.lost || []));
    else if (phase === 'won') { ln = [].concat(S.won || []); if (how && S[how]) ln = [S[how]].concat(ln.slice(1)); add(S.after, ln); if (S.post && !(READ && how)) out.push(D.scenes[S.post]); }
    return out.filter(Boolean);
  }

  // ---------- the stage
  var CURTAIN = (function () {
    function drape(x, w, dir) { var h = '<path d="M' + x + ' 0h' + dir * w + 'q' + dir * -2 + ' 60 ' + dir * -.6 + ' 100H' + x + 'z" fill="var(--gxs-cloth)"/>', i; for (i = 0; i < 2; i++) h += '<path d="M' + (x + dir * w * (.2 + i * .42)) + ' 0h' + dir * w * .18 + 'q' + dir * -1.4 + ' 60 ' + dir * -.4 + ' 100h' + -dir * w * .18 + 'q' + dir * 1 + ' -40 ' + dir * .4 + ' -100z" fill="var(--gxs-cloth2)"/>'; return h; }
    return function (w) {
      var s = Math.min(9, w * .06), n = Math.max(6, Math.round(w / 16)), k = w / n, h = drape(0, s, 1) + drape(w, s, -1), i;
      for (i = 0; i < n; i++) h += '<path d="M' + i * k + ' -1h' + k + 'v8q' + -k / 2 + ' 8 ' + -k + ' 0z" fill="var(--gxs-cloth' + (i % 2 ? '2' : '') + ')"/>';
      return { box: [w, 100], svg: h };
    };
  })();
  function size() {
    var r = cur.st.getBoundingClientRect(), f = O.frame, a; W = Math.round(r.width); H = Math.round(r.height); U = Math.min(H * .33, W * .325); cur.act.style.bottom = Math.max(0, H - W * 1.05) * .22 + 'px';
    cur.fr.innerHTML = ''; cur.edge = 0; if (f === 'none') return; if (!f || f === 'curtain') { cur.edge = Math.min(6, 900 * H / W / 100); a = CURTAIN(W * 100 / H); } else { a = f; cur.edge = f.edge || 0; }
    var c = safe(function () { return art(a, W, H, '', 'none'); }, 'frame'); if (c) cur.fr.appendChild(c);
  }
  function scene(s) {
    cur.on = {}; cur.act.innerHTML = ''; cur.bg.innerHTML = ''; cur.lines = s.lines.map(parse); cur.i = 0;
    var b = pick(O.backdrops, s.bg), c = b && safe(function () { return art(b, W, H, '', 'xMidYMax slice'); }, 'backdrop ' + s.bg); if (c) cur.bg.appendChild(c);
    acts(s.cast, true);
  }
  function tint(hex) {   // the name plate: the figure's colour, dark enough for light letters
    var c = (hex && /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#4a5568').slice(1).match(/../g).map(function (v) { return parseInt(v, 16); });
    function lum() { return c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [.2126, .7152, .0722][i]; }, 0); }
    while (1.05 / (lum() + .05) < 5) c = c.map(function (v) { return Math.floor(v * .92); }); return 'rgb(' + c.join() + ')';
  }
  function show() {   // one line: the words at once, the figures act them out
    var l = cur.lines[cur.i], a, k; for (k in cur.on) { a = cur.on[k]; if (!a.prop) arms(a, 12, -12); a.in.style.transform = ''; a.e.classList.remove('talk'); if (a.who !== l.who) dress(a, ''); }
    acts(l.acts); a = cur.on[l.who]; if (a) { dress(a, l.mood); a.e.classList.add('talk'); if (l.acts.indexOf(l.who + '!') < 0) act(a, 'translateY(-2.5%)', 260, 2); }
    var nm = cur.nm; nm.hidden = !l.who; nm.textContent = (D.cast || {})[l.who] || l.who; nm.style.background = tint(pick(O.colours, l.who)); cur.tx.textContent = l.say;
    var S = cur.st.getBoundingClientRect(), B = cur.lb.getBoundingClientRect(), w = nm.offsetWidth, tx = S.left + (a ? a.at : 50) / 100 * S.width - B.left, x = Math.max(12, Math.min(B.width - w - 12, tx - w / 2));
    nm.style.left = x + 'px'; nm.style.setProperty('--tx', Math.max(12, Math.min(w - 12, tx - x)) + 'px'); nm.classList.toggle('gxs-off', !a);
    var past = 0; cur.dot.innerHTML = cur.list.map(function (sc, j) { if (j < cur.s) past += sc.lines.length; return sc.lines.map(function () { return 0; }); }).reduce(function (x, y) { return x.concat(y); }, []).map(function (_, i) { return '<i' + (i <= past + cur.i ? ' class="on"' : '') + '></i>'; }).join('');   // one dash per line of ALL scenes of this story, so the end is where the dashes end
    if (!still() && cur.lb.animate) cur.lb.animate([{ transform: 'translateY(6px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 170 });
  }
  function go(f) { try { f(); } catch (e) { root.console.error('story: the scene ended early', e); close(); } }
  function next() { if (!cur || !cur.lines) return; go(function () { if (++cur.i < cur.lines.length) return show(); if (++cur.s < cur.list.length) { scene(cur.list[cur.s]); return show(); } close(); }); }
  function close() {   // the only way out, so done() runs exactly once
    if (!cur) return; var c = cur; cur = null; root.removeEventListener('keydown', key, true); root.removeEventListener('resize', again); c.root.remove();
    if (c.back && c.back.isConnected && c.back.focus) c.back.focus({ preventScroll: true }); if (c.done) c.done();
  }
  function key(e) {
    var on = doc.activeElement; e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); (on === cur.skip ? cur.go : cur.skip).focus(); }
    else if (/^(Enter| |ArrowRight)$/.test(e.key) && !(on === cur.skip && e.key !== 'ArrowRight')) { e.preventDefault(); if (!e.repeat) next(); }
  }
  var rt; function again() {   // another screen size: draw the scene again as it stands now
    clearTimeout(rt); rt = setTimeout(function () { if (cur && cur.lines) go(function () { var i = cur.i; size(); scene(cur.list[cur.s]); for (; cur.i < i; cur.i++) acts(cur.lines[cur.i].acts.replace(/\S+!\w+/g, ''), true); show(); }); }, 160);
  }
  function play(id, phase, done, how) {
    if (cur) close(); var L = O && D ? safe(function () { return script(id, phase, how); }, id) || [] : []; if (!L.length) { if (done) done(); return; }
    var r = el('gxs-root' + (O.theme ? ' ' + O.theme : '')), c = cur = { id: id, list: L, s: 0, on: {}, done: done, root: r, back: doc.activeElement, edge: 0 };
    r.tabIndex = -1; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Story');
    c.st = el('gxs-stage', r); c.bg = el('gxs-bg', c.st); c.act = el('gxs-act', c.st); c.fr = el('gxs-frame', c.st); c.skip = el('gxs-skip', r, 'button'); c.skip.type = 'button'; c.skip.textContent = 'Skip';
    c.lb = el('gxs-label', r); c.nm = el('gxs-name', c.lb); c.tx = el('gxs-text', c.lb, 'p'); c.tx.setAttribute('aria-live', 'polite'); var f = el('gxs-foot', c.lb); c.dot = el('gxs-dots', f); c.go = el('gxs-go', f, 'button'); c.go.type = 'button'; c.go.textContent = 'Go on';
    r.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === c.skip) close(); else next(); });
    doc.body.appendChild(r); root.addEventListener('keydown', key, true); root.addEventListener('resize', again); r.focus({ preventScroll: true });
    setTimeout(function () { if (cur === c) go(function () { size(); scene(L[0]); show(); }); }, 30);
  }

  // ---------- ready-made hooks for the journey: the scene before a stop only the first time it is opened, the scene after every game
  function hooks(h) {
    h = h || {}; function run(id, phase, how) { return new Promise(function (ok) { play(id, phase, ok, how); }); }
    return {
      beforeStop: function (d) { var r = root.GXC && root.GXC.progress().ch[d.id] || {}; return r.tries > 1 || r.beaten ? null : run(d.id, 'before'); },
      afterStop: function (d, r) { return run(d.id, r.won ? 'won' : 'lost', r.won && h.how ? h.how(d, r) : ''); }
    };
  }
  function read() {   // ?story=
    var m = /[?&]story=([\w:,-]+)/.exec(root.location.search), q; if (!m || m[1] === 'none') return;
    READ = true; q = m[1].split(','); if (m[1] === 'all') { q = []; Object.keys(D.stops || {}).forEach(function (s) { ['before', 'won', 'won:close', 'won:big', 'lost'].forEach(function (p) { if (D.stops[s][p.split(':').pop()]) q.push(s + ':' + p); }); }); }
    (function step() { var a = (q.shift() || '').split(':'); if (a[0]) play(a[0], a[1], step, a[2]); else READ = false; })();
  }
  var once = false;
  root.GXStory = {
    init: function (o) { O = o; D = o.story; if (once) return; once = true; if (doc.readyState === 'complete') setTimeout(read, 60); else root.addEventListener('load', function () { setTimeout(read, 60); }); },
    play: play, close: close, hooks: hooks, get now() { return cur; }
  };
})(window);
