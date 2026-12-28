/* Dome Sweet Dome look: small tin noises (DS.sound), made in code. Silent until the first tap on the globe; a second tap makes it silent again. */
DS.sound = (function () { 'use strict';
  var A = null, live = false;
  function hit(f, d, v) { if (!A || !live) return; var t = A.currentTime; [1, 2.76, 5.4].forEach(function (k, i) { var o = A.createOscillator(), g = A.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * k; g.gain.setValueAtTime(v / (i + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + d / (i + 1)); o.connect(g).connect(A.destination); o.start(t); o.stop(t + d); }); }
  var K = { click: function () { hit(620, .16, .16); setTimeout(function () { hit(880, .1, .1); }, 45); }, tick: function () { hit(1500, .05, .06); }, card: function () { hit(340, .3, .12); }, clank: function () { hit(170, .9, .26); hit(233, .7, .16); } };
  return { on: function () { try { A = A || new (window.AudioContext || window.webkitAudioContext)(); A.resume(); live = !live; } catch (e) {} }, click: K.click, at: function (a, b) { if (live && b > a) LOOK.cues.forEach(function (c) { if (c[0] > a && c[0] <= b) K[c[1]](); }); } };
})();
