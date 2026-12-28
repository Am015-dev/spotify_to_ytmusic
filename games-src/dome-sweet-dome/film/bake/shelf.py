"""The shelf at night: one snow globe under one lamp. build(tall, geo) -> S. Units: the glass is a ball of radius 3 round (0,0,0); x right, y up, z to the viewer.
Camera and light stand still for both screens, so one bake of a toy serves phone and laptop; only the shelf around the globe differs."""
import sys, os, json, math, random; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../crumb-robbery/film/bake')]
import bpy, numpy as np, kit as K, mats as M
from kit import Kit, link, lin, fbm
from mathutils import Vector, Matrix
P2 = math.pi / 2; DIST, PITCH = 22., .33; CP, SP = math.cos(PITCH), math.sin(PITCH); DESK = -3.42; RIM = -1.5
# what each picture shows, in units at the middle of the glass: left, right, bottom, top; points a unit; height of the shelf behind and its front edge
VIEW = dict(tall=dict(box=(-6.9, 3.7, -15.2, 6.2), ppu=88, shelf=2.72), wide=dict(box=(-7.6, 10.6, -5.4, 5.6), ppu=116, shelf=.36)); BACKZ = -4.4
class S: pass
STEP = int(os.environ.get('STEP', 12)); on = lambda n: STEP >= n   # the twelve passes one by one (knowledge/3d-look/17): STEP=0 is flat, 12 is everything
def ground(x, z): return -.80 - .25 * z   # one even slope: every shadow falls the same way
def screen(x, y, z):   # -> units in the picture plane
    yv = y * CP - z * SP; d = DIST - (z * CP + y * SP); return x * DIST / d, yv * DIST / d
def camera(box, ppu, fstop=True):
    x0, x1, y0, y1 = box; w = x1 - x0; h = y1 - y0; r = bpy.context.scene.render; r.resolution_x, r.resolution_y = round(w * ppu), round(h * ppu)
    c = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', c)); o.location = (0, SP * DIST, CP * DIST); o.rotation_euler = (-PITCH, 0, 0); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 * DIST / w; c.shift_x = (x0 + x1) / 2 / w; c.shift_y = (y0 + y1) / 2 / w; c.clip_end = 300
    c.dof.use_dof = True; c.dof.focus_distance = DIST - 1.2; c.dof.aperture_fstop = c.lens / 1000 / .74; c.dof.aperture_blades = 8; bpy.context.scene.camera = o; return o
# ---------------------------------------------------------------- paint
@M.memo
def tin(atlas):
    """printed sheet metal: the game's own print, lacquer on top, chipped at the edges, dents, grime in the seams, light through awnings and flags"""
    g = M.G('tin'); im = bpy.data.images.load(atlas, check_existing=True); print_ = g.X('ShaderNodeTexImage', {0: g.X('ShaderNodeUVMap', uv_map='uv')}); g.t.nodes['Image Texture'].image = im
    col = g.mix(1., print_, g.X('ShaderNodeAttribute', attribute_name='Col'), 'MULTIPLY'); sep = lambda q: g.X('ShaderNodeSeparateXYZ', {0: g.X('ShaderNodeAttribute', attribute_name='mr', out=1)}, out=q); mr, ro, thin = sep(0), sep(1), sep(2)
    if not on(1): return g.done(g.X('ShaderNodeEmission', {0: col, 1: 1.}))
    col0 = col; R, G_, B = [g.X('ShaderNodeSeparateColor', {0: col}, out=q) for q in range(3)]; win = g.math('MULTIPLY', g.ramp(R, .93, .98), g.math('MULTIPLY', g.ramp(B, .12, .16), g.ramp(B, .40, .32))); bulb = g.math('MULTIPLY', g.ramp(R, .93, .98), g.math('MULTIPLY', g.ramp(G_, .60, .66), g.ramp(B, .11, .08))); em = g.math('ADD', g.math('MULTIPLY', win, 2.2), g.math('MULTIPLY', bulb, 1.8)) if on(12) else 0.   # lamp yellow: windows, bulbs
    big = g.noise(k=2.6, d=3); fine = g.noise(k=16, d=7, rough=.7); chip = 0.; h = 0.
    col = g.X('ShaderNodeGamma', {0: col, 1: 1.3})
    if on(2):   # noise in three sizes, stretched scratches, chips to rust at play size
        col = g.mix(1., col, g.mix(g.ramp(big, .3, .7), (.60, .55, .52), (1.08, 1.04, .98)), 'MULTIPLY'); col = g.mix(g.ramp(fine, .45, .75, 0, .30), col, g.mix(1., col, (.45, .36, .30), 'MULTIPLY')); chip = g.math('MULTIPLY', g.edge(.05), g.ramp(g.noise(k=6, d=6, rough=.7), .46, .51)); chip = g.math('MAXIMUM', chip, g.ramp(g.noise(k=3.2, d=9, rough=.72), .655, .665))
        col = g.mix(chip, col, g.mix(g.ramp(fine, .5, .62), (.36, .32, .28), (.15, .06, .025))); col = g.mix(g.ramp(g.noise((50, 3, 24), 2.2, 3, .3), .68, .74, 0, .4), col, (.55, .50, .42)); col = g.mix(g.math('MULTIPLY', g.up(), g.ramp(big, .3, .75, .02, .14)), col, M.DUST)
    if on(5): col = g.mix(g.ramp(g.ao(.2), .10, .85), g.mix(1., col, (.09, .06, .06), 'MULTIPLY'), col)   # dark corners
    nrm = None
    if on(3): h = g.math('SUBTRACT', g.math('ADD', g.math('MULTIPLY', g.noise(k=3.1, d=2), 2.6), g.math('MULTIPLY', fine, .10)), g.math('MULTIPLY', chip, .35)); nrm = g.bump(h, .6, .05, g.X('ShaderNodeBevel', {'Radius': .03}, samples=3))   # dents, soft edges
    met = g.math('MAXIMUM', mr, g.math('MULTIPLY', chip, .8)) if on(4) else 0.; r = g.math('ADD', g.math('MULTIPLY', ro, .58), g.math('ADD', g.ramp(big, .3, .8, .0, .2), g.math('MULTIPLY', chip, .25))) if on(4) else .6
    sh = g.bsdf(col, r, met, nrm, Coat_Weight=.9 if on(4) else 0., Coat_Roughness=.09, Emission_Color=col0, Emission_Strength=em)
    if on(7): sh = g.X('ShaderNodeMixShader', {0: g.math('MULTIPLY', thin, .7), 1: sh, 2: g.X('ShaderNodeBsdfTranslucent', {0: g.X('ShaderNodeGamma', {0: col0, 1: 1.15})})})
    return g.done(sh)
