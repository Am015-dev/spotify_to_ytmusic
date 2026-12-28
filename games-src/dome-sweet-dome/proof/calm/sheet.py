"""python3 sheet.py before-folder after-folder out.jpg [size]: before (top) and after (bottom), moment by moment, with the counted things"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
a, b, out = sys.argv[1:4]; z = sys.argv[4] if len(sys.argv) > 4 else '402x874'; M = [('title', 'title'), ('aim', 'first window'), ('turn', 'my turn'), ('jobs', 'a job'), ('plans', 'my plans'), ('plan', 'a plan touched'), ('built', 'built'), ('rival', 'rivals move'), ('card', 'a card for all'), ('loss', 'people leave'), ('crate', 'a crate'), ('trade', 'a trade'), ('raze', 'close one'), ('round', 'round over'), ('end', 'the end')]
n = [{(c['size'], c['moment']): c for c in json.load(open(f + '/counts.json'))} if os.path.exists(f + '/counts.json') else {} for f in (a, b)]; W, H = map(int, z.split('x')); w = 268 if W < 900 else 640; h = round(w * H / W); S = Image.new('RGB', (len(M) * (w + 8) + 8, 2 * (h + 34) + 8), '#f4efe4'); d = ImageDraw.Draw(S); f = ImageFont.load_default(17)
for r, q in enumerate((a, b)):
    for i, (m, t) in enumerate(M):
        x, y = 8 + i * (w + 8), 4 + r * (h + 34); p = f'{q}/{m}-{z}.png'; c = n[r].get((z, m)); d.text((x + 2, y + 5), f"{('before', 'after')[r]}: {t}" + (f", {c['things']}" if c else ', did not exist'), '#222', f)
        if os.path.exists(p): S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 28))
S.save(out, quality=85); print(S.size)
