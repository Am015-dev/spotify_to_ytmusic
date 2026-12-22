"""Found things: one kind for each meaning (table in ART-BIBLE.md). Each function lays the thing on 0,0; TOK says how large its picture is."""
from kit import *

def lump(r, seed, mat, sq=(1, 1, .8), jag=.35, cut=.12):   # a stone, a coal: a ball knocked into shape
    rn = random.Random(seed); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=4, radius=1)   # its own dice: who calls keeps his
    pl = [(Vector((rn.gauss(0, 1), rn.gauss(0, 1), rn.gauss(0, 1))).normalized(), 1 - jag * rn.random()) for _ in range(16)]
    for v in b.verts:
        n = v.co.normalized(); d = 1.0
        for q, k in pl:
            c = n.dot(q)
            if c > .05: d = min(d, k / c)
        v.co = n * (d + .05 * noise.noise(n * 2.1 + Vector((seed, 0, 0)))); v.co.x *= sq[0] * r; v.co.y *= sq[1] * r; v.co.z *= sq[2] * r
    lo = min(v.co.z for v in b.verts)
    for v in b.verts: v.co.z -= lo
    s = Shape(); s.b.free(); s.b = b; s.uv = b.loops.layers.uv.new('UVMap'); o = s.mesh(mat, bevel=0); q = o.modifiers.new('s', 'SMOOTH'); q.iterations = 2; return o

def coal(): lump(1.0, 3, ember(), (1.1, .95, .85)); lump(.45, 8, ember()).location = (1.05, -.55, 0); point((0, -.6, 1.6), .5, 16, '#ff7a28')
def ash(): lump(1.0, 3, plain('#8b8680', .95, dark='#4a4541', b=.12), (1.1, .95, .85)); lump(.45, 8, plain('#8b8680', .95, dark='#4a4541', b=.12)).location = (1.05, -.55, 0)
def berry(p=(0, 0, 0), k=1, rz=0):
    def f():
        Shape().ell((0, 0, .92), (1, 1, .94)).mesh(plain('#e0261a', .2, sss=.35, coat=.6, b=.01, dark='#b3120e')); s = Shape()
        for i in range(5): a = i * 1.2566; s.cone((0, 0, 1.78), (.42 * math.cos(a), .42 * math.sin(a), 1.76), .13, .01, 8, .5)
        s.tube([(0, 0, 1.75), (.1, .1, 2.2), (.35, .2, 2.5)], [.06, .05, .07], 8); s.mesh(plain('#3d3416', .8))
    put(f, p, rz, k)
def apple():
    Shape().lathe([(.02, .25), (.5, .02), (1.0, .3), (1.32, 1.1), (1.2, 1.9), (.7, 2.25), (.25, 2.12), (.02, 1.9)]).mesh(plain('#b3241a', .3, coat=.4, dark='#d99a2c', sc=.9, b=.01), sub=2); Shape().tube([(0, 0, 1.9), (.05, 0, 2.5), (.3, 0, 2.9)], [.08, .07, .11], 8).mesh(plain('#4a3018', .8))
    leaf_blade(1.3, '#5c7a2c', .25).matrix_world = Matrix.Translation((.2, 0, 2.6)) @ rot(20, -30, -25)
def walnut():   # half a shell, hollow side down: a shield
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=96, v_segments=64, radius=1)
    bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, -1), clear_outer=True)
    for v in b.verts:
        n = v.co.normalized(); w = noise.noise(Vector((n.x * 1.5, n.y * 3.6, n.z * 3.6))); h = 1 + .1 * abs(w) ** .6 - .1 * math.exp(-(n.y / .05) ** 2) * (n.z > .1); e = 1 + .07 * max(0, 1 - n.z * 7)
        v.co = Vector((n.x * 1.28 * h * e, n.y * 1.05 * h * e, max(0, n.z) * .95 * h))
    s = Shape(); s.b.free(); s.b = b; s.uv = b.loops.layers.uv.new('U'); s.mesh(plain('#b98048', .6, dark='#6a3f1e', b=.05, sc=2.4)); Shape().ell((0, 0, 1.0), (.2, .2, .14)).mesh(metal('#b9b2a4', .3, .1))
def nail(p=(0, 0, 0), rz=0):   # a horseshoe nail
    def f(): Shape().box((0, 0, .2), (.52, .62, .42)).mesh(metal('#8b8f96', .34, .25), False, .1); s = Shape(); s.cone((.2, 0, .2), (3.2, 0, .12), .24, .03, 4, .8); s.mesh(metal('#8b8f96', .34, .25), False, .04)
    put(f, p, rz)
