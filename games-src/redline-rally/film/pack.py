"""Work folder -> the page's pictures: python pack.py <work> <film folder>"""
import sys, os, json, math, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont; import grade
W, O = sys.argv[1:3]; enc = lambda a: Image.fromarray((np.clip(np.maximum(a, 0) / 8, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8))
def save(i, n, **k): i.save(f'{O}/{n}', method=6, **k); print(n, i.size, os.path.getsize(f'{O}/{n}') // 1024, 'KB')
def ink(i, c):   # the lamps' glow greys the corner limits: the numbers once more, dark, at the very same place
    m = np.array(c['m']).reshape(4, 4).T; inv = np.linalg.inv(m); W4 = 4; big = i.resize((i.width * W4, i.height * W4), Image.LANCZOS); d = ImageDraw.Draw(big); f = big.height / 2 / math.tan(math.radians(c['fov'] / 2))
    for s in c['signs']:
        p = inv @ np.append(np.array([s['x'], 0, s['z']]) + m[:3, 1] * 152 * s['w'] / 160, 1); k = f / -p[2]; x, y = big.width / 2 + p[0] * k, big.height / 2 - p[1] * k; d.ellipse([x - 54 * s['w'] / 160 * k, y - 54 * s['w'] / 160 * k, x + 54 * s['w'] / 160 * k, y + 54 * s['w'] / 160 * k], fill=(246, 236, 218)); d.text((x, y), str(s['limit']), (14, 10, 18), ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', round(96 * s['w'] / 160 * k)), anchor='mm')
    return big.resize(i.size, Image.LANCZOS)
VIEW = json.load(open(f'{W}/view.json'))['cam']
light = grade.load(f'{W}/light-phone.exr')[..., :3]; save(enc(grade.blur(light, 2)), 'light.webp', quality=88); save(enc(grade.load(f'{W}/env-phone.exr')[..., :3]), 'env.webp', quality=86)
for n, q, lim in (('phone', 86, 350), ('laptop', 84, 700)):
    f = grade.load(f'{W}/front-{n}.exr')[..., 0]; h, w = f.shape; m = Image.fromarray((np.clip(grade.load(f'{W}/mask-{n}.exr')[..., 0], 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); f = Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8)); save(Image.merge('RGB', (m, f, Image.new('L', (w, h)))), f'mask-{n}.webp', quality=62)
    if os.path.exists(f'{W}/shots/hud-{n}.png'): save(Image.open(f'{W}/shots/hud-{n}.png'), f'hud-{n}.webp', quality=80)
    if os.path.exists(f'{W}/look-{n}.exr'):
        i = ink(grade.grade(f'{W}/look-{n}.exr'), VIEW[n])
        while True:
            i.save(f'{O}/set-{n}.webp', quality=q, method=6)
            if os.path.getsize(f'{O}/set-{n}.webp') < lim * 1024: break
            q -= 4
        print('set', n, i.size, q, os.path.getsize(f'{O}/set-{n}.webp') // 1024, 'KB')