@M.memo
def dust(a='#6f6686', b='#38304c'):
    """moon dust: flocked, a little glitter"""
    g = M.G('moon'); n = g.noise(k=1.1, d=7, rough=.62); f = g.noise(k=34, d=5, rough=.7); c = g.mix(g.ramp(n, .36, .64), tuple(lin(b)), tuple(lin(a))); c = g.mix(g.ramp(f, .35, .7, 0, .5), c, tuple(lin(a) * 1.2)); c = g.mix(g.ramp(g.geo.outputs['Pointiness'], .505, .55, 0, .5), c, tuple(lin(a) * 1.5)); c = g.mix(g.ramp(g.geo.outputs['Pointiness'], .495, .45, 0, .7), c, tuple(lin(b) * .5)); c = g.mix(g.ramp(g.ao(.5), .1, .85), tuple(lin(b) * .22), c)
    if not on(1): return g.done(g.X('ShaderNodeEmission', {0: tuple(lin(a) * 1.1), 1: 1.}))
    return g.done(g.bsdf(c if on(2) else tuple(lin(a)), .92, 0., g.bump(g.math('ADD', f, g.math('MULTIPLY', n, 2.4)), .8, .05) if on(3) else None, Sheen_Weight=.25))
@M.memo
def shellglass():
    g = M.G('shell'); return g.done(g.X('ShaderNodeBsdfRefraction', {0: (.985, .995, 1.), 1: 0., 'IOR': 1.45}))
@M.memo
def mirror():   # only what the glass throws back; laid over the pieces by the page
    g = M.G('mirror'); f = g.math('MULTIPLY', g.X('ShaderNodeFresnel', {0: 1.42}), g.math('SUBTRACT', 1., g.geo.outputs['Backfacing']))   # the near wall only
    return g.done(g.X('ShaderNodeMixShader', {0: f, 1: g.X('ShaderNodeBsdfTransparent'), 2: g.X('ShaderNodeBsdfGlossy', {0: (1, 1, 1, 1), 1: .012})}))
@M.memo
def turned(col='#b8842f', rough=.2):
    """turned brass: fine rings from the lathe, tarnish in the hollows, rubbed bright on the edges, a few stains"""
    g = M.G('turned' + col); c = lin(col); n = g.noise(k=1.7, d=6, rough=.6); f = g.noise((1.5, 60, 1.5), 2., 3); st = g.ramp(g.noise(k=4.5, d=8, rough=.72), .60, .72, 0, .55); b = g.mix(g.ramp(n, .35, .7), tuple(c), tuple(c * (.66, .58, .46))); b = g.mix(st, b, tuple(c * (.30, .22, .16))); b = g.mix(g.math('MULTIPLY', g.edge(.05), .7), b, tuple(M.np_min(c * 1.5 + .06))); b = g.mix(g.ramp(g.ao(.3), .15, .9), tuple(c * (.10, .07, .05)), b)
    return g.done(g.bsdf(b, g.math('ADD', g.ramp(n, .3, .75, rough, rough + .16), g.math('MULTIPLY', st, .3)), 1., g.bump(g.math('ADD', f, g.math('MULTIPLY', st, .6)), .22, .008)))
