"""The other two heroes and all foes, by family. Each looks like what it stands for (foes.js, `art`), made of what lies about in a tavern."""
from kit import *
import tokens as T
from figures import fig, base, eyes, limb, thread, blade, candle, rat, SKIN, FIG, SIZE

def spoon(L=5, col='#c3c0ba'):   # bowl up
    s = Shape().tube([(0, 0, 0), (0, .05, L * .5), (0, -.05, L * .8)], [.17, .1, .13], 10); s.ell((0, 0, L), (.62, .2, .95)).mesh(metal(col, .28, .12))
def fork(L=5):
    s = Shape().tube([(0, 0, 0), (0, 0, L * .6)], [.17, .11], 10).box((0, 0, L * .68), (.95, .13, .7)); [s.cone((x, 0, L * .7), (x, .04, L), .075, .04, 8) for x in (-.4, -.13, .13, .4)]; s.mesh(metal('#c3c0ba', .3, .15))
def horn(a, b, c, r=.32, col='#d9c79c'): Shape().tube([a, b, c], [r, r * .7, .02], 12).mesh(plain(col, .5, dark='#8a7650'))
def lid(r=1.7): Shape().lathe([(.01, .28), (r * .5, .25), (r * .85, .1), (r, 0), (r * 1.02, .06), (r * .86, .2), (r * .5, .38), (.01, .42)], seg=40).mesh(metal('#a8794a', .3, .2)); Shape().ell((0, 0, .6), (.32, .32, .3)).mesh(wood('#5a3a20', '#3f2614', '#20120a'))
def person(col, skin=SKIN, trim='#d9a33a', w=1.0, h=1.0, robe=0, hood=None, beard=None, arms=((2.7, -1.5, 4.2), (-2.4, -1.5, 3.8)), eye='#120a06', boot='#4a2c1a', belt='#3a2214', nose=1, head=1):
    """a carved man: robe or legs, belt, two arms ending where the hands should be (x, y, z), a head with or without a hood"""
    c = paint(col, .5); sk = paint(skin, .3); H = 5.3 * h
    if robe: Shape().cone((0, .05, .55), (0, 0, H + .1), 2.05 * w, 1.15 * w, sq=.82).ell((0, 0, H), (1.6 * w, 1.1 * w, .8)).carve(c, .08, 3, .12, 1.0)
    else:
        for s in (-1, 1): Shape().cone((s * .85 * w, 0, .55), (s * .75 * w, 0, 2.9 * h), .62 * w, .68 * w).ell((s * .9 * w, -.4, .85), (.62 * w, 1.0, .42)).carve(paint(boot, .5), .08, 3, .05, .8)
        Shape().cone((0, 0, 2.3 * h), (0, 0, 4.6 * h), 1.55 * w, 1.4 * w, sq=.75).ell((0, 0, 4.9 * h), (1.85 * w, 1.2 * w, 1.25 * h)).carve(c, .08, 3, .07, .9)
    b = Shape(); b.lathe([(1.56 * w, 3.1 * h), (1.64 * w, 3.15 * h), (1.6 * w, 3.5 * h), (1.52 * w, 3.55 * h)], sq=.8); b.mesh(plain(belt, .6)); Shape().box((0, -1.32 * w, 3.33 * h), (.7, .25, .55)).mesh(metal(trim, .3, .1), False, .08)
    for s, a in zip((1, -1), arms):
        if a: x, y, z = a; limb([(s * 1.55 * w, 0, 5.2 * h), ((s * 1.75 * w + x) / 2 + s * .5, y * .4, (5.0 * h + z) / 2 - .1), a], [.55 * w, .5 * w, .42 * w], c); Shape().ell((x, y - .1, z), .46 * w).carve(sk, .06, 2, .04, .6)
    if head:
        z = 6.75 * h; Shape().ell((0, -.05, z), (1.08, 1.0, 1.15)).ell((0, -1.05, z - .12), (.24 * nose, .34 * nose, .3 * nose)).carve(sk, .06, 3, .05, .8); eyes(.4, -.93, z + .18, .17, eye)
        if hood: Shape().ell((0, .15, z + .1), (1.34, 1.22, 1.42)).cone((0, .3, z + .8), (0, 1.3, z + 1.7), .9, .15).ell((0, .2, z - .95), (1.45, 1.15, .6)).carve(paint(hood, .45), .07, 3, .08, .8); Shape().ell((0, -.55, z), (.9, .7, .95)).ell((0, -1.2, z - .12), (.22 * nose, .3 * nose, .28 * nose)).carve(sk, .06, 2, .04, .6); eyes(.38, -1.18, z + .18, .16, eye)
        if beard: Shape().ell((0, -.65, z - .75), (.95, .6, .65)).cone((0, -.8, z - .6), (0, -1.2, z - 2.0), .7, .1).carve(paint(beard, .35), .06, 2, .1, .5)
    return c, sk
def at(f, p, r3=(0, 0, 0), k=1, *a): return move(made(f, *a), Matrix.Translation(p) @ rot(*r3) @ Matrix.Scale(k, 4))

@fig(24)
def a():   # Cog-9: a brass kettle of a fellow, three things turning round his chest
    base(2.9, '#3d7fb8'); br = metal('#d3a04c', .28, .12); cu = metal('#c87f52', .3, .15); ir = metal('#8b8f96', .35, .2)
    for s in (-1, 1): Shape().tube([(s * .85, 0, .9), (s * 1.0, -.1, 1.8), (s * .8, 0, 2.7)], [.32, .3, .34], 12).mesh(ir); Shape().lathe([(.02, 0), (.95, .02), (.9, .35), (.4, .7), (.02, .75)], (s * .95, -.3, .6), 24).mesh(cu)
    Shape().lathe([(.02, 2.3), (1.1, 2.35), (1.95, 3.1), (2.1, 4.1), (1.75, 5.1), (1.0, 5.55), (.02, 5.65)], seg=48).mesh(br, sub=1); [Shape().lathe([(r, z), (r + .1, z + .05), (r + .1, z + .22), (r, z + .27)], seg=48).mesh(cu) for z, r in ((3.0, 1.88), (4.9, 1.8))]
    Shape().lathe([(.02, 0), (.75, 0), (.85, .1), (.75, .2), (.02, .2)], (0, -1.98, 4.0), 28, rot(84)).mesh(ir); Shape().ell((0, -2.12, 4.02), (.56, .16, .56)).mesh(plain('#6fc4e8', .05, coat=1, dark='#2f7fae', b=0))
    Shape().lathe([(.02, 0), (.7, 0), (1.25, .3), (1.3, 1.5), (1.05, 2.1), (.02, 2.3)], (0, 0, 5.85), 40).mesh(br, sub=1); Shape().cone((0, 0, 5.5), (0, 0, 6.0), .45, .45).mesh(ir); Shape().tube([(0, 0, 8.1), (0, 0, 8.8)], .09, 8).ell((0, 0, 9.0), .28).mesh(cu)
    for s in (-1, 1): Shape().lathe([(.2, 0), (.42, 0), (.42, .22), (.2, .22)], (s * .5, -1.12, 7.15), 20, rot(84)).mesh(cu); Shape().ell((s * .5, -1.2, 7.17), (.27, .16, .27)).mesh(plain('#ffd98a', .05, coat=1, b=0)); Shape().ell((s * 1.32, 0, 6.95), (.2, .38, .38)).mesh(cu)
    Shape().tube([(-.45, -1.22, 6.45), (0, -1.3, 6.33), (.45, -1.22, 6.45)], .07, 8).mesh(plain('#2a1a10', .8))
    for s, h in ((1, (3.1, -1.4, 4.9)), (-1, (-3.0, -1.2, 3.5))): Shape().tube([(s * 1.9, 0, 4.7), (s * 2.9, -.3, 4.0), h], [.27, .25, .27], 12).mesh(ir); Shape().ell(h, .45).mesh(cu); [Shape().tube([Vector(h), Vector(h) + Vector((q * .3, -.5, .35)), Vector(h) + Vector((q * .2, -.75, .75))], .11, 8).mesh(cu) for q in (-1, 1)]
    at(T.amber, (3.1, -2.0, 5.7), k=.42); at(T.frost, (-2.6, -1.9, 6.2), k=.42); at(T.sloe, (2.4, .4, 8.0), k=.4)
@fig(24)
def m():   # Ione Stillwater: a pale piece of lime wood in an ochre robe, a string of beads
    base(2.7, '#d9a72c'); c, sk = person('#d08a28', '#c98d62', robe=1, arms=((.45, -1.95, 5.0), (-.45, -1.95, 5.0)), belt='#8c2f1c', w=.95); Shape().tube([(-1.15, -.5, 5.7), (-.2, -1.25, 4.6), (1.5, -.9, 3.3)], [.42, .4, .4], 14).carve(paint('#8c2f1c', .45), .07, 2, .05, .6)
    Shape().ell((0, .25, 7.45), (1.02, .92, .75)).ell((0, .55, 8.45), (.5, .5, .48)).carve(paint('#241812', .3), .06, 3, .05, .6); Shape().lathe([(.36, 0), (.42, .06), (.36, .12)], (0, .5, 8.02), 20).mesh(plain('#c03a22', .6)); m2 = plain('#7a3d1c', .3, coat=.5)
    for i in range(15): t = i / 14 * math.pi; Shape().ell((1.05 * math.cos(t), -1.05 - .35 * math.sin(t), 5.6 - 1.5 * math.sin(t)), .19, seg=12).mesh(m2)
    Shape().tube([(2.6, -.2, .7), (2.7, -.3, 5), (2.65, -.2, 9.6)], [.16, .15, .17], 10).mesh(wood('#a8743c', '#7f5128', '#4a2c14')); thread((2.68, -.28, 5.0), .22, '#c03a22', 4)

# ---------- imps: pears of dark wood with cloves for horns
def imp(col='#3a332f', eye='#ff8a2a', k=1.0, fat=1.0, wings=1, tail=1, arms=((2.2, -1.2, 3.6), (-2.2, -1.3, 3.4)), belly='#6b5a4a'):
    f = paint(col, .45); Shape().ell((0, 0, 2.75), (1.55 * fat, 1.35 * fat, 1.7)).ell((0, -.1, 5.2), (1.5, 1.35, 1.35)).carve(f, .08, 3, .08, .8); Shape().ell((0, -.75 * fat, 2.65), (1.0 * fat, .75 * fat, 1.2)).carve(paint(belly, .4), .07, 2, .05, .6)
    for s, a in zip((1, -1), arms):
        Shape().cone((s * .75, 0, .6), (s * .7, 0, 1.8), .4, .5).ell((s * .8, -.45, .82), (.45, .8, .3)).carve(f, .07, 2, .04, .5); limb([(s * 1.2 * fat, 0, 3.7), (s * 1.9 * fat, -.5, 3.3), a], [.36, .32, .28], f); Shape().ell(a, .34).carve(f, .05, 2, .03, .4)
        horn((s * .75, -.1, 6.2), (s * 1.25, 0, 7.0), (s * 1.0, .1, 7.7), .27); Shape().tube([(s * 1.35, .05, 5.4), (s * 2.0, .2, 5.7), (s * 2.7, .3, 6.2)], [.42, .3, .04], 12).carve(f, .06, 2, .02, .5); Shape().ell((s * .55, -1.22, 5.45), (.32, .2, .34)).mesh(plain(eye, .1, coat=1, b=0)); Shape().ell((s * .5, -1.4, 5.42), (.1, .08, .2)).mesh(plain('#120a06', .2, b=0))
        if wings: Shape().plate([(0, 0), (s * .6, 1.9), (s * 2.2, 3.0), (s * 2.0, 1.7), (s * 2.7, 1.2), (s * 1.9, .7), (s * 1.9, -.2), (s * 1.0, .1)], 0, .09).mesh(plain('#6a3f26', .7, dark='#3a2012', b=.06), False, at=Matrix.Translation((s * .7, 1.1, 3.6)) @ rot(82, 0, s * -14))
    Shape().tube([(-.75, -1.25, 4.72), (0, -1.45, 4.5), (.75, -1.25, 4.72)], [.05, .13, .05], 8).mesh(plain('#160b07', .8)); [Shape().cone((x, -1.42, 4.62), (x * 1.02, -1.46, 4.28), .1, .01, 6).mesh(plain('#f2e6c0', .4)) for x in (-.4, .4)]
    if tail: Shape().tube([(0, 1.2, 1.5), (1.4, 1.9, 1.0), (2.6, .9, 1.6), (2.9, .3, 2.4)], [.2, .16, .12, .1], 10).cone((2.88, .33, 2.3), (2.98, .1, 3.0), .32, .01, 10, .5).mesh(f)
    return f
