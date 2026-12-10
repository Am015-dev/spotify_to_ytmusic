// Wickdeep game feel: hit flash, sparks, death dissolve, loot pop, element glow, card flip, banners, bigger damage numbers.
// Everything is one-shot and cosmetic. It is skipped when reduced motion is on, in fast/test mode, or when a fake clock is active.
var WDFeel = (function () {
  var cv, cx, list = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1;
  var ELCOL = { fire: '#ff7a2a', frost: '#7fd4ff', wind: '#c9f2d0', earth: '#b88a4a', light: '#fff0a0', dark: '#9a6ad8' };
  function on() {
    try { return ANIM && !(GX.reduced && GX.reduced()) && !UI.fast && !(window.WDSfx && WDSfx.fake()); } catch (e) { return false; }
  }
  function css() {
    if (document.getElementById('wdfeel-css')) return;
    var s = document.createElement('style'); s.id = 'wdfeel-css';
    s.textContent =
      '#feelc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}' +
      '@keyframes wdfl{0%{transform:translate(-50%,-30%) scale(.4);opacity:0}15%{transform:translate(-50%,-70%) scale(1.5);opacity:1}30%{transform:translate(-50%,-90%) scale(1)}100%{transform:translate(-50%,-250%) scale(.9);opacity:0}}' +
      '@keyframes wdflh{0%{transform:translate(-50%,-30%) scale(.5);opacity:0}25%{transform:translate(-50%,-80%) scale(1.25);opacity:1}100%{transform:translate(-50%,-230%) scale(1);opacity:0}}' +
      '.fl{animation-name:wdfl;animation-duration:1s;animation-timing-function:cubic-bezier(.2,.8,.3,1);font-size:22px}' +
      '.fl.heal{animation-name:wdflh;font-size:20px}.fl.info{font-size:14px}.fl.dmg.crit{font-size:32px;color:#ffd34a}' +
      '@keyframes shk2{0%,100%{transform:translate(0,0)}15%{transform:translate(-8px,4px)}30%{transform:translate(7px,-4px)}45%{transform:translate(-6px,-2px)}60%{transform:translate(5px,3px)}80%{transform:translate(-2px,1px)}}' +
      '#board.shk2{animation:shk2 .36s 1}' +
      '@keyframes wdflip{0%{transform:translate(-50%,0) rotateY(90deg) scale(.7);opacity:0}35%{transform:translate(-50%,0) rotateY(0) scale(1.08);opacity:1}80%{opacity:1}100%{transform:translate(-50%,-30px) rotateY(0) scale(.9);opacity:0}}' +
      '.wdcard{position:absolute;left:50%;top:18%;z-index:7;pointer-events:none;padding:10px 16px;min-width:130px;text-align:center;background:#2a1f1a;border:3px solid #ffd98a;border-radius:8px;color:#ffe9b8;font:700 15px/1.2 var(--px,Silkscreen,monospace);box-shadow:0 6px 18px rgba(0,0,0,.6);animation:wdflip .7s ease-out forwards;backface-visibility:hidden}' +
      '.wdcard small{display:block;margin-top:4px;font:700 11px/1 var(--px,Silkscreen,monospace);color:#c9b48a}' +
      '@keyframes wdbn{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}18%{transform:translate(-50%,-50%) scale(1.25);opacity:1}30%{transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{transform:translate(-50%,-58%) scale(1.05);opacity:0}}' +
      '.wdbanner{position:absolute;left:50%;top:42%;z-index:8;pointer-events:none;white-space:nowrap;font:700 clamp(30px,9vw,64px)/1 var(--px,Silkscreen,monospace);letter-spacing:.06em;color:#ffd34a;text-shadow:0 4px 0 #6a3b00,0 0 22px rgba(255,200,80,.9),0 0 3px #000;animation:wdbn 1.7s ease-out forwards}' +
      '.wdbanner.lose{color:#c8503c;text-shadow:0 4px 0 #2a0904,0 0 22px rgba(200,40,20,.8),0 0 3px #000}' +
      '@keyframes wdel{0%{box-shadow:0 0 0 0 var(--c);transform:scale(1)}40%{box-shadow:0 0 16px 6px var(--c);transform:scale(1.35)}100%{box-shadow:0 0 0 0 var(--c);transform:scale(1)}}' +
      '[data-el].wdglow{animation:wdel .8s ease-out 1}' +
      '@media (prefers-reduced-motion:reduce){.fl,.wdcard,.wdbanner,#board.shk2,[data-el].wdglow{animation:none}.wdcard,.wdbanner{opacity:1}}';
    document.head.appendChild(s);
  }
  function canvas() {
    var b = document.getElementById('board'); if (!b) return false;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'feelc'; cv.setAttribute('aria-hidden', 'true'); b.appendChild(cv); cx = cv.getContext('2d'); }
    dpr = Math.min(2, window.devicePixelRatio || 1); var r = b.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w !== W || h !== H || cv.width !== w * dpr) { W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; }
    return true;
  }
  function add(p) { if (!canvas()) return; list.push(p); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000); last = now;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    list = list.filter(function (p) {
      p.t += dt; var k = p.t / p.max; if (k >= 1) return false;
      var a = 1 - k; cx.save(); cx.globalAlpha = Math.max(0, p.fade === false ? Math.min(1, a * 3) : a);
      if (p.k === 'dot') { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.fillStyle = p.col; var s = p.s * (1 - k * 0.5); cx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s); }
      else if (p.k === 'ring') { cx.strokeStyle = p.col; cx.lineWidth = Math.max(1, p.w * a); cx.beginPath(); cx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * (1 - a * a), 0, 7); cx.stroke(); }
      else if (p.k === 'glow') { var rr = p.r0 + (p.r1 - p.r0) * k, g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); g.addColorStop(0, p.col); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, rr, 0, 7); cx.fill(); }
      else if (p.k === 'sil') { // white silhouette of the sprite
        var t = document.createElement('canvas'); t.width = p.sz; t.height = p.sz; var c2 = t.getContext('2d'); c2.imageSmoothingEnabled = false; c2.drawImage(p.img, 0, 0, p.sz, p.sz); c2.globalCompositeOperation = 'source-atop'; c2.fillStyle = p.col; c2.fillRect(0, 0, p.sz, p.sz);
        cx.globalAlpha = Math.min(1, a * 1.6) * 0.9; cx.drawImage(t, p.x - p.sz / 2, p.y - p.sz * 0.62);
      } else if (p.k === 'chunk') { // a piece of a dissolving sprite
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.imageSmoothingEnabled = false;
        cx.drawImage(p.img, p.sx, p.sy, p.sw, p.sw, Math.round(p.x), Math.round(p.y), p.dw, p.dw);
      }
      cx.restore(); return true;
    });
    if (list.length) raf = requestAnimationFrame(tick); else cx.clearRect(0, 0, W, H);
  }
  function burst(x, y, n, cols, spd, size, g, life) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = spd * (0.35 + Math.random() * 0.65); add({ k: 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.3, g: g, s: size * (0.6 + Math.random() * 0.8), col: cols[i % cols.length], t: 0, max: life * (0.6 + Math.random() * 0.6) }); }
  }
  function px() { try { return CAM.z; } catch (e) { return 40; } }
  var api = {
    on: on,
    init: css,
    // an attack lands on (x,y); img = sprite canvas of the target (optional)
    hit: function (x, y, o) {
      if (!on()) return; o = o || {}; css(); var R = px();
      if (o.miss) { burst(x, y - R * 0.2, 5, ['#ccc', '#999'], R * 2.2, 3, 60, 0.35); return; }
      add({ k: 'glow', x: x, y: y, r0: R * 0.3, r1: R * (o.crit ? 2.2 : 1.3), col: o.crit ? 'rgba(255,220,90,.9)' : 'rgba(255,200,170,.7)', t: 0, max: o.crit ? 0.4 : 0.22 });
      add({ k: 'ring', x: x, y: y, r0: R * 0.2, r1: R * (o.crit ? 1.5 : 0.95), w: o.crit ? 5 : 3, col: o.crit ? '#ffd34a' : '#ffe9d8', t: 0, max: o.crit ? 0.4 : 0.26 });
      burst(x, y, o.crit ? 22 : 11, o.crit ? ['#ffd34a', '#fff3b0', '#ff7a2a'] : ['#ff5a3a', '#ffd9a0', '#fff'], R * (o.crit ? 6 : 4), Math.max(3, R * 0.1), 240, o.crit ? 0.6 : 0.4);
      if (o.img) add({ k: 'sil', x: x, y: y, img: o.img, sz: Math.round(R * 1.35 * (o.big || 1)), col: '#fff', t: 0, max: 0.16, fade: true });
      var b = document.getElementById('board'); if (b) { var c = o.crit ? 'shk2' : 'shk'; b.classList.remove('shk', 'shk2'); void b.offsetWidth; b.classList.add(c); }
    },
    heal: function (x, y) { if (!on()) return; css(); var R = px(); add({ k: 'glow', x: x, y: y - R * 0.3, r0: R * 0.2, r1: R * 1.2, col: 'rgba(130,255,140,.7)', t: 0, max: 0.5 }); },
    // monster death: the sprite breaks into pixel chunks that drift up and fade
    dissolve: function (x, y, img, big) {
      if (!on() || !img) return; css(); var R = px(), sz = Math.round(R * 1.35 * (big || 1)), n = 8, cell = img.width / n, dw = Math.max(2, Math.round(sz / n));
      add({ k: 'ring', x: x, y: y, r0: R * 0.2, r1: R * 1.1, w: 3, col: '#c9a0ff', t: 0, max: 0.4 });
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        if (Math.random() < 0.15) continue;
        add({ k: 'chunk', img: img, sx: i * cell, sy: j * cell, sw: cell, dw: dw, x: x - sz / 2 + i * dw, y: y - sz * 0.62 + j * dw, vx: (i - n / 2) * 10 + (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 60 - (n - j) * 4, g: 40, t: 0, max: 0.6 + Math.random() * 0.4 });
      }
    },
    loot: function (x, y) {
      if (!on()) return; css(); var R = px();
      add({ k: 'glow', x: x, y: y, r0: R * 0.2, r1: R * 1.1, col: 'rgba(255,215,90,.8)', t: 0, max: 0.45 });
      burst(x, y, 12, ['#ffd34a', '#fff3b0', '#e8b93a'], R * 3.2, Math.max(3, R * 0.09), 160, 0.7);
    },
    // element glow around a hero plus a pulse on the element chip in the top bar
    infuse: function (el, x, y) {
      if (!on()) return; css(); var c = ELCOL[el] || '#fff', R = px();
      if (x != null) { add({ k: 'glow', x: x, y: y, r0: R * 0.3, r1: R * 2.4, col: c, t: 0, max: 0.7 }); add({ k: 'ring', x: x, y: y, r0: R * 0.3, r1: R * 1.8, w: 4, col: c, t: 0, max: 0.6 }); burst(x, y, 10, [c, '#fff'], R * 2.5, 3, -30, 0.8); }
      var chip = document.querySelector('[data-el="' + el + '"]'); if (chip) { chip.style.setProperty('--c', c); chip.classList.remove('wdglow'); void chip.offsetWidth; chip.classList.add('wdglow'); }
    },
    // a card flips up when it is played: name on top, which half below
    card: function (name, sub) {
      if (!on()) return; css(); var b = document.getElementById('board'); if (!b) return;
      var d = document.createElement('div'); d.className = 'wdcard'; d.textContent = name; if (sub) { var s = document.createElement('small'); s.textContent = sub; d.appendChild(s); }
      var sb = document.getElementById('sbanner'); if (sb) sb.hidden = true;   // the played card takes the banner's place: never both
      b.appendChild(d); setTimeout(function () { d.remove(); }, 750);
    },
    // victory / defeat banner over the board
    banner: function (text, lose) {
      if (!on()) return false; css(); var b = document.getElementById('board'); if (!b) return false;
      var d = document.createElement('div'); d.className = 'wdbanner' + (lose ? ' lose' : ''); d.textContent = text; b.appendChild(d); setTimeout(function () { d.remove(); }, 1750);
      if (!lose) { var R = px(), cols = ['#ffd34a', '#fff3b0', '#ff7a2a', '#9cff8a', '#7fd4ff']; for (var i = 0; i < 4; i++) setTimeout(function () { burst(W * (0.2 + Math.random() * 0.6), H * 0.35, 18, cols, R * 5, 4, 200, 1.1); }, i * 260); }
      return true;
    },
    // 0..1 eased arc offset for a token hop between hexes
    ease: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    hop: function (t) { return Math.sin(Math.PI * t); }
  };
  return api;
})();
