/* FRAMES: how many points the 3D picture has. HUD and menus are not touched.
     A computer with a mouse always keeps the window's own points.
     A phone (owner, 28 Dec: "Very bad resolution even on iPhone 17", it was 281 x 612) draws 1.9 points for each point of the page, edges smoothed: 764 x 1661 (2 would pass 350 MB). A weaker one starts at 1.4. Nobody goes below 1.25.
     A smaller picture is enlarged by an edge-keeping filter inside the game's own last pass (no extra pass).
     Slower than 45 pictures a second: FILM.save gives up other things first, one step every half second (see below); on a phone the size is the very last step.
     ?frames=0       off, as before          ?frames=.6 .. 1   another size, to compare
     FILM.frames.k   may be changed while the game runs. Two players on one screen, garage and menus stay at full size. */
{
  const q = new URLSearchParams(location.search).get('frames'), MOUSE = matchMedia('(pointer:fine)').matches, CARD = PB_gpu(), PHONE = !MOUSE, STRONG = PHONE ? /Apple/i.test(CARD) && (navigator.hardwareConcurrency || 0) >= 4 /* six cores; Safari may round the number down */ : /NVIDIA|GeForce|RTX|Radeon (RX|Pro W)|Apple M/i.test(CARD), want = q === null ? MOUSE || STRONG ? 1 : .75 : +q;
  /* a computer with a mouse gets every point (owner, 28 Dec: "horrible resolution": 1565 x 876 points stretched over 2560 x 1432). Only when the game's own control has gone down does the picture shrink there.
     A strong graphics card may also draw the full size of a large screen */
  if (MOUSE && STRONG) window.__BUD = 5.2e6;
  if (MOUSE && store.get('mho_film_gov', 0) !== 2) { store.set('mho_film_gov', 2); GOV.s = 1; GOV.d = 0; if (GOV.on) GOV_apply(1); }   // quality saved while the picture loop ran twice
  /* both of the game's own controls begin by making the picture coarser (28 Dec, owner's laptop: 2048 x 1146 on a screen of 2560 x 1432), and with quality "high" the second one then waits for a size the first never reaches: nothing else was given up at 15 pictures a second */
  if (MOUSE) { GOV_S.length = 1; const s = GOV.s; GOV.s = 1; Object.defineProperty(DRES, 's', { get: () => 1, set() { } }); if (GOV.on && s !== 1) GOV_apply(1); resize(); }
  /* every touch device started at the game's lowest level (GOV_touchBoot: size .7, level 3), quality "low" allowed one point for a point of the page, and a steady 30 pictures a second counted as "leave it alone": no way up again */
  if (PHONE) { window.__PR = SET.res === 'std' ? 1.5 : 1.9; GOV_S.length = 1; Object.defineProperty(DRES, 's', { get: () => 1, set() { } }); GOV.s = 1; GOV.d = STRONG ? 2 : 3;
    if (!store.get('mho_film_ph', 0)) { store.set('mho_film_ph', 1); if (SET.qm === 'low' || SET.qm !== 'auto' && SET.q === 'low') { SET.qm = 'auto'; saveSet(); GOV_set(true); } }   // a "low" kept from earlier is thrown away once
    applyQuality = (f => function () { const r = f.apply(this, arguments); for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== 2) { t.samples = 2; t.dispose(); } return r; })(applyQuality);
    if (GOV.on) GOV_apply(1); else applyQuality();
    /* memory: two samples a point (four: 32 MB more, hardly seen at three screen points for two of ours); glow is off at quality "low", its eleven pictures shrink to nothing; the second buffer only ever gets finished squares and needs no depth */
    const bs = bloom.setSize; let big = true; bloom.setSize = function (w, h) { big = bloom.enabled; return big ? bs.call(this, w, h) : bs.call(this, 8, 8); };
    composer.render = (f => function () { const A = composer.renderTarget1, B = composer.renderTarget2, two = typeof SP_S !== 'undefined' && SP_S.on; if (bloom.enabled && !big) bloom.setSize(B.width, B.height);
      if (A.depthBuffer === !two) { A.depthBuffer = A.stencilBuffer = two; if (!two && A.depthTexture) { A.depthTexture.dispose(); A.depthTexture = null; } A.dispose(); } return f.apply(this, arguments); })(composer.render); }
  if (STRONG) resize();
  if (PHONE) { const st = document.createElement('style'); st.textContent = 'html body.touch #touch#touch :is(#tB,#tN,#tD){font-size:13px!important;letter-spacing:0!important}'; document.head.appendChild(st); }   // BOOST and BRAKE stood over the edge of their circles
  if (want > 0) {
    const F = FILM.frames = { k: clamp(want, .5, 1), now: 1, least: () => Math.min(1, (PHONE ? 1.25 : .6) / renderer.getPixelRatio()) }, PT = new Float32Array([1]), src = { value: new THREE.Vector2(1, 1) }, amt = { value: PHONE ? 2 : 0 };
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
${PHONE ? `  /* phone at full size: two samples a point leave fine steps where bright meets dark. Along the edge (never across it) the picture is taken again, half a point to both sides; surfaces without an edge stay as they are */
  float frL(vec3 c){return sqrt(dot(c,vec3(.3,.59,.11)));}
  vec3 frAA(vec2 uv){vec2 px=1./uFrS;vec3 m=frT(uv);float M=frL(m),a=frL(frT(uv+px*vec2(-.5,-.5))),b=frL(frT(uv+px*vec2(.5,-.5))),c=frL(frT(uv+px*vec2(-.5,.5))),d=frL(frT(uv+px*.5)),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
    if(hi-lo<max(.03,hi*.09))return m/max(1.-max(m.r,max(m.g,m.b)),1e-3);
    vec2 t=vec2((c+d)-(a+b),(a+c)-(b+d));t=clamp(t/(min(abs(t.x),abs(t.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*px;
    vec3 A=.5*(frT(uv+t*(1./3.-.5))+frT(uv+t*(2./3.-.5))),B=A*.5+.25*(frT(uv-t*.5)+frT(uv+t*.5));float l=frL(B);if(l<lo||l>hi)B=A;return B/max(1.-max(B.r,max(B.g,B.b)),1e-3);}
` : ''}  void main(){`).replace(probe, `col/=float(TAPS);}\n    { float fk=uFrA*(1.-smoothstep(.0004,.006,k*length(d)));if(fk>0.)col=max(col+(${PHONE ? '(uFrA>1.5?frAA(vUv):frUp(vUv))' : 'frUp(vUv)'}-texture2D(tDiffuse,vUv).rgb)*${PHONE ? 'min(fk,1.)' : 'fk'},0.); }`);
    m.needsUpdate = true;
    const size = k => { const pr = renderer.getPixelRatio(); composer._pixelRatio = pr * k; composer.setSize(innerWidth, innerHeight); bloom.resolution.set(innerWidth * pr * k / 2, innerHeight * pr * k / 2); SPRSCALE.value = innerHeight * pr * k * .5 / Math.tan(THREE.MathUtils.degToRad(34)); PT[0] = k; F.now = k; amt.value = k < .999 ? 1 : PHONE ? 2 : 0; src.value.set(Math.floor(composer.renderTarget1.width), Math.floor(composer.renderTarget1.height)); };
    /* never under .6 points for a point of the page, on a phone 1.25 */
    const goal = () => (typeof SP_S !== 'undefined' && SP_S.on) || !(state === 'roam' || state === 'race' || state === 'countdown') ? 1 : Math.min(1, Math.max(F.k, q !== null ? 0 : F.least()));
    /* the game compares sizes before it renews its buffers: show it the ones it knows, then put ours back only if it renewed them */
    resize = (f => function () { const k = F.now, re = RZ.re; if (k !== 1) composer._pixelRatio = renderer.getPixelRatio(); const r = f.apply(this, arguments);
      if (k !== 1) { if (RZ.re !== re) size(k); else { composer._pixelRatio = renderer.getPixelRatio() * k; SPRSCALE.value *= k; } } return r; })(resize);
    composer.render = (f => function () { const k = goal(); if (k !== F.now || src.value.x < 2 || PHONE && src.value.x !== Math.floor(composer.renderTarget1.width)) size(k); return f.apply(this, arguments); })(composer.render);
  }
}
/* SAVE: what is given up when it is slow, in this order; every step only changes a number, no program is built, no stop
     1 river mirror half the size, every second picture   2 half the steps of haze and sun rays   3 dark corners from 5 looks instead of 12   4 sun shadow 1024 instead of 2048 (races have none: left out there)   5 far things under about 8 points
     then, phones only: the size, from 1.9 points for each point of the page down to 1.25 in steps of .14; it is also the first thing to come back
     A steady 30 a second may be the phone's own limit (iOS saving power): then steps cannot help. If all five changed nothing, everything is given back, the full size too (cap)
     FILM.save.n the step now    FILM.save.hold = 0..5 fixes it (?save=)    FILM.save.log what happened */
const SAVE = FILM.save = { n: 0, max: 5, hold: +(new URLSearchParams(location.search).get('save') ?? -1), log: [], ms: 0 };
{ const FR = matchMedia('(pointer:fine)').matches ? null : FILM.frames, kLow = () => FR.k <= FR.least() + .001;
  let last = 0, t = 0, n = 0, top = 0, low = 1e9, good = 0, wait = 5000, up = -1e9, was = '', same = 0;
  const go = (d, now) => { if (FR && (d > 0 ? SAVE.n >= SAVE.max : FR.k < 1)) { const k = clamp(FR.k - Math.sign(d) * .075, FR.least(), 1); if (k !== FR.k) { FR.k = k; SAVE.log.push([Math.round(now), SAVE.n, +SAVE.ms.toFixed(1), state, k]); if (SAVE.log.length > 40) SAVE.log.shift(); } return; } let k = clamp(SAVE.n + d, 0, SAVE.max); if (k === 4 && (state !== 'roam' || !renderer.shadowMap.enabled)) k += Math.sign(d); if (k === SAVE.n) return; SAVE.n = k; SAVE.log.push([Math.round(now), k, +SAVE.ms.toFixed(1), state]); if (SAVE.log.length > 40) SAVE.log.shift(); if (state === 'roam') GFX.t = 0; };
  SAVE.tick = now => {
    const d = now - last; last = now; if (d <= 0) return; if (SAVE.hold >= 0) { SAVE.n = SAVE.hold; return; }
    if (paused || document.hidden || LD.on || LD.busy || !(state === 'roam' || state === 'race') || d > 400) { t = d > 400 && was === state ? 0 : -500; n = top = 0; low = 1e9; was = state; return; }   // half a second to settle after a start; one long stop is not slowness
    was = state; if (t < 0) { t = Math.min(0, t + d); return; } t += d; n++; top = Math.max(top, d); low = Math.min(low, d); if (t < 500 || n < 4) return;
    SAVE.ms = (t - top) / (n - 1); const even = !!FR && Math.abs(SAVE.ms - 33.3) < 1.5 && top - low < 5; t = n = top = 0; low = 1e9;   // without the longest one
    if (SAVE.cap) { if (even || SAVE.ms > 25 && SAVE.ms < 36) return; SAVE.cap = false; if (SAVE.ms >= 36) SAVE.noCap = true; }   // it was slowness after all: not concluded a second time
    if (even && SAVE.n >= SAVE.max) { if (!SAVE.noCap && ++same > 2) { SAVE.cap = true; SAVE.n = same = 0; FR.k = 1; SAVE.log.push([Math.round(now), 0, +SAVE.ms.toFixed(1), 'cap']); } return; } same = 0;
    if (SAVE.ms > 1000 / 45) { good = 0; if (now - up < 12000) { wait = Math.min(80000, wait * 2); up = -1e9; } go(SAVE.ms > 33 ? 2 : 1, now); }
    else if (SAVE.ms < 18.5) { if ((good += 500) >= wait && (SAVE.n || FR && FR.k < 1)) { good = 0; up = now; go(-1, now); } } else good = 0; };
  frame = (f => function (now) { SAVE.tick(now); return f.apply(this, arguments); })(frame);
  GOV_feed = (f => function () { if (FR) { if (SAVE.n < SAVE.max || !kLow() || SAVE.ms < 22 && GOV.d <= 2) { GOV.good = 0; if (SAVE.n || FR.k < 1 || GOV.d <= 2) return; } } else if (SAVE.n < SAVE.max && !GOV.d) return; return f.apply(this, arguments); })(GOV_feed);   // "Auto": the game's levels (distance, shadows off) only when all of this was not enough
  GFX_shadow = (f => function () { const s = moonL.shadow.mapSize, r = f.apply(this, arguments); if (SAVE.n >= 4 && s.x > 1024) { s.set(1024, 1024); if (moonL.shadow.map) { moonL.shadow.map.dispose(); moonL.shadow.map = null; } } return r; })(GFX_shadow);
}
