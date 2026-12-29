"""<venv>/bin/python race-town-pack.py <outdir of race-town.py> <target 45-race-town-data.js> <clouds.png> <asphalt scan.jpg>: all pictures as webp and the shapes as text, one script file. The scan: see SOURCES.md beside the target"""
import base64, io, json, sys
from PIL import Image
from PIL import ImageFilter, ImageChops
d, to, clo, asp = sys.argv[1:5]
def b(im, q): f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); print(im.size, len(f.getvalue())); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
col = Image.open(d + '/col.png').convert('RGB'); msk = Image.open(d + '/msk.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)
g = Image.open(asp).convert('L').resize((512, 512), Image.LANCZOS); w = Image.new('L', (1536, 1536)); [w.paste(g, (x * 512, y * 512)) for x in range(3) for y in range(3)]   # only the grain: what is lighter or darker than 60 pixels around it, twice as strong, grey
import numpy as np
q = np.asarray(g, float) - np.asarray(w.filter(ImageFilter.GaussianBlur(60)).crop((512, 512, 1024, 1024)), float); scan = Image.fromarray(np.clip(128 + q * 52 / q.std(), 0, 255).astype('uint8')).convert('RGB'); cloud = Image.open(clo).convert('RGB')
open(to, 'w').write('/* made by games-src/scripts/blender/race-town.py and race-town-pack.py: our own houses, baked. Not edited by hand */\nFILM.rtownData = { parts: %s,\n  col: "%s",\n  msk: "%s",\n  cloud: "%s",\n  scan: "%s" };\n' % (open(d + '/parts.json').read(), b(col, 80), b(msk, 72), b(cloud, 84), b(scan, 62)))
