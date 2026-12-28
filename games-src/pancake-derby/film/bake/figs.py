"""The racers: five pancakes and two waffles. Upright (coin on two legs, face to the lens) or flat (in a stack, eyes squeezed out at the front rim).
make(who, pose) -> root (an empty on the ground). Poses: stand, run1, run2, up (arms high), load (under somebody), car1, car2 (runs with riders), ride (on top), whee (on top, arms high)."""
import food as F, bpy, math, numpy as np, kit, mats as M
from food import TAU, sm
from kit import Kit, noise, fbm, lin
R, H, LEG = .665, .47, .30   # radius, thickness, legs
WHO = ['blueberry', 'matcha', 'strawberry', 'honey', 'plum', 'cocoa', 'cream']
C = dict(blueberry=('#a9bcf0', '#8b8cc4', '#5c4668', '#1b2a86', '#27408f', '#ffcf3a'), matcha=('#c6d97c', '#a3b348', '#6f6a22', '#f7efe0', '#4f7a24', '#e2572f'), strawberry=('#ffb3b2', '#f08f78', '#b4583a', '#c00f22', '#b3203c', '#fff3e6'),
         honey=('#ffe89a', '#f0b545', '#b0641a', '#f5a800', '#b06a00', '#2b8f88'), plum=('#cba6ea', '#a678b4', '#643450', '#54146c', '#5d2585', '#f0a83a'), cocoa=('#7a4a2c', '#5a3018', '#381a0c', '#2a1006', '#3f1f10', '#e8a0b8'), cream=('#f7dfa6', '#e8b65c', '#c07e28', '#b8590c', '#a06a26', '#4c74c8'))
PR = np.array([(0, .5), (.45, .5), (.70, .49), (.88, .45), (.965, .33), (1, .12), (1, -.12), (.965, -.33), (.88, -.45), (.70, -.49), (.45, -.5), (0, -.5)])
_t = np.r_[0, np.cumsum(np.hypot(*np.diff(PR, axis=0).T))]; _t /= _t[-1]
def prof(s): s = np.asarray(s, float); a = np.stack([sum(np.interp(np.clip(s + d, 0, 1), _t, PR[:, i]) for d in (-.03, -.015, 0, .015, .03)) / 5 for i in (0, 1)], -1); a[..., 0] = np.where(s <= 0, 0, np.where(s >= 1, 0, a[..., 0])); return a
def body(who, par, load, seed):
    c = C[who]; wa = who in ('cocoa', 'cream')
    if wa:
        n = 150; u = np.linspace(-1, 1, n); A, B = np.meshgrid(u, u); e = np.maximum(1e-6, (np.abs(A) ** 6 + np.abs(B) ** 6) ** (1 / 6)); m = np.maximum(np.abs(A), np.abs(B)); X, Z = A * m / e, B * m / e; w = R * .97; pit = lambda q: sm(.40 - np.abs(((q * .5 + .5) * 5 * .94 + .03 + .5 - .5) % 1 - .5), -.02, .12); d = pit(X) * pit(Z) * (m < .93); th = H * .46 * (1 - .28 * sm(m, .86, 1.0) ** 2)
        v = []; f = []
        for sg in (1, -1): v.append(np.c_[(X * w).ravel(), (sg * (th - .115 * d + .010 * noise(np.c_[X.ravel() * 5, Z.ravel() * 5, 0 * X.ravel() + seed]).reshape(n, n))).ravel(), (Z * w).ravel()])
        for sg in (0, 1): f += [((j * n + i), ((j + 1) * n + i), ((j + 1) * n + i + 1), (j * n + i + 1)) if sg == 0 else tuple(n * n + q for q in ((j * n + i), (j * n + i + 1), ((j + 1) * n + i + 1), ((j + 1) * n + i))) for j in range(n - 1) for i in range(n - 1)]
        E = [i for i in range(n)] + [j * n + n - 1 for j in range(1, n)] + [(n - 1) * n + i for i in range(n - 2, -1, -1)] + [j * n for j in range(n - 2, 0, -1)]; V = np.concatenate(v); q = V[E]; rows = [E]; base = len(V); add = []
        for t in np.linspace(0, 1, 9)[1:-1]: a = (t - .5) * math.pi; rows.append([base + len(add) + i for i in range(len(E))]); add += [(x * (1 + .055 * math.cos(a)), -y * math.sin(a) * 1.0, z * (1 + .055 * math.cos(a))) for x, y, z in q]
        rows.append([n * n + i for i in E]); L = len(E); f += [(rows[r][i], rows[r + 1][i], rows[r + 1][(i + 1) % L], rows[r][(i + 1) % L]) for r in range(len(rows) - 1) for i in range(L)]
        o = F.skin('waffle', np.r_[V, np.array(add)], [q[::-1] for q in f], F.cake(c[0], c[1], c[2], R, H, True), None, par)
    else:
        n, m = 150, 84; s = np.linspace(0, 1, m); p = prof(s); a = np.arange(n) / n * TAU; r = 1 + .020 * np.sin(a * 3 + seed) + .014 * np.sin(a * 7 + seed * 2.3); X = (p[:, 0, None] * R * r * np.cos(a)).ravel(); Z = (p[:, 0, None] * R * r * np.sin(a)).ravel(); Y = np.repeat(p[:, 1] * H, n)
        q = np.c_[X * 3 + seed, Y * 5, Z * 3]; k = .016 * fbm(q, 4); X, Z = X * (1 + k), Z * (1 + k); Y = Y * (1 + .05 * np.sin(np.tile(a, m) * 2 + seed)) + .010 * noise(q * 1.7) * (np.abs(Y) > H * .4); o = F.skin('cake', np.c_[X, Y, Z], [t[::-1] for t in polar_(n, m)], F.cake(c[0], c[1], c[2], R, H), None, par)
    return o
