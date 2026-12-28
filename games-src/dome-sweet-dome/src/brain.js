// brain.js: a rival chooses (DSDBrain). Easy and Normal at once; Hard in a second thread made from the page's own pure scripts, so the page never stops.
window.DSDBrain = (function () { 'use strict';
var W = null, wait = {}, no = 0;
function body() { self.onmessage = function (e) { var d = e.data; try { postMessage({ no: d.no, x: DSDAi.choose(d.v, d.level, d.seed) }); } catch (err) { postMessage({ no: d.no, x: null }); } }; }
function worker() { if (W !== null) return W; try { var src = [].map.call(document.querySelectorAll('script[data-pure]'), function (s) { return s.textContent; }).join('\n;\n') + '\n;(' + body + ')();'; W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = function (e) { var f = wait[e.data.no]; delete wait[e.data.no]; if (f) f(e.data.x); }; W.onerror = function (e) { if (e.preventDefault) e.preventDefault(); W = false; Object.keys(wait).forEach(function (k) { var f = wait[k]; delete wait[k]; f(null); }); }; } catch (e) { W = false; } return W; }
function choose(G, s, level, seed) { var v = DSDEngine.view(G, s); if (v.legal.length === 1) return v.legal[0]; if (level !== 'hard') return DSDAi.choose(v, level, seed);
  return new Promise(function (ok) { var w = worker(), last = function (x) { ok(x || DSDAi.choose(v, 'normal', seed)); }; if (!w) return last(null); var n = ++no; wait[n] = last; w.postMessage({ no: n, v: v, level: level, seed: seed }); }); }
return { choose: choose };
})();
