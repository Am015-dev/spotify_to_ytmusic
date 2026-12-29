"""foot-real-passes.py <folder with p00.png .. p12.png> <out.jpg>   (pictures: PASSES=0,1,..,12 node qa/avenue-street-shots.js)
Each of the twelve passes off alone against the picture with all: how much of the picture changes, and the place where it changes most (marked). Text at the top is left out."""
import sys, numpy as np
from PIL import Image, ImageDraw
d, out = sys.argv[1:3]; N = ['', 'film curve', 'noise', 'relief', 'rough and shiny', 'dark gaps', 'shadow', 'light through thin things', 'mirror', 'rain rings (no sunken ground here)', 'rim light', 'air', 'glow of lamps']
L = lambda n: np.asarray(Image.open(f'{d}/p{n:02d}.png').convert('RGB')).astype(float)
A = L(0); W, H, w, h, y0 = 400, 225, 320, 180, 170; S = Image.new('RGB', (4 * (W + 4), 6 * (H + 22))); D = ImageDraw.Draw(S)
for n in range(1, 13):
    B = L(n); x = np.abs(A - B).mean(2); x[:y0] = 0; c = x.cumsum(0).cumsum(1); c = np.pad(c, ((1, 0), (1, 0))); b = c[h:, w:] - c[:-h, w:] - c[h:, :-w] + c[:-h, :-w]; j, i = np.unravel_index(b.argmax(), b.shape)
    t = '%d %s: %.1f %% of the picture, mean %.2f, here %.1f of 255' % (n, N[n], (x > 8).sum() / (x.size - y0 * x.shape[1]) * 100, x[y0:].mean(), b.max() / w / h); print(t)
    k = n - 1; X, Y = (k % 2) * 2 * (W + 4), k // 2 * (H + 22); D.text((X + 4, Y + 5), t + '   (left ON, right OFF)', fill='white')
    for q, M in enumerate((A, B)): S.paste(Image.fromarray(M[j:j + h, i:i + w].astype('uint8')).resize((W, H), Image.LANCZOS), (X + q * (W + 4), Y + 20))
S.save(out, quality=86)
