"""bake.py what geo out [percent samples] : set:tall set:wide | haze:tall haze:wide | front | toys:i/n | rivals | digits | icons:i/n ; needs bpy (pip install bpy). Frames go to `out`, never into the repo."""
import sys, time; from shelf import *
what, geo, out = sys.argv[1:4]; pc, sp = [int(q) for q in (sys.argv[4:6] + ['100', '72'][len(sys.argv) - 4:])]; job, arg = (what + ':').split(':')[:2]; os.makedirs(out, exist_ok=True); T0 = time.time()
PERSIST = job in ('toys', 'icons', 'digits')
s = build(arg != 'wide', geo); setup(sp, pc); sc = bpy.context.scene; r = sc.render; D = load(geo); PPU = 140
r.use_persistent_data = PERSIST
objs = lambda: [o for o in sc.objects if o.type in ('MESH', 'FONT')]
def shoot(name, exr=False):
    if os.path.exists(f'{out}/{name}.png') or os.path.exists(f'{out}/{name}.exr'): return   # a stopped bake goes on where it was
    r.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'; r.filepath = f'{out}/{name}'; t = time.time(); bpy.ops.render.render(write_still=True); print(name, round(time.time() - t, 1), flush=True)
def view(box, ppu=PPU): bpy.data.objects.remove(sc.camera); c = camera(box, ppu); c.data.dof.use_dof = False; return c
def only(show):
    for o in objs(): o.visible_camera = o in show
def frame(P, air):   # the picture that holds these points, on whole pixels
    q = np.array([screen(*p) for p in P]); a = np.floor((q.min(0) - air) * PPU) / PPU; b = np.ceil((q.max(0) + air) * PPU) / PPU; return [float(a[0]), float(b[0]), float(a[1]), float(b[1])]
def corners(o, M=None): return [K.ROOT.matrix_world.inverted() @ (o.matrix_world @ Vector(c)) for c in o.bound_box]
info = {}
def note(n): json.dump(info, open(f'{out}/{n}.json', 'w'))
if job == 'set': s.skin.hide_render = True; shoot(f'set-{arg}', True)
if job == 'part':   # part:tall:x0,x1,y0,y1 again, laid over the finished set by pack.py
    s.skin.hide_render = True; b = [float(q) for q in what.split(':')[2].split(',')]; V = s.V['box']; W, H = r.resolution_x, r.resolution_y; px = [round((b[0] - V[0]) / (V[1] - V[0]) * W), round((b[1] - V[0]) / (V[1] - V[0]) * W), round((b[2] - V[2]) / (V[3] - V[2]) * H), round((b[3] - V[2]) / (V[3] - V[2]) * H)]
    r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (px[0] + .01) / W, (px[1] + .01) / W, (px[2] + .01) / H, (px[3] + .01) / H; shoot(f'part-{arg}', True); info['at'] = [px[0], H - px[3]]; note(f'part-{arg}')
if job == 'haze': haze(s); shoot(f'haze-{arg}', True)
if job == 'front':   # what the glass throws back
    view([-3.1, 3.1, -2.2, 3.1]); s.shell.hide_render = True; only([s.skin, s.base]); s.base.is_holdout = True; s.moon.visible_glossy = False;   # no white moon in the glass
    shoot('front', True)
if job == 'toys':
    i, n = map(int, arg.split('/')); names = [k for k in D if k not in ('coin', 'meal', 'plan', 'person', 'leave', 'agenda', 'favour', 'rule', 'idea')]; s.shell.hide_render = s.skin.hide_render = True; s.motes.hide_render = True
    film = lambda on: (setattr(sc.view_settings, 'view_transform', 'AgX' if on else 'Standard'), setattr(sc.view_settings, 'look', 'AgX - Medium High Contrast' if on else 'None'), setattr(sc.view_settings, 'exposure', 0 if on else EV)); EV = float(os.environ.get('EV', -1.))   # the room's soft curve makes small red things pink: the pieces get the plain one, darker
    rim(s)
    for name in sorted([k for k in names if not os.environ.get('ONLY') or k in os.environ['ONLY'].split(',')], key=lambda k: (k[0] != 'm' and k[:5] != 'robot' and k != 'crate', k))[i::n]:
        man = name[0] == 'm' and name[1:2].isdigit(); o, d = toy(name, D[name], s.atlas, not man, .95 if man else .47 if name == 'crate' else 1.); at = (0, ground(0, .1), .1); o.location = at; o.rotation_euler = (0, {'b': .2, 'd': .35, 'e': -.75, 'f': .7, 'g': 2.5}.get(name[2], 0) if man else 0, 0); bpy.context.view_layer.update()
        C = corners(o); sh = [(q[0] + (q[1] - at[1]) * .62, ground(q[0], q[2]), q[2] - (q[1] - at[1]) * .5) for q in C] + [(q[0], ground(q[0], q[2]), q[2]) for q in C]; bx = frame(C, .03); bs = frame(sh, .12)
        only([o]); view(bx); sc.cycles.samples = sp; film(0); shoot(name); film(1); info[name] = dict(b=bx, h=float(d[1]), w=float(d[0]))
        if name[-1] != 'p' or not man:
            sc.cycles.samples = 24; only([s.moon]); view(bs, PPU / 2); shoot(name + '.with'); o.hide_render = True; shoot(name + '.without'); info[name]['s'] = bs
        bpy.data.objects.remove(o); note(f'toys{i}')
    info['_foot'] = screen(0, ground(0, .1), .1); note(f'toys{i}')
