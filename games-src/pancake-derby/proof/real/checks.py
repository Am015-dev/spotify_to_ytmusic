"""checks.py shots out.jpg: each pass off beside all on, with the measured change (a), the picture in grey (b), a 320x180 crop (c)"""
import sys, numpy as np
from PIL import Image, ImageDraw
S, out = sys.argv[1:3]; NAME = {1: 'film curve and light', 2: 'noise', 3: 'bumps', 4: 'rough and shiny', 5: 'dark corners', 6: 'sun shadow', 7: 'light through', 8: 'mirror', 10: 'rim light', 11: 'fog', 12: 'glow of lamps'}
g = lambda n: Image.open(f'{S}/{n}/turn-402x874.png').convert('RGB'); on = g('on'); A = np.asarray(on, float)[300:1440]; W, H = 268, 583; im = Image.new('RGB', (W * 7, (H + 26) * 2), (18, 18, 18)); d = ImageDraw.Draw(im)
def put(i, p, t): x, y = i % 7 * W, i // 7 * (H + 26); im.paste(p.resize((W - 4, H)), (x, y + 24)); d.text((x + 4, y + 5), t, fill=(255, 255, 255), font_size=14)
put(0, on, 'all on')
for i, n in enumerate(NAME): p = g(n); D = np.abs(np.asarray(p, float)[300:1440] - A).max(2); put(i + 1, p, f'{n} {NAME[n]} off: {(D > 12).mean() * 100:.0f} %'); print(n, NAME[n], 'points changed by more than 12 of 255: %.1f %%' % ((D > 12).mean() * 100))
put(12, on.convert('L').convert('RGB'), 'in grey'); c = on.resize((402, 874), Image.LANCZOS).crop((60, 440, 380, 620)); q = Image.new('RGB', (W, H)); q.paste(c.resize((W, int(W * 180 / 320))), (0, 60)); q.paste(on.resize((402, 874), Image.LANCZOS).crop((0, 440, 320, 620)).resize((W, int(W * 180 / 320))), (0, 260)); put(13, q, 'two crops of 320x180'); im.save(out, quality=88)
