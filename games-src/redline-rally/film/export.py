"""The six cars for the page: python export.py <work> <out cars.bin>. File: u32 length of the JSON head, head, then per part 16 bytes a vertex (int16 x y z /256 u, int8 normal, u8 kind, u8 r g b, u8 roughness, 2 spare) and u16 index."""
import sys, os, json, struct; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import noise
import numpy as np
sc = reset(); head, blob = [], b''; dg = None
FLAT = {'iron': ('#7d8387', .35, 0), 'chrome': ('#c3c8cc', .16, 0), 'dark': ('#0d0d10', .5, 0), 'tyre': ('#0f0f11', .6, 0), 'visor': ('#101014', .08, 0), 'screen': ('#5d7d84', .1, 0), 'plate': ('#efe8d8', .4, 0), 'ink': ('#120d18', .5, 0), 'tail': ('#ff1a08', .3, 1), 'head': ('#ffe9c4', .3, 2)}
for i in range(6):
    T = TEAM[i]; c = car(i, live=True); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); FLAT.update({f'paint{i}': (T['hex'], .27, 0), f'two{i}': (T['two'], .3, 0), f'hel{i}': (T['hel'], .22, 0), f'suit{i}': ('#2b2a33', .8, 0)}); parts = []
    for group in ([o for o in c['root'].children if o not in c['wheels']], *[[w] for w in c['wheels']]):
        seen, V0, I0 = {}, [], []
        for o in group:
            e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); M = o.matrix_world.copy() if o not in c['wheels'] else Matrix(); N3 = M.to_3x3(); nor = me.corner_normals
            for t in me.loop_triangles:
                col, ro, kind = FLAT[me.materials[t.material_index].name.split('.')[0]]
                for li in t.loops:
                    p = M @ me.vertices[me.loops[li].vertex_index].co; n = (N3 @ nor[li].vector).normalized(); q = hexc(col)[:3]; rr = ro
                    if kind == 0 and o not in c['wheels']:   # the mud of the traced cars, once a point
                        d = max(0, min(1, (noise.fractal(p * 4.5, 1, 2, 4) + .25) * 1.6)) * max(0, min(1, (.75 - p.z) / .5)); q = tuple(a * (1 - .9 * d) + b * .9 * d for a, b in zip(q, (.055, .036, .022))); rr = min(1, ro + .4 * d)
                    k = struct.pack('<hhhbbbBBBBBBB', *(round(max(-32767, min(32767, w / U * 256))) for w in (p.x, p.z, -p.y)), *(round(w * 127) for w in (n.x, n.z, -n.y)), kind, *(round(w ** (1 / 2.2) * 255) for w in q), round(rr * 255), 0, 0)
                    if k not in seen: seen[k] = len(V0); V0.append(k)
                    I0.append(seen[k])
        parts.append([len(blob), len(V0), len(blob) + 16 * len(V0), len(I0)]); blob += b''.join(V0) + struct.pack(f'<{len(I0)}H', *I0); blob += b'\0' * (-len(blob) % 4)
    head.append(dict(parts=parts, W=c['W'], wr=c['wr'], tail=c['tail'], head=c['head'], no=T['no'])); print(T['no'], [p[3] // 3 for p in parts])
j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2], 'wb').write(struct.pack('<I', len(j)) + j + blob); print('bytes', len(j) + len(blob))
