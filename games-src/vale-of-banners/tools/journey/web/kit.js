// what map.html and scenes.html share: the models, the colours of the seasons, our own small groups
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const L = new GLTFLoader(), C = {}; export const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), S = T.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const DIR = n => /^hex_(river)/.test(n) ? 'tiles/rivers' : /^hex_road/.test(n) ? 'tiles/roads' : /^hex_coast/.test(n) ? 'tiles/coast' : /^hex_/.test(n) ? 'tiles/base' : /_(red|blue|green|yellow)$/.test(n) && /^building/.test(n) ? 'buildings/' + n.match(/_(\w+)$/)[1].split('_').pop() : /^(building|wall|fence)/.test(n) ? 'buildings/neutral' : /^(barrel|bucket|crate|flag|ladder|pallet|projectile|resource|sack|target|tent|trough|weaponrack|wheelbarrow|anchor|boat)/.test(n) ? 'decoration/props' : 'decoration/nature';
export const load = async n => C[n] = C[n] || (await L.loadAsync('kk/' + DIR(n) + '/' + n + '.gltf')).scene;
// one sheet of colours per season: only the greens change
const LOOK = { plain: null, spring: g => g ? [.215, .5, 1.02] : [.36, .42, 1.25], summer: g => g ? [.26, .46, .82] : [.385, .55, 1], autumn: g => g ? [.118, .52, 1.02] : [.055, .74, 1.3], frost: g => g ? [.56, .3, 1.62] : [.52, .2, 1.75] }, MAT = {};
let SHEET;
export function mat(look) {
  if (MAT[look]) return MAT[look]; const im = SHEET.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, k = new T.Color(), h = {};
  for (let i = 0; i < a.length; i += 4) { k.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255, S); k.getHSL(h, S); if (!LOOK[look] || h.h < .15 || h.h > .47 || h.s < .2) continue; const q = LOOK[look](h.h < .3); k.setHSL(q[0], q[1], Math.min(.95, h.l * q[2]), S); k.getRGB(h, S); a[i] = h.r * 255; a[i + 1] = h.g * 255; a[i + 2] = h.b * 255; }
  g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.flipY = SHEET.flipY; t.colorSpace = S; return MAT[look] = new T.MeshStandardMaterial({ map: t, roughness: 1 });
}
export const flat = c => new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1 });
export function sheep() { const g = new T.Group(), add = (geo, c, p, s) => { const m = new T.Mesh(geo, flat(c)); m.position.set(...p); if (s) m.scale.set(...s); m.castShadow = true; g.add(m); }; add(new T.IcosahedronGeometry(.17, 1), 0xfbf6ea, [0, .22, 0], [1.25, .95, .95]); add(new T.IcosahedronGeometry(.085, 1), 0x4a3b36, [.22, .28, 0], [1.1, 1.1, .9]); for (const q of [[-.1, .07], [.1, .07], [-.1, -.07], [.1, -.07]]) add(new T.CylinderGeometry(.025, .025, .14, 5), 0x4a3b36, [q[0], .07, q[1]]); return g; }
const LEAF = { spring: 0x6fae3a, summer: 0x4f9237, autumn: 0xc9812b, frost: 0xdfe9ee, plain: 0x5c9e38 };
export function oak(look) {   // a round tree, 1 high; the pack has only firs
  const g = new T.Group(), c = LEAF[look] || LEAF.plain, add = (geo, col, p, s) => { const m = new T.Mesh(geo, flat(col)); m.position.set(...p); if (s) m.scale.set(...s); m.castShadow = m.receiveShadow = true; g.add(m); };
  add(new T.CylinderGeometry(.05, .085, .44, 6), 0x7a4f2c, [0, .22, 0]); const L = (x, y, z, r) => add(new T.IcosahedronGeometry(r, 1), c, [x, y, z], [1, .88, 1]); L(0, .72, 0, .29); L(-.2, .55, .06, .2); L(.21, .57, .02, .2); L(.03, .52, .19, .17); return g;
}
export async function put(n, o) {   // a model or one of our own small groups
  let g; o = o || {};
  if (n === 'sheep') { g = new T.Group(); for (const q of [[-.45, .3, .4], [.3, .45, 2.6], [.1, -.25, 5.4], [-.3, -.5, .2]]) { const s = sheep(); s.position.set(q[0], 0, q[1]); s.rotation.y = q[2]; s.scale.setScalar(1.35); g.add(s); } for (const a of [0, 1, 2, 4, 5]) { const f = (await load('fence_wood_straight')).clone(); f.rotation.y = a * Math.PI / 3; g.add(f); } }
  else if (n === 'oaks') { g = new T.Group(); for (const [x, k] of [[-.86, 1.5], [-.5, 1.3], [-.1, 0], [.28, 1], [.6, .8], [.88, .6]]) if (k) { const t = oak(o.look); t.position.set(x, 0, .1); t.scale.setScalar(k * 1.1); g.add(t); } }   // five trees in a row, the oldest first, and a gap
  else if (n === 'young') { g = new T.Group(); for (const [x, z] of [[-.35, 0], [.35, .1]]) { const t = oak(o.look); t.position.set(x, 0, z); t.scale.setScalar(.7); g.add(t); } const f = (await load('flag_red')).clone(); f.position.set(0, 0, .5); f.scale.setScalar(1.6); g.add(f); }
  else if (n === 'oak') g = oak(o.look);
  else g = (await load(n)).clone(true);
  if (/^building_(home|market|tavern|blacksmith|church|watermill|windmill|well|lumbermill|barracks)|^tent/.test(n)) g.scale.setScalar(1.6); if (/^building_tower/.test(n)) g.scale.setScalar(1.25);
  g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material.map) { SHEET = SHEET || m.material.map; m.material = mat(o.look || 'summer'); } } });
  g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.r || 0; g.scale.multiplyScalar(o.s || 1); return g;
}
