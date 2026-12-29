# The phone's picture without one pass each, for ?pass=N (half size: only for checking). python3 offs.py <raw folder> <out>
import sys, os
from PIL import Image, ImageChops
s, o = sys.argv[1:3]
for n in range(1, 13):
    f = f'{s}/phone-off{n}'
    if os.path.exists(f + '.rgba'): i = Image.frombytes('RGBA', (987, 1748), open(f + '.rgba', 'rb').read()); i.save(f'{o}/phone-set-off{n}.webp', quality=74, method=5); m = Image.frombytes('L', i.size, open(f + '.mask', 'rb').read()); i.putalpha(ImageChops.multiply(m, i.getchannel('A'))); i.save(f'{o}/phone-front-off{n}.webp', quality=74, method=5)
