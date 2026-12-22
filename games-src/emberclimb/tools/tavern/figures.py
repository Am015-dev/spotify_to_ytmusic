"""What the warriors carved at the table. A figure stands on 0,0, looks at us (towards -y) and is turned at the end: heroes look right, foes left.
Everything is firewood, root, cork, bone, thread and kitchen things, painted with what was left in the pots."""
from kit import *
import tokens as T
FIG = {}; SIZE = {}
def fig(turn, w=11, h=13, cz=5.3):
    def deco(f):
        n = f.__name__.rstrip('_').replace('_', '-'); FIG[n] = lambda: put(f, (0, 0, 0), turn); SIZE[n] = (w, h, cz); return f
    return deco
DARK = '#2a1a12'
def base(r=2.9, band=None, sq=.86):   # a slice of a branch under the feet; heroes have a thread of their colour round it
    n = 34; random.seed(int(r * 10)); P = [(r * (1 + .03 * math.sin(i * 1.1)) * math.cos(i / n * 6.28318), r * sq * (1 + .03 * math.sin(i * 1.1)) * math.sin(i / n * 6.28318)) for i in range(n)]
    Shape().plate(P, 0, .62).mesh(wood('#dcb67c', '#b98a50', '#8a5e30', 1.6, 'x', .01), True, .05); Shape().tube([(x * 1.02, y * 1.02, .3) for x, y in P + P[:2]], .3, 8, 2).mesh(bark())
    if band:
        for z in (.2, .34, .48): Shape().tube([(x * 1.13, y * 1.13, z) for x, y in P + P[:2]], .085, 6, 2).mesh(plain(band, .9, b=.02))
def eyes(x, y, z, r=.17, col='#120a06', dx=0, shine=True):
    for s in (-1, 1): Shape().ell((dx + s * x, y, z), (r, r * .7, r * 1.1), seg=12).mesh(plain(col, .12, coat=1, b=0))
def limb(pts, rs, mat): return Shape().tube(pts, rs, 16).carve(mat, .07, 2, .035, .7)
def thread(p, r, col='#b08d4c', k=3, tilt=(0, 0), sq=1):   # a few turns of yarn
    for i in range(k): Shape().tube([(r * math.cos(a * .5236), r * sq * math.sin(a * .5236), i * .15) for a in range(14)], .08, 6, 2).mesh(plain(col, .95, b=.02), at=Matrix.Translation(p) @ rot(*tilt, 0))
def blade(L=6, w=.5, col='#ccd0d2', p=(0, 0, 0), m=None):   # an old knife blade, grip at 0
    s = Shape(); s.plate([(-w * .8, 0), (w * .8, 0), (w, L * .3), (w * .8, L * .8), (0, L), (-w * .75, L * .8), (-w, L * .3)], -.07, .14); s.mesh(metal(col, .3, .12), False, .06, at=(m or Matrix.Translation(p)) @ rot(90))
SKIN = '#d9a06c'

