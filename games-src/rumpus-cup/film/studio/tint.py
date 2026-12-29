"""tint.py games/test/rumpus-lamp/lamp: the rival's figures are kneaded from violet clay, on every pose of side 1, so that two geese differ all over and not by the scarf alone.
   Only the hue moves (eyes, teeth and white wool stay white), once: lamp.json keeps "tint": 1 for a sheet that is done. studio.py land brings a sheet back untinted."""
import sys, json
import numpy as np
from PIL import Image
A = sys.argv[1]; J = A + '/lamp.json'; D = json.load(open(J))
def violet(a):   # body: pale lilac over what it was, so that face, arms and hat stay apart; the scarf is violet already and stays deep
    c = a[..., :3].astype(np.float32) / 255; mx, mn = c.max(-1), c.min(-1); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-4), 0); l = c @ np.array([.3, .59, .11], np.float32); scarf = np.clip((c[..., 2] - np.maximum(c[..., 1] * 1.35, c[..., 0] * .95)) / .08, 0, 1)
    p = np.array([.70, .52, .98], np.float32); p = p / (p @ np.array([.3, .59, .11], np.float32)); t = np.clip((l[..., None] ** .86) * p, 0, 1); k = (np.clip((sat - .16) / .22, 0, 1) * .72 * (1 - scarf))[..., None]
    return np.dstack([np.clip(c + (t - c) * k, 0, 1) * 255 + .5, a[..., 3:]]).astype(np.uint8)
for g, s in D['f'].items():
    if s.get('tint'): continue
    f = f'{A}/f-{g}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).copy()
    for n, r in s['p'].items():
        if n.endswith('1'): x, y, w, h = r[:4]; a[y:y + h, x:x + w] = violet(a[y:y + h, x:x + w])
    Image.fromarray(a).save(f, quality=82, alpha_quality=85, method=4); s['tint'] = 1
json.dump(D, open(J, 'w'), separators=(',', ':')); print(len(D['f']), 'figures')
