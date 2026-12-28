// Pancake Derby: the sounds of the table, all made here from numbers (PDS).
window.PDS = (function () { 'use strict';
  var C = null, out, noise, mute = false;
  function wake() { if (C) { if (C.state === 'suspended') C.resume(); return; } var A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { C = new A(); } catch (e) { return; } out = C.createGain(); out.gain.value = mute ? 0 : .7; out.connect(C.destination); noise = C.createBuffer(1, C.sampleRate, C.sampleRate); var d = noise.getChannelData(0), l = 0; for (var i = 0; i < d.length; i++) { l = l * .8 + (Math.random() * 2 - 1) * .2; d[i] = l * 2.6; } }
  function tone(f, t, dur, v, type, bend) { var o = C.createOscillator(), g = C.createGain(), at = C.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, at + dur); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + .02); }
  function puff(f, t, dur, v, q) { var s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(), at = C.currentTime + t; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur); s.connect(b); b.connect(g); g.connect(out); s.start(at, Math.random() * .5, dur + .05); }
  var P = {
    tap: function () { tone(520, 0, .05, .14, 'triangle', .9); }, slip: function () { puff(3200, 0, .09, .4, .7); puff(2100, .05, .07, .3, .8); }, card: function () { puff(1500, 0, .07, .5, .8); tone(180, .02, .07, .2, 'sine', .7); }, cloth: function () { puff(700, 0, .16, .6, .6); },
    rattle: function () { for (var i = 0; i < 9; i++) { puff(3800 + Math.random() * 900, i * .1 + Math.random() * .03, .035, .5, 3); tone(1900 + Math.random() * 500, i * .1, .03, .05, 'triangle'); } },
    die: function () { [.22, .42, .56, .65].forEach(function (t, i) { tone(760 - i * 40, t, .05, .22 - i * .04, 'triangle', .8); puff(2400, t, .03, .5 - i * .1, 1.6); }); },
    hop: function () { tone(330 + Math.random() * 60, 0, .09, .2, 'sine', 1.5); puff(500, .02, .05, .25, .8); }, land: function () { puff(260, 0, .16, 1.1, .7); tone(130, 0, .16, .45, 'sine', .6); puff(900, .03, .09, .3, .5); },
    syrup: function () { tone(300, 0, .5, .2, 'sine', 2.4); puff(900, 0, .4, .3, 2); }, crumbs: function () { for (var i = 0; i < 7; i++) puff(2600 + Math.random() * 1500, i * .045, .04, .6, 1.5); tone(240, .3, .25, .2, 'triangle', .5); },
    coin: function () { tone(1320, 0, .1, .13, 'triangle'); tone(1980, .06, .22, .12, 'triangle'); }, bad: function () { tone(220, 0, .14, .22, 'triangle', .85); tone(175, .12, .2, .2, 'triangle', .85); }, no: function () { tone(196, 0, .1, .22, 'triangle', .85); },
    turn: function () { tone(660, 0, .1, .1, 'triangle'); tone(880, .09, .16, .1, 'triangle'); }, bell: function () { [784, 988, 1175].forEach(function (f, i) { tone(f, i * .1, .5, .13, 'triangle'); }); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, i * .14, i === 5 ? 1.1 : .25, .2, 'triangle'); tone(f / 2, i * .14, .25, .08, 'triangle'); }); }, lose: function () { [392, 349, 311, 262].forEach(function (f, i) { tone(f, i * .2, i === 3 ? .8 : .28, .16, 'triangle'); }); }
  };
  document.addEventListener('visibilitychange', function () { if (C) document.hidden ? C.suspend() : C.resume(); });
  return { wake: wake, play: function (n) { if (!C || C.state !== 'running' || mute || document.hidden || !P[n]) return; try { P[n](); } catch (e) { } }, mute: function (v) { mute = v; if (out) out.gain.value = v ? 0 : .7; } };
})();
