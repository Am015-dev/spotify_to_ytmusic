"""The table itself: old oak, candle light from the left, the room behind it. wide = laptop, tall = phone. Nothing busy in the middle, that is where we play."""
from kit import *
import tokens as T
from figures import candle, thread

def oak(rings=(), seed=0):
    n = N('oak'); loc = n('ObjectInfo').outputs['Random']; off = n('CombineXYZ', X=n.math('MULTIPLY', loc, 91.0), Y=n.math('MULTIPLY', loc, 37.0), Z=0.0).outputs[0]; add = n('VectorMath', {'operation': 'ADD'}); n.put(add.inputs[0], n('TexCoord').outputs['Object']); n.put(add.inputs[1], off); P = add.outputs[0]
    m = lambda s: n('Mapping', Vector=P, Scale=s).outputs[0]
    big = n.noise(m((.05, .34, .3)), 1.6, 4, .55, 1.2); fib = n.noise(m((.09, 2.6, 2)), 2.2, 8, .68, .3); pore = n.noise(m((.35, 9, 8)), 2.0, 3, .6)
    wv = n('TexWave', {'bands_direction': 'Y'}, Vector=m((.05, 1, 1)), Scale=.32, Distortion=5.5, Detail=3.0, Detail_Scale=.6).outputs[1]
    c = n.mix(n.ramp(big, [(.3, 0.0), (.7, 1.0)]), '#5b4029', '#8a6746'); c = n.mix(n.math('MULTIPLY', n.ramp(fib, [(.36, 1.0), (.6, 0.0)]), .62), c, '#2c1c11'); c = n.mix(n.math('MULTIPLY', wv, .22), c, '#a68260'); c = n.mix(n.math('MULTIPLY', n.ramp(pore, [(.3, 1.0), (.42, 0.0)]), .5), c, '#1f1108')
    c = n.mix(n.math('MULTIPLY', n('MapRange', Value=loc, From_Min=0.0, From_Max=1.0, To_Min=0.0, To_Max=.3).outputs[0], 1.0), c, '#3a2314')
    W = n('NewGeometry').outputs['Position']; ro = n.math('ADD', .5, n.math('MULTIPLY', fib, .22)); nb = n.noise(n('Mapping', Vector=W, Scale=(.3, .3, .3)).outputs[0], 1.4, 4)
    for x, y, r in rings:   # where wet mugs stood
        d = n('VectorMath', {'operation': 'DISTANCE'}); n.put(d.inputs[0], W); d.inputs[1].default_value = (x, y, 0); q = n.math('ABSOLUTE', n.math('SUBTRACT', d.outputs['Value'], r)); k = n.math('MULTIPLY', n.ramp(q, [(.16, 1.0), (.4, 0.0)]), n.ramp(nb, [(.36, .1), (.55, .85)])); c = n.mix(n.math('MULTIPLY', k, .75), c, '#1d0f07'); ro = n.math('SUBTRACT', ro, n.math('MULTIPLY', k, .22))
    n.bsdf(c, ro, n.bump(pore, .05, .5, n.bump(fib, .16, .6, n.bump(big, .5, .35))), spec=.38); return n.m

def cutmark(x, y, L, a): s = Shape(); s.plate([(-L / 2, 0), (0, -.075), (L / 2, 0), (0, .075)], 0, .012); s.mesh(plain('#1b0d06', .95, b=0), at=Matrix.Translation((x, y, .004)) @ rot(0, 0, a)); s = Shape(); s.plate([(-L / 2, .09), (0, .07), (L / 2, .09), (0, .13)], 0, .02); s.mesh(plain('#a87a50', .8, b=0), at=Matrix.Translation((x, y, .004)) @ rot(0, 0, a))
def table(x0, x1, y0, y1, rings, seed=4):
    m = oak(rings); y = y1; random.seed(seed); i = 0
    while y > y0:
        w = random.uniform(7.2, 9.4); X = [x0, x1]
        if i % 3 == 1: X = [x0, x0 + (x1 - x0) * random.uniform(.3, .42), x1]
        for a, b in zip(X, X[1:]):
            s = Shape(); s.box((0, 0, 0), (b - a - .12, w - .2, 2.6)); o = s.mesh(m, True, .22, at=Matrix.Translation(((a + b) / 2, y - w / 2, -1.3 + random.uniform(-.06, .02))) @ rot(random.uniform(-.25, .25), 0, 0))
            for e in ((a + 1.1, 1), (b - 1.1, 1)):
                for q in (-1, 1): Shape().ell((e[0], y - w / 2 + q * w * .27, -.02), (.36, .36, .13), seg=14).mesh(metal('#4b4a4a', .5, .5))
        y -= w; i += 1
    Shape().box(((x0 + x1) / 2, (y0 + y1) / 2, -3.6), (x1 - x0, y1 - y0 - 1, 1.6)).mesh(plain('#100804', 1, b=0))
