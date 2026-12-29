# The glow of the lamps that lies over the whole picture, small: live.js lays it over the robbers too. python3 glow.py <raw folder> <phone|laptop> <w> <h> <out> ; stored as the square root of a quarter
import array, os, sys
from PIL import Image
src, kind, w, h, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
a = array.array('f'); a.frombytes(open(os.path.join(src, kind + '-g.glow'), 'rb').read())
Image.frombytes('RGB', (w, h), bytes(min(255, int(255 * (max(0, v) / 4) ** .5 + .5)) for v in a)).save(os.path.join(out, kind + '-glow.webp'), quality=90, method=5)
