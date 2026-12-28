"""bake.py tall|wide what out [percent samples]: set | front | haze | sprites[:i/n] ; needs bpy (pip install bpy). Frames go to `out`, never into the repo."""
import sys, os, time, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, kit, scene, cast, poses, mats as M
from mathutils import Vector
import random
which, what, out = sys.argv[1:4]; pc = int(sys.argv[4]) if len(sys.argv) > 4 else 100; sp = int(sys.argv[5]) if len(sys.argv) > 5 else 96
tall = which == 'tall'; m = 1 if tall else -1; os.makedirs(out, exist_ok=True); T0 = time.time(); kit.reset(); st = poses.story(scene.PLAN[which], m); WHOS = {st[n]['who'] for n in (sys.argv[6].split(',') if len(sys.argv) > 6 else []) if n in st} if what == 'try' or len(sys.argv) > 6 else {v['who'] for v in st.values()} if what.startswith('sprites') else set(); FIG = {w: cast.Fig(w, flip=m if w == 'sackville' else 1) for w in sorted(WHOS)}; s = scene.build(tall); P = s.P; sc = bpy.context.scene; r = sc.render; scene.setup(sp, True, pc); r.resolution_x, r.resolution_y = P['size']; W, H = P['size']; json.dump(s.cam, open(f'{out}/cam.json', 'w'))
def shoot(name, exr=False):
    r.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'; r.filepath = f'{out}/{name}'; t = time.time(); bpy.ops.render.render(write_still=True); print(which, name, round(time.time() - t, 1), flush=True)
def proj(p): c = s.cam; d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * c[a][i] for i in range(3)); z = -q('z'); return W / 2 + q('x') / z / c['h'] * H / 2, H / 2 - q('y') / z / c['h'] * H / 2
def border(b): r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b[0] / W, b[2] / W, 1 - b[3] / H, 1 - b[1] / H
def meshes(): return [o for o in sc.objects if o.type == 'MESH']
def extra(p):   # loose things of the story
    b = {}; G = lambda n: b.setdefault(n, kit.empty(p[n]))
    cast.bag(G('bag'), .95); k = kit.Kit(); co = M.wood('#c89a62'); k.can(0, 0, 0, .075, .06, .17, co, (0, 0, 1.57)); k.obj('cork', G('cork'))
    k = kit.Kit(); ct = M.flock(('#d8d4cc', '#c9c5be', '#e4e0d8'), .5, 1.); [k.lump(x, y, 0, q, q, q, ct, .4, 4, 2.4) for x, y, q in ((0, 0, .19), (.17, .07, .14), (-.15, .09, .14), (.04, -.14, .12), (.07, .19, .12))]; k.obj('puff', G('puff'))
    k = kit.Kit(); R = random.Random(9); fe = M.cloth('#efe9da')
    for i in range(20):
        a = [R.uniform(-.55, .55), R.uniform(-.4, .4), R.uniform(-.25, .25)]; n = 9; v = []; q = R.uniform(.05, .085)
        for j in range(n): u = j / (n - 1); w = q * .42 * math.sin(u * 3.0 + .1); v += [(u * q * 2 - q, .4 * q * u * u, -w), (u * q * 2 - q, .4 * q * u * u + .012, 0), (u * q * 2 - q, .4 * q * u * u, w)]
        k.raw(v, [(3 * j + e, 3 * j + e + 1, 3 * j + e + 4, 3 * j + e + 3) for j in range(n - 1) for e in (0, 1)], fe, kit.mat4(a, (R.uniform(-1, 1), R.uniform(0, 6), R.uniform(-1, 1))))
    k.obj('down', G('down')); return b
C2 = P['C'][2]; fl = scene.place(P, 2, 0, 0); WHERE = dict(bag=scene.place(P, 2, 0, -m * .34), cork=(fl[0] + m * -1.6, fl[1] + .75, fl[2] + .3), puff=(scene.place(P, 3, 0, m * .1)[0] + m * .75, fl[1] + 1.0, fl[2] + .2), down=(fl[0] + m * .9, fl[1] + .7, fl[2] + .3)); WHERE['bag'] = (WHERE['bag'][0], WHERE['bag'][1] + .18, WHERE['bag'][2] + .22)
if what == 'try':   # the still for judging: set and figures together
    names = sys.argv[6].split(',')
    for n in names:
        if n in WHERE: extra(WHERE); continue
        o = st[n]; f = FIG[o['who']]; f.wear(dict(o['q'], x=o['p'][0], y=o['p'][1], z=o['p'][2]))
    if len(sys.argv) > 7: border([float(q) for q in sys.argv[7].split(',')])
    print('built', time.time() - T0); shoot('try')
