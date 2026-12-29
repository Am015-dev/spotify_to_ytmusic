// node bake-world.js <out.bin>: the street of world.js as plain numbers for bake.cpp
global.window = global; const L = require('./world.js'), LV = global.LIVE, w = LV.world(null);
// mean colour of each surface as surf.js paints it (LIVE.means in the page; again when surf.js changes)
const MEAN = { concrete: [.201, .184, .16], brick: [.064, .036, .027], plaster: [.289, .263, .216], paint: [.145, .139, .136], rust: [.148, .055, .015], asphalt: [.119, .117, .111], glass: [.017, .019, .021], emit: [.276, .276, .276], redbrick: [.298, .125, .066], slabs: [.194, .184, .164], shutter: [.201, .198, .194], room: [.243, .212, .187], far: [.045, .036, .032] };
const o = []; let n = 0; for (const m of w.meshes) { if (/far|mark|train|alt1/.test(m.name) || m.lod) continue; for (let i = 0; i < m.idx.length; i += 3) { const v = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], a = v[0], k = LV.LAYERS[m.layer[a]], own = m.uv2[a * 2] >= 0; let c = MEAN[k], e = [0, 1, 2].map(j => m.emit[a * 3 + j]);
  // seen and given are two numbers: the lens would cut off a lamp as bright as it must be to light 20 m of street. The white corner of the layer emit is a plain lamp, the rest letters
  const lamp = k === 'emit' && m.uv[a * 2] < .01 && m.uv[a * 2 + 1] < .01; if (lamp) c = [1, 1, 1]; const top = Math.max(...e), g = k === 'far' ? 1 : lamp ? (top > 20 ? 11 : 1.5) : k === 'emit' ? 7 : 2.4;
  for (const j of v) o.push(m.pos[j * 3], m.pos[j * 3 + 1], m.pos[j * 3 + 2], Math.abs(m.uv2[j * 2]), m.uv2[j * 2 + 1]); o.push(...e.map((q, j) => q * c[j] * g), ...c.map((q, j) => Math.min(.85, q * m.tint[a * 3 + j])), own ? 1 : 0); n++; } }
for (const c of w.charts) o.push(...c.o, ...c.U, ...c.V, ...c.n, c.x, c.y, c.w, c.h);
const h = Buffer.alloc(16); h.writeUInt32LE(n, 0); h.writeUInt32LE(w.atlas, 4); h.writeUInt32LE(w.charts.length, 8); h.writeFloatLE(w.len, 12); require('fs').writeFileSync(process.argv[2], Buffer.concat([h, Buffer.from(new Float32Array(o).buffer)]));
