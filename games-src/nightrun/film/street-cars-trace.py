"""Traces the plates of the owner's own hover taxi into film/street-cars-data.js, from which film/street-cars.js builds the parked vehicles of the street levels.
python3 street-cars-trace.py   needs numpy, opencv-python-headless, scipy. The tracing itself is actor-fleet-test/rich-trace.py, used unchanged."""
import importlib.util, json, os
import cv2, numpy as np
H = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('rich', H + '/actor-fleet-test/rich-trace.py'); rt = importlib.util.module_from_spec(s); s.loader.exec_module(rt)

def load(c):   # one frame of an animation strip with real alpha (rich-trace's own loader expects a cut-out ship)
    a = cv2.imread(rt.R + c['strip'], -1); a = a[:, :a.shape[1] // c['n']]; al = a[:, :, 3].copy(); a = a[:, :, :3]
    for p in c['cut']: cv2.fillPoly(al, [np.array(p)], 0)
    k = rt.W / a.shape[1]; big = lambda q: cv2.resize(q, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); a = big(a); m = (big(al) > 128).astype('u1')
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); mx = st[1:, 4].max()
    for i in range(1, n):
        if st[i, 4] < mx * .004: m[lab == i] = 0
    return a, m, k

rt.load = load
rt.C['taxi'] = dict(strip='games/mainhattan-nightrun/media/anim/prop-car/loop-strip.webp', n=4, k=9, H=95, D=70, bright=(120, 190), cut=[[(0, 180), (392, 180), (392, 254), (0, 254)]])   # cut: the flames
t = rt.trace('taxi'); d = dict(h=t['h'], pal=t['pal'], lit=t['lit'], slabs=rt.packs(t), plates=rt.pack(t))
open(H + '/street-cars-data.js', 'w').write("/* Nightrun street: the plates of the owner's hover taxi as numbers. Written by street-cars-trace.py, never by hand; read by street-cars.js */\n(typeof window!=='undefined'?window:global).STREETCARS_TRACE = " + json.dumps(dict(taxi=d), separators=(',', ':')) + ';\n')
print('plates', len(t['plates']), 'slabs', len(t['slabs']), t['pal'], t['lit'])