def mug(foam=1):   # staves, two iron hoops, beer up to the rim
    st = wood('#b98048', '#8f5b2e', '#54311a', 1.2, 'z', .01); n = 16
    for i in range(n):
        a = i / n * 6.28318; r0, r1 = 3.3, 2.85; s = Shape(); s.box((0, 0, 0), (1.27, .5, 7.2)); s.mesh(st, True, .1, at=rot(0, 0, math.degrees(a)) @ Matrix.Translation((0, -3.02, 3.7)) @ rot(-3.4))
    for z, r in ((1.2, 3.52), (5.7, 3.22)): Shape().lathe([(r, z - .38), (r + .12, z - .34), (r + .06, z + .34), (r - .05, z + .38)], seg=48).mesh(metal('#77787c', .4, .35))
    h = Shape(); h.tube([(3.0, 0, 5.9), (4.9, 0, 6.3), (5.6, 0, 4.4), (4.9, 0, 2.3), (3.2, 0, 1.9)], [.5, .55, .52, .55, .5], 12); h.carve(st, .12, 3, .03, .8)
    Shape().lathe([(.01, 6.3), (2.75, 6.3)]).mesh(plain('#7a3d0c', .06, coat=1, b=0))
    if foam:
        s = Shape(); random.seed(6)
        for i in range(70): a = random.uniform(0, 6.283); r = 2.7 * math.sqrt(random.random()); s.ell((r * math.cos(a), r * math.sin(a), 6.6 + .75 * (1 - (r / 2.9) ** 2) * random.random()), random.uniform(.35, .85), seg=12)
        s.tube([(-1.8, -2.5, 7.0), (-2.0, -3.3, 6.6), (-1.95, -3.5, 5.0), (-1.9, -3.6, 3.9)], [.6, .4, .3, .38], 10); s.carve(plain('#f6ead0', .55, sss=.4, dark='#dcc79a', b=.05, sc=5), .12, 2, .06, .5)
def loaf():
    n = N('crust'); z = n('SeparateXYZ', Vector=n('TexCoord').outputs['Object']).outputs[2]; nz = n.noise(n.coord(), .8, 7, .65); c = n.mix(n.ramp(nz, [(.32, 0.0), (.68, 1.0)]), '#6b3410', '#c98238'); fl = n.math('MULTIPLY', n.ramp(n.noise(n.coord(), 1.7, 8, .75), [(.47, 0.0), (.6, 1.0)]), n.ramp(n('MapRange', Value=z, From_Min=1.0, From_Max=5.0).outputs[0], [(.3, 0.0), (.9, .75)])); n.bsdf(n.mix(fl, c, '#f1e3c4'), .8, n.bump(nz, .25, .6), spec=.2)
    Shape().ell((0, 0, 2.4), (6.6, 5.0, 3.0)).ell((0, 0, 1.6), (6.8, 5.2, 1.6)).carve(n.m, .16, 5, .12, 1.8); cr = plain('#edd0a0', .9, dark='#c99a5c', b=.12, sc=4)
    for i in range(-1, 2): s = Shape(); s.tube([(i * 2.7 - 1.3, -2.9, 4.35), (i * 2.7, -.2, 5.42 - abs(i) * .32), (i * 2.7 + 1.0, 2.6, 4.6)], [.1, .55, .1], 14); s.carve(cr, .1, 2, .12, .5)
