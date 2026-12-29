"""sheet.py out.png folder [name...] : pieces beside each other on a dusk ground, to look at"""
import sys, glob, os; from PIL import Image; from film import load, png
o, d, *n = sys.argv[1:]; W = Image.new('RGB', (1500, 1400), (60, 62, 80)); x = y = r = 0
for f in sorted(glob.glob(d + '/*.f4')):
    b = os.path.basename(f)[:-3]
    if b.startswith('set') or b.startswith('glass') or (n and b not in n): continue
    a = load(f); i = png(a)
    if x + i.width > 1500: x = 0; y += r + 4; r = 0
    W.paste(i, (x, y), i if not b.endswith('+') else None); x += i.width + 4; r = max(r, i.height)
W.crop((0, 0, 1500, min(1400, y + r))).save(o)