@fig(-26)
def ash_imp(): base(2.8); imp()
@fig(-26)
def mad_imp(): base(2.6); imp('#b32a1a', '#ffd23a', wings=0, belly='#d8603a', arms=((2.3, -.9, 6.6), (-2.3, -.9, 6.6))); [Shape().tube([(s * .15, -1.45, 5.8), (s * .95, -1.3, 6.2)], [.16, .1], 8).mesh(plain('#2a0c06', .6)) for s in (-1, 1)]
@fig(-26)
def sly_imp(): base(2.4); imp('#5c6b3c', '#ffd23a', wings=0, fat=.72, belly='#8a9a5a', arms=((1.9, .4, 3.0), (-1.6, -1.5, 4.0))); blade(3.4, .38, m=Matrix.Translation((2.0, .4, 3.0)) @ rot(0, 32))
@fig(-26)
def fat_imp(): base(3.1); imp('#7a4f86', '#ffd23a', wings=0, fat=1.55, belly='#b58ab8', arms=((3.1, -1.0, 4.4), (-2.9, -1.4, 3.0))); s = Shape().tube([(3.1, -1.1, 3.8), (3.3, -1.1, 6.0), (3.5, -1.1, 8.0)], [.28, .42, .75], 14); s.carve(wood('#a8703c', '#7f5028', '#4a2a12'), .08, 3, .08, .7)
@fig(-26)
def shield_imp(): base(2.7); imp('#a8652a', '#ffe06a', wings=0, belly='#d99a5a', arms=((1.9, -1.6, 3.0), (-.6, -2.0, 3.2))); at(lid, (-.75, -2.3, 3.0), (84, 0, 0), 1.15); at(spoon, (2.0, -1.7, 2.4), (6, 10, 0), .9)
@fig(-26, 11, 14.6, 6.1)
def hat_imp(): base(2.6); imp('#3f6f7c', '#ffd23a', wings=0, belly='#7fb0b4'); h = paint('#4a2f78', .45); Shape().cone((0, .1, 6.1), (0, .1, 6.45), 2.0, 1.85).cone((0, .1, 6.4), (.25, .4, 9.4), 1.15, .35).cone((.2, .4, 9.2), (1.3, .7, 10.4), .4, .05).carve(h, .07, 3, .06, .8); thread((0, .1, 6.55), 1.18, '#d9a33a', 3); at(spoon, (-2.2, -1.4, 1.6), (4, -6, 0), 1.0)
@fig(-20, 13.5, 15, 6.0)
def imp_king():   # on his barrel, with a crown of paper
    base(4.1); st = wood('#a8703c', '#7f5028', '#4a2a12'); Shape().lathe([(.02, .6), (2.7, .6), (3.2, 2.2), (2.8, 3.8), (.02, 3.8)], seg=40).mesh(st); [Shape().lathe([(r, z), (r + .1, z), (r + .1, z + .35), (r, z + .35)], seg=40).mesh(metal('#77787c', .4, .3)) for z, r in ((1.1, 2.9), (3.0, 3.05))]
    move(made(imp, '#a02c1c', '#ffd23a', 1, 1.6, 0, 0, ((3.2, -1.0, 4.0), (-3.0, -1.5, 3.4)), '#d8603a'), Matrix.Translation((0, 0, 3.0)) @ Matrix.Scale(1.05, 4)); P = [(1.35 * math.cos(i * .3142), 1.35 * math.sin(i * .3142)) for i in range(21)]
    b = Shape(); v = [[b.b.verts.new((x, y - .1, z)) for x, y in P] for z in (9.0, 9.7)]; t = [b.b.verts.new((x * 1.1, y * 1.1 - .1, 10.9 if i % 4 == 2 else 9.9)) for i, (x, y) in enumerate(P)]
    for A, B in ((v[0], v[1]), (v[1], t)): [b.b.faces.new((A[i], A[i + 1], B[i + 1], B[i])) for i in range(20)]
    b.mesh(plain('#f0dfae', .9, dark='#cdb070'), False); [T.coin((x, y, .65), x * 40) for x, y in ((-2.9, -2.3), (2.7, -2.5), (1.4, -3.1), (3.4, -1.0))]; at(fork, (3.35, -1.1, 4.0), (0, 8, 0), 1.0)

# ---------- small beasts
def tick(col, dark):   # half a walnut on legs of thorn twig
    at(T.walnut, (0, .2, 1.5), (0, 0, 90), 2.1); s = Shape(); [s.tube([(sg * 1.4, y * .9, 1.9), (sg * 2.7, y * 1.5 - .2, 2.7), (sg * 3.4, y * 1.9 - .4, .7)], [.17, .15, .05], 8) for sg in (-1, 1) for y in (-1.4, -.4, .6, 1.5)]; s.mesh(paint(dark, .3)); f = paint(col, .4); Shape().ell((0, -2.4, 2.1), (.95, .9, .85)).carve(f, .06, 3, .05, .6); eyes(.42, -3.15, 2.4, .2, '#f2c230'); [horn((s2 * .3, -3.0, 1.75), (s2 * .55, -3.7, 1.4), (s2 * .1, -4.1, 1.3), .15, '#2a1a10') for s2 in (-1, 1)]
    for o in bpy.context.collection.objects:
        if o.data and getattr(o.data, 'materials', None) and 'plain' in o.data.materials[0].name and len(o.data.vertices) > 2500: o.data.materials[0] = paint(col, .65)
@fig(-32, 11, 9.6, 2.9)
def rust_tick(): base(3.4); tick('#a8502a', '#4a2414')
@fig(-32, 11, 9.6, 2.9)
def moss_tick(): base(3.4); tick('#6f8a3a', '#38451c')
def slug(col, belly, spines=0, k=1):
    f = paint(col, .35, rough=.35); Shape().tube([(.4, 3.2, .75), (0, 1.6, 1.4), (0, -.4, 1.7), (0, -1.6, 3.0), (0, -1.9, 4.6)], [.25, 1.2, 1.5, 1.25, 1.1], 22).ell((0, -2.1, 4.9), (1.25, 1.15, 1.0)).carve(f, .09, 4, .08, .9); Shape().tube([(-.1, -1.9, 1.0), (0, -2.75, 3.0), (0, -3.0, 4.2)], [.8, .85, .5], 16).carve(paint(belly, .3), .08, 3, .06, .5)
    for s in (-1, 1): Shape().tube([(s * .5, -2.1, 5.6), (s * .85, -2.3, 6.6), (s * 1.0, -2.5, 7.3)], [.24, .17, .16], 10).mesh(f); Shape().ell((s * 1.0, -2.6, 7.5), .42).mesh(plain('#f2e6c0', .2, coat=1, b=0)); Shape().ell((s * 1.0, -2.96, 7.48), (.18, .1, .2)).mesh(plain('#120a06', .1, b=0))
    Shape().tube([(-.6, -3.1, 4.75), (0, -3.3, 4.5), (.6, -3.1, 4.75)], [.04, .1, .04], 8).mesh(plain('#160b07', .8))
    if spines: random.seed(4); [Shape().cone((x, y, z), (x * 2.0, y + (y * .25), z + 1.5), .2, .01, 8).mesh(metal('#8b8f96', .35, .3)) for x, y, z in ((0, 2.0, 2.2), (.7, 1.4, 2.2), (-.7, 1.4, 2.2), (0, .8, 2.8), (.9, .3, 2.5), (-.9, .3, 2.5), (0, -.3, 3.2), (.95, -.7, 3.5), (-.95, -.7, 3.5), (0, -1.0, 4.6))]
@fig(-34, 10.5, 11.5, 4.1)
def mire_slug(): base(3.2); slug('#6f7c52', '#b8b07a')
@fig(-34, 10.5, 11.5, 4.1)
def spine_slug(): base(3.2); slug('#7c6a76', '#c8a8a8', 1)
def blob(col, r=(2.5, 2.2, 2.3), bones=0, eye=2, seed=3, mat=None):   # a lump of resin, half clear
    m = mat or plain(col, .08, sss=.7, coat=1, b=.02, sc=.6); random.seed(seed); s = Shape().ell((0, 0, r[2] * .85), r).ell((0, 0, .75), (r[0] * 1.2, r[1] * 1.12, .55)); [s.ell((math.cos(a) * r[0] * 1.12, math.sin(a) * r[1], .75), (random.uniform(.4, .9),) * 2 + (.4,)) for a in (.4, 1.6, 2.9, 3.9, 4.8, 5.6)]; s.carve(m, .1, 6, 0)
    for i in range(eye): x = (i - (eye - 1) / 2) * 1.35; Shape().ell((x, -r[1] * .92, r[2] * 1.15), (.46, .32, .5)).mesh(plain('#f6ecd0', .15, coat=1, b=0)); Shape().ell((x, -r[1] * .92 - .3, r[2] * 1.13), (.2, .1, .26)).mesh(plain('#120a06', .1, b=0))
@fig(-20, 9.6, 8.2, 2.3)
def ooze_drop(): base(2.5); blob('#d8b21e', (1.7, 1.5, 1.9))
@fig(-20, 11.5, 10.5, 3.4)
def bile_blob(): base(3.7); blob('#c9c21e', (2.7, 2.4, 2.9)); at(T.fishbone, (.4, -2.3, 1.8), (80, 20, 0), .62); at(T.fishbone, (-1.0, .4, 5.2), (70, -60, 0), .7); Shape().tube([(-.9, -2.45, 2.55), (0, -2.75, 2.2), (.9, -2.45, 2.55)], [.06, .2, .06], 8).mesh(plain('#3a3006', .5))
def leafy(p, r3, k=1, col='#5c7a2c'): T.leaf_blade(2.4 * k, col, .3).matrix_world = Matrix.Translation(p) @ rot(*r3)
@fig(-22)
def snare_vine():   # a knot of bramble with one arm reaching out
    base(2.9); g = paint('#5b6b30', .4); br = paint('#6b4a26', .3); s = Shape(); random.seed(8)
    for i in range(5): a = i * 1.2566; s.tube([(2.0 * math.cos(a), 1.7 * math.sin(a), .6), (1.3 * math.cos(a + 1), 1.2 * math.sin(a + 1), 2.2), (.9 * math.cos(a + 2.2), .8 * math.sin(a + 2.2), 4.0), (.5 * math.cos(a + 3), .5 * math.sin(a + 3), 5.8)], [.42, .55, .5, .38], 12)
    s.carve(g, .08, 2, .05, .6); Shape().tube([(0, 0, 5.2), (-.5, -.6, 7.4), (-2.2, -1.6, 8.0), (-3.4, -2.4, 6.6), (-2.9, -2.8, 5.6)], [.5, .45, .36, .26, .06], 12).carve(g, .07, 2, .04, .5); Shape().tube([(0, 0, 5), (1.4, -.2, 6.8), (2.6, -.6, 6.4), (3.0, -.9, 5.4)], [.4, .34, .24, .05], 12).carve(g, .07, 2, .04, .5)
    for i in range(30): a = i * 2.4; z = .9 + i * .17; r = 1.65 - z * .16; Shape().cone((r * math.cos(a) * .8, r * math.sin(a) * .7, z), (r * math.cos(a) * 1.45, r * math.sin(a) * 1.3, z + .35), .14, .01, 6).mesh(br)
    for p, r3, k in (((-.6, -.4, 7.4), (0, -30, 60), .8), ((1.5, -.2, 6.9), (0, -25, 10), .9), ((-1.3, .4, 3.6), (0, -20, 170), .9), ((1.2, -.5, 3.2), (0, -15, -30), .8), ((-2.2, -1.7, 8.1), (0, -40, 150), .7)): leafy(p, r3, k)
    Shape().ell((0, -1.35, 4.0), (.62, .4, .55)).mesh(plain('#f2e6c0', .2, coat=1, b=0)); Shape().ell((0, -1.72, 4.0), (.25, .1, .33)).mesh(plain('#8c1a10', .1, b=0))
