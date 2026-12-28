"""Six robbers and the guard, as painted figurines on a base. Hard joints like a puppet: Fig.wear(pose) moves them, nothing bends."""
import bpy, math
import numpy as np
from mathutils import Vector, Matrix
import kit as K, mats as M
from kit import Kit, melt, empty, fbm, noise, lin, link
P2 = math.pi / 2; A = np.array
WHO = dict(hattie=dict(col='#d5261c', w=1., h=1., big=.95), dumpling=dict(col='#f0629c', w=1.55, h=.94, big=.92), sackville=dict(col='#2a7fd8', w=.98, h=.95, big=.98), toots=dict(col='#f0b01c', w=1.05, h=1., big=1.), lank=dict(col='#3fa345', w=.82, h=1.22, big=.88), pip=dict(col='#efe6cf', w=.95, h=.72, big=.76, base='#b5602f'), cat=dict(col='#24407f', w=1.35, h=1.05, big=.95))
DARK, FUR, LITE = lin('#1f1e28'), lin('#8b8f9b'), lin('#e9e2d2')
POSE = dict(x=0, y=0, z=0, face=0, rx=0, rz=0, sy=1, sit=0, head=0, nod=0, tilt=0, al=.12, ar=.12, fl=0, fr=0, el=.25, er=.25, ll=0, lr=0, tail=0, pillow=0, bag=0, own=1, stars=0, wide=1, hat=0)
def wob(p, a=.012, k=16): return a * fbm(p * k, 3)
class Fig:
    def __init__(s, id, vox=.013, flip=1):
        d = WHO[id]; s.id = id; s.flip = flip; s.d = d; cat = id == 'cat'; w = d['w']; col = lin(d['col']); base = lin(d.get('base', d['col'])); m = M.mini(); bh = .56 * d['h']; s.neck = neck = .22 + bh; hy = .20; bd = .24 * max(1, w * .85); s.big = d['big']
        s.root = empty(); s.stand = empty((0, .06, 0), s.root); s.body = empty((0, .10, 0), s.stand); s.headj = empty((0, neck - .10, 0), s.body); s.objs = []
        def part(k, par, colour, shape=None, v=vox, sm=3): o = melt(k, v, sm, shape or (lambda p: wob(p, .006)), colour, m, par, id); s.objs.append(o); return o
        def plain(k, par): o = k.obj(id, par); s.objs.append(o); return o
        # base: a painted disc with a little ground on it
        R = .34 * max(1, w * .82); b = Kit(); b.lathe(0, 0, 0, [(R * 1.04, 0), (R * 1.05, .012), (R, .05), (R * .97, .06), (0, .062)], m, n=40)
        part(b, s.root, lambda p: np.where((np.hypot(p[:, 0], p[:, 2]) > R * .90)[:, None] | (p[:, 1] < .045)[:, None], base, lin('#6f5f42') * (1 + fbm(p * 25, 3))[:, None]), v=.011, sm=1)
        # legs with boots
        s.legs = []
        for q in (-1, 1):
            j = empty((q * .11 * w, .172, .0), s.stand); b = Kit(); b.ball(0, -.03, 0, .085, .11, .085, m); b.ball(0, -.12, .035, .085, .055, .125, m); part(b, j, lambda p: np.where((p[:, 1] < -.065)[:, None], DARK * 1.3 if not cat else lin('#e9e2d2'), lin('#33323f') if not cat else col)); s.legs.append(j)
        # body: a knitted jumper with painted stripes that are not quite straight
        b = Kit(); y0 = .12; b.ball(0, y0 + bh * .5, 0, .262 * w, bh * .62, bd, m); b.ball(0, y0 + bh * .30, .01, .272 * w, bh * .42, bd * 1.03, m)
        if not cat: b.ring(0, y0 + bh * .02, 0, .19 * w, .035, m, (P2, 0, 0), sy=bd / .27 / w); b.ring(0, y0 + bh * .98, 0, .13, .04, m, (P2, 0, 0))
        def stripe(p): return np.sin((p[:, 1] + .010 * fbm(p * 9, 2) + .02 * p[:, 0] - y0 - bh * .02) / (bh * .245) * math.tau - 1.9)
        def jumper(p):
            if cat:
                x = p[:, 0] + .008 * fbm(p * 12, 2); c = np.tile(col, (len(p), 1)); f = p[:, 2] > 0; c[f & (np.abs(x) < .012)] = col * .25; sh = f & (np.abs(x) < (p[:, 1] - y0 - bh * .55) * .55); c[sh] = LITE; c[f & (np.abs(x) < .028) & (p[:, 1] > y0 + bh * .55)] = lin('#8e1f24'); c[(p[:, 1] > y0 + bh * .20) & (p[:, 1] < y0 + bh * .28)] = lin('#2a1a12'); return c
            return np.where((stripe(p) > .18)[:, None], DARK * 1.25, col)
        part(b, s.body, jumper, lambda p: wob(p, .008) + (0 if cat else .010 * np.clip(stripe(p) * 3, 0, 1) + .0035 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 60)), v=vox * .9)
        if cat:
            b = Kit(); br = M.brass('#d9a030', .22)
            for i in range(4): u = i * .115; b.ball(.055, y0 + bh * .34 + u, bd * (1.05 - .5 * u * u - .06 * i) , .021, .021, .014, br)
            b.box(0, y0 + bh * .24, bd * 1.05, .085, .07, .02, br); b.ball(-.17, y0 + bh * .66, bd * .80, .035, .035, .012, br, n=2)
            for q in (-1, 1): b.box(q * .23, y0 + bh * .95, 0, .11, .02, .10, br, (0, 0, -q * .45))
            plain(b, s.body)
        # head: fur in tufts that run away from the nose
        b = Kit(); b.ball(0, hy, 0, .325, .262, .262, m)
        for q in (-1, 1):
            b.ball(q * .255, hy - .075, .05, .13, .115, .12, m)
            if cat: b.lathe(q * .235, hy + .13, .02, [(.12, 0), (.075, .11), (.008, .22)], m, (0, 0, -q * .28), 16, sz=.55)
            else: b.ball(q * .225, hy + .215, -.01, .11, .118, .058, m, (0, 0, -q * .3))
        b.ball(0, hy - .09, .225, .118, .082, .115, m); b.ball(0, hy - .15, .20, .07, .04, .07, m)
        nose = A((0, hy - .06, .30))
        def fur(p):
            q = p - nose; r = np.linalg.norm(q, axis=1); a = np.arctan2(q[:, 1], q[:, 0]); g = np.stack([np.cos(a) * 9, np.sin(a) * 9, r * 7 + q[:, 2] * 2], 1); return .017 * np.clip((r - .13) * 6, 0, 1) * (fbm(g, 4, True) - .45) * 1.6
        def face(p):
            x, y, z = p[:, 0], p[:, 1] - hy, p[:, 2]; ax = np.abs(x); n = .022 * fbm(p * 14, 3); front = z > .02
            fc = lin('#e08a1c') if cat else FUR; c = np.tile(fc, (len(p), 1)) * (1 + .5 * fbm(p * 10, 3))[:, None]
            if cat:
                t = np.sin(np.arctan2(y + .05, ax) * 11 + 6 * n * 10) > .35; c[t & (ax > .15) | (np.sin(x * 60) > .2) & (y > .12)] = lin('#9c420f'); c[(ax < .17 + n) & (y < -.03) & front & (z > .16)] = LITE; ear = (y > .17) & (z > .045) & (ax > .13); c[ear] = lin('#d98f7c')
            else:
                ear = y > .155 + n; c[ear & (ax > .1)] = DARK; c[(y > .17) & (((ax - .225) / .066) ** 2 + ((y - .205) / .078) ** 2 < 1) & (z > .02)] = LITE
                mask = ((ax - .155) * .92 + (y - .015) * .38) ** 2 / .172 ** 2 + ((y - .015) * .92 - (ax - .155) * .38) ** 2 / .122 ** 2 < 1 + n * 12; brow = front & (y > .105 + n - .10 * (ax - .12)) & (y < .165 + n) & (ax > .05) & (ax < .25); c[brow] = LITE; c[mask & front] = DARK * 1.1
                c[(ax > .205) & (y < -.045 + n * 2 + (ax - .2) * .4) & front] = LITE; c[(ax < .125 + n) & (y < -.028 + n) & (z > .15)] = LITE; c[(ax < .03 + n * .6) & (y > -.03) & front] = DARK * 1.6
            c[(ax < .006) & (y < -.095) & (y > -.135) & (z > .2)] = DARK; mo = np.abs(y + .137 - .55 * ax * ax * 6) < .007; c[mo & (ax < .062) & (z > .2)] = DARK; return c
        part(b, s.headj, face, fur, v=vox * .72, sm=3)
        b = Kit(); b.ball(0, hy - .052, .338, .046, .034, .03, m); part(b, s.headj, lin('#c4525c') if cat else lin('#101014'), v=.008, sm=1).data.materials[0] = M.eye()
        if cat:
            b = Kit(); wh = M.paint('#e9e2d2', .5, 0, 0)
            for q in (-1, 1):
                for i in (-1, 0, 1): b.tube([(q * .11, hy - .09 + i * .018, .29), (q * .26, hy - .085 + i * .04, .30), (q * .40, hy - .10 + i * .06, .27)], [.006, .005, .002], wh, 5, 4)
            plain(b, s.headj)
        # eyes: glossy, the pupils painted by a tired hand
        rs = np.random.RandomState(sum(map(ord, id)) + 5); s.eyes = []
        for q in (-1, 1):
            b = Kit(); b.lathe(0, 0, 0, [(1e-5, -1)] + [(math.sin(t), -math.cos(t)) for t in np.linspace(.06, 3.08, 46)] + [(1e-5, 1)], M.eye(), (P2, 0, 0), 48); j = empty((q * .124, hy + .035, .212), s.headj); o = b.obj(id, j); r = .101 if q > 0 else .092; o.scale = (r, r * 1.05, r * .78); s.objs.append(o); s.eyes.append(j)
            v = A([tuple(p.co) for p in o.data.vertices]); px, py = -q * .20 + rs.uniform(-.13, .13), rs.uniform(-.13, .13); f = v[:, 2] > 0; c = np.ones((len(v), 4)); c[:, :3] = lin('#f4efe2'); dd = np.hypot(v[:, 0] - px, (v[:, 1] - py) * (.72 if cat else 1)); c[f & (dd < .60), :3] = lin('#c9a227') if cat else lin('#5a3a1c'); c[f & (dd < (.36 if cat else .47)), :3] = (.004, .004, .006); c[f & (np.hypot(v[:, 0] - px + .17, v[:, 1] - py - .2) < .13), :3] = (1, 1, 1); o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
        s.lids = []
        for q in (-1, 1):   # lids in the colour of the mask; they close by turning
            j = empty((q * .124, hy + .035, .210), s.headj); b = Kit(); n = 24; b.raw([(.108 * math.cos(a) * math.sin(t), .110 * math.cos(t), .088 * math.sin(a) * math.sin(t)) for t in np.linspace(.02, 1.5, 9) for a in np.linspace(0, math.pi, n)], [(i * n + k, i * n + k + 1, (i + 1) * n + k + 1, (i + 1) * n + k) for i in range(8) for k in range(n - 1)], m); o = b.obj(id, j); c = np.ones((len(o.data.vertices), 4)); c[:, :3] = lin('#c96a1c') if cat else DARK * 1.4; o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel()); s.objs.append(o); s.lids.append(j)
        # arms: sleeve, elbow, paw with fingers
        s.arms = []
        for q in (-1, 1):
            j = empty((q * (.215 * w + .02), neck - .20, .02), s.body); b = Kit(); b.ball(0, -.06, 0, .07, .105, .07, m); part(b, j, col); e = empty((0, -.135, 0), j); b = Kit(); b.ball(0, -.04, 0, .06, .085, .06, m); part(b, e, lambda p: np.where((p[:, 1] < -.075)[:, None], DARK if not cat else col * .5, col)); h = empty((0, -.135, 0), e)
            b = Kit(); b.ball(0, 0, 0, .062, .058, .055, m)
            for k in (-1, 0, 1): b.ball(k * .034, -.05, .012, .023, .036, .024, m)
            b.ball(-q * .055, -.012, .03, .021, .03, .021, m); part(b, h, LITE if cat else DARK * 1.2, v=.009, sm=2); s.arms.append((j, e, h))
        # tail, beside the body so that everybody sees the rings
        s.tail = empty((.10, .10, -.17), s.body); b = Kit()
        if cat: P = [(.0, 0, 0), (.30 * w, .0, 0), (.36 * w, .34, .0), (.30 * w, .70, 0), (.40 * w, .98, 0)]; b.tube(P, [.065, .07, .065, .06, .05], m, 14); part(b, s.tail, lambda p: np.where((p[:, 1] > .88)[:, None], LITE, np.where((np.sin(p[:, 1] * 38 + p[:, 0] * 9 + 2 * fbm(p * 8, 2)) > .45)[:, None], lin('#9c420f'), lin('#e08a1c'))), lambda p: .012 * (fbm(p * (14, 5, 14), 4, True) - .45))
        else:
            ex = .16 * (w - 1); C = [(ex * u + .40 * math.sin(u * 1.75), -.02 + .56 * u * u + .1 * u, .03 * u) for u in np.linspace(0, 1, 9)]
            for i, c in enumerate(C): r = .085 + .04 * math.sin(.4 + i / 8 * 2.4); b.ball(*c, r, r, r * .95, m)
            CC = A(C)
            def rings(p): u = np.argmin(((p[:, None] - CC[None]) ** 2).sum(2) + .004 * noise(p * 14)[:, None], 1); return np.where((u % 2 == 1)[:, None], DARK * 1.1, lin('#a9abb2'))
            part(b, s.tail, rings, lambda p: .026 * (fbm(p * (13, 6, 13), 4, True) - .45))
        # things for the paws
        s.props = {}; b = Kit()
        for sx in (-1, 0, 1):
            for sy in (-1, 0, 1): b.ball(sx * .13, sy * .17, 0, .13 - .035 * abs(sx * sy), .13 - .035 * abs(sx * sy), .11 - .03 * (abs(sx) + abs(sy)), m)
        for sx in (-1, 1):
            for sy in (-1, 1): b.ball(sx * .22, sy * .27, 0, .035, .035, .03, m)
        o = part(b, s.arms[1][2], lambda p: np.where((np.abs(np.sin(p[:, 0] * 26 + .3 * noise(p * 9))) > .93)[:, None], lin('#5f86b8'), lin('#efe9da')), lambda p: .02 * fbm(p * (5, 5, 5), 3), v=.014); o.location = (0, -.30, .03); s.props['pillow'] = o
        s.props['bag'] = j = empty((0, -.05, .05), s.arms[0][2]); bag(j, .9)
        # stars of tin on thin wire
        s.stars = empty((0, hy + (.58 if id == 'hattie' else .47), 0), s.headj); b = Kit(); br = M.paint('#ffca2e', .3, 0, 0, .3)
        for i in range(5):
            a = i * math.tau / 5; c = A((math.cos(a) * .33, .05 * (i % 2), math.sin(a) * .33)); v = []
            for z in (-.014, .014): v += [(math.sin(k * math.pi / 5) * (.055 if k % 2 else .135), math.cos(k * math.pi / 5) * (.055 if k % 2 else .135), z) for k in range(10)]
            b.raw(v, [tuple(range(10))[::-1], tuple(range(10, 20))] + [(k, (k + 1) % 10, 10 + (k + 1) % 10, 10 + k) for k in range(10)], br, K.mat4(tuple(c), (0, P2 - a, .2 * i)), False); b.tube([(0, -.2, -.02), tuple(c * (.5, 0, .5) + (0, -.09, 0)), tuple(c - (0, .06, 0))], .005, M.iron('#8d8a82', .1), 5, 5)
        plain(b, s.stars)
        getattr(s, '_' + id)(part, plain, hy, m, col)
    def top(s, hy): s.hat = empty((0, hy + .215, -.01), s.headj); return s.hat
    def _hattie(s, part, plain, hy, m, col):
        b = Kit(); b.lathe(0, 0, 0, [(.33, .0), (.345, .012), (.34, .03), (.20, .035), (.19, .06), (.185, .12), (.215, .28), (.225, .30), (.215, .31), (0, .305)], m, n=36); part(b, s.top(hy), lambda p: np.where(((p[:, 1] > .045 + .008 * noise(p * 9)) & (p[:, 1] < .125 + .01 * noise(p * 9)))[:, None], DARK, col), lambda p: .012 * fbm(p * 5, 3)); s.hat.rotation_euler = (-.05, 0, -.10)
    def _dumpling(s, part, plain, hy, m, col):
        b = Kit(); b.lathe(0, 0, 0, [(.225, -.03), (.235, .0), (.235, .12), (.2, .14)], m, n=30)
        for i in range(6): a = i * 1.047; b.ball(math.cos(a) * .15, .19 + .02 * (i % 2), math.sin(a) * .13, .125, .10, .12, m)
        b.ball(.01, .24, 0, .16, .10, .15, m); s_hat = .86; part(b, s.top(hy), lin('#efe9dc'), lambda p: .010 * fbm(p * 9, 3) + .008 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 16) * (p[:, 1] < .12))
        b = Kit(); b.ball(0, .24, .06, .27, .22, .23, m); part(b, s.body, lambda p: np.where((np.abs(p[:, 0]) < .012)[:, None], lin('#d9d2c2'), lin('#efe9dc')), lambda p: -.006 + .01 * fbm(p * 7, 3))
    def _sackville(s, part, plain, hy, m, col):
        b = Kit(); b.ball(0, .01, 0, .29, .105, .25, m); b.ball(.05, .05, .02, .25, .08, .22, m); b.ball(0, -.03, .25, .15, .022, .09, m); b.ball(0, .125, 0, .03, .022, .03, m); part(b, s.top(hy), lambda p: col * (1 - .35 * (np.abs(np.sin(p[:, 0] * 18)) > .97) - .35 * (np.abs(np.sin(p[:, 2] * 18)) > .97))[:, None])
        b = Kit(); b.ball(0, 0, 0, .37, .39, .27, m); b.ball(.03, -.14, .0, .39, .27, .28, m); b.lathe(.07, .33, .01, [(.12, 0), (.06, .08), (.10, .16), (.13, .20)], m, n=20); j = s.own = empty((-.33 * s.flip, .42, -.22), s.body); s.tail.scale.x = s.flip; 
        def sack(p): c = np.tile(lin('#a9804c'), (len(p), 1)); r = (np.abs(p[:, 0] + .10) < .10) & (np.abs(p[:, 1] - .02) < .09) & (p[:, 2] > .1); c[r] = lin('#c9a56a'); e = r & ((np.abs(p[:, 0] + .10) > .088) | (np.abs(p[:, 1] - .02) > .078)) & (np.sin(p[:, 0] * 190) * np.sin(p[:, 1] * 190) > -.2); c[e] = lin('#4a2d18'); c[(p[:, 1] > .385) & (p[:, 1] < .425)] = lin('#5e3a1c'); return c
        part(b, j, sack, lambda p: .03 * fbm(p * (4, 3, 4), 4) + .003 * np.sin(p[:, 0] * 150) * np.sin(p[:, 1] * 150), v=.015)
    def _toots(s, part, plain, hy, m, col):
        b = Kit(); b.ball(0, .01, 0, .265, .10, .235, m); b.ring(0, -.035, 0, .235, .035, m, (P2, 0, 0), sy=.9); b.ball(0, .115, 0, .05, .045, .05, m); part(b, s.top(hy), lambda p: np.where((p[:, 1] < -.01)[:, None], DARK * 1.4, col), lambda p: .007 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 34))
        j = s.own = empty((0, hy - .115, .32), s.headj); b = Kit(); br = M.brass('#dba035', .16); b.can(0, 0, .02, .03, .018, .04, br, (P2, 0, 0), 14); b.tube([(0, 0, .03), (0, .01, .2), (0, .02, .42)], .020, br, 10)
        b.tube([(0, .0, .12), (.0, -.10, .12), (0, -.13, .2), (0, -.10, .30), (0, .01, .31)], .017, br, 9); b.lathe(0, .02, .40, [(.02, 0), (.028, .06), (.05, .13), (.10, .19), (.185, .235), (.19, .24), (.18, .238), (.09, .19), (.035, .11), (0, .09)], br, (P2, 0, 0), 36)
        for k in range(3): b.can(0, .055, .16 + k * .045, .012, .012, .07, br, n=10); b.can(0, .095, .16 + k * .045, .016, .016, .01, M.paint('#efe6cf', .2, 0, 0), n=10)
        o = plain(b, j); j.scale = (1.15,) * 3
    def _lank(s, part, plain, hy, m, col):
        b = Kit(); b.ball(0, .0, -.01, .25, .095, .225, m); b.ring(0, -.035, 0, .225, .03, m, (P2, 0, 0), sy=.92); part(b, s.top(hy), DARK * 1.5, lambda p: .006 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 34))
        n = s.neck - .10; b = Kit(); b.ring(0, n - .02, 0, .155, .07, m, (P2, .05, 0)); b.ring(0, n + .05, .01, .15, .055, m, (P2, -.06, 0)); sc = lambda p: np.where((np.sin(np.arctan2(p[:, 0], p[:, 2]) * 5) > 0)[:, None], LITE, col); part(b, s.body, sc, lambda p: .006 * np.sin(p[:, 1] * 130))
        j = s.own = empty((-.12, n, -.10), s.body); v = Kit()
        for i in range(9): v.box(-.05 - i * .075, .03 * math.sin(i * .9) - .012 * i, .02 * math.sin(i * 1.3), .10, .16, .045, m, (0, 0, .25 * math.cos(i * .9)))
        part(v, j, lambda p: np.where((np.sin(p[:, 0] * 42) > 0)[:, None], LITE, col), lambda p: .006 * np.sin(p[:, 1] * 130))
    def _pip(s, part, plain, hy, m, col):
        b = Kit(); b.lathe(0, 0, 0, [(.18, -.005), (.50, .03), (.54, .055), (.53, .07), (.20, .03), (.195, .13), (.15, .21), (.06, .235), (0, .22)], m, n=40); st = lin('#c98a3c')
        part(b, s.top(hy), lambda p: np.where(((np.hypot(p[:, 0], p[:, 2]) < .22) & (p[:, 1] < .10) & (p[:, 1] > .03))[:, None], lin('#b5341f'), st * (1 + .35 * np.sin(np.hypot(p[:, 0], p[:, 2]) * 130))[:, None]), lambda p: .008 * fbm(p * 6, 3) + .004 * np.sin(np.hypot(p[:, 0], p[:, 2]) * 130)); s.hat.rotation_euler = (-.10, 0, .10)
    def _cat(s, part, plain, hy, m, col):
        b = Kit(); b.lathe(0, 0, 0, [(.225, -.04), (.235, .06), (.30, .13), (.305, .15), (.27, .175), (0, .19)], m, n=36); b.ball(0, -.03, .23, .17, .018, .10, m, (.25, 0, 0)); part(b, s.top(hy), lambda p: np.where(((p[:, 1] < .045) & (p[:, 1] > -.025) | (p[:, 2] > .215) & (p[:, 1] < .04))[:, None], DARK, col), lambda p: .006 * fbm(p * 7, 3)); b = Kit(); br = M.brass('#d9a030', .2); b.ball(0, .075, .275, .045, .045, .015, br); b.tube([(-.2, -.005, .14), (0, -.02, .255), (.2, -.005, .14)], .009, br, 6); plain(b, s.hat); s.hat.scale = (1.05,) * 3
    def wear(s, q):
        q = {**POSE, **q}; s.q = q; s.root.location = (q['x'], q['y'], q['z']); s.root.scale = (s.big,) * 3; E = lambda o, x=0, y=0, z=0: setattr(o, 'rotation_euler', K.rot(x, y, z).to_euler())
        o = s.root; o.rotation_euler = (K.rot(0, q['face'], 0) @ K.rot(q['rx'], 0, q['rz'])).to_euler(); sy = q['sy']; wd = sy ** -.45; sit = q['sit']
        s.stand.location = (0, .06, 0); s.body.location = (0, .04 - sit * .17, -.03 * sit); s.body.scale = (wd, sy, wd); s.headj.scale = (1 / wd, 1 / sy, 1 / wd); E(s.body, -.18 * sit + .10 * max(0, q['ll'] - q['lr'] if q['ll'] * q['lr'] < 0 else 0)); E(s.headj, q['nod'] + .1 * sit, q['head'], q['tilt'])
        for j, a in zip(s.legs, (q['ll'], q['lr'])): E(j, -a * (1 - sit) - 1.42 * sit, 0, 0); j.location.y = .172 - .05 * sit
        s.legs[0].rotation_euler.y = -.28 * sit; s.legs[1].rotation_euler.y = .28 * sit
        for (j, e, h), sd, up, fw, el in zip(s.arms, (-1, 1), (q['al'], q['ar']), (q['fl'], q['fr']), (q['el'], q['er'])): E(j, -fw, 0, sd * up); E(e, -el, 0, 0)
        E(s.tail, 0, 0, q['tail']); z = lambda o, k: setattr(o, 'scale', (max(k, 1e-4),) * 3)
        z(s.props['pillow'], q['pillow']); z(s.props['bag'], q['bag']); z(s.stars, q['stars']); s.stars.rotation_euler = (.08, q['tail'] * 2, .06); s.hat.location.y = .415 + q['hat']; 
        if hasattr(s, 'own') and s.id == 'toots': z(s.own, 1.15 * q['own'])
        op = q['wide']; 
        for j in s.eyes: z(j, min(1.3, .55 + .5 * min(op, 1) + .45 * max(0, op - 1)))
        for j in s.lids: j.rotation_euler = (-1.1 + 1.55 * (1 - min(op, 1)) + .30 * (op <= 1) - .15, 0, 0); z(j, 1 if op < .97 else 1e-4)
        for o, k in ((s.props['pillow'], q['pillow']), (s.stars, q['stars'])): 
            for c in [o, *o.children]: c.hide_render = k < .01
        for c in s.props['bag'].children: c.hide_render = q['bag'] < .01
    def every(s): return [o for o in s.root.children_recursive if o.type == 'MESH']
