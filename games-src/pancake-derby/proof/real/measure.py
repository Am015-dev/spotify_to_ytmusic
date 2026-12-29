"""measure.py picture ...: median, black under .06, bright over .6, colour strength (480 wide), as in knowledge/3d-look/19-references.md"""
import sys, numpy as np
from PIL import Image
for p in sys.argv[1:]:
    i = Image.open(p).convert('RGB'); a = np.asarray(i.resize((480, 480 * i.height // i.width), Image.BOX)) / 255.; l = a @ (.2126, .7152, .0722); mx = a.max(2)
    print('%-24s median %.2f  black %2.0f %%  bright %2.0f %%  colour %.2f' % (p.split('/')[-1], np.median(l), 100 * (l < .06).mean(), 100 * (l > .6).mean(), ((mx - a.min(2)) / np.maximum(mx, .01)).mean()))
