"""bake.py set tall|wide out [samples]            the table without figures, linear light (EXR), finished by pack.py
   bake.py figs geo out ids i/n [samples]        every pose of these figures on the raft, both ways round, each with its own shadow. Frames go to `out`, never into the repo."""
import sys, os, time, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, lampkit as L, table as T
import importlib; tr = importlib.import_module('try'); sc = bpy.context.scene
def shoot(p, exr=False): r = bpy.context.scene.render; r.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = p; bpy.ops.render.render(write_still=True)
# pose -> numbers of Fig.pose; w: turned to the rival (his: mirrored in place, never in the picture, so that the lamp stays where it is)
POSES = dict(
    stand=dict(face=.62, fl=.15, fr=.25, look=.18), wind=dict(face=.75, rz=.20, rx=-.05, sy=.90, fl=.5, fr=2.3, look=.2), hit=dict(face=1.0, rz=-.30, sy=1.10, fl=1.5, fr=1.35, ep=1.08, look=.1),
    squash=dict(face=.35, sy=.66, rz=.12, fl=1.9, fr=1.9, ep=1.22), fly=dict(face=.25, rz=1.0, sy=1.10, fl=2.5, fr=2.5, ep=1.25, mid=1, air=1), wet=dict(face=.35, fl=2.6, fr=2.6, ep=1.15, rx=-.12, air=1), cheer=dict(face=.30, sy=1.08, fl=2.7, fr=2.7, y=.12, ep=1.05), card=dict(face=-.35, fl=.2, fr=.3, air=1))   # card: for the cards of both sides, without a scarf
PLAIN = ('blocks', 'plank')   # letters on them: never mirrored
PC = int(os.environ.get("PC", 100))
if __name__ == '__main__':
    t0 = time.time(); L.K.reset(); what = sys.argv[1]
    if what == 'set':
        which, out = sys.argv[2:4]; sp = int(sys.argv[4]) if len(sys.argv) > 4 else 96; os.makedirs(out, exist_ok=True); tr.setup(sp, PC); T.build(); T.lens(which); json.dump(T.cam(which), open(f'{out}/cam-{which}.json', 'w')); shoot(f'{out}/set-{which}.exr', True); print('set', which, round(time.time() - t0))
    else:
        geo, out, ids, part = sys.argv[2:6]; sp = int(sys.argv[6]) if len(sys.argv) > 6 else 48; i, n = map(int, part.split('/')); os.makedirs(out, exist_ok=True); ids = ids.split(',') if ids != 'all' else sorted(f[:-5] for f in os.listdir(geo)); ids = [q for q in ids if not os.path.exists(f'{out}/{q}.json')][i::n]
        for id in ids:
            t = time.time(); L.K.reset(); L.M._m.clear(); tr.setup(sp, 100); sc = bpy.context.scene; r = sc.render; T.lamps(); T.raft(); c = T.cam('figs'); T.lens('figs', False); r.film_transparent = True; r.use_persistent_data = bool(os.environ.get('KEEP')); b = L.Kit(); b.box(0, -.12, 0, 16, .1, 12, L.clay('#2b78c4', name='w')); b.obj('water'); setobj = [o for o in sc.objects if o.type == 'MESH']
            for o in setobj: o.visible_camera = False
            g = L.Kit(); wg = L.G('white'); g.box(0, T.RAFT, 0, 9, .008, 7, wg.done(wg.bsdf((.6, .6, .6), .9)), b=0); fl = g.obj('floor'); f = L.Fig(id, geo); f.scarf(('#f08a00', '#7d2fb0')); info = {}; W, H = c['w'], c['ht']; r.use_border = r.use_crop_to_border = True
            def border(bx): r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = bx[0] / W, bx[2] / W, 1 - bx[3] / H, 1 - bx[1] / H
            def floor(on): fl.hide_render = not on; [setattr(o, 'visible_camera', not on) for o in f.objs]; bpy.context.scene.cycles.samples = 10 if on else sp; r.resolution_percentage = 50 if on else 100
            if not os.path.exists(f'{out}/_floor.png'): f.show(False); floor(True); border([0, 0, W, H]); shoot(f'{out}/_floor.png'); f.show(True)
            for pn, q in POSES.items():
                for s in (0, 1):   # 0 mine looks right (the same lump, mirrored as a body, never as a picture: the lamp stays where it is), 1 the rival's looks left
                    p = dict(q); air = p.pop('air', 0); y = p.pop('y', 0)
                    if pn == 'card' and s == 0: continue
                    f.pose(x=0, y=T.RAFT + y, z=.1, **p); f.root.scale = (1 if s or id in PLAIN else -1, 1, 1); f.root.rotation_euler[1] *= -1 if s or id not in PLAIN else 1
                    f.team(9 if pn == 'card' else s); bpy.context.view_layer.update(); inv = L.K.ROOT.matrix_world.inverted(); P = [T.proj(c, inv @ (o.matrix_world @ v.co)) for o in f.objs for v in list(o.data.vertices)[::7]]; x0, x1, y0, y1 = min(a[0] for a in P), max(a[0] for a in P), min(a[1] for a in P), max(a[1] for a in P)
                    bx = [max(0, int(x0) - 6), max(0, int(y0) - 6), min(W, int(x1) + 7), min(H, int(y1) + 7)]; border(bx); floor(False); shoot(f'{out}/{id}.{pn}{s}.png'); info[pn + str(s)] = dict(b=bx)
                    if not air: sb = [max(0, int(x0) - 30) & ~1, max(0, int(y0 * .55 + y1 * .45)) & ~1, min(W, int(x1) + 260) & ~1, min(H, int(y1) + 40) & ~1]; border(sb); floor(True); shoot(f'{out}/{id}.{pn}{s}.sh.png'); info[pn + str(s)]['s'] = sb
            json.dump(dict(p=info, foot=list(T.proj(c, (0, T.RAFT, .1))[:2]), unit=c['f'] / T.DIST, top=round(f.top - f.low, 3)), open(f'{out}/{id}.json', 'w')); print(id, round(time.time() - t, 1), flush=True)
