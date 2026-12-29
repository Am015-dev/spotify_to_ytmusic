"""One person of the free people library in three moments of a recorded movement -> 15 cells on one strip (see SOURCES.md).  <python with bpy> crowd.py <avatar folder> <recording .fbx, or a pose name> <three frame numbers> <out stem>
Order of the cells: moment 0, 1, 2, each seen from 5 sides (0 = face to the lens, then turned by 45 degrees; the other side is the mirror). Same two pictures as people.py. A pose name (pocket, cross, phone, hips) = somebody who watches: his head follows the cars."""
import bpy, sys, os, glob, math, numpy as np
from mathutils import Vector, Matrix
src, act, fr, out = sys.argv[-4:]; fr = [int(k) for k in fr.split(',')]; W, H, V = 256, 512, 5
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; up = lambda: bpy.context.view_layer.update()
bpy.ops.wm.fbx_import(filepath=next(f for f in glob.glob(src + '/Export/*.fbx') if 'facial' not in f)); rig = next(o for o in sc.objects if o.type == 'ARMATURE'); body = max((o for o in sc.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices)); rig.name = 'who'
lib = open(os.path.dirname(os.path.abspath(__file__)) + '/people.py').read(); exec(lib[lib.index('tex = lambda'):lib.index('# the pose:')])
P = rig.pose.bones; B = lambda s: P['Bip01 ' + s]; up(); M = rig.matrix_world.copy(); hd = lambda b: rig.matrix_world @ b.head
order = []; todo = [b for b in P if not b.parent]
while todo: b = todo.pop(0); order.append(b); todo += list(b.children)
left = (hd(B('L UpperArm')) - hd(B('R UpperArm'))).normalized(); ahead = hd(B('L Toe0')) + hd(B('R Toe0')) - hd(B('L Foot')) - hd(B('R Foot')); ahead.z = 0; ahead.normalize(); size = hd(B('Head')).z
def freeze():   # the person as a plain shape, feet on the ground, face to -y
    me = bpy.data.meshes.new_from_object(body.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(body.matrix_world); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); lo = co.reshape(-1, 3)[:, 2].min(); c = [sum(getattr(hd(B(s + ' Foot')), a) for s in 'LR') / 2 for a in 'xy']; f = hd(B('L UpperArm')) - hd(B('R UpperArm')); a = Vector((f.y, -f.x, 0)); k = 1 if size < 10 else .01; me.transform(Matrix.Rotation(-YAW[0] if YAW else 0, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-c[0], -c[1], -lo))); return me
yaw0 = math.atan2(ahead.x, -ahead.y); YAW = [yaw0]; shapes = []
if act.endswith('.fbx'):
    old = set(bpy.data.objects); bpy.ops.wm.fbx_import(filepath=act); A = next(o for o in set(bpy.data.objects) - old if o.type == 'ARMATURE'); Q = A.pose.bones
    for k in fr:
        sc.frame_set(k); up(); R = {b.name: (A.matrix_world @ Q[b.name].matrix).to_3x3().normalized() for b in order if b.name in Q}; f = (A.matrix_world @ Q['Bip01 L UpperArm'].head) - (A.matrix_world @ Q['Bip01 R UpperArm'].head)
        for b in order:
            if b.name not in R or 'Eye' in b.name or 'Mouth' in b.name or 'Lip' in b.name: continue
            m = (M.to_3x3().normalized().inverted() @ R[b.name]).to_4x4(); b.matrix = Matrix.Translation(b.matrix.translation) @ m; up()
        toe = hd(B('L Toe0')) + hd(B('R Toe0')) - hd(B('L Foot')) - hd(B('R Foot')); YAW = [math.atan2(toe.x, -toe.y)]; shapes.append(freeze())
else:
    pose = act; exec(lib[lib.index('def aim('):lib.index('me = bpy.data.meshes')])
    for d in (-38, 0, 38): turn('Head', 'z', d); turn('Neck', 'z', d * .3); shapes.append(freeze()); turn('Neck', 'z', -d * .3); turn('Head', 'z', -d)
for o in list(sc.objects): bpy.data.objects.remove(o)
cw, ch, N = 1.15, 2.3, V * len(shapes)
for i in range(N): o = bpy.data.objects.new(f'v{i}', shapes[i // V]); o.location = ((i - (N - 1) / 2) * cw, 0, 0); o.rotation_euler = (0, 0, math.radians(45 * (i % V))); sc.collection.objects.link(o)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = N * cw; co = bpy.data.objects.new('c', c); co.location = (0, -20, ch / 2 - .03); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/passes.py').read()); shoot(N * W, H, out, spp=16)
