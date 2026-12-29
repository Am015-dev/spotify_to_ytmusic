# used by people.py and plants.py (same names there): one picture without any light -> own colour, cover, direction, dark corners
def shoot(w, h, out, ao=.35, spp=24):
    from PIL import Image
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = spp; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 24; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'Raw'
    sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = ao; vl = sc.view_layers[0]; vl.use_pass_diffuse_color = vl.use_pass_normal = vl.use_pass_ambient_occlusion = vl.use_pass_material_index = True
    r = sc.render.image_settings; r.media_type = 'MULTI_LAYER_IMAGE'; r.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.filepath = out + '.exr'
    r.color_depth = '16'; r.exr_codec = 'ZIP'; bpy.ops.render.render(write_still=True)
    import OpenImageIO as oiio
    im = oiio.ImageInput.open(out + '.exr'); names, px, k = [], [], 0
    while im.seek_subimage(k, 0): s = im.spec(); names += list(s.channelnames); px.append(np.asarray(im.read_image(k, 0, 0, s.nchannels, 'float')).reshape(s.height, s.width, s.nchannels)); k += 1
    px = np.concatenate(px, 2); g = lambda *e: px[..., [next(i for i, n in enumerate(names) if n.lower().endswith(q.lower())) for q in e]]
    a = g('Combined.A'); d = g('DiffCol.R', 'DiffCol.G', 'DiffCol.B') if any('DiffCol' in n for n in names) else g('Diffuse Color.R', 'Diffuse Color.G', 'Diffuse Color.B'); n = g('Normal.X', 'Normal.Y', 'Normal.Z'); o = g('AO.R') if any(q.endswith('AO.R') for q in names) else g('Ambient Occlusion.R'); ix = [q for q in names if 'IndexMA' in q or 'Material Index' in q]; mi = px[..., [names.index(ix[0])]]
    s = np.maximum(a, 1e-3); d = np.clip(d / s, 0, 1); o = np.clip(o / s, 0, 1); n = n / np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6); N2 = np.concatenate([n[..., [0]], n[..., [2]]], 2) * .5 + .5
    r_, g_, b_ = d[..., 0], d[..., 1], d[..., 2]; skin = (r_ > g_ * 1.25) & (g_ > b_ * 1.05) & (r_ > .10) & (r_ < g_ * 3.2); mask = (mi > .5) & ~skin[..., None]
    q = lambda v: (np.clip(v, 0, 1) * 255 + .5).astype('u1')
    Image.fromarray(np.concatenate([q(d ** (1 / 2.2)), q(a)], 2), 'RGBA').save(out + '-c.png'); Image.fromarray(q(np.concatenate([N2, o, mask.astype(float)], 2)), 'RGBA').save(out + '-n.png'); os.remove(out + '.exr')
