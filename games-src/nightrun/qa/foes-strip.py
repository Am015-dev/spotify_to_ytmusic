"""One picture of each strip of qa/foes-strip.cjs: python3 qa/foes-strip.py <folder> [share of the height kept from the top, .62]   four pictures a row, numbered"""
import sys, glob, re
from PIL import Image, ImageDraw
d = sys.argv[1]; keep = float(sys.argv[2]) if len(sys.argv) > 2 else .62
for n in sorted({re.sub(r'-\d+\.png$', '', f) for f in glob.glob(d + '/*-*.png')}):
    F = [Image.open(f).convert('RGB') for f in sorted(glob.glob(n + '-*.png'), key=lambda f: int(re.search(r'-(\d+)\.png$', f)[1]))]
    w, h = F[0].size; h = int(h * keep); s = Image.new('RGB', (4 * w + 12, (len(F) + 3) // 4 * (h + 4))); g = ImageDraw.Draw(s)
    for i, f in enumerate(F): x, y = i % 4 * (w + 4), i // 4 * (h + 4); s.paste(f.crop((0, 0, w, h)), (x, y)); g.text((x + 6, y + h - 16), str(i + 1), fill=(255, 255, 255))
    s.save(n + '.jpg', quality=85); print(n + '.jpg', s.size)
