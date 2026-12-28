"""Paint box: everything is procedural, nothing is loaded."""
import bpy
from kit import lin
class G:
    """tiny node writer: g.X('ShaderNodeMath', {0: a, 1: b}, operation='ADD') -> output socket"""
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.o = s.t.nodes.new('ShaderNodeOutputMaterial'); s.tc = s.t.nodes.new('ShaderNodeTexCoord'); s.geo = s.t.nodes.new('ShaderNodeNewGeometry')
    def X(s, typ, ins={}, out=0, **kw):
        n = s.t.nodes.new(typ)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in ins.items():
            i = n.inputs[k]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            elif i.type == 'RGBA' and len(v) == 3: i.default_value = (*v, 1)
            else: i.default_value = v
        return n.outputs[out]
    def math(s, op, a, b=0., c=0.): return s.X('ShaderNodeMath', {0: a, 1: b, 2: c}, operation=op)
    def ramp(s, v, a, b, lo=0., hi=1.): return s.X('ShaderNodeMapRange', {'Value': v, 'From Min': a, 'From Max': b, 'To Min': lo, 'To Max': hi}, interpolation_type='SMOOTHSTEP')
    def noise(s, scale=(1, 1, 1), k=4., d=4., dist=0., rough=.55, vec=None): return s.X('ShaderNodeTexNoise', {'Vector': s.X('ShaderNodeMapping', {'Vector': vec or s.tc.outputs['Object'], 'Scale': scale}), 'Scale': k, 'Detail': d, 'Distortion': dist, 'Roughness': rough})
    def mix(s, f, a, b, mode='MIX'): return s.X('ShaderNodeMix', {0: f, 6: a, 7: b}, out=2, data_type='RGBA', blend_type=mode)
    def done(s, sh): s.t.links.new(sh, s.o.inputs[0]); return s.m
    def bsdf(s, col, rough, metal=0., normal=None, **kw):
        i = {'Base Color': col, 'Roughness': rough, 'Metallic': metal, **{k.replace('_', ' '): v for k, v in kw.items()}}
        if normal is not None: i['Normal'] = normal
        return s.X('ShaderNodeBsdfPrincipled', i)
    def bump(s, h, k=.3, d=.01, n=None):
        i = {'Height': h, 'Strength': k, 'Distance': d}
        if n is not None: i['Normal'] = n
        return s.X('ShaderNodeBump', i)
    def edge(s, r=.03):   # where a sharp edge is: the paint goes there first
        b = s.X('ShaderNodeBevel', {'Radius': r}, samples=3); d = s.X('ShaderNodeVectorMath', {0: b, 1: s.geo.outputs['Normal']}, out=1, operation='DOT_PRODUCT'); return s.ramp(d, .985, .90)
    def ao(s, d=.16): return s.X('ShaderNodeAmbientOcclusion', {'Distance': d}, out=1, samples=3)
    def up(s): return s.ramp(s.X('ShaderNodeSeparateXYZ', {0: s.geo.outputs['Normal']}, out=2), .55, .95)
DUST = (.30, .25, .19)
_m = {}
def memo(f):
    def w(*a, **k):
        key = (f.__name__, a, tuple(sorted(k.items())))
        if key not in _m: _m[key] = f(*a, **k)
        return _m[key]
    return w
