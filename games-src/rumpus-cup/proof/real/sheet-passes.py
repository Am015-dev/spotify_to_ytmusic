"""sheet-passes.py folder out: the pictures made with ?pass=N (folder/N.png, 99 = nothing left out) beside each other, and how much of the picture each pass changes"""
import sys, numpy as np
from PIL import Image, ImageDraw
d, out = sys.argv[1:3]; N = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]; T = {1: 'curve, warm/cold', 2: 'noise', 3: 'bumps', 4: 'rough/shiny', 5: 'dark corners', 6: 'shadow', 7: 'light through', 8: 'mirror', 10: 'rim light', 11: 'air, beam', 12: 'glow'}
op = lambda n: Image.open(f'{d}/{n}.png').convert('RGB'); a = op(99); w, h = a.size; box = (0, int(h * .08), w, int(h * .67)); A = np.asarray(a.crop(box), float); W = 300; H = int((box[3] - box[1]) * W / w); s = Image.new('RGB', (6 * (W + 6), 2 * (H + 26)), (18, 18, 18)); g = ImageDraw.Draw(s)
for i, n in enumerate([99] + N):
    q = op(n).crop(box); x, y = i % 6 * (W + 6), i // 6 * (H + 26); s.paste(q.resize((W, H), Image.LANCZOS), (x, y + 22)); D = np.abs(np.asarray(q, float) - A).max(2); t = 'all passes' if n == 99 else f'without {n} {T[n]}: {100 * (D > 24).mean():.0f} % changed'; g.text((x + 4, y + 5), t, fill=(240, 230, 200)); print(t)
s.save(out, quality=84)
