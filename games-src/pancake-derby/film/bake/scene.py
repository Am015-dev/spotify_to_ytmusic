"""The breakfast table in the early morning: layout, set, light, camera. build(tall)."""
import food as F, bpy, math, random, numpy as np, kit, mats as M
from food import TAU, sm
from kit import Kit, link, lin
from mathutils import Vector, Matrix
import importlib.util, os
# size: the baked picture in page points (1 point = 1 px at the base window), at: where the middle of the ring lies in it, u: points a unit at the middle of the ring
PLAN = dict(tall=dict(rx=3.10, rz=2.95, size=(524, 860), at=(262, 352), u=50.5, D=13.5, px=2., wall=-9.4), wide=dict(rx=4.75, rz=2.75, size=(1500, 880), at=(750, 372), u=88., D=10.5, px=1.4, wall=-8.3))
PITCH = math.radians(36); BACK = .30; TOP = .27; SUN = Vector((-.84, .43, .16)).normalized()   # towards the sun
def ring(P):   # as in look/set.js: 16 even steps, forward runs left to right in front
    n = 720; a = np.arange(n + 1) / n * TAU; x, z = P['rx'] * np.sin(a), P['rz'] * np.cos(a); L = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]
    def pos(s): d = ((s - 8) / 16) % 1 * L[-1]; t = float(np.interp(d, L, a)); return P['rx'] * math.sin(t), P['rz'] * math.cos(t), math.atan2(math.sin(t) / P['rx'], math.cos(t) / P['rz'])
    return pos
def cup_at(tall): return (-1.40, .42) if tall else (-2.65, .45)
def pile_at(P, tall, on): m = -1 if on == 'first' else 1; return (m * 2.62, 3.32) if tall else (m * (P['rx'] + .55), P['rz'] - .15)
def out_at(tall, i): return (-1.50 + i * .60, 1.12) if tall else (-1.70 + i * .70, .86)

def mug(k, x, z, s=1., col='#e8e2d4', band=None):
    c = F.china(col); pr = [(.0, .02), (.40, .0), (.46, .04), (.50, .25), (.52, .62), (.525, .90), (.50, .925), (.475, .90), (.47, .62), (.44, .22), (.38, .10), (.0, .09)]; k.lathe(x, .10 * s, z, [(a * s, b * s) for a, b in pr], c, n=64)
    k.tube([(x + .48 * s, .85 * s, z + .05), (x + .80 * s, .88 * s, z + .12), (x + .88 * s, .58 * s, z + .14), (x + .74 * s, .32 * s, z + .10), (x + .47 * s, .30 * s, z + .05)], [.075 * s, .065 * s, .06 * s, .065 * s, .08 * s], c, 16, 10)
    k.lathe(x, .0, z, [(0, .03), (.62 * s, .03), (.95 * s, .11 * s), (.97 * s, .13 * s), (.94 * s, .145 * s), (.62 * s, .07 * s), (.0, .06 * s)], c, n=72)
    g = M.G('coffee'); n = g.noise(k=5, d=4, dist=1.5); g_ = g.done(g.bsdf(g.mix(g.ramp(n, .5, .62, 0, .55), (.050, .018, .006), (.24, .11, .04)), .06, Coat_Weight=1.)); k.can(x, .82 * s, z, .474 * s, .474 * s, .01, g_, n=48, b=0)
def jar(k, x, z, s, jam, lid=None, open_=False, h=1.15):
    k.lathe(x, 0, z, [(a * s, b * s) for a, b in ((0, .05), (.44, .05), (.53, .12), (.54, h * .72), (.50, h * .80), (.0, h * .80))], jam, n=56); g = [(0, 0), (.50, 0), (.58, .07), (.59, h * .82), (.55, h * .93), (.46, h), (.46, h + .13), (.49, h + .13)]; k.lathe(x, .005, z, [(a * s, b * s) for a, b in g], F.pane(), n=56)
    if lid: k.lathe(x, (h - .02) * s, z, [(a * s, b * s) for a, b in ((.0, .19), (.45, .19), (.52, .16), (.53, .0), (.50, .0))][::-1], lid, n=60)
