# joins the pictures of tests/turn-sheet.js into one sheet:  python3 tests/turn-sheet.py <dir with pngs> <sheet.jpg>
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
pc = sorted(glob.glob(d + '/pc-*.png')); ph = sorted(glob.glob(d + '/ph-*.png')); cw, ch, hw, hh = 940, 526, 292, 526; rows = max(len(pc), len(ph))
cols = 2; R = (rows + 1) // 2; s = Image.new('RGB', (cols * (cw + hw + 36) + 12, R * (ch + 44) + 8), 'white'); g = ImageDraw.Draw(s)
for i in range(rows):
    x, y = 12 + (i % 2) * (cw + hw + 36), 6 + (i // 2) * (ch + 44); g.text((x, y + 6), '%d. %s' % (i + 1, os.path.basename(pc[i])[6:-4]), fill='#2b2135', font=f)
    s.paste(Image.open(pc[i]).convert('RGB').resize((cw, ch), 1), (x, y + 34)); s.paste(Image.open(ph[i]).convert('RGB').resize((hw, hh), 1), (x + cw + 10, y + 34))
os.makedirs(os.path.dirname(out), exist_ok=True); s.save(out, quality=84); print(out, s.size)
