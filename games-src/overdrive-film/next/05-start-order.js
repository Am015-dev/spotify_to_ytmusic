/* START ORDER (28 Dec, owner's laptop: 129 s to the city). Every surface program is translated once, slowly (150 in 24.7 s). The game asked for about 290 of them and waited for all; the first picture of the city needs 75.
   Now: a picture never waits for a program. What is not ready yet is left out of this picture (or keeps its last look, if it was seen before), and behind the loading curtain trial pictures, which draw nothing,
   ask for exactly the programs of the first view. The curtain goes when nothing is missing any more. The rest follows two at a time while the player drives.
   Only on computers (phones start as before, the list is made for quality high) and where the browser can say "ready?" without waiting. ?late=0 = as before. The switch-over of the loader is at the end of 98-start.js */
const LATE = window.LATE = { on: LKG.on && !matchMedia('(pointer:coarse)').matches && new URLSearchParams(location.search).get('late') !== '0' && renderer.extensions.has('KHR_parallel_shader_compile'), soft: 0, trial: 0, miss: 0, left: 0, kept: 0, pics: 0, bg: [] };
if (LATE.on) {
  const R = renderer, P = R.info.programs, push = P.push, gate = p => { if (p.type !== 'ShaderMaterial') p.usedTimes++;   /* the menu's scene goes, its programs stay: the city wants 17 of them again */ const g = p.getUniforms; p.getUniforms = function () { if (LATE.trial || LATE.soft && !p.isReady()) { if (!p.isReady()) LATE.miss++; throw LATE; } return g.call(p); }; };
  P.forEach(gate); P.push = function (p) { gate(p); return push.call(this, p); };
  LATE.busy = () => { let n = 0; for (const p of P) if (!p.isReady()) n++; return n; };
  // what an object wore when it was last drawn: object -> material -> [program, its numbers]
  const worn = new WeakMap(), draw = R.renderBufferDirect;
  R.renderBufferDirect = function (cam, sc, geo, m, o) {
    if (!LATE.soft && !LATE.trial) return draw.apply(this, arguments);
    const q = R.properties.get(m); if (q.lateU) { q.uniforms = q.lateU; q.lateU = null; }
    let w = worn.get(o); const old = w && w.get(m);
    try { draw.apply(this, arguments); if (!old || old[0] !== q.currentProgram) { if (!w) worn.set(o, w = new WeakMap()); w.set(m, [q.currentProgram, q.uniforms]); } }
    catch (e) { if (e !== LATE) throw e; if (LATE.trial) return;
      if (!old || !old[0].program || old[0] === q.currentProgram) { LATE.left++; return; }
      const u = q.uniforms; LATE.kept++; q.currentProgram = old[0]; q.uniforms = old[1]; q.uniformsList = null; try { draw.apply(this, arguments); } catch (x) { if (x !== LATE) throw x; } q.lateU = u; q.__version = -1; }   // -1: the next picture looks again for the right program
  };
  // the city's picture and its shadows may leave things out; screen passes, reflections and small pictures of cars may not
  const main = composer.passes.find(p => p.scene === scene && p.camera === camera), mr = main.render;
  main.render = function () { if (!LATE.trial && !(state === 'roam' || LD.busy)) return mr.apply(this, arguments); const m0 = LATE.miss; LATE.soft++; try { return mr.apply(this, arguments); } finally { LATE.soft--; LATE.now = LATE.miss - m0; LATE.pics++; if (LATE.now) { R.shadowMap.needsUpdate = true; if (moonL.shadow) moonL.shadow.needsUpdate = true; } } };
  // a trial picture: the game does all it does for a picture, only the drawing is left out
  const proto = Object.getPrototypeOf(composer), pr = proto.render;
  proto.render = function () { if (this !== composer || !LATE.trial) return pr.apply(this, arguments); const rt = R.getRenderTarget(); main.render(R, this.writeBuffer, this.readBuffer, 0, false);
    const Q = []; LKG_passQ(Q); R.setRenderTarget(this.readBuffer); for (const o of Q) if (typeof o !== 'function') R.compile(o, camera, LKG.es || (LKG.es = new THREE.Scene())); R.setRenderTarget(rt); };
  // the city has a sun with shadows, the menu has none: every program was needed twice. Now the menu's sun counts as one with shadows too, with a shadow picture that lies nowhere, so nothing looks different
  if (SET.q === 'high' && !moonL.castShadow) { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; const s = moonL.shadow; moonL.castShadow = true; s.autoUpdate = s.needsUpdate = false; s.matrix.makeTranslation(1e6, 1e6, 1e6);
    hubEnter = (f => function () { s.autoUpdate = true; s.needsUpdate = true; return f.apply(this, arguments); })(hubEnter); }
}

