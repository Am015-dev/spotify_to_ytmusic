"""Traces the plates of the owner's own enemy pictures (the areas between their dark ink lines) into the table film/actor-fleet-rich-data.js, which film/actor-fleet-rich.js turns into relief plates on a real body.
python3 rich-trace.py [kind ...]   needs numpy, opencv-python-headless, scipy. With PREVIEW=dir it also writes flat previews."""
import cv2, json, numpy as np, os, sys
R = os.path.abspath(os.path.dirname(__file__) + '/../../../..') + '/'
# pic: picture; cut: polygons (source pixels) that are not body (flames, glow halos); k: paint colours; bright: [saturation, value] from which an area counts as a lamp
C = {
 'gwalker': dict(pic='games-src/nightrun/incoming/2026-10-22/spr-en-gwalker.jpg', k=8, amin=60, eps=2.2, bright=(110, 205), open=15, H=120, D=110, sig=22, layers=[
     dict(z=-95, H=48, D=40, p=[(225, 1024), (225, 850), (260, 760), (265, 610), (400, 480), (455, 440), (480, 470), (480, 600), (570, 660), (560, 800), (530, 1024)]),
     dict(z=95, H=58, D=45, p=[(560, 1024), (560, 640), (630, 520), (660, 440), (790, 440), (830, 540), (790, 610), (900, 660), (900, 1024)]),
     dict(z=70, H=55, D=50, p=[(545, 420), (510, 350), (590, 190), (680, 180), (890, 190), (900, 360), (720, 390), (640, 400)]),
     dict(z=20, H=60, D=50, p=[(60, 330), (350, 320), (395, 400), (380, 540), (60, 540)])]),
 'gtank': dict(pic='egtank', k=7, cut=[[(470, 0), (520, 0), (520, 165), (445, 165), (445, 140), (470, 138)]]),
 'gturret': dict(pic='egturret', k=8, cut=[[(458, 135), (523, 135), (523, 175), (458, 175)]]),
 'crawler': dict(pic='ecrawler', k=8, H=130, D=130, layers=[dict(z=95, H=28, D=26, p=p) for p in ([(128, 150), (192, 150), (192, 228), (128, 228)], [(258, 150), (322, 150), (322, 228), (258, 228)], [(362, 154), (450, 154), (450, 228), (362, 228)])], cut=[[(412, 70), (522, 70), (522, 135), (412, 135)]]),
 'minelayer': dict(pic='eminelayer', H=110, k=9, cut=[[(462, 0), (523, 0), (523, 170), (462, 170)]]),
 'efdrone': dict(pic='ecdrone', k=9, bright=(130, 215), H=85, layers=[dict(z=0, H=120, D=110, p=[(222, 0), (362, 0), (362, 82), (335, 100), (250, 100), (222, 82)])], cut=[[(432, 90), (520, 90), (520, 180), (432, 180)], [(200, 0), (237, 0), (237, 88), (200, 88)], [(362, 0), (400, 0), (400, 80), (362, 80)], [(200, 0), (400, 0), (400, 13), (200, 13)]]),
 'bait': dict(pic='ebait', k=8, violet=225, H=180, D=200, cut=[[(375, 60), (523, 60), (523, 190), (375, 190)]]),
 'ebomber': dict(pic='ebomber', H=110, k=7, cut=[[(430, 0), (520, 0), (520, 179), (430, 179)]]),
 'bomber': dict(pic='ezbomber', H=110, bright=(150, 175), k=9, cut=[[(472, 30), (522, 30), (522, 130), (472, 130)]]),
 'carrier': dict(pic='ecarrier', H=110, k=7, cut=[[(485, 30), (520, 30), (520, 160), (485, 160)]]),
 'shielder': dict(pic='eshielder', k=8, cut=[[(420, 20), (521, 20), (521, 78), (420, 78)], [(414, 120), (521, 120), (521, 180), (414, 180)], [(446, 20), (521, 20), (521, 180), (446, 180)]]),
 'healer': dict(pic='ehealer', k=8, fill=1, cut=[[(470, 40), (520, 40), (520, 160), (470, 160)]], paint=(224, 60, 294, 132)),
}
W = 1560   # working width

