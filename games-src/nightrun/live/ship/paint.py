"""python paint.py <folder of make.py> <live folder> [size of the pictures]: paint, wear, dirt and shut lines of my ship, worked out in the ship's own space from the baked pictures.
-> ship-c.webp (R main paint, G warning colour, B bare or dark metal: how much of each, already with its shade), ship-m.webp (closed corners, rough, metal), ship-n.webp (normal in the ship's space), ship.bin (corners)"""
import sys, json, numpy as np
from PIL import Image
d, live = sys.argv[1:3]; OUT = int(sys.argv[3]) if len(sys.argv) > 3 else 1024; Z = np.load(d + '/bake.npz'); P, N, AO, M, ok, A = (Z[k] for k in ('P', 'N', 'AO', 'M', 'ok', 'A')); H = P.shape[0]
PAINT = ['steel', 'side', 'gun', 'trim', 'bronze', 'hole', 'glass', 'hot', 'pale', 'slit']; pid = np.round(M[..., 0]).astype('i'); rim = M[..., 1]; is_ = lambda n: pid == PAINT.index(n)
rnd = np.random.RandomState(5).rand(64, 64, 64).astype('f4')
def noise(q):   # smooth noise in the ship's space
    i = np.floor(q).astype('i'); f = q - i; f = f * f * (3 - 2 * f); g = lambda a, b, c: rnd[(i[..., 0] + a) & 63, (i[..., 1] + b) & 63, (i[..., 2] + c) & 63]; l = lambda a, b, t: a + (b - a) * t
    return l(l(l(g(0, 0, 0), g(1, 0, 0), f[..., 0]), l(g(0, 1, 0), g(1, 1, 0), f[..., 0]), f[..., 1]), l(l(g(0, 0, 1), g(1, 0, 1), f[..., 0]), l(g(0, 1, 1), g(1, 1, 1), f[..., 0]), f[..., 1]), f[..., 2])
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); S = np.array
x, y, z = P[..., 0], P[..., 1], np.abs(P[..., 2]); wing = (z > .90) & (y > -.40) & (is_('side') | is_('gun')) & (np.abs(N[..., 1]) > .3) & ~((x > -.56) & (y < -.08) & (z < 1.16)); fin = (z > .74) & (y > .225) & (x < -.70); eng = (z > .45) & (z < .90) & ~fin; hull = z < .45
lead = lambda z: np.interp(z, [.78, 1.02, 1.36, 1.70, 1.95], [.30, .14, -.225, -.61, -.915]); trail = lambda z: np.interp(z, [.78, 1.02, 1.36, 1.70, 1.95], [-1.02, -1.06, -1.135, -1.25, -1.345])
# shut lines: few and long, 12 mm wide in the game's metres
def lines(P):
    x, y, z = P[..., 0], P[..., 1], np.abs(P[..., 2]); w = 9 * np.ones(x.shape, 'f4'); ch = (x - trail(z)) / (lead(z) - trail(z)); L = lead(z) - trail(z)
    w = np.where(wing, np.minimum.reduce([np.abs(z - 1.30), np.where(ch < .92, np.abs(z - 1.66), 9), np.where((z > .98) & (z < 1.30), np.abs(ch - .24) * L, 9), np.where((z > 1.30), np.abs(ch - .30) * L, 9), np.abs(ch - .90) * L * 1.0]), w)
    w = np.where(hull & is_('side'), np.minimum.reduce([np.abs(x - 1.02), np.abs(x - 1.72), np.where(y < .16, np.abs(x + .36), 9), np.where((x < 1.02) & (x > -1.3), np.abs(y - .02 - .02 * x), 9)]), w)
    w = np.where(eng & is_('side'), np.minimum(np.abs(x + .92), np.where((y < .12) & (x > -.92), np.abs(y - .03), 9)), w); w = np.where(fin & is_('side'), np.minimum(np.abs(x + 1.42 - .2 * y), np.abs(y - .56)), w); return w
