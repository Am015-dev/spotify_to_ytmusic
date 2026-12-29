"""The clothes and faces of WHO for convert.py: a face of his own (one whole head of the library; three mixed point by point gave a mask, only Kai under his hood still has that; every head has the same map), colours after the owner's sheets, lines of light, gloves. Bind pose in metres: x ahead, y up, z his right.
Rucksack, straps, pads, boots and hair come from wear-gear.py (Blender), fitted on this very body."""
import glob, numpy as np
from PIL import Image, ImageFilter
from fbx import bodies
WHO = {
 'kai': dict(mix=(('Male_Adult_01', .46), ('Male_Adult_10', .34), ('Male_Adult_09', .20)), hood=1, lines=1, gloves=1, coat=(.125, .215, .245), legs=(.235, .245, .225), leather=1, sleeves='Male_Adult_04', hair=(.42, .42, .50),
  gear={'pack': (.20, .215, .20), 'pocket': (.155, .175, .175), 'strap': (.10, .105, .105), 'metal': (.55, .57, .58), 'glow': (.16, .95, .78), 'hair': (.060, .050, .052), 'pad': (.17, .19, .20), 'gun': (.10, .11, .12), 'boot': (.135, .12, .11)}),
 # the knife man: green hooded pullover with the hood down, fair spiky hair, band round the brow, goggles at the neck, small pack
 'runner': dict(mix=(('Male_Adult_20', 1.),), hood=0, lines=0, gloves=0, coat=(.215, .305, .150), legs=(.23, .25, .27), leather=0, sleeves='', hair=(1.05, 1.0, .72),
  gear={'pack': (.17, .19, .21), 'pocket': (.13, .15, .17), 'strap': (.11, .115, .12), 'metal': (.55, .57, .58), 'glow': (.95, .10, .05), 'hair': (.46, .40, .24), 'pad': (.30, .33, .36), 'gun': (.30, .52, .48), 'boot': (.15, .15, .16)}, bare=1),
 # the bat man: orange bomber jacket, spotted cap and trousers, high boots, stubble
 'grunt': dict(mix=(('Male_Adult_05', 1.),), hood=0, lines=0, gloves=0, coat=(.52, .215, .02), legs=(.33, .335, .22), leather=1, sleeves='Male_Adult_04', hair=(.45, .40, .36), plain=1, camo=((.20, .215, .13), (.40, .385, .25), (.12, .125, .095)), shoe=(.20, .145, .10),
  gear={'pack': (.33, .335, .22), 'pocket': (.26, .27, .17), 'strap': (.13, .115, .10), 'metal': (.55, .57, .58), 'glow': (.95, .45, .08), 'coat': (.47, .19, .015), 'pad': (.12, .13, .125), 'gun': (.21, .22, .135), 'boot': (.21, .15, .105)}),
 # the gunman: red jacket with a high collar, red scarf over nose and mouth, black spikes, goggles on the brow
 'gunner': dict(mix=(('Male_Adult_10', 1.),), hood=0, lines=2, gloves=1, coat=(.44, .055, .062), crease=.35, fold=1., legs=(.17, .18, .21), leather=1, sleeves='Male_Adult_04', hair=(.45, .45, .50), plain=1, shoe=(.13, .13, .14),
  gear={'pocket': (.15, .15, .17), 'strap': (.12, .12, .13), 'metal': (.60, .60, .62), 'glow': (.95, .16, .62), 'coat': (.40, .040, .048), 'hair': (.040, .038, .045), 'pad': (.115, .12, .14), 'gun': (.20, .46, .50), 'boot': (.14, .14, .15)}),
 # the second gunman: brown leather long coat, red collar and scarf hanging open, full beard, knitted cap
 'gunner2': dict(mix=(('Male_Adult_15', 1.),), hood=0, lines=0, gloves=1, coat=(.33, .285, .235), crease=.5, fold=1., legs=(.21, .19, .165), leather=1, sleeves='Male_Adult_04', hair=(.6, .6, .6), plain=1, shoe=(.13, .13, .14), wide=1.05,
  gear={'pocket': (.15, .15, .17), 'strap': (.20, .17, .13), 'metal': (.60, .60, .62), 'glow': (.95, .16, .10), 'coat': (.56, .17, .14), 'hair': (.040, .038, .045), 'pad': (.31, .27, .22), 'gun': (.20, .46, .50), 'boot': (.14, .14, .15), 'pack': (.52, .13, .11)}),
 # the shield man: blue plates over a padded suit, a closed helmet with a lit slit; broader than the others
 'guard': dict(mix=(('Male_Adult_05', 1.),), hood=0, lines=0, gloves=1, coat=(.085, .09, .105), legs=(.075, .08, .095), leather=0, sleeves='', hair=(.3, .3, .3), plain=1, shoe=(.12, .15, .22), wide=1.13, shut=1,
  gear={'pack': (.12, .20, .40), 'pocket': (.11, .14, .21), 'strap': (.10, .115, .15), 'metal': (.52, .60, .70), 'glow': (.16, .85, 1.), 'pad': (.25, .36, .57), 'gun': (.06, .075, .10), 'boot': (.12, .19, .37), 'helm': (.36, .44, .56)})}
