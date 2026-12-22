/* Wildhaven living zoo (global WHZ): pure decoration on top of the rendered map and HUD. Never changes G, never blocks a tap.
   - visitors: little figures walking a loop between your buildings (more appeal = more visitors); fx-visitor.webp if present, else dots
   - day/night: a tint over the map that follows the break track (morning -> golden afternoon -> dusk right before the break)
   - bursts: dust when a building lands, a hop + sparkle when an animal moves in, an appeal +N that flies to the HUD,
     coins flying to money on income, leaf confetti on conservation, big confetti for the lesson finale (WHZ.confetti)
   Works on ANY picture (CSS/SVG transforms on the element, no per-image sprites). Motion is off under the fake clock (WH_TURBO),
   prefers-reduced-motion and webdriver (tests), unless localStorage 'wh-fx' = '1' or ?fx=1 forces it (frame-strip proof). */
var WHZ = (function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg', before = null;
  function sv(t, a) { var e = document.createElementNS(SVGNS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function q(s) { return document.querySelector(s); }
  function on() { return WHART.motion(); }
  function sfx(n) { try { if (window.WHSFX) WHSFX.play(n); } catch (e) { } }
  function snap(G) { var p = G.pl[WHP.seat ? WHP.seat() : 0]; return { a: p.appeal, m: p.money, c: p.cons, nb: p.bld.length, nz: p.zoo.length, brk: G.breaks }; }

  // ---------------------------------------------------------------- visitors + day/night (every render)
  function decorate(G) {
    var svg = q('#wh-map .wh-mapsvg'); if (!svg || !G) return;
    var vb = svg.viewBox.baseVal, p = G.pl[WHP.seat ? WHP.seat() : 0];
    var pts = [].map.call(svg.querySelectorAll('.wh-bld'), function (b) { return [+b.getAttribute('data-cx'), +b.getAttribute('data-cy')]; }).filter(function (x) { return !isNaN(x[0]); });
    // tint: phase of the day from the break track
    var f = G.brkMax ? G.brk / G.brkMax : 0, tint = f < 0.55 ? null : ['#ffb347', 0.06 + (f - 0.55) * 0.3];   // a warm evening towards the break, never a dark one
    svg.setAttribute('data-phase', f < 0.55 ? 'day' : f < 0.8 ? 'afternoon' : 'dusk');
    if (tint) svg.appendChild(sv('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: tint[0], opacity: Math.min(0.34, tint[1]).toFixed(2), class: 'wh-tint', 'pointer-events': 'none' }));
    if (pts.length < 2) return;
    // loop path around the buildings' centre, in angle order, gently rounded
    var cx = 0, cy = 0; pts.forEach(function (x) { cx += x[0]; cy += x[1]; }); cx /= pts.length; cy /= pts.length;
    pts.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });
    var ring = pts.map(function (x) { var dx = x[0] - cx, dy = x[1] - cy, d = Math.hypot(dx, dy) || 1; return [x[0] + dx / d * 14, x[1] + dy / d * 14 + 6]; });
    var d = 'M' + ring[0].join(' ');
    for (var i = 1; i <= ring.length; i++) { var a = ring[i - 1], b = ring[i % ring.length]; d += ' Q' + a[0] + ' ' + a[1] + ' ' + ((a[0] + b[0]) / 2).toFixed(1) + ' ' + ((a[1] + b[1]) / 2).toFixed(1); }
    d += ' Z';
    var g = sv('g', { class: 'wh-visitors', 'pointer-events': 'none' });
    g.appendChild(sv('path', { d: d, fill: 'none', stroke: 'rgba(240,222,170,.55)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '1 7', id: 'whpath' }));
    var n = Math.max(2, Math.min(24, 2 + Math.floor(p.appeal / 2))), cols = ['#e85d5d', '#4f7fd8', '#f2c14e', '#9b5de5', '#f28cb1', '#3fb6a8'];
    var vimg = WHART.url('fx-visitor'), dur = 16 + pts.length * 2;
    for (var k = 0; k < n; k++) {
      var v = sv('g', { class: 'wh-visitor' });
      if (vimg) v.appendChild(sv('image', { href: vimg, x: -4, y: -9, width: 8, height: 9, preserveAspectRatio: 'xMidYMax meet' }));
      else { v.appendChild(sv('circle', { cx: 0, cy: -1, r: 2.6, fill: cols[k % cols.length], stroke: '#2b2418', 'stroke-width': 0.6 })); v.appendChild(sv('circle', { cx: 0, cy: -4.6, r: 1.6, fill: '#f3d2b0' })); }
      if (on()) {
        var am = sv('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', begin: (-k * dur / n).toFixed(2) + 's' });
        am.appendChild(sv('mpath', { href: '#whpath' })); v.appendChild(am);
      } else {   // static: spread along the path
        try { var tmp = g.firstChild, L = 0; svg.appendChild(g); L = tmp.getTotalLength(); var pt = tmp.getPointAtLength(L * k / n); v.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')'); } catch (e) { }
      }
      g.appendChild(v);
    }
    var tintEl = svg.querySelector('.wh-tint');
    if (tintEl) svg.insertBefore(g, tintEl); else svg.appendChild(g);
  }

  // ---------------------------------------------------------------- bursts (DOM particles over everything)
  function host() { return q('#wh-pop') || document.body; }
  function burst(x, y, kind, n) {
    if (!on()) return;
    var C = { dust: ['#cdb68a', '#a88f63', '#e6d6b0'], confetti: ['#e85d5d', '#f2c14e', '#4f7fd8', '#3fb68a', '#f28cb1', '#9b5de5'], leaf: ['#3f8f4e', '#7cc06a', '#2f8f8a'], sparkle: ['#fff6c2', '#ffe27a', '#ffffff'], coin: ['#e7b33c'] }[kind] || ['#fff'];
    n = n || (kind === 'confetti' ? 36 : 14);
    for (var i = 0; i < n; i++) {
      var e = document.createElement('i'); e.className = 'wh-pt wh-pt-' + kind; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.background = C[i % C.length];
      host().appendChild(e);
      var ang = kind === 'dust' ? Math.PI * (0.9 + Math.random() * 1.2) * (Math.random() < .5 ? 1 : -1) * 0.5 + (Math.random() < .5 ? 0 : Math.PI) : Math.random() * Math.PI * 2;
      var sp = kind === 'dust' ? 18 + Math.random() * 26 : kind === 'confetti' ? 60 + Math.random() * 160 : 24 + Math.random() * 50;
      var dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp * (kind === 'dust' ? 0.35 : 1) + (kind === 'confetti' ? 80 : 0);
      var dur = kind === 'confetti' ? 900 + Math.random() * 500 : 500 + Math.random() * 300;
      var a = e.animate([{ transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + dx.toFixed(0) + 'px),calc(-50% + ' + dy.toFixed(0) + 'px)) scale(' + (kind === 'dust' ? 2.2 : .6) + ') rotate(' + (Math.random() * 540 - 270).toFixed(0) + 'deg)', opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = (function (el) { return function () { el.remove(); }; })(e);
      setTimeout((function (el) { return function () { el.remove(); }; })(e), dur + 200);
    }
  }
  function centre(el) { var r = el && el.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }
  // a "+N appeal" label flies from (x,y) to the HUD stat
  function flyTo(x, y, text, stat, cls) {
    var t = q('.wh-hud .wh-s-' + stat) || q('.wh-s-' + stat); var to = centre(t);
    if (!on()) return;
    var e = document.createElement('b'); e.className = 'wh-fly-n ' + (cls || ''); e.textContent = text; e.style.left = x + 'px'; e.style.top = y + 'px'; host().appendChild(e);
    var kf = [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-120%) scale(1.25)', opacity: 1, offset: .25 }];
    if (to) kf.push({ transform: 'translate(calc(-50% + ' + (to[0] - x).toFixed(0) + 'px),calc(-50% + ' + (to[1] - y).toFixed(0) + 'px)) scale(.7)', opacity: .9 });
    else kf.push({ transform: 'translate(-50%,-260%)', opacity: 0 });
    var a = e.animate(kf, { duration: 900, easing: 'cubic-bezier(.3,.1,.3,1)' });
    a.onfinish = function () { e.remove(); if (t) { t.classList.remove('wh-bump'); void t.offsetWidth; t.classList.add('wh-bump'); } };
    setTimeout(function () { e.remove(); }, 1200);
  }
  function confetti(el) { var c = centre(el) || [innerWidth / 2, innerHeight / 3]; burst(c[0], c[1], 'confetti', 48); }

  // ---------------------------------------------------------------- what changed on your board since the last move
  var lastG = null;
  function afterRender(G) {
    document.body.classList.toggle('wh-motion', on());
    decorate(G);
    if (!G) return;
    if (G !== lastG || !before) { lastG = G; before = snap(G); return; }
    var b = before, a = snap(G); before = a;
    if (a.a === b.a && a.m === b.m && a.c === b.c && a.nb === b.nb && a.nz === b.nz) return;
    var map = q('#wh-map');
    if (a.nb > b.nb) {
      var nb = q('#wh-map .wh-bld[data-bld="' + (a.nb - 1) + '"]'), c = centre(nb);
      if (c) setTimeout(function () { burst(c[0], c[1] + 6, 'dust', 16); sfx('thud'); }, 380);
    }
    if (a.nz > b.nz) {
      var toks = document.querySelectorAll('#wh-map .wh-animal'), tk = toks[toks.length - 1];
      var G0 = G.pl[WHP.seat ? WHP.seat() : 0], last = G0.zoo[G0.zoo.length - 1];
      var t2 = q('#wh-map .wh-animal[data-an="' + last + '"]') || tk;
      if (t2) { t2.classList.add('wh-hopin'); var c2 = centre(t2); if (c2) { burst(c2[0], c2[1], 'sparkle', 12); sfx('pop'); if (a.a > b.a) setTimeout(function () { flyTo(c2[0], c2[1], '+' + (a.a - b.a) + ' appeal', 'appeal', 'wh-fa'); }, 250); } }
    } else if (a.a > b.a) { var c3 = centre(map); if (c3) flyTo(c3[0], c3[1], '+' + (a.a - b.a) + ' appeal', 'appeal', 'wh-fa'); }
    if (a.m > b.m && a.m - b.m >= 3) { var c4 = centre(q('.wh-hud .wh-s-money')) || centre(map); if (c4) { var c5 = centre(map) || c4; burst(c5[0], c5[1], 'coin', Math.min(14, 4 + Math.floor((a.m - b.m) / 2))); flyTo(c5[0], c5[1], '+' + (a.m - b.m) + ' money', 'money', 'wh-fm'); } }
    if (a.c > b.c) { var c6 = centre(q('.wh-hud .wh-s-cons')) || centre(map); if (c6) burst(c6[0], c6[1], 'leaf', 18); }
  }
  function boot() {
    if (!window.WHP || !WHP.hooks) return setTimeout(boot, 30);
    WHP.hooks.render.push(function (G) { afterRender(G); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  return { burst: burst, confetti: confetti, flyTo: flyTo, decorate: decorate, on: on };
})();
