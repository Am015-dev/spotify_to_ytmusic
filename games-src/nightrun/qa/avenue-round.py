#!/usr/bin/env python3
# One sheet of a round: six moments 0.3 s apart of one fight, laptop above, phone below, phone at twice its size, as sharp as a phone shows it. python3 qa/avenue-round.py <dir of qa/avenue-row.js> <first step> <out.jpg>
import sys
from PIL import Image
d, a, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; N = [a + 18 * k for k in range(6)]; g = 8
P = [Image.open(f'{d}/pc-{n}.png').convert('RGB') for n in N]; H = [Image.open(f'{d}/phone-{n}.png').convert('RGB') for n in N]
w, h = P[0].size; W = 2 * w + g; k = (W - 2 * g) / 3 / H[0].width; hw, hh = int(H[0].width * k), int(H[0].height * k)
Z = Image.new('RGB', (W, 3 * (h + g) + 2 * (hh + g)), (90, 90, 90))
for i, p in enumerate(P): Z.paste(p, ((i % 2) * (w + g), (i // 2) * (h + g)))
for i, p in enumerate(H): Z.paste(p.resize((hw, hh), Image.LANCZOS), ((i % 3) * (hw + g), 3 * (h + g) + (i // 3) * (hh + g)))
Z.save(out, quality=88)
