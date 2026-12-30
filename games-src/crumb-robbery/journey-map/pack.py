"""Pictures of the journey for the page: python3 pack.py <folder with wide.png tall.png loco.png back-*.png from render.py> -> film/journey/*.webp (build.py copies them to media/)."""
import os, sys
from PIL import Image
S = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = os.path.join(D, 'film', 'journey'); C = os.path.join(D, 'film', 'art', 'cards')
save = lambda i, n, q: (i.save(os.path.join(O, 'journey-%s.webp' % n), quality=q, method=6), print(n, i.size, os.path.getsize(os.path.join(O, 'journey-%s.webp' % n)) // 1024, 'KB'))
for n in ('wide', 'tall', 'back-rug', 'back-books', 'back-sofa', 'back-kitchen'):
    f = os.path.join(S, n + '.png')
    if os.path.exists(f): save(Image.open(f).convert('RGB'), n, 80)
def cut(f, h):   # the figure without its empty margin; the soft shadow under it goes too, the map draws its own
    i = Image.open(f).convert('RGBA'); i = i.crop(i.split()[3].point(lambda v: 255 if v > 90 else 0).getbbox()); return i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
for who, look in dict(hush='pip', ledger='sackville', dimple='dumpling', quickpaw='hattie', upshot='toots', kickback='lank', insp='cat').items(): save(cut(os.path.join(C, look + '_stand.webp'), 220), who, 84)
f = os.path.join(S, 'loco.png')
if os.path.exists(f):   # my piece: I ride in the open car behind the engine
    t = Image.open(f).convert('RGBA'); b = t.getbbox(); t = t.crop(b); r = cut(os.path.join(C, 'hattie_stand.webp'), 235); size = (t.width, t.height + 130); x = round(t.width * .19 - r.width / 2)
    front = t.crop((0, round(t.height * .5), round(t.width * .385), t.height))
    base = Image.new('RGBA', size); base.alpha_composite(t, (0, 130)); base.alpha_composite(r, (max(0, x), size[1] - 58 - r.height)); base.alpha_composite(front, (0, 130 + round(t.height * .5))); save(base.crop(base.getbbox()), 'me', 86)
