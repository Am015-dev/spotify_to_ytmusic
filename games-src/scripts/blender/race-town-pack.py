"""<venv>/bin/python race-town-pack.py <outdir of race-town.py> <target 45-race-town-data.js>: the two pictures as webp and the shapes as text, one script file"""
import base64, io, json, sys
from PIL import Image
d, to = sys.argv[1:3]
def b(im, q): f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); print(im.size, len(f.getvalue())); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
col = Image.open(d + '/col.png').convert('RGB'); msk = Image.open(d + '/msk.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)
open(to, 'w').write('/* made by games-src/scripts/blender/race-town.py and race-town-pack.py: our own houses, baked. Not edited by hand */\nFILM.rtownData = { parts: %s,\n  col: "%s",\n  msk: "%s" };\n' % (open(d + '/parts.json').read(), b(col, 80), b(msk, 72)))
