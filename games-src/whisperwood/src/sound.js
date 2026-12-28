// sound.js: small WebAudio sounds (WWSound): wood knocks, warm tones, and a quiet dusk with a far owl. Starts with the first touch, silent when muted.
(function () { 'use strict';
var A = null, out = null, on = true, dusk = null, wish = false;
function ready() { if (!on) return null; try { if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = .5; out.connect(A.destination); } if (A.state === 'suspended') A.resume(); } catch (e) { return null; } return A; }
function tone(f, t, d, v, type) { var o = A.createOscillator(), g = A.createGain(), s = A.currentTime + t; o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .02); g.gain.exponentialRampToValueAtTime(.0005, s + d); o.connect(g); g.connect(out); o.start(s); o.stop(s + d + .05); }
function knock(f, t, v) { var o = A.createOscillator(), g = A.createGain(), s = A.currentTime + t; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * .45, s + .09); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0005, s + .16); o.connect(g); g.connect(out); o.start(s); o.stop(s + .2); }
function noise() { var b = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = b.getChannelData(0), l = 0; for (var i = 0; i < d.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .015; d[i] = l * 6; } var s = A.createBufferSource(); s.buffer = b; s.loop = true; return s; }
var P = {
  tap: function () { knock(520, 0, .12); }, cube: function () { knock(210, 0, .5); knock(320, .07, .18); }, disc: function () { knock(420, 0, .25); tone(660, .04, .5, .1); },
  wait: function (i) { tone(196 * Math.pow(1.1225, i || 0), 0, 1.1, .13, 'triangle'); }, yes: function (i) { var f = 330 * Math.pow(1.1225, i || 0); tone(f, 0, .9, .18); tone(f * 1.5, .06, .8, .1); }, no: function () { knock(120, 0, .7); tone(98, .02, .6, .18, 'triangle'); },
  found: function () { [392, 494, 587, 784, 988].forEach(function (f, i) { tone(f, i * .13, 1.6, .16); tone(f / 2, i * .13, 1.4, .07, 'triangle'); }); }, lost: function () { [392, 330, 262].forEach(function (f, i) { tone(f, i * .2, 1.2, .13, 'triangle'); }); } };
function wood(v) { wish = v; if (dusk) { clearInterval(dusk.t); try { dusk.s.stop(); } catch (e) { } dusk = null; } if (!v || !ready()) return; var s = noise(), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .16; s.connect(f); f.connect(g); g.connect(out); s.start(); dusk = { s: s, t: setInterval(function () { if (!document.hidden && Math.random() < .5) { tone(370, 0, .35, .035); tone(350, .5, .22, .03); tone(350, .8, .9, .035); } }, 14000) }; }
addEventListener('pointerdown', function () { if (wish && !dusk) wood(true); }, { passive: true });
window.WWSound = { play: function (n, i) { if (ready() && P[n]) P[n](i); }, mute: function (m) { on = !m; if (m && dusk) wood(false); }, wood: wood };
})();
