# before over after, all moments: python3 sheet.py <old folder> <new folder> <out.jpg> [height]
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
A, B, O = sys.argv[1:4]; H = int(sys.argv[4]) if len(sys.argv) > 4 else 700
N = {'gear': 'choose gear', 'laid': 'cards laid', 'reveal': 'all have chosen', 'rival': 'wait for rivals', 'drive': 'I drive', 'react': 'react, boost', 'corner': 'corner', 'throw': 'throw away', 'warn': 'wrong card', 'end': 'end of a part'}
q = [{r[0]: r[1] for r in json.load(open(d + '/things.json'))} for d in (A, B)]; f = ImageFont.load_default(17); L = [n for n in N if n in q[0] and n in q[1]]
w0, h0 = Image.open(f'{A}/{L[0]}.png').size; W = round(H * w0 / h0); im = Image.new('RGB', ((W + 6) * len(L), (H + 46) * 2), '#fff'); d = ImageDraw.Draw(im)
for y, (p, t) in enumerate(((A, 'BEFORE'), (B, 'AFTER'))):
    for x, n in enumerate(L):
        im.paste(Image.open(f'{p}/{n}.png').convert('RGB').resize((W, H)), (x * (W + 6), y * (H + 46) + 46)); r = q[y][n]
        d.text((x * (W + 6) + 4, y * (H + 46) + 2), f"{t}: {N[n]}\n" + ('a window' if r.get('sheet') else f"{r['n']} things, road {r['road']} %"), '#111', f)
im.save(O, quality=80)