@fig(24)
def w():   # Garrick Cinderplate: a block of oak with a thimble on his head and a kitchen knife for a greatsword
    base(3.0, '#c03a22'); red = paint('#b5301c', .55); iron = paint('#6d747c', .6); boot = paint('#4a2c1a', .5)
    for s in (-1, 1): Shape().cone((s * 1.05, 0, .55), (s * 1.0, .1, 3.0), .82, .78).ell((s * 1.1, -.45, .9), (.8, 1.15, .5)).carve(boot, .08, 3, .05, .8)
    Shape().cone((0, 0, 2.5), (0, 0, 4.4), 2.0, 1.75, sq=.72).ell((0, 0, 5.0), (2.35, 1.5, 1.7)).carve(red, .09, 4, .07); Shape().plate([(-.85, 1.9), (.85, 1.9), (.75, 5.6), (-.75, 5.6)], 0, .3).mesh(paint('#d9a33a', .6), False, .08, at=Matrix.Translation((0, -1.42, 0)) @ rot(88))
    b = Shape(); b.lathe([(1.95, 3.0), (2.02, 3.05), (2.02, 3.5), (1.95, 3.55)], sq=.76); b.mesh(plain('#4b2a16', .6)); Shape().box((0, -1.62, 3.28), (.95, .25, .75)).mesh(metal('#d0a24a', .3, .1), False, .1)
    for s in (-1, 1): put(T.walnut, (s * 2.25, 0, 5.75), 0, .98, tilt=(0, s * 48))   # shoulder plates: two halves of a walnut
    skin = paint(SKIN, .3, rough=.55); limb([(2.3, 0, 5.4), (3.0, -.5, 4.5), (2.7, -1.6, 4.1)], [.62, .6, .5], iron); limb([(-2.3, 0, 5.4), (-3.1, -.2, 4.3), (-2.3, -1.4, 3.7)], [.62, .6, .5], iron)
    Shape().ell((2.7, -1.75, 4.15), .62).ell((-2.2, -1.5, 3.7), .58).carve(skin, .06, 2, .04, .6)
    Shape().ell((0, -.1, 7.35), (1.25, 1.12, 1.25)).ell((0, -1.2, 7.3), (.3, .36, .36)).carve(skin, .06, 3, .05, .8); fire = paint('#cf6a1e', .35)
    Shape().ell((0, -.75, 6.55), (1.15, .75, .75)).cone((0, -1.0, 6.7), (0, -1.45, 5.1), .85, .12).ell((-.95, -.5, 7.0), (.4, .5, .7)).ell((.95, -.5, 7.0), (.4, .5, .7)).carve(fire, .06, 2, .12, .5)
    for s in (-1, 1): limb([(0, -1.4, 6.95), (s * .55, -1.45, 6.85), (s * 1.05, -1.2, 7.05)], [.2, .24, .06], fire); limb([(s * .2, -1.12, 7.88), (s * .75, -.98, 7.95)], [.14, .1], fire)
    eyes(.46, -1.1, 7.58, .16); T.thimble((0, 0, 7.75), 1.2)
    blade(7.4, .72, m=Matrix.Translation((2.75, -1.8, 4.5)) @ rot(-4, 6)); Shape().cone((1.6, -1.85, 4.72), (3.95, -1.85, 4.5), .2, .2, sq=.8).mesh(plain('#4a2c18', .6)); Shape().cone((2.62, -1.75, 2.9), (2.75, -1.8, 4.5), .22, .24).mesh(wood('#8a5a32', '#6a4020', '#3a2010')); Shape().ell((2.6, -1.75, 2.75), .33).mesh(metal('#d0a24a', .3))

@fig(30)
def s():   # Sable Quillfinger: a slim root under a hood, two fishbones for knives
    base(2.7, '#3f8f4a'); g = paint('#3c6b38', .45); dk = paint('#5a3f28', .5)
    for x in (-1, 1): Shape().cone((x * .7, -.1, .55), (x * .55, 0, 2.8), .5, .55).ell((x * .75, -.5, .82), (.5, .9, .38)).carve(dk, .07, 3, .04, .7)
    Shape().cone((0, .15, 1.6), (0, .1, 5.6), 2.0, 1.0, sq=.72).ell((0, 0, 5.3), (1.5, 1.0, .9)).carve(g, .08, 3, .1, .9); Shape().cone((0, -.55, 2.2), (0, -.45, 5.4), .85, .75, sq=.8).carve(dk, .07, 3, .05, .7)
    b = Shape(); b.lathe([(1.5, 3.3), (1.56, 3.35), (1.52, 3.7), (1.45, 3.75)], sq=.78); b.mesh(plain('#3a2214', .6)); Shape().ell((-.85, -1.25, 3.2), (.5, .35, .55)).carve(plain('#8a5c30', .8), .06, 2, .05, .5)
    Shape().ell((0, .05, 6.95), (1.35, 1.25, 1.4)).cone((0, .3, 7.6), (.1, 1.7, 8.9), .95, .1).ell((0, .1, 6.0), (1.4, 1.1, .6)).carve(g, .07, 3, .09, .8); Shape().ell((0, -.62, 6.95), (.92, .72, .98)).ell((0, -1.36, 6.82), (.2, .34, .24)).carve(paint('#b98055', .3), .06, 2, .04, .6)
    r = Shape(); r.tube([(.98 * math.sin(a * .5236), -.85 - .12 * math.cos(a * 1.05), 7.0 + 1.12 * math.cos(a * .5236)) for a in range(14)], .2, 10, 3); r.mesh(paint('#2f5530', .5)); eyes(.38, -1.28, 7.1, .16); Shape().tube([(-.85, -1.15, 6.42), (0, -1.4, 6.3), (.85, -1.15, 6.42)], [.3, .36, .3], 12).mesh(plain('#c9a227', .9)); limb([(-.75, -1.2, 7.42), (-.15, -1.34, 7.3)], [.08, .1], dk); limb([(.75, -1.2, 7.42), (.15, -1.34, 7.3)], [.08, .1], dk)
    limb([(1.35, 0, 5.4), (2.35, -.5, 4.7), (2.6, -1.7, 5.3)], [.5, .45, .36], g); limb([(-1.35, 0, 5.4), (-2.3, -.7, 4.3), (-1.7, -2.0, 4.0)], [.5, .45, .36], g); Shape().ell((2.62, -1.85, 5.4), .42).ell((-1.6, -2.1, 4.0), .42).carve(paint('#b98055', .3), .05, 2, .03, .5)
    move(made(T.fishbone), Matrix.Translation((2.85, -2.0, 7.0)) @ rot(0, -78, 0) @ rot(90, 0, 0) @ Matrix.Scale(.72, 4)); move(made(T.fishbone), Matrix.Translation((-.4, -2.5, 4.5)) @ rot(0, 158, 0) @ rot(90, 0, 0) @ Matrix.Scale(.68, 4))

