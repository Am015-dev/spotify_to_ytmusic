# All figures side by side in one picture, with their numbers; smoke puff, feather and cork of a hit come from the older sheet. python3 figs.py <raw folder> <out>
import json, sys, os
from PIL import Image
s, o = sys.argv[1:3]; J = json.load(open(s + '/a-figs.json')); D = open(s + '/a-figs.rgba', 'rb').read(); old = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'film', 'play', 'phone-fig'); P, F = {}, {}
for n, j in J.items():
    im = Image.frombytes('RGBA', (j['w'], j['h']), D[j['at']:j['at'] + j['w'] * j['h'] * 4]); b = im.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox()
    if not b: continue
    P[n] = im.crop(b); q = [round(j['o'][0] - b[0], 1), round(j['o'][1] - b[1], 1)]; m = n.replace('~', '')
    if '~' in n: F[m]['so'] = q
    else: F[m] = dict(o=q, k=j['k'])
O = json.load(open(old + '.json')); sheet = Image.open(old + '.webp').convert('RGBA')
for n, v in O.items():
    if n.split('.')[0] in ('puff', 'down', 'cork'): x, y, w, h = v['r']; P[n] = sheet.crop((x, y, x + w, y + h)); F[n] = dict(o=v['o'], k=v['k'])
W = 2048; x = y = row = 0; A = Image.new('RGBA', (W, 8000))
for n in sorted(P, key=lambda n: -P[n].height):
    p = P[n]
    if x + p.width > W: x = 0; y += row + 2; row = 0
    A.paste(p, (x, y)); F[n.replace('~', '')]['sr' if '~' in n else 'r'] = [x, y, p.width, p.height]; x += p.width + 2; row = max(row, p.height)
A.crop((0, 0, W, y + row)).save(o + '/fig.webp', quality=86, alpha_quality=90, method=5); json.dump(F, open(o + '/fig.json', 'w'), separators=(',', ':')); print(len(F), 'figures', W, y + row, os.path.getsize(o + '/fig.webp'))
