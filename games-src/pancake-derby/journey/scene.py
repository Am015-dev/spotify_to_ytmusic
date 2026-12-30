"""scene.py scans out tall|wide|dishes sun|night samples scale: the map of the journey as ONE Blender scene (no words in it): breakfast table, kitchen, market, night fair, along the road of map.json.
Seen from above at a slant without perspective, so a place of the map is a place of the picture: 100 points of the map are 1 unit. dishes: what a won stop adds, one small picture each.
Run: <venv with bpy>/bin/python journey/scene.py ...; then journey/pack.py puts day and night together. The scans are CC0, see SOURCES.md."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, sys, os, json, math, random, numpy as np
from mathutils import Matrix, Vector
D = os.path.dirname(os.path.abspath(__file__)); SC, OUT, LY, LT, SPP, K = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), float(sys.argv[6])
NIGHT = LT == 'night'; EL = math.radians(8 if LY.startswith('stage') else 14 if LY == 'things' else 50); SI, CO = math.sin(EL), math.cos(EL); random.seed(4); TAU = 2 * math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
at = lambda x, y, z=0: Vector((x / 100, -y / 100 / SI, z))   # a point of the map, on the ground
hexc = lambda h: tuple(((h >> s & 255) / 255) ** 2.2 for s in (16, 8, 0))
# ---- paint
MATS = {}
def mat(h, rough=.5, glow=0, coat=0, grain=.12, metal=0):
    k = (h, rough, glow, coat, grain, metal)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; c = hexc(h); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat
    if glow: p.inputs['Emission Color'].default_value = (*c, 1); p.inputs['Emission Strength'].default_value = glow
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 9; t.inputs['Detail'].default_value = 6; g = n.new('ShaderNodeNewGeometry'); l.new(g.outputs['Position'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements   # nothing is one flat colour: wear in clouds, a little relief
    e[0].position, e[1].position = .32, .68; e[0].color = (*[v * (1 - 2.6 * grain) for v in c], 1); e[1].color = (*[min(1, v * (1 + grain) + .02 * grain) for v in c], 1); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
    b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .02; t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 40; l.new(g.outputs['Position'], t2.inputs['Vector']); l.new(t2.outputs[0], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal']); MATS[k] = m; return m
def ground(name, size, tone=1., rough=None, tint=(1, 1, 1), turn=0):   # a scanned floor
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3; mp.inputs['Rotation'].default_value = (0, 0, turn); l.new(g.outputs['Position'], mp.inputs[0]); T = {}
    for s in ('diff', 'nor', 'rough'): t = T[s] = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{SC}/{name}_{s}.jpg'); t.image.colorspace_settings.name = 'sRGB' if s == 'diff' else 'Non-Color'; l.new(mp.outputs[0], t.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*[tone * v for v in tint], 1); x.clamp_result = False; l.new(T['diff'].outputs[0], x.inputs[6]); l.new(x.outputs[2], p.inputs['Base Color'])
    nm = n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = 1.2; l.new(T['nor'].outputs[0], nm.inputs[1]); l.new(nm.outputs[0], p.inputs['Normal']); l.new(T['rough'].outputs[0], p.inputs['Roughness']); return m
def cloth(a, b, cell):   # squares in two colours
    m = bpy.data.materials.new('cloth'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; uv = n.new('ShaderNodeUVMap'); w = n.new('ShaderNodeTexChecker'); w.inputs['Scale'].default_value = cell; w.inputs[1].default_value = (*hexc(a), 1); w.inputs[2].default_value = (*hexc(b), 1); l.new(uv.outputs[0], w.inputs[0]); l.new(w.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .9; b = n.new('ShaderNodeBump'); b.inputs['Distance'].default_value = .01; b.inputs['Strength'].default_value = .5; v = n.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value = 120; l.new(uv.outputs[0], v.inputs['Vector']); l.new(v.outputs[0], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal']); return m
# ---- shapes. Every thing is drawn round (0, 0, 0) and put down with M
M = Matrix()
def obj(V, F, m, smooth=True, uv=None, bevel=0):
    me = bpy.data.meshes.new('o'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(m); me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    if uv: u = me.uv_layers.new(); [setattr(u.data[i], 'uv', uv[lp.vertex_index]) for i, lp in enumerate(me.loops)]
    o = bpy.data.objects.new('o', me); o.matrix_world = M; col.objects.link(o)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o
def lathe(P, m, p=(0, 0, 0), n=40, wob=0, sx=1, sy=1):   # P: (radius, height) from below
    V = [(p[0] + sx * r * (1 + wob * math.sin(3 * k / n * TAU + 1)) * math.cos(k / n * TAU), p[1] + sy * r * (1 + wob * math.sin(3 * k / n * TAU + 1)) * math.sin(k / n * TAU), p[2] + z) for r, z in P for k in range(n)]; return obj(V, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(P) - 1) for k in range(n)], m)
def box(x, y, z, w, d, h, m, bevel=.012, rot=0, tilt=0):   # middle of its foot
    q = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X'); V = [q @ Vector((a * w / 2, b * d / 2, c * h)) for a in (-1, 1) for b in (-1, 1) for c in (0, 1)]; return obj(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False, bevel=min(bevel, .3 * min(w, d, h)))
def ball(x, y, z, r, m, flat=1): return lathe([(r * math.sin(a), -r * flat * math.cos(a)) for a in [k / 14 * math.pi for k in range(15)]], m, (x, y, z), 22)
def rod(a, b, r, m, n=10):
    a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y').to_matrix(); L = (b - a).length; V = [a + q @ Vector((r * math.cos(k / n * TAU), r * math.sin(k / n * TAU), z)) for z in (0, L) for k in range(n)]; return obj(V, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n, 2 * n))], m)
def wire(P, r, m): [rod(a, b, r, m, 8) for a, b in zip(P, P[1:])]
cream, white, red, teal, gold, dark = 0xf3e6c8, 0xefe9dc, 0xc4301c, 0x17807a, 0xf2b01e, 0x2a1a12; WOOD, WOOD2 = 0x9a6233, 0x6d4122
# ---- things of the breakfast
def disc(r, h, e=.03): return [(0, 0), (r - e, 0), (r, e), (r, h - e), (r - e, h), (0, h)]
def plate(r=.3, c=white): lathe([(0, .02), (r * .55, .012), (r * .62, .02), (r, .055), (r + .01, .064), (r, .07), (r * .62, .038), (0, .034)], mat(c, .18, coat=.6, grain=.04))
def cake(z, r, c=0xe0a24c, dx=0): lathe([(0, z), (r - .03, z), (r, z + .03), (r, z + .05), (r - .03, z + .078), (r * .7, z + .085), (0, z + .085)], mat(0xf0cc84, .8), (dx, 0, 0), wob=.02); lathe([(0, z + .088), (r - .05, z + .084), (r - .02, z + .076)], mat(c, .7, grain=.25), (dx, 0, 0), wob=.02)
def stack(n=5, top='butter', c=0xb8651f):
    plate(.32)
    for i in range(n): cake(.04 + i * .085, .235, c, random.uniform(-.018, .018))
    z = .04 + n * .085; s = mat(0xa84a08, .06, coat=1, grain=.05); lathe([(0, z + .012), (.13, z + .012), (.16, z + .002), (.15, z - .004)], s, wob=.14)
    for a in (.4, 2.2, 3.9, 5.2): rod((.2 * math.cos(a), .2 * math.sin(a), z), (.242 * math.cos(a), .242 * math.sin(a), z - .16 - .06 * math.sin(3 * a)), .022, s)
    berries(top, z + .02) if top != 'butter' else box(0, 0, z + .01, .12, .11, .055, mat(0xffe07a, .35, coat=.3, grain=.04), .02, .5)
def berries(c, z=0, n=7, r=.045):
    for i in range(n): a = i * 2.4; q = .034 * math.sqrt(i) * 1.7; ball(q * math.cos(a), q * math.sin(a), z + r * .8 + (.03 if i < 2 else 0), r, mat(c, .3, coat=.4))
def cup(c=teal, full=0x3a1c0c): plate(.21, c); lathe([(0, .05), (.09, .05), (.13, .12), (.15, .25), (.158, .255), (.15, .26), (.135, .23), (0, .225)], mat(c, .2, coat=.7, grain=.05)); lathe([(.137, .228), (0, .231)], mat(full, .15)); wire([(.14, 0, .22), (.21, 0, .21), (.215, 0, .14), (.135, 0, .11)], .017, mat(c, .2, coat=.7, grain=.05))
def jar(c=0xb01224, lid=red): lathe([(0, 0), (.13, 0), (.15, .03), (.15, .25), (.125, .29), (0, .29)], mat(c, .08, coat=1, grain=.2)); lathe([(0, .285), (.148, .285), (.155, .30), (.15, .35), (0, .358)], mat(lid, .5)); box(0, -.142, .09, .16, .03, .11, mat(cream, .8))
def jug(c=white): lathe([(0, 0), (.12, 0), (.155, .08), (.13, .24), (.115, .32), (.14, .38), (.13, .385), (.10, .32), (0, .30)], mat(c, .2, coat=.6, grain=.05)); lathe([(0, .33), (.108, .33)], mat(0xfff8ea, .3)); wire([(.12, 0, .33), (.22, 0, .30), (.22, 0, .17), (.145, 0, .12)], .018, mat(c, .2, coat=.6, grain=.05))
def pot(c=0x3f6ea8): lathe([(0, 0), (.13, 0), (.21, .08), (.215, .19), (.14, .29), (.10, .30), (.09, .33), (0, .35)], mat(c, .15, coat=.9, grain=.06)); ball(0, 0, .37, .032, mat(gold, .3, metal=.7)); rod((.18, 0, .13), (.34, 0, .27), .034, mat(c, .15, coat=.9, grain=.06)); wire([(-.17, 0, .25), (-.30, 0, .23), (-.30, 0, .10), (-.19, 0, .07)], .02, mat(c, .15, coat=.9, grain=.06))
def egg(c=0x5b8fc9): lathe([(0, 0), (.09, 0), (.04, .035), (.04, .06), (.10, .13), (.105, .135), (.08, .10)], mat(c, .2, coat=.7)); lathe([(.092 * math.sin(a), .19 - .125 * math.cos(a) * (1.1 if a > 1.57 else .85)) for a in [k / 14 * math.pi for k in range(15)]], mat(0xe2b184, .6))
def toast(): [box((i - 1.5) * .085, 0, .05, .045, .30, .29, mat(0xc07a34, .85, grain=.3), .03) for i in range(4)]; wire([(-.2, -.13, .03), (.2, -.13, .03)], .012, mat(0xcfd2d6, .2, metal=1)); wire([(-.2, .13, .03), (.2, .13, .03)], .012, mat(0xcfd2d6, .2, metal=1)); [wire([(x, -.13, .03), (x, -.10, .22), (x, .10, .22), (x, .13, .03)], .01, mat(0xcfd2d6, .2, metal=1)) for x in (-.17, -.085, 0, .085, .17)]
def fruit(cs=(0xf39a1c, 0xd2322a, 0x86ac2c), c=0xd9c9a4):
    lathe([(0, 0), (.10, 0), (.12, .03), (.24, .13), (.29, .19), (.30, .195), (.27, .17), (0, .10)], mat(c, .35, coat=.4))
    for i in range(9): a = i * 2.4; q = .062 * math.sqrt(i) * 1.15; ball(q * math.cos(a), q * math.sin(a), .20 + (.05 if i < 4 else 0), .078, mat(cs[i % len(cs)], .4, coat=.3))
def butter(): box(0, 0, 0, .40, .26, .03, mat(white, .2, coat=.6, grain=.04), .015); box(-.03, 0, .03, .24, .13, .11, mat(0xffdc6e, .4, grain=.05), .02); box(.115, 0, .03, .03, .13, .10, mat(0xffe690, .4, grain=.05), .01, .0, .25)
def honey(): lathe([(0, 0), (.13, 0), (.18, .07), (.18, .19), (.12, .27), (.14, .29), (.10, .29), (0, .26)], mat(0xd98a12, .08, coat=1, grain=.25)); rod((0, 0, .2), (.13, -.02, .52), .016, mat(WOOD, .6)); [ball(.098 + .012 * k, -.015, .44 + .028 * k, .042, mat(WOOD, .6), .45) for k in range(3)]
def mill(c=WOOD2): lathe([(0, 0), (.10, 0), (.10, .05), (.06, .11), (.085, .22), (.05, .30), (.085, .34), (.085, .40), (0, .44)], mat(c, .3, coat=.6, grain=.2)); ball(0, 0, .46, .03, mat(gold, .25, metal=.8))
def bowl(c=0x5fa3b0, inn=0xf1d9a0): lathe([(0, 0), (.12, 0), (.24, .12), (.28, .22), (.29, .225), (.26, .19), (0, .16)], mat(c, .2, coat=.7, grain=.05)); lathe([(0, .185), (.255, .185)], mat(inn, .4, coat=.3), wob=.02); rod((.05, .02, .19), (.27, .10, .46), .018, mat(WOOD, .6))
def cutlery():
    s = mat(0xcfd2d6, .18, metal=1); [rod((x, -.18, .02), (x, .08, .02), .014, s) for x in (-.06, .06)]; [rod((-.06 + q, .07, .02), (-.06 + q, .2, .025), .008, s) for q in (-.025, 0, .025)]; box(.06, .14, .012, .04, .16, .012, s, .006)
def sugar(): plate(.17, 0x8fb8c9); [box(x, y, z, .075, .075, .075, mat(0xfffaf0, .8, grain=.03), .012, r) for x, y, z, r in ((-.05, 0, .04, .3), (.05, .02, .04, .9), (0, -.07, .04, .1), (0, 0, .115, .6))]
def bottle(c=0xf4f1ea): lathe([(0, 0), (.09, 0), (.10, .02), (.10, .24), (.045, .34), (.045, .40), (.052, .41), (0, .42)], mat(c, .1, coat=.9, grain=.03)); lathe([(0, .40), (.058, .40), (.058, .445), (0, .45)], mat(red, .5))
# ---- the kitchen
def pan(): i = mat(0x26262a, .35, metal=.6); lathe([(0, .02), (.25, .02), (.30, .09), (.31, .095), (.29, .07), (.24, .04), (0, .04)], i); rod((.29, 0, .08), (.62, 0, .13), .028, mat(dark, .5)); cake(.045, .2)
def kettle(c=red): lathe([(0, 0), (.2, 0), (.24, .05), (.22, .18), (.13, .29), (0, .31)], mat(c, .15, coat=1, grain=.05)); ball(0, 0, .33, .035, mat(dark, .4)); rod((.17, 0, .14), (.33, 0, .30), .03, mat(c, .15, coat=1, grain=.05)); wire([(-.14, 0, .28), (-.12, 0, .44), (.12, 0, .44), (.14, 0, .28)], .02, mat(dark, .4))
def stove():
    w = mat(0xe9dfc8, .25, coat=.5, grain=.08); box(0, 0, 0, 1.0, .62, .62, w, .04); box(0, -.315, .10, .74, .03, .34, mat(0x2b2422, .15, coat=.8), .02); rod((-.32, -.36, .50), (.32, -.36, .50), .018, mat(0xcfd2d6, .2, metal=1)); [ball(-.36 + .18 * i, -.32, .56, .026, mat(red, .3, coat=.6)) for i in range(5)]
    [lathe([(.10, 0), (.13, 0), (.13, .03), (.10, .03)], mat(0x1d1c1e, .5), (x, .02, .62)) for x in (-.25, .25)]; lathe([(0, .65), (.19, .65), (.20, .68), (.20, .90), (.215, .905), (.18, .90), (.17, .86), (0, .85)], mat(0xb5702c, .25, metal=.9), (-.25, .02, 0)); [ball(-.25 + .06 * a, .02 + .05 * b, .87, .05, mat(0xf0d9a0, .5)) for a, b in ((-1, 0), (1, .4), (0, -1), (0, 1))]
    global M; q = M; M = M @ Matrix.Translation((.25, .02, .65)) @ Matrix.Scale(.85, 4); kettle(teal); M = q
def sack(c=0xd8c49a): lathe([(0, 0), (.17, 0), (.22, .06), (.21, .26), (.12, .34), (.15, .41), (.10, .40), (0, .36)], mat(c, .95, grain=.2), wob=.05)
def pin(): lathe([(0, -.24), (.06, -.24), (.065, -.22), (.065, .22), (.06, .24), (0, .24)], mat(0xc98d4e, .5, grain=.25)).matrix_world = M @ Matrix.Translation((0, 0, .07)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'); [rod((s * .24, 0, .07), (s * .36, 0, .07), .026, mat(red, .4, coat=.4)) for s in (-1, 1)]
def shelf():
    w = mat(WOOD, .6, grain=.3); box(0, 0, 0, 1.1, .34, .05, w); box(0, 0, .42, 1.1, .34, .05, w); [box(s * .53, 0, 0, .05, .34, .90, w) for s in (-1, 1)]; box(0, 0, .86, 1.16, .38, .05, w); global M; q = M
    for i, (f, z) in enumerate(((jar, .05), (lambda: jar(0xd98a12, teal), .05), (lambda: jar(0x4a2a80, gold), .05), (lambda: mill(), .47), (lambda: cup(0xc4301c), .47), (lambda: jug(0x5b8fc9), .47))): M = q @ Matrix.Translation((-.34 + .34 * (i % 3), -.03, z)) @ Matrix.Scale(.86, 4); f()
    M = q
def whisk(): bowl(); s = mat(0xcfd2d6, .2, metal=1); rod((-.05, 0, .2), (-.22, .06, .5), .014, s)
def sill(): pass
# ---- the market
def stall(a=red, goods=(0xf39a1c, 0x86ac2c, 0xd2322a)):
    w = mat(WOOD, .65, grain=.3); box(0, -.05, 0, 1.1, .46, .36, w, .02); [box(-.44 + .22 * i, -.285, .02, .20, .02, .32, mat((WOOD2, WOOD)[i % 2], .7, grain=.3), .01) for i in range(5)]; [rod((x, y, 0), (x, y, 1.0 if y > 0 else .88), .025, mat(cream, .6)) for x in (-.54, .54) for y in (-.27, .27)]
    n = 8; W_ = 1.3 / n
    for i in range(n): x = -.65 + W_ * i; m = mat((a, cream)[i % 2], .8, grain=.1); obj([(x, .32, 1.02), (x + W_, .32, 1.02), (x + W_, -.02, .99), (x, -.02, .99), (x + W_, -.40, .84), (x, -.40, .84), (x + W_, -.42, .73), (x + W_ * .5, -.425, .69), (x, -.42, .73)], [(0, 3, 2, 1), (3, 5, 4, 2), (5, 8, 7, 6, 4)], m)
    for j, c in enumerate(goods):
        x = -.36 + .36 * j; box(x, -.10, .36, .32, .30, .07, mat(WOOD2, .7, grain=.3), .01); [ball(x - .10 + .10 * (k % 3), -.18 + .09 * (k // 3), .46 + .02 * (k % 2), .055, mat(c, .4, coat=.3)) for k in range(9)]
def crate(c=0xd2322a): w = mat(0xb98448, .75, grain=.3); [box(0, s * .17, .02 + .09 * k, .46, .02, .07, w, .006) for s in (-1, 1) for k in range(2)]; [box(s * .22, 0, .02 + .09 * k, .02, .34, .07, w, .006) for s in (-1, 1) for k in range(2)]; box(0, 0, 0, .44, .33, .06, w); [ball(-.15 + .10 * (k % 4), -.11 + .11 * (k // 4), .17 + .03 * ((k * 7) % 3) / 2, .062, mat(c, .4, coat=.3)) for k in range(12)]
def barrel(): lathe([(0, 0), (.17, 0), (.21, .14), (.22, .24), (.21, .34), (.17, .47), (.15, .47), (.15, .43), (0, .43)], mat(0x8a5329, .6, grain=.35)); [lathe([(r, z), (r + .008, z + .005), (r + .008, z + .04), (r, z + .045)], mat(0x4a4a4e, .4, metal=.8)) for r, z in ((.198, .09), (.206, .34))]
def cheese(): c = mat(0xf0bb3a, .5, grain=.12); lathe(disc(.22, .16), c); lathe(disc(.17, .13), mat(0xd9502a, .4, coat=.3), (.02, .02, .162)); box(-.20, -.24, 0, .16, .12, .12, c, .02, .5)
def basket(c=0xcfa15c): lathe([(0, 0), (.15, 0), (.20, .16), (.215, .17), (.19, .15), (0, .12)], mat(c, .9, grain=.35)); [ball(.07 * math.cos(a) * 1.3, .07 * math.sin(a) * 1.3, .18, .075, mat(0xecd3ae, .6)) for a in (0, 1.3, 2.6, 3.9, 5.2)]; wire([(.2 * math.cos(a), 0, .16 + .24 * math.sin(a)) for a in [k / 10 * math.pi for k in range(11)]], .014, mat(c, .9, grain=.35))
def cart(): w = mat(teal, .5, grain=.2); box(0, 0, .22, .8, .40, .05, w); [box(0, s * .2, .27, .8, .03, .13, w) for s in (-1, 1)]; [wire([(x + .17 * math.cos(a), -.25, .17 + .17 * math.sin(a)) for a in [k / 20 * TAU for k in range(21)]], .02, mat(WOOD2, .6)) for x in (-.22, .22)]; [rod((x + .16 * math.cos(a), -.25, .17 + .16 * math.sin(a)), (x - .16 * math.cos(a), -.25, .17 - .16 * math.sin(a)), .01, mat(WOOD2, .6)) for x in (-.22, .22) for a in (0, .8, 1.57, 2.36)]; [rod((.4, s * .15, .26), (.68, s * .15, .34), .016, mat(WOOD2, .6)) for s in (-1, 1)]; [ball(-.28 + .14 * (k % 5), -.08 + .15 * (k // 5), .34, .085, mat((0xe88a1a, 0xd9701a)[k % 2], .6), .8) for k in range(10)]
def lampost(): i = mat(0x2a2c30, .4, metal=.7); lathe([(0, 0), (.09, 0), (.05, .06), (.028, .12), (.022, 1.0), (.05, 1.02), (0, 1.03)], i); box(0, 0, 1.03, .13, .13, .19, mat(0xffc766, .4, glow=14 if NIGHT else .6)); lathe([(.12, 1.22), (.0, 1.34)], i); LAMPS.append(M @ Vector((0, -.12, 1.0)))
# ---- the fair
def tent(a=red, b=cream, r=.42, h=.52, k=1.):
    n = 16
    for i in range(n): u, v = i / n * TAU, (i + 1) / n * TAU; m = mat((a, b)[i % 2], .8, glow=.22 if NIGHT else 0, grain=.1); c = lambda q, w, z: (q * math.cos(w), q * math.sin(w), z); obj([c(r, u, 0), c(r, v, 0), c(r, v, h), c(r, u, h), c(r * 1.14, u, h - .03), c(r * 1.14, v, h - .03), c(r * .42, v, h + .30), c(r * .42, u, h + .30), (0, 0, h + .62)], [(0, 1, 2, 3), (4, 5, 6, 7), (7, 6, 8)], m)
    rod((0, 0, h + .60), (0, 0, h + .84), .012, mat(cream, .5)); obj([(0, 0, h + .83), (.2, 0, h + .77), (0, 0, h + .70)], [(0, 1, 2)], mat(gold, .7)); box(0, -r * .99, 0, r * .5, .03, h * .8, mat(0x2a0f12, .9, glow=0), .01)
def wheel():
    i = mat(0xd8d2c4, .4, coat=.4); R, z = .72, .95; ring = [(R * math.cos(k / 40 * TAU), 0, z + R * math.sin(k / 40 * TAU)) for k in range(41)]
    for y in (-.10, .10): wire([(p[0], y, p[2]) for p in ring], .018, i); [rod((0, y, z), (R * math.cos(k / 10 * TAU), y, z + R * math.sin(k / 10 * TAU)), .009, i) for k in range(10)]; [rod((s * .36, y * 2.2, 0), (0, y * 1.4, z), .028, mat(red, .5)) for s in (-1, 1)]
    ball(0, -.12, z, .07, mat(gold, .3, glow=3 if NIGHT else 0))
    for k in range(10): a = k / 10 * TAU; x, q = R * math.cos(a), z + R * math.sin(a); lathe([(0, -.17), (.075, -.16), (.10, -.06), (.095, -.05), (0, -.07)], mat((red, teal, gold, 0x6f2a94, 0x86ac2c)[k % 5], .4, coat=.5), (x, 0, q)); rod((x, 0, q), (x, 0, q - .06), .01, i)
    for k in range(20): a = k / 20 * TAU + .15; ball(R * math.cos(a), -.125, z + R * math.sin(a), .022, mat(0xffd27a, .4, glow=22 if NIGHT else .5))
def merry():
    lathe(disc(.52, .08), mat(0xb5301c, .5, coat=.3)); lathe(disc(.08, .7), mat(gold, .3, metal=.6)); n = 14; c = lambda q, w, z: (q * math.cos(w), q * math.sin(w), z)
    for i in range(n): u, v = i / n * TAU, (i + 1) / n * TAU; obj([c(.56, u, .70), c(.56, v, .70), (0, 0, 1.0), c(.56, u, .60), c(.56, v, .60)], [(0, 1, 2), (3, 4, 1, 0)], mat((teal, cream)[i % 2], .7, glow=.25 if NIGHT else 0)); ball(.565 * math.cos(u), .565 * math.sin(u), .60, .02, mat(0xffd27a, .4, glow=20 if NIGHT else .5))
    for i in range(6): a = i / 6 * TAU + .3; x, y = .4 * math.cos(a), .4 * math.sin(a); rod((x, y, .08), (x, y, .66), .012, mat(gold, .3, metal=.6)); global M; q = M; M = M @ Matrix.Translation((x, y, .22 + .08 * (i % 2))) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(.55, 4); cake(-.04, .22, (0x4f74e8, 0x86b41e, 0xf0505f, 0xf5b912, 0x9a50d8, 0xb8651f)[i]); M = q
def lantern(c=0xf0503a): rod((0, 0, 0), (0, 0, .62), .016, mat(WOOD2, .6)); rod((0, 0, .6), (.16, -.02, .66), .012, mat(WOOD2, .6)); ball(.16, -.02, .50, .105, mat(c, .7, glow=4.5 if NIGHT else .15), .85); LAMPS.append(M @ Vector((.16, -.2, .5)))
def stand(): box(0, 0, 0, .55, .34, .42, mat(red, .5, coat=.3), .02); box(0, -.175, .08, .36, .02, .24, mat(cream, .7)); [rod((s * .24, 0, .42), (s * .24, 0, .84), .015, mat(cream, .5)) for s in (-1, 1)]; [ball(-.18 + .09 * (k % 5), -.08 + .08 * (k // 5), .46 + .03 * (k % 2), .06, mat(0xfff0c0, .8)) for k in range(15)]; [obj([(x, -.24, .80), (x + .12, -.24, .80), (x + .12, .2, .92), (x, .2, .92)], [(0, 1, 2, 3)], mat((red, cream)[i % 2], .8, glow=.2 if NIGHT else 0)) for i, x in enumerate([-.3 + .12 * k for k in range(5)])]
def bush(): [ball(random.uniform(-.16, .16), random.uniform(-.08, .08), .10 + .05 * k / 3, random.uniform(.11, .16), mat((0x3f6b2c, 0x4f7d33)[k % 2], .95, grain=.35)) for k in range(5)]
def arch():   # the last finish
    [lathe(disc(.055, 1.0), mat(red, .4, coat=.4), (s * .55, 0, 0)) for s in (-1, 1)]; [ball(s * .55, 0, 1.06, .085, mat(gold, .25, metal=.8, glow=.6 if NIGHT else 0)) for s in (-1, 1)]
    for i in range(12):
        for j in range(3): x = -.5 + i / 12; obj([(x, 0, .74 + .075 * j), (x + 1 / 12, 0, .74 + .075 * j), (x + 1 / 12, 0, .815 + .075 * j), (x, 0, .815 + .075 * j)], [(0, 1, 2, 3)], mat((0x1b1512, cream)[(i + j) % 2], .8, glow=.12 if NIGHT else 0))
def garland(a, b, z=.95, n=11):   # bulbs on a wire between two poles
    A, B = Vector(a), Vector(b); P = [A.lerp(B, k / n) + Vector((0, 0, z - .30 * (1 - (2 * k / n - 1) ** 2))) for k in range(n + 1)]; w = mat(0x201a18, .6); wire(P, .007, w); [rod(p, p + Vector((0, 0, z + .03)), .022, mat(WOOD2, .6)) for p in (A, B)]
    for k, p in enumerate(P[1:-1]): ball(p.x, p.y, p.z - .04, .034, mat((0xffc766, 0xff8a5a, 0xffe9a8, 0x9fe0c8)[k % 4], .4, glow=16 if NIGHT else .8))
LAMPS = []
def lights():
    def sun(d, half, c, e): L = bpy.data.lights.new('s', 'SUN'); L.energy = e; L.color = c; L.angle = 2 * half; o = bpy.data.objects.new('s', L); o.matrix_world = Vector(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(); col.objects.link(o)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    if NIGHT: sun((.5, .5, .8), .06, (.42, .56, 1), .55); bg.inputs[0].default_value = (.10, .14, .34, 1); bg.inputs[1].default_value = .42
    else: sun((-.62, -.55 if LY.startswith('stage') else .30, .62), .035, (1, .74, .46), 4.6); sun((.5, -.4, .8), .5, (.72, .82, 1), .5); bg.inputs[0].default_value = (.44, .40, .42, 1); bg.inputs[1].default_value = .55
    if NIGHT:
        for p in LAMPS: L = bpy.data.lights.new('p', 'POINT'); L.energy = 26; L.color = (1, .62, .28); L.shadow_soft_size = .1; o = bpy.data.objects.new('p', L); o.location = p; col.objects.link(o)
def camera(x0, y0, w, h):   # looks at the middle of the wanted piece of the map
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = w / 100; c.clip_end = 300; o = bpy.data.objects.new('c', c); col.objects.link(o); sc.camera = o; q = at(x0 + w / 2, y0 + h / 2) + Vector((0, -CO, SI)) * 80; o.matrix_world = Matrix(((1, 0, 0, q.x), (0, SI, -CO, q.y), (0, CO, SI, q.z), (0, 0, 0, 1))); sc.render.resolution_x, sc.render.resolution_y = round(w * K), round(h * K)
def shoot(name, clear=False):
    r = sc.render; r.engine = 'CYCLES'; y = sc.cycles; y.device = 'CPU'; y.samples = SPP; y.use_adaptive_sampling = True; y.adaptive_threshold = .04; y.use_denoising = True; y.max_bounces = 4; y.sample_clamp_indirect = 3; y.caustics_reflective = y.caustics_refractive = False; r.film_transparent = clear; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if clear else 'RGB'; r.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
# ---- what a won stop adds to the long breakfast, in the order of the stops
DISH = [stack, lambda: cup(teal), lambda: jar(0xb01224), toast, honey, lambda: egg(), butter, lambda: whisk(), lambda: kettle(red), pan, fruit, cheese, lambda: basket(), lambda: pot(), lambda: crate(0x6f2a94), lambda: jug(0xe9b7c0), sugar, lambda: stack(6, 0x27408f), lambda: fruit((0xd2322a, 0xe8475a, 0xf0a0a8), 0x5b8fc9), lambda: stack(9, 0xd2322a, 0xe8a018)]
def bell(): plate(.30); g = mat(0xeef6f4, .03, grain=.01); g.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .94; g.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.12; lathe([(.25, .06), (.25, .22), (.19, .37), (.09, .44), (0, .455)], g); ball(0, 0, .49, .042, mat(gold, .25, metal=.8)); lathe([(.245, .06), (.265, .06), (.265, .085), (.245, .085)], mat(gold, .3, metal=.8))
def drop(): lathe([(0, 0), (.13, .02), (.17, .09), (.13, .17), (.05, .27), (0, .33)], mat(0xffb000, .06, coat=1, glow=.12, grain=.05))
def camera_(): box(0, 0, 0, .52, .22, .32, mat(0x8a5a24, .4, coat=.4), .04); box(0, 0, .32, .20, .16, .07, mat(0x2a1a12, .4), .02); [obj([(0, 0, 0)], [], mat(dark))]; global M; q = M; M = M @ Matrix.Translation((0, -.10, .16)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); lathe([(0, 0), (.125, 0), (.125, .10), (.10, .11), (0, .09)], mat(0xd9d2c2, .25, metal=.8)); lathe([(0, .10), (.09, .105)], mat(0x16303a, .03, coat=1)); M = q; box(.18, -.115, .25, .06, .02, .04, mat(gold, .3, metal=.7))
def napkin(): obj([(.26 * a * (1 - .15 * abs(b)), .02 * math.sin(a * 7 + b * 5), .2 + .2 * b) for b in (-1, -.5, 0, .5, 1) for a in (-1, -.6, -.2, .2, .6, 1)], [(i * 6 + k, i * 6 + k + 1, i * 6 + k + 7, i * 6 + k + 6) for i in range(4) for k in range(5)], cloth(0xc4301c, 0xf3e6c8, 8), uv=[((a + 1) / 2, (b + 1) / 2) for b in (-1, -.5, 0, .5, 1) for a in (-1, -.6, -.2, .2, .6, 1)])
def bun(): lathe([(0, 0), (.19, .01), (.24, .08), (.20, .18), (.10, .24), (0, .25)], mat(0xc98435, .5, coat=.35, grain=.3), wob=.03); [ball(.11 * math.cos(a), .11 * math.sin(a) - .03, .215, .013, mat(cream, .6)) for a in (.3, 1.4, 2.7, 3.9, 5.1)]
if LY.startswith('stage'):   # the places of the story, seen from the height of an egg: floor, things at the back, a wall or the sky
    n = LY[6:]; S_ = []; WD = 6.4
    def go(f, x, y, k=1., r=0): global M; M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Scale(k, 4); f(); M = Matrix()
    fl = {'table': lambda: ground('wood', 3.2, 1.25, tint=(1, .93, .9), turn=1.571), 'kitchen': lambda: ground('tile', 2.4, 1.15, tint=(1.05, 1, .92)), 'market': lambda: ground('cobble', 2.6, 1., tint=(1.08, 1, .9))}.get(n, lambda: ground('grass', 2.6, .9, tint=(.75, 1.05, .6)))()
    box(0, 0, -.5, 14, 14, .5, fl)
    if n in ('table', 'kitchen'):
        box(0, 4.6, -3, 14, .2, 9, mat(0x8fa58c if n == 'table' else 0xb9a27e, .9, grain=.12)); [box(x, 4.45, .9, 1.7, .12, 1.9, mat(cream, .6)) for x in ((-1.9,) if n == 'table' else (1.7,))]; [box(x + s * .4, 4.36, 1.0, .7, .1, 1.7, mat(0xffe9b8, .3, glow=2.2)) for x in ((-1.9,) if n == 'table' else (1.7,)) for s in (-1, 1)]
    for a in {'table': [(lambda: stack(9), -2.3, 1.7, 1.7), (pot, 2.2, 1.6, 1.8), (toast, -1.0, 2.6, 1.6), (fruit, 1.0, 2.7, 1.8), (jug, -2.75, .6, 1.5), (jar, 2.75, .7, 1.5), (honey, .1, 3.2, 1.5), (cup, 1.8, .9, 1.2)],
              'kitchen': [(stove, -1.9, 2.5, 1.6), (shelf, 1.8, 3.6, 1.5), (stove, -.1, 2.9, 1.5), (sack, 2.6, 1.6, 1.7), (lambda: bowl(), -2.7, .9, 1.4), (mill, 1.7, 1.6, 1.6), (kettle, 2.8, .6, 1.3)],
              'market': [(stall, -1.8, 2.5, 1.5), (lambda: stall(teal, (0xf0d9a0, 0x6f2a94, 0xf39a1c)), 1.7, 3.0, 1.5), (lampost, 0, 3.2, 1.8), (barrel, -2.8, 1.0, 1.5), (lambda: crate(0xf39a1c), 2.6, 1.2, 1.5), (cheese, 1.6, 1.4, 1.3), (basket, -1.7, 1.0, 1.3)],
              }.get(n, [(wheel, -1.9, 3.4, 1.6), (tent, 1.9, 3.2, 1.6), (merry, .2, 4.2, 1.5), (lambda: tent(teal), 3.0, 4.6, 1.6), (stand, -3.0, 2.2, 1.5), (lantern, -2.6, 1.1, 1.6), (lambda: lantern(0xf2b01e), 2.4, 1.3, 1.6), (bush, 3.0, 1.2, 1.6), (arch, .2, 2.9, 1.5)]): go(*a)
    if n in ('fair', 'dawn'): garland((-3.2, 1.9, 0), (3.2, 1.9, 0), 2.1, 17)
    if n == 'dawn':   # the long breakfast in the first light
        box(0, 1.5, .42, 5.4, .75, .07, cloth(0xb7402c, 0xecd9b4, 9)); [box(s * 2.5, 1.5, 0, .1, .6, .42, mat(WOOD, .6)) for s in (-1, 1)]; q = M
        for i, f in enumerate((lambda: stack(4), pot, fruit, lambda: stack(6, 0x27408f), jug, honey, lambda: stack(3), cup)): M = Matrix.Translation((-2.35 + i * .67, 1.42, .49)) @ Matrix.Scale(1.05, 4); f()
        M = q
    lights(); bg = sc.world.node_tree.nodes['Background']
    if n == 'market': bg.inputs[0].default_value = (.95, .55, .30, 1); bg.inputs[1].default_value = .7
    if n == 'dawn': bg.inputs[0].default_value = (1, .56, .42, 1); bg.inputs[1].default_value = .75
    camera(0, 0, 10, 10); c = sc.camera; c.data.ortho_scale = 6.0; c.matrix_world.translation = Vector((0, 0, 1.36)) + Vector((0, -CO, SI)) * 60; sc.render.resolution_x, sc.render.resolution_y = round(720 * K), round(440 * K); shoot(LY); sys.exit()
if LY == 'things': DISH = [bell, drop, cup, napkin, bun, camera_]
if LY in ('dishes', 'things'):
    lights(); camera(0, 0, 10, 10)
    for i, f in enumerate(DISH):
        for o in [o for o in col.objects if o.type == 'MESH']: bpy.data.objects.remove(o)
        random.seed(i); f(); s = 1.5 if i == 19 else 1.
        c = sc.camera; c.data.ortho_scale = .80 * s; q = Vector((0, 0, .17 * s)) + Vector((0, -CO, SI)) * 80; c.matrix_world.translation = q; sc.render.resolution_x = sc.render.resolution_y = round(80 * K); shoot('dish-%d' % i if LY == 'dishes' else 'thing-' + ('bell', 'drop', 'cup', 'napkin', 'bun', 'camera')[i], True)
    sys.exit()
# ---- the map
J = json.load(open(D + '/map.json'))[LY]; W, H, ST, ED = J['w'], J['h'], J['stops'], J['edge']; TALL = LY == 'tall'; (PX, PY) = J['pad']; random.seed(11)
from layout import curve
RD = curve([J['start']] + ST); lim = ([H + PY] + ED + [-PY]) if TALL else ([-PX] + ED + [W + PX])
def slab(i, m, z=0, rim=None, inset=0):
    a, b = lim[i], lim[i + 1]; x0, x1, y0, y1 = (-PX, W + PX, b, a) if TALL else (a, b, -PY, H + PY); p, q = at(x0 - (60 if x0 < 0 else 0), y1 + 60), at(x1 + 60 * (x1 > W), y0 - 60 * (y0 < 0)) if TALL else at(x1 + 60 * (x1 > W), y0 - 60); p = at(x0 - 60 * (x0 < 0), y1 + (60 if y1 > H or not TALL else 0))
    return box((p.x + q.x) / 2, (p.y + q.y) / 2, z - .5, q.x - p.x, q.y - p.y, .5, m, .03)
slab(0, ground('wood', 3.2, 1.25, tint=(1, .93, .9), turn=1.571)); slab(1, ground('tile', 2.4, 1.15, tint=(1.05, 1, .92))); slab(2, ground('cobble', 2.6, 1.0, tint=(1.08, 1, .9))); slab(3, ground('grass', 2.6, .9, tint=(.75, 1.05, .6)))
for i, (c, w) in enumerate(((WOOD2, .16), (0xb9b1a2, .15), (0x7c4a26, .13))):   # table edge, door step, a beam into the meadow
    e = ED[i]; a, b = (at(-PX - 60, e), at(W + PX + 60, e)) if TALL else (at(e, H + PY + 60), at(e, -PY - 60)); mid = (a + b) / 2; box(mid.x, mid.y, -.1, (b - a).length if TALL else w, w if TALL else (b - a).length, .135, mat(c, .5, coat=.2, grain=.3), .04)
def ribbon(P, w, m, z, cell):   # the runner of cloth that is the road
    Q = [at(*p) for p in P]; V, uv, L = [], [], 0
    for i, q in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); s = Vector((-t.y, t.x, 0)); L += (q - Q[i - 1]).length if i else 0
        for k in range(7): u = k / 3 - 1; V.append(q + s * u * w / 2 + Vector((0, 0, z + .006 * math.sin(L * 5 + u * 2) + (.004 if abs(u) < .9 else -.012)))); uv.append((L / w, (u + 1) / 2))
    obj(V, [(i * 7 + k, i * 7 + k + 1, (i + 1) * 7 + k + 1, (i + 1) * 7 + k) for i in range(len(Q) - 1) for k in range(6)], m, uv=uv)
RW = 46 if TALL else 58; ribbon(RD, RW / 100 + .06, mat(0xf0e2c0, .9), .022, 1); ribbon(RD, RW / 100, cloth(0xb7402c, 0xecd9b4, 6), .034, 6)
# ---- things find their own place: never on the road, a stop, a boss or a sign
G = 1.0 if TALL else 1.22; keep = [[x - 47 * G, y - 74 * G, x + 47 * G, y + 50 * G] for x, y in ST] + [[b[0] - b[2] * .42, b[1] - b[2] * 1.02, b[0] + b[2] * .42, b[1] + 12] for b in J['boss'].values()] + [[x - 78 * G, y - 44 * G, x + 78 * G, y + 8] for x, y in J['signs']] + [[x - 36 * G, y - 40 * G, x + 36 * G, y + 20 * G] for x, y in J['dish']]
def free(x0, y0, x1, y1): m = RW / 2 + 7; return not any(x0 - m < p[0] < x1 + m and y0 - m < p[1] < y1 + m for p in RD) and not any(x0 < k[2] and x1 > k[0] and y0 < k[3] and y1 > k[1] for k in keep)
def put(f, i, w, h, d, k=1., turn=0, over=.35):   # f in region i; w wide, h high, d deep, in points
    global M; k *= G; w, h, d = w * k, h * k, d * k; a, b = lim[i], lim[i + 1]; x0, x1, y0, y1 = (-w * over + w / 2, W + w * over - w / 2, b + 14, a - 14) if TALL else (max(a, -120) + w / 2 + 16, min(b, W + 130) - w / 2 - 16, 30, H + 30)
    for _ in range(900):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if y - h > (y0 - 8 if TALL and i < 3 else -40) and y + d / 2 < y1 + 6 and free(x - w / 2, y - h, x + w / 2, y + d / 2): keep.append([x - w / 2, y - h, x + w / 2, y + d / 2]); M = Matrix.Translation(at(x, y)) @ Matrix.Rotation(random.uniform(-turn, turn), 4, 'Z') @ Matrix.Scale(k, 4); f(); M = Matrix(); return x, y
    return None
n = 1 if TALL else 1
for f, *a in ((lambda: stack(7), 70, 78, 50), (pot, 74, 48, 44, 1.15), (fruit, 64, 46, 50), (toast, 48, 40, 34), (lambda: stack(4, 0x27408f), 66, 54, 50), (jug, 46, 44, 34, 1.1), (cup, 46, 32, 40), (jar, 34, 36, 32, 1.1), (lambda: jar(0xd98a12, teal), 34, 36, 32), (honey, 40, 52, 36), (butter, 44, 24, 30, 1, .4), (egg, 24, 32, 22, 1.2), (sugar, 38, 26, 34), (lambda: cup(red, 0xf0e0c0), 46, 32, 40), (cutlery, 24, 20, 36, 1.2, .5), (lambda: egg(red), 24, 32, 22, 1.2), (cutlery, 24, 20, 36, 1.2, .9), (lambda: berries(0x27408f, 0), 26, 14, 24), (lambda: berries(0xd2322a, 0, 5), 24, 14, 22), (lambda: jar(0x4a2a80, gold), 34, 36, 32)): put(f, 0, *a)
for f, *a in ((stove, 104, 96, 70, 1.1), (shelf, 118, 84, 40, 1.), (stove, 104, 96, 70, .95), (sack, 48, 42, 44, 1.2), (whisk, 62, 46, 56), (pan, 98, 24, 60, .9, .5), (kettle, 62, 46, 46), (lambda: sack(0xe6dcc6), 48, 42, 44), (pin, 76, 14, 20, 1, .6), (mill, 24, 44, 24, 1.2), (lambda: bowl(0xc4301c, 0x5a2c12), 62, 46, 56), (lambda: mill(0x2a2422), 24, 44, 24, 1.2), (bottle, 24, 42, 24, 1.2), (bottle, 24, 42, 24, 1.1), (crate, 50, 26, 38), (lambda: jar(0xd98a12), 34, 36, 32), (pan, 98, 24, 60, .8, .9), (egg, 24, 32, 22, 1.2), (whisk, 62, 46, 56, .8), (butter, 44, 24, 30, 1, .3)): put(f, 1, *a)
for f, *a in ((stall, 136, 92, 62), (lambda: stall(teal, (0xf0d9a0, 0x6f2a94, 0xf39a1c)), 136, 92, 62), (lambda: stall(0xd9901a, (0x27408f, 0xd2322a, 0x86ac2c)), 136, 92, 62), (cart, 116, 48, 60), (lampost, 30, 92, 24, 1.1), (barrel, 46, 40, 44), (lambda: crate(0xf39a1c), 50, 26, 38), (cheese, 54, 28, 54), (basket, 46, 38, 44), (crate, 50, 26, 38), (lampost, 30, 92, 24, 1.1), (barrel, 46, 40, 44), (lambda: crate(0x86ac2c), 50, 26, 38), (sack, 48, 42, 44), (basket, 46, 38, 44), (bush, 60, 30, 34), (lambda: crate(0x6f2a94), 50, 26, 38), (cheese, 54, 28, 54, .8)): put(f, 2, *a)
for f, *a in ((wheel, 172, 122, 46, 1.05), (merry, 120, 80, 110), (tent, 100, 108, 90), (lambda: tent(teal), 100, 108, 90, .95), (lambda: tent(0x6f2a94), 100, 108, 90, .8), (stand, 66, 62, 40, 1.1), (lantern, 40, 44, 20, 1.3), (lambda: lantern(0xf2b01e), 40, 44, 20, 1.3), (lambda: lantern(0x3fb0a0), 40, 44, 20, 1.3), (lantern, 40, 44, 20, 1.3), (lambda: lantern(0xf2b01e), 40, 44, 20, 1.3), (tent, 100, 108, 90, .7), (stand, 66, 62, 40), (bush, 60, 30, 34), (bush, 60, 30, 34, 1.2), (bush, 60, 30, 34), (barrel, 46, 40, 44), (lambda: lantern(0xf0503a), 40, 44, 20, 1.2), (bush, 60, 30, 34, .8)): put(f, 3, *a)
x, y = ST[19]; M = Matrix.Translation(at(x, y - (30 if TALL else 40))) @ Matrix.Scale(1.15 * G, 4); arch(); M = Matrix()
for k in ((15, 16, 17, 18) if TALL else (15, 17, 18)):   # bulbs across the road
    a, b = ST[k], ST[k + 1] if k < 19 else ST[k]; y = (a[1] + b[1]) / 2 - 20; q = (at(30, y + 16), at(372, y - 10)) if TALL else (at((a[0] + b[0]) / 2 - 170, y + 60), at((a[0] + b[0]) / 2 + 170, y + 10)); garland(*q, z=1.15)
for k in range(150 if TALL else 220):   # crumbs and golden drops: the trail
    p = random.choice(RD); g = k % 3 == 0; a = random.uniform(0, TAU); r = random.uniform(RW * .55, RW * 1.1); q = at(p[0] + r * math.cos(a), p[1] + r * math.sin(a) * SI); ball(q.x, q.y, .008, random.uniform(.012, .026), mat(0xf5a800, .12, coat=1, glow=.5 if NIGHT else 0) if g else mat(0xb9803c, .9, grain=.3), .5)
lights(); y0, y1 = -PY, H + PY; x0, x1 = -PX, W + PX
if len(sys.argv) > 7: a, b = map(int, sys.argv[7].split(',')); (y0, y1) = (a, b) if TALL else (y0, y1); (x0, x1) = (x0, x1) if TALL else (a, b)
camera(x0, y0, x1 - x0, y1 - y0); print('placed', len(keep)); shoot(f'{LY}-{LT}' + (('-' + sys.argv[7].replace(',', '_')) if len(sys.argv) > 7 else ''))