def knife(): 
    s = Shape(); s.plate([(0, -.55), (8.5, -.6), (10.6, .35), (9.6, .62), (0, .6)], .3, .12); s.mesh(metal('#c2c6c8', .22, .16), False, .05); s = Shape(); s.tube([(.2, 0, .4), (-2, .05, .5), (-4.2, -.1, .5), (-5.4, -.35, .45)], [.55, .68, .6, .75], 16); s.carve(wood('#8a5a34', '#5f3a1e', '#2f1a0c', 1, 'x'), .1, 2, .03, .8); Shape().cone((-.1, 0, .4), (.5, 0, .4), .72, .62, sq=.8).mesh(metal('#b98a3a', .3, .1))
def slice_of_bread(): s = Shape(); s.plate([(2.6 * math.cos(a * .3142) * (1 + .1 * math.cos(a * .6283)), 1.9 * math.sin(a * .3142)) for a in range(20)], .05, .7); s.mesh(plain('#e9cd9a', .95, dark='#c69a5e', b=.25, sc=3), False, .08); s = Shape(); s.tube([(2.68 * math.cos(a * .3142) * (1 + .1 * math.cos(a * .6283)), 1.97 * math.sin(a * .3142), .4) for a in range(22)], .38, 10, 2); s.mesh(plain('#8f4f1c', .8, dark='#5f2e0c', b=.08))
def pipe():
    m = wood('#8f4a22', '#6a2f12', '#3a1608', 1.3, 'z', .0, .3); s = Shape(); s.lathe([(.3, 0), (1.0, .15), (1.3, 1.0), (1.22, 2.3), (1.0, 2.7), (.72, 2.7), (.72, 1.6), (.01, 1.5)], sq=1); s.tube([(.7, 0, .75), (2.4, 0, .85), (4.0, 0, 1.3)], [.62, .42, .36], 16); s.mesh(m); Shape().cone((3.85, 0, 1.26), (4.35, 0, 1.42), .42, .42).mesh(metal('#c9a24a', .25, .05)); Shape().tube([(4.3, 0, 1.4), (6.4, 0, 1.75), (8.2, 0, 1.35)], [.34, .26, .3], 12).mesh(plain('#17110d', .18, coat=.6, b=0)); Shape().ell((0, 0, 1.75), (.72, .72, .45)).mesh(ember())
def crumbs(cx, cy, r, n, seed=1):
    random.seed(seed); m = plain('#e0b878', .95, dark='#8f5a24', b=.1, sc=5); s = Shape()
    for i in range(n): a = random.uniform(0, 6.283); q = r * math.sqrt(random.random()); k = random.uniform(.07, .24) * (1 if random.random() < .9 else 1.7); s.ell((cx + q * math.cos(a), cy + q * math.sin(a) * .7, k * .6), (k, k * random.uniform(.6, 1), k * .75), (0, 0, random.uniform(0, 180)), 8)
    s.mesh(m)
def waxdrops(P):
    m = plain('#efdcb2', .32, sss=.5, coat=.3, dark='#dfc48c', b=.02)
    for x, y, r in P: Shape().ell((x, y, 0), (r, r * .9, r * .28)).ell((x + r * .7, y - r * .5, 0), (r * .55, r * .5, r * .2)).mesh(m)
def candles(k=1, light=900):
    m = plain('#f0dfb6', .35, sss=.5, coat=.25, dark='#dfc48c', b=.05, sc=.8); Shape().lathe([(.01, 0), (5.4, 0), (6.0, .5), (6.3, .9), (6.0, .95), (5.2, .45), (.01, .4)], seg=56).mesh(metal('#5c564e', .45, .5)); s = Shape().ell((0, 0, .4), (4.9, 4.7, .75)); random.seed(12)
    for i in range(15): a = i * .42; s.ell((4.0 * math.cos(a), 3.9 * math.sin(a), .55), (random.uniform(.7, 1.3), random.uniform(.6, 1.1), random.uniform(.35, .7)))
    for x, y, r, h in ((-1.7, 1.2, 1.35, 9), (1.7, .9, 1.25, 6), (.1, -1.9, 1.45, 3.6)):
        for i in range(8): a = i * .8 + x; q = random.uniform(.3, .9) * h; s.tube([(x + math.cos(a) * r, y + math.sin(a) * r, h), (x + math.cos(a) * r * 1.12, y + math.sin(a) * r * 1.12, h - q * .6), (x + math.cos(a) * r * 1.1, y + math.sin(a) * r * 1.1, h - q)], [.12, .2, .3], 8)
    s.carve(m, .11, 2, .0); 
    for x, y, r, h in ((-1.7, 1.2, 1.35, 9), (1.7, .9, 1.25, 6), (.1, -1.9, 1.45, 3.6)): candle((x, y, .4), r, h - .4, light)