def leaf_blade(L, col, curl=.3, vein='#6a4a1c', dark=None, w=.34):
    n = 14; b = bmesh.new(); g = []
    for i in range(n + 1):
        t = i / n; hw = L * w * math.sin(math.pi * min(1, t * .96 + .02)) ** .75 * (1.15 - .5 * t) * (1 + .10 * math.sin(t * 30)); r = []
        for j in range(-4, 5):
            q = j / 4; r.append(b.verts.new((t * L, q * hw, .06 + curl * L * (.32 * q * q + .55 * (t - .45) ** 2) + .03 * L * math.sin(t * 9 + q * 3))))
        g.append(r)
    for x, y in zip(g, g[1:]):
        for j in range(8): b.faces.new((x[j], x[j + 1], y[j + 1], y[j]))
    s = Shape(); s.b.free(); s.b = b; s.uv = b.loops.layers.uv.new('U'); o = s.mesh(plain(col, .7, dark=dark, sc=1.6), sub=2); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .05
    v = Shape().tube([(-.35 * L, .03 * L, .08), (0, 0, .1 + curl * L * .11), (L * .45, 0, .1), (L * .95, 0, .12 + curl * L * .137)], [.07, .06, .04, .015], 8)
    for i in range(1, 6):
        t = i / 7
        for sg in (-1, 1): v.tube([(t * L, 0, .1 + curl * L * .55 * (t - .45) ** 2), ((t + .12) * L, sg * L * .2 * math.sin(math.pi * t), .12 + curl * L * (.12 + .55 * (t - .33) ** 2))], [.03, .01], 6)
    v = v.mesh(plain(vein, .7)); v.parent = o; return o
def leaf(): leaf_blade(3.6, '#c08a2e', .5, dark='#6a3d16', w=.42).matrix_world = Matrix.Translation((-1.5, -.5, 0)) @ rot(0, 0, 18)
def acorn():
    def f():
        s = Shape().lathe([(.02, 0), (.7, .1), (1.0, .7), (1.02, 1.3), (.8, 2.0), (.3, 2.45), (.08, 2.75), (.01, 2.8)]).mesh(plain('#c4853a', .3, coat=.3, dark='#8a5220', b=.01), sub=2)
        c = Shape().lathe([(.02, -.62), (.6, -.55), (1.15, -.1), (1.22, .35), (1.05, .5), (1.0, .4)]); o = c.mesh(plain('#6e4a24', .9), sub=2); m = o.active_material; Shape().tube([(0, 0, -.5), (.05, 0, -1.0), (.2, 0, -1.3)], [.14, .1, .13], 8).mesh(plain('#4a3018', .9))
        for i in range(70): a = i * 2.4; h = i / 70; r = 1.0 * math.sqrt(h) * 1.12; Shape().ell((r * math.cos(a), r * math.sin(a), -.6 + .75 * h ** 1.4), (.17, .17, .12), seg=8).mesh(m)
        k = Shape().tube([(-.4, -.93, .45), (.12, -1.03, .9), (-.18, -1.02, 1.25), (.2, -.9, 1.7), (.05, -.62, 2.15)], [.02, .13, .1, .1, .01], 6); k.mesh(plain('#1a0d05', .9))
    put(f, (-.9, 0, 1.12), 0, 1, tilt=(0, 78))
def mushroom():
    Shape().lathe([(.55, 0), (.42, .4), (.36, 1.0), (.4, 1.4)]).mesh(plain('#e6dcc0', .7), sub=2); Shape().lathe([(.3, 1.25), (1.2, 1.12), (1.42, 1.22), (1.3, 1.7), (.8, 2.2), (.02, 2.38)]).mesh(plain('#5f9c34', .3, coat=.35, dark='#3c6f22', b=.02), sub=2)
    for x, y, z, r in ((0, -.45, 2.25, .24), (.62, -.55, 1.98, .17), (-.6, -.5, 2.02, .2), (-.2, -1.08, 1.68, .2), (.95, -.75, 1.6, .13), (.4, .3, 2.3, .16), (-1.05, -.2, 1.7, .15)): Shape().ell((x, y, z), (r, r, r * .5), (35 if y < -.4 else 0, 0, 0), 12).mesh(plain('#f0ead0', .8))
def coin(p=(0, 0, 0), rz=0, tilt=(0, 0)):   # thin, beaten, a crown struck on it
    def f():
        q = lambda x, y: .16 * x + .10 * x * x * (1 if x > 0 else .3) - .07 * y * y
        b = Shape(); b.lathe([(.01, 0), (.6, 0), (1.15, 0), (1.27, .05), (1.27, .15), (1.14, .2), (1.06, .13), (.8, .13), (.4, .13), (.01, .13)], seg=48); o = b.mesh(metal('#e08a52', .34, .16)); s = Shape()
        s.tube([(-.55, -.42, .16), (.55, -.42, .16)], .075, 6); s.tube([(-.55, -.42, .16), (-.68, .4, .16), (-.28, .02, .16), (0, .58, .16), (.28, .02, .16), (.68, .4, .16), (.55, -.42, .16)], .07, 6, 3); m = s.mesh(metal('#f4b080', .3, .0))
        for w in (o, m):
            for v in w.data.vertices: v.co.z += q(v.co.x, v.co.y)
    put(f, p, rz, tilt=tilt)
