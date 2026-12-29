"""The clothes and faces of WHO for convert.py: a face of his own (three men mixed point by point; every head of the library has the same map), colours after the owner's sheets, lines of light, gloves. Bind pose in metres: x ahead, y up, z his right.
Rucksack, straps, pads, boots and hair come from wear-gear.py (Blender), fitted on this very body."""
import glob, numpy as np
from PIL import Image, ImageFilter
from fbx import bodies
WHO = {
 'kai': dict(mix=(('Male_Adult_01', .46), ('Male_Adult_10', .34), ('Male_Adult_09', .20)), hood=1, lines=1, gloves=1, coat=(.125, .215, .245), legs=(.235, .245, .225), leather=1, sleeves='Male_Adult_04', hair=(.42, .42, .50),
  gear={'pack': (.20, .215, .20), 'pocket': (.155, .175, .175), 'strap': (.10, .105, .105), 'metal': (.55, .57, .58), 'glow': (.16, .95, .78), 'hair': (.060, .050, .052), 'pad': (.17, .19, .20), 'gun': (.10, .11, .12), 'boot': (.135, .12, .11)}),
 # the knife man: green hooded pullover with the hood down, fair spiky hair, band round the brow, goggles at the neck, small pack
 'runner': dict(mix=(('Male_Adult_11', .50), ('Male_Adult_20', .30), ('Male_Adult_07', .20)), hood=0, lines=0, gloves=0, coat=(.265, .385, .175), legs=(.23, .25, .27), leather=0, sleeves='', hair=(1.05, 1.0, .72),
  gear={'pack': (.17, .19, .21), 'pocket': (.13, .15, .17), 'strap': (.11, .115, .12), 'metal': (.55, .57, .58), 'glow': (.95, .10, .05), 'hair': (.46, .40, .24), 'pad': (.30, .33, .36), 'gun': (.30, .52, .48), 'boot': (.15, .15, .16)})}
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); lum = lambda c: c @ np.array([.3, .59, .11])
def load(d, G):
    m = max(bodies(next(f for f in glob.glob(d + '/Export/*.fbx') if 'facial' not in f))[0], key=lambda q: len(q['v'])); F = next(iter(m['bones'].values()))[1]
    return m, (np.c_[m['v'], np.ones(len(m['v']))] @ F.T)[:, :3] @ G.T, G @ m['bones']['Bip01 Head'][0][:3, 3]
def heads(m): return np.array(['head' in q for q in m['mats']])[m['mat']]
def raster(uv, val, n):
    """values of three corners -> n x n picture over the map; cover = where a triangle lies"""
    O = np.zeros((n, n, val.shape[2]), 'f4'); C = np.zeros((n, n), bool)
    for t, q in zip(uv * [n, -n] + [0, n], val):
        x0, y0 = np.floor(t.min(0) - 1).astype(int).clip(0, n - 1); x1, y1 = np.ceil(t.max(0) + 1).astype(int).clip(0, n - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); (a, b, c) = t; D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; w = 1 - u - v; e = min(.6, 1.2 / max(np.sqrt(abs(D)), 1)); k = (u > -e) & (v > -e) & (w > -e)
        O[y0:y1 + 1, x0:x1 + 1][k] = (u[..., None] * q[0] + v[..., None] * q[1] + w[..., None] * q[2])[k]; C[y0:y1 + 1, x0:x1 + 1] |= k
    return O, C
def face(src, m, V, G, head, me):
    MIX = me['mix']
    n = 1024; at = np.zeros((n, n, 3), 'f8'); ok = np.ones((n, n), bool)
    for who, w in MIX:
        o, U, h = load(src.rsplit('/', 1)[0] + '/' + who, G); t = o['tri'][heads(o)]; q, c = raster(o['uv'][t], U[o['idx'][t]] - h + head, n); at += w * q; ok &= c
    t = m['tri'][heads(m)].ravel(); i = m['idx'][t]; uv = m['uv'][t]; x, y = (uv[:, 0] * n).astype(int).clip(0, n - 1), ((1 - uv[:, 1]) * n).astype(int).clip(0, n - 1)
    # the rim under the hood and the neck stay where the hood expects them; eyes and mouth (lower left of the map) go with the face
    k = np.where(uv[:, 1] < .38, 1., ss(1., .72, np.hypot((uv[:, 0] - .5) / .27, (uv[:, 1] - .68) / .23))) * ok[y, x]; k = np.where((uv[:, 1] < .38) & (uv[:, 0] > .34), 0, k)
    if not me['hood']: k = np.where((uv[:, 1] < .38) & (uv[:, 0] < .34), 1., ss(.42, .56, uv[:, 1])) * ok[y, x]
    d = np.zeros_like(V); s = np.zeros(len(V)); np.add.at(d, i, k[:, None] * (at[y, x] - V[i])); np.add.at(s, i, 1); d /= np.maximum(s, 1)[:, None]; far = np.linalg.norm(d, axis=1); print('face moved, mm: mean %.1f most %.1f' % (far[i].mean() * 1e3, far.max() * 1e3)); d[far > .03] = 0
    return V + d