wd = .0050; groove = lambda P: -ss(wd * 1.7, wd * .5, lines(P)) * .0045; seam = ss(wd * 1.7, wd * .5, lines(P))
e = .0025; g0 = groove(P); fl = lambda P: .0011 * noise(P * 7 + 3) + .00016 * noise(P * 60 + 9); f0 = fl(P); G = np.stack([(groove(P + S([e if k == j else 0 for k in range(3)])) - g0 + fl(P + S([e if k == j else 0 for k in range(3)])) - f0) / e for j in range(3)], -1)
G -= N * (G * N).sum(-1, keepdims=True); n = N - G * 1.0; n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
a1, a2, a3 = noise(P * 2.1), noise(P * 9 + 4), noise(P * 34 + 8); drag = noise(P * S([1.3, 14, 14]) + 2); fine = noise(P * S([9, 110, 110]))
# bare metal: at true rims where the hand and the wind reach, and a few long scratches
ch = np.where(wing, (x - trail(z)) / (lead(z) - trail(z)), .5); painted = is_('side') | is_('steel')
wear = np.clip(ss(.40, .60, rim * .42 + a2 * .30 + a3 * .22 + (np.where(wing, ss(.965, 1.0, ch), 0) + np.where(fin, ss(-.030, .0, x - (-.72 - 1.01 * (y - .20))) * .8, 0)) * .5), 0, 1) * painted; wear = np.maximum(wear, .5 * ss(.76, .80, drag * .6 + a3 * .4) * painted)
dirt = np.clip(ss(.50, .85, drag * .6 + a1 * .4) * .35 + (1 - ss(.35, .95, AO)) * .55 + ss(.55, .8, a1) * .10, 0, 1); soot = ss(-1.05, -1.75, x + .18 * (drag - .5)) * np.where(eng | fin, 1, .5) * np.where(z > .2, 1, .4)
band = ((wing & (z > 1.705) & (z < 1.80)) | (fin & (y > .575) & (y < .66)) | (eng & (x > -.985) & (x < -.925) & (y > .1))) & is_('side')
stripe = hull & is_('side') & (x > 1.72)
sh = (.84 + .32 * a1) * (.96 + .08 * a2) * np.where(wing & (z > 1.30), .93, 1); dark = is_('side') & ~band & ((wing & (np.where(z < 1.30, ch < .24, ch < .30))) | (fin & (y < .33)) | (hull & (y < .02 + .02 * x) & (x < 1.02) & (y > -.4)))   # second colour: graphite on flaps, foot of the fins, lower flanks
main = is_('side') & ~band & ~stripe & ~dark
grey = np.select([dark, is_('steel'), is_('gun'), is_('trim'), is_('bronze'), is_('hole')], [.075, .20, .055, .30, .22, .008], .03) * (.85 + .3 * a1); R0 = main * sh * .92; G0 = (band | stripe) * .85 * (.9 + .2 * a2); B0 = np.where(main | band | stripe, 0, grey)
k = (1 - .55 * dirt) * (1 - .72 * soot) * (1 - .80 * seam); R1 = R0 * (1 - wear) * k; G1 = G0 * (1 - wear) * k; B1 = (B0 * (1 - wear) + .42 * (.8 + .4 * fine) * wear) * np.where(is_('trim') | is_('bronze'), 1 - .45 * dirt, k)
met = np.select([is_('trim') | is_('bronze'), is_('gun'), is_('steel')], [.95, .60, .55], .22); met = np.where(is_('hole'), 0, met * (1 - wear) + .95 * wear) * (1 - .6 * soot)
rough = np.select([is_('trim') | is_('bronze'), is_('gun'), is_('steel')], [.30, .50, .42], .30) + .10 * (a2 - .5) + .10 * (a1 - .5); rough = np.clip((rough * (1 - wear) + (.26 + .16 * fine) * wear) + .22 * dirt + .30 * soot + .3 * seam, .12, .95)
def fill(a, m):   # nothing stays empty: neighbours spread outwards, then half size and up again
    a = np.where(m[..., None], a, 0).astype('f4'); m = m.astype('f4')
    for _ in range(6):
        s = a.copy(); c = m.copy()
        for q in ((0, 1), (0, -1), (1, 0), (-1, 0)): s += np.roll(a, q, (0, 1)); c += np.roll(m, q, (0, 1))
        new = (m == 0) & (c > 0); a[new] = s[new] / c[new][:, None]; m[new] = 1
    return a
def save(n, a, q): im = Image.fromarray((np.clip(fill(a, ok), 0, 1) * 255 + .5).astype('u1')).resize((OUT, OUT), Image.LANCZOS); im.save(f'{live}/ship-{n}.webp', quality=q, method=6); im.save(f'{d}/{n}.png')
R = lambda a: np.sqrt(np.clip(a, 0, 1)); save('c', np.dstack([R(R1), R(G1), R(B1)]), 86); save('m', np.dstack([AO, rough, met]), 84); save('n', n * .5 + .5, 92)
# corners: place, normal, place on the picture, paint, part; 100 + part = there is a twin on the left
u, inv = np.unique(np.round(A * S([8000] * 3 + [100] * 3 + [16000] * 2 + [1, 1])).astype('i4'), axis=0, return_inverse=True); inv = inv.ravel(); assert len(u) < 65536
V = np.column_stack([u[:, 0:3], u[:, 6:8]]).astype('<i2'); b = V.T.tobytes() + u[:, 3:6].astype('i1').T.tobytes() + u[:, 8:10].astype('u1').T.tobytes(); b += b'\0' * (-len(b) % 4) ; i = inv.astype('<u2').tobytes(); open(live + '/ship.bin', 'wb').write(np.array([len(u), len(inv)], '<u4').tobytes() + b + i); print('corners', len(u), 'triangles stored', len(inv) // 3, 'drawn', (len(inv) + int((A[:, 9] >= 100).sum())) // 3)