def dog():   # the tavern's dog has laid his nose on the board and hopes for bread; looks towards +x
    fur = plain('#7a5233', .85, dark='#4a2f1c', sc=.5, b=.05); s = Shape(); s.ell((-6.2, 0, 4.4), (5.2, 5.0, 4.6)).tube([(-4, 0, 3.6), (0, 0, 2.7), (3.0, 0, 2.3)], [3.7, 2.65, 2.1], 22).ell((2.6, 0, 2.2), (2.0, 2.15, 1.75)).ell((1.6, -1.2, 1.5), (2.3, 1.25, 1.4)).ell((1.6, 1.2, 1.5), (2.3, 1.25, 1.4)).ell((-3.0, -2.2, 6.4), (1.3, 1.2, .9)).ell((-3.0, 2.2, 6.4), (1.3, 1.2, .9))
    o = s.carve(fur, .22, 6, .0); wh = plain('#dcc7a4', .9, dark='#b99a70', sc=.6)
    for sg in (-1, 1): e = Shape().tube([(-6.4, sg * 3.6, 7.8), (-5.6, sg * 5.6, 6.6), (-4.6, sg * 6.2, 3.6), (-4.2, sg * 5.7, 1.4)], [1.3, 1.9, 1.9, .8], 16); f = e.carve(plain('#4f321d', .85, dark='#33200f', sc=.6), .2, 4, 0); hair(f, 9000, .7)
    hair(o, 60000, .55); Shape().ell((4.45, 0, 3.05), (.95, 1.25, .9)).ell((4.6, 0, 2.5), (.5, .55, .6)).carve(plain('#120d0c', .22, coat=.7, b=.03, sc=7), .08, 3, 0)
    for sg in (-1, 1): Shape().ell((5.15, sg * .52, 3.0), (.32, .24, .26)).mesh(plain('#020101', .5, b=0)); Shape().ell((-1.75, sg * 2.0, 5.45), (.72, .74, .72)).mesh(plain('#2a1509', .04, coat=1, b=0)); Shape().tube([(-2.4, sg * 2.0, 6.0), (-1.7, sg * 2.45, 6.15), (-1.05, sg * 2.15, 5.85)], [.2, .32, .2], 10).mesh(plain('#2b1a10', .8))
def hair(o, n, L):
    p = o.modifiers.new('h', 'PARTICLE_SYSTEM').particle_system.settings; p.type = 'HAIR'; p.count = n // 8; p.hair_length = L; p.use_advanced_hair = True; p.child_type = 'INTERPOLATED'; p.rendered_child_count = 8; p.normal_factor = .012; p.tangent_factor = .05; p.object_align_factor = (-.09, 0, -.03); p.factor_random = .02; p.root_radius = 1.0; p.radius_scale = .035; p.material = 1
