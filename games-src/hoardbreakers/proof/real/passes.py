"""python3 proof/real/passes.py <folder with p0..p12> <laptop|phone> <sheet.jpg>   each pass switched off alone beside the full picture: how much changes and where most"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
D, z, out = sys.argv[1:4]; N = 'film curve, warm and cold light|noise in every surface|bumps|rough and shiny apart|dark gaps|shadows|light through thin things|damp floor mirrors|light in the water|cold edge on figures|mist, smoke, dust, beam|glow of fire'.split('|')
rd = lambda n: Image.open(f'{D}/p{n}/{z}-turn.png').convert('RGB'); full = rd(0); A = np.asarray(full).astype(int); H, W = A.shape[:2]; w, h = (400, 240) if W < 1500 and z == 'laptop' else (500, 300); o = Image.new('RGB', (w * 6 + 30, (h + 26) * 4 + 10), 'white'); g = ImageDraw.Draw(o); f = ImageFont.load_default(17)
top = int(H * (.10 if z == 'laptop' else .12)); bot = int(H * .6)
for n in range(1, 13):
    try: im = rd(n)
    except FileNotFoundError: continue
    d = np.abs(np.asarray(im).astype(int) - A).max(2)[top:bot]; s = d.cumsum(0).cumsum(1).astype(float); s = np.pad(s, ((1, 0), (1, 0))); b = s[h:, w:] - s[:-h, w:] - s[h:, :-w] + s[:-h, :-w]; y, x = np.unravel_index(b.argmax(), b.shape); y += top; k = (n - 1) % 3; r = (n - 1) // 3
    for i, p in enumerate((full, im)): o.paste(p.crop((x, y, x + w, y + h)), ((k * 2 + i) * w + k * 10, r * (h + 26) + 26))
    g.text((k * (2 * w + 10) + 4, r * (h + 26) + 3), f'{n} {N[n - 1]}: with | without   ({(d > 12).mean() * 100:.0f} % of the board changes)', fill='black', font=f); print(n, N[n - 1], 'mean %.1f, over 12: %.1f %%' % (d.mean(), (d > 12).mean() * 100))
o.save(out, quality=86)
