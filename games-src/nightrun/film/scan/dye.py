"""The second gunman's coat, dyed on the finished picture (the library is not here to bake him anew): brown wool -> wine red, so that every gunman is the red one. python3 dye.py <gunner2-c.webp of before> <out>
wear.py has the same colours for the next full bake: then this file is not needed."""
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1])).astype(float); h, w = a.shape[:2]; v, u = np.mgrid[0:h, 0:w] / [[[h]], [[w]]]; x = (u - .5) * 2
coat = (x > 0) & (((x > .275) & (x < .725) & (v < .92)) | ((v > .43) & (v < .835)))   # body half: the trunk; the two sleeves
r, g, b = a[..., 0], a[..., 1], a[..., 2]; coat &= r < 2.0 * g                          # the red lining stays
row = (u > .20) & (u < .42) & (v > .86) & (v < .92) & (abs(r / np.maximum(g, 1) - 1.13) < .10) & (r > 60) & (r > b)   # the skirt of the coat: one small field of gear colour
k = coat | row; a[k, :3] *= [1.12, .40, .42]; print('dyed', coat.sum(), row.sum())
Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA').save(sys.argv[2], quality=88, method=6, exact=True)
