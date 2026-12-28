"""python3 sheet.py before-folder after-folder out.jpg [size]: before (top) and after (bottom), moment by moment, with the counted things"""
import sys, json
from PIL import Image, ImageDraw, ImageFont
a, b, out = sys.argv[1:4]; z = sys.argv[4] if len(sys.argv) > 4 else '402x874'; M = [('turn', 'my turn'), ('chosen', 'a ticket chosen'), ('shake', 'shake'), ('run', 'a racer runs'), ('rival', "rival's turn"), ('leg', 'end of a leg'), ('end', 'end of the race')]
n = [{(c['size'], c['moment']): c for c in json.load(open(f + '/counts.json'))} for f in (a, b)]; w, h = 330, round(330 * int(z.split('x')[1]) / int(z.split('x')[0])); S = Image.new('RGB', (len(M) * (w + 10) + 10, 2 * (h + 44) + 10), '#f4efe4'); d = ImageDraw.Draw(S); f = ImageFont.load_default(20)
for r, q in enumerate((a, b)):
    for i, (m, t) in enumerate(M): x, y = 10 + i * (w + 10), 6 + r * (h + 44); d.text((x + 4, y + 6), f"{('before', 'after')[r]}: {t}, {n[r][(z, m)]['things']} things", '#222', f); S.paste(Image.open(f'{q}/{m}-{z}.png').convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 34))
S.save(out, quality=86)
