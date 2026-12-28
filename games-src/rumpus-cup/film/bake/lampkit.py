"""Clay for the lamp look: skin, water, biscuit, paper, and the figures (numbers written by export.js). Shapes and paint box come from ../../../crumb-robbery/film/bake."""
import sys, os, json, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '../../../crumb-robbery/film/bake'))
import bpy, numpy as np, kit as K, mats as M
from mats import G, memo
from kit import Kit, lin, fbm, empty, link

@memo
def clay(col=None, print_=1., gloss=0., sss=.16, k=1., name=''):
    """modelling clay: badly kneaded, dabs of a thumb, a finger print here and there (never twice alike), specks, dust on top, light that goes in at thin edges"""
    g = G('clay' + (col or '') + name); ob = g.tc.outputs['Object']; isl = g.geo.outputs['Random Per Island']
    base = g.X('ShaderNodeAttribute', attribute_name='Col') if col is None else tuple(lin(col)); v = g.X('ShaderNodeVectorMath', {0: ob, 1: g.X('ShaderNodeCombineXYZ', {0: g.math('MULTIPLY', isl, 37.), 1: g.math('MULTIPLY', isl, 71.), 2: g.math('MULTIPLY', isl, 13.)})}, operation='ADD')
    big = g.noise(k=2.1 * k, d=3, vec=v); knead = g.noise((1, 2.6, 1), 3.2 * k, 3, 1.6, vec=v)
    if col is None: dark = g.mix(1., base, (.70, .62, .66), 'MULTIPLY'); lite = g.mix(.16, base, (1, .93, .82))
    else: c = lin(col); dark = tuple(c * (.70, .62, .66)); lite = tuple(c * .84 + np.array((1, .93, .82)) * .16)
    b = g.mix(g.ramp(knead, .30, .70), dark, g.mix(g.ramp(big, .45, .8), base, lite))
    # dabs: soft flat places pushed one over the other
    da = g.noise(k=3.1 * k, d=1, dist=.9, vec=v); d1 = g.math('ABSOLUTE', g.math('SUBTRACT', g.ramp(da, .25, .75), .5))
    fine = g.noise(k=34 * k, d=2, rough=.62, vec=v); mid = g.noise(k=9 * k, d=2, vec=v)
    # finger prints: a cell of a coarse pattern carries one, most do not; the ridges are rings round a point beside the middle, bent by noise
    vo = g.t.nodes.new('ShaderNodeTexVoronoi'); g.t.links.new(v, vo.inputs['Vector']); vo.inputs['Scale'].default_value = 2.1 * k; vo.inputs['Randomness'].default_value = .8
    pick = g.math('GREATER_THAN', g.X('ShaderNodeSeparateColor', {0: vo.outputs['Color']}), .74); near = g.math('MULTIPLY', pick, g.ramp(vo.outputs['Distance'], .30, .20))
    r = g.math('ADD', g.math('MULTIPLY', vo.outputs['Distance'], 88.), g.math('MULTIPLY', mid, 9.)); ridge = g.math('MULTIPLY', g.math('SINE', r), near)
    speck = g.ramp(g.noise(k=26 * k, d=0, vec=v), .735, .76)
    b = g.mix(g.math('MULTIPLY', speck, .55), b, (.10, .06, .05)); po = g.geo.outputs['Pointiness']
    b = g.mix(g.ramp(po, .49, .40, 0, .45), b, dark); b = g.mix(g.ramp(g.ao(.11), .15, .8, .62, 0), b, g.mix(1., dark, (.45, .34, .36), 'MULTIPLY') if col is None else tuple(lin(col) * (.32, .22, .24)))
    b = g.mix(g.math('MULTIPLY', g.up(), g.ramp(mid, .35, .75, .02, .16)), b, (.55, .47, .38))
    h = g.math('ADD', g.math('MULTIPLY', d1, .75), g.math('ADD', g.math('MULTIPLY', fine, .16), g.math('ADD', g.math('MULTIPLY', mid, .30), g.math('ADD', g.math('MULTIPLY', ridge, .045 * print_), g.math('ADD', g.math('MULTIPLY', near, -.10 * print_), g.math('MULTIPLY', speck, .10))))))
    ro = g.math('ADD', g.ramp(big, .25, .75, .44 - gloss * .2, .66 - gloss * .2), g.math('MULTIPLY', near, -.10))
    return g.done(g.bsdf(b, ro, 0., g.bump(h, .55, .055 / k), Subsurface_Weight=sss, Subsurface_Radius=(1., .42, .26), Subsurface_Scale=.07, Coat_Weight=.10 + gloss, Coat_Roughness=.28, Specular_IOR_Level=.42))
@memo
def eyeclay():   # hard, wiped clean, a little shine
    g = G('eyeclay'); c = g.X('ShaderNodeAttribute', attribute_name='Col'); n = g.noise(k=11, d=4); return g.done(g.bsdf(g.mix(g.ramp(n, .4, .8, 0, .16), c, (.62, .50, .36)), g.ramp(n, .3, .7, .16, .32), 0., g.bump(n, .12, .02), Subsurface_Weight=.12, Subsurface_Radius=(1, .5, .35), Subsurface_Scale=.05, Coat_Weight=.7, Coat_Roughness=.07))
