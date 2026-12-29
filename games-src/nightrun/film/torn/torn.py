# The inside of a wing that was torn off, made in Blender (bpy 5.3, no pictures, no foreign data): rib with holes, two spars bent at the break, stringers, hoses, skin peeled outwards; dark corners baked by Cycles.
# <venv>/bin/python torn.py avenue-torn-data.js      space: x 0..1 along the chord (front to back), y -.5..+.5 through the wing, z = metres out of the break. avenue-parts.js stretches it over the real section of each foe.
import bpy, bmesh, math, random, sys, base64, json
import numpy as np
from mathutils import Vector, noise
random.seed(5); R = random.uniform; CH = 3.4; TH = .62      # drawn at the size of a mean wing, so bevels and shade are right; stored in units of the section
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; parts = []
PAINT, SHELL, TRIM, DARK, HOSE, BURNT, EMBER = 0, 1, 2, 3, 9, 10, 11
def obj(name, bm, mat, bevel=0, solid=0):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o['mat'] = mat
    if solid: m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = solid; m.offset = 0
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 1; m.limit_method = 'ANGLE'
    parts.append(o); return o
def prof(x): return .5 * TH * (max(0, 1 - ((x / CH - .42) / .60) ** 2)) ** .5 + .03     # half thickness of the wing at x
# rib: closes the wing a hand's breadth behind the break, with lightening holes cut as dark dished rings
bm = bmesh.new(); N = 26; top = [bm.verts.new((CH * i / N, prof(CH * i / N) * .92, -.16)) for i in range(N + 1)]; bot = [bm.verts.new((CH * i / N, -prof(CH * i / N) * .92, -.16)) for i in range(N + 1)]
for i in range(N): bm.faces.new((top[i], top[i + 1], bot[i + 1], bot[i]))
obj('rib', bm, DARK, solid=.03)
for x in (.62, 1.05, 1.5, 1.95, 2.4): 
    bpy.ops.mesh.primitive_torus_add(major_radius=min(.16, prof(x) * .55), minor_radius=.024, major_segments=9, minor_segments=3, location=(x, 0, -.13)); o = bpy.context.object; o['mat'] = SHELL; parts.append(o)