def polar_(n, m): return [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)][::1]
def cover(k, who, seed, head):   # sauce on top, running down the rim in drops; upright only as hair over the forehead
    n, m = 170, 20; a = np.arange(n) / n * TAU; wav = .5 + .5 * np.sin(a * 8 + seed * 3) * np.cos(a * 3 + seed); front = sm(np.sin(a), .55, .92); back = sm(-np.sin(a), .0, .5)
    s1 = .245 + .20 * wav ** 1.9 - .03 * front; s0 = (.27 - (.10 + .035 * np.sin(a * 7 + seed)) * back) if head else 0 * a; s1 = np.where(back > .02, s1, s0 + .02) if head else s1; v = []
    for i in range(m):
        t = i / (m - 1); p = prof(s0 + (s1 - s0) * t); d = .040 * np.sin(np.pi * np.clip(t * (1 if head else .5) + (0 if head else .5), 0, 1)) ** .45 * (1 + 1.1 * t ** 3 * wav) - .008; nx = sm(p[:, 0], .62, 1.); ny = np.where(p[:, 1] > 0, 1 - nx * .6, 0); q = p[:, 0] * R * 1.012 + nx * d; v += list(np.c_[q * np.cos(a), p[:, 1] * H + ny * d, q * np.sin(a)])
    k.raw(v, [t for t in F.polar(n, m, False) if not head or back[t[0] % n] > .02 and back[t[1] % n] > .02], F.sauce(C[who][3], .15 if who != 'honey' else .4) if who != 'matcha' else F.soft('#fbf3e4', .4, .4, .2))