@M.memo
def lacquer(col='#5a0806'):
    """thick red lacquer on the ring: deep, wet looking, worn through to brass in a few places on the edge"""
    g = M.G('lacquer'); c = lin(col); n = g.noise(k=1.3, d=5); f = g.noise(k=9, d=8, rough=.7); b = g.mix(g.ramp(n, .3, .7), tuple(c * .65), tuple(c * 1.25)); b = g.mix(g.ramp(g.ao(.2), .1, .8), tuple(c * .1), b)
    chip = g.math('MULTIPLY', g.ramp(f, .64, .655), g.ramp(g.noise(k=2.1, d=3), .52, .58)); b = g.mix(chip, b, tuple(lin('#a87a34'))); scr = g.ramp(g.noise((3, 60, 3), 2.4, 3), .70, .74, 0, .25); b = g.mix(scr, b, tuple(c * 3))
    return g.done(g.bsdf(b, g.math('ADD', g.ramp(n, .3, .7, .22, .34), g.math('MULTIPLY', chip, .2)), g.math('MULTIPLY', chip, .9), g.bump(g.math('SUBTRACT', g.math('MULTIPLY', n, .4), chip), .3, .012), Coat_Weight=1., Coat_Roughness=.05))
@M.memo
def leather(col):
    g = M.G('book' + col); c = lin(col); n = g.noise(k=3, d=6); f = g.noise((30, 30, 30), 1.6, 3); b = g.mix(g.ramp(n, .35, .7), tuple(c * .6), tuple(c * 1.15)); b = g.mix(g.math('MULTIPLY', g.edge(.05), g.ramp(n, .35, .6)), b, tuple(c * .5 + .16)); b = g.mix(g.ramp(g.ao(.2), .1, .8), tuple(c * .1), b)
    return g.done(g.bsdf(b, .55, 0., g.bump(f, .3, .01)))
@M.memo
def pages():
    g = M.G('pages'); return g.done(g.bsdf(g.mix(g.ramp(g.noise((1, 60, 1), 3, 2), .4, .6), (.38, .29, .17), (.62, .52, .36)), .9))
