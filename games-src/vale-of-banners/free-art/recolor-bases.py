#!/usr/bin/env python3
"""Our own free-kit pictures, made to read at 50 px: building pedestals take the colour of the space they belong on, the Beacon burns
with an amber roof (it used to look like the Keep), and the table is light wood. Run once from here; writes free-art/ (HANDOFF.md says how they go live)."""
import os, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
media = os.environ.get('MEDIA') or here   # MEDIA=games/<slug>/media also writes the live pictures (only with a deploy)
def save(im, stem):
    for d in (here, media): im.save(os.path.join(d, stem + '.webp'), quality=88)
def hsv(a): return np.array(Image.fromarray(a[..., :3]).convert('HSV')).astype(int)
def tint(a, mask, rgb, ref):   # keep the shading, change the paint
    v = a[..., :3].max(2) / ref
    for c in range(3): a[..., c] = np.where(mask, np.clip(rgb[c] * v, 0, 255), a[..., c]).astype('uint8')
BASE = {'tile-keep': (62, 122, 78), 'tile-mine': (150, 154, 162)}
for b in 'hall carp chapel mkt inn mint tower store'.split(): BASE['tile-bld-' + b] = (222, 184, 134)
for stem, rgb in BASE.items():
    a = np.array(Image.open(os.path.join(here, stem + '.webp')).convert('RGBA')); H = hsv(a)
    tint(a, (H[..., 0] > 48) & (H[..., 0] < 75) & (H[..., 1] > 120), rgb, 205)
    if stem == 'tile-bld-tower':
        H = hsv(a); red = ((H[..., 0] < 10) | (H[..., 0] > 245)) & (H[..., 1] > 140); tint(a, red, (240, 170, 30), 215)
    im = Image.fromarray(a)
    if stem == 'tile-bld-tower':
        S = 4; f = Image.new('RGBA', (256 * S, 256 * S)); d = ImageDraw.Draw(f); x = 127
        for col, k in (((214, 72, 20, 255), 1), ((255, 176, 32, 255), .68), ((255, 240, 150, 255), .36)):
            pts = [(-30, 0), (-34, -22), (-18, -44), (-14, -26), (0, -66), (12, -32), (22, -46), (34, -20), (28, 0), (0, 10)]
            d.polygon([((x + px * k) * S, (62 + py * k) * S) for px, py in pts], fill=col)
        im.alpha_composite(f.filter(ImageFilter.GaussianBlur(3)).resize((256, 256), Image.LANCZOS))
    save(im, stem)
rng = np.random.default_rng(7); W, Hh = 1600, 1000; t = np.zeros((Hh, W, 3))
for i in range(8):   # eight planks, each with its own tone and grain
    y0, y1 = i * 125, (i + 1) * 125; tone = rng.uniform(.95, 1.03); g = rng.normal(0, 1, (125, 40)).repeat(40, 1)
    g = np.array(Image.fromarray(((g * 18) + 128).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2))).astype(float) - 128
    t[y0:y1] = np.array([228, 205, 164]) * tone + g[..., None] * .55; t[y1 - 2:y1] *= .84
save(Image.fromarray(t.clip(0, 255).astype('uint8')), 'bg-table')
# the Barge was a mill on water: now it is a boat on the same water tile
im = Image.open(os.path.join(here, 'tile-barge.webp')).convert('RGBA'); a = np.array(im); S = 4
b = Image.new('RGBA', (256 * S, 256 * S)); d = ImageDraw.Draw(b); P = lambda *q: [(x * S, y * S) for x, y in q]
d.polygon(P((78, 52), (178, 52), (250, 118), (250, 158), (178, 222), (78, 222), (6, 158), (6, 118)), fill=(27, 74, 128)); d.polygon(P((78, 52), (178, 52), (250, 112), (178, 172), (78, 172), (6, 112)), fill=(66, 140, 204))
for x, y in ((40, 118), (182, 126), (92, 158)): d.line(P((x, y), (x + 14, y - 5), (x + 28, y)), fill=(170, 212, 244), width=4 * S, joint='curve')
d.polygon(P((44, 100), (212, 100), (188, 142), (70, 142)), fill=(134, 78, 38)); d.polygon(P((44, 100), (212, 100), (207, 110), (49, 110)), fill=(196, 128, 66))
for x in (72, 160): d.rectangle((x * S, 80 * S, (x + 26) * S, 101 * S), fill=(222, 184, 134), outline=(110, 68, 34), width=2 * S)
d.rectangle((124 * S, 8 * S, 131 * S, 101 * S), fill=(96, 58, 30)); d.polygon(P((133, 14), (196, 72), (133, 78)), fill=(250, 244, 228)); d.polygon(P((122, 24), (122, 78), (76, 74)), fill=(192, 57, 43))
save(b.resize((256, 256), Image.LANCZOS), 'tile-barge')
