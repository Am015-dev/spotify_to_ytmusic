// Wickdeep sound effects: synthesized with WebAudio, no files. Quiet by default, starts after the first tap, mute toggle in Menu > Sound.
var WDSfx = (function () {
  var AC = null, master = null, KEY = 'wd_sfx_on', VOL = 0.14;
  function stored() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  var enabled = stored();
  // a fake clock (test harness) or fast/turbo mode must stay free of side effects
  function fake() { try { return !!window.__pwClock || /native code/.test(Function.prototype.toString.call(Date.now)) === false || (window.UI && UI.fast); } catch (e) { return false; } }
  function prefVol() { try { var p = GX.pref ? GX.pref() : null; if (p) return (p.master == null ? 1 : p.master) * (p.sfx == null ? 1 : p.sfx); } catch (x) { } return 1; }
  function unlock() {
    try {
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); master = AC.createGain(); master.gain.value = VOL; master.connect(AC.destination); }
      if (AC.state === 'suspended') AC.resume();
    } catch (e) { }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, unlock, { passive: true }); });
  function tone(f, d, type, v, to, at) {
    var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
  }
  var NB = null;
  function noise(d, fq, v, at, q) {
    var t = AC.currentTime + (at || 0);
    if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var a = NB.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = NB; fl.type = 'bandpass'; fl.frequency.setValueAtTime(fq, t); fl.frequency.exponentialRampToValueAtTime(Math.max(80, fq * 0.4), t + d); fl.Q.value = q || 1.2;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.02);
  }
  function arp(notes, d, type, v, gap) { notes.forEach(function (n, i) { tone(n, d, type, v, 0, i * (gap || 0.09)); }); }
  var S = {
    pick: function () { tone(520, 0.06, 'triangle', 0.5); tone(780, 0.07, 'triangle', 0.35, 0, 0.04); },
    card: function () { noise(0.07, 2400, 0.35); tone(300, 0.08, 'triangle', 0.3, 200); },
    step: function () { noise(0.05, 500, 0.25); tone(95, 0.06, 'sine', 0.35, 60); },
    hit: function () { noise(0.14, 1400, 0.55); tone(170, 0.14, 'sawtooth', 0.4, 70); },
    crit: function () { noise(0.3, 2200, 0.7); tone(120, 0.3, 'sawtooth', 0.55, 40); tone(880, 0.22, 'square', 0.18, 1320, 0.03); tone(1320, 0.25, 'triangle', 0.2, 0, 0.1); },
    miss: function () { noise(0.16, 3000, 0.22); tone(420, 0.14, 'sine', 0.18, 240); },
    heal: function () { arp([523, 659, 784, 1046], 0.16, 'sine', 0.3, 0.07); },
    door: function () { noise(0.4, 300, 0.5, 0, 3); tone(70, 0.4, 'sawtooth', 0.3, 45); tone(110, 0.25, 'triangle', 0.25, 80, 0.2); },
    loot: function () { tone(988, 0.08, 'square', 0.22); tone(1319, 0.2, 'square', 0.22, 0, 0.07); tone(1760, 0.18, 'triangle', 0.18, 0, 0.12); },
    die: function () { noise(0.35, 900, 0.4); tone(180, 0.4, 'sawtooth', 0.35, 40); },
    levelup: function () { arp([392, 523, 659, 784, 1046], 0.2, 'triangle', 0.32, 0.08); tone(1568, 0.5, 'sine', 0.2, 0, 0.42); },
    win: function () { arp([392, 523, 659, 784], 0.22, 'triangle', 0.4, 0.13); tone(1046, 0.7, 'triangle', 0.38, 0, 0.55); tone(784, 0.7, 'sine', 0.25, 0, 0.55); tone(523, 0.7, 'sine', 0.25, 0, 0.55); },
    lose: function () { arp([392, 330, 262, 196], 0.3, 'sawtooth', 0.22, 0.2); tone(65, 0.9, 'sine', 0.4, 45, 0.7); }
  };
  S.tick = S.pick; S.coin = S.loot; S.win2 = S.win; S.infuse = function () { tone(300, 0.35, 'sine', 0.3, 900); tone(450, 0.35, 'triangle', 0.18, 1350, 0.03); };
  function play(n) {
    if (!enabled || fake() || prefVol() <= 0) return false;
    unlock(); if (!AC || AC.state !== 'running' || !S[n]) return false;
    master.gain.value = VOL * prefVol();
    try { S[n](); } catch (e) { } return true;
  }
  function set(on) { enabled = !!on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { } if (on) { unlock(); play('pick'); } }
  // a Menu > Sound row: "Effects  [On] [Off]"
  function row(GXo) {
    var on = document.createElement('button'), off = document.createElement('button');
    on.type = off.type = 'button'; on.className = off.className = 'gx-chip'; on.textContent = 'On'; off.textContent = 'Off'; on.id = 'wdsfx-on'; off.id = 'wdsfx-off';
    function sync() { on.setAttribute('aria-pressed', enabled); off.setAttribute('aria-pressed', !enabled); on.classList.toggle('on', enabled); off.classList.toggle('on', !enabled); }
    on.onclick = function () { set(true); sync(); }; off.onclick = function () { set(false); sync(); }; sync();
    return GXo.row('Game sounds', [on, off], 'Synthesized, quiet');
  }
  return { play: play, set: set, row: row, get on() { return enabled; }, fake: fake };
})();
