/* Nightrun live, light. LIVE.light(gl, world): loads what bake.cpp worked out once (light.webp, light-way.webp, air.webp), gives { sum, way, air, cubes }.
   mirrors.webp (bake-blender.py cubes): what a shiny thing sees every 40 m, fifteen times six sides (bake-mirrors.js); ?cubes=live = drawn at the start by draw.js instead, without the wet road. */
(function () {
  const L = window.LIVE;
  const pic = async f => { const r = await fetch(f, { priority: 'low' }); if (!r.ok) throw Error(f + ' ' + r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
  const set = (gl, t, min, mag = min, s = gl.CLAMP_TO_EDGE) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(t, gl.TEXTURE_WRAP_S, s); gl.texParameteri(t, gl.TEXTURE_WRAP_T, s); };
  L.NX = 18; L.NY = 28;
  const canvas = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  L.airOf = async (world, dir) => {
    // seven blocks beside each other: six directions and their mean (for the haze)
    const c = await pic(dir + 'air.webp'), nz = Math.round(world.len / 3), cv = canvas(c.width, c.height), x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, { NX, NY } = L, W = NX * 7, o = new Uint8Array(W * NY * nz * 3);
    if (c.width !== NX * 6 || c.height !== NY * nz) throw Error('air.webp does not fit this street: bake again');
    for (let r = 0; r < NY * nz; r++) for (let i = 0; i < NX; i++) for (let k = 0; k < 3; k++) { let m = 0; for (let j = 0; j < 6; j++) { const v = d[(r * c.width + j * NX + i) * 4 + k]; o[(r * W + j * NX + i) * 3 + k] = v; m += (v / 255) ** 3; } o[(r * W + 6 * NX + i) * 3 + k] = Math.cbrt(m / 6) * 255 + .5; }
    return o; };
  L.light = async (gl, world, dir = '', rest = () => 0) => {
    const [a, b, mirrors] = await Promise.all([...['light.webp', 'light-way.webp'].map(f => pic(dir + f)), new URLSearchParams(location.search).get('cubes') === 'live' ? null : pic(dir + 'mirrors.webp')]), nz = Math.round(world.len / 3), flat = i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, i); set(gl, gl.TEXTURE_2D, gl.LINEAR); return t; };
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const o = world.air || await L.airOf(world, dir), { NX, NY } = L, W = NX * 7;
    await rest(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.activeTexture(gl.TEXTURE0);
    const air = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, air); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, W, NY, nz, 0, gl.RGB, gl.UNSIGNED_BYTE, o); set(gl, gl.TEXTURE_3D, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
    // the mean light at a place, for the page (which cube, how open the lens is)
    const at = p => { const t = Math.floor(p[2] / world.len), l = [p[0], p[1], p[2] - t * world.len]; const i = Math.max(0, Math.min(NX - 1, Math.round((l[0] + 17) / 2))), j = Math.max(0, Math.min(NY - 1, Math.round((p[1] - .6) / 2))), z = Math.floor(l[2] / 3), q = ((z * NY + j) * W + 6 * NX + i) * 3; return [0, 1, 2].map(k => (o[q + k] / 255) ** 3 * 24); };
    // sides of the mirror pictures as numbers: range 24, third root
    let sides = null; if (mirrors) { const n = mirrors.width / 6, q = canvas(mirrors.width, mirrors.height), g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(mirrors, 0, 0); sides = { n, of: (i, k) => { const p = g.getImageData(k * n, i * n, n, n).data, o = new Float32Array(n * n * 3); for (let j = 0; j < o.length; j++) o[j] = (p[(j / 3 | 0) * 4 + j % 3] / 255) ** 3 * 24; return o; } }; }
    const two = []; for (const i of [a, b]) { await rest(); gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); two.push(flat(i)); }
    return { sum: two[0], way: two[1], air, at, sides, cubes: [] };
  };
})();
