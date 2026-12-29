#!/usr/bin/env python3
"""Names pictures that show nearly the same thing. same-shots.py <folder|files...> [--limit 6]  exit 1 = duplicates"""
import sys, os, glob
from PIL import Image, ImageChops, ImageStat
a = sys.argv[1:]; lim = 6.0
if '--limit' in a: i = a.index('--limit'); lim = float(a[i+1]); del a[i:i+2]
f = []
for x in a: f += sorted(g for e in ('png', 'jpg', 'webp') for g in glob.glob(os.path.join(x, '*.' + e))) if os.path.isdir(x) else [x]
im = [(p, Image.open(p).convert('RGB').resize((48, 48))) for p in f]
bad = 0; keep = []
for p, m in im:
    d = [(sum(ImageStat.Stat(ImageChops.difference(m, k)).mean) / 3, q) for q, k in keep]
    lo = min(d) if d else (999, '')
    if lo[0] < lim: bad += 1; print('SAME  %s  as  %s  (%.1f)' % (p, lo[1], lo[0]))
    else: keep.append((p, m))
print('%d pictures, %d different, %d to throw away' % (len(f), len(keep), bad)); sys.exit(bool(bad))
