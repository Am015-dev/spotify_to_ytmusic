/* Redline Rally sound: short synthesized effects (own Web Audio context, shared with GA) + music through gameaudio.js (GA) and gx-music.js (GXMUS).
   Music slots menu / game / tense / victory / defeat read 'music/<slot>-<a|b>.mp3' and stay silent until those files exist (cues: next-wave/music/redline-rally/cues-wave1.json).
   One mute toggle (#sndB, #sndT) switches effects and music together; remembered in localStorage 'rr_snd'. */
var SND = { ctx: null, on: true, nb: null, vol: 0.6, last: {} };
try { SND.on = localStorage.getItem('rr_snd') !== '0'; } catch (e) { }
var MUS_SLOTS = [['menu', 'Menu'], ['game', 'Race'], ['tense', 'Last lap'], ['victory', 'Victory'], ['defeat', 'Defeat']];
function audioCtx() {
  if (SND.ctx) return SND.ctx; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try {
    var c = SND.ctx = new AC(), comp = c.createDynamicsCompressor(); comp.connect(c.destination);
    SND.master = c.createGain(); SND.master.gain.value = SND.on ? SND.vol : 0; SND.master.connect(comp);
    var len = c.sampleRate, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; SND.nb = b;
  } catch (e) { SND.ctx = null; }
  return SND.ctx;
}
function wake() { var c = audioCtx(); if (c && c.state === 'suspended') try { c.resume(); } catch (e) { } }
['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, wake, { capture: true, passive: true }); });
function tone(f, dur, o) {
  var c = SND.ctx; if (!c) return; o = o || {}; var t = c.currentTime + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.25, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(SND.master); osc.start(t); osc.stop(t + dur + 0.05);
}
function noise(dur, o) {
  var c = SND.ctx; if (!c) return; o = o || {}; var t = c.currentTime + (o.at || 0), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = SND.nb; fl.type = o.ft || 'bandpass'; fl.frequency.setValueAtTime(o.f || 2000, t); if (o.fto) fl.frequency.exponentialRampToValueAtTime(o.fto, t + dur); fl.Q.value = o.q || 1;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(SND.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
/* ---- real engine (audio/SOURCES.md): two recorded loops, slow and fast running, brought to the same firing rate f (Hz), blended, driven a little hard so that a phone's small speaker has overtones to play ---- */
var ENG = { raw: ['/*ENG_LOW*/', '/*ENG_HIGH*/'], hz: [42.9, 69.9], bufs: null, v: {} };
function engBufs(c) {
  if (ENG.bufs) return ENG.bufs; return ENG.bufs = ENG.raw.map(function (s) { var b = atob(s), n = b.length >> 1, u = c.createBuffer(1, n, 22050), d = u.getChannelData(0); for (var i = 0; i < n; i++) { var x = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; d[i] = (x > 32767 ? x - 65536 : x) / 32768; } return u; });
}
function engVoice(c) {
  var v = { s: [], b: [], end: 0 }, sh = c.createWaveShaper(), cv = new Float32Array(1025), hp = c.createBiquadFilter(), pr = c.createBiquadFilter(); for (var i = 0; i < 1025; i++) { var x = i / 512 - 1; cv[i] = Math.tanh(4.5 * x + .5) - Math.tanh(.5); }
  sh.curve = cv; v.drv = c.createGain(); v.lp = c.createBiquadFilter(); v.lp.type = 'lowpass'; hp.type = 'highpass'; hp.frequency.value = 110; pr.type = 'highshelf'; pr.frequency.value = 420; pr.gain.value = 13;   /* a phone plays nothing under 300 Hz */ v.g = c.createGain(); v.g.gain.value = 0;
  engBufs(c).forEach(function (u, k) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = u; s.loop = true; s.connect(g); g.connect(v.drv); s.start(c.currentTime, Math.random() * .5); v.s.push(s); v.b.push(g); });
  v.drv.connect(sh); sh.connect(v.lp); v.lp.connect(hp); hp.connect(pr); pr.connect(v.g); v.g.connect(SND.master); return v;
}
function engSet(v, t, f, load, vol, k) {   /* f = firing rate, load 0 (foot off) to 1 (full gas), k = how fast it follows, s */
  var hi = Math.max(0, Math.min(1, (f - 60) / 80)); v.s.forEach(function (s, i) { s.playbackRate.setTargetAtTime(f / ENG.hz[i], t, k); });
  v.b[0].gain.setTargetAtTime(Math.sqrt(1 - hi), t, k); v.b[1].gain.setTargetAtTime(Math.sqrt(hi), t, k); v.drv.gain.setTargetAtTime(.35 + .65 * load, t, k); v.lp.frequency.setTargetAtTime(500 + f * 7 + 3200 * load, t, k); v.g.gain.setTargetAtTime(vol, t, k);
}
/* car i drives: call it in every picture. No picture for .3 s (left, tab hidden) = it falls silent by itself */
function engRun(i, f, load, vol) {
  try {
    var c = SND.on && audioCtx(); if (!c || c.state !== 'running') return; var t = c.currentTime, v = ENG.v[i]; if (!v || v.end < t + .05) v = ENG.v[i] = engVoice(c);
    v.g.gain.cancelScheduledValues(t); engSet(v, t, f, load, vol, .025); v.g.gain.setTargetAtTime(0, t + .3, .07); v.end = t + 1; v.s.forEach(function (s) { s.stop(v.end); });
  } catch (e) { }
}
/* one push on the gas without driving: rows [second, firing rate, load, level] */
function engRev(rows) { rows.forEach(function (r) { r[3] *= .72; }); var c = SND.ctx, v = engVoice(c), t = c.currentTime, l = rows[rows.length - 1][0]; rows.forEach(function (r) { engSet(v, t + r[0], r[1], r[2], r[3], .05); }); v.g.gain.setTargetAtTime(0, t + l, .08); v.s.forEach(function (s) { s.stop(t + l + .6); }); }
/* the revs of a drive: x 0 to 1 = how much of it is over (it speeds up, then slows down), gear = the gear on the stick; up through the gears, back down with the revs jumping up */
function engDrive(i, x, gear, fast, mine) {
  var up = x < .5, sp = up ? 2 * x : 2 - 2 * x, n = Math.max(1, Math.min(4, gear || 1)), s = Math.min(sp * n, n - .001), r = s - Math.floor(s), lo = Math.floor(s) ? .45 : .12;
  engRun(i, (48 + (lo + (1 - lo) * r) * (115 + 40 * fast + 12 * n)) * [1, .93, 1.07, .97, 1.12, .9, 1.04, 1.1][i % 8], up ? 1 : .22, (up ? .36 : .24) * (mine ? 1 : .55));
}
var SFX = {
  tap: function () { tone(660, 0.05, { type: 'square', v: 0.08 }); },
  gear: function () { noise(0.035, { f: 2600, q: 3, v: 0.3 }); tone(210, 0.05, { type: 'square', v: 0.12, to: 120 }); noise(0.045, { f: 1300, q: 3, v: 0.32, at: 0.09 }); tone(130, 0.08, { type: 'triangle', v: 0.25, to: 70, at: 0.09 }); },   /* out of one gate, into the next */
  cheer: function () { noise(1.5, { f: 900, fto: 1500, q: 0.7, v: 0.16 }); noise(1.2, { f: 2100, q: 1.2, v: 0.08, at: 0.12 }); [620, 760, 540].forEach(function (f, i) { tone(f, 0.5, { v: 0.018, to: f * 1.3, at: 0.1 + i * 0.13, a: 0.1 }); }); },
  gasp: function () { noise(0.55, { f: 700, fto: 1700, q: 1.6, v: 0.2 }); },
  card: function () { noise(0.06, { f: 3000, q: 2, v: 0.2 }); tone(880, 0.05, { type: 'triangle', v: 0.1 }); },
  go: function () { engRev([[0, 50, .4, .3], [.06, 150, 1, .42], [.28, 85, .1, .25], [.5, 52, .1, .15]]); },
  burn: function () { noise(0.35, { f: 2500, fto: 500, q: 0.8, v: 0.25 }); engRev([[0, 190, 1, .3], [.12, 120, .1, .2], [.25, 70, .1, .1]]); },
  clean: function () { tone(740, 0.08, { type: 'triangle', v: 0.1 }); tone(990, 0.1, { type: 'triangle', v: 0.1, at: 0.07 }); },
  spin: function () { engRev([[0, 210, 1, .35], [.25, 110, .1, .25], [.6, 50, .1, .12]]); noise(0.7, { f: 3500, fto: 600, q: 3, v: 0.18 }); },
  boost: function () { engRev([[0, 110, 1, .4], [.08, 235, 1, .5], [.4, 180, .2, .3]]); noise(0.3, { f: 800, fto: 4000, v: 0.14 }); },
  beep: function () { tone(440, 0.18, { type: 'square', v: 0.12 }); },
  lightsgo: function () { tone(880, 0.4, { type: 'square', v: 0.14 }); engRev([[0, 60, 1, .4], [.05, 200, 1, .5], [.45, 110, 1, .5], [.5, 215, 1, .5], [.95, 120, .2, .3]]); },
  engine: function () { engRev([[0, 60, 1, .35], [.06, 185, 1, .45], [.5, 80, .1, .25]]); },
  tick: function () { tone(1400, 0.02, { type: 'square', v: 0.03 }); },
  skid: function () { noise(0.9, { f: 4200, fto: 1400, q: 6, v: 0.22 }); tone(900, 0.6, { type: 'triangle', v: 0.06, to: 500 }); },
  slip: function () { noise(0.4, { f: 600, fto: 3500, q: 1.5, v: 0.2 }); },
  win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, { type: 'triangle', v: 0.2, at: i * 0.11 }); }); tone(1047, 0.7, { type: 'sine', v: 0.15, at: 0.5 }); },
  lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.3, { type: 'triangle', v: 0.18, at: i * 0.16 }); }); }
};
var BUZZ = { card: 12, gear: 18, tap: 8, boost: 25, spin: [40, 30, 60], lightsgo: 30 };
function sfx(name) {
  if (BUZZ[name] && window.ANIM !== false) { try { if (navigator.vibrate) navigator.vibrate(BUZZ[name]); } catch (e) { } }   /* snap tick, even with sound off */
  if (!SND.on || !SFX[name]) return; var now = Date.now(); if (SND.last[name] && now - SND.last[name] < 40) return; SND.last[name] = now;
  try { if (audioCtx()) { wake(); SFX[name](); } } catch (e) { }
}
function sndLabel() { return SND.on ? 'Sound on' : 'Sound off'; }
function setSound(on, quiet) {
  SND.on = !!on; try { localStorage.setItem('rr_snd', on ? '1' : '0'); } catch (e) { }
  if (SND.master) SND.master.gain.value = SND.on ? SND.vol : 0;
  try { if (window.GA) { GA.setSfx(SND.on); GA.setMusic(SND.on); } } catch (e) { }
  try { if (window.GXMUS) GXMUS.sync(); } catch (e) { }
  document.querySelectorAll('[data-snd]').forEach(function (b) { b.textContent = sndLabel(); b.setAttribute('aria-pressed', SND.on ? 'true' : 'false'); });
  if (SND.on && !quiet) sfx('tap');
}
/* which music slot plays now: title -> menu, race -> game, last lap of the race -> tense, result -> victory or defeat (second item 1 = play once) */
function musicSlot() {
  if (typeof G === 'undefined' || !G || !$('#title').hidden) return ['menu', 0];
  if (G.over) { var w = G.cars[G.rank[0]]; return [w && w.human ? 'victory' : 'defeat', 1]; }
  var lead = G.cars.reduce(function (m, c) { return Math.max(m, c.pos); }, 0);
  return [lead >= total(G) - 12 ? 'tense' : 'game', 0];   /* tense = the leader is within 12 spaces of the finish */
}
function soundBoot() {
  var mus = {}; MUS_SLOTS.forEach(function (s) { ['a', 'b'].forEach(function (v) { var n = s[0] + '-' + v; if ((window.RR_MUSIC || []).indexOf(n) >= 0) mus[n] = 'url:music/' + n + '.mp3'; }); });   /* listed at build time from games/redline-rally/music/ */
  try { if (window.GA) { GA.init({ sfx: {}, music: mus, key: 'rr', ctx: function () { return audioCtx(); } }); GA.setSfx(SND.on); GA.setMusic(SND.on); } } catch (e) { }
  try { if (window.GXMUS) GXMUS.init({ key: 'rr', slots: MUS_SLOTS, loops: ['menu', 'game', 'tense'], slot: musicSlot, on: function () { return SND.on; }, toggle: function () { setSound(!SND.on); } }); } catch (e) { }
  document.querySelectorAll('[data-snd]').forEach(function (b) { b.onclick = function () { setSound(!SND.on); }; });
  setSound(SND.on, true);
}