def rat(col='#6b5a50', ear='#c98f7c', k=1, scar=0):
    f = paint(col, .55, dirt=.4); pk = paint(ear, .4)
    Shape().ell((0, .5, 2.6), (2.1, 1.9, 2.2)).ell((0, -.1, 4.7), (1.5, 1.3, 1.5)).ell((-1.1, -.2, 1.2), (.85, 1.2, .8)).ell((1.1, -.2, 1.2), (.85, 1.2, .8)).carve(f, .08, 3, .1, .8); Shape().ell((0, -1.15, 3.2), (1.15, .45, 1.6)).carve(paint('#b59a7c', .4), .07, 2, .07, .6)
    for s in (-1, 1): Shape().ell((s * 1.2, -1.5, .85), (.42, .95, .28)).carve(pk, .06, 2, .04, .5); limb([(s * 1.4, -.4, 4.4), (s * 1.5, -1.5, 3.7), (s * .6, -2.1, 4.1)], [.42, .36, .28], f); Shape().ell((s * .5, -2.2, 4.2), .34).carve(pk, .05, 2, .03, .4)
    Shape().ell((0, -.5, 6.4), (1.4, 1.35, 1.25)).cone((0, -1.0, 6.3), (0, -3.1, 5.75), 1.05, .42).ell((0, -3.0, 5.78), (.45, .42, .4)).carve(f, .07, 3, .07, .7); Shape().ell((0, -3.42, 5.95), (.3, .24, .24)).mesh(plain('#b3241a', .25, coat=.5))
    for s in (-1, 1):
        Shape().lathe([(.02, .1), (.8, .05), (1.25, .28), (1.32, .34), (1.22, .42), (.8, .22), (.02, .24)], seg=28).mesh(f, at=Matrix.Translation((s * 1.35, -.1, 7.75)) @ rot(0, s * 30) @ rot(78)); Shape().ell((0, 0, .27), (.85, .85, .07)).mesh(pk, at=Matrix.Translation((s * 1.35, -.1, 7.75)) @ rot(0, s * 30) @ rot(78))
        for i in range(3): Shape().tube([(s * .35, -2.9, 5.75), (s * 1.4, -3.1, 5.75 + (i - 1) * .4), (s * 2.2, -3.0, 5.6 + (i - 1) * .8)], [.035, .03, .015], 5).mesh(plain('#d8c290', .7))
        Shape().plate([(-.2, 0), (.2, 0), (.24, -.75), (-.16, -.8)], 0, .16).mesh(plain('#f2e6c0', .35, coat=.3), False, .05, at=Matrix.Translation((s * .22, -2.95, 5.45)) @ rot(80))
        limb([(s * .25, -1.75, 7.2), (s * .95, -1.45, 7.55)], [.12, .16], paint('#2c211c', .4))
    eyes(.62, -1.62, 6.95, .24, '#c9971f'); eyes(.62, -1.8, 6.95, .1, '#120a06')
    Shape().tube([(0, 1.9, 1.0), (1.6, 2.4, .8), (3.2, 1.2, .95), (3.9, -.6, .85), (3.2, -1.9, .95)], [.36, .3, .24, .18, .06], 12).mesh(plain('#c0a070', .95, b=.08, sc=9))
@fig(-34, 12.4, 12.4, 4.8)
def gnawer(): base(3.2); rat()