# ---------------------------------------------------------------- the toys of the game
def load(geo): return json.load(open(geo + '/toys.json'))
def toy(name, d, atlas, fit=True, k=1.):
    """a toy as the page knows it: 1.5 wide or 1.8 high at most, standing on y = 0 round x = z = 0. Returns the object and its size"""
    p = np.array(d['p']).reshape(-1, 3); a, b = p.min(0), p.max(0)
    if fit: p = p - ((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2); q = min(1.5 / (b[0] - a[0]), 1.8 / (b[1] - a[1]), 1.3 / (b[2] - a[2])) * k; p = p * q
    else: p = p * k
    p = p + np.array(d['n']).reshape(-1, 3) * .006   # thin sheet has two sides in one place: apart a little, or each shades the other black
    f = np.array(d['i']).reshape(-1, 3); me = bpy.data.meshes.new(name); me.from_pydata(p.tolist(), [], f.tolist()); idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx)
    me.uv_layers.new(name='uv').data.foreach_set('uv', np.array(d['t']).reshape(-1, 2)[idx].ravel()); me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[np.array(d['c']).reshape(-1, 3), np.ones(len(p))].ravel()); mr = np.array(d['m']).reshape(-1, 3); me.attributes.new('mr', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', mr.ravel())
    me.materials.append(tin(atlas)); me.polygons.foreach_set('use_smooth', [True] * len(f)); me.normals_split_custom_set_from_vertices(np.array(d['n']).reshape(-1, 3).tolist()); me.update(); return link(bpy.data.objects.new(name, me)), p.max(0) - p.min(0)
def text(s, p, size, mat, font, r=(0, 0, 0), ext=.012, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = ext; c.bevel_depth = .004; c.align_x = align; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load(font, check_existing=True); c.materials.append(mat); o = link(bpy.data.objects.new('t', c)); o.location = p; o.rotation_euler = r; return o
# ---------------------------------------------------------------- the globe
def globe(s):
    R = random.Random(4); n = 150; v = []; f = []   # the moon: a disc of the slope that ends in the glass
    for j in range(61):
        for i in range(n):
            a = i * math.tau / n; r = j / 60; x, z = 0., 0.
            for _ in range(6): y = ground(x, z); q = math.sqrt(max(.1, 2.93 ** 2 - y * y)) * r; x, z = q * math.cos(a), q * math.sin(a)
            v.append((x, ground(x, z), z))
    v = np.array(v); h = .07 * fbm(v * 1.4, 4) + .035 * fbm(v * 5 + 9, 3)
    for cx, cz, r in ((-1.9, .5, .30), (.35, 1.75, .26), (2.15, .25, .24), (-.75, -2.2, .34), (1.25, -1.6, .3), (-2.2, -.9, .2), (-1.0, 1.9, .16), (1.7, 1.4, .15), (.1, -.7, .2)):
        d = np.hypot(v[:, 0] - cx, v[:, 2] - cz) / r; h += np.where(d < 1, -.20 * r / .3 * (1 - d ** 2.5), 0) + .075 * r / .3 * np.exp(-((d - 1.08) / .22) ** 2)
    v[:, 1] += h; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(60) for i in range(n)]
    k = Kit(); k.raw(v, [q[::-1] for q in f], dust())
    for i in range(46):   # pebbles, more at the edge where nobody stands
        a = R.uniform(0, math.tau); r = 2.72 * R.random() ** .3; x, z = r * math.cos(a), r * math.sin(a); q = R.uniform(.02, .07); k.lump(x, ground(x, z) + q * .25, z, q, q * .7, q, dust('#8d84a0', '#5a5270'), .5, 2, 2.2, i)
    fl = M.G('flake'); fm = fl.done(fl.bsdf((.9, .92, 1), .25, .6))
    for i in range(520): a = R.uniform(0, math.tau); r = 2.8 * R.random() ** .5; x, z = r * math.cos(a), r * math.sin(a); k.raw([(-.014, 0, -.01), (.014, 0, -.01), (0, 0, .015)], [(0, 1, 2)], fm, K.mat4((x, ground(x, z) + .03, z), (R.uniform(-1, 1), R.uniform(0, 6), R.uniform(-1, 1))), False)
    s.moon = k.obj('moon'); k = Kit(); s.motes = k   # flakes that still float
    for i in range(70):
        a = R.uniform(0, math.tau); r = 2.6 * R.random() ** .5; x, z = r * math.cos(a), r * math.sin(a); y = R.uniform(ground(x, z) + .3, 2.3)
        if x * x + y * y + z * z < 7.4: k.raw([(-.016, 0, -.012), (.016, 0, -.012), (0, .005, .02)], [(0, 1, 2)], fm, K.mat4((x, y, z), (R.uniform(-2, 2), R.uniform(0, 6), R.uniform(-2, 2))), False)
    s.motes = k.obj('motes')
    # glass: one shell that bends the room at its edge, one skin that only mirrors
    prof = lambda r: [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(-.62, P2, 60)]
    k = Kit(); k.lathe(0, 0, 0, prof(3.) + prof(2.93)[::-1], shellglass(), n=128); s.shell = k.obj('shell'); k = Kit(); k.lathe(0, 0, 0, prof(3.004), mirror(), n=128); s.skin = k.obj('skin')
    for o in (s.shell, s.skin): o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    # base: red lacquered ring with brass pins, turned brass foot, worn
    red = lacquer(); br = turned(); dk = turned('#8a5c22', .3); k = Kit(); t = lambda q, m, n=160: k.lathe(0, 0, 0, q, m, n=n)
    t([(2.50, -1.80), (2.72, -1.84), (2.86, -1.80), (2.93, -1.70), (2.94, -1.56), (2.88, -1.44), (2.76, -1.38), (2.62, -1.40), (2.58, -1.52)], red)
    t([(2.60, -2.02), (2.80, -2.01), (2.86, -1.96), (2.86, -1.88), (2.78, -1.82), (2.5, -1.80)], br); t([(2.56, -2.16), (2.60, -2.10), (2.56, -2.02)], dk)
    t([(3.08, -3.238), (3.02, -3.112), (2.86, -2.958), (2.70, -2.748), (2.60, -2.538), (2.55, -2.342), (2.56, -2.16)], br); t([(3.10, DESK), (3.28, DESK + .02), (3.32, -3.36), (3.30, -3.28), (3.20, -3.235), (3.04, -3.23)], dk)
    for i in range(44): a = i * math.tau / 44; k.ball(2.955 * math.cos(a), -1.62, 2.955 * math.sin(a), .042, .042, .042, br, n=2)
    s.base = k.obj('base')
def plate(s, font):
    """the brass plate with the counter; s.dig = middle of the two windows"""
    W, H, Y, Z = 2.5, 1.56, -2.62, 3.36; k = Kit(); br = turned('#cfa04a', .26); dk = M.iron('#17161a', .15); tilt = -.10; s.plate_m = K.mat4((0, Y, Z), (tilt, 0, 0)); A = []
    b = lambda x, y, z, w, h, d, m, **q: k.raw(*K._box(round(w, 4), round(h, 4), round(d, 4), q.get('b', .03)), m, s.plate_m @ K.mat4((x, y, z)), False)
    b(0, H / 2 - .20, 0, W, .40, .14, br); b(0, -H / 2 + .09, 0, W, .18, .14, br); [b(q * (W / 2 - .27), -.11, 0, .54, H - .56, .139, br) for q in (-1, 1)]; b(0, -.11, -.05, W - .9, H - .5, .02, dk)
    for q in (-1, 1):
        for r in (-1, 1): k.raw(*K._ico(3), M.brass('#8e6527', .3), s.plate_m @ K.mat4((q * (W / 2 - .13), r * (H / 2 - .13), .07), s=(.062, .062, .035))); k.raw(*K._box(.09, .014, .02, .002), dk, s.plate_m @ K.mat4((q * (W / 2 - .13), r * (H / 2 - .13), .10), (0, 0, q * .5 + r * .3)), False)
    b(0, H / 2 - .39, .06, W - 1.06, .035, .06, dk); s.dig = [(q * .345, -.11) for q in (-1, 1)]; s.plate = k.obj('plate'); m = s.plate_m
def digit(s, i, n, font):   # one leaf pair of the counter with its number
    x, y = s.dig[i]; k = Kit(); lf = M.paint('#1d1b20', .42, .35, .5, .2); q = lambda yy, h: k.raw(*K._box(.66, h, .05, .02), lf, s.plate_m @ K.mat4((x, y + yy, .0)), False); q(.262, .505); q(-.262, .505)
    for e in (-1, 1): k.raw(*K._box(.03, .12, .07, .005), M.brass('#8e6527', .3), s.plate_m @ K.mat4((x + e * .325, y, .01)), False)
    o = k.obj('leaf'); c = M.G('num%d' % 0); m = c.done(c.bsdf(c.mix(c.ramp(c.noise(k=12, d=5), .6, .7, 0, .5), tuple(lin('#f3e6c6')), tuple(lin('#a8987a'))), .5)); t = text(str(n), s.plate_m @ Vector((x, y - .015, .027)), 1.06, m, font, (-.10, 0, 0), .0015); k = Kit(); k.raw(*K._box(.665, .016, .012, .001), M.iron('#050506', 0), s.plate_m @ K.mat4((x, y, .028)), False); return [o, t, k.obj('gap')]
def small(s, i, atlas, x=0., y=None, z=None, k=.78):
    """a rival's globe: smaller, wooden foot in their colour, a cream plate the page writes on"""
    y = s.shelf if y is None else y; z = BACKZ + .1 if z is None else z; col = ['#a5261d', '#1f6f6b', '#c98a1e', '#2f5f97'][i % 4]; b = Kit(); T = lambda *p: (x + p[0] * k, y + p[1] * k, z + p[2] * k); L = lambda prof, m, n=72: b.lathe(x, y, z, [(r * k, h * k) for r, h in prof], m, n=n)
    p = M.paint(col, .3, 1.2, .5, .5); br = turned(); b.box(*T(0, .50, 0), 2.16 * k, .92 * k, 1.7 * k, p, b=.06); b.box(*T(0, .06, 0), 2.3 * k, .12 * k, 1.84 * k, br, b=.02); L([(.98, .95), (1.04, 1.0), (1.02, 1.10), (.92, 1.16)], br); L([(.0, 1.30), (.6, 1.29), (1.0, 1.24)], dust())
    b.box(*T(0, .53, .86), 2.06 * k, .72 * k, .06 * k, br, b=.012); cr = M.cream(); b.box(*T(-.47, .53, .885), 1.0 * k, .62 * k, .05 * k, cr, b=.006); b.box(*T(.51, .53, .885), .92 * k, .62 * k, .05 * k, M.paint('#1d1b20', .42, .2, .3, .2), b=.006)
    o = b.obj('small%d' % i); g = Kit(); pr = lambda r: [(r * k * math.cos(a), 2.04 * k + r * k * math.sin(a)) for a in np.linspace(-.82, P2, 40)]; g.lathe(x, y, z, pr(1.2) + pr(1.165)[::-1], shellglass(), n=72); sh = g.obj('sshell'); g = Kit(); g.lathe(x, y, z, pr(1.204), mirror(), n=72); sk = g.obj('sskin')
    for q in (sh, sk): q.visible_shadow = q.visible_diffuse = q.visible_glossy = False
    return dict(all=[o], shell=sh, skin=sk, at=T(0, 1.3, 0), name=T(-.47, .53, .92), num=T(.51, .53, .92), top=T(0, 3.24, 0), foot=T(0, 0, .95), side=T(1.35, 0, .95))
# ---------------------------------------------------------------- the room
def book(k, x, y, z, w, h, d, col, lean=0., bands=3):   # spine to the viewer, rounded, with raised bands and gold lines
    M0 = K.mat4((x, y, z), (0, 0, lean)); le = leather(col); gd = M.brass('#a8803a', .4); bx = lambda px, py, pz, a, b, c, m, e=.02: k.raw(*K._box(round(a, 4), round(b, 4), round(c, 4), e), m, M0 @ K.mat4((px, py, pz)), False)
    bx(0, h / 2, -d / 2, w - .10, h - .12, d - .08, pages(), .005); [bx(q * (w / 2 - .025), h / 2, -d / 2, .05, h, d, le) for q in (-1, 1)]; n = 14; v = []
    for j in (0, 1):
        for i in range(n): a = math.pi * i / (n - 1); v.append((-math.cos(a) * w / 2, j * h, math.sin(a) * w * .22 - .01))
    k.raw(v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], le, M0); a = np.linspace(0, math.pi, n)
    for q in [.12, .88] + [.12 + .76 * (i + 1) / (bands + 1) for i in range(bands)]:
        t = .035 if .2 < q < .8 else .018; k.raw([(-math.cos(u) * (w / 2 + .012), q * h + e * t, math.sin(u) * (w * .22 + .02) - .01) for e in (-1, 1) for u in a], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], gd if t < .03 else le, M0)