def coins(): coin((-.75, .45, .1), 24); coin((.75, .1, .2), -28, (4, -5)); coin((-.2, -.7, .38), 12, (7, 3))
PIPS = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
def die(n=4, rz=-24):
    bone = plain('#eadcb8', .42, sss=.15, coat=.15, dark='#b99a62', sc=1.4, b=.04); black = plain('#1c120a', .8); front = {1: 2, 2: 3, 3: 1, 4: 5, 5: 6, 6: 4}[n]; side = {1: 3, 2: 1, 3: 2, 4: 6, 5: 4, 6: 5}[n]
    def f():
        o = Shape().box((0, 0, 1), (2, 2, 2)).mesh(bone, True, .24); s = Shape()
        for x, y in PIPS[n]: s.ell((x * .52, y * .52, 2.0), (.21, .21, .05), seg=14)
        for x, y in PIPS[front]: s.ell((x * .52, -1.0, 1 + y * .52), (.21, .05, .21), seg=14)
        for x, y in PIPS[side]: s.ell((1.0, x * .52, 1 + y * .52), (.05, .21, .21), seg=14)
        s.mesh(black)
    put(f, (0, 0, 0), rz)
def flint():   # an old arrowhead: a hit
    b = bmesh.new(); random.seed(5); P = [(0, 2.0), (.42, 1.2), (.78, .3), (.98, -.65), (.42, -.55), (.36, -1.25), (-.36, -1.25), (-.42, -.55), (-.98, -.65), (-.78, .3), (-.42, 1.2)]; t = b.verts.new((0, .1, .34)); d = b.verts.new((0, .1, -.3)); t2 = b.verts.new((0, 1.2, .24)); R = [b.verts.new((x + random.uniform(-.05, .05), y, random.uniform(-.05, .05))) for x, y in P]
    for i in range(len(R)):
        q, w = R[i], R[(i + 1) % len(R)]; b.faces.new((q, w, d)); b.faces.new((q, w, t2 if i in (0, 10) else t))
    b.faces.new((R[1], t, t2)); b.faces.new((R[10], t, t2)); s = Shape(); s.b.free(); s.b = b; s.uv = b.loops.layers.uv.new('U'); o = s.mesh(plain('#6f7f8c', .28, dark='#2c343c', sc=1.2, b=.12, coat=.2), False, .02); o.matrix_world = Matrix.Translation((0, 0, .5)) @ rot(12, 0, -48) @ Matrix.Scale(1.05, 4)
def slice_(r=1.5):   # a thin slice of a birch branch: carries every number
    n = N('rings'); v = n.coord((1, 1, 0)); w = n('TexWave', {'wave_type': 'RINGS', 'rings_direction': 'Z'}, Vector=v, Scale=1.5, Distortion=1.4, Detail=2.0).outputs[1]; n.bsdf(n.mix(n.math('MULTIPLY', w, .28), '#f3dfb4', '#c89a5c'), .7, n.bump(w, .01, .4))
    b = Shape(); P = []; random.seed(2)
    for i in range(40): a = i / 40 * 6.28318; q = r * (1 + .035 * math.sin(a * 3 + 1) + .02 * math.sin(a * 7)); P.append((q * math.cos(a), q * math.sin(a)))
    b.plate(P, 0, .34).mesh(n.m, True, .03); s = Shape(); s.tube([(x * 1.02, y * 1.02, .17) for x, y in P + P[:2]], .17, 8, 2); s.mesh(bark())
def slab(L=11, W=3.3, holes=0):   # a split of lime wood, sanded flat on top: names and health stand on it
    P = []; random.seed(int(L * 7 + W * 3)); k = 26
    for i in range(k): P.append((-L / 2 + L * i / k, -W / 2 + .07 * math.sin(i * .9) + .04 * random.random()))
    P += [(L / 2 + .12, -W * .3), (L / 2 - .05, 0), (L / 2 + .16, W * .28)]
    for i in range(k): P.append((L / 2 - L * i / k, W / 2 - .07 * math.sin(i * .7) - .04 * random.random()))
    P += [(-L / 2 - .1, W * .3), (-L / 2 + .06, 0), (-L / 2 - .15, -W * .27)]
    o = Shape().plate(P, 0, .45).mesh(wood('#f0d6a2', '#e2c088', '#c79a5e', 1.1, 'x', .012, .7), True, .09)
