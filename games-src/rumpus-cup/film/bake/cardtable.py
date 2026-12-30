"""cardtable.py: the things of the card table, rendered once with Blender (python -m bpy): the wooden table top, the cloth mat (cut in nine by the page), the raft in its middle, the cup.
   <python with bpy> cardtable.py TEXTURES OUT [wood mat raft cup]     TEXTURES holds three free scans (CC0, see media/SOURCES.md)"""
import bpy, sys, math, random
from mathutils import noise, Vector
TEX, OUT = sys.argv[1:3]; WANT = sys.argv[3:] or ['wood', 'mat', 'raft', 'cup']
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.cycles.use_denoising = True; s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35; return s
def lamp(at, size, power, col=(1, .80, .56)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); o.location = at; o.rotation_euler = (Vector((0, 0, 0)) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def cam(at, look, scale=None, lens=70):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    if scale: c.type = 'ORTHO'; c.ortho_scale = scale; o.rotation_euler = (0, 0, 0)
    else: c.lens = lens
def shoot(name, w, h, alpha=False):
    r = bpy.context.scene.render; r.resolution_x = w; r.resolution_y = h; r.film_transparent = alpha; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; r.filepath = OUT + '/' + name + '.png'; bpy.ops.render.render(write_still=True)
def scan(name, scale, tint=None, amount=1, bump=1, shift=(0, 0), turn=0, rough=None):   # a scanned surface laid from above in world units
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; mp.inputs['Location'].default_value = (*shift, 0); mp.inputs['Rotation'].default_value = (0, 0, turn); L.new(g.outputs['Position'], mp.inputs['Vector'])
    def im(k, data):
        i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(TEX + '/%s-%s.jpg' % (name, k)); i.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; L.new(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    c = im('diff', 0)
    if tint: x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = amount; x.inputs[7].default_value = (*tint, 1); L.new(c, x.inputs[6]); c = x.outputs[2]
    L.new(c, b.inputs['Base Color']); L.new(im('rough', 1), b.inputs['Roughness']) if rough is None else setattr(b.inputs['Roughness'], 'default_value', rough)
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01; L.new(im('nor_gl', 1), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def box(size, at, mat, bevel=.02, seg=4, name='b'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False); v = o.modifiers.new('v', 'BEVEL'); v.width = bevel; v.segments = seg; o.data.materials.append(mat); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def clay(col, scale=3, bump=.6):
    m = bpy.data.materials.new('clay'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .62; b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.08, .04, .02)
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*[c * .62 for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.25) for c in col], 1); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale * 2.2; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06; L.new(v.outputs[0], bp.inputs['Height']); bq = N.new('ShaderNodeBump'); bq.inputs['Strength'].default_value = .3; bq.inputs['Distance'].default_value = .02; L.new(n.outputs[0], bq.inputs['Height']); L.new(bp.outputs[0], bq.inputs['Normal']); L.new(bq.outputs[0], b.inputs['Normal']); return m
def lumpy(o, a, f):
    for v in o.data.vertices: v.co += v.co.normalized() * a * noise.noise(v.co * f + Vector((3, 1, 7)))
random.seed(4)
if 'wood' in WANT:   # seven boards from left to right, each its own piece of the scan, with worn edges and gaps
    clean(); W, H = 6, 8; n = 7; h = H / n
    for i in range(n + 1): t = random.uniform(.78, 1.1); box((W + 2, h - .025, .3), (0, H / 2 - h * i, random.uniform(-.012, .012)), scan('wood_table_worn', .2, (1.75 * t, 1.42 * t, 1.12 * t), 1, .7, (random.random(), i * .31), 0, .72), .03)
    box((W + 2, H + 2, .1), (0, 0, -.25), clay((.02, .012, .008))); lamp((-1.6, 2.2, 6), 3, 420); lamp((3, -3, 6), 4, 60, (.6, .7, 1)); cam((0, 0, 10), (0, 0, 0), 8); shoot('tb-wood', 1080, 1440)
if 'mat' in WANT:   # a thick cloth with a sewn hem; the page cuts it in nine, so its middle is even
    clean(); m = scan('denim_fabric_04', .42, (.30, .86, .80), 1, .8, rough=.95); hem = scan('denim_fabric_04', .42, (3.2, 1.5, .55), 1, .8, (.3, .1), 1.57, .95); box((3.94, 3.94, .10), (0, 0, 0), hem, .05, 5); box((3.66, 3.66, .10), (0, 0, .035), m, .035, 4); th = clay((.95, .80, .50), 9, .2)
    for s in (0, 1, 2, 3):
        for i in range(30):
            q = -1.7 + i * 3.4 / 29; bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1, location=(0, 0, .09)); o = bpy.context.object; p = [(q, 1.765), (q, -1.765), (1.765, q), (-1.765, q)][s]; o.location = (*p, .085); o.scale = (.040, .013, .013) if s < 2 else (.013, .040, .013); o.rotation_euler = (0, 0, .22); o.data.materials.append(th)
    lamp((-2.4, 3.4, 5), 3, 300, (1, .88, .72)); lamp((0, 0, 9), 8, 260, (.95, .95, 1)); cam((0, 0, 10), (0, 0, 0), 4); shoot('tb-mat', 1000, 1000, True)
