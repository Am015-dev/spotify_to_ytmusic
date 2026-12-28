/* FRAMES: the 3D picture is drawn at 0.7 of its width and height (half the points), then enlarged by an edge-keeping filter inside the game's own last pass.
   No extra pass; HUD and menus are not touched. The game's own speed control goes on working below it.
     A computer with a mouse always keeps the window's own points. When it is slower than 45 pictures a second, FILM.save gives up other things, one step every half second (see below).
     ?frames=0       off, as before          ?frames=.6 .. 1   another size, to compare
     FILM.frames.k   may be changed while the game runs. Two players on one screen, garage and menus stay at full size. */
{
  const q = new URLSearchParams(location.search).get('frames'), MOUSE = matchMedia('(pointer:fine)').matches, CARD = PB_gpu(), STRONG = MOUSE && /NVIDIA|GeForce|RTX|Radeon (RX|Pro W)|Apple M/i.test(CARD), want = q === null ? MOUSE ? 1 : .7 : +q;
  /* a computer with a mouse gets every point (owner, 28 Dec: "horrible resolution": 1565 x 876 points stretched over 2560 x 1432). Only when the game's own control has gone down does the picture shrink there.
     Half the points stays the rule for phones. A strong graphics card may also draw the full size of a large screen */
  if (STRONG) window.__BUD = 5.2e6;
  if (MOUSE && store.get('mho_film_gov', 0) !== 2) { store.set('mho_film_gov', 2); GOV.s = 1; GOV.d = 0; if (GOV.on) GOV_apply(1); }   // quality saved while the picture loop ran twice
  /* both of the game's own controls begin by making the picture coarser (28 Dec, owner's laptop: 2048 x 1146 on a screen of 2560 x 1432), and with quality "high" the second one then waits for a size the first never reaches: nothing else was given up at 15 pictures a second */
  if (MOUSE) { GOV_S.length = 1; const s = GOV.s; GOV.s = 1; Object.defineProperty(DRES, 's', { get: () => 1, set() { } }); if (GOV.on && s !== 1) GOV_apply(1); resize(); }
  if (STRONG) resize();
  if (want > 0) {
    const F = FILM.frames = { k: clamp(want, .5, 1), now: 1 }, PT = new Float32Array([1]), src = { value: new THREE.Vector2(1, 1) }, amt = { value: 0 };
    /* drops of light are sized in points of the picture: they shrink with it */
    THREE.ShaderLib.points.uniforms.uFrK = { value: PT };
    THREE.ShaderLib.points.vertexShader = THREE.ShaderLib.points.vertexShader.replace('void main() {', 'uniform float uFrK[1];\nvoid main() {').replace('gl_PointSize = size;', 'gl_PointSize = size * uFrK[0];');
    const m = FX.material, u = FX.uniforms; u.uFrS = src; u.uFrA = amt; m.uniforms.uFrS = src; m.uniforms.uFrA = amt;
    const probe = /col\/=float\(TAPS\);\}/;
    if (!probe.test(m.fragmentShader)) throw Error('the game\'s last pass has changed');
    /* cubic filter in five looks, held between the darkest and brightest neighbour (no bright seams), bright lamps pressed first so that they do not flood */
    m.fragmentShader = m.fragmentShader.replace('void main(){', `uniform vec2 uFrS;uniform float uFrA;
  vec3 frT(vec2 p){vec3 c=clamp(texture2D(tDiffuse,p).rgb,0.,256.);return c/(1.+max(c.r,max(c.g,c.b)));}
  vec3 frUp(vec2 uv){vec2 px=1./uFrS,s=uv*uFrS,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)*px,b=(c+w2/w)*px,d=(c+2.)*px;
    vec4 r=vec4(frT(vec2(b.x,a.y)),1.)*w.x*w0.y+vec4(frT(vec2(a.x,b.y)),1.)*w0.x*w.y+vec4(frT(b),1.)*w.x*w.y+vec4(frT(vec2(d.x,b.y)),1.)*w3.x*w.y+vec4(frT(vec2(b.x,d.y)),1.)*w.x*w3.y;
    vec3 A=frT(c*px),B=frT((c+vec2(1.,0.))*px),C=frT((c+vec2(0.,1.))*px),D=frT((c+1.)*px),lo=min(min(A,B),min(C,D)),hi=max(max(A,B),max(C,D)),o=r.rgb/r.a;
    o=clamp(o+(o-(A+B+C+D)*.25)*.35,lo,hi);return o/max(1.-max(o.r,max(o.g,o.b)),1e-3);}
  void main(){`).replace(probe, 'col/=float(TAPS);}\n    { float fk=uFrA*(1.-smoothstep(.0004,.006,k*length(d)));if(fk>0.)col=max(col+(frUp(vUv)-texture2D(tDiffuse,vUv).rgb)*fk,0.); }');
    m.needsUpdate = true;
    const size = k => { const pr = renderer.getPixelRatio(); composer._pixelRatio = pr * k; composer.setSize(innerWidth, innerHeight); bloom.resolution.set(innerWidth * pr * k / 2, innerHeight * pr * k / 2); SPRSCALE.value = innerHeight * pr * k * .5 / Math.tan(THREE.MathUtils.degToRad(34)); PT[0] = k; F.now = k; amt.value = k < .999 ? 1 : 0; src.value.set(Math.floor(composer.renderTarget1.width), Math.floor(composer.renderTarget1.height)); };
    /* never under .6 points for a point of the page: the game's own control may already have made the picture small */
    const goal = () => (typeof SP_S !== 'undefined' && SP_S.on) || !(state === 'roam' || state === 'race' || state === 'countdown') ? 1 : Math.min(1, Math.max(F.k, .6 / renderer.getPixelRatio()));
    /* the game compares sizes before it renews its buffers: show it the ones it knows, then put ours back only if it renewed them */
    resize = (f => function () { const k = F.now, re = RZ.re; if (k !== 1) composer._pixelRatio = renderer.getPixelRatio(); const r = f.apply(this, arguments);
      if (k !== 1) { if (RZ.re !== re) size(k); else { composer._pixelRatio = renderer.getPixelRatio() * k; SPRSCALE.value *= k; } } return r; })(resize);
    composer.render = (f => function () { const k = goal(); if (k !== F.now) size(k); return f.apply(this, arguments); })(composer.render);
  }
}
/* SAVE: what a computer gives up when it is slow, in this order; every step only changes a number, no program is built, no stop
     1 river mirror half the size, every second picture   2 half the steps of haze and sun rays   3 dark corners from 5 looks instead of 12   4 sun shadow 1024 instead of 2048 (races have none: left out there)   5 far things under about 8 points
     FILM.save.n the step now    FILM.save.hold = 0..5 fixes it (?save=)    FILM.save.log what happened */
