"""Food and china for the breakfast table: everything by code. Shapes and node writer come from crumb-robbery/film/bake (kit, mats)."""
import sys, os, math, random; H0 = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H0, os.path.join(H0, '..', '..', '..', 'crumb-robbery', 'film', 'bake')]
import bpy, numpy as np, kit, mats as M
from kit import Kit, fbm, noise, lin
from mats import G, memo
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TAU = math.tau
def sm(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def font(px):   # Lilita as a ttf beside the frames; PIL cannot read woff2
    p = '/tmp/pd-lilita.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont; f = TTFont(os.path.join(H0, '..', '..', 'art', 'lilita-one.woff2')); f.flavor = None; f.save(p)
    return ImageFont.truetype(p, px)
def stamp(text, n=256, size=200, blur=2):   # white letters on black, as numbers 0..1
    im = Image.new('L', (n, n)); ImageDraw.Draw(im).text((n / 2, n / 2), text, 255, font(size), anchor='mm'); return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)), float) / 255
def pick(im, u, v):   # bilinear, u v in 0..1
    n = im.shape[0] - 1; x, y = np.clip(u, 0, 1) * n, np.clip(v, 0, 1) * n; i, j = x.astype(int).clip(0, n - 1), y.astype(int).clip(0, n - 1); a, b = x - i, y - j
    return (im[j, i] * (1 - a) + im[j, i + 1] * a) * (1 - b) + (im[j + 1, i] * (1 - a) + im[j + 1, i + 1] * a) * b
def skin(name, v, f, mat, col=None, parent=None):   # a mesh with a colour on every point
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(), [], f)
    if col is not None: c = np.ones((len(v), 4)); c[:, :3] = col; me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); return kit.link(bpy.data.objects.new(name, me), parent)
def polar(n, m, close=True):   # faces of m rings with n points each; ring 0 is the middle
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]
    return f + ([tuple(range((m - 1) * n, m * n))[::-1]] if close else [])

# ---- surfaces ----
def wet(g, col, rough, thin, tint, **kw):   # a body that lets sun through: its shadow is coloured light, not black
    b = g.bsdf(col, rough, **kw); lp = g.t.nodes.new('ShaderNodeLightPath'); return g.done(g.X('ShaderNodeMixShader', {0: g.math('MULTIPLY', lp.outputs['Is Shadow Ray'], thin), 1: b, 2: g.X('ShaderNodeBsdfTransparent', {0: tint})}))
@memo
def sauce(col, k=.45):   # jam, syrup, honey: glossy, deep, light inside
    g = G('sauce'); c = lin(col); n = g.noise(k=7, d=4); return wet(g, g.mix(g.ramp(n, .3, .7), tuple(c * .8), tuple(M.np_min(c * 1.25))), .09, .55, tuple(M.np_min(c * 1.6 + .05)), normal=g.bump(n, .12, .03), Transmission_Weight=k, IOR=1.42, Subsurface_Weight=.35, Subsurface_Radius=tuple(M.np_min(c + .1)), Subsurface_Scale=.12, Coat_Weight=.6, Coat_Roughness=.04)
@memo
def pane():   # clear glass without noise: reflections on top of what stands behind
    g = G('pane'); f = g.X('ShaderNodeFresnel', {0: 1.45}); lp = g.t.nodes.new('ShaderNodeLightPath'); f = g.math('MULTIPLY', g.math('ADD', g.math('MULTIPLY', f, .9), .03), g.math('SUBTRACT', 1., lp.outputs['Is Shadow Ray'])); return g.done(g.X('ShaderNodeMixShader', {0: f, 1: g.X('ShaderNodeBsdfTransparent', {0: (.96, .98, .97)}), 2: g.X('ShaderNodeBsdfGlossy', {0: (1, 1, 1), 1: .03})}))
@memo
def china(col='#f3ecdf', speck=.6, rough=.16):   # glazed stoneware with iron specks
    g = G('china'); c = lin(col); n = g.noise(k=2.2, d=4); s = g.ramp(g.noise(k=34, d=2, rough=.4), .70, .74, 0, speck); b = g.mix(g.ramp(n, .3, .7), tuple(c), tuple(c * (.90, .86, .80))); b = g.mix(s, b, (.13, .07, .035)); b = g.mix(g.math('MULTIPLY', g.edge(.03), .5), b, (.35, .19, .09)); return g.done(g.bsdf(b, rough, 0., g.bump(g.noise(k=5, d=2), .08, .03), Coat_Weight=.5, Coat_Roughness=.06))