def gauntlet():   # somebody took it off to play; points towards -x
    m = metal('#9aa0a4', .3, .22); le = plain('#4a2d1a', .8, dark='#2c180c')
    Shape().lathe([(2.3, 0), (2.5, 2), (3.1, 4.2), (4.0, 6.0), (4.15, 6.15), (3.9, 6.05), (3.0, 4.2), (2.35, 2), (2.1, 0)], (3.0, 0, 2.7), 40, rot(0, 90), .72).mesh(m); Shape().ell((3.2, 0, 2.5), (2.2, 2.2, 1.7)).ell((0, 0, 1.7), (3.3, 2.6, 1.3)).carve(le, .16, 3, 0)
    for i in range(4): Shape().lathe([(2.75 - i * .08, 0), (2.9 - i * .08, .1), (2.75 - i * .08, 1.35), (2.6, 1.4)], (2.6 - i * 1.15, 0, 1.45), 36, rot(0, -84), .62).mesh(m)
    for j, y in enumerate((-1.95, -.65, .65, 1.9)):
        L = (3.6, 4.5, 4.7, 4.0)[j]; Shape().tube([(-2.2, y, 1.6), (-3.6, y * 1.12, 1.9), (-2.4 - L, y * 1.2, .7)], [.62, .62, .5], 12).mesh(le)
        for i in range(4): t = i / 4; x = -2.6 - t * L * .92; z = 1.95 + .25 * math.sin(t * 4) - t * 1.0; Shape().lathe([(.70, 0), (.78, .08), (.7, L * .27), (.6, L * .28)], (x, y * (1.06 + .1 * t), z), 20, rot(0, -90 - 22 * t), 1).mesh(m)
    Shape().tube([(1.0, -2.4, 1.6), (-.8, -3.7, 1.3), (-2.8, -4.0, .8)], [.75, .7, .5], 12).mesh(le)
    for i in range(3): Shape().lathe([(.8, 0), (.88, .08), (.8, 1.15), (.7, 1.2)], (.2 - i * 1.05, -3.0 - i * .45, 1.5 - i * .24), 20, rot(0, -96) @ rot(0, 0, 0), 1).mesh(m)
def room(y=22):   # behind the table: dark boards, a hearth far off, a few other candles. All of it out of focus
    dk = plain('#2a1a10', .95, dark='#120a06', sc=.12, b=0); Shape().box((0, 150, 0), (420, 2, 140)).mesh(dk); Shape().box((0, 90, -34), (420, 200, 1)).mesh(plain('#3a2616', .9, dark='#1a0f08', sc=.1, b=0))
    for x in (-120, -62, 18, 92): Shape().box((x, 140, 0), (5, 5, 140)).mesh(plain('#1a0f08', 1, b=0))
    e = N('fire'); e.put(e.out.inputs[0], e('Emission', Color=rgb('#ff8a2a'), Strength=9.0).outputs[0]); st = plain('#4a4038', .95, dark='#2a221c', sc=.2, b=0); Shape().box((52, 146, -6), (46, 8, 50)).mesh(st); Shape().box((52, 141, -14), (28, 2, 20)).mesh(e.m); point((52, 120, -8), 6, 90000, '#ff8a3a')
    g = N('flames'); g.put(g.out.inputs[0], g('Emission', Color=rgb('#ffb45e'), Strength=30.0).outputs[0])
    for x, yy, z in ((-84, 118, -6), (-78, 121, -4), (-30, 128, -3), (112, 112, -7), (8, 132, 2), (-128, 100, -6)): Shape().ell((x, yy, z), .8).mesh(g.m); point((x, yy - 3, z + 1), 1, 5000)
    for x, yy in ((-84, 112), (-28, 118), (108, 104)): Shape().box((x, yy, -14), (36, 12, 2)).mesh(dk)
def far(x, k=0):   # the next table: a candle and two mugs, soft in the dark; the glow of the hearth on the floor boards
    m = plain('#6a4222', .8, dark='#3a2212', sc=.15, b=0); Shape().box((x, 47, -9), (34, 13, 1.5)).mesh(m); put(candle, (x - 8, 45, -8.2), 0, 1, (0, 0, 0), 1.3, 5, 2600); put(mug, (x + 3, 46, -8.2), 40, .9); put(mug, (x + 9, 44, -8.2), 160, .8, 0); point((x + 60, 60, -22), 5, 60000, '#ff7a2a'); point((x - 50, 62, -24), 4, 26000, '#ff9a4a')
def camera(path, w, h, at, d, elev, fov, focus, fstop=.35):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o; e = math.radians(elev); v = Vector((0, -math.cos(e), math.sin(e))); o.location = Vector(at) + v * d; o.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(fov); c.clip_end = 900
    c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop; s.render.resolution_x = w; s.render.resolution_y = h; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
