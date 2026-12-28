/* Rumpus Cup look: soft clay noises made in code (RC.sound). Off when the game's sound setting is off: localStorage 'rc_snd' = '0', the pattern of the other games. */
RC.sound = (function () { 'use strict';
  var A = null, N = null, on = true; try { on = localStorage.getItem('rc_snd') !== '0'; } catch (e) { }
  function ready() { if (!A) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; A = new C(); N = A.createBuffer(1, A.sampleRate, A.sampleRate); var d = N.getChannelData(0), x = 0; for (var i = 0; i < d.length; i++) { x = x * .82 + (Math.random() * 2 - 1) * .18; d[i] = x * 2.4; } } if (A.state === 'suspended') A.resume().catch(function () { }); return A.state === 'running' ? A : null; }
  function out(t, v, a, d) { var g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(A.destination); return g; }
  function hush(t, f0, f1, v, a, d, q) { var s = A.createBufferSource(), f = A.createBiquadFilter(); s.buffer = N; s.loop = true; f.type = 'bandpass'; f.Q.value = q || .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); s.connect(f); f.connect(out(t, v, a, d)); s.start(t, Math.random() * .8); s.stop(t + a + d + .05); }
  function tone(t, f0, f1, v, a, d, type) { var o = A.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(out(t, v, a, d)); o.start(t); o.stop(t + a + d + .05); }
  var K = {
    pat: function (t) { tone(t, 170, 85, .22, .004, .09); hush(t, 700, 300, .22, .003, .06); },
    squash: function (t) { hush(t, 900, 220, .34, .03, .2, 2.5); tone(t, 130, 70, .16, .02, .16); },
    pop: function (t) { tone(t, 260, 720, .24, .004, .07); hush(t, 1500, 900, .12, .002, .04); },
    splash: function (t) { hush(t, 500, 1700, .4, .02, .13); hush(t + .1, 1800, 500, .26, .04, .5); [.32, .43, .5].forEach(function (d, i) { tone(t + d, 340 + i * 110, 620 + i * 120, .07, .004, .06); }); },
    boo: function (t) { tone(t, 190, 130, .26, .06, .45, 'triangle'); hush(t, 500, 260, .12, .05, .4, 3); },
    boing: function (t) { tone(t, 120, 380, .22, .01, .2, 'triangle'); }
  };
  return { play: function (k) { if (on && K[k] && ready()) K[k](A.currentTime + .005); }, set: function (v) { on = !!v; try { localStorage.setItem('rc_snd', on ? '1' : '0'); } catch (e) { } }, on: function () { return on; }, kinds: Object.keys(K), close: function () { if (A) A.close(); A = null; } };
})();
