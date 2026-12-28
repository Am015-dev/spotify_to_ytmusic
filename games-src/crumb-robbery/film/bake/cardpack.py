"""cardpack.py frames art: ticket photos and the sheet of all poses."""
import sys, os, glob
from PIL import Image, ImageEnhance
src, art = sys.argv[1:3]; os.makedirs(f'{art}/cards', exist_ok=True); t = 0
for f in sorted(glob.glob(src + '/*.png')):
    im = Image.open(f); n = os.path.basename(f)[:-4]; a = im.getchannel('A'); im = ImageEnhance.Brightness(im.convert('RGB')).enhance(1.22); im.putalpha(a); im.save(f'{art}/cards/{n}.webp', quality=80, method=6); t += os.path.getsize(f'{art}/cards/{n}.webp')
print('cards', t)