COLS = ['#5a1b17', '#1d3b50', '#6a4c20', '#263f2d', '#3e2639', '#6e2f18', '#212a45', '#4c3c2e']
def books(k, x0, x1, y, z, hs, seed, lean=True):
    R = random.Random(seed); x = x0
    while x < x1: w = R.uniform(.34, .72); book(k, x + w / 2, y, z + R.uniform(-.2, .05), w, R.uniform(*hs), R.uniform(1.6, 2.1), R.choice(COLS), 0, R.choice((2, 3, 4))); x += w + .015
def screw(k, x, y, z, a, m): k.can(x, y + .06, z, .05, .05, .5, m, (0, a, P2), 12); k.can(x + .27 * math.cos(a), y + .09, z - .27 * math.sin(a), .12, .12, .07, m, (0, a, P2), 6)
def room(s, tall, atlas, font):
    k = Kit(); w = M.wood('#5a3118', 'x', .42, .55, .7, .22, .35); w2 = M.wood('#4a2712', 'x', .5, .5, .8, .5, .1)
    E = 14.6 if tall else 5.6; far = [(z, 3.24) for z in np.arange(E, -5, -3.27)]
    for i, (z, d) in enumerate(far): k.box(-1.2 * (i % 2), DESK - .2, z, 46, .4, d - .03, w, b=.035)   # the boards of the desk shelf
    k.box(0, DESK - .55, E + 1.7, 46, 1.1, .3, w2, b=.05); y = s.shelf; k.box(0, y - .17, BACKZ - 1.1, 46, .34, 3.2, w2, b=.045); k.box(0, y - .5, BACKZ - .9, 46, .3, .16, w2, b=.03)
    s.wood = k.obj('wood'); k = Kit(); R = random.Random(8)
    if tall:
        books(k, -9.5, -4.6, DESK, -3.4, (3.4, 5.2), 3); book(k, -4.1, DESK, -3.3, .5, 4.3, 1.8, COLS[0], -.14); books(k, 4.4, 8, DESK, -3.6, (3.2, 5.4), 5); books(k, 1.9, 7, y, -5.6, (1.6, 2.8), 12); books(k, -9, -6.2, y, -5.6, (1.8, 2.6), 14)
    else:
        books(k, -11.5, -4.55, DESK, -3.4, (2.9, 4.5), 21); book(k, -4.0, DESK, -3.4, .55, 4.1, 1.8, COLS[4], .15); books(k, -10.5, -4.3, y, -5.4, (1.9, 3.0), 23)
    s.books = k.obj('books'); k = Kit(); st = M.iron('#6d6a66', .35); br = M.brass()
    if not tall:   # an enamel mug, a paint tin with its brush: somebody works here
        mg = M.paint('#d9cfb8', .3, 1., .4, .3); k.lathe(-6.1, DESK, .9, [(.62, 0), (.70, .05), (.72, 1.35), (.76, 1.4), (.72, 1.42), (.66, 1.36), (.64, .1), (0, .08)], mg, n=64); k.tube([(-5.45, DESK + 1.1, 1.0), (-4.95, DESK + 1.05, 1.15), (-4.95, DESK + .5, 1.15), (-5.45, DESK + .35, 1.0)], .08, mg); k.lathe(-6.1, DESK, .9, [(.0, 1.1), (.67, 1.1)], M.G('tea').done(M.G('tea2').m and M.G('tea').X('ShaderNodeBsdfPrincipled')) if 0 else M.candy('#3a1606'), n=48)
    xs = -4.3 if tall else -4.0
    for x, z, a in () if tall else ((xs, 3.6, .5), (xs - .5, 4.3, 2.2), (xs + .7, 4.6, 3.9), (3.9, 4.7, 1.), (5.2, 4.1, 2.6)): screw(k, x, DESK, z, a, st if a < 2 else br)
    bx, bz = (6.2, 4.3); tall or k.can(bx, DESK + .09, bz, .085, .085, 4.2, M.wood('#a8321f', 'x', .3, .8, .5, .2, .5), (0, .28, P2), 6); s.stuff = k.obj('stuff') if k.v else None
    if not tall:   # a box of spare people, waiting: something to find in the lower right
        D = load(s.geo); o, d = toy('box', D['crate'], atlas, True, 1.75); o.location = (7.1, DESK, .6); o.rotation_euler = (0, -.35, 0); s.box = [o]
        for i, (x, y, z, r, n) in enumerate(((6.55, 1.0, .75, .3, 'm0e'), (7.15, 1.15, .5, -.2, 'm2b'), (7.7, .95, .7, -.6, 'm3a'), (5.3, 0, 1.9, .5, 'm1f'))): o, d = toy('spare', D[n], atlas, False, 2.1); o.location = (x, DESK + y, z); o.rotation_euler = (0, r, 0); s.box.append(o)
    # the window far behind: night, a town, strings of small lamps; only seen out of focus
    k = Kit(); R = random.Random(2)
    if not tall or True:
        for i in range(64): x = -44 + i * 1.9 + R.uniform(-.3, .3); q = ('#ffb45a', '#ffe0b0', '#ff5a4a', '#9cc4ff', '#ffb45a', '#ff7a5a')[i % 6]; k.ball(x, ((15.5 if i % 2 else 5.) if tall else 9.2) + 2.0 * math.sin(i * .5) + .5 * math.sin(i * 1.9), -44., .42, .42, .42, M.glow(q, 9.), n=2)
        for i in range(150): k.box(R.uniform(-60, 60), R.uniform(-26, 1) if tall else R.uniform(-20, 1), -58, R.uniform(.5, .9), R.uniform(.6, 1.2), .1, M.glow(R.choice(('#ffb060', '#ffcf90', '#ff9a50', '#7ea6e8')), R.choice((1., 2.4, 4.5))), b=0)
        k.box(0, 6, -62, 220, 120, .3, M.glow('#10224e', .5), b=0); wf = M.wood('#2c1a10', 'y', .6)
        for x in (-17, -6.5, 4, 14.5): k.box(x, 2, -18, .55, 40, .4, wf, b=.04)
        for q in (-7.5, 7): k.box(0, q, -18, 60, .5, .4, wf, b=.04)
    s.far = k.obj('far')
