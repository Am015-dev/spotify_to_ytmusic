"""try.py tall|wide geo out percent samples fig:pose... : set and figures in one picture, for judging"""
import sys, os, time, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lampkit as L, table as T, bpy; import importlib.util
t = time.time()
def setup(sp, pc):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = sp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = float(os.environ.get('THR', .03)); cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transmission_bounces = 3; cy.transparent_max_bounces = 8; cy.sample_clamp_indirect = 4; cy.blur_glossy = 1.; cy.caustics_reflective = cy.caustics_refractive = False; r.resolution_percentage = pc; r.film_transparent = False; r.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
if __name__ == '__main__':
    which, geo, out, pc, sp = sys.argv[1:6]; L.K.reset(); setup(int(sp), int(pc)); T.build(); T.lens(which)
    for a in sys.argv[6:]: i, q = a.split(':', 1); L.Fig(i, geo).pose(**eval('dict(%s)' % q))
    print('built', round(time.time() - t, 1), flush=True); bpy.context.scene.render.filepath = out; bpy.ops.render.render(write_still=True); import resource; print('done', round(time.time() - t, 1), 'MB', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)