def fruit(k, who, up, flat):   # up: matrix that carries "standing on the ground" into place, all in one spot of about .3
    kk = Kit(); 
    if who == 'blueberry':
        for x, y, z, r, i in ((-.24, .11, .05, .145, 0), (.03, .13, -.06, .165, 1), (.28, .10, .06, .135, 2), (.10, .33, .04, .125, 3), (-.14, .31, .0, .115, 4)): F.blueberry(kk, x, y, z, r, (.75 - .3 * i % 1, i * 1.3, .35 * (1 if x < 0 else -1)))
        lf(kk, .36, .10, -.04, .9)
    if who == 'strawberry': F.strawberry(kk, -.10, .20, 0, .22, (.35, 0, .45)); F.strawberry(kk, .22, .15, .06, .165, (.2, 1, -.6))
    if who == 'matcha':
        F.swirl(kk, 0, .05, 0, .33, .46, F.soft('#fbf5e8', .45, .42, .1, .04)); lf(kk, .27, .12, .10, .5); lf(kk, .22, .16, .0, 1.3)
        R_ = np.random.RandomState(3); [kk.ball(math.cos(a) * r * .9, .16 + .34 * (1 - r / .3) + .02, math.sin(a) * r * .9 + .02, .011, .011, .011, F.soft('#6f9a1e', 0, .9), n=1) for a, r in zip(R_.rand(46) * 6.28, .06 + R_.rand(46) * .24)]
    if who == 'honey':
        A = kit.mat4((0, .30, 0), (1.25, 0, .15)); ri, fl, wh = F.soft('#f2c312', .3, .35, .3, .5, 40), F.sauce('#ffe04a', .35), F.soft('#fff6d6', .4, .5)
        for q, r, h, mm in ((0, .315, .085, ri), (0, .288, .092, wh)): kk.can(0, .30, 0, r, r, h, mm, (1.25, 0, .15), 56)
        for i in range(9):
            a0 = i / 9 * TAU; pts = [(.035, 0), (.225, -.27), (.262, -.16), (.270, 0), (.262, .16), (.225, .27)]; v = [(r * math.cos(a0 + d), y, r * math.sin(a0 + d)) for y in (-.054, .054) for r, d in pts]; kk.raw(v, [tuple(range(6)), tuple(range(6, 12))[::-1]] + [(j, j + 6, (j + 1) % 6 + 6, (j + 1) % 6) for j in range(6)], fl, A, False)
        lf(kk, -.30, .09, .05, 2.4)
    if who == 'plum':
        pm = F.berry('#4a1244', '#a77fb0'); kk.ball(-.13, .17, 0, .20, .19, .19, pm, n=4); v, f = kit._ico(4); q = v * (.19, .19, .17); A = kit.mat4((.21, .16, .05), (.35, -.5, -.2)); q[:, 2] = np.minimum(q[:, 2], .035); kk.raw(q, f, pm, A); kk.lathe(.21, .16, .05, [(0, -.004), (.172, -.004), (.172, .006), (0, .008)], F.soft('#f0a43a', .5, .3, .3), (1.57 + .35, 0, -.45)); kk.ball(.235, .155, .10, .055, .075, .03, F.soft('#7a3a16', .1), (.35, -.5, -.2)); lf(kk, -.05, .34, 0, .6)
    if who == 'cocoa': F.swirl(kk, 0, .05, 0, .29, .34, F.soft('#fbf3e6', .45, .42, .1, .04)); kk.ball(.02, .42, .03, .115, .11, .115, F.sauce('#b80d1c', .1), n=4); kk.tube([(.02, .51, .03), (.05, .64, 0), (.15, .74, -.03)], .013, F.soft('#5c7a26', .1), 8, 6)
    if who == 'cream':
        v, f = kit._ico(5); q = np.sign(v) * np.abs(v) ** .40; q *= (1 + .10 * sm(-v[:, 1], 0, .9))[:, None]; kk.raw(q * (.20, .105, .17), f, F.soft('#f9dc7c', .55, .30, .3, .06, 4), kit.mat4((.02, .15, 0), (0, .5, .07))); F.puddle(kk, 0, .02, 0, .36, .06, F.sauce('#b8590c', .4), 4, 1.15, .22)
    for v, f0 in [(np.concatenate(kk.v), kk.f)]:
        v = v @ np.array(up)[:3, :3].T + np.array(up)[:3, 3]
        for mi, mm in enumerate(kk.mats): fs = [t for t, m_ in zip(f0, kk.m) if m_ == mi]; k.raw(v, fs, mm)