def solid(m): k = np.array([('head' in q) or ('body' in q) for q in m['mats']])[m['mat']]; m['tri'] = m['tri'][k]; m['mat'] = m['mat'][k]; return m   # without lashes and hair cards
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); lum = lambda c: c @ np.array([.3, .59, .11])
def load(d, G):
    m = max(bodies(next(f for f in glob.glob(d + '/Export/*.fbx') if 'facial' not in f))[0], key=lambda q: len(q['v'])); solid(m); F = next(iter(m['bones'].values()))[1]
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
    # the head is small on the phone: the shade of its own shape is painted in, deeper sockets, under the nose, lip, chin and cheekbones
    g2 = lambda x, y, a, b, k: 1 - k * np.exp(-(((abs(u - .5) - x) / a) ** 2 + ((v - y) / b) ** 2)); s2 = g2(.068, .262, .040, .017, .58) * g2(.066, .285, .036, .012, .30) * g2(0, .360, .030, .011, .42) * g2(0, .431, .034, .008, .35) * g2(.105, .385, .030, .050, .30) * g2(0, .565, .130, .035, .45) * g2(.030, .300, .012, .050, .22); c = c * s2[..., None] ** np.array([.9, 1.08, 1.15])
    eye = np.hypot(u - .2632, v - .9318) < .1; c[eye] = P[0][eye]; c = np.clip(c, 0, 1)
    nh = sum(k * pic(w, 'head', 'normal') for w, k in MIX); nh[..., 2] = sum(k * pic(w, 'head', 'specular').max(2) for w, k in MIX)
    # body
    t = m['tri'][~heads(m)]; at, cov = raster(m['uv'][t], V[m['idx'][t]], SIZE); x, y, z = at[..., 0], at[..., 1], abs(at[..., 2]); b = pic(me, 'body', 'color'); nb = pic(me, 'body', 'normal'); g = pic(me, 'body', 'specular').max(2); s = np.where(at[..., 2] > 0, 1, -1)
    ab = lambda n: np.array(j('R ' + n)) * [1, 1, 1]; Sh, El, Wr = ab('UpperArm'), ab('Forearm'), ab('Hand'); ax = (Wr - Sh) / np.linalg.norm(Wr - Sh); q = np.stack([x, y, z], -1); arm = (q - Sh) @ ax; aL = np.linalg.norm(Wr - Sh); off = q - Sh - arm[..., None] * ax; sleeve = cov & (v > .42) & (v < .84) & (abs(u - .5) > .19); wrist = arm - aL
    l = lum(b); pale = (v < .62) | (v > .60); shirt = cov & (l > .23) & (v < .93) & ~((v > .72) & ((u < .30) | (u > .70)) & (abs(u - .5) > .19) & (v > .84)); hand = cov & (v > .835) & ((u < .22) | (u > .78)); shoe = cov & (v > .715) & (((u > .21) & (u < .42)) | ((u > .58) & (u < .79))) & (y < .16); legs = cov & ~hand & ~shoe & ((v < .42) & (abs(u - .5) > .19) | (y < .60)); jacket = cov & ~hand & ~shoe & ~legs
    det = np.clip(l / np.maximum(soft(np.repeat(l[..., None], 3, 2), 9 if man.get('plain') else 40)[..., 0], .05), .55, 1.5); C = b.copy(); C[jacket] = (np.array(man['coat']) * (.25 + .75 * det[..., None] ** 1.6))[jacket]; base = np.array(man['legs']) * np.ones((SIZE, SIZE, 1))
    if 'camo' in man:   # spots of three colours
        rng = np.random.default_rng(3)
        for k, col in enumerate(man['camo']): f = np.asarray(Image.fromarray(rng.standard_normal((SIZE // 28, SIZE // 28)).astype('f4')).resize((SIZE, SIZE), Image.BICUBIC)); base[f > np.quantile(f, .72)] = col
    C[legs] = (base * (.3 + .7 * det[..., None] ** 1.5))[legs]; C[shoe] = (np.array(man['shoe']) * (.4 + .6 * det[..., None]) if 'shoe' in man else np.clip(b * [.75, .72, .70] + .02, 0, 1))[shoe]
    skin = pic('Male_Adult_01', 'body', 'color'); tip = ss(.088, .096, wrist); bare = jacket & False if not man.get('bare') else jacket & sleeve & (b[..., 0] > .42) & (b[..., 0] - b[..., 2] > .13); C[bare] = b[bare]; tip = tip if man['gloves'] else tip * 0 + 1; C[hand] = (skin * tip[..., None] + np.array([.12, .13, .14]) * (.7 + .5 * lum(skin)[..., None]) * (1 - tip[..., None]))[hand]
    # leather creases: the sleeves of another jacket over his own
    n4 = pic(man['sleeves'], 'body', 'normal') if man['sleeves'] else nb * 0 + .5; sl = (v > .47) & (v < .77) & ((u < .30) | (u > .70)); nb[..., :2] = np.clip(.5 + (nb[..., :2] - .5) * np.where(jacket, man.get('fold', 1.5), 1.)[..., None] + np.where(sl & jacket, man.get('crease', 1.1), 0.)[..., None] * (n4[..., :2] - .5), 0, 1); g = np.where(jacket, .45 + .3 * g, g)
    # lines of light
    line = lambda d, w: np.clip((w - abs(d)) / .0016 + .5, 0, 1); hem = np.percentile(y[jacket & ~sleeve & (abs(u - .5) < .17)], .5); L = np.zeros((SIZE, SIZE)); mid = np.interp(arm, [0, (El - Sh) @ ax, aL], [Sh[0], El[0], Wr[0]]); up_ = off[..., 1] > .012 + np.interp(arm, [0, (El - Sh) @ ax, aL], [0, (El - Sh - ((El - Sh) @ ax) * ax)[1], 0])
    L = np.maximum(L, (line(x - mid - .011, .0034) + line(x - mid + .011, .0034)) * sleeve * up_ * (wrist < -.045)); body = jacket & ~sleeve & (y < j('Neck')[1]) & (z < Sh[2] - .02); L = np.maximum(L, line(y - hem - .066, .0042) * body); L = np.maximum(L, line(y - j('Neck')[1] - .022 - .25 * np.maximum(x, 0), .0042) * jacket * ~sleeve * (x < .05)); L = np.maximum(L, line(wrist + .040, .0045) * jacket * (z > .3)); L = np.maximum(L, line(at[..., 2], .0035) * body * (x > .03) * (y > hem + .066))
    L = np.clip(L, 0, 1) * jacket * min(man['lines'], 1)
    C = C * (1 - L[..., None]) + np.array([.16, .95, .78] if man['lines'] < 2 else [.95, .16, .62]) * L[..., None]; nb[..., :2] = .5 + (nb[..., :2] - .5) * (1 - .8 * L[..., None]); nb[..., 2] = g
    kind = np.zeros((SIZE, SIZE), int) + 1; kind[jacket] = 4 if man['leather'] else 1; kind[bare] = 0; kind[hand] = 5; kind[hand & (tip > .5)] = 0; kind[shoe] = 2; print('hem', hem.round(3), 'line points', int((L > .5).sum()), 'jacket hand shoe legs', jacket.sum(), hand.sum(), shoe.sum(), legs.sum())
    return c, nh, C, nb, L, kind
def tuck(P, W, rig):
    """trousers: narrow in the shaft of the boot, gathered above it"""
    P = P.copy()
    for b, s in ((10, 1), (13, -1)):
        k = W[:, b] > .5; y = P[k, 1]; t = (.50 - y) / .41; ax = np.stack([.012 * (1 - t) - .012 * t, y, s * (rig['hw'] + .02 + .005 * t)], 1); f = .64 + .16 * ss(.12, .17, y) + .20 * ss(.24, .33, y) + .10 * np.exp(-((y - .305) / .035) ** 2); P[k] = ax + (P[k] - ax) * np.stack([f, f * 0 + 1, f], 1)
    return P
# the face moves: two ways, as a push of every point, from the library's own bones of the face. e1 effort: brows down, eyes narrow, teeth bared; e2 hurt: jaw drops, eyes shut, brows up in the middle
def looks(m, V, L):
    D = np.zeros((2, len(V), 3)); jaw = L['Bip01 MJaw']; ax = np.array([0, 0, 1.])
    for b, (_, _, ix, w) in m['bones'].items():
        b = b[6:]; s = -1 if b[0] == 'L' and b != 'Lip' else 1; e1 = e2 = None; y, z = V[ix, 1], V[ix, 2]
        if 'InnerEyebrow' in b: e1, e2 = (.002, -.0085, -.004 * s), (.001, .007, -.002 * s)
        elif 'OuterEyebrow' in b: e1, e2 = (0, .001, 0), (0, -.005, 0)
        elif 'MiddleEyebrow' in b: e1, e2 = (.002, -.008, 0), (0, .004, 0)
        elif 'BlinkTop' in b: e1, e2 = (.0005, -.0032, 0), (.001, -.0085, 0)
        elif 'BlinkBottom' in b: e1, e2 = (0, .0015, 0), (0, .0025, 0)
        elif 'MouthCorner' in b: e1, e2 = (-.004, -.001, .008 * s), (-.002, -.006, -.002 * s)
        elif 'MUpperLip' in b or 'Upperlip' in b: e1, e2 = (0, .0055, 0), (0, .0025, 0)
        elif 'Caninus' in b or 'Cheek' in b: e1, e2 = (.001, .004, .001 * s), (0, .003, 0)
        elif 'MouthBottom' in b or 'MBottomLip' in b: e1 = (0, -.0065, 0)
        if e1: D[0, ix] += w[:, None] * np.array(e1) * 1.6
        if e2: D[1, ix] += w[:, None] * np.array(e2)
        if any(q in b for q in ('MJaw', 'MouthBottom', 'MBottomLip', 'MTongue')):   # the jaw turns about its joint
            t = -.34; q = V[ix] - jaw; r = np.stack([q[:, 0] * np.cos(t) - q[:, 1] * np.sin(t), q[:, 0] * np.sin(t) + q[:, 1] * np.cos(t), q[:, 2]], 1) - q; D[1, ix] += w[:, None] * r; D[0, ix] += w[:, None] * r * .14
    print('looks, mm: effort %.1f hurt %.1f' % tuple(np.linalg.norm(D, axis=2).max(1) * 1e3)); return np.clip(np.round(D / .040 * 127), -127, 127)
# plain colours for the gear: squares in the empty lower right of the head's map
def swatches(c, L, N, SWATCH):
    n = len(c); N[int(.84 * n):, int(.38 * n):, :2] = .5
    for i, (k, v) in enumerate(SWATCH.items()): x = int((.40 + .062 * i) * n); y = int(.86 * n); c[y:y + n // 16, x:x + n // 16] = v; L[y:y + n // 16, x:x + n // 16] = k == 'glow'
    return {k: ((.40 + .062 * i + .031) * .5, .86 + .031) for i, k in enumerate(SWATCH)}
