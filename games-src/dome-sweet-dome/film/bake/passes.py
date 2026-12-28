"""STEP=N passes.py geo out.png: the dome close up with the first N of the twelve passes (0 = flat), always the same place"""
import sys, time; from shelf import *
geo, out = sys.argv[1:3]; s = build(False, geo); setup(24, 100); D = load(geo); rim(s); sc = bpy.context.scene
for n, x, z in (('cabbages', -1.5, -1.5), ('thinkshed', 0, -1.7), ('brickoven', 1.5, -1.5), ('swapshop', -.8, -.1), ('viewinn', .75, -.1)): o, d = toy(n, D[n], s.atlas, True, .88); o.location = (x, ground(x, z), z)
o, d = toy('robot', D['robot'], s.atlas, True, .84); o.location = (1.75, ground(0, .95), .95)
for i, (x, z, p) in enumerate(((-1.9, .7, 'a'), (-1.3, 1.2, 'e'), (-.7, .9, 'f'), (-.2, 1.5, 'b'), (.4, 1., 'g'), (.9, 1.6, 'a'), (-1.7, 1.6, 'f'))): o, d = toy('m', D['m%d%s' % (i % 5, p)], s.atlas, False, .95); o.location = (x, ground(x, z), z)
if not on(8): s.skin.hide_render = s.shell.hide_render = True
if not on(1):
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    for o in sc.objects:
        if o.type == 'LIGHT': o.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 3.; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
bpy.data.objects.remove(sc.camera); c = camera([-3.2, 3.2, -2.5, 2.3], 62); c.data.dof.use_dof = STEP >= 11; sc.render.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print('step', STEP, round(time.time() - t))
