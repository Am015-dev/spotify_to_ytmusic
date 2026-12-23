#!/usr/bin/env python3
"""Pictures of the add-on boxes, from the same pieces as the lore tiles (lore-tiles.py): lore k27-k29, hoist, pale hall, swans, waystation, 6 fruits, 18 crests.
Run from anywhere; writes free-art/ and, for new names only, games/<slug>/media. MONTAGE=<file> also writes one sheet to look at."""
import importlib.util, math, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('lore', os.path.join(here, 'lore-tiles.py')); L = importlib.util.module_from_spec(sp); sp.loader.exec_module(L)
S, N, P = L.S, L.N, L.P; done = []
def save(im, stem, n=256): im.resize((n, n), Image.LANCZOS).save(os.path.join(here, stem + '.webp'), quality=90); done.append(stem)
def base(top, rim, side, front):   # a plinth like the lore tiles', other paint
    t = L.T(); d = t.d
    d.polygon(P((78, 96), (178, 96), (250, 148), (250, 196), (178, 250), (78, 250), (6, 196), (6, 148)), fill=side); d.polygon(P((78, 201), (178, 201), (178, 250), (78, 250)), fill=front)
    d.polygon(P((78, 96), (178, 96), (250, 148), (178, 201), (78, 201), (6, 148)), fill=top); d.line(P((6, 148), (78, 201), (178, 201), (250, 148)), fill=rim, width=2 * S); return t
TAN = ((222, 184, 134), (240, 208, 164), (146, 116, 84), (164, 132, 96)); GREEN = ((143, 206, 58), (176, 226, 100), (74, 122, 20), (92, 148, 30)); WHITE = ((250, 246, 236), (255, 255, 255), (150, 144, 134), (176, 170, 160))
def pale(im, k=.72):   # the same stones, whitewashed
    a = np.array(im).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = np.clip((g * .55 + a[..., :3] * .45) * (1 - k * .4) + 255 * k * .42, 0, 255); return Image.fromarray(a.astype('uint8'))
def white(im):   # a white bird: keeps the shading, orange beak side stays dark
    a = np.array(im).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = np.clip(168 + g * .95, 0, 255); return Image.fromarray(a.astype('uint8'))
def crane():
    im = Image.new('RGBA', (150 * S, 170 * S)); d = ImageDraw.Draw(im); w, e = (150, 96, 50), (84, 50, 24)
    def beam(a, b, t=9): d.line(P(a, b), fill=e, width=(t + 3) * S); d.line(P(a, b), fill=w, width=t * S)
    beam((18, 164), (56, 40)); beam((94, 164), (56, 40)); beam((30, 126), (82, 126), 7); beam((56, 96), (56, 26)); beam((30, 60), (136, 18), 10); d.line(P((132, 20), (132, 92)), fill=(60, 40, 20), width=3 * S)
    d.ellipse([v * S for v in (38, 100, 74, 136)], fill=e); d.ellipse([v * S for v in (43, 105, 69, 131)], fill=(196, 128, 66)); d.ellipse([v * S for v in (52, 114, 60, 122)], fill=e)
    d.rectangle([v * S for v in (114, 92, 150, 122)], fill=(214, 206, 192), outline=(90, 80, 70), width=3 * S); return im
def shield(gold):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); pts = [(28, 22), (228, 22), (228, 122)] + [(128 + 100 * math.cos(a), 122 + 120 * math.sin(a)) for a in [i * math.pi / 24 for i in range(25)]] + [(28, 122)]
    d.polygon(P(*pts), fill=(74, 44, 16)); inn = [(128 + (x - 128) * .93, 128 + (y - 128) * .93) for x, y in pts]; d.polygon(P(*inn), fill=gold); inn = [(128 + (x - 128) * .8, 126 + (y - 128) * .8) for x, y in pts]; d.polygon(P(*inn), fill=(251, 243, 220)); return im
def crest(no, *things):
    c = L.CR[no] if hasattr(L, 'CR') else None; t = L.T(); t.im = shield({12: (226, 172, 40), 8: (176, 182, 190), 4: (190, 120, 66)}[PTS[no]]); t.d = ImageDraw.Draw(t.im)
    for im, x, foot, kw in things: t.put(im, x, foot, **kw)
    return t
PTS = [0] + [12] * 6 + [8] * 6 + [4] * 6
def dice(txt, w=96):
    im = Image.new('RGBA', (w * S, w * S)); d = ImageDraw.Draw(im); d.rounded_rectangle([2 * S, 2 * S, (w - 3) * S, (w - 3) * S], 18 * S, fill=(255, 253, 246), outline=(60, 40, 20), width=5 * S); d.text((w * S / 2, w * S / 2), txt, font=L.FONT(int(w * .62)), fill=(192, 40, 30), anchor='mm'); return im
def word(txt, size=56, col=(150, 40, 24)):
    im = Image.new('RGBA', (int(size * .72 * len(txt) + 10) * S, int(size * 1.1) * S)); ImageDraw.Draw(im).text((im.width / 2, im.height / 2), txt, font=L.FONT(size), fill=col, anchor='mm'); return im
def field(col, n=1):
    im = Image.new('RGBA', (110 * S, 64 * S)); d = ImageDraw.Draw(im)
    for i in range(n): x = 8 + i * 28; d.polygon(P((x + 14, 6), (x + 28, 15), (x + 28, 35), (x + 14, 44), (x, 35), (x, 15)), fill=col, outline=(40, 40, 20), width=2 * S)
    return L.crop(im)