if what == 'set': shoot('set', True)
if what == 'haze':   # only dust in the lamp light, everything else black; added to the set later, light adds up
    bk = M.G('black'); mt = bk.done(bk.bsdf((0, 0, 0), 1., Specular_IOR_Level=0.)); sc.view_layers[0].material_override = mt
    for o in s.grass: o.hide_render = True
    for o in sc.objects:
        if o.type == 'LIGHT' and o.name.split('.')[0] not in ('moon', 'post', 'head'): o.hide_render = True
    g = M.G('dust'); v = g.X('ShaderNodeVolumeScatter', {0: (.8, .88, 1), 'Density': g.math('MULTIPLY', g.noise(k=.22, d=5), .030), 'Anisotropy': .35}); g.t.links.new(v, g.o.inputs[1]); me = bpy.data.meshes.new('air'); k = kit.Kit(); k.box(0, 8, -9.6, 44, 26, 17, g.m, b=0); o = k.obj('air')
    sc.view_layers[0].material_override = None
    for q in meshes():
        if q is not o: q.data.materials.clear(); q.data.materials.append(mt)
    sc.cycles.volume_step_rate = 2.; w = sc.world.node_tree.nodes['Background']; w.inputs[1].default_value = 0; shoot('haze', True)
if what == 'front':
    f = set(s.front); 
    for o in meshes(): o.visible_camera = o in f
    shoot('front')
if what.startswith('sprites'):
    i, n = map(int, what.split(':')[1].split('/')) if ':' in what else (0, 1); only = sys.argv[6].split(',') if len(sys.argv) > 6 else None; figs = FIG; mineall = {q for f in figs.values() for q in f.every()}; base = [q for q in meshes() if q not in mineall]; info = {}
    for o in s.grass + s.trees: o.hide_render = True
    ex = extra(WHERE); jobs = [(k, v) for k, v in st.items()] + [(k, dict(who=k, p=WHERE[k], air=k != 'bag', front=0, q={})) for k in ex] + [('door', dict(who='door', p=fl, air=0, front=0, q={}))]; jobs = sorted(jobs, key=lambda j: j[1]['who']); step = math.ceil(len(jobs) / n); jobs = jobs[i * step:(i + 1) * step]
    if only: jobs = [j for j in jobs if j[0] in only]
    door = [c for c in s.door.children]
    for name, o in jobs:
        w = o['who']
        for k, f in figs.items():
            for q in f.every(): q.hide_render = k != w
        for k, e in ex.items():
            for q in e.children: q.hide_render = k != w
        if w in figs: figs[w].wear(dict(o['q'], x=o['p'][0], y=o['p'][1], z=o['p'][2])); mine = [q for q in figs[w].every() if not q.hide_render]
        else: mine = door if w == 'door' else ex[w].children
        s.door.rotation_euler = (0, m * -1.75 * (w == 'door' or name == 'c_boo'), 0); bpy.context.view_layer.update(); inv = kit.ROOT.matrix_world.inverted(); pts = [proj(inv @ (q.matrix_world @ Vector(c))) for q in mine for c in q.bound_box]
        a = 4 if o['air'] else 26; bx = [max(0, int(min(p[0] for p in pts)) - a), max(0, int(min(p[1] for p in pts)) - a), min(W, int(max(p[0] for p in pts)) + a), min(H, int(max(p[1] for p in pts)) + 8 + a // 2)]; border(bx); ms = set(mine)
        for q in base: q.visible_camera = q in ms
        for q in mine: q.visible_camera = True
        sc.cycles.samples = sp; shoot(name); sc.cycles.samples = 20
        if not o['air'] and not os.environ.get('QUICK'):   # what it takes away from the light around it
            for q in base: q.visible_camera = q not in ms
            for q in mine: q.visible_camera = False
            shoot(name + '.with')
            for q in mine: q.hide_render = True
            if w == 'door': s.door.rotation_euler = (0, 0, 0); [setattr(q, 'hide_render', False) or setattr(q, 'visible_camera', True) for q in mine]; bpy.context.view_layer.update()
            shoot(name + '.without')
            for q in mine: q.hide_render = False
        info[name] = dict(b=bx, p=[round(v, 3) for v in o['p']], f=o['front'], a=o['air']); json.dump(info, open(f'{out}/sprites{i}.json', 'w'))
print('all', round(time.time() - T0))
