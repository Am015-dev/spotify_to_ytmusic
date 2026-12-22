#!/usr/bin/env python3
"""The 26 Lore pictures (tile-know-k1..k26): each shows what the tile does, built from this game's own pieces (buildings, animals, crates,
workers, silver, dice) on one golden plinth. Run from anywhere; writes free-art/. Sprites are cut from the green-plinth originals in git history."""
import io, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
here = os.path.dirname(os.path.abspath(__file__)); S = 3; N = 256 * S
OLD = '8ee86324:games-src/vale-of-banners/free-art/'   # before the plinths were repainted: pure green, easy to cut
def load(stem, old=False):
    raw = subprocess.check_output(['git', 'show', OLD + stem + '.webp'], cwd=here) if old else open(os.path.join(here, stem + '.webp'), 'rb').read()
    return Image.open(io.BytesIO(raw)).convert('RGBA')
def crop(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
def cut(stem):   # the thing without its green plinth
    im = load(stem, True); a = np.array(im); h = np.array(im.convert('RGB').convert('HSV')).astype(int)
    green = (h[..., 0] > 48) & (h[..., 0] < 82) & (h[..., 1] > 110); a[..., 3] = np.where(green, 0, a[..., 3])
    al = Image.fromarray(a[..., 3]).filter(ImageFilter.MedianFilter(3)); a[..., 3] = np.array(al); return crop(Image.fromarray(a))
def fit(im, w=None, h=None):
    k = (w * S / im.width) if w else (h * S / im.height); return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
B = {k: cut('tile-bld-' + k) for k in 'hall carp chapel mkt inn mint tower store'.split()}
B['tower'] = None; KEEP, MINE = cut('tile-keep'), cut('tile-mine')
WORK, COIN = crop(load('token-worker')), crop(load('token-silver'))
h = np.array(WORK.convert('RGB').convert('HSV')); h[..., 0] = 4; h[..., 1] = np.minimum(h[..., 1], 205); h[..., 2] = np.clip(h[..., 2] * 1.35, 0, 255).astype('uint8')   # red, like the workers in the tray
WORK = Image.merge('RGBA', (*Image.fromarray(h, 'HSV').convert('RGB').split(), WORK.getchannel('A')))
GOODS = [crop(load('goods-%d' % i)) for i in range(1, 7)]
FONT = lambda n: ImageFont.truetype(next(f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(f)), n * S)
P = lambda *q: [(x * S, y * S) for x, y in q]
class T:
    def __init__(s):
        s.im = Image.new('RGBA', (N, N)); d = s.d = ImageDraw.Draw(s.im)
        d.polygon(P((78, 96), (178, 96), (250, 148), (250, 196), (178, 250), (78, 250), (6, 196), (6, 148)), fill=(176, 124, 22))
        d.polygon(P((78, 201), (178, 201), (178, 250), (78, 250)), fill=(200, 146, 30))
        d.polygon(P((78, 96), (178, 96), (250, 148), (178, 201), (78, 201), (6, 148)), fill=(246, 204, 74))
        d.line(P((6, 148), (78, 201), (178, 201), (250, 148)), fill=(255, 228, 138), width=2 * S)
    def put(s, im, x, foot, w=None, h=None):   # x = middle, foot = where it stands
        im = fit(im, w, h); cx = x * S; sh = Image.new('RGBA', (N, N)); r = im.width * .46
        ImageDraw.Draw(sh).ellipse((cx - r, foot * S - r * .3, cx + r, foot * S + r * .22), fill=(90, 56, 8, 90)); s.im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3 * S)))
        s.im.alpha_composite(im, (max(0, round(cx - im.width / 2)), max(0, round(foot * S - im.height)))); s.d = ImageDraw.Draw(s.im); return s
    def scroll(s, txt='4'):   # the parchment of the end-of-game tiles
        d = s.d; d.rounded_rectangle([v * S for v in (72, 180, 184, 232)], 7 * S, fill=(251, 243, 220), outline=(120, 76, 30), width=3 * S)
        for x in (72, 184): d.rounded_rectangle([v * S for v in (x - 9, 174, x + 9, 238)], 8 * S, fill=(192, 57, 43), outline=(110, 28, 20), width=2 * S)
        d.text((128 * S, 206 * S), '+' + txt, font=FONT(40), fill=(60, 36, 12), anchor='mm'); return s
    def bend(s, x, y, w=74, txt='±1'):   # a die with what a free step does to it
        d = s.d; h = w / 2; d.rounded_rectangle([v * S for v in (x - h, y - h, x + h, y + h)], 13 * S, fill=(255, 253, 246), outline=(60, 40, 20), width=4 * S)
        d.text((x * S, y * S), txt, font=FONT(int(w * .5)), fill=(192, 40, 30), anchor='mm'); return s
    def save(s, k): s.im.resize((256, 256), Image.LANCZOS).save(os.path.join(here, 'tile-know-k%d.webp' % k), quality=90)