def grub(col, k=1.0):   # rings of pale wood and one great round mouth
    f = paint(col, .3); s = Shape(); [s.ell((0, 2.6 - i * .95, 1.35 + max(0, i - 2) * .62), (1.35 + .16 * i, .75, 1.25 + .14 * i)) for i in range(5)]; s.ell((0, -1.7, 4.0), (2.25, 1.2, 2.2)); s.carve(f, .1, 2, .05, .9); Shape().ell((0, -2.55, 4.0), (1.72, .55, 1.68)).carve(paint('#8c2f2a', .15), .07, 3, .02, .8); Shape().ell((0, -2.9, 4.0), (1.05, .35, 1.02)).mesh(plain('#1c0806', .6))
    for i in range(16): a = i * .3927; Shape().cone((1.62 * math.cos(a), -2.85, 4 + 1.58 * math.sin(a)), (1.0 * math.cos(a), -3.25, 4 + .98 * math.sin(a)), .24, .02, 8).mesh(plain('#f4ead0', .35, coat=.3))
    for s2 in (-1, 1): Shape().ell((s2 * 1.35, -2.1, 5.95), (.36, .3, .36)).mesh(plain('#120a06', .1, coat=1, b=0)); [Shape().cone((s2 * 1.4, 2 - i, .9), (s2 * 1.9, 1.9 - i, .55), .22, .08, 8).mesh(f) for i in range(4)]
@fig(-30, 11, 10.6, 3.7)
def gape_grub(): base(3.3); grub('#d8b98a')
@fig(-30, 11, 10.6, 3.7)
def gape_grub_b(): base(3.0); put(grub, (0, 0, .1), 0, .86, '#e8dcc8')
@fig(-24)
def coin_snatcher(): base(2.6); person('#5a4a6a', '#b98055', hood='#3f3450', arms=((1.2, -1.9, 3.9), (-1.2, -1.9, 3.9)), nose=1.7); Shape().ell((0, -2.1, 3.0), (1.35, 1.0, 1.4)).cone((0, -2.1, 4.1), (0, -2.1, 4.9), .5, .75).carve(plain('#b98f56', .9, dark='#7f5c2e'), .08, 3, .1, .7); thread((0, -2.1, 4.15), .56, '#6a4a22', 3); T.coin((-1.0, -2.7, .7), 10); T.coin((1.6, -2.2, .7), 60)

# ---------- the big ones of act 1
def brute(col, trim, skull=1, thorns=1, skin=None):   # a stump with fists
    f = paint(col, .5); k = paint(skin, .35) if skin else f
    for s in (-1, 1): Shape().cone((s * 1.3, 0, .55), (s * 1.1, 0, 2.6), 1.05, .95).ell((s * 1.4, -.5, .9), (1.0, 1.3, .55)).carve(f, .1, 3, .1, .9); limb([(s * 2.3, 0, 6.0), (s * 3.9, -.5, 4.6), (s * 3.5, -1.7, 2.6)], [1.0, .95, .85], k); Shape().ell((s * 3.5, -1.9, 2.1), (1.05, .95, .95)).carve(k, .09, 3, .08, .7)
    Shape().cone((0, 0, 2.2), (0, 0, 5.0), 1.9, 2.5, sq=.72).ell((0, .1, 5.7), (3.0, 1.9, 1.7)).carve(f, .1, 3, .12, 1.0)
    if skull: b = plain('#e6d8b4', .5, dark='#ab946a'); Shape().ell((0, -1.3, 7.1), (1.2, 1.15, 1.15)).ell((0, -1.8, 6.3), (.75, .7, .6)).carve(b, .07, 3, .05, .7); [Shape().ell((s * .48, -2.25, 7.2), (.36, .24, .36)).mesh(plain('#160b07', .9)) for s in (-1, 1)]; [Shape().ell((s * .48, -2.42, 7.18), .13).mesh(ember()) for s in (-1, 1)]; [horn((s * .9, -1.0, 7.7), (s * 2.3, -.9, 8.3), (s * 2.6, -1.2, 9.7), .45) for s in (-1, 1)]; [Shape().cone((x, -2.4, 6.0), (x, -2.44, 5.6), .12, .07, 6).mesh(b) for x in (-.45, -.15, .15, .45)]
    if thorns:
        random.seed(5)
        for i in range(22): a = random.uniform(.1, 3.04); z = random.uniform(4.4, 7.0); x = 2.6 * math.cos(a); Shape().cone((x, .7 * math.sin(a), z), (x * 1.42, 1.9 * math.sin(a), z + 1.0), .24, .01, 7).mesh(paint(trim, .3))
@fig(-24, 14, 13.4, 5.2)
def thorn_brute(): base(4.0); brute('#6b4d30', '#3f2c18')
@fig(-20, 13.5, 13, 5.0)
def sleeper_statue():   # river stones and a little moss; one eye is open
    base(4.0); st = plain('#8f8c84', .75, dark='#5c5a55', b=.12, sc=1.1); ms = plain('#6f8a3a', .95, dark='#3f5420', b=.2, sc=6)
    for s in (-1, 1): Shape().ell((s * 1.8, -1.9, 1.45), (1.05, 2.0, .95)).ell((s * 1.8, -3.5, 1.1), (.85, .8, .6)).carve(st, .1, 3, .12, 1); Shape().tube([(s * 2.4, 0, 6.0), (s * 3.3, -.6, 4.0), (s * 1.9, -2.2, 2.7)], [.85, .8, .7], 14).ell((s * 1.8, -2.4, 2.6), .8).carve(st, .09, 3, .1, .9)
    Shape().ell((0, .3, 3.4), (2.6, 1.9, 2.9)).ell((0, .2, 5.7), (2.7, 1.7, 1.2)).carve(st, .1, 3, .14, 1.1); Shape().box((0, -.1, 8.0), (2.7, 2.3, 2.6)).ell((0, -1.25, 7.7), (.42, .5, .75)).box((0, -1.1, 8.65), (2.8, .5, .4)).carve(st, .1, 5, .1, .9)
    Shape().ell((-.72, -1.25, 8.2), (.46, .2, .34)).mesh(plain('#ffd35a', .1, coat=1, b=0)); Shape().ell((-.72, -1.42, 8.2), (.15, .1, .28)).mesh(plain('#120a06', .1, b=0)); Shape().tube([(.3, -1.3, 8.2), (.72, -1.38, 8.05), (1.15, -1.3, 8.2)], .1, 8).mesh(plain('#3a3834', .9)); Shape().tube([(-.6, -1.25, 7.15), (.6, -1.25, 7.15)], .1, 8).mesh(plain('#3a3834', .9))
    Shape().ell((.4, .1, 9.4), (1.3, 1.1, .3)).ell((-2.4, .1, 6.8), (.9, .8, .3)).ell((1.9, -2.0, 2.4), (.8, 1.1, .25)).ell((2.2, .6, 6.7), (.6, .8, .22)).carve(ms, .08, 2, .1, .3)
def iron(col='#7d838a', cloak=None, arms=1, w=1.0, lamp='#ffc65a'):   # a sentry of horseshoe iron with a lantern for a head
    m = metal(col, .38, .35)
    for s in (-1, 1): Shape().tube([(s * .6, 0, .7), (s * .75, -.1, 2.0), (s * .5, 0, 3.6)], [.24, .3, .32], 10).mesh(m); Shape().box((s * .7, -.35, .78), (.7, 1.3, .32)).mesh(m, False, .1)
    Shape().lathe([(.02, 3.3), (.9, 3.35), (1.05, 4.2), (1.45, 5.7), (1.0, 6.2), (.02, 6.3)], sq=.72).mesh(m, sub=1); [Shape().ell((x, -1.02, z), .11).mesh(metal('#d0a24a', .3, .1)) for x, z in ((-.5, 5.3), (.5, 5.3), (-.4, 4.4), (.4, 4.4))]
    Shape().lathe([(.02, 6.5), (.95, 6.5), (.95, 6.7), (.02, 6.7)]).lathe([(.95, 8.3), (1.05, 8.35), (.5, 9.0), (.02, 9.2)]).tube([(.35, 0, 9.1), (0, 0, 9.7), (-.35, 0, 9.1)], .07, 8).mesh(m); [Shape().cone((.86 * math.cos(q), .86 * math.sin(q), 6.6), (.86 * math.cos(q), .86 * math.sin(q), 8.35), .08, .08).mesh(m) for q in (.3, 1.35, 2.4, 3.45, 4.5, 5.55)]
    Shape().lathe([(.72, 6.7), (.72, 8.3)]).mesh(plain(lamp, .1, sss=.5, coat=1, b=0)); e = Shape().ell((0, 0, 7.3), (.3, .3, .55)).mesh(flame()); point((0, -1.3, 7.5), .3, 45, '#ffb45e'); [Shape().ell((s * .33, -.7, 7.6), (.15, .1, .22)).mesh(plain('#2a1206', .6)) for s in (-1, 1)]
    if arms: [Shape().tube([(s * 1.3, 0, 5.7), (s * 2.1, -.3, 4.6), (s * 1.9, -1.3, 3.9)], [.3, .27, .24], 10).ell((s * 1.9, -1.4, 3.9), .34).mesh(m) for s in (-1, 1)]
    if cloak: Shape().cone((0, .5, 1.2), (0, .4, 6.0), 1.9, 1.1, sq=.5).carve(paint(cloak, .4), .08, 2, .1, .9)
@fig(-24, 10, 13.4, 5.4)
def iron_warden(): base(2.5); iron(); at(fork, (2.0, -1.5, .8), (0, 0, 20), 1.7)
@fig(-24, 10, 13.4, 5.4)
def iron_warden_a(): base(2.5); iron('#8a7460', '#7a2a1c'); at(lid, (-1.9, -1.9, 3.9), (84, 0, 0), 1.0); blade(4.5, .42, m=Matrix.Translation((1.95, -1.6, 4.0)) @ rot(0, 8))
@fig(-24, 10, 13.4, 5.4)
def iron_warden_b(): base(2.5); iron('#5f7480', '#2f4f6a', lamp='#9fd8e8'); Shape().tube([(1.95, -1.5, 4.1), (1.9, -2.0, 6.2)], .1, 8).cone((1.95, -1.4, 6.3), (1.8, -2.9, 6.5), .38, .2).mesh(metal('#d0a24a', .3, .1))
@fig(-24, 12, 14, 5.6)
def warden_captain(): base(3.0, '#d9a33a'); iron('#9a9ea4', '#8c1a10'); at(fork, (2.1, -1.5, .8), (0, 0, 20), 1.9); at(lid, (-1.95, -1.9, 3.9), (84, 0, 0), 1.3); [move(made(T.feather, '#c8371f', '#7a1a10'), Matrix.Translation((x, .2, 10.4)) @ rot(0, -90 + x * 40, 0) @ rot(90) @ Matrix.Scale(.5, 4)) for x in (-.45, 0, .45)]
@fig(-14, 15.5, 13.4, 4.7)
def mire_behemoth():   # mud, reeds, a mouth like a cellar door
    base(4.8); mud = plain('#5f4d2c', .3, dark='#33291a', coat=.5, b=.14, sc=1.2); blob('#5f4d2c', (4.0, 3.2, 4.3), eye=0, mat=mud); Shape().ell((0, -2.75, 3.6), (2.7, .9, 1.35)).mesh(plain('#1a0d08', .5)); [Shape().cone((x, -3.45 + abs(x) * .16, 4.75 - abs(x) * .12), (x, -3.5 + abs(x) * .16, 3.95 - abs(x) * .05), .27, .03, 8).mesh(plain('#eadcb4', .4)) for x in (-2.0, -1.2, -.4, .4, 1.2, 2.0)]; [Shape().cone((x, -3.4 + abs(x) * .16, 2.45), (x, -3.45 + abs(x) * .16, 3.1), .25, .03, 8).mesh(plain('#eadcb4', .4)) for x in (-1.6, -.8, 0, .8, 1.6)]
    for s in (-1, 1): Shape().ell((s * 1.5, -2.2, 6.6), .62).mesh(plain('#e8d23a', .1, coat=1, b=0)); Shape().ell((s * 1.45, -2.75, 6.6), (.16, .12, .4)).mesh(plain('#120a06', .1, b=0)); Shape().tube([(s * 3.5, -.6, 4.4), (s * 5.2, -1.6, 3.6), (s * 4.7, -2.9, 1.6)], [1.1, .9, 1.0], 14).carve(mud, .11, 3, .1, .9)
    random.seed(2); g = plain('#6f8a3a', .8, dark='#4a5a20')
    for i in range(16): a = random.uniform(.2, 2.94); x, y = 2.9 * math.cos(a), 1.6 * math.sin(a); z = 6.3 + 1.4 * math.sin(a); h = random.uniform(1.6, 3.2); Shape().tube([(x, y, z), (x * 1.06, y, z + h * .6), (x * 1.2, y - .2, z + h)], [.11, .09, .02], 6).mesh(g); i % 3 == 0 and Shape().cone((x * 1.08, y, z + h * .6), (x * 1.15, y, z + h * .95), .2, .2).mesh(plain('#5a3218', .95))