def bead(): Shape().ell((0, 0, 1), (1.05, 1.05, 1)).mesh(plain('#2f6fc4', .08, coat=1, dark='#8fd0f0', sc=.8, b=0)); Shape().ell((0, -.25, 1.93), (.3, .3, .08)).mesh(plain('#10203a', .7))
def fishbone():
    s = Shape().tube([(-1.8, 0, .2), (0, .1, .24), (1.7, 0, .2)], [.12, .13, .07], 8)
    for i in range(7): x = -1.0 + i * .38; q = .85 - abs(i - 2) * .09; s.tube([(x, 0, .2), (x + .25, q, .12)], [.07, .015], 6); s.tube([(x, 0, .2), (x + .25, -q, .12)], [.07, .015], 6)
    s.cone((-1.75, 0, .22), (-2.5, 0, .2), .42, .1, 10, .5); s.plate([(1.6, 0), (2.4, .6), (2.15, 0), (2.4, -.6)], .14, .08); s.mesh(plain('#efe5cc', .5, dark='#c2ac80'))
def amber(): lump(1.15, 21, plain('#f0a21e', .1, sss=.6, coat=1, dark='#c4660c', sc=.7, b=0), (1.1, .9, .75), .2)
def frost(): lump(1.15, 33, plain('#cfe9f2', .12, sss=.4, coat=1, dark='#8fc0d8', sc=.8, b=.02), (.85, .85, 1.25), .45)
def sloe(): Shape().ell((0, 0, 1.05), 1.08).mesh(plain('#231a38', .35, coat=.2, dark='#4a4468', sc=2, b=.01)); Shape().tube([(0, 0, 2.05), (.15, 0, 2.5), (.5, 0, 2.8)], [.06, .05, .07], 8).mesh(plain('#4a3a1c', .8))
def chili(): Shape().tube([(-1.6, .5, .4), (-.8, -.1, .5), (.3, -.35, .45), (1.4, .1, .32), (2.0, .7, .3)], [.42, .5, .42, .24, .02], 18).mesh(plain('#c8200e', .15, coat=.8, dark='#8a0f0a', b=.01)); Shape().tube([(-1.5, .45, .42), (-1.9, .75, .5), (-2.4, 1.0, .75)], [.3, .12, .09], 10).mesh(plain('#4f7030', .6))
def lavender():
    s = Shape(); m = plain('#7d68b8', .8, dark='#4c3c88')
    for k in range(3):
        a = -.25 + k * .25; s.tube([(-2.2, -.2 + k * .2, .15), (0, a, .25 + k * .06), (.5, a * 1.4, .3)], [.05, .05, .04], 6); f = Shape(); random.seed(k)
        for i in range(26): t = i / 26; f.ell((.1 + t * 2.0, a * (1.2 + t * 2.2) + random.uniform(-.16, .16), .35 + random.uniform(-.1, .2)), (.17, .13, .13), seg=8)
        f.mesh(m)
    s.mesh(plain('#6c8048', .8))
def thimble(p=(0, 0, 0), k=1): 
    def f(): Shape().lathe([(1.12, 0), (1.18, .05), (1.18, .28), (1.06, .34), (.98, 1.3), (.86, 1.95), (.6, 2.25), (.02, 2.32)], seg=48).mesh(metal('#c3c0ba', .26, .08, 26), sub=1)
    put(f, p, 0, k)
def cup(): Shape().lathe([(.02, 0), (.62, .02), (.9, .3), (1.04, 1.5), (1.18, 1.72), (1.1, 1.78), (.98, 1.6), (.98, 1.45)], seg=48).mesh(metal('#b8b4ac', .28, .1), sub=1); Shape().lathe([(.01, 1.5), (.99, 1.5)]).mesh(plain('#6fb6d8', .03, coat=1, dark='#2f7fae', b=.0))
def burr():
    s = Shape().ell((0, 0, 1), .75); random.seed(3)
    for i in range(130): z = 1 - 2 * (i + .5) / 130; a = i * 2.39996; r = math.sqrt(1 - z * z); d = Vector((r * math.cos(a), r * math.sin(a), z)); s.cone(Vector((0, 0, 1)) + d * .7, Vector((0, 0, 1)) + d * 1.25, .085, .012, 6)
    s.mesh(plain('#8a6f3c', .8, dark='#5a7038'))
