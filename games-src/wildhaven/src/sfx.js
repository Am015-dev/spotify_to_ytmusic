/* Wildhaven sound effects: short tones synthesized with WebAudio (no sound files). Never throws: with no AudioContext
   (node, jsdom) every call is a no-op. Mute is kept in localStorage 'wh-mute' ('1' = muted) and also honours the shared
   preferences localStorage['gns-prefs'].sfx === 0. Silent under navigator.webdriver (automated tests). */
var WHSFX = (function () {
  var KEY = 'wh-mute', ctx = null, master = null, failed = false;
  var SOUNDS = {
    tap:    [[660, 0.05, 'sine', 0, 0.12]],
    clack:  [[2400, 0.025, 'square', 0, 0.04], [1700, 0.04, 'triangle', 0.015, 0.09]],
    slide:  [[340, 0.07, 'sine', 0, 0.05], [290, 0.09, 'sine', 0.03, 0.05], [250, 0.08, 'sine', 0.07, 0.03]],
    knock:  [[150, 0.07, 'sine', 0, 0.28], [105, 0.09, 'sine', 0.02, 0.22]],
    chirp:  [[1850, 0.05, 'sine', 0, 0.07], [2500, 0.05, 'sine', 0.06, 0.07], [2100, 0.04, 'sine', 0.12, 0.05]],
    select: [[520, 0.06, 'triangle', 0, 0.14], [780, 0.05, 'triangle', 0.04, 0.10]],
    place:  [[330, 0.09, 'triangle', 0, 0.16], [495, 0.08, 'triangle', 0.05, 0.10]],
    build:  [[220, 0.12, 'square', 0, 0.07], [330, 0.12, 'square', 0.08, 0.07], [440, 0.14, 'square', 0.16, 0.07]],
    coin:   [[988, 0.07, 'sine', 0, 0.14], [1319, 0.12, 'sine', 0.06, 0.12]],
    score:  [[659, 0.06, 'sine', 0, 0.10], [784, 0.06, 'sine', 0.06, 0.10], [988, 0.10, 'sine', 0.12, 0.10]],
    card:   [[480, 0.07, 'sine', 0, 0.12], [360, 0.08, 'sine', 0.05, 0.08]],
    ai:     [[392, 0.10, 'sine', 0, 0.07]],
    break:  [[330, 0.22, 'sawtooth', 0, 0.06, 165]],
    win:    [[523, 0.14, 'triangle', 0, 0.14], [659, 0.14, 'triangle', 0.12, 0.14], [784, 0.14, 'triangle', 0.24, 0.14], [1047, 0.30, 'triangle', 0.36, 0.14]],
    lose:   [[392, 0.22, 'triangle', 0, 0.12], [330, 0.22, 'triangle', 0.2, 0.12], [262, 0.40, 'triangle', 0.4, 0.12]],
    error:  [[150, 0.16, 'sawtooth', 0, 0.07]],
    thud:   [[110, 0.18, 'sine', 0, 0.22, 55], [70, 0.12, 'triangle', 0.02, 0.12]],
    pop:    [[600, 0.06, 'sine', 0, 0.16, 1200], [900, 0.08, 'triangle', 0.06, 0.10]],
    cheer:  [[523, 0.10, 'triangle', 0, 0.12], [659, 0.10, 'triangle', 0.08, 0.12], [784, 0.18, 'triangle', 0.16, 0.12]],
    step:   [[784, 0.06, 'sine', 0, 0.12], [1175, 0.10, 'sine', 0.05, 0.10]],
    chirp:  [[2400, 0.05, 'sine', 0, 0.025, 3200], [2800, 0.06, 'sine', 0.09, 0.02, 2200]],
    whoosh: [[300, 0.25, 'sawtooth', 0, 0.025, 900]]
  };
  function prefsOff() {
    try { var p = JSON.parse(localStorage.getItem('gns-prefs') || 'null'); return !!(p && p.sfx === 0); } catch (e) { return false; }
  }
  function muted() {
    try { if (localStorage.getItem(KEY) === '1') return true; } catch (e) { /* storage blocked: sound stays on */ }
    return prefsOff();
  }
  function mute(on) {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* storage blocked: mute lasts this page only */ }
    if (on && ctx && ctx.suspend) { try { ctx.suspend(); } catch (e) { /* ignore */ } }
    if (!on && ctx && ctx.resume) { try { ctx.resume(); } catch (e) { /* ignore */ } }
  }
  function audio() {
    if (ctx || failed) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { failed = true; return null; }
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    } catch (e) { failed = true; ctx = null; }
    return ctx;
  }
  function tone(t0, spec) {
    var osc = ctx.createOscillator(), g = ctx.createGain();
    var start = t0 + (spec[3] || 0), dur = spec[1], vol = spec[4];
    osc.type = spec[2]; osc.frequency.setValueAtTime(spec[0], start);
    if (spec[5]) osc.frequency.linearRampToValueAtTime(spec[5], start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g); g.connect(master);
    osc.start(start); osc.stop(start + dur + 0.02);
  }
  return {
    play: function (name) {
      try {
        if (!SOUNDS[name] || muted()) return;
        if (typeof navigator !== 'undefined' && navigator.webdriver) return;
        if (!audio()) return;
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        var t0 = ctx.currentTime;
        SOUNDS[name].forEach(function (s) { tone(t0, s); });
      } catch (e) { /* never break the game for a sound */ }
    },
    mute: mute,
    muted: muted,
    /* gentle ambient loop: a soft bird chirp every 4-9 s while a game is on screen (muted with everything else in Menu) */
    ambient: function (on) {
      var self = this; clearTimeout(self._amb);
      if (!on) return;
      (function tick() { self._amb = setTimeout(function () { if (!document.hidden && !document.body.classList.contains('wh-titleon')) self.play('chirp'); tick(); }, 4000 + Math.random() * 5000); })();
    }
  };
})();
