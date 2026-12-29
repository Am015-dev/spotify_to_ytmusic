#!/usr/bin/env python3
"""skin-maps.py <man's Textures folder> <out prefix> [size of head] [size of body]: library maps (tga) -> webp.
<out>-head-c / -body-c = colour; -head-n / -body-n: r, g = slope of the normal map, b = gloss map; -hair = colour with its opacity."""
import sys, glob, os
from PIL import Image
src, out = sys.argv[1:3]; hs = int(sys.argv[3]) if len(sys.argv) > 3 else 2048; bs = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
def tga(k):
    f = glob.glob(os.path.join(src, '*_%s.tga' % k)); return Image.open(f[0]) if f else None
for part, s in (('head', hs), ('body', bs)):
    c, n, g = (tga(part + '_' + k).convert('RGB').resize((s, s), Image.LANCZOS) for k in ('color', 'normal', 'specular'))
    c.save('%s-%s-c.webp' % (out, part), quality=86, method=4)
    r, gr, _ = n.split(); Image.merge('RGB', (r, gr, g.convert('L'))).save('%s-%s-n.webp' % (out, part), quality=88, method=4)
h = tga('opacity_color')
if h: h.convert('RGBA').resize((1024, 1024), Image.LANCZOS).save(out + '-hair.webp', quality=84, method=4)