@memo
def water():
    """a film of blue clay smeared over glass, strand by strand, with a wet varnish on it"""
    g = G('water'); c = g.X('ShaderNodeAttribute', attribute_name='Col'); st = g.noise((.6, 1, 7), 3.2, 5, .8); sm = g.noise((.35, 1, 2.2), 1.3, 4, 1.4); fine = g.noise(k=22, d=5, rough=.6)
    b = g.mix(g.ramp(st, .32, .68), g.mix(1., c, (.62, .66, .78), 'MULTIPLY'), g.mix(.14, c, (.75, .93, 1.))); b = g.mix(g.ramp(g.noise(k=24, d=2), .75, .77, 0, .5), b, (.55, .72, .8))
    return g.done(g.bsdf(b, g.ramp(sm, .35, .7,   .42, .62), 0., g.bump(g.math('ADD', g.math('MULTIPLY', st, .7), g.math('MULTIPLY', fine, .12)), .5, .05), Subsurface_Weight=.22, Subsurface_Radius=(.35, .7, 1.), Subsurface_Scale=.10, Coat_Weight=.26, Coat_Roughness=.2))
@memo
def biscuit(col='#c98a43', cho=0):
    g = G('biscuit' + col); n = g.noise(k=7, d=8, rough=.7); c = lin(col); b = g.mix(g.ramp(n, .3, .7), tuple(c * .55), tuple(np.minimum(c * 1.25, 1))); b = g.mix(g.ramp(g.geo.outputs['Pointiness'], .505, .56, 0, .55), b, tuple(c * (.45, .33, .22))); return g.done(g.bsdf(b, .82 if not cho else .38, 0., g.bump(g.math('ADD', n, g.math('MULTIPLY', g.noise(k=40, d=3), .4)), .7, .045), Subsurface_Weight=.08, Subsurface_Scale=.05))
@memo
def cut(col):   # coloured paper, cut with scissors; light comes through
    g = G('cut' + col); c = tuple(lin(col)); n = g.noise(k=30, d=5, rough=.7); b = g.mix(g.ramp(n, .3, .7), tuple(lin(col) * .8), c); s = g.bsdf(b, .9, 0., g.bump(n, .25, .01)); return g.done(g.X('ShaderNodeMixShader', {0: .35, 1: s, 2: g.X('ShaderNodeBsdfTranslucent', {0: b})}))

def mesh(name, d, mat, parent=None):
    p = np.array(d['p'], np.float32).reshape(-1, 3); f = np.array(d['i'], np.int32).reshape(-1, 3); me = bpy.data.meshes.new(name); me.from_pydata(p.tolist(), [], f.tolist()); c = np.ones((len(p), 4), np.float32); c[:, :3] = np.clip(np.array(d['c']).reshape(-1, 3), 0, 1)
    me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel()); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); o = bpy.data.objects.new(name, me); link(o, parent)
    return o
class Fig:
    """a clay figure: stand (place, turn) > lean (tilt round the feet) > squash (keeps its volume) > body, arms, extra, eyes"""
    def __init__(s, id, geo):
        d = json.load(open(f'{geo}/{id}.json')); s.id = id; s.d = d; m = clay(); s.root = empty(); s.lean = empty((0, 0, 0), s.root); s.sq = empty((0, 0, 0), s.lean); s.objs = []
        def add(x, par, mt=m): o = mesh(id, x, mt, par); s.objs.append(o); return o
        s.bodyo = add(d['body'], s.sq); s.arms = []; a = d['at']['arms']
        for i in (0, 1): j = empty(((1 if i else -1) * a[0], a[1], a[2]), s.sq); add(d['arms'][i], j); s.arms.append(j)
        s.extra = None
        if d.get('extra'): s.extra = empty(d['at']['extra'], s.arms[1] if d['at']['hand'] else s.sq); add(d['extra'], s.extra)
        s.eyes = []
        for e, q in zip(d['eyes'], d['at']['eyes']): j = empty(q[:3], s.sq); add(e, j, eyeclay()); s.eyes.append(j)
        P = np.concatenate([np.array(d['body']['p']).reshape(-1, 3)] + [np.array(x['p']).reshape(-1, 3) + ((1 if i else -1) * a[0], a[1], a[2]) for i, x in enumerate(d['arms'])]); s.low = float(P[:, 1].min()); s.top = float(P[:, 1].max()); s.mid = float(P[:, 1].max() + P[:, 1].min()) / 2
    def pose(s, x=0, y=0, z=0, face=0, k=1., sy=1., rx=0, rz=0, fl=0, fr=0, sl=0, sr=0, ep=1., look=0, lid=0, turn=0, ex=0, mid=0, eh=1.):
        s.root.location = (x, y - s.low * k * sy, z); s.root.rotation_euler = (0, face, 0); s.root.scale = (k,) * 3; h = s.mid if mid else 0
        s.lean.location = (0, h, 0); s.lean.rotation_euler = (rx, 0, rz); w = sy ** -.5; s.sq.scale = (w, sy, w); s.sq.location = (0, -h * sy, 0)
        for i, (a, b) in enumerate(((fl, sl), (fr, sr))): s.arms[i].rotation_euler = (-a * .35 - b, 0, (1 if i else -1) * a)
        for i, e in enumerate(s.eyes): e.scale = (ep, ep * eh, ep); e.rotation_euler = (0, look, 0)
        if s.extra: s.extra.location = [q + (ex if i == 1 else 0) for i, q in enumerate(s.d['at']['extra'])]
    def show(s, b):
        for o in s.objs: o.hide_render = not b
