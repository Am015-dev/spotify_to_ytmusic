# The rolling track: six traced pictures of what moves (sleepers, stones, wheels), one below the other. python3 rolls.py <raw folder> <phone|laptop> <w> <h> <out> ; see make.sh. The other lengths (c3, c5, c6) are pressed harder: only seen in motion
import json, sys, os
from PIL import Image
src, kind, w, h, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
F = [Image.frombytes('RGBA', (w, h), open(os.path.join(src, '%s-roll%d.rgba' % (kind, k)), 'rb').read()) for k in range(6)]
b = [f.getchannel('A').getbbox() for f in F]; b = (min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)); W, H = b[2] - b[0], b[3] - b[1]; o = Image.new('RGBA', (W, H * 6))
for k, f in enumerate(F): o.paste(f.crop(b), (0, H * k))
o.save(os.path.join(out, kind + '-roll.webp'), quality=42 if os.path.basename(out)[:1] == 'c' else 72, method=5, alpha_quality=70)
json.dump({'at': [b[0] / w, b[1] / h, W / w, H / h], 'w': W, 'h': H}, open(os.path.join(out, kind + '-roll.json'), 'w'), separators=(',', ':')); print(kind, W, H * 6)