/* the translation starts with the page, not with the city: 04-start-programs.js carries the texts of the programs the first pictures use, in the order of their first use (made by start-record.cjs from the running game).
   They are handed to the browser a few at a time; when the game asks for a program with the same text, letter by letter, it gets the finished one. Any other text goes the normal way, so an old list costs time, never a wrong picture.
   ?prep=0 = without */
if (LATE.on && SET.q === 'high' && typeof LATE_LIST === 'string' && new URLSearchParams(location.search).get('prep') !== '0' && window.DecompressionStream) (async () => {
  const gl = renderer.getContext(), G = Object.getPrototypeOf(gl), T = new Map(), src = new WeakMap(), sh = new WeakMap(), bind = new WeakMap(), alias = new WeakMap(), own = new WeakMap(), st = LATE.st = { list: 0, sent: 0, used: 0, other: 0 }; let early = [];
  // three's order of calls: createProgram, twice createShader + shaderSource + compileShader, attachShader, bindAttribLocation, linkProgram. Compiling waits until the link shows whether it is needed
  gl.shaderSource = (s, t) => { src.set(s, t); G.shaderSource.call(gl, s, t); }; gl.compileShader = s => { if (!src.has(s)) G.compileShader.call(gl, s); };
  gl.attachShader = (p, s) => { (sh.get(p) || sh.set(p, []).get(p)).push(s); G.attachShader.call(gl, p, s); }; gl.bindAttribLocation = (p, i, n) => { bind.set(p, (bind.get(p) || '') + i + n + ';'); G.bindAttribLocation.call(gl, p, i, n); };
  gl.linkProgram = p => { const s = sh.get(p) || [], k = s.map(x => src.get(x)).join('\0') + '\0' + (bind.get(p) || ''), e = (T.get(k) || []).shift();
    if (e) { if (!e.p) make(e); if (!e.taken) st.used++;   /* once per entry of the list: a program thrown away and asked for again is neither a hit nor an other */ e.taken = 1; alias.set(p, e.p); own.set(p, e); e.k = k; return; } st.other++; if (early) early.push(k); own.set(p, { p, k, taken: 1 }); for (const x of s) if (src.has(x)) G.compileShader.call(gl, x); G.linkProgram.call(gl, p); };
  gl.deleteProgram = p => { const e = p && own.get(p); if (e) { own.delete(p); (T.get(e.k) || T.set(e.k, []).get(e.k)).push(e); } else G.deleteProgram.call(gl, p); };   // thrown away by the game (each new reflection does it): kept for the next one with the same text
  for (const f of ['getProgramParameter', 'getProgramInfoLog', 'useProgram', 'getUniformLocation', 'getAttribLocation', 'getActiveUniform', 'getActiveAttrib', 'getUniformBlockIndex', 'uniformBlockBinding', 'validateProgram']) { const o = G[f]; gl[f] = function (p, a, b) { return o.call(gl, p && alias.get(p) || p, a, b); }; }
  const make = e => { const p = G.createProgram.call(gl); e.s.forEach((t, i) => { const s = G.createShader.call(gl, i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); G.shaderSource.call(gl, s, t); G.compileShader.call(gl, s); G.attachShader.call(gl, p, s); G.deleteShader.call(gl, s); });
    for (const b of e.b.split(';')) if (b) { const i = parseInt(b); G.bindAttribLocation.call(gl, p, i, b.slice(String(i).length)); } G.linkProgram.call(gl, p); e.p = p; st.sent++; };
  const done = e => G.getProgramParameter.call(gl, e.p, 0x91B1), [L, P] = JSON.parse(await new Response(new Blob([Uint8Array.from(atob(LATE_LIST), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  const text = r => { const o = []; for (let i = 0; i < r.length; i += 2) for (let j = 0; j < r[i + 1]; j++) o.push(L[r[i] + j]); return o.join('\n'); }, Q = P.map(([v, f, b]) => ({ s: [text(v), text(f)], b })); for (const e of Q) { const k = e.s.join('\0') + '\0' + e.b; (T.get(k) || T.set(k, []).get(k)).push(e); }
  // the menu asks for its programs before the list is unpacked (28 Dec: 52 of them were built twice, 9 s, and the test box called them "others"): cross them off
  for (const k of early) { const a = T.get(k) || [], i = a.findIndex(e => e.s && !e.taken); if (i >= 0) { a.splice(i, 1)[0].taken = 1; st.used++; st.other--; } } early = null;
  st.list = Q.length; let wait = [], i = 0; LATE.prep = () => i < Q.length || wait.length;
  const iv = setInterval(() => { wait = wait.filter(e => !done(e)); if (!LD.busy && state !== 'menu' && state !== 'roam') return;   /* a race on a circuit was chosen: its own programs first */ while (wait.length < 8 && i < Q.length) { const e = Q[i++]; if (!e.p && !e.taken) { make(e); wait.push(e); } } if (!LATE.prep()) clearInterval(iv); }, 30);
})().catch(e => console.warn('start list', e));