def boat(sail=(192, 57, 43)):
    im = Image.new('RGBA', (120 * S, 110 * S)); d = ImageDraw.Draw(im)
    d.polygon(P((4, 78), (116, 78), (98, 106), (22, 106)), fill=(134, 78, 38)); d.polygon(P((4, 78), (116, 78), (112, 87), (8, 87)), fill=(196, 128, 66))
    d.rectangle([v * S for v in (57, 2, 62, 80)], fill=(96, 58, 30)); d.polygon(P((64, 6), (106, 66), (64, 70)), fill=(250, 244, 228)); d.polygon(P((55, 14), (55, 70), (20, 66)), fill=sail)
    return im
def beacon():
    im = load('tile-bld-tower'); a = np.array(im); a[185:, :, 3] = 0
    h = np.array(im.convert('RGB').convert('HSV')).astype(int); tan = (abs(h[..., 0] - 22) < 9) & (h[..., 1] > 55) & (h[..., 1] < 130) & (h[..., 2] > 120); yy = np.arange(256)[:, None]
    a[..., 3] = np.where(tan & (yy > 105), 0, a[..., 3]); return crop(Image.fromarray(a).crop((90, 0, 166, 172)))
B['tower'] = beacon()
def animal(k):   # one beast cut out of its pasture tile
    im = load('tile-pas-%s-2' % k, True).crop((50, 118, 200, 204)); a = np.array(im); h = np.array(im.convert('RGB').convert('HSV')).astype(int)
    a[..., 3] = np.where((h[..., 0] > 48) & (h[..., 0] < 100) & (h[..., 1] > 90), 0, a[..., 3]); a[..., 3] = np.array(Image.fromarray(a[..., 3]).filter(ImageFilter.MedianFilter(3)))
    a[:12, :22, 3] = 0; return crop(Image.fromarray(a))
def flag(col, h):
    im = Image.new('RGBA', (40 * S, h * S)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 5 * S, h * S], fill=(96, 58, 30)); d.polygon(P((5, 2), (39, 20), (5, 48)), fill=col, outline=(60, 40, 20)); return im
if __name__ == '__main__':
    t = lambda: T()
    t().put(B['inn'], 76, 176, w=104).put(B['inn'], 180, 190, w=104).save(1)
    t().put(MINE, 108, 184, w=150).put(WORK, 200, 196, h=78).save(2)
    t().put(GOODS[0], 84, 176, w=108).put(COIN, 158, 196, w=66).put(COIN, 204, 170, w=66).save(3)
    t().put(GOODS[3], 92, 180, w=116).put(WORK, 184, 196, h=104).save(4)
    t().put(boat(), 80, 172, w=118).put(boat((47, 111, 184)), 172, 196, w=118).save(5)
    t().put(B['mkt'], 118, 178, w=164).put(COIN, 150, 208, w=60).put(COIN, 200, 196, w=60).save(6)
    t().put(animal('sheep'), 150, 186, w=170).bend(58, 170, 66, '+1').save(7)
    t().put(WORK, 74, 190, h=108).bend(164, 142, 92, '±2').save(8)
    t().put(B['chapel'], 166, 184, h=138).bend(76, 158).save(9)
    t().put(boat(), 172, 160, w=126).put(animal('sheep'), 172, 204, w=104).bend(74, 164).save(10)
    t().put(KEEP, 170, 186, h=160).bend(76, 158).save(11)
    t().put(B['mkt'], 160, 180, w=150).bend(70, 176).save(12)
    t().put(WORK, 66, 176, h=84).put(WORK, 118, 192, h=84).put(COIN, 190, 192, w=84).save(13)
    t().put(WORK, 98, 156, h=84).put(WORK, 166, 156, h=84).put(WORK, 72, 200, h=84).put(WORK, 142, 200, h=84).save(14)
    t().put(GOODS[0], 60, 160, w=80).put(GOODS[2], 128, 138, w=80).put(GOODS[4], 196, 160, w=80).scroll('3').save(15)
    for k, b in enumerate('store tower carp chapel mkt inn mint hall'.split()): t().put(B[b], 128, 180, h=140 if b in ('tower', 'store', 'chapel') else None, w=None if b in ('tower', 'store', 'chapel') else 156).scroll().save(16 + k)
    t().put(animal('goat'), 78, 136, w=112).put(animal('pig'), 184, 136, w=112).put(animal('sheep'), 74, 178, w=112).put(animal('goose'), 184, 178, w=100).scroll().save(24)
    t().put(GOODS[3], 88, 174, w=84).put(GOODS[3], 168, 174, w=84).put(GOODS[3], 128, 112, w=84).scroll('1').save(25)
    f = t()
    for i, c in enumerate(((62, 122, 78), (150, 154, 162), (227, 198, 74), (201, 162, 115), (143, 191, 90), (79, 134, 198))): f.put(flag(c, 104), 54 + i * 34, 152 + 14 * (i % 2), h=104)
    f.scroll('2').save(26)
