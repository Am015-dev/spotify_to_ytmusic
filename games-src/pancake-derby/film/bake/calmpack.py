"""calmpack.py frames art: new table pictures and new napkins into the pictures that are there (the frames of racers and dice are not needed). frames: tall|wide-sun|shade.png, tall|wide.json, props/n*.png"""
import sys, os, re, json, glob, hashlib
from PIL import Image
src, art = sys.argv[1:3]; code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pack.py')).read()   # shortcut: takes the helpers of pack.py by text, because that file runs on import
sys.argv = ['x', src, art]; exec(code[:code.index('F = {}; S = {}')])
J = f'{art}/film.json'; F = json.load(open(J)); naps = glob.glob(f'{src}/props/n*.png')
if naps:
    big = Image.open(f'{art}/props.webp').convert('RGBA'); pr = {}
    for n, r in F['sheet'].items():
        if re.match(r'\d-', n) or re.match(r'n\d-', n): continue
        pr[n] = (big.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])), r[4], r[5])
    for n, r in F['shadow']['s'].items(): pr['~' + n] = (big.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])), -r[4], -r[5])
    for f in naps: pr[os.path.basename(f)[:-4]] = cut(f, SPOT['n'])
    R = pack(pr, 1800, f'{art}/props.webp', 90); F['shadow']['s'] = {n[1:]: [*r[:4], -r[4], -r[5]] for n, r in R.items() if n[0] == '~'}; F['sheet'] = {**{n: r for n, r in F['sheet'].items() if re.match(r'\d-', n)}, **{n: r for n, r in R.items() if n[0] != '~'}}
rd = lambda o: round(o, 4) if isinstance(o, float) else [rd(q) for q in o] if isinstance(o, list) else {k: rd(q) for k, q in o.items()} if isinstance(o, dict) else o
for w, n in (('tall', 'phone'), ('wide', 'laptop')):
    if os.path.exists(f'{src}/{w}.json'): F[n] = json.load(open(f'{src}/{w}.json'))
h = hashlib.md5(); [h.update(open(f, 'rb').read()) for f in sorted(glob.glob(f'{art}/*.webp'))]; F['v'] = h.hexdigest()[:8]; json.dump(rd(F), open(J, 'w'), separators=(',', ':')); print({f: os.path.getsize(f'{art}/{f}') // 1000 for f in sorted(os.listdir(art))})