def lf(k, x, y, z, a, s=.26):   # one mint leaf
    L = []
    for t in np.linspace(0, 1, 9): w = .36 * s * math.sin(math.pi * min(1, .06 + t * .94)) ** .8; q = s * t * 1.25; h = y + .16 * s * math.sin(t * 2.6); c, d = math.cos(a), math.sin(a); L += [(x + q * c - w * d, h + .05 * s, z + q * d + w * c), (x + q * c, h, z + q * d), (x + q * c + w * d, h + .05 * s, z + q * d - w * c)]
    k.raw(L, [(3 * j + e, 3 * j + e + 1, 3 * j + e + 4, 3 * j + e + 3) for j in range(8) for e in (0, 1)], F.soft('#4f9a34', .35, .45, .1))
def eyes(k, who, at, r, look, lid, wide=1., A=None, out=(0, 0, 1)):   # at: the two middles; look: x y; lid 0 open .. 1 shut
    w = F.soft('#fdfaf2', .25, .18, .8, 0); p = F.soft('#1c100a', 0, .12, 1., 0); lidm = F.soft(C[who][1], .3, .5); o = np.array(out, float); o /= np.linalg.norm(o); side = np.cross((0, 1, 0), o); up = np.cross(o, side)
    for i, q in enumerate(at):
        q = np.array(q); k.ball(*q, r, r * (1 if wide <= 1 else 1.12), r, w, n=4); d = o + side * look[0] + up * look[1]; d /= np.linalg.norm(d); z = Vector_(d); B = z.to_track_quat('Z', 'Y').to_matrix().to_4x4(); v, f = kit._ico(3); T = kit.mat4(q); k.raw(v * (r * .50, r * .50, r * .16) + (0, 0, r * .90), f, p, T @ B); k.raw(v * (r * .13, r * .15, r * .05) + (r * -.17, r * .13, r * 1.03), f, kit_glow(), T @ B) if lid < .5 else None
        if lid > 0:   # the upper lid: a cap that tips forward
            v, f = kit._ico(4); a = 1.25 - 1.55 * lid; e = Vector_(up * math.cos(a) * 1 + o * math.sin(a) * -1); keep = v @ np.array(e) > .02; g = [t for t in f if keep[list(t)].all()]; k.raw(v * r * 1.10, g, lidm, T)
from mathutils import Vector as Vector_
def kit_glow(): return M.glow('#ffffff', 1.1)
def mouth(k, who, P, w, kind):   # P(u, v) -> point on the skin, u right, v up, both about -1..1 times w
    dark, ton = F.soft('#3a0a0c', .05, .4), F.soft('#e0606a', .3, .35)
    if kind == 'groan': k.tube([P(u * w, .035 * math.sin(u * 7.5)) for u in np.linspace(-1, 1, 11)], [.012, .024, .026, .024, .012], F.soft('#2a0c08', 0, .5), 10, 4); return
    n = 40; top, low = (.10, .95) if kind == 'smile' else (.75, .95); ring_ = []
    for i in range(n):
        a = i / n * TAU; u, v = math.cos(a), math.sin(a); v = v * top - (.10 * (1 - u * u) if kind == 'smile' else 0) if v > 0 else v * low * (1 if kind != 'smile' else (1 - .0 * u)); s = 1 if kind == 'smile' else .55; ring_.append((u * w * s, v * w * (.95 if kind == 'smile' else .7)))
    k.raw([P(u * q, v * q, .012 - .0 * q) for q in (0, .5, 1) for u, v in ring_], F.polar(n, 3, False), dark); k.raw([P(u * .62 * q, v * .42 * q - w * (.50 if kind == 'smile' else .3), .022 + .02 * (1 - q)) for q in (0, .5, 1) for u, v in ring_], F.polar(n, 3, False), ton)
    k.tube([P(u, v, .012) for u, v in ring_ + ring_[:1]], .017, F.soft(C[who][2], .2), 8, 2)
