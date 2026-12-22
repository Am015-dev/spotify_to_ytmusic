# Joins the pictures of journey-shots.js (and later the scenes) into proof/journey/sheet.jpg: python3 journey-sheet.py <dir> name [name ...]
import sys, os
from PIL import Image
d, names = sys.argv[1], sys.argv[2:]
def row(size, w, h, per):
    ims = [Image.open(os.path.join(d, '%s-%d.png' % (n, size))).convert('RGB').resize((w, h), Image.LANCZOS) for n in names if os.path.exists(os.path.join(d, '%s-%d.png' % (n, size)))]
    W = Image.new('RGB', (per * (w + 10) - 10, -(-len(ims) // per) * (h + 10)), '#22301f')
    for i, m in enumerate(ims): W.paste(m, (i % per * (w + 10), i // per * (h + 10)))
    return W
a, b = row(2048, 1024, 573, 3), row(402, 402, 724, 8)
b = b.resize((a.width, round(b.height * a.width / b.width)), Image.LANCZOS)
s = Image.new('RGB', (a.width, a.height + b.height)); s.paste(a, (0, 0)); s.paste(b, (0, a.height))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proof', 'journey'); os.makedirs(out, exist_ok=True); s.save(os.path.join(out, 'sheet.jpg'), quality=82)
