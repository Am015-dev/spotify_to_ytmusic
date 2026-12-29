"""crust.py scans out.webp: the relief (red) and the browning (green) of a scanned slice as a tile for the skins of the runners (real/live.js, mirrored at its edges)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
P = sys.argv[1] + '/bread/FoodCrossSectionSet005_2K-JPG_'; B = (340, 320, 820, 800); g = lambda f: np.asarray(Image.open(P + f).convert('L').crop(B), np.float32)
def level(a, lo, hi): q = N.gaussian_filter(a, lo) - N.gaussian_filter(a, hi); return np.clip(.62 + q / q.std() / 7, 0, 1)
h, l = level(g('Displacement.jpg'), 1.2, 40), level(g('Color.jpg'), 1.5, 60); Image.fromarray((np.stack([h, l, h * 0], -1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(sys.argv[2], quality=90)