B, K, M, W, C, G = L.B, L.KEEP, L.MINE, L.WORK, L.COIN, L.GOODS; A = {k: L.animal(k) for k in ('sheep', 'goat', 'pig', 'goose')}
L.T().put(L.flag((47, 111, 184), 120), 176, 168, h=96).put(L.flag((192, 57, 43), 120), 96, 196, h=150).save(27)
L.T().put(C, 66, 184, w=78).put(W, 148, 168, h=88).put(W, 196, 196, h=88).save(28)
L.T().put(pale(B['chapel']), 72, 168, h=104).put(pale(B['chapel']), 128, 182, h=116).put(pale(B['chapel']), 184, 168, h=104).scroll().save(29)
done += ['tile-know-k27', 'tile-know-k28', 'tile-know-k29']
save(base(*TAN).put(crane(), 132, 190, h=172).im, 'tile-bld-hoist-v2'); save(base(*TAN).put(pale(L.cut('tile-bld-hall')), 128, 188, w=146).im, 'tile-bld-pale-v2')
save(base(*GREEN).put(white(A['goose']), 92, 160, w=92).put(white(A['goose']), 164, 192, w=100).im, 'tile-pas-flock-2')
w = base(*WHITE); d = w.d
for i, c in enumerate(((62, 122, 78), (150, 154, 162), (227, 198, 74), (201, 162, 115), (143, 191, 90), (79, 134, 198))): d.polygon(P((78 + i * 100 / 6, 206), (78 + (i + 1) * 100 / 6, 206), (78 + (i + 1) * 100 / 6, 246), (78 + i * 100 / 6, 246)), fill=c)
save(w.put(B['inn'], 128, 190, w=160).im, 'tile-way')
for i, c in enumerate(((216, 48, 79), (74, 98, 206), (58, 46, 84), (244, 128, 52), (170, 200, 64), (238, 184, 44))):   # a bunch of fruit under two leaves, no ground: it lies on its coloured space
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for q in ((58, 20, 128, 78), (128, 14, 204, 76)): d.ellipse([v * S for v in q], fill=(66, 124, 48), outline=(34, 70, 24), width=3 * S)
    big = i in (3, 4, 5); spots = [(88, 118), (168, 112), (128, 176)] if big else [(76, 96), (128, 90), (180, 96), (100, 140), (154, 140), (128, 186)]; r = 48 if big else 34
    for x, y in spots:
        d.ellipse([v * S for v in (x - r, y - r, x + r, y + r)], fill=tuple(int(v * .62) for v in c)); d.ellipse([v * S for v in (x - r + 3, y - r + 2, x + r - 4, y + r - 6)], fill=c); d.ellipse([v * S for v in (x - r * .5, y - r * .6, x - r * .05, y - r * .15)], fill=tuple(int(v + (255 - v) * .65) for v in c))
    save(im, 'fruit-%d' % i, 128)
t = dict
for no, th in {1: [(A['sheep'], 92, 118, t(w=96)), (A['pig'], 164, 118, t(w=92)), (A['goat'], 128, 176, t(w=108))], 2: [(W, 98, 150, t(h=96)), (W, 160, 178, t(h=96))], 3: [(W, 92, 160, t(h=100)), (C, 164, 160, t(w=74))], 4: [(M, 128, 120, t(w=96)), (B['inn'], 86, 186, t(w=86)), (B['mkt'], 170, 186, t(w=86))],
    5: [(L.boat(), 128, 142, t(w=130)), (G[2], 92, 196, t(w=62)), (G[2], 164, 196, t(w=62))], 6: [(B['chapel'], 104, 178, t(h=132)), (B['chapel'], 170, 190, t(h=92))], 7: [(L.flag((192, 57, 43), 104), 96, 180, t(h=132)), (L.flag((47, 111, 184), 104), 158, 180, t(h=132))], 8: [(M, 128, 134, t(w=120)), (C, 98, 196, t(w=60)), (C, 158, 196, t(w=60))],
    9: [(G[0], 88, 140, t(w=80)), (C, 160, 140, t(w=66)), (C, 128, 196, t(w=66))], 10: [(word('x2', 74), 128, 118, t(h=70)), (B['chapel'], 128, 212, t(h=96))], 11: [(K, 104, 182, t(h=136)), (L.flag((226, 172, 40), 104), 176, 176, t(h=110))], 12: [(word('x2', 74), 128, 112, t(h=68)), (G[1], 90, 196, t(w=78)), (G[4], 164, 196, t(w=78))],
    13: [(word('x2', 96), 128, 168, t(h=110))], 14: [(B['mkt'], 128, 146, t(w=132)), (word('+1', 60), 128, 208, t(h=54))], 15: [(L.crop(L.load('tile-back')), 128, 156, t(w=116)), (word('+1', 60), 128, 212, t(h=54))], 16: [(dice('?', 110), 128, 182, t(w=112))], 17: [(field((143, 191, 90), 3), 128, 110, t(w=124)), (word('+1', 70), 128, 194, t(h=66))], 18: [(K, 88, 170, t(h=104)), (B['inn'], 172, 182, t(w=80))]}.items(): save(crest(no, *th).im, 'crest-%d' % no, 160)
media = os.path.normpath(os.path.join(here, '..', '..', '..', 'games', 'vale-of-banners', 'media'))
for s in done: shutil.copyfile(os.path.join(here, s + '.webp'), os.path.join(media, s + '.webp'))
if os.environ.get('MONTAGE'):
    m = Image.new('RGB', (10 * 130, (len(done) + 9) // 10 * 130), (228, 205, 164))
    for i, s in enumerate(done): x = Image.open(os.path.join(here, s + '.webp')).convert('RGBA'); x.thumbnail((126, 126)); m.paste(x, (i % 10 * 130 + 2, i // 10 * 130 + 2), x)
    m.save(os.environ['MONTAGE'])
print(len(done), 'pictures'); print(' '.join(done))
