"""sheet.py out.png pose[,pose] [who numbers] [samples]: racers beside each other in the light of the table"""
import sys, food, bpy, kit, scene, figs, math, time
from mathutils import Vector
out, poses, who, sp = sys.argv[1], sys.argv[2].split(','), [int(c) for c in (sys.argv[3] if len(sys.argv) > 3 else '0123456')], int(sys.argv[4]) if len(sys.argv) > 4 else 24; kit.reset(); S = type('S', (), {})(); S.tall = True
w = bpy.context.scene.world = bpy.data.worlds.new('w'); w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (.42, .55, .85, 1); b.inputs[1].default_value = .13; scene.light(S)
k = kit.Kit(); k.box(0, -.05, 0, 60, .1, 60, food.soft('#c9b08a', 0, .9), b=0); k.obj()
for j, p in enumerate(poses):
    for i, n in enumerate(who): figs.make(figs.WHO[n], p).location = ((i - (len(who) - 1) / 2) * 2.0, 0, j * 2.5 - (len(poses) - 1) * 1.25)
sc = bpy.context.scene; cam = bpy.data.cameras.new('c'); o = kit.link(bpy.data.objects.new('c', cam)); cam.type = 'ORTHO'; W, H = len(who) * 2.0, len(poses) * 1.75 + .3; cam.ortho_scale = max(W, H); a = scene.PITCH; o.location = (0, .5 + 20 * math.sin(a), 20 * math.cos(a)); o.rotation_euler = (-a, 0, 0); sc.camera = o; scene.setup(sp); sc.render.resolution_x, sc.render.resolution_y = int(W * 125), int(H * 125); sc.render.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('render', time.time() - t)