@memo
def soft(col, sss=.3, rough=.5, coat=0., bump=.15, k=9.):   # butter, cream, dough, fruit flesh
    g = G('soft'); c = lin(col); n = g.noise(k=k, d=5); return g.done(g.bsdf(g.mix(g.ramp(n, .3, .75), tuple(M.np_min(c * 1.06)), tuple(c * (.88, .82, .74))), rough, 0., g.bump(n, bump, .03), Subsurface_Weight=sss, Subsurface_Radius=tuple(M.np_min(c * 1.0 + .05)), Subsurface_Scale=.10, Coat_Weight=coat, Coat_Roughness=.08))
@memo
def bread():
    g = G('bread'); c = g.X('ShaderNodeAttribute', attribute_name='Col'); n = g.noise(k=16, d=7, rough=.72); fine = g.noise(k=48, d=3, rough=.6); c = g.mix(g.ramp(n, .42, .66, 0, .5), c, g.mix(1., c, (.62, .48, .36), 'MULTIPLY')); return g.done(g.bsdf(c, .82, 0., g.bump(g.math('ADD', g.math('MULTIPLY', n, .5), g.math('MULTIPLY', fine, .6)), .40, .018), Subsurface_Weight=.12, Subsurface_Radius=(.5, .25, .1), Subsurface_Scale=.05, Sheen_Weight=.15))
@memo
def linen(base='#475a78', band='#3f516d'):   # dark, one colour: the racers are the bright things (before: '#d6c8ae' with '#2f618c' checks)
    """woven cloth: single threads, crossing bands (where two bands cross it is darkest), slubs"""
    g = G('linen'); X = g.X('ShaderNodeSeparateXYZ', {0: g.tc.outputs['Object']}, out=0); Z = g.X('ShaderNodeSeparateXYZ', {0: g.tc.outputs['Object']}, out=2); K = 150.
    def stripes(v):
        w = g.math('PINGPONG', g.math('ADD', v, 50.4), .9); a = g.ramp(w, .30, .315); b = g.math('MULTIPLY', g.ramp(w, .20, .21), g.ramp(w, .255, .245)); return g.math('MAXIMUM', g.math('MULTIPLY', g.math('SUBTRACT', 1., g.ramp(w, .15, .16)), .9), g.math('MULTIPLY', b, .8))
    sx, sz = g.math('SINE', g.math('MULTIPLY', X, K)), g.math('SINE', g.math('MULTIPLY', Z, K)); over = g.math('MULTIPLY', sx, sz)   # which thread lies on top
    tx, tz = g.noise((70, 1, 1.2), 1, 3), g.noise((1.2, 1, 70), 1, 3); c, b = lin(base), lin(band)
    px, pz = stripes(X), stripes(Z); up = g.ramp(over, -.5, .5); s = g.X('ShaderNodeMix', {0: up, 2: px, 3: pz}); s = g.math('ADD', g.math('MULTIPLY', g.math('ADD', px, pz), .36), g.math('MULTIPLY', s, .25))
    col = g.mix(s, tuple(c), tuple(b)); col = g.mix(g.ramp(g.math('ADD', tx, tz), .85, 1.2, 0, .32), col, g.mix(1., col, (.70, .62, .50), 'MULTIPLY')); col = g.mix(g.ramp(over, -.9, -.2, .30, 0), col, g.mix(1., col, (.45, .40, .36), 'MULTIPLY'))
    h = g.math('ADD', g.math('MULTIPLY', g.math('ABSOLUTE', over), .5), g.math('MULTIPLY', g.math('ADD', tx, tz), .9)); return g.done(g.bsdf(col, .92, 0., g.bump(h, .55, .012), Sheen_Weight=.25, Sheen_Roughness=.4))