def feather(col='#d9d3c6', tip='#6b6258'):
    b = bmesh.new(); g = []; n = 60; random.seed(9)
    for i in range(n + 1): t = i / n; w = .55 * math.sin(math.pi * min(1, .06 + t * .9)) ** .6; r = []; [r.append(b.verts.new((-2 + 4 * t + abs(q) * .5, q * w * (1 if (i * 7 % 23) else .7) + .35 * math.sin(t * 2.6) - .2, .2 + .14 * math.sin(t * 3) + .16 * q * q))) for q in (-1, -.5, 0, .5, 1)]; g.append(r)
    for x, y in zip(g, g[1:]):
        for j in range(4): b.faces.new((x[j], x[j + 1], y[j + 1], y[j]))
    s = Shape(); s.b.free(); s.b = b; s.uv = b.loops.layers.uv.new('U'); n2 = N('fe' + col); u = n2.coord((1, 1, 1)); x = n2('SeparateXYZ', Vector=u).outputs[0]; wv = n2('TexWave', Vector=n2.coord((1, .9, 0)), Scale=3.2, Distortion=.6).outputs[1]; n2.bsdf(n2.mix(n2.math('MULTIPLY', wv, .3), n2.ramp(n2('MapRange', Value=x, From_Min=-2.0, From_Max=2.4).outputs[0], [(.5, col), (.72, tip)]), '#3a332c'), .8, n2.bump(wv, .03, .6)); s.mesh(n2.m)
    Shape().tube([(-2.9, -.35, .2), (-2, -.15, .22), (0, .12, .36), (1.9, -.05, .24)], [.07, .07, .05, .01], 8).mesh(plain('#efe6d0', .4))
def pebble(): lump(1.2, 40, plain('#8d8a86', .5, dark='#5f5d5c', sc=1.6), (1.15, .95, .6), .2)

def hollow(): Shape().ell((0, 0, 0), (1, 1, .02)).mesh(plain('#4a2c14', .9, dark='#2a1608')); Shape().lathe([(.98, .0), (1.12, .05), (1.2, 0)], seg=36).mesh(plain('#c99a5e', .8))
def bottle(col='#d0406a', kind=0, tag='#e7dbbb'):   # a potion: thick old glass, a cork, a thread with a label
    p = [[(.02, 0), (1.0, .02), (1.25, .3), (1.3, 1.2), (1.1, 1.9), (.5, 2.4), (.42, 3.0), (.55, 3.1), (.5, 3.2)], [(.02, 0), (.7, .02), (.85, .2), (.85, 2.2), (.6, 2.6), (.4, 2.8), (.38, 3.2), (.5, 3.3), (.46, 3.4)], [(.02, 0), (.6, .02), (1.35, .8), (1.45, 1.3), (1.2, 1.9), (.4, 2.3), (.36, 3.1), (.5, 3.2), (.46, 3.3)]][kind]; h = p[-1][1]
    Shape().lathe(p, seg=48).mesh(plain(col, .06, sss=.35, coat=1, b=.02, sc=.8), sub=1); Shape().cone((0, 0, h - .1), (0, 0, h + .5), .4, .5).mesh(cork()); Shape().tube([(.62 * math.cos(a * .5236), .62 * math.sin(a * .5236), h - .75) for a in range(14)], .06, 6, 2).mesh(plain('#b08d4c', .9)); Shape().plate([(-.4, 0), (.4, 0), (.45, -.8), (-.38, -.85)], 0, .04).mesh(plain(tag, .9), at=Matrix.Translation((.15, -1.12, h - .95)) @ rot(68, 0, 8))
def ring(): Shape().tube([(1.15 * math.cos(a * .5236), .1, 1.25 + 1.15 * math.sin(a * .5236)) for a in range(14)], .2, 14, 4).mesh(metal('#c9ced2', .2, .05), at=rot(-52, 0, 14) @ Matrix.Translation((0, 0, 0))); lump(.62, 14, plain('#7f93a6', .5, dark='#55636f', b=.05), (1.2, .8, .7)).matrix_world = Matrix.Translation((.5, 1.0, .9)) @ rot(0, 0, 20)
def brand(): Shape().cone((-1.9, -.7, .3), (1.0, .3, .3), .13, .13).mesh(metal('#6d6a66', .5, .3)); Shape().cone((-2.7, -.98, .3), (-1.7, -.63, .3), .3, .26).mesh(wood('#a8703c', '#7f5028', '#4a2a12')); Shape().tube([(1.0, .3, .3), (1.5, 1.0, .35), (1.9, .55, .35), (2.3, .1, .35), (1.5, -.2, .35), (1.0, .3, .3)], .17, 10).mesh(ember())
def stone(kind):   # the rooms of the tower: a stone for each kind, none like the other in shape and colour
    c = dict(m=('#a9a39a', '#6d6862', (1.2, 1.1, .5), .22, 51), e=('#8e2f26', '#4d1512', (1.25, 1.1, .75), .55, 52), r=('#d98a3a', '#8f4a18', (1.05, 1.15, .55), .15, 53), s=('#4f7f93', '#2c4c5c', (1.35, .95, .5), .18, 54), v=('#e9e2d0', '#b4a98e', (1.0, 1.0, .75), .1, 55), t=('#c9a13a', '#7f5f18', (1.15, 1.0, .6), .4, 56), b=('#3a3438', '#161214', (1.55, 1.45, .8), .45, 57))[kind]
    lump(1.45, c[4], plain(c[0], .5, dark=c[1], sc=1.3, b=.05, coat=.12), c[2], c[3])
