"""sheet.py finished.png folder-with-pass-pictures out.jpg : one picture per pass left out, crop of the glass, the measured difference; row 5: all on, one grey light, a 320x180 piece"""
import sys; import numpy as np; from PIL import Image, ImageDraw, ImageFont
full, d, out = sys.argv[1:4]; N = ['', 'film curve, light', 'noise in surfaces', 'bumps', 'rough and shiny', 'dark corners', 'soft shadow', 'light through thin', 'mirror', 'water light', 'rim light', 'air in layers', 'glow of lamps']; B = (40, 400, 1180, 1500); F = Image.open(full).convert('RGB').crop(B); a = np.asarray(F, float); T = (460, 444); W = Image.new('RGB', (4 * 470, 4 * 480), '#181414'); g = ImageDraw.Draw(W); f = ImageFont.load_default(size=22)
def put(i, im, t): x, y = i % 4 * 470, i // 4 * 480; W.paste(im.resize(T), (x, y)); g.text((x + 6, y + 447), t, fill='#ffe9b8', font=f)
put(0, F, 'all twelve on')
for n in range(1, 13):
    p = Image.open(f'{d}/pass{n}-402x874.png').convert('RGB').crop(B); e = np.abs(np.asarray(p, float) - a).max(2); s = 'pass %d off: %s | %.1f, %d %%' % (n, N[n], e.mean(), (e > 24).mean() * 100); put(n, p, s); print(s)
put(13, F.convert('L').convert('RGB'), 'grey: which material?'); c = Image.open(full).convert('RGB').crop((250, 850, 570, 1030)); x = Image.new('RGB', (460, 444)); x.paste(c.resize((460, 259)), (0, 0)); put(14, x, '320x180 points of the phone'); W.save(out, quality=82)
