#!/usr/bin/env python3
"""Reference pictures for look jobs and one measure for all.
  python3 games-src/scripts/look-refs.py load <folder OUTSIDE the repo> [foot|flight|race]   official store pictures and trailer frames (store page numbers only; never commit the pictures)
  python3 games-src/scripts/look-refs.py measure <picture> [...]           median, black, bright, colour strength; targets in knowledge/3d-look/19-references.md"""
import sys, os, re, json, io, subprocess, urllib.request as U, urllib.parse as P
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (compatible; reference-search/1.0)'}
STILLS = {'G1-fight': (2138710, [10, 0, 7, 8]), 'G2-side-street': (612400, [1, 7, 8]), 'G3-street': (1332010, [0, 4]), 'G4-rain-city': (307690, [7, 1]), 'G5-shot': (204100, [10, 5, 7])}
FLY = {'F1-speed': (1799930, [8, 1, 6, 9]), 'F2-city': (746850, [0, 3, 8]), 'F3-fight': (1128920, [1, 3, 0]), 'F4-forward-shooter': (2784620, [6, 9, 1]), 'F5-tall-shooter': (667600, [1, 4])}
FLYCLIPS = {'F1-moving': (1799930, 'Gameplay Overview', 20, 15), 'F2-moving': (746850, 'Launch', 15, 15)}
RACE = {'D1-drive': (609920, [0, 5, 1, 3]), 'D2-toy-cars': (2051120, [0, 2, 6, 3]), 'D3-light': (1097130, [0, 7, 5]), 'D4-slide': (1184480, [7, 3]), 'D5-owner': (1451810, [0, 1, 2, 3, 4])}
RACECLIPS = {'D1-moving': (609920, 'Launch', 25, 15), 'D2-moving': (2051120, 'Launch', 8, 12), 'D5-moving': (1451810, 'Announce', 55, 15)}
SETS = {'foot': None, 'flight': (FLY, FLYCLIPS), 'race': (RACE, RACECLIPS)}
CLIPS = {'G1-moving': (2138710, 'Gameplay Teaser', 12, 16), 'G2-moving': (612400, 'Reveal', 45, 14)}   # start second, seconds

def get(u): return U.urlopen(U.Request(u, headers=H), timeout=20).read()
def page(a): return json.loads(get('https://store.steampowered.com/api/appdetails?cc=us&l=en&appids=%d' % a))[str(a)]['data']

def clip(url, t0, dur, out):
    v = re.findall(r'RESOLUTION=(\d+)x\d+.*\n(.+)', get(url).decode()); pu = P.urljoin(url, sorted(v, key=lambda q: abs(int(q[0]) - 854))[0][1].strip()); p = get(pu).decode()
    m = re.search(r'#EXT-X-MAP:URI="([^"]+)"', p); data = get(P.urljoin(pu, m[1])) if m else b''; t = 0
    for d, s in re.findall(r'#EXTINF:([\d.]+).*\n(?:#.*\n)*(.+)', p):
        if t + float(d) > t0 and t < t0 + dur: data += get(P.urljoin(pu, s.strip()))
        t += float(d)
    open(out + '.mp4', 'wb').write(data)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', out + '.mp4', '-vf', 'fps=2,scale=480:-2,tile=6x5', '-frames:v', '1', '-y', out + '.jpg'], check=True)

def load(d, what='foot'):
    d = os.path.abspath(d); os.makedirs(d, exist_ok=True)
    if subprocess.run(['git', '-C', d, 'rev-parse'], capture_output=True).returncode == 0: sys.exit('this folder is inside a repository: choose one outside, the pictures are other people\'s work')
    for n, (a, ks) in (SETS[what] or (STILLS, CLIPS))[0].items():
        sh = page(a)['screenshots']
        for k in ks: Image.open(io.BytesIO(get(sh[k]['path_full']))).convert('RGB').save(f'{d}/{n}-{k}.jpg', quality=92)
    for n, (a, w, t0, dur) in (SETS[what] or (STILLS, CLIPS))[1].items():
        try: clip(next(m['hls_h264'] for m in page(a)['movies'] if w in m['name']), t0, dur, f'{d}/{n}')
        except Exception as e: print(n, 'not loaded:', e)
    print('\n'.join(sorted(os.listdir(d))))

def measure(f):
    import numpy as np
    a = np.asarray(Image.open(f).convert('RGB').resize((480, 270))).astype(float) / 255; L = a @ [.2126, .7152, .0722]; x, n = a.max(2), a.min(2)
    print('%-40s median %.2f black %.2f bright %.2f colour %.2f' % (os.path.basename(f), np.median(L), (L < .06).mean(), (L > .6).mean(), ((x - n) / (x + 1e-3))[x > .15].mean()))

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'load': load(*sys.argv[2:4])
    elif len(sys.argv) > 2 and sys.argv[1] == 'measure': [measure(f) for f in sys.argv[2:]]
    else: sys.exit(__doc__)