def parch(L=14, W=2.6, seed=3):   # a strip torn from a letter
    random.seed(seed); n = 60; P = [(-L / 2 + L * i / n, -W / 2 + random.uniform(-.06, .06)) for i in range(n)] + [(L / 2 + random.uniform(-.1, .1), -W / 2 + W * i / 12) for i in range(12)] + [(L / 2 - L * i / n, W / 2 + random.uniform(-.06, .06)) for i in range(n)] + [(-L / 2 + random.uniform(-.1, .1), W / 2 - W * i / 12) for i in range(12)]
    o = Shape().plate(P, .1, .03).mesh(plain('#f1e2bd', .9, dark='#e2cb98', sc=.7, b=.03), False)
def plank(L=9, W=3, col='#b23a1c'): slab(L, W); bpy.data.objects[-1].data.materials[0] = paint(col, .55, cut=0)
def card(col=None, back=0):   # rag paper, soft corners, one dog ear, a painted edge in the colour of its kind
    W, H, r = 10.0, 14.0, .55; P = []
    for cx, cy, a0 in ((W / 2 - r, -H / 2 + r, -90), (W / 2 - r, H / 2 - r, 0), (-W / 2 + r, H / 2 - r, 90), (-W / 2 + r, -H / 2 + r, 180)): P += [(cx + r * math.cos(math.radians(a0 + i * 18)), cy + r * math.sin(math.radians(a0 + i * 18))) for i in range(6)]
    n = N('card'); g = n('TexCoord').outputs['Object']; x = n('SeparateXYZ', Vector=g); ax = n.math('SUBTRACT', W / 2, n.math('ABSOLUTE', x.outputs[0])); ay = n.math('SUBTRACT', H / 2, n.math('ABSOLUTE', x.outputs[1])); d = n.math('MINIMUM', ax, ay); nz = n.noise(n.coord(), .5, 7, .65); fine = n.noise(n.coord(), 3.5, 6, .7); dn = n.math('ADD', d, n.math('MULTIPLY', n.math('SUBTRACT', fine, .5), .55))
    base = '#6e2a1c' if back else '#f4e7c8'; c = n.mix(n.ramp(nz, [(.4, 0.0), (.75, .5)]), base, '#4a1a10' if back else '#dcc492')
    if col: band = n.math('MULTIPLY', n.math('GREATER_THAN', dn, .3), n.math('LESS_THAN', dn, .62)); c = n.mix(n.math('MULTIPLY', band, n.ramp(fine, [(.3, .5), (.45, .95)])), c, col)
    c = n.mix(n.ramp(dn, [(.02, .9), (.32, 0.0)]), c, '#a98452' if not back else '#d9b98a'); n.bsdf(c, .85, n.bump(fine, .03, .5), spec=.2); b = Shape().plate(P, .12, .06).mesh(n.m, False); b.modifiers.new('t', 'TRIANGULATE')
    if back:   # a tower with an ember in its top window, painted in ochre
        o = paint('#d9a33a', .3, under='#6e2a1c'); z = .19
        def ln(p, w=.16): Shape().tube([(q[0], q[1], z) for q in p], w, 6, 1).mesh(o)
        ln([(-1.9, -4.6), (-1.6, 2.6), (-2.2, 2.9), (-2.2, 4.2), (-1.3, 4.2), (-1.3, 3.6), (-.5, 3.6), (-.5, 4.2), (.5, 4.2), (.5, 3.6), (1.3, 3.6), (1.3, 4.2), (2.2, 4.2), (2.2, 2.9), (1.6, 2.6), (1.9, -4.6), (-1.9, -4.6)]); ln([(-.6, -4.6), (-.6, -3.0), (0, -2.3), (.6, -3.0), (.6, -4.6)], .13)
        for s in (-1, 1): ln([(s * 4.1, -5.9), (s * 4.1, 5.9)], .08); ln([(-4.1, s * 5.9), (4.1, s * 5.9)], .08); [ln([(s * 3.2, y), (s * 2.7, y + .5), (s * 3.2, y + 1.0), (s * 3.7, y + .5), (s * 3.2, y)], .07) for y in (-4.5, -2, .5, 3)]
        for y in (-1.2, .3): ln([(-1.1, y), (.2, y)], .07); ln([(.3, y + .7), (1.2, y + .7)], .07)
        Shape().ell((0, 1.7, z), (.62, .8, .1)).mesh(paint('#ef7a22', .1)); Shape().ell((0, 1.5, z + .05), (.3, .42, .1)).mesh(paint('#ffd98a', 0))
