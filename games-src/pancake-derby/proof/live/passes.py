"""passes.py folder out.jpg: the sheet of passes.js: runners with each pass off, and how many points of the crop change by more than 6 of 255"""
import sys, numpy as np
from PIL import Image, ImageDraw
F, O = sys.argv[1:3]; box = (40, 200, 402, 640); A = Image.open(F + '/0.png').convert('RGB').crop(box); o = Image.new('RGB', (6 * 366, 2 * 460)); d = ImageDraw.Draw(o)
for i, n in enumerate((0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12)):
    b = Image.open('%s/%d.png' % (F, n)).convert('RGB').crop(box); c = (np.abs(np.asarray(A, int) - np.asarray(b, int)).max(-1) > 6).mean() * 100; x, y = i % 6 * 366, i // 6 * 460; o.paste(b, (x, y)); d.text((x + 4, y + 443), 'all on' if not n else 'pass %d off: %.1f %% changes' % (n, c), fill='white'); print(n, round(c, 1))
o.save(O, quality=85)