@memo
def paint(col, rough=.34, wear=1., dust=.5, brush=1., under='#8d7a55'):
    """enamel put on tin by hand: uneven, chipped at the edges, dark in the corners, dust on top"""
    g = G('paint' + col); c = lin(col); big = g.noise(k=2.3); br = g.noise((3, 22, 22), 3, 3, .4)
    base = g.mix(g.ramp(big, .3, .7), tuple(c * .72), tuple(c * 1.12)); base = g.mix(g.ramp(br, .35, .75), base, tuple(c * .85 + .015))
    base = g.mix(g.ramp(g.ao(), .25, .95), tuple(c * .16 + .004), base)
    chip = g.math('MULTIPLY', g.edge(.028), g.ramp(g.noise(k=14, d=6, rough=.7), .56 - .06 * wear, .60 - .05 * wear)); spots = g.ramp(g.noise(k=9, d=8, rough=.72), .735 - .02 * wear, .745 - .02 * wear); chip = g.math('MAXIMUM', chip, spots)
    base = g.mix(chip, base, tuple(lin(under))); du = g.math('MULTIPLY', g.up(), g.ramp(g.noise(k=5, d=6), .3, .75, .25 * dust, dust)); base = g.mix(du, base, DUST)
    h = g.math('SUBTRACT', g.math('MULTIPLY', br, .5 * brush), g.math('MULTIPLY', chip, .8)); ro = g.math('ADD', g.math('MULTIPLY', du, .5), g.ramp(big, .2, .8, rough * .75, rough * 1.35))
    return g.done(g.bsdf(base, ro, g.math('MULTIPLY', chip, .7), g.bump(h, .5, .012, g.X('ShaderNodeBevel', {'Radius': .012}, samples=2))))
@memo
def brass(col='#c08a34', rough=.3):
    g = G('brass'); c = lin(col); n = g.noise(k=6, d=6); scr = g.noise((60, 4, 25), 3, 2)
    base = g.mix(g.ramp(g.ao(.1), .2, .9), tuple(c * .12), g.mix(g.ramp(n, .4, .7), tuple(c), tuple(c * (.42, .36, .3)))); base = g.mix(g.math('MULTIPLY', g.up(), .3), base, DUST)
    return g.done(g.bsdf(base, g.ramp(n, .35, .7, rough, .62), .95, g.bump(scr, .25, .006)))
@memo
def iron(col='#23242a', rust=.5):
    g = G('iron'); n = g.noise(k=7, d=7, rough=.65); c = lin(col); base = g.mix(g.math('MULTIPLY', g.ramp(n, .47, .66), rust), tuple(c), (.16, .062, .025)); base = g.mix(g.math('MULTIPLY', g.edge(.02), .55), base, (.32, .31, .30)); base = g.mix(g.math('MULTIPLY', g.up(), .45), base, DUST)
    return g.done(g.bsdf(base, g.ramp(n, .4, .7, .42, .8), g.ramp(n, .45, .6, .6, .05), g.bump(n, .3, .01)))
@memo
def wood(col, axis='x', rough=.55, k=1., wear=.5, dust=.35, coat=0.):
    g = G('wood' + col); c = lin(col); s = (.6, 9, 9) if axis == 'x' else (9, .6, 9); s = tuple(q * k for q in s)
    ringy = g.noise(s, 1.6, 5, .9); fine = g.noise(tuple(q * 5 for q in s), 2, 3); big = g.noise(k=.9 * k)
    base = g.mix(g.ramp(ringy, .36, .64), tuple(c * .42), tuple(c * 1.12)); base = g.mix(g.ramp(fine, .5, .72, 0, .55), base, tuple(c * .28)); base = g.mix(g.ramp(big, .35, .7, 0, .35), base, tuple(c * (.6, .55, .5)))
    base = g.mix(g.ramp(g.ao(), .2, .9), tuple(c * .14), base); base = g.mix(g.math('MULTIPLY', g.edge(.02), wear), base, tuple(np_min(c * 1.7 + .05))); base = g.mix(g.math('MULTIPLY', g.up(), g.ramp(big, .3, .8, dust * .3, dust)), base, DUST)
    return g.done(g.bsdf(base, g.ramp(fine, .3, .8, rough * .8, rough * 1.3), 0., g.bump(g.math('ADD', ringy, g.math('MULTIPLY', fine, .6)), .35, .012), Coat_Weight=coat, Coat_Roughness=.18))