def leather(W, H, seed=1):   # a hide, cut roughly, nails in its corners; the tower is drawn on it by the game
    random.seed(seed); P = []; n = 160
    for i in range(n):
        a = i / n * 6.28318; c, s = math.cos(a), math.sin(a); k = 1 / (abs(c) ** 7 + abs(s) ** 7) ** (1 / 7); w = 1 + .016 * math.sin(a * 5 + seed) + .012 * math.sin(a * 11 + 2) + .004 * random.uniform(-1, 1); P.append((W / 2 * c * k * w, H / 2 * s * k * w))
    n = N('hide'); nz = n.noise(n.coord(), .10, 6, .6); f = n('TexVoronoi', Vector=n.coord(), Scale=3.2).outputs[0]; g = n.noise(n.coord(), .55, 8, .7); x = n('SeparateXYZ', Vector=n('TexCoord').outputs['Object']); ax = n('MapRange', Value=n.math('ABSOLUTE', x.outputs[0]), From_Min=W * .36, From_Max=W * .5).outputs[0]; ay = n('MapRange', Value=n.math('ABSOLUTE', x.outputs[1]), From_Min=H * .42, From_Max=H * .5).outputs[0]
    c = n.mix(n.ramp(nz, [(.3, 0.0), (.7, 1.0)]), '#b98a58', '#d8ae78'); c = n.mix(n.math('MULTIPLY', n.ramp(g, [(.4, 0.0), (.62, 1.0)]), .22), c, '#8f623a'); c = n.mix(n.math('MULTIPLY', n.math('MAXIMUM', ax, ay), .7), c, '#6d4526'); n.bsdf(c, .78, n.bump(f, .05, .3, n.bump(g, .16, .6)), spec=.25)
    Shape().plate(P, .06, .22).mesh(n.m, True, .06)
    for sx in (-1, 1):
        for sy in (-1, 1): Shape().ell((sx * W * .44, sy * H * .452, .34), (.42, .42, .28), seg=18).mesh(metal('#8b8f96', .34, .2))
def pouch():   # an open bag of deerskin, what we found lies in its mouth
    le = plain('#8a5a32', .8, dark='#5a3719', sc=.7, b=.08); s = Shape(); s.ell((0, .2, .9), (5.6, 3.6, 1.2)); 
    for i in range(16): a = i * .3927; s.ell((5.1 * math.cos(a), .2 + 3.2 * math.sin(a), 1.15), (1.05, .85, .75 + .25 * (i % 2)), (0, 0, math.degrees(a)))
    s.carve(le, .13, 4, .05, .9); Shape().ell((0, .1, 1.45), (4.5, 2.7, .7)).mesh(plain('#4a2d18', .95, dark='#2c190c', sc=.8)); Shape().tube([(5.2, -1.6, .8), (6.6, -2.4, .3), (7.6, -1.6, .25), (8.4, -2.6, .25)], [.13] * 4, 8).mesh(plain('#c9a56a', .9)); Shape().tube([(5.0, -1.9, .8), (6.0, -3.2, .3), (7.2, -3.6, .25)], [.13] * 3, 8).mesh(plain('#c9a56a', .9))
def dish():   # an iron dish for the embers
    Shape().lathe([(.01, 0), (4.6, 0), (5.4, .5), (5.7, 1.1), (5.45, 1.15), (5.0, .6), (4.4, .3), (.01, .3)], seg=64, sq=.62).mesh(metal('#4f4a45', .5, .5)); random.seed(4)
    for i in range(30): a = random.uniform(0, 6.28); r = random.uniform(0, 4.2); o = lump(random.uniform(.12, .3), i, plain('#6d6864', 1, dark='#3a3634')); o.location = (r * math.cos(a), r * .6 * math.sin(a), .3)

TOK = dict(ember=(coal, 3.6, 3.4, .35, .9), spent=(ash, 3.6, 3.4, .35, .9), berry=(berry, 2.7, 3.1, .1, 1.05), apple=(apple, 3.6, 4.2, .2, 1.35), walnut=(walnut, 3.4, 3.0, .2, .5), nail=(lambda: (nail((-1.4, .35, 0), 14), nail((-1.5, -.6, 0), -9)), 4.4, 2.9, .2, .1), leaf=(leaf, 5.0, 3.6, .2, .5), acorn=(acorn, 5.0, 3.4, .25, 1.0),
  mushroom=(mushroom, 3.6, 3.7, .2, 1.1), coin=(coins, 5.0, 3.8, .15, .1), flint=(flint, 3.9, 3.4, .1, .4), slice=(slice_, 3.8, 3.4, .1, .15), bead=(bead, 2.9, 3.0, .2, 1.0), fishbone=(fishbone, 5.4, 2.8, 0, .1), amber=(amber, 3.4, 3.0, .2, .8), frost=(frost, 3.0, 3.6, .2, 1.2), sloe=(sloe, 3.0, 3.6, .2, 1.3),
  chili=(chili, 5.4, 3.4, 0, .4), lavender=(lavender, 5.2, 3.0, .1, .3), cup=(cup, 3.2, 3.3, .2, .9), burr=(burr, 3.4, 3.4, .2, 1.0), feather=(feather, 5.6, 3.0, 0, .2), pebble=(pebble, 3.4, 2.8, .1, .5),
  **{'die%d' % i: ((lambda i=i: die(i)), 4.0, 4.2, .25, 1.0) for i in range(1, 7)})