def ghost(col, h=1.0, arms=1, hem=9):   # smoke and ash: carved from a charred stick, thin at the foot
    f = paint(col, .25, under='#7a5638'); Shape().tube([(1.2, .8, .7), (-.3, .5, 1.9), (0, .2, 4.0 * h), (0, 0, 6.2 * h)], [.18, .85, 1.35, 1.25], 20).ell((0, 0, 7.4 * h), (1.25, 1.2, 1.35)).cone((0, .2, 8.0 * h), (.4, 1.0, 10.1 * h), 1.0, .05).carve(f, .08, 3, .12, .8)
    if arms: [Shape().tube([(s * 1.1, 0, 5.8 * h), (s * 2.5, -.7, 5.3 * h), (s * 3.0, -2.0, 6.1 * h)], [.55, .48, .22], 12).carve(f, .07, 2, .08, .6) for s in (-1, 1)]; [Shape().tube([(s * 3.0, -2.0, 6.1 * h), (s * 3.0 + q * .4, -2.6, 6.5 * h), (s * 3.0 + q * .5, -2.9, 6.1 * h)], [.13, .1, .02], 6).mesh(plain('#2a1a12', .6)) for s in (-1, 1) for q in (-1, 0, 1)]
    return f
@fig(-22, 13, 15, 6.0)
def ashen_wraith(): base(3.0); ghost('#4b4642', 1.12); [Shape().ell((s * .5, -1.05, 8.45), (.3, .25, .36)).mesh(ember()) for s in (-1, 1)]; Shape().ell((0, -1.1, 7.6), (.35, .2, .5)).mesh(ember()); [at(T.coal, p, k=k) for p, k in (((.2, -1.6, 5.4), .5), ((-1.6, -1.4, .6), .42), ((1.7, -1.7, .6), .34))]; [Shape().lathe([(.01, 0), (.3, .3), (.34, .7), (.15, 1.5), (.01, 2.2)], (x, y, z), 14).mesh(flame()) for x, y, z in ((-.9, .3, 8.9), (.5, .9, 10.6), (1.0, .2, 8.8))]
@fig(-18, 16, 14, 5.2)
def gate_colossus():   # the wyrm comes out of a gate of cut logs
    base(4.9); wd = wood('#8a5a34', '#5f3a1e', '#2f1a0c'); [Shape().box((s * 3.6, 1.4, 4.4), (1.5, 1.6, 7.8)).mesh(wd, True, .15) for s in (-1, 1)]; Shape().box((0, 1.4, 8.9), (9.4, 1.8, 1.5)).mesh(wd, True, .15); [Shape().ell((x, .55, 8.9), (.24, .16, .24)).mesh(metal('#77787c', .4)) for x in (-3.6, 3.6)]
    g = paint('#4c7a38', .45); Shape().tube([(0, 2.4, 2.2), (.3, .6, 3.0), (-.7, -.8, 5.2), (0, -1.4, 7.4), (0, -2.8, 7.7)], [1.9, 1.95, 1.5, 1.15, 1.05], 22).ell((0, -3.0, 7.7), (1.35, 1.5, 1.05)).ell((0, -4.4, 7.3), (.95, 1.0, .62)).carve(g, .1, 3, .12, .8); Shape().tube([(.25, -.9, 1.6), (-.6, -2.1, 4.2), (0, -2.4, 6.2)], [1.0, .95, .6], 16).carve(paint('#d9c27a', .4), .08, 3, .06, .7)
    for s in (-1, 1): horn((s * .8, -2.4, 8.5), (s * 1.5, -1.4, 9.9), (s * 1.3, -.3, 11.0), .42); Shape().ell((s * .85, -3.75, 8.25), (.33, .33, .33)).mesh(plain('#ffd23a', .1, coat=1, b=0)); Shape().ell((s * .93, -4.02, 8.25), (.1, .1, .26)).mesh(plain('#120a06', .1, b=0)); Shape().ell((s * .38, -5.3, 7.5), (.14, .1, .14)).mesh(plain('#160b07', .9)); [Shape().cone((s * x, y, 7.0), (s * x, y, 6.35), .15, .01, 7).mesh(plain('#f2e6c0', .4)) for x, y in ((.45, -5.1), (.75, -4.5), (.85, -3.9))]; Shape().tube([(s * 1.5, -.2, 1.9), (s * 2.5, -1.8, 1.4), (s * 2.3, -3.2, .85)], [.8, .65, .6], 12).carve(g, .09, 3, .08, .7); [Shape().cone((s * (2.3 + q * .35), -3.6, .9), (s * (2.3 + q * .45), -4.3, .7), .16, .01, 7).mesh(plain('#f2e6c0', .4)) for q in (-1, 0, 1)]
    for i in range(7): t = i / 6; p = Vector((.3 - t * .6, 1.6 - t * 2.4, 5.0 + t * 3.9)); Shape().cone(p, p + Vector((0, .9, .9)), .42, .02, 8, .5).mesh(paint('#c8632a', .3))

# ---------- act 2
@fig(-24, 12, 13.4, 5.4)
def smoke_hexer():
    base(2.8); person('#59606b', '#a89a86', robe=1, hood='#3d434d', arms=((2.6, -1.5, 5.8), (-2.6, -1.5, 5.8)), nose=1.6, eye='#d9f27a'); w = plain('#c9ccd0', .95, dark='#8b9098', b=.2, sc=3)   # smoke is a tuft of wool
    for s in (-1, 1): Shape().tube([(s * 2.6, -1.7, 6.3), (s * 3.2, -1.7, 7.4), (s * 2.6, -1.5, 8.6), (s * 3.3, -1.2, 9.8)], [.35, .55, .7, .2], 14).ell((s * 2.4, -1.6, 7.9), .55).ell((s * 3.4, -1.5, 8.7), .5).carve(w, .08, 2, .16, .4)
@fig(-18, 14.5, 11, 3.8)
def grave_crab():   # a crab of root under a gravestone cut from slate
    base(4.3); f = paint('#a34a2c', .45); Shape().ell((0, -.2, 2.0), (2.8, 2.1, 1.2)).carve(f, .09, 3, .1, .8); st = plain('#7f8288', .8, dark='#4a4d52', b=.12, sc=1.2); Shape().box((0, .5, 4.6), (3.4, 1.5, 4.2)).ell((0, .5, 6.7), (1.7, .75, 1.2)).carve(st, .1, 5, .09, 1.0); [Shape().box(p, d).mesh(plain('#2c2e33', .9)) for p, d in (((0, -.32, 5.5), (.28, .12, 1.7)), ((0, -.32, 5.8), (1.1, .12, .28)))]
    for s in (-1, 1): [Shape().tube([(s * 2.3, y, 2.0), (s * 3.9, y * 1.5 - .2, 2.7), (s * 4.5, y * 1.8 - .5, .7)], [.32, .28, .07], 10).mesh(f) for y in (-.7, .3, 1.3)]; Shape().tube([(s * 2.0, -1.4, 2.1), (s * 3.3, -2.5, 2.8), (s * 2.8, -3.5, 3.5)], [.45, .4, .4], 12).ell((s * 2.4, -3.8, 4.1), (.85, .55, .75)).carve(f, .07, 2, .06, .6); [Shape().tube([(s * 2.4 + q, -3.9, 4.4), (s * 2.4 + q * 1.8, -4.0, 5.1), (s * 2.4 + q * .4, -4.1, 5.8)], [.36, .3, .03], 10).mesh(f) for q in (-.4, .4)]; Shape().tube([(s * .6, -1.8, 2.6), (s * .7, -2.3, 3.6)], .13, 8).mesh(f); Shape().ell((s * .7, -2.4, 3.8), .33).mesh(plain('#120a06', .1, coat=1, b=0))
@fig(-24)
def road_thief(): base(2.6); person('#4f5a3c', '#c99566', hood='#39422b', w=.9); Shape().tube([(-.95, -.95, 6.98), (0, -1.25, 7.0), (.95, -.95, 6.98)], [.22, .26, .22], 10).mesh(plain('#1c1512', .8)); eyes(.36, -1.42, 7.02, .13, '#f6ecd0'); Shape().tube([(2.7, -1.6, 2.4), (2.75, -1.6, 7.4), (2.4, -1.65, 8.0), (1.9, -1.7, 7.7)], [.15, .15, .16, .08], 8).mesh(metal('#6d6a66', .4, .4))
@fig(-24, 14, 13.4, 5.2)
def road_bully(): base(3.6); brute('#7a4a2c', '#3f2c18', 0, 0, SKIN); sk = paint(SKIN, .3); Shape().ell((0, -.6, 7.4), (1.15, 1.05, 1.1)).ell((0, -1.6, 7.25), (.35, .35, .3)).carve(sk, .06, 3, .05, .7); eyes(.42, -1.52, 7.6, .16); Shape().ell((0, -.55, 7.9), (1.25, 1.12, .75)).carve(paint('#3a2214', .4), .06, 2, .05, .5); s = Shape().tube([(3.5, -2.2, 1.6), (3.8, -2.2, 5.0), (4.2, -2.1, 8.6)], [.3, .5, .95], 14); s.carve(wood('#8a5a34', '#5f3a1e', '#2f1a0c'), .09, 3, .08, .8); [Shape().cone((4.05 + .8 * math.cos(q), -2.1 + .8 * math.sin(q), 6.9 + i * .5), (4.05 + 1.5 * math.cos(q), -2.1 + 1.5 * math.sin(q), 7.0 + i * .5), .13, .01, 6).mesh(metal('#8b8f96', .35, .3)) for i, q in enumerate((0, 1.6, 3.1, 4.4, 5.4))]
BONE = '#e6d8b4'
def skull(p, k=1.0, eye='#160b07'):
    def f(): Shape().ell((0, 0, .35), (1.05, 1.05, 1.0)).ell((0, -.55, -.55), (.62, .55, .5)).carve(plain(BONE, .5, dark='#ab946a'), .06, 3, .04, .7); [Shape().ell((s * .42, -.88, .3), (.3, .22, .32)).mesh(plain('#160b07', .9)) for s in (-1, 1)]; Shape().cone((0, -1.0, -.15), (0, -1.06, .12), .16, .02, 5).mesh(plain('#160b07', .9)); eye != '#160b07' and [Shape().ell((s * .42, -1.05, .3), .11).mesh(plain(eye, .1, coat=1, b=0)) for s in (-1, 1)]; [Shape().box((x, -1.02, -.72), (.17, .1, .26)).mesh(plain('#f4ead0', .4), False, .03) for x in (-.36, -.12, .12, .36)]
    put(f, p, 0, k)
@fig(-24, 12, 13.4, 5.3)
def grave_knight(): base(2.9); m = metal('#7a7672', .45, .6); person('#5f5a54', BONE, head=0, arms=((2.6, -1.4, 4.2), (-2.0, -1.8, 3.9)), boot='#3d3a38'); skull((0, -.1, 6.9), .95, '#ff8a2a'); Shape().lathe([(1.2, 7.3), (1.25, 7.6), (.95, 8.4), (.02, 8.8)]).cone((0, 0, 8.7), (0, 0, 9.4), .1, .03).mesh(m); [Shape().ell((s * 1.9, 0, 5.7), (.95, .9, .6)).mesh(m) for s in (-1, 1)]; blade(5.6, .5, '#a49a90', m=Matrix.Translation((2.65, -1.6, 4.3)) @ rot(0, 7)); Shape().plate([(-1.35, 1.8), (0, 2.1), (1.35, 1.8), (1.25, -.8), (0, -2.4), (-1.25, -.8)], 0, .28).mesh(paint('#5f6f7a', .75), False, .08, at=Matrix.Translation((-2.0, -2.4, 3.7)) @ rot(84, 0, -6)); Shape().tube([(-1.6, -2.75, 5.2), (-2.2, -2.75, 4.0), (-1.9, -2.7, 2.6)], [.03, .07, .02], 5).mesh(plain('#160b07', .9))
@fig(-26, 12, 13.6, 5.5)
def bone_caller(): base(2.7); person('#4a4a3a', BONE, robe=1, hood='#33332a', h=.9, nose=.6, eye='#9fe84a', arms=((2.6, -1.7, 4.6), (-1.6, -2.0, 4.4))); Shape().tube([(2.7, -1.9, .7), (2.6, -1.9, 5), (2.8, -1.9, 8.6)], [.17, .15, .16], 10).mesh(wood('#8a5a34', '#5f3a1e', '#2f1a0c')); skull((2.8, -1.9, 9.4), .72, '#9fe84a'); thread((2.75, -1.9, 7.6), .24, '#8c1a10', 4); [Shape().tube([(2.75, -1.9, 7.7), (2.75 + x, -2.2, 6.9), (2.75 + x * 1.2, -2.2, 6.2)], .03, 5).ell((2.75 + x * 1.2, -2.2, 5.9), (.13, .13, .36)).mesh(plain(BONE, .5)) for x in (-.8, -.35, .5)]
@fig(-14, 15, 11.5, 5.3)
def cellar_bat():   # hangs on a bent wire over its foot
    base(2.2); Shape().tube([(0, .6, .6), (0, 1.2, 3.0), (0, .5, 4.6)], .09, 8).mesh(metal('#6d6a66', .4, .3)); f = paint('#4a3444', .4); Shape().ell((0, 0, 5.6), (1.35, 1.2, 1.5)).ell((0, -.4, 7.2), (1.15, 1.05, 1.0)).carve(f, .07, 3, .08, .7); eyes(.42, -1.32, 7.4, .22, '#e8321c'); Shape().ell((0, -1.42, 7.05), (.24, .2, .18)).mesh(paint('#c98f7c', .2)); [Shape().cone((x, -1.32, 6.75), (x, -1.38, 6.35), .1, .01, 6).mesh(plain('#f2e6c0', .4)) for x in (-.25, .25)]; le = plain('#6a4a3a', .7, dark='#3f281e', b=.06)
    for s in (-1, 1): Shape().tube([(s * .6, -.1, 7.8), (s * 1.0, 0, 8.7), (s * (1.15 if s < 0 else .85), 0, 9.3 if s < 0 else 8.9)], [.45, .38, .04 if s < 0 else .2], 12).carve(f, .06, 2, .02, .5); Shape().plate([(0, 0), (s * 2.6, 2.2), (s * 5.6, 1.2), (s * 4.7, .2), (s * 4.6, -1.0), (s * 3.2, -.4), (s * 2.4, -1.5), (s * 1.2, -.8)], 0, .08).mesh(le, False, at=Matrix.Translation((s * .9, .2, 6.2)) @ rot(84, 0, s * -12)); Shape().tube([(s * .9, .1, 6.2), (s * 3.4, -.4, 8.4), (s * 6.3, -1.0, 7.4)], [.22, .17, .06], 8).mesh(f)