def jug(k, x, z, s, syrup):   # little glass jug with maple syrup
    k.lathe(x, 0, z, [(a * s, b * s) for a, b in ((0, .06), (.40, .06), (.52, .16), (.55, .5), (.45, .86), (.0, .87))], syrup, n=56); k.lathe(x, .005, z, [(a * s, b * s) for a, b in ((0, 0), (.44, 0), (.57, .12), (.60, .5), (.49, .92), (.36, 1.2), (.40, 1.42), (.43, 1.44))], F.pane(), n=56)
    k.tube([(x + .36 * s, 1.32 * s, z), (x + .82 * s, 1.36 * s, z + .1), (x + .92 * s, .95 * s, z + .1), (x + .56 * s, .55 * s, z)], .06 * s, F.pane(), 14, 10)
def butterdish(k, x, z, s=1., r=.2):
    k.lathe(x, 0, z, [(a * s, b * s) for a, b in ((0, .03), (.70, .03), (1.0, .13), (1.02, .16), (.98, .17), (.70, .08), (0, .07))], F.china('#8fb0a8', .5), (0, r, 0), 72, 1.15, .82); bu = F.soft('#f6d877', .55, .32, .3, .10, 4)
    v, f = kit._ico(5); q = v.copy(); q = np.sign(q) * np.abs(q) ** .42; q = q / np.maximum(1, 0) ; q[:, 1] = np.where(q[:, 1] > 0, q[:, 1] - .18 * sm(np.hypot(q[:, 0] - .5, q[:, 2] - .4), 1.2, .2), q[:, 1]); q *= (1 + .025 * kit.fbm(v * 1.5, 3))[:, None]; q *= (1 + .10 * sm(-v[:, 1], .1, .9))[:, None]; k.raw(q * (.46 * s, .19 * s, .26 * s), f, bu, kit.mat4((x, .27 * s, z), (0, r, 0))); F.puddle(k, x + .06, .075 * s, z + .05, .56 * s, .035, F.sauce('#f3c23c', .35), 2, 1.2, .25)
def spoon(k, x, z, r, s=1., knife=False):
    A = lambda p: (x + (p[0] * math.cos(r) + p[2] * math.sin(r)) * s, p[1] * s, z + (-p[0] * math.sin(r) + p[2] * math.cos(r)) * s); st = F.steel()
    k.tube([A(p) for p in ((-.1, .07, 0), (.5, .13, 0), (1.3, .09, 0), (1.9, .06, 0))], [.045 * s, .03 * s, .05 * s, .075 * s], st, 14, 10); v, f = kit._ico(4)
    if knife: k.raw(v * (.85, .018, .11), f, st, kit.mat4((x, .07 * s, z), (0, r, 0), (s, s, s)) @ Matrix.Translation((-.85, 0, 0)))
    else: q = v.copy(); q[:, 1] = np.where(v[:, 1] > 0, -v[:, 1] * .75, v[:, 1]); k.raw(q * (.38, .13, .25), f, st, kit.mat4((x, .13 * s, z), (0, r, .05), (s, s, s)) @ Matrix.Translation((-.42, 0, 0)))
def board(k, x, z, text, r):   # a small wooden board for the finish cards
    k.box(x, .06, z, .98, .10, 1.16, M.wood('#b07a45', 'z', .5, 1.6, .4, .1), (0, r, 0), b=.03); n = 150; U, V = np.meshgrid(np.linspace(-.46, .46, n), np.linspace(.26, .56, 60)); st = F.stamp(text, 512, 150, 1.5); a = F.pick(st, (U.ravel() + .46) / .92, .5 + (V.ravel() - .41) / .92); c, s = math.cos(r), math.sin(r); P = np.c_[U.ravel(), V.ravel()]; keep = a.reshape(60, n) > .4; f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(59) for i in range(n - 1) if keep[j, i]]
    k.raw(np.c_[P[:, 0] * c + P[:, 1] * s + x, 0 * P[:, 0] + .1125, -P[:, 0] * s + P[:, 1] * c + z], f, F.soft('#2a1208', 0, .9), smooth=False)
def flower(k, x, z):   # white daisies in a small bottle, far away
    R = random.Random(4); k.lathe(x, 0, z, [(0, 0), (.42, 0), (.46, .1), (.44, .9), (.2, 1.3), (.22, 1.6)], F.pane(), n=40); k.lathe(x, .02, z, [(0, 0), (.38, 0), (.41, .1), (.4, .7), (0, .7)], F.sauce('#9fc4c0', .8), n=40)
    for i in range(9):
        a, q, h = i * 2.4, .35 + .75 * R.random(), 2.3 + 1.1 * R.random(); t = (x + math.cos(a) * q, h, z + math.sin(a) * q * .7); k.tube([(x, .3, z), (x + math.cos(a) * .1, 1.5, z), t], .03, F.soft('#5f8a3a', .2), 6, 5); k.ball(*t, .12, .10, .12, F.soft('#f0b52a', .2), n=2)
        for j in range(12): b = j / 12 * TAU; k.ball(t[0] + math.cos(b) * .24, t[1], t[2] + math.sin(b) * .24, .16, .025, .06, F.soft('#fbf7ee', .4), (0, -b, .15), 2)