def lamp(s, tall):
    """one brass reading lamp, upper left; its shade is seen on the laptop"""
    k = Kit(); x, y, z = (-6.6, 6.3, 3.4) if tall else (-5.3, 4.0, 1.8); r = (.42, 0, .62); m = K.mat4((x, y, z), r); en = M.paint('#0e2f25', .22, .9, .35, .3); wt = M.paint('#e9dfc6', .4, .2, 0); br = M.brass()
    sh = [(1.45, -.75), (1.47, -.70), (1.30, -.25), (.95, .25), (.5, .62), (.32, .72), (.30, .95), (.2, 1.0)]; g = Kit(); g.lathe(0, 0, 0, sh, en, n=72); g.lathe(0, 0, 0, [(1.43, -.74), (1.26, -.25), (.9, .22), (.4, .56), (0, .6)], wt, n=72); g.ring(0, -.73, 0, 1.46, .035, br, (P2, 0, 0), n=72); g.ball(0, -.12, 0, .3, .36, .3, M.glow('#ffd6a0', 26.), n=3); g.can(0, 1.12, 0, .14, .16, .3, br); o = g.obj('lamp'); o.matrix_local = m
    k.tube([m @ Vector((0, 1.2, 0)), m @ Vector((0, 1.9, -.1)), (x - 2.0, y + 2.6, z - 1.6), (x - 4.0, y + 1.2, z - 2.6)], .075, br, n=14); s.arm = k.obj('arm'); s.lampo = [o, s.arm]
    for q in s.lampo: q.visible_shadow = False
