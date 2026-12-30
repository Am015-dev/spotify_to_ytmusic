# Cuts the pieces of box x1 out of trace side=3 (coach.h). python3 coach.py <raw folder> <phone|laptop> <w> <h> <pics folder>: <kind>-coach.webp with <kind>-coach.json for the table; with "cards" after it also guest pictures for the windows into film/art/cards
import json, os, sys
from PIL import Image
src, kind, w, h, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; tall = kind == 'phone'
im = Image.frombytes('RGBA', (w, h), open(os.path.join(src, kind + '-coach.rgba'), 'rb').read()); c = json.load(open(os.path.join(src, kind + '-coach.json')))['cam']
def eye(p): d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * a[i] for i in range(3)); z = -q(c['z']); k = h / 2 / c['h'] / z; return w / 2 + q(c['x']) * k, h / 2 - q(c['y']) * k, k
o = (.72, 2.95, -2.2) if tall else (-.98, 1.05, 0); G = ['pup', 'pig', 'owl', 'goat', 'hen', 'granny', 'magpie', 'frog']
P = [('coach', -2.95, 1.5, 1.95, 2.75), ('horse', -.35, 1.5, .85, 1.4), ('goose', 1.35, 1.5, .6, 1.3), ('flask', 2.75, 1.5, .4, .7)] + [(g, -3.3 + i % 4 * 2.2, -.35 - i // 4 * 1.75, .6, 1.3) for i, g in enumerate(G)]
L, cuts, x = {}, [], 0
for n, dx, dy, half, up in P:
    e = eye((o[0] + dx, o[1] + dy, o[2])); b = [int(max(0, e[0] - half * e[2])), int(max(0, e[1] - up * e[2])), int(min(w, e[0] + half * e[2])), int(min(h, e[1] + .3 * e[2]))]
    g = im.crop(b); g.putalpha(g.getchannel('A').point(lambda v: 0 if v < 46 else round((v - 46) * 255 / 209))); q = g.getbbox(); g = g.crop(q)
    if n in G:
        if 'cards' in sys.argv: s = 220 / max(g.size); g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS).save(os.path.join(out, '..', '..', 'film', 'art', 'cards', 'guest_%s.webp' % n), quality=86, method=5)
        continue
    if 'cards' in sys.argv and n != 'coach': s = 240 / max(g.size); g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS).save(os.path.join(out, '..', '..', 'film', 'art', 'cards', ('loot_flask' if n == 'flask' else 'x1_' + n) + '.webp'), quality=86, method=5)
    if 'cards' in sys.argv and n == 'horse': s = 210 / max(g.size); q2 = g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS); C = Image.new('RGBA', Image.open(os.path.join(out, '..', '..', 'film', 'art', 'cards', 'hattie_run.webp')).size); C.paste(q2, ((C.width - q2.width) // 2, max(0, round(C.height * .90) - q2.height))); C.save(os.path.join(out, '..', '..', 'film', 'art', 'cards', 'x1_ride.webp'), quality=86, method=5)
    cuts.append((x, g)); L[n] = {'r': [x, 0, *g.size], 'f': [round(e[0] - b[0] - q[0], 1), round(e[1] - b[1] - q[1], 1)], 'k': round(e[2], 2)}; x += g.width + 2
o = Image.new('RGBA', (x, max(g.height for _, g in cuts)))
for x, g in cuts: o.paste(g, (x, 0))
o.save(os.path.join(out, kind + '-coach.webp'), quality=84, method=5, alpha_quality=92); json.dump(L, open(os.path.join(out, kind + '-coach.json'), 'w'), separators=(',', ':')); print(kind, o.size)