def goal(k, S):   # finish between 16 and 1: two paper straws with a chequered band, and a chequered ribbon over the joint
    x, z = S.pos(16.5)[:2]; b, w, r = F.soft('#2b2320', 0, .8), F.soft('#fbf5e8', .2, .8), F.soft('#c22b22', .1, .7); w0 = 1.42; zz = z - .98
    for q in (-w0, w0):
        k.can(q, .74, zz, .055, .055, 1.48, w, n=24)
        for i in range(7): k.ring(q, .14 + i * .22, zz, .056, .024, r, (math.pi / 2 + .35, 0, 0), n=20, k=6)
        k.lathe(q, 0, zz, [(0, 0), (.24, 0), (.25, .05), (.16, .13), (0, .14)], F.soft('#e8c07a', .3, .8, bump=.4), n=30)
    n = 14
    for i in range(n):
        for j in range(3):
            v = []; m = 5
            for u in np.linspace(i / n, (i + 1) / n, m): X = -w0 + 2 * w0 * u; sag = .16 * (1 - (2 * u - 1) ** 2); f = .035 * math.sin(u * 15); v += [(X, 1.40 - sag - j * .17, zz + f), (X, 1.40 - sag - (j + 1) * .17, zz + f)]
            k.raw(v, [(2 * a, 2 * a + 1, 2 * a + 3, 2 * a + 2) for a in range(m - 1)], b if (i + j) % 2 else w)
    for i in range(12):
        for j in range(2): k.box(x + (j - .5) * .13, TOP + .035, z - .74 + i * .13, .13, .012, .13, b if (i + j) % 2 else w, b=0)
def chevrons(k, x, z):   # chocolate arrows on the cloth: this way round
    c = F.sauce('#3a1608', .0)
    for i in range(3): q = x - .62 + i * .58; k.tube([(q - .17, .045, z - .27), (q + .16, .05, z), (q - .17, .045, z + .27)], [.045, .075, .045], c, 14, 8)
def room(S, tall):
    k = Kit(); zb = S.P['wall'] + 2.6; wall = M.paint('#8d9a94', .9, 0, .1, .3); fr = F.china('#efe8da', 0, .5)
    k.box(0, -9, zb - 4, 60, .3, 40, M.wood('#5a3a22', 'x', .6, .3), b=0); k.box(0, -4.6, zb - 2.6, 60, 9.4, .3, wall, b=0); k.box(0, -.20, zb - 2.0, 30, .22, 1.3, fr, b=.05)   # wall under the sill
    for x in (-13, -6.5, 0, 6.5, 13): k.box(x, 6, zb - 2.8, .35, 14, .3, fr, b=.03)
    for y in (2.6, 6.2): k.box(0, y, zb - 2.8, 30, .22, .25, fr, b=.03)
    g = M.G('sky'); y = g.X('ShaderNodeSeparateXYZ', {0: g.tc.outputs['Object']}, out=1); n = g.noise(k=.12, d=5); c = g.mix(g.ramp(y, 1, 13), (1.0, .50, .20), (.62, .52, .60)); tr = g.ramp(g.math('ADD', y, g.math('MULTIPLY', n, 9.)), 5.0, 6.6); c = g.mix(tr, g.mix(g.ramp(g.noise(k=.5, d=4), .35, .65), (.035, .05, .02), (.42, .30, .07)), c); sky = g.done(g.X('ShaderNodeEmission', {0: c, 1: 2.3})); k.box(0, 4, zb - 14, 90, 36, .1, sky, b=0)
    # things on the sill and at the far end of the table, all out of focus
    te = F.china('#c9683a', .2); 
    for x, s in ((-5.4, 1.2), (4.6, 1.0), (8.5, 1.3), (-9.6, 1.4)): k.lathe(x, -.09, zb - 2.0, [(0, 0), (.42 * s, 0), (.62 * s, .95 * s), (.68 * s, .95 * s), (.68 * s, 1.1 * s), (.0, 1.05 * s)], te, n=30); [k.ball(x + random.Random(i * 7 + int(x)).uniform(-.8, .8) * s, 1.25 * s + random.Random(i * 3 + int(x)).uniform(0, 1.3) * s, zb - 2 + random.Random(i).uniform(-.5, .5), .42 * s, .10 * s, .2 * s, F.soft('#4c7a34', .4, .5), (random.Random(i).uniform(-1, 1), i, .5), 2) for i in range(26)]
    k.obj('room')