def np_min(c): return [min(1., float(x)) for x in c]
@memo
def plaster(a='#8f8271', b='#4e463e', c='#c9bda6'):
    """plaster rock: dark wash in the cracks, pale dry brush on the edges, strokes of a wide brush"""
    g = G('plaster'); big = g.noise(k=.8, d=5); br = g.noise((2, 14, 5), 1.6, 5, 1.2); po = g.geo.outputs['Pointiness']
    base = g.mix(g.ramp(big, .35, .65), tuple(lin(a)), tuple(lin(a) * (.62, .66, .74))); base = g.mix(g.ramp(br, .5, .68, 0, .55), base, tuple(lin(b)))
    base = g.mix(g.ramp(po, .497, .44), base, tuple(lin(b) * .3)); base = g.mix(g.math('MULTIPLY', g.ramp(po, .508, .56), g.ramp(br, .3, .6, .3, .95)), base, tuple(lin(c))); base = g.mix(g.ramp(g.ao(.4), .1, .8, .85, 0), base, tuple(lin(b) * .2))
    moss = g.math('MULTIPLY', g.up(), g.ramp(g.noise(k=2.1, d=6), .5, .6)); base = g.mix(g.math('MULTIPLY', moss, .8), base, (.05, .075, .018))
    return g.done(g.bsdf(base, .93, 0., g.bump(g.math('ADD', g.noise(k=13, d=8, rough=.7), g.math('MULTIPLY', br, .9)), .55, .03)))
@memo
def earth():
    g = G('earth'); n = g.noise(k=1.2, d=8, rough=.65); base = g.mix(g.ramp(n, .38, .62), (.07, .045, .024), (.075, .078, .022)); return g.done(g.bsdf(base, .97, 0., g.bump(g.noise(k=18, d=6, rough=.7), .7, .03)))
@memo
def flock(cols, trans=.25, rough=.85):   # one of three colours for every blade or crumb
    g = G('flock'); r = g.geo.outputs['Random Per Island']; a, b, c = [tuple(lin(x)) for x in cols]; v = g.X('ShaderNodeObjectInfo', out=5); col = g.mix(g.ramp(r, .3, .5), a, g.mix(g.ramp(r, .6, .85), b, c)); col = g.mix(g.math('MULTIPLY', v, .45), col, (.03, .045, .012), 'MIX')
    return g.done(g.X('ShaderNodeMixShader', {0: trans, 1: g.bsdf(col, rough, Specular_IOR_Level=.2), 2: g.X('ShaderNodeBsdfTranslucent', {0: col})}))
@memo
def stones(cols=('#57524c', '#7d766b', '#39352f')):
    g = G('stones'); r = g.geo.outputs['Random Per Island']; a, b, c = [tuple(lin(x)) for x in cols]; col = g.mix(g.ramp(r, .25, .5), a, g.mix(g.ramp(r, .6, .9), b, c)); col = g.mix(g.ramp(g.noise(k=1.5), .5, .75, 0, .6), col, (.085, .038, .016)); return g.done(g.bsdf(col, .92, 0.))
@memo
def cloth(col, k=40.):
    g = G('cloth'); c = lin(col); n = g.noise(k=k, d=3); col = g.mix(g.ramp(g.ao(.2), .2, .95), tuple(c * .18), g.mix(g.ramp(g.noise(k=5), .3, .7), tuple(c * .75), tuple(np_min(c * 1.15)))); return g.done(g.bsdf(col, .95, 0., g.bump(n, .5, .012), Sheen_Weight=.35))
@memo
def paper(col, warm=.0):   # wallpaper and card: soft, stained, a faint pattern
    g = G('paper'); c = lin(col); st = g.math('SINE', g.math('MULTIPLY', g.X('ShaderNodeSeparateXYZ', {0: g.tc.outputs['Object']}, out=0), 46.)); col = g.mix(g.ramp(st, .2, .5, 0, .16), tuple(c), tuple(c * (.7, .55, .45))); col = g.mix(g.ramp(g.noise(k=3, d=7), .48, .75, 0, .5), col, tuple(c * (.55, .43, .3))); col = g.mix(g.ramp(g.ao(.25), .15, .9), tuple(c * .2), col); return g.done(g.bsdf(col, .85))
