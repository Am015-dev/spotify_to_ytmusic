"""<venv with bpy>/python make.py <figure> <work folder> [look|all]     (all = pictures of the poses, colour and shape baked into two textures, mesh; look = one small picture)
Then pack.py puts everything into models/scan. Runs without a graphics card: about a minute for a figure on two cores."""
import sys, os, math, time, random, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, kit, figures
from mathutils import Matrix, Vector
name, out, what = sys.argv[1], sys.argv[2], (sys.argv + ['all'])[3]; os.makedirs(out, exist_ok=True); T0 = time.time(); kit.rnd.seed(sum(map(ord, name))); bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.max_bounces = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
mats = [kit.material(k) for k in kit.KINDS]; F = kit.Fig(); J = figures.ALL[name](F); kit.crumple(F, .84 if name in ('cultist', 'archer', 'brute', 'digger', 'newt', 'fiend', 'chief') else .9 if name in ('fighter', 'cleric', 'paladin', 'rogue', 'wizard') else 1, J['head']); hi = kit.to_mesh(F, 'hi', mats); print(name, 'triangles high', sum(len(p.vertices) - 2 for p in hi.data.polygons), round(time.time() - T0, 1), 's')
MON = name not in ('fighter', 'cleric', 'paladin', 'rogue', 'wizard')
def lamp(kind, at, to, e, col, size): L = bpy.data.lights.new('l', kind); L.energy = e; L.color = col; L.size = size; o = bpy.data.objects.new('l', L); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o
def stage():   # the torch on the upper left in front, the cold crack in the roof behind on the right: as in real3d.js
    lamp('AREA', (-1.9, -2.3, 2.7), (0, 0, .9), 150, (1, .62, .32), .5); lamp('AREA', (1.7, 1.6, 2.4), (0, 0, .9), 120, (.42, .62, 1), .7); lamp('AREA', (1.8, -2.2, .5), (0, 0, .8), 9, (1, .5, .28), 1.6); lamp('AREA', (.2, -3.2, 1.5), (0, 0, 1), 14, (1, .86, .72), 1.5); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .065, .1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.8; o = bpy.data.objects.new('c', c); el = math.radians(9); o.location = (0, -6 * math.cos(el), .95 + 6 * math.sin(el)); o.rotation_euler = (math.radians(90) - el, 0, 0); sc.collection.objects.link(o); sc.camera = o; sc.render.film_transparent = True
def pose(k):   # the joints for the picture of a blow
    V0 = np.vstack(F.V); B = np.concatenate(F.B); V = V0.copy()
    if k == 'strike':
        s = 1 if MON else -1; R = lambda j, a: (np.array(J[j]), kit.rot(0, a)); parts = {}
        arm = R('armR', -38 if MON else 38); wp = R('weapon', (18 if MON else -18) * -1)
        for b in (4, 5):
            m = B == b; P = V0[m]
            if b == 5: P = (P - wp[0]) @ wp[1].T + wp[0]
            V[m] = (P - arm[0]) @ arm[1].T + arm[0]
        m = B == 2; h = np.array(J['head']); V[m] = (V0[m] - h) @ kit.rot(6, s * -5).T + h
    hi.data.vertices.foreach_set('co', V.astype('f4').ravel()); hi.data.update()
stage(); kit.bake_mode(mats, 'full')
if what == 'look': cy.samples = 20; sc.render.resolution_x = 560; sc.render.resolution_y = 560; sc.render.filepath = out + '/' + name + '-look.png'; bpy.ops.render.render(write_still=True); print('look', round(time.time() - T0, 1), 's'); sys.exit()
cy.samples = 40; sc.render.resolution_x = sc.render.resolution_y = 840
for p in ('stand', 'strike') if what != 'bake' else (): pose(p); sc.render.filepath = out + '/%s-%s.png' % (name, p); bpy.ops.render.render(write_still=True)
pose('stand'); print('pictures', round(time.time() - T0, 1), 's')
# the light mesh: the same shape with few triangles, its own sheet of texture
lo = hi.copy(); lo.data = hi.data.copy(); sc.collection.objects.link(lo); tr = sum(len(p.vertices) - 2 for p in lo.data.polygons); bpy.context.view_layer.objects.active = lo; [o.select_set(o == lo) for o in sc.objects]; d = lo.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 16000 / tr); bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.0009, margin_method='FRACTION', area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
S = 1024; m = bpy.data.materials.new('bake'); m.use_nodes = True; lo.data.materials.clear(); lo.data.materials.append(m); lo.data.polygons.foreach_set('material_index', [0] * len(lo.data.polygons)); node = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = node; hi.select_set(True); lo.select_set(True); cy.use_denoising = False; IM = {}
for k, mode, typ, smp in (('c', 'col', 'EMIT', 6), ('o', 'orm', 'EMIT', 6), ('n', 'full', 'NORMAL', 3)):
    im = bpy.data.images.new(k, S, S, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; node.image = im; kit.bake_mode(mats, mode); cy.samples = smp; bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.1, margin=6); a = np.empty(S * S * 4, 'f4'); im.pixels.foreach_get(a); IM[k] = a.reshape(S, S, 4)[::-1, :, :3]
me = lo.data; me.calc_loop_triangles(); nt = len(me.loop_triangles); L = np.empty(nt * 3, 'i4'); me.loop_triangles.foreach_get('loops', L); v = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', v); uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); bo = np.empty(len(me.vertices), 'i4'); me.attributes['bone'].data.foreach_get('value', bo)
row = np.c_[co[v[L]], no[L], uv[L], bo[v[L]]]; K, ix = np.unique(np.round(row, 5), axis=0, return_inverse=True); np.savez_compressed(out + '/' + name + '.npz', v=K, i=ix.reshape(-1), joints=json.dumps({k: list(map(float, q)) for k, q in J.items()}), **IM); print(name, 'triangles', nt, 'points', len(K), 'all', round(time.time() - T0, 1), 's')