def limb(k, who, pts, r=.052, hand=True, thumb=1):
    m = F.soft(C[who][4], .2, .38, .35, .03); k.tube(pts, r, m, 14, 8)
    if hand: x, y, z = pts[-1]; k.ball(x, y, z, .098, .092, .085, F.soft('#fff4e4', .35, .45, .1, .03), n=3); k.ball(x - .06 * thumb, y + .065, z + .03, .040, .055, .038, F.soft('#fff4e4', .35, .45, .1, .03), n=2)
def shoe(k, who, x, y, z, yaw=0, pitch=0):
    A = kit.mat4((x, y, z), (pitch, yaw, 0)); v, f = kit._ico(4); q = v.copy(); q[:, 1] = np.where(q[:, 1] < 0, q[:, 1] * .55, q[:, 1] * (1 - .30 * sm(v[:, 2], 0, 1))); k.raw(q * (.105, .10, .165) + (0, .065, .05), f, F.soft(C[who][5], .15, .30, .5, .02), A); v2 = np.sign(v) * np.abs(v) ** .6; k.raw(v2 * (.100, .022, .150) + (0, .018, .05), f, F.soft('#f7efe0', .1, .5), A)
def make(who, pose):
    i = WHO.index(who); seed = i * 1.7 + .4; wa = i > 4; root = kit.empty(); up = pose in ('stand', 'run1', 'run2', 'up'); k = Kit(); lean = dict(run1=-.10, run2=-.10).get(pose, 0)
    if up:
        cy = LEG + R * .93; T = kit.mat4((0, cy, 0), (math.pi / 2 - .36, 0, 0)) ; T = kit.mat4((0, 0, 0), (0, dict(run1=.42, run2=.42).get(pose, .0), 0)) @ kit.mat4((0, 0, 0), (0, 0, lean)) @ T; J = kit.empty((0, 0, 0), root); J.matrix_local = T; body(who, J, 0, seed); g = Kit(); h = H / 2
        if not wa: cover(g, who, seed, True)
        fruit(g, who, kit.mat4((0, h * .55, -R * .90), (-math.pi / 2 + .62, 0, 0)), False); run = pose[:3] == 'run'; P = lambda u, v, d=0: (u, h + .012 + d - (.05 if wa else 0) * 0, -v + (.22))
        ey = [(-.185, h + .07, -.13), (.185, h + .07, -.13)]; E = Kit(); eyes(E, who, [(x, -z, y) for x, y, z in ey], .175, dict(stand=(0, -.10), up=(0, .18)).get(pose, (.38, -.05)), dict(stand=.22, up=0).get(pose, .0)); V = np.concatenate(E.v)
        for mi, mm in enumerate(E.mats): g.raw(np.c_[V[:, 0], V[:, 2], -V[:, 1]], [t for t, q in zip(E.f, E.m) if q == mi], mm)
        mouth(g, who, P, .21, 'oh' if run else 'smile'); [g.ball(s * .40, h - .005, .10, .085, .02, .06, F.soft('#f4727a', .3, .6), n=2) for s in (-1, 1)]; g.obj('face', J)
        c = np.array(T); at = lambda x, y, z: tuple((c @ (x, y, z, 1))[:3]); L, Q = at(-R * .97, 0, .05), at(R * .97, 0, .05)
        arms = dict(stand=[(-.10, -.18, .12), (-.02, -.36, .26)], up=[(-.24, .16, .06), (-.20, .46, .10)], run1=[(-.20, -.10, .16), (-.12, .12, .34)], run2=[(-.22, -.14, -.10), (-.30, -.30, -.18)])[pose]; arm2 = dict(stand=arms, up=arms, run1=[(-.22, -.14, -.10), (-.30, -.30, -.18)], run2=[(-.20, -.10, .16), (-.12, .12, .34)])[pose]
        limb(k, who, [L] + [tuple(np.add(L, q)) for q in arms], thumb=-1); limb(k, who, [Q] + [tuple(np.add(Q, (-q[0], q[1], q[2]))) for q in arm2])
        lo = lambda s: at(s * .22, 0, R * .92); sy = {'run1': ((-.34, .20, -.30, -.9), (.42, .02, .16, .15)), 'run2': ((.30, .03, .22, .1), (-.18, .24, -.34, -.9))}.get(pose)
        for j, s in enumerate((-1, 1)):
            a = lo(s)
            if sy: x, y, z, pt = sy[j]; e = (x, y + .08, z); kn = ((a[0] + x) / 2 + .10, max(.16, (a[1] + y) / 2 + .03), (a[2] + z) / 2 + .10); limb(k, who, [a, kn, e], .055, False); shoe(k, who, x, y, z, 1.0, -pt)
            else: t = pose == 'up'; x = s * (.25 if not t else .30); limb(k, who, [a, (x + s * .02, .19, .0), (x, .08, .02)], .055, False); shoe(k, who, x, 0, .04, s * .35)
    else:
        car = pose[:3] == 'car'; load = pose in ('load', 'car1', 'car2'); y0 = (LEG if car else 0) + H / 2; J = kit.empty((0, y0, 0), root); J.scale = (1.045, .93, 1.045) if load else (1, 1, 1); body(who, J, load, seed); g = Kit(); h = H / 2
        if not wa: cover(g, who, seed, False)
        else: F.puddle(g, 0, h - .03, 0, .44, .07, F.sauce(C[who][3], .3), seed, 1.1, .2); g.tube([(s * .30, h - .01, .42) for s in (1,)] + [(.31, h - .02, .60), (.32, h - .16, .70)], [.05, .06, .075], F.sauce(C[who][3], .3), 14, 6)
        if not load: fruit(g, who, kit.mat4((0, h + .0, -.12)), True)
        zf = R * (1.0 if not wa else .99); rim = lambda u, v, d=0: (math.sin(u / R) * (zf + d) if not wa else u, v, (math.cos(u / R) if not wa else 1.) * (zf + d + .030)); r = .15 if load else .165; ex = .205; ez = zf * .93; yy = .13 if load else .15
        eyes(g, who, [(-ex, yy, ez), (ex, yy, ez)], r, dict(load=(0, .10), ride=(0, .1), whee=(0, .3)).get(pose, (.30, .1)), dict(load=.55, ride=.40).get(pose, 0), 1.1); mouth(g, who, lambda u, v, d=0: rim(u, v - .075 + (0 if load else .0), d), .125 if load else .135, 'groan' if load else 'smile'); g.obj('face', J)
        s0 = R * .95
        for s in (-1, 1):
            if pose == 'whee': limb(k, who, [(s * s0, y0, .1), (s * (R + .20), y0 + .22, .14), (s * (R + .12), y0 + .52, .16)], thumb=s)
            elif pose == 'ride': limb(k, who, [(s * s0, y0, .05), (s * (R + .17), y0 - .02, .20), (s * (R + .02), y0 - .14, .36)], thumb=s)
            elif pose == 'load': limb(k, who, [(s * s0, y0, .05), (s * (R + .18), y0 - .03, .18), (s * (R + .17), y0 - .17, .30)], thumb=s)
            else: limb(k, who, [(s * s0, y0, .05), (s * (R + .19), y0 + .02, .12), (s * (R + .10), y0 + .22, .18)], thumb=s)
            if car: q = s if pose == 'car1' else -s; x, y, z = s * .30, .02 + (.13 if q < 0 else 0), .20 * q; limb(k, who, [(s * .30, y0 - .15, .05), (s * .33 + .06, .24, z * .5 + .06), (x, y + .08, z)], .06, False); shoe(k, who, x, y, z, .7, .0 if q > 0 else .7)
    k.obj('limbs', root); return root
def table(S, spec):   # figures standing in the set, for a still: 'who:pose:slot:height,...'
    import scene
    for t in spec.split(','):
        w, p, s, y = t.split(':'); x, z, _ = S.pos(float(s)); r = make(WHO[int(w)], p); r.location = (x, scene.TOP + float(y), z - .20)