const SAVE = FILM.save = { n: 0, max: 5, hold: +(new URLSearchParams(location.search).get('save') ?? -1), log: [], ms: 0 };
if (matchMedia('(pointer:fine)').matches) {
  let last = 0, t = 0, n = 0, top = 0, good = 0, wait = 5000, up = -1e9, was = '';
  const go = (d, now) => { let k = clamp(SAVE.n + d, 0, SAVE.max); if (k === 4 && state !== 'roam') k += Math.sign(d); if (k === SAVE.n) return; SAVE.n = k; SAVE.log.push([Math.round(now), k, +SAVE.ms.toFixed(1), state]); if (SAVE.log.length > 40) SAVE.log.shift(); if (state === 'roam') GFX.t = 0; };
  SAVE.tick = now => {
    const d = now - last; last = now; if (d <= 0) return; if (SAVE.hold >= 0) { SAVE.n = SAVE.hold; return; }
    if (paused || document.hidden || LD.on || LD.busy || !(state === 'roam' || state === 'race') || d > 400) { t = d > 400 && was === state ? 0 : -500; n = top = 0; was = state; return; }   // half a second to settle after a start; one long stop is not slowness
    was = state; if (t < 0) { t = Math.min(0, t + d); return; } t += d; n++; top = Math.max(top, d); if (t < 500 || n < 4) return;
    SAVE.ms = (t - top) / (n - 1); t = n = top = 0;   // without the longest one
    if (SAVE.ms > 1000 / 45) { good = 0; if (now - up < 12000) { wait = Math.min(80000, wait * 2); up = -1e9; } go(SAVE.ms > 33 ? 2 : 1, now); }
    else if (SAVE.ms < 18.5) { if ((good += 500) >= wait && SAVE.n) { good = 0; up = now; go(-1, now); } } else good = 0; };
  frame = (f => function (now) { SAVE.tick(now); return f.apply(this, arguments); })(frame);
  GOV_feed = (f => function () { if (SAVE.n < SAVE.max && !GOV.d) return; return f.apply(this, arguments); })(GOV_feed);   // "Auto": the game's levels (distance, shadows off) only when all of this was not enough
  GFX_shadow = (f => function () { const s = moonL.shadow.mapSize, r = f.apply(this, arguments); if (SAVE.n >= 4 && s.x > 1024) { s.set(1024, 1024); if (moonL.shadow.map) { moonL.shadow.map.dispose(); moonL.shadow.map = null; } } return r; })(GFX_shadow);
}