@fig(-26)
def hex_acolyte():   # a cork in a painted robe, a crest of feathers, a candle stub on a spoon
    base(2.8); rb = paint('#5b3f78', .5); dk = paint('#33244a', .45)
    Shape().cone((0, .1, .55), (0, .05, 5.6), 2.15, 1.0, sq=.85).ell((0, 0, 5.4), (1.45, 1.05, .8)).carve(rb, .08, 3, .12, 1.0); Shape().tube([(-1.95, -.9, .95), (0, -2.0, .95), (1.95, -.9, .95)], .15, 10).mesh(paint('#d9a33a', .5)); thread((0, 0, 3.6), 1.52, '#d9b45a', 3, sq=.85)
    Shape().ell((0, .1, 6.8), (1.4, 1.3, 1.5)).cone((0, .1, 5.7), (0, .1, 6.2), 1.5, 1.3).carve(dk, .07, 3, .08, .8); Shape().ell((0, -.75, 6.75), (.95, .6, 1.05)).cone((0, -1.1, 6.6), (0, -2.35, 6.05), .42, .06).carve(plain('#e7dbbb', .55, dark='#b79f72'), .05, 2, .05, .5); eyes(.42, -1.28, 7.0, .24, '#160c08')   # a bird's face of bone
    for i, a in enumerate((-58, -36, -14, 10, 32, 54)): move(made(T.feather, *(('#3a3f55', '#c9971f') if i % 2 else ('#a8402a', '#2a1a12'))), Matrix.Translation((math.sin(math.radians(a)) * 2.3, .45 + .05 * i, 7.6 + math.cos(math.radians(a)) * 1.7)) @ rot(0, a - 90, 0) @ rot(90, 0, 0) @ Matrix.Scale(.78, 4))
    limb([(-1.3, 0, 5.3), (-2.2, -.9, 4.6), (-1.7, -2.1, 4.9)], [.6, .62, .5], rb); limb([(1.3, 0, 5.3), (2.4, -.6, 4.8), (2.7, -1.6, 5.6)], [.6, .6, .5], rb); Shape().ell((-1.55, -2.3, 5.0), .38).ell((2.75, -1.8, 5.8), .38).carve(plain('#e7dbbb', .55, dark='#b79f72'), .05, 2, .03, .4)
    Shape().tube([(-1.5, -2.3, 2.2), (-1.55, -2.35, 5.0), (-1.55, -2.45, 6.1), (-1.5, -2.9, 6.5)], [.16, .13, .11, .13], 10).mesh(metal('#b9b4a8', .28, .1)); Shape().lathe([(.02, 0), (.5, .1), (.85, .38), (.8, .4), (.45, .2), (.02, .12)]).mesh(metal('#b9b4a8', .28, .1), at=Matrix.Translation((-1.5, -3.2, 6.35)))
    candle((-1.5, -3.2, 6.5), .42, 1.0)
def candle(p, r=.5, h=1.6, light=22):
    s = Shape().lathe([(r * 1.05, 0), (r * 1.02, h * .5), (r, h * .92), (r * .85, h), (r * .5, h * .93), (.01, h * .9)], p, 28); random.seed(int(h * 9))
    for i in range(5): a = random.uniform(3.4, 6.1); l = random.uniform(.35, .9) * h; q = Vector(p) + Vector((math.cos(a) * r, math.sin(a) * r, h * .95)); s.tube([q, q + Vector((math.cos(a) * r * .12, math.sin(a) * r * .12, -l * .5)), q + Vector((math.cos(a) * r * .1, math.sin(a) * r * .1, -l))], [r * .16, r * .14, r * .2], 8)
    s.mesh(plain('#f0ddb0', .4, sss=.6, coat=.2, dark='#e2c489', b=.02)); q = Vector(p) + Vector((0, 0, h * .9)); Shape().tube([q, q + Vector((0, 0, r * .8))], r * .07, 6).mesh(plain('#1a100a', .9)); k = r * 1.3
    f = Shape().lathe([(.01, 0), (.26 * k, .25 * k), (.34 * k, .6 * k), (.22 * k, 1.2 * k), (.08 * k, 1.8 * k), (.005, 2.2 * k)], q + Vector((0, 0, r * .45)), 16).mesh(flame()); f.visible_shadow = False
    if light: point(q + Vector((0, -.2 * r, r * 1.8)), .25 * r, light)
