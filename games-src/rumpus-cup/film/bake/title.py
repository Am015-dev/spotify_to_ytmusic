"""title.py tall|wide geo font.ttf out [percent samples]: the title picture, clay letters on strings, the toaster knocks the pig off the raft"""
import sys, os, json, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, lampkit as L, table as T, importlib; from lampkit import Kit, M, clay
tr = importlib.import_module('try'); which, geo, font, out = sys.argv[1:5]; pc, sp = (int(v) for v in (sys.argv[5:7] or (100, 48))); t = time.time(); L.K.reset(); tr.setup(sp, pc); T.SHOT['wide']['at'] = (1024, 560); T.jetty = lambda s: None
T.build(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.split('.')[0] in ('biscuit', 'choc', 'flags')]; T.lens(which); fo = bpy.data.fonts.load(os.path.abspath(font)); W = which == 'wide'
def word(txt, x, y, z, size, col, seed):
    dg = bpy.context.evaluated_depsgraph_get; R = np.random.RandomState(seed); X = x; s = M.cloth('#d8c7a0', 60.); st = Kit(); W0 = 0; G = []
    for ch in txt:
        c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.font = fo; c.size = size; c.extrude = .11 * size; c.bevel_depth = .03 * size; c.bevel_resolution = 3; c.resolution_u = 6; o = L.link(bpy.data.objects.new('t', c)); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg())); bpy.data.objects.remove(o); v = np.array([q.co for q in me.vertices]); G.append((v, [tuple(f.vertices) for f in me.polygons])); W0 += np.ptp(v[:, 0]) + .035 * size
    X -= W0 / 2
    for i, (v, f) in enumerate(G):
        w = np.ptp(v[:, 0]); k = Kit(); m = clay(col[i % len(col)], 1.2, .06, name='letter', k=.8); a = R.uniform(-.09, .09); k.raw(v - (v[:, 0].min() + w / 2, 0, 0), f, m); o = L.K.melt(k, .015, 3, lambda p: .035 * L.fbm(p * 2.2 + i * 7, 4), None, m); o.location = (X + w / 2, y + R.uniform(-.05, .05) * size, z); o.rotation_euler = (R.uniform(-.05, .05), R.uniform(-.14, .14), a); top = v[:, 1].max()
        for q in (-.22, .22): st.tube([(X + w / 2 + q * w - a * top, y + top * .96, z), (X + w / 2 + q * w * .8 - a, y + 3, z - .1), (X + w / 2 + q * w * .5, y + 8, z - .2)], .014, s, 6)
        X += w + .035 * size
    st.obj('strings')
if W: word('Rumpus', 0, 3.05, -2.2, 1.75, ['#f3e2bd'], 3); word('Cup', 0, 1.72, -1.9, 1.75, ['#f0a91e'], 5)
else: word('Rumpus', 0, 3.12, -2.2, 1.18, ['#f3e2bd'], 3); word('Cup', 0, 2.02, -1.9, 1.36, ['#f0a91e'], 5)
F = lambda i, **q: L.Fig(i, geo).pose(**q)
F('toaster', x=-.55, y=T.RAFT, z=.25, face=1.0, rz=-.22, sy=1.08, fl=1.5, fr=1.6, look=.1, k=.95); F('pig', x=1.25, y=1.05, z=.45, face=-.2, rz=-.95, sy=1.08, fl=2.4, fr=2.4, ep=1.25, mid=1, k=.92)
F('crab', x=-1.62, y=T.RAFT, z=-.45, face=.5, fl=1.2, fr=1.2, k=.72); F('goose', x=.45, y=T.RAFT, z=-.72, face=-.1, fl=1.2, fr=1.2, k=.72); F('auntie', x=1.75, y=T.RAFT, z=-.7, face=-.45, fl=2.2, fr=2.2, k=.72)
r = bpy.context.scene.render; r.image_settings.file_format = 'OPEN_EXR'; r.filepath = f'{out}/set-title-{which}.exr'; print('built', round(time.time() - t), flush=True); bpy.ops.render.render(write_still=True); json.dump(T.cam(which), open(f'{out}/cam-title-{which}.json', 'w')); print('title', which, round(time.time() - t))
