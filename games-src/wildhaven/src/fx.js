/* Wildhaven motion (global WHFX): short feedback animations (300-900 ms) layered on top of play.js renders. Pure decoration: it never
   changes G, never delays a prompt and never blocks a tap (ghosts are pointer-events:none). Off under the fake clock (WH_TURBO),
   webdriver and prefers-reduced-motion. Hooks: WHP.hooks.act (before the re-render: remember where things were) and WHP.hooks.render
   (after: animate from there). Also marks body.wh-nohand so the empty hand strip collapses and the map gets the room. */
var WHFX = (function () {
  var pend = null, bars = {}, acts = {}, brk = null, seatBld = null;
  function off() { try { return !!window.WH_TURBO || navigator.webdriver || matchMedia('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function'; } catch (e) { return true; } }
  function rect(e) { return e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; }
  function q(s) { return document.querySelector(s); }
  function sfx(n) { try { if (window.WHSFX) WHSFX.play(n); } catch (e) { } }
  function snapActs() { acts = {}; document.querySelectorAll('#wh [data-act]').forEach(function (b) { acts[b.getAttribute('data-act')] = rect(b); }); }
  function snapBars() { bars = {}; ['.wh-bar-a', '.wh-bar-c'].forEach(function (s) { var e = q(s); if (e) bars[s] = e.style.width; }); }
  // the card being played flies from the hand to where it lands
  function onAct(G, mv, s) {
    pend = { mv: mv, seat: s, nb: G.pl[s] ? G.pl[s].bld.length : 0 };
    if (off()) return;
    var src = (mv.t === 'animal' || mv.t === 'sponsor') && mv.from === 'hand' ? q('[data-hand="' + mv.c + '"]') : null;
    if (src) { var r = rect(src), g = src.cloneNode(true); g.className += ' wh-fly'; g.removeAttribute('data-hand'); g.removeAttribute('data-legal');
      g.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;z-index:80;pointer-events:none';
      document.body.appendChild(g); pend.ghost = g; pend.from = r; }
  }
  function flyGhost(G) {
    var g = pend.ghost, mv = pend.mv; if (!g) return;
    var t = mv.t === 'animal' && mv.home != null ? q('#wh-map [data-bld="' + mv.home + '"]') : q('#wh-tracks, .wh-tracks, .wh-strip');
    var tr = rect(t) || { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 }, f = pend.from;
    var dx = tr.left + tr.width / 2 - (f.left + f.width / 2), dy = tr.top + tr.height / 2 - (f.top + f.height / 2);
    var a = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25)', opacity: 0.15 }], { duration: 560, easing: 'cubic-bezier(.4,.1,.3,1)' });
    a.onfinish = a.oncancel = function () { g.remove(); };
    setTimeout(function () { g.remove(); }, 900);
  }
  function svgPop(e, from, ms, ease) { if (!e) return; e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; e.animate(from, { duration: ms, easing: ease || 'ease-out' }); }
  function onRender(G) {
    var nohand = !!q('#wh-hand .wh-emptyhand');
    document.body.classList.toggle('wh-nohand', nohand);
    if (!G) return;
    var quiet = off(), p0 = pend; pend = null;
    if (p0 && p0.ghost) { if (quiet) p0.ghost.remove(); else flyGhost(G); }
    if (!quiet) {
      // a new building drops in and settles
      if (p0 && G.pl[p0.seat] && G.pl[p0.seat].bld.length > p0.nb && p0.seat === 0) {
        for (var i = p0.nb; i < G.pl[0].bld.length; i++) svgPop(q('#wh-map [data-bld="' + i + '"]'), [{ transform: 'translateY(-26px) scale(1.25)', opacity: 0 }, { transform: 'translateY(3px) scale(.96)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], 520);
        document.querySelectorAll('#wh-map .wh-changed').forEach(function (h) { svgPop(h, [{ transform: 'scale(.82)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'none' }], 460); });
      }
      if (p0 && p0.mv.t === 'animal') document.querySelectorAll('#wh-map [data-bld="' + p0.mv.home + '"] circle, #wh-map [data-bld="' + p0.mv.home + '"] image').forEach(function (c) { svgPop(c, [{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .65 }, { transform: 'none' }], 480); });
      // the used action card slides back to slot 1, the others shift right
      document.querySelectorAll('#wh [data-act]').forEach(function (b) {
        var o = acts[b.getAttribute('data-act')], n = rect(b); if (!o || !n) return;
        var dx = o.left - n.left, dy = o.top - n.top; if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
        b.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.7,.3,1)' });
      });
      // appeal / conservation markers glide to their new value
      ['.wh-bar-a', '.wh-bar-c'].forEach(function (s) { var e = q(s), w0 = bars[s]; if (e && w0 && w0 !== e.style.width) e.animate([{ width: w0 }, { width: e.style.width }], { duration: 650, easing: 'ease-out' }); });
      // a break: a light sweep passes over the zoo
      if (brk != null && G.brk < brk) { var m = q('#wh-map'); if (m) { var sw = document.createElement('div'); sw.className = 'wh-sweep'; m.appendChild(sw);
        sw.animate([{ transform: 'translateX(-100%)', opacity: 0 }, { opacity: .9, offset: .3 }, { transform: 'translateX(100%)', opacity: 0 }], { duration: 850, easing: 'ease-in-out' }).onfinish = function () { sw.remove(); };
        setTimeout(function () { sw.remove(); }, 1200); sfx('break'); } }
    }
    brk = G.brk; snapActs(); snapBars();
  }
  function boot() {
    if (!window.WHP || !WHP.hooks) return;
    WHP.hooks.act.push(onAct); WHP.hooks.render.push(onRender);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0);
  return { off: off };
})();
