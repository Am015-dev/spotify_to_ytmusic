// brain.js: the rivals choose in a second thread, so the picture never stops (PDBrain). They get their seat's view only. Without a worker they think on the page.
window.PDBrain = (function () { 'use strict';
  var W = null, wait = {}, no = 0;
  function body() { self.onmessage = function (e) { try { postMessage({ no: e.data.no, x: self.PancakeRivals.choose(e.data.V, e.data.level, undefined, e.data.skip) }); } catch (err) { postMessage({ no: e.data.no, x: null }); } }; }
  function fail() { W = false; Object.keys(wait).forEach(function (n) { var f = wait[n]; delete wait[n]; f(null); }); }
  function worker() { if (W !== null) return W; try { var src = 'self.window=self;' + [].map.call(document.querySelectorAll('script[data-pure]'), function (s) { return s.textContent; }).join('\n;\n') + '\n;(' + body + ')();'; W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = function (e) { var f = wait[e.data.no]; delete wait[e.data.no]; if (f) f(e.data.x); }; W.onerror = function (e) { if (e.preventDefault) e.preventDefault(); fail(); }; } catch (e) { W = false; } return W; }
  function choose(V, level, skip) { return new Promise(function (ok) { var here = function () { setTimeout(function () { ok(PancakeRivals.choose(V, level, undefined, skip)); }, 0); }, w = worker(); if (!w) return here(); var n = ++no; wait[n] = function (x) { x ? ok(x) : here(); }; w.postMessage({ no: n, V: V, level: level, skip: skip }); }); }
  return { choose: choose };
})();
