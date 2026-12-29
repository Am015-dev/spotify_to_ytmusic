"""strip.py folder out.jpg: two rows of 8 pictures (mine, rival), cut to the runner"""
import sys, glob
from PIL import Image
W = 250; s = Image.new('RGB', (W * 8, 200 + 300), (20, 20, 20))
for r, (n, box) in enumerate((('mine', (60, 830, 804, 1420)), ('rival', (404, 520, 804, 1000)))):
    L = sorted(glob.glob(f'{sys.argv[1]}/{n}-*.jpg'))
    for i in range(8): im = Image.open(L[round(i * (len(L) - 1) / 7)]).crop(box); k = min(W / im.width, 300 / im.height); im = im.resize((int(im.width * k), int(im.height * k))); s.paste(im, (i * W, r * 200))
s.save(sys.argv[2], quality=88)