def load(c):
    f = c['pic']
    if '/' in f:
        a = cv2.imread(R + f); white = (a.min(2) > 200).astype('u1'); al = (1 - white) * 255
    else:
        a = cv2.imread(R + 'games/mainhattan-nightrun/media/anim/ship-%s/flame-strip.webp' % f, -1); a = a[:, :a.shape[1] // 4]; al = a[:, :, 3].copy(); a = a[:, :, :3]
        al[(a.min(2) > 225)] = 0                                    # white crumbs of the cut-out
        if c.get('paint'): x0, y0, x1, y1 = c['paint']; a[y0:y1, x0:x1] = np.linspace(a[y0 - 1, x0:x1].astype('f4'), a[y1, x0:x1].astype('f4'), y1 - y0); al[y0:y1, x0:x1] = 255   # the cut-out had eaten the white cross: it is built by hand
        for p in c.get('cut', []): cv2.fillPoly(al, [np.array(p)], 0)
    s = W / a.shape[1]; a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); m = (cv2.resize(al, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC) > 128).astype('u1')
    if c.get('open'): m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((c['open'],) * 2, 'u1'))   # rain drops of the picture
    if c.get('fill'): cv2.drawContours(m, cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], -1, 1, -1)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); big = st[1:, 4].max()
    for i in range(1, n):
        if st[i, 4] < big * .004: m[lab == i] = 0
    return a, m, s

def poly(mask, eps, amin, hole=0):
    """outlines of a mask; an area with a hole becomes one outline that runs in and out through a cut, so rings stay rings"""
    out = []; cs, hi = cv2.findContours(mask, cv2.RETR_CCOMP if hole else cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for i, q in enumerate(cs):
        if hi[0][i][3] >= 0 or cv2.contourArea(q) < amin: continue
        p = cv2.approxPolyDP(q, eps, True)[:, 0]
        if len(p) < 3: continue
        j = hi[0][i][2] if hole else -1
        while j >= 0:
            if cv2.contourArea(cs[j]) > hole:
                h = cv2.approxPolyDP(cs[j], eps, True)[:, 0]
                if len(h) > 2:
                    turn = lambda r: np.sign(np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]))
                    if turn(h) == turn(p): h = h[::-1]
                    d = ((p[:, None] - h[None]) ** 2).sum(2); u, v = np.unravel_index(d.argmin(), d.shape); p = np.vstack([p[:u + 1], np.roll(h, -v, 0), h[v:v + 1], p[u:]])
            j = hi[0][j][0]
        out.append(p)
    return out

def depth(m, H, D):
    """half thickness of the body at every pixel: round where it is thin (guns, legs), a flat side with round edges where it is big"""
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5); r = np.zeros_like(d)
    for q in (3, 6, 10, 15, 22, 32, 45, 62, 85, 110, 140):
        if q > d.max(): break
        core = (d >= q).astype('u1'); r[cv2.distanceTransform(1 - core, cv2.DIST_L2, 5) <= q] = q
    r = np.maximum(r, 3); dl = np.minimum(D, r); hl = np.minimum(H, r * 1.1)
    return cv2.GaussianBlur(hl * np.sqrt(1 - (1 - np.minimum(d / dl, 1)) ** 2), (0, 0), 5) * m