def paint(src, m, V, j, SIZE, man):
    MIX = man['mix']; root = src.rsplit('/', 1)[0] + '/'; pic = lambda who, part, kind: np.asarray(Image.open(glob.glob(f'{root}{who}/Textures/*_{part}_{kind}.tga')[0]).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)).astype(float) / 255; me = src.rsplit('/', 1)[1]
    soft = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255
    # head: broad colour of all three, pores and brows of the first
    P = [pic(w, 'head', 'color') for w, _ in MIX]; c = sum(k * soft(p, 5) for p, (_, k) in zip(P, MIX)) + P[0] - soft(P[0], 5); hair = ss(.36, .22, lum(soft(P[0], 2))); v, u = np.mgrid[0:SIZE, 0:SIZE] / SIZE; up = hair * (v < .27); c = c * (1 - up[..., None]) + P[0] * np.array(man['hair']) * up[..., None]
    if not man['hood']: k = ss(1.12, .92, np.hypot((u - .5) / .215, (v - .37) / .20))[..., None] + 0; k = np.maximum(k, ss(.40, .50, v)[..., None]); c = c * k + P[0] * np.where(hair[..., None] > .3, np.array(man['hair']), 1) * (1 - k)
    eye = np.hypot(u - .2632, v - .9318) < .1; c[eye] = P[0][eye]; c = np.clip(c, 0, 1)
    nh = sum(k * pic(w, 'head', 'normal') for w, k in MIX); nh[..., 2] = sum(k * pic(w, 'head', 'specular').max(2) for w, k in MIX)
    # body
    t = m['tri'][~heads(m)]; at, cov = raster(m['uv'][t], V[m['idx'][t]], SIZE); x, y, z = at[..., 0], at[..., 1], abs(at[..., 2]); b = pic(me, 'body', 'color'); nb = pic(me, 'body', 'normal'); g = pic(me, 'body', 'specular').max(2); s = np.where(at[..., 2] > 0, 1, -1)
    ab = lambda n: np.array(j('R ' + n)) * [1, 1, 1]; Sh, El, Wr = ab('UpperArm'), ab('Forearm'), ab('Hand'); ax = (Wr - Sh) / np.linalg.norm(Wr - Sh); q = np.stack([x, y, z], -1); arm = (q - Sh) @ ax; aL = np.linalg.norm(Wr - Sh); off = q - Sh - arm[..., None] * ax; sleeve = cov & (v > .42) & (v < .84) & (abs(u - .5) > .19); wrist = arm - aL
    l = lum(b); pale = (v < .62) | (v > .60); shirt = cov & (l > .23) & (v < .93) & ~((v > .72) & ((u < .30) | (u > .70)) & (abs(u - .5) > .19) & (v > .84)); hand = cov & (v > .835) & ((u < .22) | (u > .78)); shoe = cov & (v > .715) & (((u > .21) & (u < .42)) | ((u > .58) & (u < .79))) & (y < .16); legs = cov & ~hand & ~shoe & ((v < .42) & (abs(u - .5) > .19) | (y < .60)); jacket = cov & ~hand & ~shoe & ~legs
    det = np.clip(l / np.maximum(soft(np.repeat(l[..., None], 3, 2), 40)[..., 0], .05), .55, 1.5); C = b.copy(); C[jacket] = (np.array(man['coat']) * (.25 + .75 * det[..., None] ** 1.6))[jacket]; C[legs] = (np.array(man['legs']) * (.3 + .7 * det[..., None] ** 1.5))[legs]; C[shoe] = np.clip(b * [.75, .72, .70] + .02, 0, 1)[shoe]
    skin = pic('Male_Adult_01', 'body', 'color'); tip = ss(.088, .096, wrist); bare = cov & ~jacket * False if man['gloves'] else jacket & sleeve & (b[..., 0] > .42) & (b[..., 0] - b[..., 2] > .13); C[bare] = b[bare]; tip = tip if man['gloves'] else tip * 0 + 1; C[hand] = (skin * tip[..., None] + np.array([.12, .13, .14]) * (.7 + .5 * lum(skin)[..., None]) * (1 - tip[..., None]))[hand]
    # leather creases: the sleeves of another jacket over his own
    n4 = pic(man['sleeves'], 'body', 'normal') if man['sleeves'] else nb * 0 + .5; sl = (v > .47) & (v < .77) & ((u < .30) | (u > .70)); nb[..., :2] = np.clip(.5 + (nb[..., :2] - .5) * np.where(jacket, 1.5, 1.)[..., None] + np.where(sl & jacket, 1.1, 0.)[..., None] * (n4[..., :2] - .5), 0, 1); g = np.where(jacket, .45 + .3 * g, g)
    # lines of light
    line = lambda d, w: np.clip((w - abs(d)) / .0016 + .5, 0, 1); hem = np.percentile(y[jacket & ~sleeve & (abs(u - .5) < .17)], .5); L = np.zeros((SIZE, SIZE)); mid = np.interp(arm, [0, (El - Sh) @ ax, aL], [Sh[0], El[0], Wr[0]]); up_ = off[..., 1] > .012 + np.interp(arm, [0, (El - Sh) @ ax, aL], [0, (El - Sh - ((El - Sh) @ ax) * ax)[1], 0])
    L = np.maximum(L, (line(x - mid - .011, .0034) + line(x - mid + .011, .0034)) * sleeve * up_ * (wrist < -.045)); body = jacket & ~sleeve & (y < j('Neck')[1]) & (z < Sh[2] - .02); L = np.maximum(L, line(y - hem - .066, .0042) * body); L = np.maximum(L, line(y - j('Neck')[1] - .022 - .25 * np.maximum(x, 0), .0042) * jacket * ~sleeve * (x < .05)); L = np.maximum(L, line(wrist + .040, .0045) * jacket * (z > .3)); L = np.maximum(L, line(at[..., 2], .0035) * body * (x > .03) * (y > hem + .066))
    L = np.clip(L, 0, 1) * jacket * man['lines']
    C = C * (1 - L[..., None]) + np.array([.16, .95, .78]) * L[..., None]; nb[..., :2] = .5 + (nb[..., :2] - .5) * (1 - .8 * L[..., None]); nb[..., 2] = g
    kind = np.zeros((SIZE, SIZE), int) + 1; kind[jacket] = 4 if man['leather'] else 1; kind[bare] = 0; kind[hand] = 5; kind[hand & (tip > .5)] = 0; kind[shoe] = 2; print('hem', hem.round(3), 'line points', int((L > .5).sum()), 'jacket hand shoe legs', jacket.sum(), hand.sum(), shoe.sum(), legs.sum())
    return c, nh, C, nb, L, kind
def tuck(P, W, rig):
    """trousers: narrow in the shaft of the boot, gathered above it"""
    P = P.copy()
    for b, s in ((10, 1), (13, -1)):
        k = W[:, b] > .5; y = P[k, 1]; t = (.50 - y) / .41; ax = np.stack([.012 * (1 - t) - .012 * t, y, s * (rig['hw'] + .02 + .005 * t)], 1); f = .64 + .16 * ss(.12, .17, y) + .20 * ss(.24, .33, y) + .10 * np.exp(-((y - .305) / .035) ** 2); P[k] = ax + (P[k] - ax) * np.stack([f, f * 0 + 1, f], 1)
    return P
# plain colours for the gear: squares in the empty lower right of the head's map
def swatches(c, L, N, SWATCH):
    n = len(c); N[int(.84 * n):, int(.38 * n):, :2] = .5
    for i, (k, v) in enumerate(SWATCH.items()): x = int((.40 + .062 * i) * n); y = int(.86 * n); c[y:y + n // 16, x:x + n // 16] = v; L[y:y + n // 16, x:x + n // 16] = k == 'glow'
    return {k: ((.40 + .062 * i + .031) * .5, .86 + .031) for i, k in enumerate(SWATCH)}
