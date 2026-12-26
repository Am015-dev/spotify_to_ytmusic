// Emberclimb shell wiring: the Menu (gx-kit settings), drawers. The rules are the book in rules.js. Same pattern as the other shelf games.
(function () {
  var D = EC.D, E = EC.E;
  function g() { return E.G(); }
  function phase() { var gg = g(); if (!gg || (window.UI && UI.mode === 'title')) return null; return gg.scr === 'over' ? null : gg.scr; }
  UI.phase = phase;
  function boot() {
    GX.init({ key: 'ec' });
    GXH.init({ game: 'emberclimb', defaultOn: false, steps: {}, rules: [] });
    GXH.bulb({ el: '#bulbbtn', rulesFor: phase, suggest: function () { return null; } });
    GX.onResize(function () { try { UI.fit && UI.fit(); } catch (e) { } });
    UI.kitMenu();
  }
  // ---- Menu: gx-kit settings (Rules, Tutorial, Restart, Sound, Music, Title + the shared sections)
  UI.kitMenu = function () {
    var cbtn = function (label, fn, id) { var b = btn(label, function () { if (b.getAttribute('data-sure')) { fn(); return; } b.setAttribute('data-sure', '1'); b.textContent = 'Sure? Tap again'; setTimeout(function () { try { b.removeAttribute('data-sure'); b.textContent = label; } catch (e) { } }, 4000); }, id); return b; };
    var btn = function (label, fn, id) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gx-sb'; b.textContent = label; if (id) b.id = id; b.addEventListener('click', fn); return b; };
    GX.settings({
      id: 'setd', title: 'Menu',
      menu: function () {
        var gg = g(), inRun = !!gg && UI.mode !== 'title', on = inRun && gg.scr !== 'over', L = [['Rules', function () { GX.close(); GXR.open(); }], ['Boxes and cards', function () { GX.close(); UI.ov = null; BXP.open(); }]];
        if (window.GXST) L.push(['Lessons', function () { GX.close(); UI.ov = null; GXST.picker(); }]);
        if (inRun) L.push(['New game', function () { GX.close(); if (UI.camp && UI.camp.setup) { var d = UI.camp; UI.camp = null; UI.fin = 0; UI.campStart(d); } else { UI.restart(); } }, true]);
        if (UI.mode !== 'title') L.push(['Leave', function () { GX.close(); UI.ov = null; if (UI.camp) { UI.campExit(); } else { UI.mode = 'title'; UI.sub = ''; UI.render(); } }, on]);
        return L;
      },
      game: function (S) {
        var gg = g(), inRun = !!gg && UI.mode !== 'title';
        var row = [];
        if (inRun && gg.scr !== 'over') {
          row.push(btn('Relics (' + gg.relics.length + ')', function () { GX.close(); UI.ov = 'relics'; UI.render(); }, 'm-relics'));
          row.push(btn('Deck (' + gg.hs.reduce(function (a, x) { return a + x.deck.length; }, 0) + ')', function () { GX.close(); UI.ov = 'deck'; UI.render(); }, 'm-deck'));
        }
        if (row.length) S.appendChild(GX.row('This run', row));
      },
      sound: function (S) {
        S.appendChild(GX.row('Sound', GX.onoff(SND.on, function (v) { if (v !== SND.on) SND.toggle(); if (window.GXMUS) GXMUS.sync(); })));
        S.appendChild(GX.row('Music', btn('Pick the songs…', function () { if (window.GXMUS) GXMUS.open(); }, 'm-music')));
      },
      help: function (S) {
        try { S.appendChild(GXH.settingsRow({ rowClass: 'gx-row', btnClass: 'gx-sb' })); } catch (e) { }
      },
      about: { name: 'Emberclimb', version: '1.0', text: 'An original card-climbing roguelike. Names and text are our own.' }
    });
  };
  boot();
})();