def tablelight(cx, cy, k=1.0):   # a broad soft candle light over the place we play, falling off to the right
    area((cx - 62, cy + 6, 44), (cx + 4, cy - 4, 0), 13, 100000 * k, '#ffd9ac'); area((cx + 14, cy - 50, 60), (cx, cy, 0), 60, 60000 * k, '#fff0dc'); world('#4a4658', .4)
def wide(path, K):
    room(); table(-60, 60, -46, 21, ((19, 8, 3.7), (21.5, 5.5, 3.7), (-12, -14, 3.6), (27, -19, 3.6)))
    put(candles, (-31, 12.5, 0), 0, 1.0); put(mug, (31.5, 15, 0), -38, 1.0); put(mug, (24, 18, 0), 200, .92, 0); put(loaf, (39, 3, 0), 24, .95); put(knife, (30.5, -4.2, 0), 68, .92); put(slice_of_bread, (31, 4.5, 0), 20, .9); crumbs(30, 1, 7, 70); crumbs(4, -4, 26, 26, 5)
    put(dog, (-29.6, -15.2, 0), 14, .72); put(gauntlet, (32.5, -12.5, 0), 14, .9); put(pipe, (-23.5, 17, 0), 152, .85); waxdrops(((-22.5, 9, .8), (-21, 6.5, .45), (-24.5, 4.8, .6), (-18, 11, .35), (12, 14, .4))); far(-6); far(16, 1)
    for x, y, L, a in ((-8, 7, 5, 24), (-6.6, 6.2, 4, 31), (13, -9, 6, -18), (6, 2, 3, 70), (-17, -3, 4, -40), (20, -13, 5, 12), (2, -19, 7, 8), (9.5, 11, 3.4, -52)): cutmark(x, y, L, a)
    tablelight(0, 0); camera(path, round(2560 * K), round(1432 * K), (0, -3.6, 0), 92, 57, 25.5, 92)
def tall(path, K):
    room(); table(-34, 34, -46, 21, ((8, 6, 3.7), (-6, -13, 3.6))); put(candles, (-11.2, 17.2, 0), 0, .62); put(mug, (12.3, 17.4, 0), -30, .66); put(loaf, (5.0, 19.2, 0), 10, .4); put(pipe, (15.5, -22, 0), 70, .6); waxdrops(((-6.5, 10.2, .6), (-11.5, 7, .4), (-4.8, 8.8, .3))); crumbs(5, 14.5, 4, 30); crumbs(0, -5, 14, 16, 5)
    for x, y, L, a in ((-8, 5, 4, 24), (6, -9, 4, -18), (-3, -16, 5, 8), (9, 1, 3, 62)): cutmark(x, y, L, a)
    far(2); tablelight(-4, 0, 1.0); camera(path, round(1206 * K), round(2172 * K), (0, -7.2, 0), 92, 57, 33, 92)