@fig(-10, 11, 10, 3.6)
def stone_orb(): base(3.0); T.lump(2.9, 60, plain('#8a8d92', .65, dark='#55585e', b=.1), (1, 1, 1), .12); Shape().ell((0, -2.62, 3.4), (1.5, .35, .42)).mesh(plain('#1a120e', .8)); Shape().ell((0, -2.85, 3.4), (1.1, .2, .2)).mesh(ember()); [Shape().lathe([(2.78, z), (2.95, z + .05), (2.95, z + .4), (2.78, z + .45)], seg=48).mesh(metal('#6d6a66', .4, .4)) for z in (1.7,)]
@fig(-24, 12.5, 14, 5.7)
def strangler():
    base(3.1); g = paint('#4f7a34', .4); Shape().tube([(.6, .5, .6), (.9, .4, 2.8), (-.4, .2, 4.8), (0, -.6, 6.6)], [.75, .6, .55, .6], 16).carve(g, .08, 3, .06, .6); [Shape().tube([(.3, .2, .9), (math.cos(q) * 2.4, math.sin(q) * 2.0, 1.6), (math.cos(q) * 3.3, math.sin(q) * 2.6, .8)], [.4, .32, .05], 12).carve(g, .07, 2, .04, .5) for q in (3.5, 4.5, 5.6, .3)]; r = paint('#b83a5a', .3)
    for tl, z in ((38, 7.9), (-30, 6.7)): move(made(lambda: Shape().ell((0, 0, 0), (1.8, 1.9, .75)).carve(r, .08, 3, .06, .7)), Matrix.Translation((0, -1.5, z)) @ rot(tl * -1)); move(made(lambda: [Shape().cone((1.5 * math.cos(i * .45 - 3.6 + .5), 1.6 * math.sin(i * .45 - 3.6 + .5), 0), (1.5 * math.cos(i * .45 - 3.1), 1.65 * math.sin(i * .45 - 3.1), -.75 if tl > 0 else .75), .18, .01, 7).mesh(plain('#f2e6c0', .4)) for i in range(8)]), Matrix.Translation((0, -1.5, z)) @ rot(-tl))
    Shape().ell((0, -1.3, 7.3), (1.1, 1.1, .5)).mesh(plain('#3a0a14', .6)); [leafy(p, r3, k, '#5c8a34') for p, r3, k in (((.9, .3, 3.0), (0, -25, 0), 1.2), ((-.2, .2, 4.3), (0, -30, 180), 1.2))]
def lizard(col, belly, eye):
    f = paint(col, .45); Shape().tube([(3.2, 2.0, .7), (1.6, 2.6, .9), (0, 1.8, 1.6), (0, 0, 2.6), (0, -1.0, 4.4), (0, -1.5, 5.8)], [.08, .55, 1.1, 1.65, 1.3, 1.0], 20).ell((0, -2.0, 6.3), (1.35, 1.3, 1.0)).ell((0, -3.1, 6.0), (.95, .9, .6)).carve(f, .09, 3, .1, .7); Shape().tube([(0, -1.2, 1.7), (0, -2.0, 3.8), (0, -2.3, 5.2)], [.95, .85, .6], 16).carve(paint(belly, .35), .08, 3, .06, .6)
    for s in (-1, 1): Shape().tube([(s * 1.2, .4, 2.2), (s * 2.5, -.4, 1.9), (s * 2.1, -1.8, .85)], [.7, .55, .45], 12).carve(f, .08, 2, .06, .6); Shape().tube([(s * 1.0, -1.2, 4.2), (s * 2.0, -1.9, 3.7), (s * 1.5, -2.8, 3.9)], [.42, .34, .28], 12).carve(f, .06, 2, .04, .5); Shape().ell((s * .95, -2.4, 7.05), .55).mesh(plain(eye, .15, coat=1, b=0)); [Shape().tube([(s * .95 + r0 * math.cos(q * .7), -2.95 + r0 * .3, 7.05 + r0 * math.sin(q * .7)) for q, r0 in ((i, .05 + i * .04) for i in range(9))], .045, 5, 2).mesh(plain('#7a1f5a', .5))]
    return f
@fig(-28, 12.5, 11.5, 4.2)
def odd_lizard(): base(3.6); f = lizard('#3f8a7c', '#e0cf8a', '#f6ecc0'); [Shape().cone((0, 1.2 - i * .62, 3.4 + i * .85), (0, 1.9 - i * .5, 4.2 + i * .95), .38, .02, 8, .45).mesh(paint('#d97a2c', .3)) for i in range(5)]
@fig(-32, 13.5, 11.5, 4.2)
def cinder_hound():
    base(3.9); f = paint('#2f2927', .3, under='#6a4a32'); Shape().ell((0, 1.9, 3.7), (1.15, 1.5, 1.2)).ell((0, -.3, 4.0), (1.4, 1.6, 1.55)).tube([(0, -1.2, 4.6), (0, -2.0, 5.9)], [1.0, .85], 16).ell((0, -2.3, 6.5), (1.0, 1.1, .95)).ell((0, -3.6, 6.15), (.6, 1.1, .5)).carve(f, .08, 3, .1, .7); [Shape().tube([(sx * .85, y, 3.4), (sx * 1.0, y + (.5 if y > 0 else -.1), 2.1), (sx * .95, y - .1, .8)], [.5, .34, .28], 12).ell((sx * .95, y - .4, .8), (.36, .6, .24)).carve(f, .07, 2, .04, .5) for sx in (-1, 1) for y in (-.9, 2.2)]
    for s in (-1, 1): Shape().tube([(s * .6, -2.0, 7.2), (s * .85, -1.8, 8.3), (s * .8, -1.7, 8.9)], [.36, .25, .03], 10).carve(f, .06, 2, .02, .5); Shape().ell((s * .46, -3.1, 6.85), .19).mesh(ember()); [Shape().cone((s * x, y, 5.95), (s * x, y, 5.45), .11, .01, 6).mesh(plain('#f2e6c0', .4)) for x, y in ((.3, -4.4), (.42, -3.9))]
    Shape().tube([(0, 3.1, 4.3), (.6, 4.0, 5.2), (.3, 4.2, 6.6)], [.3, .22, .05], 10).mesh(f); Shape().ell((0, -4.65, 6.3), (.24, .2, .2)).mesh(plain('#0f0a08', .2, coat=.6)); [Shape().tube(p, [.02, .13, .02], 6).mesh(ember()) for p in ([(1.32, -.9, 4.7), (1.45, -.3, 4.2), (1.3, .4, 4.0)], [(-1.3, -.9, 4.4), (-1.45, -.2, 4.5), (-1.25, .6, 4.1)], [(.7, -1.5, 5.2), (.95, -1.2, 4.6), (1.2, -1.1, 4.0)], [(1.1, 1.4, 4.0), (1.1, 2.0, 3.9), (1.0, 2.7, 3.9)])]; [Shape().lathe([(.01, 0), (.18, .2), (.2, .45), (.01, 1.4)], (0, y, z), 12).mesh(flame()) for y, z in ((-.5, 5.4), (.5, 5.3), (1.5, 4.8))]
@fig(-20, 9.5, 11, 4.6)
def ash_wisp(): base(2.1); Shape().tube([(.3, .4, .6), (-.3, .2, 1.6), (.2, 0, 2.8)], [.09, .09, .09], 8).mesh(metal('#6d6a66', .4, .3)); w = plain('#b7b2ab', .95, dark='#77716a', b=.25, sc=3); Shape().ell((0, 0, 4.6), (1.9, 1.6, 1.8)).tube([(0, .2, 5.6), (.7, .5, 7.2), (.1, .6, 8.6)], [1.3, .8, .05], 16).tube([(1.3, 0, 4.2), (2.4, -.2, 4.8), (2.9, -.2, 5.8)], [.7, .4, .04], 12).tube([(-1.3, 0, 4.2), (-2.4, -.2, 4.6), (-3.0, -.2, 5.3)], [.7, .4, .04], 12).carve(w, .09, 2, .2, .5); [Shape().ell((s * .62, -1.55, 4.9), (.34, .22, .38)).mesh(ember()) for s in (-1, 1)]
@fig(-24, 14.5, 13.4, 5.2)
def slave_master(): base(3.8); brute('#6a2f24', '#3f2c18', 0, 0, '#c08a62'); Shape().ell((0, -.5, 7.4), (1.25, 1.15, 1.3)).cone((0, -.3, 8.2), (0, .2, 9.4), .8, .1).carve(paint('#2c1f1c', .35), .07, 3, .07, .7); [Shape().ell((s * .42, -1.62, 7.5), (.24, .14, .16)).mesh(plain('#f2c230', .1, coat=1, b=0)) for s in (-1, 1)]; Shape().cone((3.4, -2.4, 1.4), (3.7, -2.7, 3.2), .24, .24).mesh(wood('#5a3a20', '#3f2614', '#20120a')); Shape().tube([(3.7, -2.7, 3.2), (4.3, -3.0, 6.4), (2.2, -3.2, 8.8), (-.6, -3.2, 8.2), (-2.6, -3.3, 6.4), (-1.6, -3.4, 5.4)], [.17, .15, .13, .11, .08, .03], 8).mesh(plain('#4a2c18', .7)); [Shape().cone(p, Vector(p) + Vector(d), .1, .01, 5).mesh(metal('#8b8f96', .3)) for p, d in (((-.6, -3.2, 8.2), (0, 0, .6)), ((-1.8, -3.25, 7.4), (-.5, 0, .3)), ((-2.6, -3.3, 6.4), (-.6, 0, 0)), ((1.0, -3.2, 8.7), (.1, 0, .6)))]
def wings(col, tip, p, s, n=6, k=1.0, up=30): [move(made(T.feather, col, tip), Matrix.Translation(Vector(p) + Vector((s * i * .34 * k, .1 * i, i * .16))) @ rot(0, -(up + i * 13) if s > 0 else 180 + up + i * 13, 0) @ rot(90) @ Matrix.Translation((2.4, 0, 0)) @ Matrix.Scale(k * (1.0 + .06 * i), 4)) for i in range(n)]
@fig(-26, 15, 13.4, 5.2)
def skyclaw():
    base(3.8); f = paint('#c08a3c', .45); wh = paint('#e8dcbc', .35); Shape().ell((0, 1.6, 2.9), (1.4, 1.9, 1.5)).ell((0, -.2, 4.0), (1.6, 1.5, 2.0)).carve(f, .08, 3, .1, .8); Shape().ell((0, -.7, 5.6), (1.35, 1.15, 1.3)).ell((0, -1.1, 7.0), (1.1, 1.1, 1.05)).carve(wh, .07, 2, .14, .5); Shape().tube([(0, -1.9, 7.1), (0, -2.9, 6.95), (0, -3.2, 6.1)], [.55, .4, .03], 12).mesh(paint('#e0a020', .25, rough=.35))
    for s in (-1, 1): eyes(.55, -1.95, 7.35, .2, '#120a06'); Shape().tube([(s * .95, -.6, 3.2), (s * 1.1, -1.2, 1.8), (s * 1.1, -1.6, .9)], [.55, .4, .32], 12).carve(f, .07, 2, .05, .5); [Shape().cone((s * 1.1 + q * .25, -1.7, .85), (s * 1.1 + q * .4, -2.6, .7), .16, .01, 6).mesh(plain('#2a1a10', .4)) for q in (-1, 0, 1)]; wings('#d9a84a', '#6a3f1a', (s * 1.2, .5, 4.6), s, 7, 1.0, 22); Shape().tube([(s * .5, -.6, 7.8), (s * .8, -.4, 8.8)], [.28, .03], 8).mesh(wh)
    Shape().tube([(0, 3.2, 2.7), (1.4, 3.9, 2.0), (2.6, 3.0, 2.6)], [.25, .2, .18], 10).ell((2.7, 2.9, 2.8), .42).mesh(f)
