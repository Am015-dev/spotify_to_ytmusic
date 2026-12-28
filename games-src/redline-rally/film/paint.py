"""paint.png: the game's road from above, 4 px a unit, x -100..2000, y -100..1300. Offsets and lengths are those of src/road3d.js (ribbon calls).
R = cream paint, G = red paint, B = 85 verge / 170 lighter space / 255 road. python3 paint.py view.json paint.png"""
import json, math, sys
from bisect import bisect_right
from PIL import Image, ImageDraw
t = json.load(open(sys.argv[1]))['track']; D, C, L, N, sg = t['dense'], t['cum'], t['L'], t['N'], t['seg']; Q = 4; W, H = 2100 * Q, 1400 * Q
def at(s):
    s %= L; i = min(max(bisect_right(C, s) - 1, 0), len(D) - 1); a, b = D[i], D[(i + 1) % len(D)]; f = (s - C[i]) / max(1e-6, C[i + 1] - C[i])
    return a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, math.atan2(b[1] - a[1], b[0] - a[0])
def pt(s, o):
    x, y, a = at(s); a = math.atan2(at(s + 6)[1] - at(s - 6)[1], at(s + 6)[0] - at(s - 6)[0]); return ((x - math.sin(a) * o + 100) * Q, (y + math.cos(a) * o + 100) * Q)
R, G, B = (Image.new('L', (W, H)) for _ in 'rgb'); r, g, b = (ImageDraw.Draw(i) for i in (R, G, B))
def rib(d, s0, s1, a, c, v):
    n = max(1, int((s1 - s0) / 8)); 
    for i in range(n): u, w = s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n + .3; d.polygon([pt(u, a), pt(w, a), pt(w, c), pt(u, c)], fill=v)
def cream(*q): rib(r, *q, 255); rib(g, *q, 0)
def red(*q): rib(g, *q, 255); rib(r, *q, 0)
turn = lambda a: (a + math.pi) % (2 * math.pi) - math.pi
n = 420; cur = [turn(at(i / n * L + 70)[2] - at(i / n * L - 70)[2]) for i in range(n)]
bend = lambda s: sum(cur[(round(s / L * n) + k) % n] for k in range(-9, 10)) / 19
rib(b, 0, L, -92, 92, 85); cream(0, L, -70, 70); rib(r, 0, L, -64, 64, 0)
for i in range(N): rib(b, i * sg, (i + 1) * sg, -64, 64, 255 if i % 2 else 170)
for i in range(300):
    s = i / 300 * L
    if abs(bend(s)) > .22:
        for d in (-1, 1):
            if turn(at(s + 40)[2] - at(s - 40)[2]) / 80 * 92 * d <= 1: (cream if i % 2 else red)(s, s + L / 300, d * 60, d * 75)
for i in range(N):
    for w in (-27, 27):
        e = (i + 1) * sg - 4; cream(e - 5, e, w - 22, w + 22)
        for k in (-22, 18): cream(e - 24, e, w + k, w + k + 4)
for k in t['list']:
    for m in range(8): (cream if m % 2 else red)(k['idx'] * sg - 9, k['idx'] * sg + 9, -64 + m * 16, -48 + m * 16)
for i in range(10):
    for m in range(4): (cream if (i + m) % 2 else lambda *q: (rib(r, *q, 0), rib(g, *q, 0)))(-26 + m * 13, -13 + m * 13, -64 + i * 12.8, -51.2 + i * 12.8)
Image.merge('RGB', (R, G, B)).resize((W // 2, H // 2), Image.LANCZOS).save(sys.argv[2])