@memo
def cake(rim, top, brown, R, H, waffle=False):
    """pancake dough: pale soft waist with pores, both faces browned by the pan: mottled, a pale lace near the edge, dark freckles"""
    g = G('cake'); sep = g.X('ShaderNodeSeparateXYZ', {0: g.tc.outputs['Object']}); nd = sep.node; x, y, z = nd.outputs; r = g.math('DIVIDE', g.math('SQRT', g.math('ADD', g.math('MULTIPLY', x, x), g.math('MULTIPLY', z, z))), R); up = g.math('DIVIDE', g.math('ABSOLUTE', y), H / 2)
    c, t, b = lin(rim), lin(top), lin(brown); n = g.noise(k=3.2, d=6, rough=.62); m = g.noise(k=11, d=6, rough=.7); po = g.ramp(g.X('ShaderNodeTexVoronoi', {'Vector': g.tc.outputs['Object'], 'Scale': 17.}), .06, .22); rr = g.math('ADD', r, g.math('MULTIPLY', g.math('SUBTRACT', n, .5), .22))
    waist = g.mix(g.ramp(m, .35, .7), tuple(M.np_min(c * 1.05 + .02)), tuple(c * (.90, .84, .76))); waist = g.mix(g.math('MULTIPLY', g.math('SUBTRACT', 1., po), .6), waist, tuple(c * .42))
    if waffle: face = g.mix(g.ramp(m, .3, .7), tuple(t), tuple(b)); f = g.ramp(g.noise(k=2.5), .3, .7, .35, .85); col = g.mix(f, waist, face)
    else:
        face = g.mix(g.ramp(n, .42, .60, 0, .75), tuple(M.np_min(t * 1.1)), tuple(b)); face = g.mix(g.ramp(m, .56, .64, 0, .8), face, tuple(b * .40)); face = g.mix(g.math('MULTIPLY', g.ramp(rr, .70, .80), g.ramp(m, .36, .50)), face, tuple(M.np_min((c + (.80, .55, .25)) * .5)))
        col = g.mix(g.math('MULTIPLY', g.ramp(up, .66, .90), g.ramp(rr, 1.02, .90)), waist, face)
    col = g.mix(g.ramp(g.ao(.12), .1, .8, .45, 0), col, tuple(b * .25)); h = g.math('ADD', g.math('MULTIPLY', m, .7), g.math('MULTIPLY', po, .6)); return g.done(g.bsdf(col, .64, 0., g.bump(h, .55, .035), Subsurface_Weight=.30, Subsurface_Radius=tuple(M.np_min(c + .15)), Subsurface_Scale=.10, Sheen_Weight=.1))
@memo
def berry(col='#28306e', bloom='#8d9cd0'):
    g = G('berry'); n = g.noise(k=3.5, d=5); return g.done(g.bsdf(g.mix(g.ramp(n, .35, .7, .08, .62), tuple(lin(col)), tuple(lin(bloom))), g.ramp(n, .3, .7, .25, .55), 0., g.bump(n, .1, .02), Subsurface_Weight=.15, Subsurface_Scale=.05))
@memo
def steel():
    g = G('steel'); s = g.noise((3, 60, 60), 2, 3); return g.done(g.bsdf((.62, .60, .57), g.ramp(s, .3, .7, .14, .26), 1., g.bump(s, .04, .004)))

# ---- things ----
def slice_(x, z, yaw, num, seed, w=1.32, d=1.34, h=.27, parent=None):
    """toast: bread outline, open crumb, golden to burnt, the number burnt in on the side near the lens and always upright"""
    R = np.random.RandomState(seed); n, m = 260, 96; a = np.arange(n) / n * TAU; c, s = np.cos(a), np.sin(a); kind = seed % 4; ex = (4.4, 5.4, 3.7, 4.8)[kind]; e = (np.abs(c) ** ex + np.abs(s) ** ex) ** (-1 / ex); u, v = c * e, s * e
    u = u * (1 + (.055, .02, .075, .04)[kind] * sm(-v, .15, .7) - (.045, .015, .06, .07)[kind] * np.exp(-((v + .02) / .28) ** 2)); v = v * (1 + .05 * np.cos(u * 1.5) * (v < 0)); o = 1 + .030 * noise(np.c_[c * 2, s * 2, 0 * c + seed]) ; ou, ov = u * o * w / 2, v * o * d / 2
    t = np.r_[np.linspace(0, .93, 78), np.linspace(.945, 1, 6), np.ones(8), np.linspace(.985, .9, 4)]; y = np.r_[np.full(78, h), h - .045 * (np.linspace(.15, 1, 6)) ** 2, np.linspace(h - .07, .05, 8), np.linspace(.03, 0, 4)]
    U, V = (t[:, None] * ou).ravel(), (t[:, None] * ov).ravel(); T = np.repeat(t, n); Y = np.repeat(y, n); top = (np.arange(m * n) < 84 * n); side = ~top; bulge = np.repeat(np.r_[np.zeros(84), .022 * np.sin(np.linspace(0, math.pi, 8)), np.zeros(4)], n); U *= 1 + bulge; V *= 1 + bulge
    p = np.c_[U, V, 0 * U + seed * 3.1]; big, mid = fbm(p * 1.6, 4), fbm(p * 5, 5); cell = noise(p * 13) + .7 * noise(p * 29); pore = sm(cell, .34, .72); Y = Y + top * (.012 * mid - .028 * pore * sm(1 - T, .02, .12) + .02 * big)
    q = math.cos(yaw), math.sin(yaw); wx, wz = U * q[0] + V * q[1], -U * q[1] + V * q[0]   # as it lies on the table
    brown = np.clip((.30, .52, .40, .20)[(seed * 7) % 4] + 1.05 * big + .30 * mid + .30 * (R.rand() - .5) * (U + V * R.choice((-1, 1))) + .62 * sm(T, .74, .99) - .28 * R.rand(), 0, 1.25); C = [lin(k) for k in ('#f6d28c', '#e2a044', '#a8581a', '#38170a')]; col = C[0] + (C[1] - C[0]) * sm(brown, .0, .40)[:, None]; col = col + (C[2] - col) * sm(brown, .42, .86)[:, None]; col = col + (C[3] - col) * (.85 * sm(brown, .86, 1.2))[:, None]
    col = np.where(top[:, None], col, (lin('#96561f') * (1 - sm(mid, -.2, .5))[:, None] + lin('#55290d') * sm(mid, -.2, .5)[:, None])); col = col * (1 - .28 * pore * top)[:, None] * np.array((.62, .61, .66))   # quieter than the racers
    if num:
        S, Q, N0 = .80, 1.0, .41; k = pick(stamp(str(num), size=170 if num > 9 else 200, blur=1.5), (wx + S / 2) / S, (wz - N0 + Q / 2) / Q) * top * ((np.abs(wx) < S / 2) & (np.abs(wz - N0) < Q / 2)); k = np.clip(k * 1.15 - .12 * sm(mid, .1, .5), 0, 1); col = col + (lin('#1c0903') - col) * (k * .98)[:, None]; Y = Y - .014 * k
    ob = skin('toast', np.c_[wx + x, Y, wz + z], polar(n, m), bread(), col, parent); return ob
