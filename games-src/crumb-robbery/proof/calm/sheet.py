"""python3 sheet.py before-folder after-folder out.jpg [size]: before (top) and after (bottom), moment by moment, with the counted things"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
a, b, out = sys.argv[1:4]; z = sys.argv[4] if len(sys.argv) > 4 else '402x874'
M = [('aim', 'the first window'), ('first', 'my first turn'), ('turn', 'my turn'), ('chosen', 'a card chosen'), ('rival', 'a rival plans'), ('order', 'the plans run'), ('run', 'somebody runs'), ('car', 'which car?'), ('who', 'which rival?'), ('loot', 'which loot?'), ('hit', 'a hit'), ('stage', 'end of a stage'), ('end', 'end of the game')]
n = [{(c['size'], c['moment']): c for c in json.load(open(f + '/counts.json'))} for f in (a, b)]; w, h = 300, round(300 * int(z.split('x')[1]) / int(z.split('x')[0])); S = Image.new('RGB', (len(M) * (w + 10) + 10, 2 * (h + 40) + 10), '#f4efe4'); d = ImageDraw.Draw(S); f = ImageFont.load_default(17)
for r, q in enumerate((a, b)):
    for i, (m, t) in enumerate(M):
        x, y = 10 + i * (w + 10), 6 + r * (h + 40); p = f'{q}/{m}-{z}.png'; c = n[r].get((z, m))
        if c and os.path.exists(p): d.text((x + 4, y + 6), f"{('before', 'after')[r]}: {t}, {c['things']} things", '#222', f); S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 30))
S.save(out, quality=84)
