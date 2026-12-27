// Fireside Rings: the sounds of wood. Knocks, the slide and the little fanfare are made here from numbers; fire and music are files (THIRD-PARTY.md).
const FRS = (() => {
  let C = null, out = null, slide = null, noise = null, on = false;
  const vol = () => { const p = GX.pref(); return p.master * p.sfx; };
  function wake() {
    if (C) { if (C.state === 'suspended') C.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { C = new A(); } catch (e) { return; }
    out = C.createGain(); out.gain.value = vol(); out.connect(C.destination);
    noise = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .82 + (Math.random() * 2 - 1) * .18; d[i] = l * 3; }
    const s = C.createBufferSource(); s.buffer = noise; s.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .8; const g = C.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); slide = { f, g };
    GA.init({ key: 'fr', ctx: C, sfx: { fire: window.FR_FIRE || '' }, music: { 'main-a': 'url:music/main-a.mp3' } }); GX.applyPrefs(); on = true; bed();
  }
  function bed() { if (!on) return; if (GA.has('fire')) GA.loop('fire', { vol: .35, fade: 1 }); GA.music('main-a', { fade: 2, vol: .55 }); }
  const tone = (f, t, dur, v, type, bend) => { const o = C.createOscillator(), g = C.createGain(), at = C.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, at + dur); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + .02); };
  const puff = (f, t, dur, v, q) => { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(), at = C.currentTime + t; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur); s.connect(b); b.connect(g); g.connect(out); s.start(at, Math.random() * .5, dur + .05); };
  const hit = k => { const a = Math.min(1, .12 + k); return a; };
  const P = {
    knock(v) { const a = hit(v / 2600); tone(1180 + Math.random() * 90, 0, .07, a * .5, 'triangle', .82); tone(2350, 0, .035, a * .25, 'sine', .8); puff(2600, 0, .03, a * .8, 1.2); },
    peg(v) { const a = hit(v / 3000); tone(640, 0, .09, a * .45, 'triangle', .7); puff(1300, 0, .04, a * .7, 1); },
    wall(v) { const a = hit(v / 3500); tone(210, 0, .16, a * .7, 'sine', .7); puff(500, 0, .08, a, .8); },
    edge() { puff(900, 0, .05, .25, 1); tone(170, .05, .12, .4, 'sine', .75); },
    sunk() { tone(330, 0, .13, .6, 'triangle', .6); puff(700, 0, .06, .8, 1); tone(220, .07, .12, .35, 'sine', .7); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => { tone(f, .12 + i * .1, i === 3 ? .7 : .2, .2, 'triangle'); tone(f * 2, .12 + i * .1, i === 3 ? .5 : .15, .05, 'sine'); }); },
    flick() { puff(3200, 0, .02, .5, 1.5); tone(300, 0, .04, .25, 'triangle', .6); },
    set() { tone(760, 0, .05, .16, 'triangle', .85); puff(1800, 0, .02, .25, 1); },
    bowl() { tone(480, 0, .1, .3, 'triangle', .8); tone(990, .01, .06, .12); },
    tap() { tone(520, 0, .05, .14, 'triangle', .9); },
    no() { tone(196, 0, .12, .25, 'triangle', .85); tone(165, .1, .16, .22, 'triangle', .85); },
    round() { [392, 494, 587].forEach((f, i) => tone(f, i * .09, .35, .15, 'triangle')); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(f, i * .14, i === 5 ? 1.1 : .25, .2, 'triangle'); tone(f / 2, i * .14, .25, .08, 'triangle'); }); },
    lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, i * .2, i === 3 ? .8 : .28, .16, 'triangle')); }
  };
  const play = (n, v) => { if (!C || C.state !== 'running' || document.hidden) return; try { P[n](v); } catch (e) { } };
  function sliding(v) { if (!slide) return; const k = Math.min(1, v / 3000); slide.g.gain.setTargetAtTime(v > 15 ? .05 + .55 * k : 0, C.currentTime, .02); slide.f.frequency.setTargetAtTime(420 + 1500 * k, C.currentTime, .03); }
  GX.onPref(() => { if (out) out.gain.value = vol(); });
  document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume(); });
  return { wake, play, sliding };
})();