def cloth(x0, x1, z0, z1, calm, seed=3, n=620, m=560):
    """linen laid by hand: pressed creases, wrinkles that die out where things stand (calm: x, z, rx, rz)"""
    X, Z = np.meshgrid(np.linspace(x0, x1, n), np.linspace(z0, z1, m)); X, Z = X.ravel(), Z.ravel(); p = np.c_[X * .33, Z * .42, 0 * X + seed]; wx = X + 1.1 * fbm(p, 3); wz = Z + 1.1 * fbm(p + 9, 3)
    f = np.maximum(0, fbm(np.c_[wx * .20 + wz * .30, wz * .13 - wx * .12, 0 * X + seed], 3, True) - .30) ** 1.4 * 1.3 + np.maximum(0, fbm(np.c_[wz * .42 - wx * .16, wx * .15, 0 * X + 7], 3, True) - .30) * .30; k = np.ones_like(X)
    for cx, cz, rx, rz in calm: k *= .12 + .88 * sm(np.hypot((X - cx) / rx, (Z - cz) / rz), .92, 1.35)
    cr = sum(.05 * np.exp(-((X - c + .03 * noise(np.c_[Z, Z * 0, Z * 0 + c])) / .05) ** 2) for c in (x0 + (x1 - x0) * .34, x0 + (x1 - x0) * .67)) + sum(.045 * np.exp(-((Z - c) / .05) ** 2) for c in (z0 + (z1 - z0) * .30, z0 + (z1 - z0) * .72))
    e = np.minimum.reduce([X - x0, x1 - X, Z - z0, z1 - Z]); Y = .012 + f * k * .62 + cr * (.35 + .65 * k) + .010 * noise(np.c_[X * 1.7, Z * 1.7, 0 * X]) + .05 * np.exp(-(e / .10) ** 2) * (.6 + .4 * noise(np.c_[X * 2, Z * 2, 0 * X])); xx = X + .10 * noise(np.c_[Z * .7, 0 * Z, 0 * Z + 1]) * (e < 3); zz = Z + .10 * noise(np.c_[X * .7, 0 * X, 0 * X + 5]) * (e < 3)
    return skin('cloth', np.c_[xx, Y, zz], [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(m - 1) for i in range(n - 1)], linen())
def puddle(k, x, y, z, r, h, mat, seed=0, sx=1, lobes=.2):   # a drop that has run out: thick, round edge
    n, m = 72, 12; a = np.arange(n) / n * TAU; R = r * (1 + lobes * noise(np.c_[np.cos(a) * 1.3 + seed, np.sin(a) * 1.3, 0 * a]) * 2.2); v = []
    for i in range(m): t = i / (m - 1); q = math.sin(t * math.pi / 2) ; v += [(math.cos(b) * R[j] * q * sx, h * math.cos(t * math.pi / 2) ** .55, math.sin(b) * R[j] * q) for j, b in enumerate(a)]
    k.raw(v, polar(n, m), mat, kit.mat4((x, y, z)))