if 'raft' in WANT:   # logs bound with rope, seen from above
    clean(); rope = clay((.62, .46, .24), 14, .5)
    for i in range(7):
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.30, depth=5.3 + random.uniform(-.22, .22), location=(random.uniform(-.06, .06), 1.65 - i * .55, 0), rotation=(0, math.pi / 2, random.uniform(-.012, .012))); o = bpy.context.object; o.data.materials.append(scan('wood_table_worn', .45, (2.3 * random.uniform(.8, 1.1), 1.7, 1.15), 1, .9, (random.random(), random.random()), 0, .7)); v = o.modifiers.new('v', 'BEVEL'); v.width = .07; v.segments = 4; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    for x in (-2.15, 2.15):
        for k in (-.09, .09):
            for i in range(7): bpy.ops.mesh.primitive_torus_add(major_radius=.33, minor_radius=.055, location=(x + k + random.uniform(-.02, .02), 1.65 - i * .55, 0), rotation=(0, math.pi / 2, random.uniform(-.1, .1))); bpy.context.object.data.materials.append(rope)
    lamp((-3, 4, 5), 1.4, 420); lamp((0, 0, 8), 6, 120, (.7, .8, 1)); cam((0, 0, 10), (0, 0, 0), 5.8); shoot('tb-raft', 900, 640, True)
if 'cup' in WANT:   # the cup of clay, turned by hand
    clean(); gold = clay((.86, .50, .05), 2.4, .45); P = [(0, 0), (.62, 0), (.66, .10), (.60, .22), (.26, .34), (.17, .55), (.17, .74), (.30, .90), (.62, 1.10), (.84, 1.45), (.93, 1.90), (.98, 2.02), (.90, 2.06), (.82, 1.90), (.70, 1.45), (.40, 1.12), (0, 1.02)]; me = bpy.data.meshes.new('cup'); n = 48; V = []; F = []
    for r, z in P:
        for j in range(n): a = j * 2 * math.pi / n; V.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(P) - 1):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    me.from_pydata(V, [], F); o = bpy.data.objects.new('cup', me); bpy.context.collection.objects.link(o); u = o.modifiers.new('s', 'SUBSURF'); u.levels = u.render_levels = 2; me.materials.append(gold); [setattr(p, 'use_smooth', True) for p in me.polygons]; lumpy(o, .05, 2.2)
    for s in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.36, minor_radius=.085, location=(s * 1.02, 0, 1.52), rotation=(math.pi / 2, 0, 0), major_segments=40, minor_segments=14); t = bpy.context.object; t.scale = (.85, 1.1, 1); lumpy(t, .03, 4); t.data.materials.append(gold); [setattr(p, 'use_smooth', True) for p in t.data.polygons]
    lamp((-3, -3, 5), 1.6, 330); lamp((3, 3, 3), 2, 150, (.6, .7, 1)); lamp((0, -5, 1), 3, 60); cam((0, -7.2, 4.4), (0, 0, 1.02), None, 80); shoot('tb-cup', 420, 460, True)
