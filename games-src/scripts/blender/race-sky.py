"""Real skies for the hours of the race circuits: four scans (CC0, see overdrive-film/next/SOURCES-race-town.md), the part from the horizon to 60 degrees, turned to script text.
   <venv>/bin/python race-sky.py <folder with the .hdr files> <target 45-race-town-sky.js>     u = where the sun stands in the picture (0..1), k = brightness of 1"""
import base64, io, sys
import bpy, numpy as np
from PIL import Image
d, to = sys.argv[1:3]; TOP = 2.2
HOURS = {'noon': ('kloofendal_48d_partly_cloudy_puresky', 1.0), 'late': ('table_mountain_1_puresky', 1.0), 'morning': ('evening_road_01_puresky', 1.0), 'gold': ('wasteland_clouds_puresky', .9)}
out = []
for name, (f, k) in HOURS.items():
    im = bpy.data.images.load(f'{d}/{f}.hdr'); w, h = im.size; a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[h // 2:h // 2 + h // 3, :, :3]   # from the horizon up
    l = a @ np.array([.3, .59, .11], 'f4'); y, x = np.unravel_index(np.argmax(l), l.shape); a = a * (.34 * k / np.median(l)); a = a / (1 + np.maximum(a.max(-1, keepdims=True) - 1.1, 0) / 1.4)   # the sun and white rims bend softly to the top
    s = np.clip(a / TOP, 0, 1); s = np.where(s < .0031308, s * 12.92, 1.055 * np.maximum(s, 1e-6) ** (1 / 2.4) - .055); p = Image.fromarray((s[::-1] * 255 + .5).astype('uint8')).resize((3072, 512), Image.LANCZOS)
    b = io.BytesIO(); p.save(b, 'WEBP', quality=74, method=6); p.save(f'{d}/{name}.jpg', quality=85); print(name, len(b.getvalue()), 'sun', round(x / w, 3), 'height', round(y / h * 180, 1)); out.append(f' {name}: {{ u: {x / w:.4f}, p: "data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" }}')
open(to, 'w').write('/* made by games-src/scripts/blender/race-sky.py: real skies, CC0, SOURCES-race-town.md. Not edited by hand */\nFILM.rtownSky = { top: %s,\n%s };\n' % (TOP, ',\n'.join(out)))