@memo
def cream():
    g = G('cream'); n = g.noise(k=8, d=6); c = lin('#d8c7a0'); col = g.mix(g.ramp(n, .5, .72, 0, .7), tuple(c), (.24, .17, .10)); col = g.mix(g.math('MULTIPLY', g.edge(.015), g.ramp(g.noise(k=20), .45, .55)), col, (.17, .11, .06)); return g.done(g.bsdf(col, .6, 0., g.bump(g.noise((30, 3, 30), 3), .3, .01)))
@memo
def glow(col, k):
    g = G('glow'); return g.done(g.X('ShaderNodeEmission', {0: tuple(lin(col)), 1: k}))
@memo
def glass(dust=.35):
    g = G('glass'); n = g.noise(k=4, d=8, rough=.7); d = g.ramp(n, .35, .8, .06, dust); cl = g.X('ShaderNodeMixShader', {0: g.X('ShaderNodeFresnel', {0: 1.45}), 1: g.X('ShaderNodeBsdfTransparent'), 2: g.X('ShaderNodeBsdfGlossy', {0: (1, 1, 1), 1: .06})})
    return g.done(g.X('ShaderNodeMixShader', {0: d, 1: cl, 2: g.bsdf((.42, .36, .27), .9)}))
@memo
def candy(col):
    g = G('candy'); return g.done(g.bsdf(tuple(lin(col)), .14, Transmission_Weight=.55, IOR=1.45, Subsurface_Weight=.0))
@memo
def cookie(col='#b06a2c'):
    g = G('cookie'); n = g.noise(k=22, d=5); c = lin(col); col = g.mix(g.ramp(g.X('ShaderNodeTexVoronoi', {'Vector': g.tc.outputs['Object'], 'Scale': 13.}), .30, .24), g.mix(g.ramp(n, .35, .7), tuple(c * .6), tuple(c * 1.2)), (.022, .009, .004)); return g.done(g.bsdf(col, .8, 0., g.bump(n, .6, .02)))
@memo
def mini():
    """painted figurine: the colour sits on the points; small strokes, a dark wash in the folds, a dry brush on the edges, satin varnish"""
    g = G('mini'); c = g.X('ShaderNodeAttribute', attribute_name='Col'); po = g.geo.outputs['Pointiness']; br = g.noise((26, 9, 26), 1.5, 4, .8); big = g.noise(k=5)
    dark = g.mix(1., c, (.17, .13, .14), 'MULTIPLY'); lite = g.mix(.42, c, (.92, .86, .74)); base = g.mix(g.ramp(br, .35, .68, 0, .2), c, dark); base = g.mix(g.ramp(big, .4, .75, 0, .22), base, lite)
    base = g.mix(g.ramp(po, .494, .43, 0, .6), base, dark); base = g.mix(g.math('MULTIPLY', g.ramp(po, .515, .62, 0, .3), g.ramp(br, .35, .6)), base, lite); base = g.mix(g.ramp(g.ao(.1), .1, .75, .75, 0), base, dark)
    base = g.mix(g.math('MULTIPLY', g.ramp(g.noise(k=16, d=7, rough=.75), .73, .74), .7), base, (.45, .42, .38)); base = g.mix(g.math('MULTIPLY', g.up(), .13), base, DUST)
    return g.done(g.bsdf(base, g.ramp(big, .3, .7, .34, .55), 0., g.bump(br, .35, .01), Coat_Weight=.12, Coat_Roughness=.3))
@memo
def eye():
    g = G('eye'); return g.done(g.bsdf(g.X('ShaderNodeAttribute', attribute_name='Col'), .1, Coat_Weight=1., Coat_Roughness=.04))
