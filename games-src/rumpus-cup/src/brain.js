// brain.js: the rivals choose their cards in a second thread, so the page never stops (RCBrain). Where a browser has no worker they think one choice at a time between two pictures.
window.RCBrain = (function () { 'use strict';
var W = null, wait = {}, no = 0;
function body() { self.onmessage = function (e) { var d = e.data, G = d.G, out = [], r = G.round, f = G.phase; try { for (var x; (x = RCTeams.next(G, d.ids, d.level, 0));) { RCEngine.act(G, x[0], x[1]); out.push(x); if (G.phase !== f || G.round !== r) break; } postMessage({ no: d.no, out: out }); } catch (err) { postMessage({ no: d.no, err: String(err) }); } }; }
function worker() { if (W !== null) return W; try { var src = [].map.call(document.querySelectorAll('script[data-pure]'), function (s) { return s.textContent; }).join('\n;\n') + '\n;(' + body + ')();'; W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = function (e) { var f = wait[e.data.no]; delete wait[e.data.no]; if (f) f(e.data.err ? null : e.data.out); }; W.onerror = function (e) { if (e.preventDefault) e.preventDefault(); W = false; Object.keys(wait).forEach(function (n) { var f = wait[n]; delete wait[n]; f(null); }); }; } catch (e) { W = false; } return W; }
function slow(G, ids, level, done) { var H = JSON.parse(JSON.stringify(G)), out = [], go = function () { var x = RCTeams.next(H, ids, level, 0); if (!x) return done(out); RCEngine.act(H, x[0], x[1]); out.push(x); if (H.phase !== G.phase || H.round !== G.round) return done(out); setTimeout(go, 0); }; setTimeout(go, 0); }
// Seat 0 is the player and is never touched; it stops when the matches have run, for then the engine may already stand in the next round.
// done([[seat, action], ...]): the same steps, to be played on the real table
function draft(G, ids, level, done) { var w = worker(); if (!w) return slow(G, ids, level, done); var n = ++no; wait[n] = function (out) { if (out) done(out); else slow(G, ids, level, done); }; w.postMessage({ no: n, G: G, ids: ids, level: level }); }
return { draft: draft };
})();
