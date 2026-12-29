"""<venv with bpy>/python props.py <scan folder> <thing>...   things that stand on the tiles, one picture each (<thing>-prop.webp, 2 x 2 spaces/2, feet at 100,170 of 200), modelled by numbers after our own drawings (src/things.js, src/tiles.js); nothing from a scan or another game"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, kit
from mathutils import Vector
from kit import rot, rnd
W, W2, IR, ST, GO = '#6a4526', '#8a5a34', '#4a4a55', '#8d8984', '#c4933c'
def slab(F, c, s, kind, col, R=None, b=.012):   # a board or a block: centre, size
    x, y, z = [v / 2 for v in s]; F.plate([(-x, -z), (x, -z), (x, z), (-x, z)], 2 * y, kind, kit.lin(col) * rnd.uniform(.75, 1.15), c, R, b, 0, 0, 4)
def coins(F, n, w, h, z0, y0=0):
    for i in range(n): u = rnd.random(); t = rnd.uniform(-1, 1) * (1 - .7 * u); a = rnd.uniform(-1, 1) * (1 - .7 * u); F.ball((t * w, y0 + a * w * .6, z0 + u * h * (1 - .4 * abs(t))), (.052, .052, .009), 'brass', kit.lin(GO) * rnd.uniform(.7, 1.3), rot(rnd.uniform(-35, 35), rnd.uniform(-35, 35)), 16)
def crate(F):
    R = rot(0, 0, 24); F.at = (R, np.zeros(3)); slab(F, (0, 0, .21), (.36, .36, .38), 'wood', '#3a2115')
    for i in range(4):
        z = .055 + i * .105
        for q in (-1, 1): slab(F, (0, q * .19, z), (.4, .025, .095), 'wood', W2); F.at = (R @ rot(0, 0, 90), np.zeros(3)); slab(F, (0, q * .19, z), (.4, .025, .095), 'wood', W2); F.at = (R, np.zeros(3))
        slab(F, (0, -.15 + i * .1, .425), (.42, .094, .025), 'wood', W2)
    for T in (0, 90):
        F.at = (R @ rot(0, 0, T), np.zeros(3))
        for q in (-1, 1):
            for p in (-1, 1): slab(F, (p * .175, q * .212, .215), (.055, .022, .42), 'wood', W); F.studs([(p * .175, q * .226, z) for z in (.06, .37)], .011, 'steel', IR)
            slab(F, (0, q * .21, .215), (.05, .02, .47), 'wood', W, rot(0, 40, 0))
    F.at = None
def barrel(F, x=0, y=0, k=1.0):
    n = 14
    for i in range(n):
        a = i / n * 2 * math.pi; r = lambda z: .165 + .045 * math.sin(z / .5 * math.pi); w = .082
        P = np.array([[[x + k * (r(z) * math.cos(a) - q[0] * math.sin(a) + q[1] * math.cos(a)), y + k * (r(z) * math.sin(a) + q[0] * math.cos(a) + q[1] * math.sin(a)), k * z] for q in ((-w / 2, -.012), (w / 2, -.012), (w / 2 * .85, .012), (-w / 2 * .85, .012))] for z in np.linspace(0, .5, 14)]); F.grid(P, 'wood', kit.lin(W2) * rnd.uniform(.7, 1.2))
    F.ball((x, y, .47 * k), (.16 * k, .16 * k, .012), 'wood', W, None, 40)
    for z in (.07, .17, .34, .44): R = (.165 + .045 * math.sin(z / .5 * math.pi) + .017) * k; F.tube([(x + R * math.cos(a), y + R * math.sin(a), z * k) for a in np.linspace(0, 2 * math.pi, 24)], .009, 'steel', IR, 8, 80, flat=2.4, up=(0, 0, 1))
def chest(F):
    F.at = (rot(0, 0, 14), np.zeros(3))
    for i in range(3): [slab(F, (0, q * .16, .045 + i * .083), (.56, .03, .078), 'wood', W) for q in (-1, 1)]; [slab(F, (q * .27, 0, .045 + i * .083), (.03, .32, .078), 'wood', W) for q in (-1, 1)]
    slab(F, (0, 0, .12), (.5, .28, .2), 'wood', '#3a2115')
    for i in range(7): a = math.radians(-78 + i * 26); slab(F, (0, .165 * math.sin(a), .25 + .165 * math.cos(a)), (.57, .078, .024), 'wood', W2, rot(-math.degrees(a)))
    for q in (-.2, .2): F.tube([(q, .185 * math.sin(a), .25 + .185 * math.cos(a)) for a in np.linspace(-1.57, 1.57, 14)], .011, 'brass', GO, 8, 40, flat=3, up=(1, 0, 0)); slab(F, (q, -.18, .13), (.07, .018, .25), 'brass', GO); F.studs([(q, -.195, z) for z in (.05, .13, .21)], .014)
    slab(F, (0, -.185, .24), (.13, .03, .14), 'brass', GO); F.ball((0, -.203, .245), (.018, .01, .022), 'leather', '#120c08', None, 14); F.at = None
def cart(F):
    F.at = (rot(0, 0, -16), np.zeros(3))
    for q in (-1, 1):
        for i in range(3): slab(F, (0, q * (.17 + .018 * i), .17 + i * .095), (.68 + .07 * i, .025, .09), 'wood', W2, rot(q * 8)); slab(F, (q * (.33 + .035 * i), 0, .17 + i * .095), (.025, .36, .09), 'wood', W2, rot(0, q * 14))
        for x in (-.3, 0, .3): slab(F, (x, q * .215, .27), (.05, .015, .3), 'steel', IR, rot(q * 8)); F.studs([(x, q * .235, z) for z in (.17, .36)], .013, 'steel', IR)
        for x in (-.21, .21): c = (x, q * .235, .1); F.tube([(x + .085 * math.cos(a), q * .235, .1 + .085 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 20)], .018, 'steel', IR, 10, 60); F.ball(c, (.03, .03, .03), 'steel', IR, None, 16); [F.tube([c, (x + .085 * math.cos(a), q * .235, .1 + .085 * math.sin(a))], .009, 'steel', IR, 6, 6) for a in np.arange(5) * 1.2566]
    slab(F, (0, 0, .13), (.66, .34, .03), 'wood', W); F.ball((0, 0, .32), (.36, .18, .1), 'brass', '#8a641f', None, 60, lambda D: D * (1 + .06 * np.sin(D[..., 0:1] * 17) * np.sin(D[..., 1:2] * 13))); coins(F, 170, .34, .2, .37)
    for p in ((.1, -.08, .5), (-.16, -.05, .46)): F.ball(p, .04, 'gem', ('#8a1f30', '#0f8a78')[p[0] < 0], None, 7)
    F.at = None
def gold(F):
    F.ball((0, 0, .02), (.44, .3, .17), 'brass', '#8a641f', None, 70, lambda D: D * (1 + .06 * np.sin(D[..., 0:1] * 17) * np.sin(D[..., 1:2] * 13))); coins(F, 330, .46, .3, .03); F.at = (rot(0, 22), np.array([.17, -.05, .24])); F.loft([(0, .07, .07), (.02, .02, .02), (.1, .017, .017), (.13, .06, .06), (.24, .085, .085)], 'brass', GO, 40, 40); F.at = None; F.ball((-.14, -.17, .15), .042, 'gem', '#8a1f30', None, 7); F.ball((-.3, -.14, .07), .034, 'gem', '#0f8a78', None, 7)
def books(F):
    for i, (c, t) in enumerate((('#5a1c14', 5), ('#1d3358', -9), ('#234a28', 7), ('#5a1c14', -20))): F.at = (rot(0, 0, t), np.array([.01 * (-1) ** i, 0, i * .078])); slab(F, (0, 0, .036), (.33, .23, .05), 'bone', '#b8a67c'); [slab(F, (0, 0, z), (.36, .26, .012), 'leather', c) for z in (.006, .066)]; F.tube([(-.18, -.125, .036), (-.19, 0, .036), (-.18, .125, .036)], .036, 'leather', c, 10, 12); F.at = None
def statue(F):   # a watcher in a hood, hands on the pommel of a sword: one of the old ones, a corner broken off
    S = kit.lin(ST); slab(F, (0, 0, .07), (.56, .44, .14), 'stone', ST, None, .02); slab(F, (0, 0, .17), (.46, .36, .07), 'stone', ST, None, .02)
    F.loft([(.2, .2, .15), (.32, .185, .14), (.5, .16, .12), (.64, .185, .125), (.7, .15, .11), (.75, .07, .07)], 'stone', S, 160, 110, (.13, 8, .62, .22))
    F.loft([(.66, .13, .11), (.76, .115, .12), (.86, .1, .115), (.93, .055, .07, 0, .02), (.955, .01, .012, 0, .03)], 'stone', S, 90, 60, (.05, 6, .95, .7)); F.ball((0, -.095, .81), (.064, .035, .085), 'stone', S * .12, None, 30); F.tube([(.075 * math.sin(a), -.125 - .012 * math.cos(a), .81 + .1 * math.cos(a)) for a in np.linspace(-2.6, 2.6, 20)], .017, 'stone', S, 8, 60); F.ball((0, -.115, .8), (.014, .025, .035), 'stone', S * .45, None, 12)
    for q in (-1, 1): F.sleeve((q * .165, -.01, .66), (q * .2, -.09, .5), (q * .04, -.17, .5), .062, .05, 'stone', S); F.fist((q * .02, -.185, .5 + q * .012), (1, 0, 0), .034, S, 'stone')
    F.plate([(-.026, .47), (.026, .47), (.022, .25), (0, .21), (-.022, .25)], .02, 'stone', S * .9, (0, -.2, 0), None, 0, 0, .012, 5); slab(F, (0, -.2, .465), (.17, .03, .026), 'stone', ST)
def bell(F):
    for q in (-1, 1): slab(F, (q * .48, 0, .52), (.12, .13, 1.04), 'wood', W, None, .02); slab(F, (q * .48, 0, .05), (.2, .3, .1), 'wood', W); slab(F, (q * .37, 0, .86), (.05, .07, .3), 'wood', W2, rot(0, q * 45)); [F.tube([(q * .48 + .075 * math.cos(a), .08 * math.sin(a), z) for a in np.linspace(0, 6.283, 9)], .016, 'steel', IR, 8, 40, flat=2, up=(0, 0, 1)) for z in (.25, .8)]
    slab(F, (0, 0, 1.06), (1.26, .15, .13), 'wood', W2, None, .02); [F.tube([(x, .09 * math.sin(a), 1.02 + .1 * math.cos(a)) for a in np.linspace(0, 6.283, 12)], .02, 'steel', IR, 8, 40, flat=2, up=(1, 0, 0)) for x in (-.07, .07)]
    F.loft([(.3, .33, .33), (.33, .325, .325), (.4, .275, .275), (.55, .225, .225), (.72, .195, .195), (.83, .14, .14), (.88, .04, .04)], 'brass', GO, 120, 100); [F.tube([(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, 6.283, 30)], .012, 'brass', GO, 8, 90) for r, z in ((.315, .345), (.247, .48), (.2, .7))]; F.ball((0, 0, .26), .065, 'steel', IR, None, 24); F.ball((0, 0, .9), .05, 'brass', GO, None, 20)
for name in sys.argv[2:]:
    kit.rnd.seed(sum(map(ord, name))); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.max_bounces = 4; cy.samples = 40; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    mats = [kit.material(k) for k in kit.KINDS]; F = kit.Fig(); globals()[name](F); kit.to_mesh(F, name, mats); kit.bake_mode(mats, 'full')
    def lamp(at, e, col, size): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.color = col; L.size = size; o = bpy.data.objects.new('l', L); o.location = at; o.rotation_euler = (Vector((0, 0, .3)) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    lamp((-1.7, -1.9, 2.3), 105, (1, .74, .5), .6); lamp((1.6, 1.4, 2), 55, (.5, .68, 1), .7); lamp((.3, -3, 1.6), 22, (1, .88, .76), 1.6); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.06, .07, .1, 1)
    el = math.radians(32); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2; o = bpy.data.objects.new('c', c); up = Vector((0, math.sin(el), math.cos(el))); d = Vector((0, -math.cos(el), math.sin(el))); o.location = d * 6 + up * .7; o.rotation_euler = (math.radians(90) - el, 0, 0); sc.collection.objects.link(o); sc.camera = o; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 400; sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.quality = 88; sc.render.filepath = '%s/%s-prop.webp' % (sys.argv[1], name); bpy.ops.render.render(write_still=True); print('done', name)