def hearth(path, w, h, at, d, fov, k):   # the campfire of the tower is the hearth of the tavern: we have turned round on the bench
    st = lambda i: plain(('#8a7a68', '#75685a', '#96887a', '#6a5d50')[i % 4], .9, dark='#4a3f35', b=.12, sc=.35); random.seed(11); z = -1.0; r = 0
    while z < 60:   # field stones, laid by hand, open in the middle
        hh = random.uniform(5.2, 7.2); x = -64 - random.uniform(0, 6)
        while x < 64:
            ww = random.uniform(8, 14); a, b = x, x + ww
            if not (b > -15 and a < 15 and z < 21): Shape().box(((a + b) / 2, 20, z + hh / 2), (ww - .5, 8, hh - .5)).carve(st(r + int(x)), .5, 5, .35, 6)
            elif a < -15: Shape().box(((a - 15) / 2, 20, z + hh / 2), (-15 - a - .4, 8, hh - .5)).carve(st(r), .5, 5, .35, 6)
            elif b > 15: Shape().box(((b + 15) / 2, 20, z + hh / 2), (b - 15.4, 8, hh - .5)).carve(st(r), .5, 5, .35, 6)
            x = b
        z += hh; r += 1
    Shape().box((0, 30, 12), (40, 1, 40)).mesh(plain('#17100c', 1, b=0)); [Shape().box((s2 * 16, 26, 10), (1, 10, 26)).mesh(plain('#1f1611', 1, b=0)) for s2 in (-1, 1)]
    Shape().box((0, 14.5, 25), (44, 8, 4)).carve(wood('#8a5a34', '#5f3a1e', '#2f1a0c', .4, 'x'), .35, 4, .2, 4); m = oak(()); [Shape().box((x, -20, -1.6), (9.6, 70, 1.2)).mesh(m, True, .2, at=rot(0, 0, 0)) for x in (i * 10 - 70 for i in range(15))]; Shape().box((0, 13, -.6), (40, 13, 1.6)).carve(st(1), .4, 4, .2, 5)
    lg = lambda p, q, r0: Shape().cone(p, q, r0, r0 * .9).carve(bark(), .22, 2, .12, 1.6); lg((-9, 17, 1.6), (8, 19, 1.9), 1.7); lg((-7, 20, 2.0), (9, 16, 2.2), 1.5); lg((-4, 16, 4.4), (5, 21, 4.8), 1.4); random.seed(3)
    for i in range(34): T.lump(random.uniform(.5, 1.2), i, ember()).location = (random.uniform(-9, 9), random.uniform(14.5, 20), .3 + random.uniform(0, 1.2))
    for i in range(13): x = random.uniform(-6.5, 6.5); hh = random.uniform(4, 10) * (1.15 - abs(x) / 9); y = random.uniform(16, 20); b = random.uniform(1.0, 1.9); f = Shape().tube([(x, y, 3.0), (x + random.uniform(-.8, .8), y, 3 + hh * .35), (x + random.uniform(-1.2, 1.2), y, 3 + hh * .7), (x + random.uniform(-.9, .9), y, 3 + hh)], [b * .7, b, b * .55, .03], 14).mesh(flame(1.5)); f.visible_shadow = False
    point((0, 14, 9), 2.5, 19000, '#ff9a4a'); point((0, 8, 5), 3, 9000, '#ff8a3a'); Shape().tube([(-13, 17, 19.5), (0, 17, 19.2), (13, 17, 19.5)], .4, 10).mesh(metal('#4b4a4a', .5, .5)); Shape().tube([(3.5, 17, 19), (3.5, 17, 16)], .16, 8).mesh(metal('#4b4a4a', .5, .4)); Shape().lathe([(.02, 10.5), (2.2, 10.7), (3.4, 12.4), (3.0, 14.6), (3.2, 14.9), (2.8, 14.9)], (3.5, 17, 0), 40).mesh(metal('#3f3c3a', .5, .5)); Shape().tube([(.6, 17, 14.8), (3.5, 17, 17.2), (6.4, 17, 14.8)], .16, 8).mesh(metal('#4b4a4a', .5, .4))
    put(mug, (-17, 14.2, 27), 30, .8); put(candle, (17, 13.6, 27), 0, 1, (0, 0, 0), 1.1, 4.5, 1400); put(pipe, (6, 12.5, 27), 160, .6); [Shape().cone((23 + i * 2.2, 11, -.4), (23.4 + i * 2.2, 10.4, 9 + i % 2 * 1.4), 1.2, 1.1).carve(bark(), .25, 2, .1, 1.5) for i in range(5)]; put(dog, (-24, 3, -1), 24, .95); bd = Shape().ell((-37, 1, 3.6), (9.5, 6.2, 5.4)).ell((-44, 2, 3.4), (6, 6, 5)).tube([(-33, 0, 1), (-26, -5, 0), (-21, -5.5, -.4)], [2.2, 1.6, 1.5], 14).carve(plain('#7a5233', .85, dark='#4a2f1c', sc=.3, b=.05), .3, 5, 0); hair(bd, 60000, .6); area((0, -60, 50), (0, 14, 10), 40, 60000, '#ffd9b0'); world('#3a3040', .22)
    camera(path, w, h, at, d, 13, fov, d)
SCENE = dict(wide=wide, tall=tall, hearthw=lambda p, K: hearth(p, round(2560 * K), round(1432 * K), (0, 12, 13), 92, 26, K), hearth=lambda p, K: hearth(p, round(1206 * K), round(2172 * K), (0, 12, 12), 110, 32, K))
