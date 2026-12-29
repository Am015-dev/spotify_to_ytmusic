# The sheet of proof: every pass switched off alone, at the place where it changes the picture most. python3 checks.py <folder with turn-*.png per pass: on/ off1/ .. off12/> <grey.png> <out.jpg>
import sys, os
from PIL import Image, ImageDraw, ImageChops, ImageFilter, ImageStat
d, grey, out = sys.argv[1:4]; N = {1: 'film curve, light', 2: 'noise', 3: 'bumps', 4: 'rough / shiny', 5: 'dark corners', 6: 'soft shadow', 7: 'light through cloth', 8: 'mirror', 10: 'rim / moon edge', 11: 'fog', 12: 'glow'}
P = lambda n: Image.open(f'{d}/{n}/turn-402x874.png').convert('RGB'); on = P('on'); W, H, B = 420, 280, (0, 340, 1206, 1760); cells = []
for n, t in N.items():
    if not os.path.exists(f'{d}/off{n}/turn-402x874.png'): print(n, 'missing'); continue
    off = P('off%d' % n); D = ImageChops.difference(on, off).convert('L').crop(B); whole = ImageStat.Stat(D).mean[0]; s = D.resize((D.width // 20, D.height // 20), Image.BOX); w, h = W // 20, H // 20; best = max(((sum(s.crop((x, y, x + w, y + h)).tobytes()), x, y) for x in range(0, s.width - w + 1, 2) for y in range(0, s.height - h + 1, 2)))
    x, y = best[1] * 20 + B[0], best[2] * 20 + B[1]; print(f'pass {n} {t}: mean change {whole:.1f} of 255 in the scene, {best[0] / (w * h):.1f} at its place'); cells.append((f'{n} {t}', on.crop((x, y, x + W, y + H)), off.crop((x, y, x + W, y + H))))
R = 4; o = Image.new('RGB', (3 * (W * 2 + 20), R * (H + 34) + 640), (24, 24, 28)); q = ImageDraw.Draw(o)
for i, (t, a, b) in enumerate(cells): X, Y = i % 3 * (W * 2 + 20), i // 3 * (H + 34); q.text((X + 6, Y + 6), t + ':  with  |  without', fill=(255, 220, 120), font_size=20); o.paste(a, (X, Y + 32)); o.paste(b, (X + W + 4, Y + 32))
Y = R * (H + 34) + 6; g = Image.open(grey).convert('L').convert('RGB'); g = g.crop((0, 200, 804, 1200)).resize((482, 600)); o.paste(g, (0, Y + 30)); q.text((6, Y), 'grey', fill=(255, 220, 120), font_size=20)
for i, (x, y) in enumerate(((120, 560), (640, 1420), (180, 1560), (680, 880))): q.text((500 + i % 2 * 660, Y + i // 2 * 310), 'crop 320x180', fill=(255, 220, 120), font_size=16); o.paste(on.crop((x, y, x + 320, y + 180)).resize((480, 270)), (500 + i % 2 * 660, Y + 24 + i // 2 * 300))
o.save(out, quality=86)