@fig(-18, 14, 15.5, 6.3)
def soul_keeper():
    base(3.9); c, sk = person('#3a2a4a', BONE, robe=1, w=1.45, h=1.12, head=0, trim='#d9c24a', arms=((3.7, -1.7, 6.0), (-3.7, -1.7, 5.0))); Shape().ell((0, .2, 7.7), (1.95, 1.75, 1.9)).cone((0, .3, 8.8), (0, 1.8, 10.8), 1.3, .1).carve(c, .09, 3, .1, .9); Shape().ell((0, -1.0, 7.6), (1.25, .8, 1.35)).mesh(plain('#0f0a12', .95)); eyes(.5, -1.72, 7.9, .23, '#ffd35a')
    for x, y, z, ln in ((3.75, -1.9, 5.8, 2.2), (-3.75, -1.9, 4.8, 1.6)): Shape().tube([(x, y, z), (x, y, z - ln)], .05, 5).mesh(metal('#8b8f96', .4)); Shape().lathe([(.02, 0), (.55, .05), (.6, 1.1), (.2, 1.5), (.02, 1.55)], (x, y, z - ln - 1.5), 24).mesh(plain('#ffc65a', .1, sss=.5, coat=1, b=0)); Shape().ell((x, y - .2, z - ln - .95), (.2, .2, .4)).mesh(flame()); point((x, y - 1.2, z - ln - .9), .3, 30)
    [skull((x, -1.95, 3.5 + abs(x) * .25), .36) for x in (-1.3, 0, 1.3)]
@fig(-22, 9.5, 11, 4.4)
def lamp_soul(): base(2.1); person('#7a6a4a', head=0, w=.7, h=.72, arms=((1.7, -1.1, 3.0), (-1.7, -1.1, 3.0))); m = metal('#d0a24a', .3, .15); Shape().lathe([(.02, 4.6), (.9, 4.6), (1.0, 4.9), (.75, 5.1)]).lathe([(.72, 7.1), (.85, 7.2), (.3, 7.7), (.02, 7.8)]).mesh(m); Shape().lathe([(.75, 5.1), (1.05, 6.0), (.72, 7.1)]).mesh(plain('#ffd98a', .08, sss=.5, coat=1, b=0)); Shape().lathe([(.01, 0), (.35, .3), (.4, .7), (.01, 1.7)], (0, -.55, 5.3), 14).mesh(flame()); point((0, -1.8, 6), .4, 45); eyes(.32, -1.02, 6.2, .13)
@fig(-16, 15, 15, 5.9)
def brass_titan():
    base(4.2); m = metal('#c98f3c', .3, .22); d = metal('#6a5a48', .45, .4)
    for s in (-1, 1): Shape().lathe([(.02, .6), (1.15, .6), (1.2, 1.2), (.75, 1.5), (.8, 3.0), (.02, 3.0)], (s * 1.4, 0, 0), 28).mesh(m); Shape().tube([(s * 2.7, 0, 7.0), (s * 4.1, -.5, 5.4), (s * 3.8, -1.7, 3.5)], [.62, .55, .6], 14).mesh(d); Shape().ell((s * 2.7, 0, 7.2), (1.25, 1.15, 1.1)).ell((s * 3.8, -1.8, 3.1), (.95, .9, .9)).mesh(m); [Shape().ell((s * 1.9 * math.cos(q), -1.75 + abs(math.cos(q)) * .5, 5.4 + 1.9 * math.sin(q)), .13).mesh(d) for q in (-.8, 0, .8)]
    Shape().lathe([(.02, 2.7), (1.9, 2.9), (2.6, 4.6), (2.7, 6.6), (1.9, 7.8), (.02, 8.1)], seg=48, sq=.78).mesh(m, sub=1); Shape().lathe([(1.35, 0), (1.5, .1), (1.35, .3)], (0, -1.95, 5.3), 32, rot(86)).mesh(d); Shape().ell((0, -1.95, 5.3), (1.3, .25, 1.3)).mesh(ember()); [Shape().cone((x, -2.3, 4.1), (x, -2.3, 6.5), .1, .1).mesh(d) for x in (-.75, -.25, .25, .75)]; point((0, -3.4, 5.3), .6, 60, '#ff7a2a')
    Shape().lathe([(.02, 8.0), (1.1, 8.05), (1.2, 9.2), (.8, 9.9), (.02, 10.1)], seg=36).mesh(m, sub=1); Shape().box((0, -1.1, 9.1), (1.5, .3, .42)).mesh(plain('#160b07', .9)); [Shape().ell((s * .38, -1.27, 9.1), .15).mesh(ember()) for s in (-1, 1)]; Shape().lathe([(.3, 9.8), (.35, 11.0), (.5, 11.1)], (.5, .3, 0), 18).mesh(d)
@fig(-14, 9.5, 10, 4.2)
def titan_eye(): base(2.1); Shape().tube([(0, .2, .6), (0, .3, 2.6)], .1, 8).mesh(metal('#6d6a66', .4)); m = metal('#d3a04c', .25, .1); Shape().ell((0, 0, 4.7), 2.1, seg=40).mesh(m); Shape().lathe([(1.0, 0), (1.35, .1), (1.3, .5), (1.0, .55)], (0, -1.65, 4.75), 36, rot(86)).mesh(metal('#6a5a48', .4)); Shape().ell((0, -1.85, 4.75), (1.02, .5, 1.02)).mesh(plain('#8fd8f0', .03, coat=1, dark='#2f7fae', b=0)); Shape().ell((0, -2.3, 4.75), (.36, .16, .36)).mesh(plain('#120a06', .05, coat=1, b=0)); [Shape().ell((2.1 * math.cos(q), 0, 4.7 + 2.1 * math.sin(q)), .2).mesh(m) for q in (0, 1.05, 2.1, 3.14, 4.2, 5.24)]
@fig(-22, 15, 14, 5.5)
def pit_champion():
    base(4.0, '#d9a33a'); brute('#8c3a24', '#3f2c18', 0, 0, '#c98a5c'); sk = paint('#c98a5c', .3); g = metal('#d9a838', .22, .05); Shape().ell((0, -.5, 7.5), (1.15, 1.05, 1.15)).ell((0, -1.5, 7.3), (.32, .36, .3)).carve(sk, .06, 3, .05, .7); eyes(.42, -1.42, 7.75, .16); Shape().ell((0, -1.0, 6.75), (.95, .65, .55)).carve(paint('#2a1a12', .3), .06, 2, .08, .5); Shape().lathe([(1.22, 7.95), (1.28, 8.0), (1.0, 8.8), (.02, 9.1)], (0, -.45, 0), 36).tube([(-.1, -.45, 9.0), (0, -.45, 9.6)], .16, 8).mesh(g); [horn((s * 1.1, -.45, 8.2), (s * 2.0, -.4, 8.7), (s * 2.2, -.5, 9.7), .3) for s in (-1, 1)]
    Shape().lathe([(1.98, 3.0), (2.12, 3.05), (2.18, 4.0), (2.05, 4.05)], sq=.76).mesh(plain('#3a2214', .6)); Shape().lathe([(.02, 0), (1.15, 0), (1.25, .12), (1.1, .25), (.02, .3)], (0, -1.55, 3.55), 32, rot(84)).mesh(g); at(T.coin, (0, -1.85, 3.55), (84, 0, 0), .6); [Shape().lathe([(1.0, z), (1.08, z + .1), (1.0, z + .55)], (s * 3.6, -1.2, 0), 24).mesh(g) for s in (-1, 1) for z in (3.1,)]

# ---------- act 3 and the last floor
def crawler(mask):   # a black root with too many legs and a mask of lime wood
    f = paint('#262126', .25, under='#6a4a5a'); Shape().tube([(0, 3.4, .9), (.5, 2.0, 1.7), (-.2, .6, 2.3), (0, -.8, 3.8), (0, -1.2, 5.6)], [.4, 1.05, 1.25, 1.15, .95], 18).carve(f, .08, 3, .1, .7)
    for s in (-1, 1): [Shape().tube([(s * .9, y, z), (s * (2.2 + (i % 2) * .4), y - .2, z + 1.2), (s * (2.9 + (i % 2) * .5), y - .5, .7)], [.24, .18, .03], 8).mesh(f) for i, (y, z) in enumerate(((2.4, 1.7), (1.5, 2.0), (.6, 2.3), (-.3, 3.0), (-.9, 4.0)))]
    w = paint(mask, .3); Shape().ell((0, -1.95, 6.0), (1.3, .45, 1.65)).cone((0, -1.95, 5.0), (0, -2.1, 4.0), .75, .15).carve(w, .06, 3, .05, .8); [Shape().ell((s * .5, -2.38, 6.3), (.34, .12, .17), (0, s * 22, 0)).mesh(plain('#0f0a0d', .9)) for s in (-1, 1)]; [Shape().ell((s * .5, -2.46, 6.3), .08).mesh(ember()) for s in (-1, 1)]; [Shape().tube([(s * .85, -2.3, 5.7), (s * .6, -2.42, 5.2), (s * .75, -2.3, 4.8)], .07, 6).mesh(paint('#a8261a', .2)) for s in (-1, 1)]; Shape().tube([(-.35, -2.4, 4.9), (0, -2.45, 4.75), (.35, -2.4, 4.9)], .06, 6).mesh(plain('#0f0a0d', .9))
@fig(-28, 12, 12, 4.5)
def night_crawler(): base(3.5); crawler('#e8dcbc')
@fig(-28, 12, 12, 4.5)
def night_crawler_b(): base(3.5); crawler('#c8a23a')
def hover(f):   # floating things stand on a bent wire
    base(2.4); Shape().tube([(.9, .3, .6), (1.3, .6, 2.0), (0, .4, 3.0)], .09, 8).mesh(metal('#6d6a66', .4, .3)); at(f, (0, 0, 2.4))