# two spars: I beams, bent up or down where they broke
for x0, l, bend in ((.95, .95, .34), (2.15, .62, -.26)):
    h = prof(x0) * .80
    for y0, w, t in ((h, .20, .035), (-h, .20, .035), (0, .035, 2 * h)):
        bm = bmesh.new(); n = 5; ring = []
        for i in range(n + 1):
            z = -.3 + (l + .3) * i / n; k = max(0, z / l); yy = y0 + bend * k * k + .02 * R(-1, 1) * k; e = l * .10 * R(0, 1) if i == n else 0; xx = x0 + .10 * k * k
            ring.append([bm.verts.new((xx + sx * w / 2, yy + sy * t / 2 * (1 - .15 * k), z - e * (1 + sx * .6 + sy * .5))) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        for a, b in zip(ring, ring[1:]):
            for j in range(4): bm.faces.new((a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]))
        bm.faces.new(ring[-1]); obj('spar', bm, TRIM)
def tube(pts, r, mat, seg=6):
    bm = bmesh.new(); rings = []
    for i, p in enumerate(pts):
        d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized(); u = d.cross(Vector((0, 1, .01))).normalized(); v = d.cross(u); rings.append([bm.verts.new(Vector(p) + (u * math.cos(a) + v * math.sin(a)) * r) for a in (k * math.tau / seg for k in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for j in range(seg): bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    bm.faces.new(rings[-1]); obj('tube', bm, mat)
for i in range(7):      # stringers under the skin, snapped at different lengths
    x = .35 + i * .40; s = 1 if i % 2 else -1; l = R(.18, .55); tube([(x + .04 * k * R(-1, 1), s * prof(x) * .78 + s * .16 * (k / 4) ** 2, -.25 + (l + .25) * k / 4) for k in range(5)], .022, SHELL, 4)
for i in range(6):      # hoses and cable, hanging
    x = .7 + i * .36 + R(-.1, .1); l = R(.5, 1.05); dx = R(-.3, .3); tube([(x + dx * (k / 7) ** 2, R(-.03, .03) - .55 * l * (k / 7) ** 2.2, -.2 + (l + .2) * k / 7 * (1 - .25 * (k / 7) ** 2)) for k in range(8)], R(.014, .03), HOSE, 4)
# skin: strips between tears, each peels away from the wing, curls, its end in teeth
for s in (1, -1):
    x = 0.02
    while x < CH - .06:
        w = min(R(.22, .62), CH - x); l = R(.18, .62); curl = R(.15, .95) * s; tw = R(-.5, .5); bm = bmesh.new(); nu, nv = 3, 4; g = []
        for j in range(nv + 1):
            k = j / nv; row = []
            for i in range(nu + 1):
                u = i / nu; tooth = l * (.55 + .45 * noise.noise(Vector((x * 9 + u * 7, s * 3.1, 1.7))) + (.25 if i % 2 else -.1)); wd = w * (1 - .35 * k) ; X = x + w / 2 + (u - .5) * wd; z = -.12 + (tooth + .12) * k; a = curl * k * 1.7
                row.append(bm.verts.new((X + tw * .12 * k * k, s * prof(min(X, CH)) + tooth * math.sin(a) * .55 * k + .025 * noise.noise(Vector((X * 6, z * 6, s))), z * (.55 + .45 * math.cos(a)))))
            g.append(row)
        for a, b in zip(g, g[1:]):
            for i in range(nu): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
        obj('skin', bm, BURNT if R(0, 1) < .55 else PAINT, solid=.022); x += w * .96
for o in parts:         # to plain meshes
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    o.select_set(False); me = o.data; a = me.attributes.new('m', 'INT', 'FACE'); a.data.foreach_set('value', [o['mat']] * len(me.polygons))
    for v in me.vertices: v.co = o.matrix_world @ v.co
    o.matrix_world.identity()
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .55; bpy.ops.object.modifier_apply(modifier='d'); me = o.data
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth_by_angle(angle=.7) if hasattr(bpy.ops.object, 'shade_smooth_by_angle') else None
col = me.color_attributes.new('ao', 'BYTE_COLOR', 'CORNER'); me.color_attributes.active_color = col
if not sc.world: sc.world = bpy.data.worlds.new('w')
sc.world.light_settings.distance = .6; mat = bpy.data.materials.new('x'); me.materials.clear(); me.materials.append(mat); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
M = [d.value for d in me.attributes['m'].data]; ao = [d.color[0] for d in me.color_attributes['ao'].data]; cn = me.corner_normals; key = {}; V = []; I = []
for p in me.polygons:
    for li in p.loop_indices:
        c = me.vertices[me.loops[li].vertex_index].co; n = cn[li].vector; mt = M[p.index]
        q = (round(c.x / CH * 8000), round(c.y / TH * 8000), round(c.z * 8000), round(n.x * 100), round(n.y * 100), round(n.z * 100), mt, round(min(1, ao[li] ** .8) * 200)); 
        if q not in key: key[q] = len(V); V.append(q)
        I.append(key[q])
V = np.array(V); raw = np.array([len(V), len(I)], 'u4').tobytes() + V[:, :3].T.astype('i2').tobytes() + np.array(I, 'u2').tobytes() + V[:, 3:6].T.astype('i1').tobytes() + V[:, 6:].T.astype('u1').tobytes()
open(sys.argv[-1], 'w').write('/* the inside of a torn wing, made by film/torn/torn.py in Blender */window.TORNWING="' + base64.b64encode(raw).decode() + '";\n')
print('corners', len(V), 'triangles', len(I) // 3, 'bytes', len(raw), 'shade', min(ao), sum(ao) / len(ao))