def trace(kind):
    c = C[kind]; a, m, s = load(c); amin = c.get('amin', 60) * 2; eps = c.get('eps', 2.6); K = c['k']; hh = m.shape
    lay = np.zeros(hh, 'u1'); L = [dict(z=0, H=c.get('H', 95), D=c.get('D', 100))]
    for l in c.get('layers', []): L.append(l); cv2.fillPoly(lay, [(np.array(l['p']) * s).astype(int)], len(L) - 1)
    Z = np.zeros(hh, 'f4'); slabs = []
    for i, l in enumerate(L):
        mi = ((m > 0) & (lay == i)).astype('u1'); zi = depth(mi, l['H'], l.get('D', 60)); Z[mi > 0] = zi[mi > 0]
        for f in (0, .3, .55, .75, .9):
            t = f * zi.max(); q = poly((zi > max(t, .1)).astype('u1'), 3.2 if f == 0 else 5, 900 if f else amin * 2)
            for p in q: slabs.append((l['z'], max(t * .93, 4), p, i))
    g = cv2.bilateralFilter(a, 9, 28, 7); lab = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype('f4'); hsv = cv2.cvtColor(g, cv2.COLOR_BGR2HSV); l0 = lab[:, :, 0]; br = c.get('bright', (105, 185))
    lamp = ((hsv[:, :, 1] > br[0]) & (hsv[:, :, 2] > np.where((hsv[:, :, 0] > 135) & (hsv[:, :, 0] < 168), c.get('violet', 140), np.where((hsv[:, :, 0] < 8) & (hsv[:, :, 1] > 125), 140, br[1]))) & (m > 0)).astype('u1'); mf = m.astype('f4'); mean = cv2.GaussianBlur(l0 * mf, (0, 0), c.get('sig', 16)) / np.maximum(cv2.GaussianBlur(mf, (0, 0), c.get('sig', 16)), .05)
    ink = ((l0 < mean * c.get('line', .72)) | (l0 < c.get('black', 16))) & (m > 0); body = (m > 0) & ~ink & (lamp == 0); px = lab[body]; w = np.float32([.9, 1.3, 1.3]); rs = np.random.RandomState(1); crit = (3, 60, .1); cv2.setRNGSeed(5)
    cen = cv2.kmeans(px[rs.choice(len(px), 20000)] * w, K, None, crit, 4, cv2.KMEANS_PP_CENTERS)[2]; cen = cen[np.argsort(cen[:, 0])]; cl = cv2.kmeans(lab[lamp > 0] * w, 5, None, crit, 4, cv2.KMEANS_PP_CENTERS)[2]
    near = lambda v, q: int(np.argmin(((v * w - q) ** 2).sum(1))); P = []; o3 = np.ones((3, 3), 'u1'); base = np.full(hh, -1)
    plate = cv2.morphologyEx(cv2.medianBlur(body.astype('u1'), 5), cv2.MORPH_OPEN, np.ones((5, 5), 'u1'))
    for i in range(len(L)):
        n, cc, st, _ = cv2.connectedComponentsWithStats((plate & (lay == i)).astype('u1'), connectivity=4)
        for j in range(1, n):
            if st[j, 4] < amin: continue
            x0, y0, ww, h1 = st[j, :4]; sub = (cc[y0:y0 + h1, x0:x0 + ww] == j); col = near(lab[y0:y0 + h1, x0:x0 + ww][sub].mean(0), cen); base[y0:y0 + h1, x0:x0 + ww][sub] = col; up = 4 + 10 * (col / K) + (j * 7 % 5) * 2.5; Z[y0:y0 + h1, x0:x0 + ww][sub] += up   # layers: light plates lie higher
            for p in poly(np.pad(sub.astype('u1'), 1), eps, amin, amin * 2): P.append((0, col, p + [x0 - 1, y0 - 1], i))
    idx = np.full(hh, -1); idx[body] = np.argmin(((px * w)[:, None] - cen[None]) ** 2 @ np.ones(3), 1)
    for i in range(K):                                             # paint: shades inside a plate, laid flat on it
        x = cv2.morphologyEx(cv2.medianBlur(((idx == i) & (base >= 0) & (base != i)).astype('u1'), 7), cv2.MORPH_OPEN, o3)
        for p in poly(x, eps, amin * c.get('patch', 1.6)): P.append((1, i, p, None))
    li = np.full(hh, -1); li[lamp > 0] = np.argmin(((lab[lamp > 0] * w)[:, None] - cl[None]) ** 2 @ np.ones(3), 1)
    for i in range(5):
        for p in poly((li == i).astype('u1'), 2, amin * .5): P.append((2, i, p, None))
    P.sort(key=lambda t: (t[0], -cv2.contourArea(t[2]))); rgb = lambda c0: [round((float(v) / 255) ** 2.2, 3) for v in cv2.cvtColor(np.uint8([[c0 / w]]), cv2.COLOR_LAB2BGR)[0, 0][::-1]]
    out = []
    for t, col, p, i in P:
        q = p.mean(0); i = int(lay[min(hh[0] - 1, int(p[0][1])), min(hh[1] - 1, int(p[0][0]))]) if i is None else i
        z = [6 * t + float(Z[max(0, y - 2):y + 3, max(0, x - 2):x + 3].max()) + L[i]['z'] for x, y in p]; out.append((t, col, p, z, i))
    d = os.environ.get('PREVIEW')
    if d:
        o = np.zeros_like(a) + 90
        for _, _, p, _ in slabs: cv2.fillPoly(o, [p], (12, 10, 10))
        cc = [[cv2.cvtColor(np.uint8([[q / w]]), cv2.COLOR_LAB2BGR)[0, 0].tolist() for q in x] for x in (cen, cl)]
        for t, i, p, _, _ in out: cv2.fillPoly(o, [p], cc[t == 2][i])
        cv2.imwrite('%s/%s.png' % (d, kind), np.vstack([a, o])); cv2.imwrite('%s/%s-z.png' % (d, kind), Z * 1.5)
    return dict(h=hh[0], pal=[rgb(q) for q in cen], lit=[rgb(q) for q in cl], slabs=slabs, plates=out)