@fig(-16, 11, 11, 4.4)
def spike_stone(): hover(lambda: (T.lump(1.8, 71, plain('#7a7f8a', .6, dark='#454a55', b=.1), (1, 1, 1), .3), random.seed(6), [Shape().cone(Vector((0, 0, 1.8)) + d * 1.4, Vector((0, 0, 1.8)) + d * 3.0, .3, .01, 7).mesh(metal('#9aa0a6', .3, .2)) for d in [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-1 + (i + .5) / 9, i * 2.4) for i in range(18))]], eyes(.5, -1.75, 2.1, .26, '#ffd23a')))
@fig(-16, 10, 11, 4.4)
def burst_stone(): hover(lambda: (T.lump(1.9, 72, plain('#a8301e', .55, dark='#5a1510', b=.1), (1, 1, 1), .25), Shape().tube([(0, 0, 3.6), (.3, 0, 4.5), (1.0, 0, 4.9)], .1, 8).mesh(plain('#c9a56a', .9)), Shape().ell((1.1, 0, 5.0), .28).mesh(ember()), Shape().lathe([(.01, 0), (.2, .2), (.22, .5), (.01, 1.3)], (1.1, 0, 5.05), 12).mesh(flame()), eyes(.55, -1.75, 2.1, .3, '#ffd23a'), Shape().tube([(-.8, -1.75, 1.35), (0, -2.0, 1.15), (.8, -1.75, 1.35)], .1, 8).mesh(plain('#1a0806', .9))))
@fig(-16, 11, 11, 4.4)
def push_stone(): hover(lambda: (T.lump(1.75, 73, plain('#3f7fa8', .45, dark='#1f4a68', b=.08, coat=.2), (1, 1, 1), .3), [Shape().tube([(r * math.cos(a * .5236), r * math.sin(a * .5236), 1.6 + t * math.cos(a * .5236)) for a in range(14)], .11, 8, 4).mesh(metal('#d0b06a', .25, .05)) for r, t in ((2.5, .5), (3.1, -.7))], eyes(.5, -1.65, 2.0, .26, '#e9f6ff')))
@fig(-22, 10.5, 15.5, 6.6)
def orb_walker(): base(2.5); g = paint('#4f5a68', .45); [Shape().tube([(s * .7, -.1, .7), (s * 1.0, -.3, 3.0), (s * .4, 0, 5.4)], [.24, .22, .3], 12).carve(g, .06, 2, .04, .6) for s in (-1, 1)]; Shape().tube([(0, 0, 5.0), (0, .3, 7.4), (0, -.1, 9.2)], [.75, .85, .5], 16).ell((0, -.35, 10.0), (.75, .8, .95)).carve(g, .07, 3, .07, .7); eyes(.3, -1.08, 10.15, .15, '#ffd98a'); [Shape().tube([(s * .8, 0, 8.4), (s * 2.0, -.7, 7.0), (s * .9, -2.2, 6.6)], [.3, .25, .22], 10).carve(g, .06, 2, .03, .5) for s in (-1, 1)]; Shape().ell((0, -2.5, 6.8), 1.05).mesh(plain('#ffc65a', .05, sss=.5, coat=1, b=0)); Shape().ell((0, -2.6, 6.8), (.35, .35, .5)).mesh(flame()); point((0, -4.0, 6.9), .5, 70)
@fig(-18, 13, 14, 5.6)
def tower_root():
    base(3.8); f = paint('#7a5a38', .3); s = Shape(); random.seed(9); [s.tube([(3.2 * math.cos(a), 2.7 * math.sin(a), .6), (1.7 * math.cos(a + .5), 1.4 * math.sin(a + .5), 2.0), (1.1 * math.cos(a + 1.4), 1.0 * math.sin(a + 1.4), 5.0), (.9 * math.cos(a + 2.2), .8 * math.sin(a + 2.2), 8.0), (1.7 * math.cos(a + 2.7), 1.4 * math.sin(a + 2.7), 10.0)], [.3, .75, .8, .65, .08], 12) for a in (i * .9 for i in range(7))]; s.carve(f, .1, 2, .1, .6)
    Shape().ell((0, -1.7, 6.0), (1.15, .6, 1.0)).mesh(plain('#f2e6c0', .15, coat=1, b=0)); Shape().ell((0, -2.2, 6.0), (.5, .2, .55)).mesh(plain('#c8801e', .1, coat=1, b=0)); Shape().ell((0, -2.38, 6.0), (.18, .08, .4)).mesh(plain('#120a06', .1, b=0)); Shape().tube([(-1.25, -1.6, 6.9), (0, -2.0, 7.25), (1.25, -1.6, 6.9)], [.2, .34, .2], 10).carve(f, .06, 2, .05, .4); [leafy(p, r3, .8) for p, r3 in (((1.6, .4, 9.4), (0, -20, 20)), ((-1.5, .3, 9.2), (0, -20, 160)), ((.2, .8, 9.6), (0, -50, 80)))]
@fig(-22, 13.5, 15.5, 6.3)
def fading_giant(): base(3.8); f = paint('#c9c2b2', .75, under='#a08a6a'); Shape().cone((0, .1, 3.4), (0, 0, 6.6), 1.3, 2.4, sq=.7).ell((0, 0, 7.0), (2.7, 1.6, 1.4)).ell((0, -.5, 9.1), (1.25, 1.2, 1.35)).carve(f, .1, 3, .12, 1.0); [Shape().tube([(s * 2.4, 0, 7.2), (s * 3.6, -.6, 5.4), (s * 3.0, -1.9, 3.8)], [.85, .7, .75], 14).carve(f, .09, 3, .1, .9) for s in (-1, 1)]; eyes(.45, -1.6, 9.35, .2, '#4a4a55'); Shape().tube([(-.5, -1.62, 8.5), (0, -1.75, 8.6), (.5, -1.62, 8.5)], .08, 6).mesh(plain('#4a4236', .9)); random.seed(3); [T.lump(random.uniform(.12, .5), i, f).__setattr__('location', (random.gauss(0, 1.3), random.gauss(0, .9), .6 + abs(random.gauss(0, 1.4)))) for i in range(42)]
@fig(-16, 13, 11.5, 4.3)
def flesh_knot():
    base(3.8); blob('#c98a6a', (2.5, 2.2, 2.6), eye=0, mat=paint('#c07a62', .3)); f = paint('#c98468', .3); [Shape().tube(p, [.55, .5, .42, .36], 12).carve(f, .07, 2, .05, .6) for p in ([(1.6, -.4, 3.2), (3.2, -.8, 4.4), (3.2, -1.4, 6.0), (2.4, -1.8, 6.6)], [(-1.6, -.2, 3.0), (-3.3, -.6, 3.6), (-3.6, -1.6, 2.2), (-3.0, -2.6, 1.8)], [(.2, .4, 4.4), (-.6, .2, 6.3), (-1.8, -.4, 6.9), (-2.4, -1.0, 6.0)], [(1.2, -1.2, 1.6), (2.6, -2.4, 1.6), (1.6, -3.3, 1.6), (.4, -3.1, 1.9)])]
    for i, (x, z, r) in enumerate(((-.9, 3.6, .55), (.7, 4.2, .42), (.1, 2.6, .4), (1.4, 2.9, .32), (-1.5, 2.3, .3))): y = -2.05 + abs(x) * .32; Shape().ell((x, y, z), r).mesh(plain('#f6ecd0', .1, coat=1, b=0)); Shape().ell((x - .05, y - r * .85, z), (r * .42, r * .25, r * .45)).mesh(plain('#4f7030' if i % 2 else '#6a2f7a', .1, coat=1, b=0))
@fig(-22, 13, 12.5, 4.8)
def great_maw():
    base(3.9); f = paint('#6a4a6e', .4); s = Shape().ell((0, .6, 4.9), (3.3, 2.4, 3.3)); s.carve(f, .1, 3, .12, 1.0); [Shape().tube([(x, .1, 2.6), (x * 1.1, -.2, 1.5), (x * 1.15, -.8, .8)], [.7, .55, .6], 12).carve(f, .08, 2, .05, .6) for x in (-1.6, 1.6)]; Shape().ell((0, -1.35, 4.6), (2.7, .85, 2.35)).carve(paint('#b8505a', .2), .08, 3, .03, .8); Shape().ell((0, -1.8, 4.6), (2.15, .55, 1.8)).mesh(plain('#240a10', .6)); Shape().tube([(0, -1.7, 3.6), (.1, -2.9, 3.2), (.3, -3.5, 2.2)], [.75, .65, .4], 14).mesh(plain('#d0586a', .25, coat=.4))
    for i in range(20): a = i * .3142; Shape().cone((2.4 * math.cos(a), -2.05, 4.6 + 2.05 * math.sin(a)), (1.65 * math.cos(a), -2.5, 4.6 + 1.35 * math.sin(a)), .3, .02, 8).mesh(plain('#f2e6c0', .35, coat=.3))
    [eyes(x, -1.2, z, .32, '#ffd23a') for x, z in ((1.0, 7.5),)]
@fig(-34, 12.4, 12.4, 4.8)
def old_gnawer(): base(3.2); rat('#8f8880', '#a88478'); Shape().ell((.62, -1.95, 6.95), (.42, .16, .4)).mesh(plain('#1a120e', .7)); Shape().tube([(-1.3, -1.0, 7.6), (.5, -1.95, 7.2), (1.5, -.9, 6.6)], .06, 6).mesh(plain('#1a120e', .8)); [Shape().tube(p, .06, 6).mesh(plain('#d8a090', .6)) for p in ([(-1.0, -1.5, 5.6), (-.7, -2.2, 6.2)], [(-1.5, -1.2, 3.8), (-1.0, -1.7, 3.0)])]
@fig(-22, 13, 14.5, 5.8)
def dagger_mother():
    base(3.5); g = paint('#3f7a5a', .4); Shape().tube([(3.0, .6, .9), (1.6, 2.2, 1.0), (-1.6, 1.8, 1.1), (-2.2, -.6, 1.2), (0, -1.6, 1.6), (.7, -.2, 3.4), (0, 0, 5.4)], [.1, .5, .85, 1.0, 1.05, 1.1, 1.15], 18).ell((0, 0, 6.3), (1.3, .95, 1.0)).carve(g, .08, 3, .09, .6); sk = paint('#a8b07a', .3); Shape().ell((0, -.2, 8.0), (.95, .9, 1.1)).carve(sk, .06, 3, .04, .7); eyes(.36, -1.02, 8.2, .19, '#ffd23a'); Shape().tube([(-1.5, .1, 7.0), (-1.55, .3, 8.6), (0, .4, 9.7), (1.55, .3, 8.6), (1.5, .1, 7.0)], [.45, .5, .5, .5, .45], 14).carve(paint('#c9a23a', .35), .07, 3, .07, .6)
    for s, h in ((1, (3.0, -1.4, 6.8)), (-1, (-3.0, -1.4, 6.2)), (1, (2.4, -1.9, 4.2)), (-1, (-2.4, -1.9, 3.8))): limb([(s * 1.1, 0, 6.3 if h[2] > 5 else 5.3), (s * 2.2, -.5, h[2] - .9), h], [.36, .3, .26], sk); blade(2.6, .3, m=Matrix.Translation(h) @ rot(0, s * 14)); Shape().ell(h, .32).carve(sk, .05, 2, .02, .4)
@fig(-26, 9.5, 11.5, 4.6)
def live_dagger(): base(2.2); g = paint('#3f7a5a', .4); Shape().tube([(1.8, .4, .8), (.2, 1.0, .9), (-1.0, .1, 1.1), (.2, -.7, 1.7), (.4, 0, 3.0), (0, 0, 4.2)], [.05, .3, .42, .48, .48, .42], 14).carve(g, .06, 2, .06, .5); Shape().cone((-1.3, 0, 4.3), (1.3, 0, 4.3), .24, .24).mesh(metal('#d0a24a', .25, .1)); blade(4.8, .62, m=Matrix.Translation((0, 0, 4.4))); eyes(.26, -.24, 5.1, .16, '#ffd23a')
@fig(-16, 14, 15, 6.0)
def tomb_king():
    base(4.2); st = plain('#a89a78', .8, dark='#6a5e44', b=.12, sc=1.2); Shape().box((0, .3, 2.2), (6.2, 3.4, 3.2)).carve(st, .1, 4, .07, 1.1); Shape().box((0, -.1, 3.75), (5.4, 2.6, .3)).mesh(plain('#160f0a', .9)); [Shape().box((x, -1.5, 2.2), (.16, .14, 2.0)).mesh(plain('#5a4e36', .9)) for x in (-2.2, -1.1, 1.1, 2.2)]; ln = plain('#e3d6b2', .9, dark='#b8a67c', b=.05, sc=5); Shape().cone((0, 0, 3.6), (0, 0, 7.0), 1.35, 1.6, sq=.72).ell((0, 0, 7.2), (1.8, 1.15, .8)).ell((0, -.1, 8.9), (1.15, 1.05, 1.25)).carve(ln, .08, 3, .05, .7)
    [Shape().tube([(1.72 * math.cos(a * .5236) * w, 1.25 * math.sin(a * .5236) * w, z + .22 * math.cos(a * .5236)) for a in range(14)], .1, 6, 2).mesh(ln) for z, w in ((4.4, .88), (5.1, .94), (5.8, 1.0), (6.5, 1.04))]; [Shape().tube([(1.2 * math.cos(a * .5236), -.1 + 1.12 * math.sin(a * .5236), z + .16 * math.cos(a * .5236)) for a in range(14)], .09, 6, 2).mesh(ln) for z in (8.4, 9.3)]; [Shape().ell((s * .4, -1.12, 8.95), .19).mesh(ember()) for s in (-1, 1)]
    g = metal('#d9a838', .22, .05); Shape().lathe([(1.15, 9.6), (1.2, 9.65), (1.25, 10.2), (1.15, 10.2)], (0, -.1, 0), 36).mesh(g); [Shape().cone((1.2 * math.cos(a), -.1 + 1.2 * math.sin(a), 10.1), (1.3 * math.cos(a), -.1 + 1.3 * math.sin(a), 11.0), .2, .03, 8).mesh(g) for a in (i * .785 for i in range(8))]; [Shape().tube([(s * 1.7, 0, 7.1), (s * 2.8, -1.0, 5.6), (s * 2.6, -2.0, 4.2)], [.52, .46, .4], 12).carve(ln, .07, 2, .05, .5) for s in (-1, 1)]
