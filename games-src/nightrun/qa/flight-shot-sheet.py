"""Pictures of qa/flight-shot.js side by side: python3 qa/flight-shot-sheet.py <out.jpg> <folder> <step> <version,version> [name=picture ...]   laptop on top, phone below; extra pictures (never a reference into the repo) come first"""
import sys, os
from PIL import Image, ImageDraw
out, d, step, vs = sys.argv[1:5]; vs = vs.split(','); W = 1000
top = [(v, f'{d}/pc-{v}-{step}.png') for v in vs]; low = [(v, f'{d}/phone-{v}-{step}.png') for v in vs]; top = [tuple(a.split('=')) for a in sys.argv[5:]] + top
def fit(f, w): i = Image.open(f).convert('RGB'); return i.resize((w, i.height * w // i.width), Image.LANCZOS)
top = [(n, fit(f, W)) for n, f in top if os.path.exists(f)]; low = [(n, fit(f, 480)) for n, f in low if os.path.exists(f)]
rows = [top[i:i + 2] for i in range(0, len(top), 2)]; h = sum(max(i.height for _, i in r) + 6 for r in rows); s = Image.new('RGB', (2 * W + 6, h + (max(i.height for _, i in low) if low else 0)), (70, 70, 70)); g = ImageDraw.Draw(s); y = 0
for r in rows + ([low] if low else []):
    x = 0
    for n, i in r: s.paste(i, (x, y)); g.rectangle((x, y + i.height // 2 - 12, x + 9 * len(n) + 14, y + i.height // 2 + 12), fill=(0, 0, 0)); g.text((x + 6, y + i.height // 2 - 6), n, fill=(255, 255, 255)); x += i.width + 6
    y += max(i.height for _, i in r) + 6
s.save(out, quality=85)
