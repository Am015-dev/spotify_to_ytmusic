"""The hard gear of the shield man, each piece a thing of its own: a curved sheet with thickness, a rolled rim and a gap to the cloth, never the shape of the muscles under it.  python3 wear-guard.py <prefix> <who>   reads <prefix>body.npz, writes <prefix>gear.npz with its own places on the map (uv). Rest pose in metres: x ahead, y up, z his right."""
import sys, numpy as np
pre = sys.argv[1]; D = np.load(pre + 'body.npz'); P, own, EY = D['p'], D['own'], D['p'][D['eye']].mean(0); SW, UA, FA = D['rig']; OUT = dict(p=[], n=[], s=[], uv=[], b=[], w=[]); A = lambda *v: np.array(v, float); nrm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
# places on the left half of the map (wear.py kit()): u0 v0 u1 v1
SHELL, RUBBER, GLASS, PALE = (.505, .795, .70, .995), (.835, .795, .995, .89), (.835, .90, .995, .995), (.71, .795, .825, .995)
def put(p, n, uv, kind, bones, rect):
    """p n uv: (corners, .)  bones: [(bone, share)] or a list for every corner"""
    k = len(p); b = np.zeros((k, 3), int); w = np.zeros((k, 3), int); q = bones if isinstance(bones[0], list) else [bones] * k
    for i, t in enumerate(q):
        for j, (x, y) in enumerate(t): b[i, j] = x; w[i, j] = round(y * 255)
    w[:, 0] = 255 - w[:, 1] - w[:, 2]; r = A(*rect); uv = r[:2] + np.clip(uv, 0, 1) * (r[2:] - r[:2]); OUT['p'].append(p); OUT['n'].append(n); OUT['s'].append(np.full(k, kind)); OUT['uv'].append(uv * [.5, 1]); OUT['b'].append(b); OUT['w'].append(w)
def grid(X, uv, kind, bones, rect, flip=False, N=None):
    """a skin of (nu, nv, 3) points -> triangles; bones(i, k) -> [(bone, share)]"""
    if N is None: N = nrm(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1)))
    nu, nv = X.shape[:2]; I = [(i + a, k + b) for i in range(nu - 1) for k in range(nv - 1) for a, b in ((0, 0), (1, 0), (1, 1), (0, 0), (1, 1), (0, 1))]
    if flip: I = [I[j] for t in range(0, len(I), 3) for j in (t, t + 2, t + 1)]
    i, k = np.array(I).T; put(X[i, k], N[i, k], uv[i, k], kind, bones if not callable(bones) else [bones(a, b) for a, b in I], rect)