@fig(-28, 14, 14.5, 5.8)
def pale_rider():
    base(4.0); h = paint('#d8d4c8', .6); Shape().ell((0, 1.4, 3.7), (1.35, 2.4, 1.35)).tube([(0, -.4, 4.4), (0, -1.6, 5.8), (0, -2.0, 6.8)], [1.05, .8, .65], 16).ell((0, -2.9, 6.6), (.55, 1.1, .55)).carve(h, .09, 3, .1, .8); [Shape().tube([(s * .75, y, 3.2), (s * .85, y - .2, 1.9), (s * .85, y, .8)], [.45, .3, .3], 10).carve(h, .07, 2, .04, .5) for s in (-1, 1) for y in (-.1, 2.8)]; [Shape().ell((s * .42, -2.7, 6.95), .16).mesh(plain('#9fe8e0', .1, coat=1, b=0)) for s in (-1, 1)]; [Shape().cone((s * .3, -2.0, 7.2), (s * .4, -1.8, 7.9), .18, .02, 8).mesh(h) for s in (-1, 1)]
    c = paint('#3f4a55', .45); Shape().cone((0, .8, 4.0), (0, .8, 7.4), 1.5, 1.0, sq=.8).ell((0, .8, 8.4), (1.05, 1.05, 1.15)).cone((0, 1.0, 9.0), (0, 2.2, 10.0), .75, .05).carve(c, .08, 3, .1, .8); skull((0, .1, 8.35), .62, '#9fe8e0'); limb([(1.0, .6, 7.0), (2.0, -.4, 6.2), (2.2, -1.2, 6.8)], [.42, .36, .3], c); Shape().tube([(2.2, -1.2, 2.6), (2.25, -1.25, 7), (2.4, -1.2, 10.6)], .13, 8).mesh(wood('#8a5a34', '#5f3a1e', '#2f1a0c')); Shape().plate([(0, 0), (-1.6, .35), (-3.2, -.5), (-4.0, -1.7), (-2.9, -1.1), (-1.5, -.55), (0, -.7)], 0, .1).mesh(metal('#b9bec2', .25, .1), False, .03, at=Matrix.Translation((2.4, -1.2, 10.7)) @ rot(90))
@fig(-20, 14.5, 12, 4.5)
def hour_eater():
    base(4.6); f = paint('#6a7a3c', .4); bl = paint('#d8c88a', .3); Shape().ell((0, .4, 3.6), (3.4, 2.7, 3.0)).ell((0, -.9, 6.2), (2.7, 1.9, 1.5)).carve(f, .1, 3, .14, 1.0); Shape().ell((0, -1.5, 3.0), (2.5, 1.4, 2.1)).carve(bl, .09, 3, .06, .9); [Shape().ell((s * 1.6, -1.1, 7.6), .82).mesh(plain('#e8c23a', .1, coat=1, b=0)) for s in (-1, 1)]; [Shape().ell((s * 1.62, -1.86, 7.62), (.42, .14, .16)).mesh(plain('#120a06', .1, b=0)) for s in (-1, 1)]; Shape().tube([(-2.4, -2.0, 6.0), (0, -2.85, 5.6), (2.4, -2.0, 6.0)], [.05, .14, .05], 8).mesh(plain('#2a2a10', .8))
    for s in (-1, 1): Shape().tube([(s * 2.8, .4, 2.8), (s * 4.3, -.6, 2.6), (s * 3.6, -2.2, .9)], [1.2, 1.0, .7], 14).ell((s * 3.5, -2.9, .8), (1.1, 1.0, .3)).carve(f, .09, 3, .08, .8)
    g = metal('#d0a24a', .25, .08); Shape().lathe([(.02, 0), (1.45, 0), (1.6, .15), (1.55, .35), (1.4, .3), (.02, .28)], (0, -2.75, 3.1), 40, rot(82)).mesh(g); Shape().lathe([(.02, .32), (1.36, .32)], (0, -2.75, 3.1), 40, rot(82)).mesh(plain('#f4e8c8', .4, dark='#dcc79a')); m = Matrix.Translation((0, -3.1, 3.13)) @ rot(-8); k = plain('#1a120a', .6); [Shape().box((1.08 * math.sin(i * .5236), 0, 1.08 * math.cos(i * .5236)), (.09, .06, .26), (0, math.degrees(i * .5236), 0)).mesh(k, at=m) for i in range(12)]; Shape().cone((0, -.03, 0), (.55, -.03, .45), .08, .03, 6).cone((0, -.05, 0), (-.25, -.05, .95), .07, .02, 6).mesh(k, at=m)
def idol(col, rim, sun):
    st = plain(col, .6, dark=rim, b=.1, sc=1.3); g = metal('#d9a838' if sun else '#c3c8d0', .22, .05); Shape().box((0, 0, 1.4), (3.6, 2.6, 1.6)).cone((0, 0, 2.1), (0, 0, 5.4), 1.4, 1.9, 4, .7).carve(st, .09, 3, .06, 1.0); Shape().lathe([(.02, 0), (2.1, 0), (2.2, .2), (2.1, .55), (.02, .7)], (0, .3, 7.4), 40, rot(88)).mesh(st)
    if sun: [Shape().cone((2.2 * math.sin(a), 0, 7.4 + 2.2 * math.cos(a)), (3.4 * math.sin(a), 0, 7.4 + 3.4 * math.cos(a)), .42, .03, 4, .4).mesh(g) for a in (i * .5236 for i in range(12))]
    else: Shape().tube([(1.2, 0, 10.3), (-1.4, 0, 9.8), (-2.7, 0, 7.6), (-1.6, 0, 5.3), (1.0, 0, 4.7)], [.03, .42, .6, .42, .03], 14).mesh(g)
    [Shape().ell((s * .75, -.42, 7.8), (.36, .2, .24 if sun else .1)).mesh(ember() if sun else plain('#9fd8f0', .05, coat=1, b=0)) for s in (-1, 1)]; Shape().cone((0, -.4, 7.9), (0, -.75, 7.0), .13, .3, 6).mesh(st); Shape().tube([(-.8, -.38, 6.4), (0, -.5, 6.2 if sun else 6.55), (.8, -.38, 6.4)], .13, 8).mesh(plain('#1a120a', .8)); [Shape().tube([(s * 1.7, 0, 5.0), (s * 2.9, -.5, 4.2), (s * 2.0, -1.5, 3.4)], [.5, .45, .45], 12).carve(st, .07, 2, .05, .6) for s in (-1, 1)]
@fig(-14, 12.5, 14.5, 5.9)
def sun_idol(): base(3.4); idol('#d09a4a', '#8a5a22', 1)
@fig(-14, 12.5, 14.5, 5.9)
def moon_idol(): base(3.4); idol('#7f8fb0', '#475372', 0)
@fig(-20, 15, 15, 6.0)
def feather_god():
    base(3.7); f = paint('#2f7a8a', .4); Shape().cone((0, 0, .8), (0, 0, 5.4), 1.9, 1.3, sq=.8).ell((0, 0, 5.5), (1.6, 1.2, 1.2)).ell((0, -.3, 7.6), (1.2, 1.15, 1.25)).carve(f, .08, 3, .1, .8); Shape().cone((0, -1.1, 7.5), (0, -2.9, 6.9), .62, .04).mesh(paint('#e0a020', .25)); eyes(.55, -1.2, 8.0, .24, '#f6ecd0'); eyes(.55, -1.4, 8.0, .11); [move(made(T.feather, *(('#d8452e', '#7a1a10'), ('#e0a020', '#8a5a10'), ('#2f8a6a', '#144a38'))[i % 3]), Matrix.Translation((0, .4, 8.2)) @ rot(0, -90 + (i - 4) * 19, 0) @ rot(90) @ Matrix.Translation((3.0, 0, 0)) @ Matrix.Scale(.95, 4)) for i in range(9)]
    for s in (-1, 1): wings('#3f9aa8', '#d8452e', (s * 1.3, .3, 4.8), s, 6, .95, 8)
    Shape().lathe([(1.3, 6.3), (1.6, 6.2), (1.7, 5.7), (1.5, 5.6)], sq=.85).mesh(metal('#d9a838', .22, .05)); Shape().ell((0, -1.35, 5.85), (.4, .2, .4)).mesh(plain('#c8201a', .05, coat=1, b=0))
def heartfolk(col): f = paint(col, .35, under='#7a3a20'); Shape().tube([(0, .4, .7), (0, .3, 2.4), (0, 0, 4.6), (0, 0, 6.0)], [1.7, 1.2, 1.5, 1.2], 18).ell((0, -.1, 7.4), (1.1, 1.05, 1.25)).cone((0, 0, 8.3), (0, .3, 9.6), .6, .03).carve(f, .08, 3, .12, .7); [Shape().ell((s * .42, -1.1, 7.6), (.24, .16, .15)).mesh(ember()) for s in (-1, 1)]; Shape().tube([(-.1, -1.45, 5.6), (.2, -1.6, 4.6), (-.2, -1.5, 3.6)], [.03, .16, .03], 6).mesh(ember()); return f
@fig(-22, 13, 13.4, 5.3)
def ember_shield(): base(3.3); f = heartfolk('#6a2018'); limb([(-1.2, 0, 5.6), (-2.3, -1.0, 4.8), (-1.6, -2.0, 4.4)], [.5, .46, .4], f); limb([(1.2, 0, 5.6), (2.4, -.5, 4.6), (2.4, -1.4, 3.8)], [.5, .46, .4], f); at(lid, (-1.2, -2.4, 4.3), (84, 0, 0), 1.7); Shape().ell((-1.2, -3.3, 4.35), (.42, .25, .42)).mesh(ember())
@fig(-22, 13.5, 14.5, 5.9)
def ember_spear(): base(3.0); f = heartfolk('#8a2a18'); limb([(1.2, 0, 5.6), (2.6, -.6, 5.0), (2.5, -1.7, 5.8)], [.5, .44, .38], f); limb([(-1.2, 0, 5.6), (-2.4, -.8, 4.8), (-1.9, -1.9, 4.3)], [.5, .44, .38], f); Shape().tube([(2.6, -1.9, .8), (2.6, -1.9, 9.2)], .15, 8).mesh(wood('#5a3a20', '#3f2614', '#20120a')); Shape().ell((2.6, -1.9, 5.9), .4).mesh(f); Shape().plate([(-.7, 0), (.7, 0), (.45, .9), (0, 2.9), (-.45, .9)], -.08, .16).mesh(ember(), False, .05, at=Matrix.Translation((2.6, -1.9, 9.1)) @ rot(90))
@fig(-14, 16, 15.5, 6.0)
def ember_tyrant():   # the last one: a burnt stump with a fire inside
    base(4.9); f = paint('#241a18', .2, under='#8a3a1a'); brute('#241a18', '#8a3a1a', 0, 1); Shape().ell((0, -.6, 7.8), (1.5, 1.35, 1.5)).carve(f, .08, 3, .12, .8); [Shape().ell((s * .58, -1.8, 8.05), (.38, .2, .22), (0, s * -18, 0)).mesh(ember()) for s in (-1, 1)]; Shape().ell((0, -1.8, 7.05), (.85, .25, .3)).mesh(ember()); [Shape().cone((x, -1.98, 7.3), (x, -2.02, 6.95), .12, .02, 6).mesh(f) for x in (-.5, -.17, .17, .5)]; Shape().ell((0, -1.72, 5.4), (1.05, .5, 1.2)).mesh(ember()); [Shape().tube([(0, -1.9, 5.2), (x, -1.9, z), (x * 2.0, -1.6, z * 1.12)], [.2, .13, .02], 8).mesh(ember()) for x, z in ((-.9, 6.1), (.9, 6.0), (.8, 4.3), (-.9, 4.4))]; point((0, -3.6, 5.6), .6, 90, '#ff7a2a')
    [horn((1.35 * math.sin(a), -.5 + .5 * math.cos(a), 8.8), (1.9 * math.sin(a), -.4 + .5 * math.cos(a), 9.8), (1.7 * math.sin(a), -.4, 11.2 - abs(a) * .7), .42, '#3a2420') for a in (-1.4, -.7, 0, .7, 1.4)]; [Shape().lathe([(.01, 0), (.3, .3), (.33, .8), (.01, 2.2)], (x, y, z), 14).mesh(flame()) for x, y, z in ((-2.6, .2, 7.0), (2.6, .2, 7.0), (0, .8, 9.2))]