def build(tall):
    P = PLAN['tall' if tall else 'wide']; S = type('S', (), {})(); S.P = P; S.tall = tall; S.pos = ring(P); random.seed(5); k = Kit(); rx, rz = P['rx'], P['rz']; R = random.Random(11)
    zb, zf = -7.0, (6.0 if tall else 4.6); X = 7.2 if tall else 11.5
    for i in range(-3, 9): k.box(0, -.26 , zb - 1.0 + i * 1.95 + .97, 40, .5, 1.94, M.wood(('#7a4a28', '#6d4124', '#835231')[i % 3], 'x', .38, .8, .5, .05, .35), b=.03)
    F.cloth(-X, X, zb + .35, zf, [(0, 0, rx + 1.0, rz + 1.0)] + [(*pile_at(P, tall, o), 1.0, 1.1) for o in ('first', 'last')], n=620 if tall else 820)
    for s in range(1, 17): x, z, yaw = S.pos(s); F.slice_(x, z, yaw * 1.0 + R.uniform(-.05, .05), s, s)
    # inside the ring: coffee, melting butter
    jam, syr, juice, marm = F.sauce('#8f0d18', .5), F.sauce('#8a3a08', .6), F.soft('#f0a22e', .5, .25, .3, .05), F.sauce('#c85a0c', .5)
    if tall: S.steam = (.62, 1.0, -.80); mug(k, .62, -.80, .92, '#2c7f7c'); butterdish(k, -1.10, -1.08, .58, -.25)
    else: S.steam = (1.55, 1.2, -.50); mug(k, 1.55, -.50, 1.05, '#2c7f7c'); butterdish(k, -.75, -.72, .85, -.2)
    for o in ('first', 'last'): x, z = pile_at(P, tall, o); board(k, x, z, o.capitalize(), -.10 if o == 'first' else .10)
    ging = M.cloth('#b3392e', 60)
    if tall:
        jar(k, -3.0, -4.75, 1.05, jam, ging); jug(k, 2.95, -4.75, 1.05, syr); jar(k, -1.75, -5.6, .85, marm, ging); k.lathe(1.75, 0, -5.7, [(0, .03), (.44, .03), (.56, 1.35), (0, 1.36)], juice, n=40); k.lathe(1.75, .0, -5.7, [(0, 0), (.48, 0), (.62, 1.75)], F.pane(), n=40); flower(k, -4.7, -5.7); jar(k, 4.6, -5.2, 1.1, juice, None)
        fr = [(-3.6, -3.55, .30), (3.75, -3.2, .27), (4.1, -2.75, .22)]; spoon(k, 1.9, 5.15, .25, 1.0); spoon(k, -1.0, 5.55, .12, 1.05, True); fr += [(-3.3, 4.85, .33), (-2.65, 5.2, .28)]; bl = [(3.6, 5.1), (3.9, 4.75), (3.2, 5.45), (-3.7, 3.3), (4.2, 5.3), (0.2, 4.95), (3.35, 2.7)]
    else:
        jar(k, -5.9, -3.7, 1.15, jam, ging); jug(k, 5.9, -3.5, 1.2, syr); jar(k, -4.0, -4.8, .95, marm, ging); k.lathe(4.1, 0, -5.0, [(0, .03), (.46, .03), (.58, 1.4), (0, 1.41)], juice, n=40); k.lathe(4.1, 0, -5.0, [(0, 0), (.5, 0), (.64, 1.8)], F.pane(), n=40); flower(k, -7.9, -5.2); jar(k, 7.7, -5.0, 1.2, marm, ging)
        k.lathe(-8.0, 0, .3, [(0, .03), (1.2, .03), (1.75, .2), (1.78, .24), (1.72, .25), (1.2, .1), (0, .08)], F.china(), n=80); fr = [(-7.6, .2, .36), (-8.3, -.2, .33), (-8.5, .75, .35), (-7.8, .95, .30), (-6.3, 3.4, .30), (6.9, -1.6, .3)]; spoon(k, 7.6, 2.4, 1.15, 1.25); spoon(k, 8.7, 2.0, 1.25, 1.25, True); bl = [(6.9, 1.0), (7.25, .7), (7.3, 1.25), (-6.1, 3.9), (-3.4, 4.2), (3.6, 4.1), (6.6, -2.2)]
    for i, (x, z, s) in enumerate(fr): F.strawberry(k, x, s * (.95 if not (not tall and i < 4) else 1.3), z, s, (1.35 + .3 * math.sin(i * 2.1), 0, i * 1.9))
    for i, (x, z) in enumerate(bl): F.blueberry(k, x, .15, z, .155, (.5 * math.sin(i), i, .6))
    goal(k, S); chevrons(k, 0, rz - 1.08)
    def spot(r):
        if r.random() < .6: x, z, _ = S.pos(r.uniform(0, 16)); q = r.choice((-1, 1)) * r.uniform(.6, 1.1); l = math.hypot(x, z); return x * (1 + q / l), z * (1 + q / l), .03
        return r.uniform(-rx - 1.5, rx + 1.5), r.uniform(-rz - 1, rz + 1.6), .03
    F.crumbs(k, 330 if tall else 420, spot); k.obj('things'); room(S, tall); lights(S, P); return S
