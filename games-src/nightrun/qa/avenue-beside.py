#!/usr/bin/env python3
# Sheet of qa/avenue-shots.js: on top the taxi film and our still scene (proof/still/round-5.jpg), under it six moments of one flight. python3 qa/avenue-beside.py <dir of shots> <round>
import sys, os
from PIL import Image
d, r = sys.argv[1:3]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../proof/'); T = Image.open(P + 'still/round-5.jpg').convert('RGB')
M = ['start', 'light', 'dense', 'pickup', 'boss', 'hit']; g = 8
for dev, cols, s in (('pc', 2, .8), ('phone', 6, .9)):
    ims = [Image.open(f'{d}/{dev}-{m}-new.png').convert('RGB') for m in M]; w, h = [int(v * s) for v in ims[0].size]; W = cols * w + (cols - 1) * g; t = T.resize((W, T.height * W // T.width), Image.LANCZOS); rows = len(M) // cols
    S = Image.new('RGB', (W, t.height + rows * (h + g)), (90, 90, 90)); S.paste(t, (0, 0))
    for i, im in enumerate(ims): S.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * (w + g), t.height + g + (i // cols) * (h + g)))
    S.save(f'{P}avenue/round-{r}-{dev}.jpg', quality=88)