A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def num(v, n): v = max(0, min(64 ** n - 1, int(round(v)))); return (A[v >> 6] if n == 2 else '') + A[v & 63]
def pack(t):   # one word an area: type, colour, layer, then x y (pixels / 2) and z ((z + 192) / 6) a point
    return ' '.join(str(ty) + A[c] + str(l) + ''.join(num(x / 2, 2) + num(y / 2, 2) + num((q + 192) / 6, 1) for (x, y), q in zip(p, z)) for ty, c, p, z, l in t['plates'])
def packs(t): return ' '.join(num((z + 192) / 6, 1) + num(h, 1 if h < 64 else 1) + str(l) + ''.join(num(x / 2, 2) + num(y / 2, 2) for x, y in p) for z, h, p, l in [(a, b / 3, c, d) for a, b, c, d in t['slabs']])

if __name__ == '__main__':
    out = os.path.join(R, 'games-src/nightrun/film/actor-fleet-rich-data.js'); kinds = sys.argv[1:] or list(C); D = {}
    if os.path.exists(out): D = json.loads(open(out).read().split('MODELS.TRACE = ')[1].rsplit(';', 1)[0])
    for k in kinds:
        t = trace(k); D[k] = dict(h=t['h'], pal=t['pal'], lit=t['lit'], slabs=packs(t), plates=pack(t)); n = [sum(1 for p in t['plates'] if p[0] == i) for i in (0, 1, 2)]
        print(k, t['h'], 'plates, paint, lamps', n, 'points', sum(len(p[2]) for p in t['plates']), 'slab points', sum(len(q[2]) for q in t['slabs']), len(json.dumps(D[k])) >> 10, 'KB'); print('  pal', t['pal'], '\n  lit', t['lit'])
    open(out, 'w').write('/* Nightrun film look: the plates of the owner\'s own enemy pictures as numbers. Written by actor-fleet-test/rich-trace.py, never by hand; read by actor-fleet-rich.js */\nMODELS.TRACE = ' + json.dumps(D, separators=(',', ':')).replace('"},"', '"},\n"') + ';\n')
