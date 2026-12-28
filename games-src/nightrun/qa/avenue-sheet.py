#!/usr/bin/env python3
# Sheets of qa/avenue-shots.js: old left, new right, six moments. python3 qa/avenue-sheet.py <dir of the old> <dir of the new> <out dir> <round>
import sys, os
from PIL import Image
old, new, out, r = sys.argv[1:5]
M = ['start', 'light', 'dense', 'pickup', 'boss', 'hit']
for dev, cols, s in (('pc', 1, .7), ('phone', 3, .9)):
    ims = [(Image.open(f'{old}/{dev}-{m}-old.png').convert('RGB'), Image.open(f'{new}/{dev}-{m}-new.png').convert('RGB')) for m in M]
    w, h = [int(v * s) for v in ims[0][0].size]; g = 6; pw = 2 * w + g; rows = -(-len(M) // cols)
    S = Image.new('RGB', (cols * pw + (cols - 1) * 24, rows * (h + g)), (90, 90, 90))
    for i, p in enumerate(ims):
        for k, im in enumerate(p): S.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * (pw + 24) + k * (w + g), (i // cols) * (h + g)))
    S.save(f'{out}/round-{r}-{dev}.jpg', quality=86)
# squint test: the dense fight small, grey and blurred, then large again
a = [Image.open(f'{d}/{dev}-dense-{l}.png').convert('L') for dev in ('pc', 'phone') for d, l in ((old, 'old'), (new, 'new'))]
b = [i.resize((i.width // 12, i.height // 12), Image.BOX).resize((int(i.width * 480 / i.height), 480), Image.BICUBIC) for i in a]
S = Image.new('L', (sum(i.width + 6 for i in b), 480), 90); x = 0
for i in b: S.paste(i, (x, 0)); x += i.width + 6
S.save(f'{out}/round-{r}-squint.jpg', quality=86)
