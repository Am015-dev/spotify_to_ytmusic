"""Cuts the owner's spark drawings (media/fx-fuse-spark.webp: 8 drawings bunched in the middle, not in 8 equal cells) into media/fx-fuse-flame.webp:
4 equal cells, the two big bursts and their mirror images, same size, same centre, no empty cell. Run again when the owner's sheet changes."""
import os
from PIL import Image, ImageOps
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'games', 'short-fuse', 'media')
src = Image.open(os.path.join(M, 'fx-fuse-spark.webp')).convert('RGBA')
def burst(x0, x1, cy, r):   # the burst alone, without the wick below it
    c = src.crop((x0, 0, x1, cy + r)); c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    k = 88 / max(c.size); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    o = Image.new('RGBA', (96, 96)); o.alpha_composite(c, ((96 - c.width) // 2, (96 - c.height) // 2)); return o
a, b = burst(322, 350, 24, 13), burst(362, 393, 24, 17)
sheet = Image.new('RGBA', (384, 96))
for i, f in enumerate([b, a, ImageOps.mirror(b), ImageOps.mirror(a)]): sheet.alpha_composite(f, (i * 96, 0))
sheet.save(os.path.join(M, 'fx-fuse-flame.webp'), quality=90, method=6)
