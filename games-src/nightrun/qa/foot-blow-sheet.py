"""Strips of qa/foot-blow.js under each other: python3 qa/foot-blow-sheet.py out.jpg cellwidth name=dir [name=dir ...]   (8 pictures a row, number and name on the first)"""
import sys, glob
from PIL import Image, ImageDraw
out, w = sys.argv[1], int(sys.argv[2]); rows = []
for a in sys.argv[3:]:
    n, d = a.split('=', 1); fs = sorted(glob.glob(d + '/?.png')); ims = [Image.open(f).convert('RGB') for f in fs]; h = round(w * ims[0].height / ims[0].width); r = Image.new('RGB', (w * len(ims), h))
    for i, m in enumerate(ims): r.paste(m.resize((w, h), Image.LANCZOS), (i * w, 0)); ImageDraw.Draw(r).text((i * w + 5, h - 14), f'{n} {i}', fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    rows.append(r)
s = Image.new('RGB', (max(r.width for r in rows), sum(r.height + 4 for r in rows))); y = 0
for r in rows: s.paste(r, (0, y)); y += r.height + 4
s.save(out, quality=88)