def strawberry(k, x, y, z, s, r=(0, 0, 0), leaf=True):
    A = kit.mat4((x, y, z), r, (s, s, s)); v, f = kit._ico(4); v = v.copy(); yy = v[:, 1]; w = 1 - .42 * sm(-yy, -.2, 1.); v = v * np.c_[w, np.full(len(v), 1.18), w] * (1 + .03 * noise(v * 2 + x))[:, None]; pits = [];
    for i in range(70): h = 1 - 2 * (i + .5) / 70; a = i * 2.39996; q = math.sqrt(1 - h * h); pits.append((q * math.cos(a), h, q * math.sin(a)))
    P = np.array(pits); d = np.sqrt(((kit._ico(4)[0][:, None] - P[None]) ** 2).sum(2)).min(1); v *= (1 - .045 * np.exp(-(d / .05) ** 2))[:, None]; k.raw(v, f, soft('#c8141a', .22, .30, .35, .12, 6), A)
    for h in P:
        if h[1] > .9: continue
        w = 1 - .42 * float(sm(np.array(-h[1]), -.2, 1.)); sv, sf = kit._ico(1); k.raw(sv * (.022, .042, .022) + h * (w, 1.18, w) * .972, sf, soft('#e6bb55', .1, .4), A)
    if leaf:
        for i in range(8):
            a = i / 8 * TAU + .3; L = []; 
            for t in np.linspace(0, 1, 7): q = .62 * t; w = .16 * math.sin(math.pi * min(1, t * .9 + .1)); yy = 1.17 - .30 * t * t + .10 * math.sin(t * 3); L += [(q * math.cos(a) - w * math.sin(a), yy, q * math.sin(a) + w * math.cos(a)), (q * math.cos(a), yy + .03, q * math.sin(a)), (q * math.cos(a) + w * math.sin(a), yy, q * math.sin(a) - w * math.cos(a))]
            k.raw(L, [(3 * j + e, 3 * j + e + 1, 3 * j + e + 4, 3 * j + e + 3) for j in range(6) for e in (0, 1)], soft('#4f8a2a', .3, .5), A)
def blueberry(k, x, y, z, r, tilt=(0, 0, 0), mat=None):
    A = kit.mat4((x, y, z), tilt, (r, r, r)); v, f = kit._ico(4); v = v.copy(); q = np.hypot(v[:, 0], v[:, 2]); top = v[:, 1] > 0; v[:, 1] *= .92; v[:, 1] -= top * .30 * np.exp(-(q / .26) ** 2); a = np.arctan2(v[:, 2], v[:, 0]); v[:, 1] += top * .10 * np.exp(-((q - .36) / .07) ** 2) * (.6 + .4 * np.cos(a * 5)); k.raw(v, f, mat or berry(), A)
def swirl(k, x, y, z, r, h, mat, r0=(0, 0, 0), turns=3.2):   # whipped cream from a star nozzle
    n = 40; m = 90; v = []
    for i in range(m):
        t = i / (m - 1); R = r * (1 - t) ** .8 * .62; rr = r * (.46 * (1 - t) ** .7 + .03); a = t * turns * TAU; c = np.array((math.cos(a) * R, h * t ** .9, math.sin(a) * R)); o = np.array((math.cos(a), 0, math.sin(a)))
        for j in range(n): b = j / n * TAU; q = rr * (1 + .16 * math.cos(b * 7 + a * .8)); v.append(c + o * q * math.cos(b) + np.array((0, 1, 0)) * q * math.sin(b))
    k.raw(v, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(m - 1) for j in range(n)] + [tuple(range((m - 1) * n, m * n))], mat, kit.mat4((x, y, z), r0))
def crumbs(k, n, spot, seed=1, s=(.012, .05)):
    R = random.Random(seed); ms = [soft('#c8893c', .1, .9, bump=.5), soft('#e6b867', .1, .9, bump=.5), soft('#7d451a', .1, .9, bump=.5)]
    for _ in range(n): x, z, y = spot(R); q = s[0] + (s[1] - s[0]) * R.random() ** 2.6; k.lump(x, y + q * .5, z, q * R.uniform(.8, 1.5), q * .8, q, R.choice(ms), .5, 1, 2.2, R.random() * 9)