def bag(par, k):   # a paper bag of cookies
    b = Kit(); p = M.paper('#c99a60'); v = []; n = 28
    for i, (y, w) in enumerate(((0, .92), (.02, 1), (.2, 1.02), (.38, 1.04), (.44, 1.08))):
        for a in range(n):
            t = a * math.tau / n; c, q = math.cos(t), math.sin(t); e = (abs(c) ** 6 + abs(q) ** 6) ** (-1 / 6); v.append((c * e * .19 * w * k, (y - .2) * k + (.016 * math.sin(a * 3.7) if i > 3 else 0), q * e * .125 * w * k * (1 + .06 * math.sin(a * 5 + i))))
    b.raw(v, [(i * n + a, (i + 1) * n + a, (i + 1) * n + (a + 1) % n, i * n + (a + 1) % n) for i in range(4) for a in range(n)] + [tuple(range(n))], p); b.box(0, -.02 * k, .127 * k, .25 * k, .16 * k, .006, M.paint('#b8322a', .7, .3, 0), b=0)
    for x, y, z, r in ((-.09, .22, .02, .35), (.08, .24, -.01, -.3), (0, .30, .03, .1), (.0, .2, .06, 0)): b.can(x * k, y * k, z * k, .105 * k, .105 * k, .035 * k, M.cookie(), (1.35, 0, r), 22)
    return b.obj('bag', par)