def lights(s, tall):
    sc = bpy.context.scene; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.13, .20, .42, 1); bg.inputs[1].default_value = .16
    def area(n, p, size, e, col, to, spread=math.pi): l = bpy.data.lights.new(n, 'AREA'); l.shape = 'DISK'; l.size = size; l.energy = e; l.color = col; l.spread = spread; o = link(bpy.data.objects.new(n, l)); o.location = p; o.rotation_euler = (Vector(p) - Vector(to)).to_track_quat('Z', 'Y').to_euler(); return o
    s.key = area('key', (-8.2, 10.5, 8.5), 1.7, 2050, (1, .72, .43), (.1, -1.2, .3), .86); s.desk = area('desk', (-1 if tall else 6.5, 9, 13), 3., 620, (1, .66, .36), (-1 if tall else 6.8, DESK, 6 if tall else 1.5), .8); s.desk.visible_camera = s.desk.visible_glossy = False; s.cool = area('cool', (8, 6, -10), 6., 1300, (.36, .54, 1), (0, 0, 0)); s.front = area('front', (6, 5, 16), 9., 300, (.55, .70, 1), (1, -1, 0)); s.key.visible_glossy = False
    s.shelfl = area('shelfl', (-1.5 if tall else 5.8, s.shelf + 5.5, 1.5), 1.6, 330, (1, .74, .46), (-2.2 if tall else 5.8, s.shelf + .6, BACKZ), 1.5); s.shelfl.visible_camera = s.shelfl.visible_glossy = False
    b = bpy.data.lights.new('in', 'POINT'); b.energy = 10; b.color = (1, .72, .42); b.shadow_soft_size = .5; s.inn = link(bpy.data.objects.new('in', b)); s.inn.location = (-.6, 2.1, .9); s.inn.visible_glossy = s.inn.visible_camera = s.inn.visible_transmission = False; s.key.visible_camera = False
    s.key.data.use_shadow = on(6); s.key.data.color = (1, .74, .46) if on(1) else (1, 1, 1)
    for l in (s.cool, s.front, s.inn): l.data.use_shadow = on(6)
    k = Kit(); g = M.G('pane'); e = g.done(g.X('ShaderNodeEmission', {0: (.62, .78, 1, 1), 1: 5.})); [k.box(-9.5 + x * 1.75, 8.2 + y * 2.3, 15 - x * .5, 1.6, 2.1, .05, e, (.5, .55, 0), b=0) for x in (0, 1) for y in (0, 1)]; w1 = g2 = M.G('card1'); w1 = g2.done(g2.X('ShaderNodeEmission', {0: (1, .62, .30, 1), 1: 5.5})); g3 = M.G('card2'); w2 = g3.done(g3.X('ShaderNodeEmission', {0: (.40, .56, 1, 1), 1: 2.2}))
    k.box(-15, 1.5, 7, .1, 11, 5, w1, (0, .1, 0), b=0); k.box(-4, -1.5, 23, 3.2, 9, .1, w1, (0, .3, 0), b=0); k.box(14, 3, 6, .1, 12, 3, w2, (0, -.3, 0), b=0); s.pane = k.obj('pane'); s.pane.visible_camera = s.pane.visible_diffuse = s.pane.visible_shadow = False   # a window behind us: seen only in glass and brass