TOK.update(heal=(lambda: bottle('#d0406a', 2), 3.7, 5.0, .25, 1.75), fire=(lambda: bottle('#e8651a', 0), 3.7, 5.0, .25, 1.75), ring=(ring, 4.0, 4.0, .2, 1.0), brand=(brand, 5.8, 3.4, 0, .3), pouch=(pouch, 16.4, 9.8, 1.2, .8), dish=(dish, 12.6, 6.6, .2, .4), **{'st-' + k: ((lambda k=k: stone(k)), 5.6 if k == 'b' else 4.7, 4.9 if k == 'b' else 4.0, .2, .6) for k in 'mersvtb'})
def cloth(W=44, H=30):   # the pedlar's cloth: red wool, a woven border, a fringe
    n = N('cloth'); g = n('TexCoord').outputs['Object']; x = n('SeparateXYZ', Vector=g); ax, ay = (n.math('ABSOLUTE', q) for q in x.outputs[:2]); d = n.math('MINIMUM', n.math('SUBTRACT', W / 2, ax), n.math('SUBTRACT', H / 2, ay)); c = n.mix(n.ramp(n.noise(n.coord(), .35, 6), [(.3, 0.0), (.7, 1.0)]), '#6e2320', '#8c332a')
    for a, b, col in ((.8, 1.2, '#d9a94a'), (1.6, 2.6, '#2f5560'), (3.0, 3.3, '#d9a94a')): c = n.mix(n.math('MULTIPLY', n.math('GREATER_THAN', d, a), n.math('LESS_THAN', d, b)), c, col)
    wv = n.math('MULTIPLY', n('TexWave', Vector=n.coord(), Scale=2.6).outputs[1], n('TexWave', {'bands_direction': 'Y'}, Vector=n.coord(), Scale=2.6).outputs[1]); c = n.mix(n.math('MULTIPLY', wv, .25), c, '#2a100c'); n.bsdf(c, .95, n.bump(wv, .05, .5, n.bump(n.noise(n.coord(), .12, 4), 1.6, .5)), spec=.1)
    k = 60; P = [(-W / 2 + W * i / k, -H / 2 + .25 * math.sin(i * .4)) for i in range(k)] + [(W / 2 + .2 * math.sin(i * .5), -H / 2 + H * i / k) for i in range(k)] + [(W / 2 - W * i / k, H / 2 + .25 * math.sin(i * .3)) for i in range(k)] + [(-W / 2 + .2 * math.sin(i * .6), H / 2 - H * i / k) for i in range(k)]; Shape().plate(P, .05, .12).mesh(n.m, False); random.seed(1); s = Shape()
    for sg in (-1, 1): [s.tube([(sg * W / 2, y, .12), (sg * (W / 2 + .5), y + random.uniform(-.1, .1), .1), (sg * (W / 2 + 1.1), y + random.uniform(-.25, .25), .06)], .07, 5, 3) for y in (-H / 2 + .3 + i * .42 for i in range(int(H / .42)))]
    s.mesh(plain('#d9a94a', .95))
FLAT = dict(cloth=(cloth, 47, 32, 28), hollow=(hollow, 2.7, 2.7, 60), slab=(lambda: slab(15, 5.0), 16.2, 6.2, 44), tag=(lambda: slab(8, 2.6), 9.2, 3.8, 44), plank=(lambda: plank(), 10.2, 4.2, 44), parch=(lambda: parch(), 15.4, 4.0, 40), slip=(lambda: parch(7, 4.2, 8), 8.2, 5.4, 40), back=(lambda: card(None, 1), 11.2, 15.2, 40), leatherw=(lambda: leather(44, 34), 46, 36, 33), leathert=(lambda: leather(26, 40, 4), 27.4, 41.6, 40),
  **{'card' + k: ((lambda c=c: card(c)), 11.2, 15.2, 44) for k, c in dict(A='#a8361f', S='#2f6d7c', P='#b98a1c', C='#6a4a7c', X='#77706a').items()})