def sheet(at, nu, nv, th, bones, rect=SHELL, kind=8, rim=.006, corner=.12, relief=None, back=False):
    """at(u, v) with u, v in -1..1 -> outer face; round corners, a rolled rim that stands out, walls; the inner face only where one sees it"""
    e = lambda n: np.unique(np.r_[np.linspace(-1, 1, n), -.94, .94]); U, W = np.meshgrid(e(nu), e(nv), indexing='ij'); u, v = U * (1 - corner * abs(W) ** 6), W * (1 - corner * abs(U) ** 6); X = np.array([[at(a, b) for a, b in zip(r, s)] for r, s in zip(u, v)]); N = nrm(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); c = X.mean((0, 1))
    mid = N[len(N) // 2, N.shape[1] // 2]; out = at.out if hasattr(at, 'out') else mid; s = 1 if (N * out).sum(-1).mean() > 0 else -1; N = N * s; edge = np.maximum(abs(U), abs(W)); X = X + N * (rim * ((edge > .9) & (edge < .99)) + (relief(U, W) if relief else 0))[..., None]; uv = np.stack([U * .5 + .5, W * .5 + .5], -1); n2 = nrm(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))) * s
    grid(X, uv, kind, bones, rect, s < 0, n2); B = X - N * th
    if back: grid(B, uv, kind, bones, RUBBER if rect != GLASS else rect, s > 0, -N)
    for a, b, d in ((X[0], B[0], N[0]), (X[-1], B[-1], N[-1]), (X[:, 0], B[:, 0], N[:, 0]), (X[:, -1], B[:, -1], N[:, -1])):   # the wall of the rim
        R = np.stack([a, b], 1); m = nrm(a - c) ; m = nrm(m - (m * d).sum(-1, keepdims=True) * d); g = np.stack([np.full((len(a), 2), .5) * [1, 0] + [0, .02], np.full((len(a), 2), .5) + [0, .1]], 1); t = np.cross(R[1, 0] - R[0, 0], R[0, 1] - R[0, 0]); grid(R, g, kind, bones if not callable(bones) else (lambda i, k, f=bones, j=(a is X[:, 0]): f(0, 0)), rect, (t @ m[0]) < 0, np.stack([m, m], 1))
def rod(p, d, prof, kind, bones, rect, n=9):
    """turned about d: [(along, radius), ...]"""
    d = nrm(A(*d)); x = nrm(np.cross(d, A(.3, .2, 1))); y = np.cross(d, x); a = np.linspace(0, 2 * np.pi, n); X = np.array([[p + d * t + (x * np.cos(q) + y * np.sin(q)) * r for q in a] for t, r in prof]); N = np.array([[x * np.cos(q) + y * np.sin(q) for q in a] for _ in prof]); g = np.stack(np.meshgrid(np.linspace(0, 1, len(prof)), np.linspace(0, 1, n), indexing='ij'), -1); i = len(prof) // 2; t = np.cross(X[i + 1, 0] - X[i, 0], X[i, 1] - X[i, 0]); grid(X, g, kind, bones, rect, (t @ N[0, 0]) < 0, N)
def screw(p, n, bones, r=.0065): rod(p - n * .002, n, [(0, r), (.004, r), (.0055, r * .7), (.0056, .0004)], 8, bones, PALE, 7)
# how thick he is along a limb: centre and half width, smoothed, so that a sheet stands off the cloth by the same gap everywhere
BARY = np.random.default_rng(1).dirichlet((1, 1, 1), 24)   # points all over the triangles: the corners alone are too few
def limb(bones, o, ax, ref, t0, t1):
    k = np.isin(own, bones).reshape(-1, 3).all(1); q = (np.einsum('jk,ikd->ijd', BARY, P.reshape(-1, 3, 3)[k])).reshape(-1, 3) - o; t = q @ ax; side = np.cross(ref, ax); T = np.linspace(t0, t1, 7); R = []
    for a in T: k = q[abs(t - a) < .025]; x, z = k @ ref, k @ side; x0, x1 = np.percentile(x, (4, 96)); z0, z1 = np.percentile(z, (4, 96)); R.append(((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2))
    F = [np.polyfit(T, c, 2) for c in np.array(R).T]; f = lambda t: [np.polyval(k, min(max(t, t0), t1)) for k in F]
    def at(t, a, gap): cx, cz, rx, rz = f(t); return o + ax * t + ref * (cx + np.cos(a) * (rx + gap)) + side * (cz + np.sin(a) * (rz + gap))
    return at
def plate(L, t0, t1, a0, a1, gap, ref, extra=lambda u, v: 0):
    f = lambda u, v: L(t0 + (t1 - t0) * (v + 1) / 2, np.radians(a0 + (a1 - a0) * (u + 1) / 2), gap + extra(u, v)); f.out = ref; return f
Y, X_ = A(0, 1, 0), A(1, 0, 0)
for s, U_, F_, T_, S_ in ((1, 3, 4, 9, 10), (-1, 6, 7, 12, 13)):
    # leg: knee cup over the top of the shin guard, one long shin guard down to the boot, two straps behind the calf
    mir = lambda L: L if s > 0 else (lambda t, a, g: L(t, -a, g) * A(1, 1, -1)); R_ = A(0, 0, .11); SH = mir(limb((10,), R_, Y, X_, .12, .46)); KN = mir(limb((9, 10), R_, Y, X_, .42, .60))   # both legs after the right one: the left carries a pouch
    sheet(plate(SH, .125, .445, -72, 72, .016, X_, lambda u, v: .012 * np.exp(-(u / .22) ** 2) + .010 * max(0, v) ** 2), 9, 7, .007, [(S_, 1.)], relief=lambda u, v: .005 * ((abs(u) > .34) & (abs(u) < .62) & (abs(v) < .72)), corner=.10)
    sheet(plate(KN, .425, .605, -66, 66, .024, X_, lambda u, v: .026 * (1 - v * v) * (1 - .6 * u * u)), 9, 7, .007, [(S_, .55), (T_, .45)], relief=lambda u, v: .004 * (np.hypot(u, v) < .5), corner=.20)
    for t in (.21, .36): f = plate(SH, t - .016, t + .016, 60, 300, .006, -X_); sheet(f, 11, 2, .003, [(S_, 1.)], RUBBER, 6, 0., 0.)
    for t, a in ((.40, 48), (.40, -48), (.17, 40), (.17, -40)): n = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); screw(SH(t, np.radians(a), .026), n, [(S_, 1.)])
    # arm: three slats over the shoulder, elbow cup, forearm guard
    ax = A(0, -.766, .643 * s); out = A(0, .643, .766 * s); S0 = A(0, 1.42, s * SW); UP = limb((U_,), S0, ax, out, .05, .24); FO = limb((F_,), S0 + ax * UA, ax, out, .04, .22)
    for i, (t0, t1, g) in enumerate(((.105, .185, .010), (.045, .125, .020), (-.035, .070, .030))): sheet(plate(UP, t0, t1, -84, 84, g, out, lambda u, v, i=i: .010 * (i == 2) * max(0, -v)), 9, 3, .005, [(U_, 1.)] if i == 0 else [(U_, .8), (1, .2)] if i == 1 else [(U_, .55), (1, .45)], corner=.10); [screw(UP((t0 + t1) / 2 + .012, np.radians(q), g + .008), nrm(out * np.cos(np.radians(q)) + np.cross(out, ax) * np.sin(np.radians(q))), [(U_, .8), (1, .2)]) for q in (-66, 66)]
    sheet(plate(FO, .035, .225, -78, 78, .012, out, lambda u, v: .008 * np.exp(-(u / .25) ** 2)), 7, 5, .005, [(F_, 1.)], relief=lambda u, v: -.003 * (abs(abs(v) - .4) < .12) * (abs(u) < .75), corner=.12)
    for t in (.07, .19): f = plate(FO, t - .012, t + .012, 70, 290, .004, -out); sheet(f, 9, 2, .003, [(F_, 1.)], RUBBER, 6, 0., 0.)
# the visor: one bent dark pane from the brow of the helmet to under the chin, its rubber edge above, a hinge on each side
c = A(EY[0] - .088, EY[1], 0); vz = lambda u, v: (lambda a, y: A(c[0] + np.cos(a) * (.150 + .012 * (1 - v) / 2), EY[1] + y, np.sin(a) * (.122 + .004 * (1 - v) / 2)))(np.radians(82 * u), -.118 + .170 * (v + 1) / 2); vz.out = X_
sheet(vz, 15, 6, .004, [(2, 1.)], GLASS, 8, .0, .06); tr = lambda u, v: vz(u, .92 + .16 * v) + A(.006 * np.cos(np.radians(82 * u)), .004, .006 * np.sin(np.radians(82 * u))); tr.out = X_; sheet(tr, 15, 3, .010, [(2, 1.)], RUBBER, 6, 0., .0)
for s in (1, -1): rod(vz(s * .97, .55) + A(0, 0, -.004 * s), (0, 0, s), [(0, .024), (.010, .024), (.014, .018), (.015, .0005)], 8, [(2, 1.)], SHELL, 12)
# baton: dull black, a ring before the hand, worn at the end
W = A(0, 1.42, SW) + A(0, -.766, .643) * (UA + FA + .075); rod(W, (0, -.766, .643), [(-.10, .0005), (-.10, .019), (.10, .019), (.105, .030), (.120, .030), (.125, .0165), (.60, .0175), (.64, .019), (.655, .013), (.656, .0005)], 8, [(5, 1.)], SHELL, 9)
# the shield: a clear bent pane, scratched; rubber all round; a worn pale band with the grip behind it. Bone 16 keeps it upright. The same place and size as the old one, a hand higher than his knee
w = A(0, 1.42, -SW) + A(0, -.766, -.643) * (UA + FA); m = A(w[0] + .150, .815, w[2] + .0); HW, HH = .262, .545
def pane(u, v, k=1.): r = 1 - .10 * abs(v) ** 8; return m + A(-.050 * u * u * k - .012 * v * v, HH * v * (1 - .05 * abs(u) ** 8), HW * u * r)
pane.out = X_; OFF = [(16, 1.)]; g = np.linspace(-1, 1, 11); h = np.linspace(-1, 1, 9); X = np.array([[pane(u, v) for v in h] for u in g]); uv = np.stack(np.meshgrid(g * .5 + .5, h * .5 + .5, indexing='ij'), -1); grid(X, uv, 9, OFF, PALE, True)
ed = [(u, -1) for u in np.linspace(-1, 1, 11)] + [(1, v) for v in np.linspace(-1, 1, 13)[1:]] + [(u, 1) for u in np.linspace(1, -1, 11)[1:]] + [(-1, v) for v in np.linspace(1, -1, 13)[1:]]; C = np.array([pane(*q) for q in ed]); inw = nrm(m - C); inw[:, 0] = 0; inw = nrm(inw)
ring = np.stack([C + inw * a + X_ * b for a, b in ((-.004, .006), (.020, .011), (.022, .003), (.022, -.009), (-.004, -.009), (-.004, .006))], 1); rn = np.stack([nrm(X_ * b - inw * a) for a, b in ((1, 1), (-.2, 1), (-1, 0), (-.2, -1), (1, -1), (1, 1))], 1); t = np.cross(ring[1, 0] - ring[0, 0], ring[0, 1] - ring[0, 0]); grid(ring, np.stack(np.meshgrid(np.linspace(0, 1, len(ed)), np.linspace(0, 1, 6), indexing='ij'), -1), 8, OFF, RUBBER, (t @ X_) < 0, rn)
bd = lambda u, v: pane(u * .93, .27 + .115 * v) + X_ * .006; bd.out = X_; sheet(bd, 9, 4, .010, OFF, PALE, 8, .002, .05)
for u in (-.8, -.35, .35, .8):
    for v in (.195, .345): screw(pane(u, v) + X_ * .008, X_, OFF, .008)
gp = lambda u, v: pane(u * .22, .27 + .15 * v) - X_ * (.050 - .030 * abs(u) ** 3); gp.out = -X_; sheet(gp, 7, 3, .012, OFF, RUBBER, 6, 0., .1)
O = {k: np.concatenate(v) for k, v in OUT.items()}; assert np.isfinite(O['p']).all() and abs(O['p']).max() < 2; np.savez(pre + 'gear.npz', **O); print('gear', len(O['p']) // 3, 'triangles')
