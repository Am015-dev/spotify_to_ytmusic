"""<venv>/bin/python race-town-pack.py <outdir of race-town.py> <target 45-race-town-data.js> <clouds.png> <asphalt scan.jpg>: all pictures as webp and the shapes as text, one script file. The scan: see SOURCES.md beside the target"""
import base64, io, json, sys
from PIL import Image
from PIL import ImageFilter, ImageChops
d, to, clo, asp = (sys.argv[1:] + [None, None])[:4]   # without the last two: clouds and scan stay as they are in the target
def b(im, q): f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); print(im.size, len(f.getvalue())); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
small = lambda f, n, c: Image.open(d + f).convert('RGB').getchannel(c).resize((n, n), Image.LANCZOS).convert('RGB'); col = Image.open(d + '/col.png').convert('RGB').resize((1536, 1536), Image.LANCZOS); dep = small('/dep.png', 1024, 0); msk = small('/msk.png', 1024, 2)   # the slope of each brick is no longer kept: the shader takes it from the light and dark of the picture
if not clo:
    import re
    t = open(to).read(); new = {'col': b(col, 42), 'msk': b(msk, 34), 'dep': b(dep, 50)}; t = re.sub(r'parts: .*,\n  col:', lambda _: 'parts: ' + open(d + '/parts.json').read() + ',\n  col:', t)
    for k, v in new.items(): t = re.sub(r'  %s: "[^"]*"' % k, lambda _: '  %s: "%s"' % (k, v), t)
    open(to, 'w').write(t); sys.exit()
g = Image.open(asp).convert('L').resize((512, 512), Image.LANCZOS); w = Image.new('L', (1536, 1536)); [w.paste(g, (x * 512, y * 512)) for x in range(3) for y in range(3)]   # only the grain: what is lighter or darker than 60 pixels around it, twice as strong, grey
import numpy as np
q = np.asarray(g, float) - np.asarray(w.filter(ImageFilter.GaussianBlur(60)).crop((512, 512, 1024, 1024)), float); scan = Image.fromarray(np.clip(128 + q * 52 / q.std(), 0, 255).astype('uint8')).resize((256, 256), Image.LANCZOS).convert('RGB'); c = np.asarray(Image.open(clo).convert('RGB'), float) / 255; bl = lambda a, r: np.asarray(Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)), float) / 255
c0, w = c, c[..., 2]; m = np.stack([bl(c[..., i] * w, 5) / np.maximum(bl(w, 5), .02) for i in (0, 1)], -1); a = bl(w, 3.2) * .55 + np.minimum(w, bl(w, 7) * 1.25) * .45   # light and shade run on past the rim, the rim itself is soft: before, single dots stood round every cloud
cloud = Image.fromarray((np.clip(np.stack([c0[..., 0] * w + m[..., 0] * (1 - w), c0[..., 1] * w + m[..., 1] * (1 - w), a], -1), 0, 1) * 255).astype('uint8'))
open(to, 'w').write('/* made by games-src/scripts/blender/race-town.py and race-town-pack.py: our own houses, baked. Not edited by hand */\nFILM.rtownData = { parts: %s,\n  col: "%s",\n  msk: "%s",\n  dep: "%s",\n  cloud: "%s",\n  scan: "%s" };\n' % (open(d + '/parts.json').read(), b(col, 42), b(msk, 34), b(dep, 50), b(cloud, 60), b(scan, 50)))