if job == 'rivals':
    for o in (s.shell, s.skin): o.hide_render = True
    for i in range(4):
        x, z = -2.2, BACKZ + .1; g = small(s, i, s.atlas, x); bpy.context.view_layer.update(); C = corners(g['all'][0]) + [g['top'], (x - 1.2 * .78, g['at'][1] + .6, z), (x + 1.2 * .78, g['at'][1] + .6, z)]; bx = frame(C, .04)
        only([g['shell'], g['all'][0]]); g['skin'].hide_render = True; view(bx); shoot(f'rival{i}'); info[f'rival{i}'] = dict(b=bx, foot=screen(*g['foot']), at=screen(*g['at']), name=screen(*g['name']), num=screen(*g['num']))
        if i == 0: g['skin'].hide_render = False; g['shell'].hide_render = True; only([g['skin']]); shoot('rivalglass', True)
        bs = frame([(x - 1.5, s.shelf, z - 1.), (x + 1.9, s.shelf, z + 1.2)], .02); [setattr(o, 'hide_render', True) for o in (g['shell'], g['skin'])]; view(bs, PPU / 2); only([s.wood]); sc.cycles.samples = 32
        if i == 0: shoot('rival.with'); g['all'][0].hide_render = True; shoot('rival.without'); info['rivalshadow'] = dict(b=bs)
        sc.cycles.samples = sp; [bpy.data.objects.remove(o) for o in (g['shell'], g['skin'], g['all'][0])]; note('rivals')
if job == 'digits':
    p = [s.plate_m @ Vector((x + q * .345, y + e * .53, .02)) for x, y in s.dig for q in (-1, 1) for e in (-1, 1)]; bx = frame(p, 0.)
    for n in range(10): L = digit(s, 0, n, s.font) + digit(s, 1, n, s.font); only(L); view(bx); shoot(f'digit{n}'); [bpy.data.objects.remove(o) for o in L]
    info['digit'] = dict(b=bx); note('digits')
if job == 'icons':   # the pictures on the cards: one toy each on nothing, the lamp from the same side
    i, n = map(int, arg.split('/')); J = json.load(open(HERE + '/../../media/toys.json')); VIEWS = {'echo': (.08, .26), 'dock': (.24, .26), 'coin': (.35, .2), 'agenda': (.3, .16), 'rule': (.3, .2), 'favour': (.15, .12), 'person': (.25, .2), 'leave': (.3, .14), 'robot': (.35, .24), 'robot-mad': (.35, .24)}
    for o in objs(): o.hide_render = True
    s.pane.hide_render = False; s.desk.hide_render = s.inn.hide_render = s.shelfl.hide_render = True; s.front.data.energy = 420; s.key.data.energy *= .62; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.world.node_tree.nodes['Background'].inputs[1].default_value = .42; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .7, 1)
    for name in sorted([k for k in J if not os.environ.get('ONLY') or k in os.environ['ONLY'].split(',')], key=lambda k: J[k])[i::n]:
        yaw, pit = VIEWS.get(name, (.5, .36)); o, d = toy(name, D[name], s.atlas, True, 1.); o.rotation_euler = (0, -yaw * .8, 0); bpy.context.view_layer.update(); bpy.data.objects.remove(sc.camera); c = camera([-1, 1, -1, 1], 128); c.data.dof.use_dof = False; c.data.type = 'ORTHO'; c.data.shift_x = c.data.shift_y = 0
        R = Matrix.Rotation(-pit, 3, 'X'); c.rotation_euler = (-pit, 0, 0); m = K.ROOT.matrix_world.inverted() @ o.matrix_world; V = np.array([m @ v.co for v in o.data.vertices]); inv = np.array(R.inverted()); q = V @ inv.T; a, b = q.min(0), q.max(0); foot = (inv @ np.array([(V[:, 0].min() + V[:, 0].max()) / 2, 0, (V[:, 2].min() + V[:, 2].max()) / 2])); half = max(b[0] - a[0], b[1] - a[1]) / 2 * 256 / 228; mid = R @ Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 20)); c.location = mid; c.data.ortho_scale = 2 * half; r.resolution_x = r.resolution_y = 256
        shoot('icon-' + name); info[name] = dict(half=float(half), foot=[float(foot[0] - (a[0] + b[0]) / 2), float(foot[1] - (a[1] + b[1]) / 2)], w=float(np.ptp(V[:, 0])), d=float(np.ptp(V[:, 2]) * math.sin(pit))); bpy.data.objects.remove(o); note(f'icons{i}')
print('all', round(time.time() - T0))
