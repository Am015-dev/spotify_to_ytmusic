/* one cause at a time, on the module as it was on 28 Dec (commit 4c3bbf45): BUILD=<build with the old module> node cull-same.cjs phone city two swap=hook+type */
const H = "R.info.update(c, mode, 1); } } b.apply(this, arguments); };";
module.exports = {
  /* the game's memory saver may no longer take the module's hook away */
  hook: [[H, H + " { const mine = o.onAfterRender; Object.defineProperty(o, 'onAfterRender', { configurable: true, get: () => mine, set() { } }); }"]],
  /* the module hears of it when the memory saver makes 32 bit indices 16 bit */
  type: [["  /* ---- the list of sets ---- */", "  MEMF_q = (f => function (g) { const r = f(g), C = CELLS.get(g), A = g.index && g.index.array; if (C && A) { C.size = A.BYTES_PER_ELEMENT; C.type = C.size === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; } return r; })(MEMF_q);\n  /* ---- the list of sets ---- */"]],
  /* the runs after the first are drawn only when the first really was drawn (not left out by 04-start-programs.js) */
  left: [["o.onBeforeRender = function () { a.apply(this, arguments);", "o.onBeforeRender = function () { a.apply(this, arguments); S.left = LATE.left;"], ["if (n) { if (multi)", "if (n && S.left === LATE.left) { if (multi)"]],
  /* boxes of 36 vertices stay whole while sorting, as 60-ladder.js reads them */
  block: [["    ord.sort((a, b) => key[a] - key[b] || a - b);", "    if (!ix && P.count % 36 === 0) for (let t = 0; t < n; t++) key[t] = key[t - t % 12];\n    ord.sort((a, b) => key[a] - key[b] || a - b);"]],
  /* only looks: a fingerprint of the boxes that 60-ladder.js noted, whatever their order */
  boxes: [["const LAD_BOX = [];", "const LAD_BOX = []; FILM.boxes = () => { const k = b => [b.x, b.z, b.r].map(v => v.toFixed(1)).join(); return LAD_BOX.map(k).sort(); };"]],
  /* for the NEW module: puts the owner's fault back (only the first field of a mesh is drawn); the watchman must notice */
  fault: [["for (let i = 0; i < S.k; i++) { PART.start", "for (let i = 0; i < 1; i++) { PART.start"]],
  /* only looks: which sets have another index size than the module believes */
  show: [["  /* ---- the kept shadow ---- */", "  Q.bad = () => { const o = {}; let n = 0; for (const S of SETS) if (S.C && S.o.geometry.index) { n++; const A = S.o.geometry.index, w = A.array ? A.array.BYTES_PER_ELEMENT : 0, k = S.C.size + ' bytes believed, ' + (w || 'freed'); o[k] = (o[k] || 0) + 1; } return { indexed: n, all: SETS.filter(S => S.C).length, ...o }; };\n  /* ---- the kept shadow ---- */"]],
};