def camera(S, P):
    W, H = P['size']; D = P['D']; o = Vector((0, math.sin(PITCH) * D + .3, math.cos(PITCH) * D)); f = P['u'] * D; sc = bpy.context.scene; cam = bpy.data.cameras.new('cam'); co = link(bpy.data.objects.new('cam', cam)); co.location = o; co.rotation_euler = (-PITCH, 0, 0); sc.camera = co
    cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 * f / W; m = max(W, H); cam.shift_x = (W / 2 - P['at'][0]) / W; cam.shift_y = (P['at'][1] - H / 2) / W; cam.clip_end = 200; cam.dof.use_dof = True; cam.dof.focus_distance = D - .6; cam.dof.aperture_fstop = cam.lens / 1000 / (.20 if S.tall else .22); cam.dof.aperture_blades = 7
    c, s = math.cos(PITCH), math.sin(PITCH); S.cam = dict(o=list(o), y=[0, c, -s], z=[0, s, c], f=f, cx=P['at'][0], cy=P['at'][1], w=W, h=H)
def lights(S, P):
    sc = bpy.context.scene; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.42, .55, .85, 1); bg.inputs[1].default_value = .13
    camera(S, P); light(S)
def light(S):
    def rotq(v): return Vector(v).to_track_quat('Z', 'Y').to_euler()
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 8.5; l.color = (1, .62, .30); l.angle = math.radians(2.6); S.sun = link(bpy.data.objects.new('sun', l)); S.sun.rotation_euler = rotq(SUN)
    def area(n, p, size, e, col, to=(0, 0, 0)): l = bpy.data.lights.new(n, 'AREA'); l.size = size; l.energy = e; l.color = col; o = link(bpy.data.objects.new(n, l)); o.location = p; o.rotation_euler = rotq(Vector(p) - Vector(to)); o.visible_camera = False; return o
    k = Kit(); m = F.soft('#4a3320', 0); q = SUN.to_track_quat('Z', 'Y').to_matrix().to_4x4(); c = Matrix.Translation(SUN * 17)   # the side window the sun comes through: frame and bars lie as soft shadows on the cloth, the ring stays in the sun
    for v, w in ((-4.85, .5), (-16.4, 20.), (15.0, 20.)) if S.tall else ((-4.55, .5), (-16.2, 20.), (14.1, 20.)): k.raw(*kit._box(60, w, .1, 0), m, c @ q @ Matrix.Translation((0, v, 0)))   # on the cloth: z = v - .155 x
    o = k.obj('bars'); o.visible_camera = False; o.visible_glossy = False
    area('window', (1, 6.5, -11), 9, 520, (.60, .72, 1)); area('bounce', (4, 7, 12), 9, 210, (1, .80, .62))
def setup(sp=96, denoise=True, scale=100):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = sp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = denoise; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 6; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 4; cy.blur_glossy = 1.; cy.caustics_reflective = cy.caustics_refractive = False; r.use_persistent_data = False; r.resolution_percentage = scale; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .1
