"""One person of the free people library -> 8 views on one strip (see SOURCES.md).  <python with bpy> people.py <folder of the avatar> <pose> <out stem>
Writes <stem>-c.png (own colour, cover), <stem>-n.png (which way it looks: x right, y up; dark corners; 1 = cloth that may be dyed). A cell is 1.15 m wide and 2.3 m high; view k = the person turned by k * 45 degrees, 0 = face to the lens."""
import bpy, sys, os, glob, math, numpy as np
from mathutils import Vector, Matrix
src, pose, out = sys.argv[-3:]; W, H, N = 256, 512, 8
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.wm.fbx_import(filepath=next(f for f in glob.glob(src + '/Export/*.fbx') if 'facial' not in f)); rig = next(o for o in sc.objects if o.type == 'ARMATURE'); body = max((o for o in sc.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
tex = lambda k: (glob.glob(f'{src}/Textures/*{k}.tga') + [None])[0]
def mat(m):
    n = m.name.lower(); part = 'opacity' if 'opacity' in n else 'head' if 'head' in n else 'body'; m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; add = t.nodes.new
    im = add('ShaderNodeTexImage'); im.image = bpy.data.images.load(tex(part + '_color')); d = add('ShaderNodeBsdfDiffuse'); L(im.outputs[0], d.inputs[0]); o = add('ShaderNodeOutputMaterial'); nf = tex(part + '_normal')
    if nf: q = add('ShaderNodeTexImage'); q.image = bpy.data.images.load(nf); q.image.colorspace_settings.name = 'Non-Color'; nm = add('ShaderNodeNormalMap'); nm.inputs[0].default_value = 1.4; L(q.outputs[0], nm.inputs[1]); L(nm.outputs[0], d.inputs['Normal'])
    if part == 'opacity': tr = add('ShaderNodeBsdfTransparent'); x = add('ShaderNodeMixShader'); L(im.outputs[1], x.inputs[0]); L(tr.outputs[0], x.inputs[1]); L(d.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0])
    else: L(d.outputs[0], o.inputs[0])
    m.pass_index = 1 if part == 'body' else 0
for s in body.material_slots: mat(s.material)
# the pose: every arm bone is aimed. x = to the person's own left, y = ahead, z = up
P = rig.pose.bones; B = lambda s: P['Bip01 ' + s]; up = lambda: bpy.context.view_layer.update(); up(); M = rig.matrix_world
hd = lambda b: M @ b.head
left = (hd(B('L UpperArm')) - hd(B('R UpperArm'))).normalized(); ahead = (hd(B('L Toe0')) + hd(B('R Toe0')) - hd(B('L Foot')) - hd(B('R Foot'))); ahead.z = 0; ahead.normalize(); size = hd(B('Head')).z
def aim(n, child, d):
    b = B(n); a = (hd(B(child)) - hd(b)).normalized(); v = (left * d[0] + ahead * d[1] + Vector((0, 0, 1)) * d[2]).normalized(); q = a.rotation_difference(v).to_matrix().to_4x4(); R = M.inverted().to_3x3().normalized().to_4x4() @ q @ M.to_3x3().normalized().to_4x4(); h = b.head.copy(); b.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix; up()
def turn(n, ax, deg):
    b = B(n); v = {'z': Vector((0, 0, 1)), 'x': left, 'y': ahead}[ax]; v = M.inverted().to_3x3() @ v; h = b.head.copy(); b.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, v) @ Matrix.Translation(-h) @ b.matrix; up()
A = dict(   # upper arm and forearm, left then right; x is mirrored for the right one
 stand=((.22, .05, -1), (.10, .28, -1), (.25, -.05, -1), (.10, .22, -1)), pocket=((.38, -.22, -1), (-.10, .42, -1), (.24, .0, -1), (.08, .25, -1)), cross=((.18, .30, -1), (-1, .42, .10), (.18, .34, -1), (-1, .40, .22)),
 cheer=((.55, .15, 1), (.12, .10, 1), (.60, .20, .9), (.05, .20, 1)), fist=((.22, .1, -1), (.0, .75, -.5), (.45, .25, 1), (-.05, .12, 1)), clap=((.28, .55, -.8), (-.62, .75, .35), (.28, .55, -.8), (-.62, .75, .35)),
 phone=((.25, .75, -.45), (-.38, .55, .85), (.25, .70, -.55), (-.42, .60, .75)), point=((.24, .0, -1), (.1, .25, -1), (.38, .95, .12), (.12, 1, .10)), hips=((.75, -.15, -.8), (-.75, .25, -.45), (.22, .04, -1), (.10, .25, -1)), shade=((.24, .0, -1), (.1, .3, -1), (.85, .45, .15), (-.72, .15, .72)), shout=((.55, .55, -.35), (-.62, .28, .80), (.55, .55, -.35), (-.62, .28, .80)), cup=((.24, .0, -1), (.1, .25, -1), (.30, .20, -1), (-.35, .95, .25)))[pose]
turn('Spine', 'z', {'point': 10, 'fist': -12, 'hips': 8, 'cup': 6}.get(pose, 0)); turn('Spine', 'x', {'cheer': -5, 'phone': 4, 'clap': 4, 'shout': 6}.get(pose, 0))
for S, k, sg in (('L', 0, 1), ('R', 2, -1)):
    m = lambda d: (d[0] * sg, d[1], d[2]); aim(S + ' UpperArm', S + ' Forearm', m(A[k])); aim(S + ' Forearm', S + ' Hand', m(A[k + 1])); aim(S + ' Hand', S + ' Finger2', m(A[k + 1]))
    for f in '1234':
        try: turn(f'{S} Finger{f}', 'x', -25 if A[k + 1][2] > .6 else 0)
        except KeyError: pass
w = {'stand': .05, 'pocket': .11, 'hips': .13, 'cheer': .16, 'fist': .13}.get(pose, .08); aim('L Thigh', 'L Calf', (w, .05, -1)); aim('L Calf', 'L Foot', (w * .7, -.06, -1)); aim('R Thigh', 'R Calf', (-w, -.03, -1)); aim('R Calf', 'R Foot', (-w * .8, -.10, -1)); turn('Head', 'z', {'pocket': 14, 'cross': -10, 'hips': 16}.get(pose, 0))
me = bpy.data.meshes.new_from_object(body.evaluated_get(bpy.context.evaluated_depsgraph_get())); T = body.matrix_world.copy(); me.transform(T); lo = min(v.co.z for v in me.vertices); cx, cy = (sum(getattr(hd(B(s + ' Foot')), a) for s in 'LR') / 2 for a in 'xy'); k = 1 if size < 10 else .01   # the library is in centimetres
yaw = math.atan2(ahead.x, -ahead.y); me.transform(Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, -lo)))   # face to -y, where the lens is
for o in list(sc.objects): bpy.data.objects.remove(o)
cw, ch = 1.15, 2.3
for i in range(N): o = bpy.data.objects.new(f'v{i}', me); o.location = ((i - (N - 1) / 2) * cw, i * .0, 0); o.rotation_euler = (0, 0, math.radians(45 * i)); sc.collection.objects.link(o)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = N * cw; co = bpy.data.objects.new('c', c); co.location = (0, -20, ch / 2 - .03); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/passes.py').read()); shoot(N * W, H, out)
