// Shipwreck Isle scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof beginGame === 'function' && typeof T !== 'undefined'; };
  var $ = function (s) { return document.querySelector(s); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)).filter(GXS.vis); };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  // a plain game on day n, menus closed, waiting for pawns
  function table(seed, first) { try { closeSheet(); } catch (e) { } ANIM = 0; UI.modal = null; UI.cmpDef = null; if (first) firstGame(); else { setSeed(seed); beginGame(); } UI.modal = null; renderModal(); refresh();
    return GXS.wait(function () { return G && G.phase === 'plan' && planning() && $('#tray .pw'); }, 15000).then(function () { return idle(300); }); }
  GXS.boardOpen = function () { if (!booted()) return; return table(5); };
  var px = function (e) { return parseFloat(getComputedStyle(e).fontSize); };
  var sizes = { kind: 'fn', name: 'no text under 14 px (16 px on a laptop)', fn: function () { var min = innerWidth > 760 ? 16 : 14, bad = ''; all('#app *').forEach(function (e) { if (bad || !e.childNodes.length) return; if ([].slice.call(e.childNodes).some(function (n) { return n.nodeType === 3 && /\S/.test(n.textContent); }) && px(e) < min - .3 && !e.closest('small,em') || e.closest('small,em') && px(e) < 13.9) bad = '"' + e.textContent.trim().slice(0, 20) + '" ' + px(e) + 'px'; }); return !bad || bad; } };
  GXS.add({ id: 'si-board', name: 'Day 1 of a game', ask: 'Do I see what will hurt tonight and where pawns can go?', seed: 5, when: booted, setup: function () { return table(5); }, checks: [
    { kind: 'fn', name: 'story of the day: tonight, soon, goal are on screen', fn: function () { var b = all('#story .sb'); return b.length === 3 && b.every(inView) || b.length + ' lines'; } },
    { kind: 'fn', name: 'every pawn, the start button and the explanation are on screen', fn: function () { var e = all('#tray .pw').concat(all('#go .start'), all('#say')); var o = e.filter(function (x) { return !inView(x); }); return e.length >= 7 && !o.length || o.length + ' off screen of ' + e.length; } },
    { kind: 'fn', name: 'island on screen; camp beside it on a laptop', fn: function () { var h = all('#isle .hx').filter(function (e) { var r = e.getBoundingClientRect(); return r.left < innerWidth; }); if (h.length !== 15 || !h.every(inView)) return h.filter(inView).length + ' of 15 places on screen'; return innerWidth <= 760 || all('#camp .pl').every(inView) || 'camp places off screen'; } },
    { kind: 'eq', name: 'wood shown = wood we have', a: function () { return GXS.num('.store[data-k=wood] b'); }, b: function () { return G.res.wood; } },
    { kind: 'fn', name: 'closed places say why', fn: function () { var bad = campIds().filter(function (id) { var j = jobOf(id); return j && j.type === 'build' && targetWhy('build', j.tgt, 0, null) && !jobWords('build', j.tgt).why; }); return !bad.length || bad.join(); } }, sizes ] });
  GXS.add({ id: 'si-hold', name: 'A pawn in the hand', ask: 'Do all places it can go light up with their risk in words?', seed: 5, when: booted, setup: function () { return table(5).then(function () { $('#tray button.pw').click(); return idle(200); }); }, checks: [
    { kind: 'fn', name: 'exactly the legal places are lit', fn: function () { var ids = campIds().concat(MAP.map(function (m) { return 'x' + m.id; })), bad = []; ids.forEach(function (id) { var j = jobOf(id), e = $('#board [data-id="' + id + '"]'); if (!j || !e) return; var lit = !!e.closest('.lit'), ok = !placeWhy(UI.hold, j.type, j.tgt, j.alt); if (lit !== ok) bad.push(id); }); return !bad.length || 'wrong: ' + bad.join(); } },
    { kind: 'tap', sel: '#board [data-id="x6"]', name: 'a tap on a lit place puts the pawn there', state: function () { return placedIds().size; }, expect: function (a, b) { return b === a + 1 || 'pawns ' + a + ' to ' + b; } },
    { kind: 'fn', name: 'the explanation gives the chance in words', fn: function () { return /5 in 6/.test($('#say').textContent) || $('#say').textContent.slice(0, 80); } }, sizes ] });
  GXS.add({ id: 'si-first', name: 'First game, day 1', ask: 'Only three jobs, and I still choose?', seed: 7, when: booted, setup: function () { return table(7, true); }, checks: [
    { kind: 'fn', name: 'three kinds of jobs', fn: function () { var t = {}, pid = allPawns()[0].id; campIds().concat(MAP.map(function (m) { return 'x' + m.id; })).forEach(function (id) { var j = jobOf(id); if (j && !placeWhy(pid, j.type, j.tgt, j.alt)) t[j.type] = 1; }); var k = Object.keys(t); return k.length === 3 || k.join(); } }, sizes ] });
  GXS.add({ id: 'si-help', name: 'Rules window', ask: 'Can you read the rules?', seed: 41, group: 'UI', when: booted, setup: function () { return table(5).then(function () { openSheet('rules'); return idle(200); }); }, checks: [
    { kind: 'visible', sel: '#sheet .rules', name: 'rules' }, { kind: 'tap', sel: '#sheet .shx', name: 'the cross closes it', state: function () { return !$('#sheet').hidden; }, expect: function (a, b) { return a && !b || 'did not close'; } } ] });
})();