def haze(s):   # only the air in the lamp's beam, all else black; the page's picture gets it added in light
    sc = bpy.context.scene; bk = M.G('black'); mt = bk.done(bk.bsdf((0, 0, 0), 1., Specular_IOR_Level=0.))
    for o in list(sc.objects):
        if o.type in ('MESH', 'FONT'): o.data.materials.clear(); o.data.materials.append(mt); o.hide_render = o in (s.shell, s.skin, s.pane, s.motes, s.far)
        if o.type == 'LIGHT' and o is not s.key: o.hide_render = True
    g = M.G('air'); v = g.X('ShaderNodeVolumeScatter', {0: (1, .92, .8, 1), 'Density': g.math('MULTIPLY', g.ramp(g.noise(k=.35, d=5, dist=.6), .25, .8), .030), 'Anisotropy': .3}); g.t.links.new(v, g.o.inputs[1]); k = Kit(); k.box(0, 4, 2, 30, 17, 14, g.m, b=0); k.obj('air'); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; sc.cycles.volume_step_rate = 2.
def rim(s):
    if not on(10): return
    def spot(n, p, e, col): l = bpy.data.lights.new(n, 'AREA'); l.shape = 'DISK'; l.size = 2.4; l.energy = e; l.color = col; l.spread = 1.; o = link(bpy.data.objects.new(n, l)); o.location = p; o.rotation_euler = (Vector(p) - Vector((0, .1, 0))).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False
    spot('rimc', (6.5, 4.2, -8.5), 5200, (.34, .55, 1)); spot('rimw', (-6.5, 3.4, -8), 2600, (1, .62, .30))
def build(tall, geo, ppu=None, bare=False):
    K.reset(); s = S(); s.tall = tall; V = VIEW['tall' if tall else 'wide']; s.V = V; s.shelf = V['shelf']; s.geo = geo; font = geo + '/litho.ttf'; atlas = geo + '/atlas.png'; s.font, s.atlas = font, atlas; globe(s); plate(s, font); room(s, tall, atlas, font); lamp(s, tall); lights(s, tall); s.cam = camera(V['box'], ppu or V['ppu']); return s
def setup(sp=96, pc=100, film=True):
    import scene as crumb; crumb.setup(sp, True, pc); cy = bpy.context.scene.cycles; cy.max_bounces = 9; cy.transmission_bounces = 7; cy.glossy_bounces = 4; cy.adaptive_threshold = .025; bpy.context.scene.render.threads_mode = 'AUTO'
