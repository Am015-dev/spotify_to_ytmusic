"""pack.py work cooks: the pictures of the journey into journey/art. work: what scene.py wrote (map by day and by night, stages, dishes, things); cooks: guest-*.raw of `bake cooks <dir> <spp> tall`."""
import sys, os, json, glob, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); W, C = sys.argv[1:3]; A = D + '/art'; os.makedirs(A, exist_ok=True); sys.path.insert(0, D + '/../real'); J = json.load(open(D + '/map.json')); sv = lambda im, n, q=84: im.save(f'{A}/{n}.webp', quality=q, method=6)
def cut(im, w, h=None, pad=2): im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); h = h or w; k = min((w - pad) / im.width, (h - pad) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); o = Image.new('RGBA', (w, h)); o.paste(im, ((w - im.width) // 2, h - im.height)); return o
for k in ('tall', 'wide'):   # the day goes along the road: morning, late light on the market, night over the fair
    f = f'{W}/{k}-sun.png'
    if not os.path.exists(f): continue
    a = np.asarray(Image.open(f).convert('RGB'), np.float32) / 255; g = f'{W}/{k}-night.png'; b = np.asarray(Image.open(g).convert('RGB').resize((a.shape[1], a.shape[0])), np.float32) / 255 if os.path.exists(g) else a * .4
    M = J[k]; n = a.shape[0] if k == 'tall' else a.shape[1]; L = M['h'] if k == 'tall' else M['w']; P = M['pad'][1 if k == 'tall' else 0]; t = np.linspace(-P, L + P, n); e2, e3 = M['edge'][1:]; s = lambda q: (lambda v: v * v * (3 - 2 * v))(np.clip(q, 0, 1))
    way = lambda p, q: s((t - p) / (q - p)); night = way(e3 + (150 if k == 'tall' else -260), e3 - 130 if k == 'tall' else e3 + 200); late = way(e2 + 60 if k == 'tall' else e2 - 60, e3 + (90 if k == 'tall' else -90)) * (1 - night)
    ax = (slice(None), None, None) if k == 'tall' else (None, slice(None), None); o = a * (1 - late[ax] * (1 - np.float32((1.02, .84, .66)))); o = o * (1 - night[ax]) + b * night[ax]; sv(Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)), 'map-' + k, 80)
for f in glob.glob(W + '/stage-*.png'): sv(Image.open(f).convert('RGB'), os.path.basename(f)[:-4], 80)
for f in glob.glob(W + '/dish-*.png') + glob.glob(W + '/thing-*.png'):
    im = Image.open(f); n = os.path.basename(f)[:-4]
    if n[0] == 't': sv(cut(im, 200), n); continue
    sh = Image.new('RGBA', im.size); w, h = im.size; x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); ImageDraw.Draw(sh).ellipse((x0 + (x1 - x0) * .10, y1 - (x1 - x0) * .48, x1 + (x1 - x0) * .14, y1 + (x1 - x0) * .02), fill=(20, 8, 2, 150)); sh = sh.filter(ImageFilter.GaussianBlur(w * .02)); sh.alpha_composite(im); sv(sh.resize((176, 176), Image.LANCZOS), n)
if glob.glob(C + '/guest-*.raw'):
    import post
    for f in sorted(glob.glob(C + '/guest-*.raw')): sv(cut(post.sprite(f), 310, 500), os.path.basename(f)[:-4], 86)
# the golden pancake: Honey cheering, as the runners are painted, brighter, with the crown
R = D + '/../real/art/'; F = json.load(open(R + 'film.json'))['sheet']; crop = lambda s, n: (lambda r: Image.open(R + s).convert('RGBA').crop((r[0], r[1], r[0] + r[2], r[1] + r[3])))(F[n]); h = crop('racers.webp', '3-up-32'); q = np.asarray(h, np.float32); q[..., :3] = np.clip(q[..., :3] * (1.16, 1.04, .72) + (14, 8, 0), 0, 255); h = Image.fromarray(q.astype(np.uint8)); cr = crop('props.webp', 'crown'); cr = cr.resize((round(h.width * .30), round(h.width * .30 * cr.height / cr.width)), Image.LANCZOS)
o = Image.new('RGBA', (h.width + 20, h.height + 40)); o.alpha_composite(h, (10, 40)); o.alpha_composite(cr, (10 + round(h.width * .5 - cr.width / 2), 2)); sv(cut(o, 340), 'gold', 88); print({os.path.basename(f): os.path.getsize(f) // 1024 for f in glob.glob(A + '/*')})
