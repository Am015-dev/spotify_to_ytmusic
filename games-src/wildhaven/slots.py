# Writes asset-slots.json + ASSET-SLOTS.md: every picture slot Wildhaven loads, by stable file name under games/wildhaven/media/.
# Run: python3 slots.py  (build.py and games-src/scripts/ingest-assets.py read asset-slots.json; never hand-edit the outputs).
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(D, '..', '..'))
MEDIA = os.path.join(REPO, 'games', 'wildhaven', 'media')
names = json.loads(re.search(r'var WH_NAMES=(\{.*\});', open(os.path.join(D, 'src', 'names.js'), encoding='utf-8').read(), re.S).group(1))
cards = names.get('cards', {})
data = json.loads(re.search(r'var WH_DATA=(\{.*\});', open(os.path.join(D, 'src', 'data.js'), encoding='utf-8').read(), re.S).group(1))
AN = {a['id']: a for a in data.get('animals', [])}; IC = names.get('icons', {})
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))['items']

# group -> (w, h, transparent, fit, position, where it shows)
G = {
    'animal':      (512, 512, False, 'cover', '50% 40%', 'animal card art; the round animal token that lives in its enclosure on the zoo map'),
    'sponsor':     (384, 512, False, 'cover', '50% 35%', 'sponsor card art'),
    'project':     (512, 320, False, 'cover', '50% 50%', 'conservation project card art'),
    'final':       (512, 512, False, 'cover', '50% 50%', 'final scoring card art'),
    'university':  (384, 512, False, 'cover', '50% 40%', 'university card art'),
    'partner_zoo': (512, 320, False, 'cover', '50% 50%', 'partner zoo card art (a zoo scene from that continent)'),
    'portrait':    (512, 512, False, 'cover', '50% 30%', 'cast portrait: lesson voice lines, journey scenes, rival banner'),
    'backdrop':    (1920, 1080, False, 'cover', '50% 50%', 'story backdrop'),
    'building':    (512, 512, True, 'contain', '50% 100%', 'building picture standing on its hexes on the zoo map and on the build chips'),
    'icon':        (256, 256, True, 'contain', '50% 50%', 'small icon on cards and in the HUD'),
    'action':      (384, 512, False, 'cover', '50% 40%', 'big action card face at the bottom of the play screen'),
    'ui':          (512, 512, True, 'cover', '50% 50%', 'decor'),
    'tile':        (256, 256, False, 'cover', '50% 50%', 'seamless ground texture, repeated over the zoo map hexes'),
    'sprite':      (128, 128, True, 'contain', '50% 100%', 'tiny walking figure on the zoo path'),
}
WHAT = {
    'bg-start': ('scene', 1080, 1920, 'tall park entrance at dawn: journey map and stage start card backdrop'),
    'bg-result': ('scene', 1080, 1920, 'tall happy zoo crowd at sunset: stage-end win card backdrop'),
    'bg-scene': ('scene', 1920, 1080, 'wide zoo landscape: story scene backdrop'),
    'bg-twist': ('scene', 1920, 1080, 'wide stormy sky over the zoo: twist card and lose card backdrop'),
    'bg-title': ('scene', 1920, 1080, 'wide title scene: a lively zoo valley, space for the title at the top centre (PC start screen)'),
    'bg-title-tall': ('scene', 1080, 1920, 'tall title scene: same zoo valley, title space at the top third (phone start screen)'),
    'ui-map': ('scene', 1920, 1080, 'zoo map backdrop under the hex grid (meadow seen from above)'),
    'ui-act-animals': (None, 0, 0, 'Animals action: a keeper leading an animal into an enclosure'),
    'ui-act-build': (None, 0, 0, 'Build action: builders raising a fence and a hut'),
    'ui-act-cards': (None, 0, 0, 'Cards action: a fan of animal cards on a desk'),
    'ui-act-association': (None, 0, 0, 'Association action: a helper shaking hands with a partner zoo'),
    'ui-act-sponsors': (None, 0, 0, 'Sponsors action: a patron handing over a purse'),
    'ui-kiosk': (None, 0, 0, 'kiosk (snack stand), 1 hex'), 'ui-pavilion': (None, 0, 0, 'pavilion (open garden house), 1 hex'),
    'ui-enclosure': (None, 0, 0, 'small enclosure (size 1-2): fence ring with grass'), 'ui-big-enclosure': (None, 0, 0, 'big enclosure (size 3-5): wide fenced paddock'),
    'ui-petting-zoo': (None, 0, 0, 'petting yard with a barn'), 'ui-reptile-house': (None, 0, 0, 'reptile house (glass house)'),
    'ui-large-aviary': (None, 0, 0, 'big bird aviary (net dome)'), 'ui-aviary': (None, 0, 0, 'aviary (spare)'), 'ui-barn': (None, 0, 0, 'barn (spare)'), 'ui-mill': (None, 0, 0, 'mill (spare)'),
    'ui-ic-money': (None, 0, 0, 'money coin icon (spare: the HUD uses hud-money)'), 'ui-ic-appeal': (None, 0, 0, 'appeal star icon (spare: the HUD uses hud-appeal)'), 'ui-ic-conservation': (None, 0, 0, 'conservation leaf icon (spare: the HUD uses hud-cons)'),
    'ui-ic-reputation': (None, 0, 0, 'reputation shield icon'), 'ui-ic-build': (None, 0, 0, 'build hammer icon'), 'ui-ic-cards': (None, 0, 0, 'cards icon'), 'ui-ic-sponsor': (None, 0, 0, 'sponsor icon'),
    'tile-grass': (None, 0, 0, 'grass meadow, seen from above, seamless'), 'tile-water': (None, 0, 0, 'pond water, seen from above, seamless'),
    'tile-rock': (None, 0, 0, 'rocky ground, seen from above, seamless'), 'tile-path': (None, 0, 0, 'sand visitor path, seen from above, seamless'),
    'hud-money': (None, 0, 0, 'HUD money coin (big, top bar)'), 'hud-appeal': (None, 0, 0, 'HUD appeal star (big, top bar)'), 'hud-cons': (None, 0, 0, 'HUD conservation leaf (big, top bar)'),
    'fx-visitor': (None, 0, 0, 'a tiny visitor figure seen from the side, full body, feet at the bottom edge'),
}
NEW = [('hud-money', 'icon'), ('hud-appeal', 'icon'), ('hud-cons', 'icon'), ('bg-title', 'backdrop'), ('bg-title-tall', 'backdrop'), ('tile-grass', 'tile'), ('tile-water', 'tile'), ('tile-rock', 'tile'), ('tile-path', 'tile'), ('fx-visitor', 'sprite')]
items = [(i['stem'], i['kind'], i.get('id', '')) for i in man] + [(s, k, '') for s, k in NEW]
out = []
for stem, kind, cid in items:
    w, h, tr, fit, pos, where = G[kind]
    shows = ''
    m = re.match(r'^([aspf])-(\d+)$', stem)
    if m: shows = cards.get(m.group(1) + str(int(m.group(2))) if m.group(1) != 'f' else 'f' + m.group(2), '') or cards.get(m.group(1) + m.group(2), '')
    if stem in WHAT:
        k2, w2, h2, txt = WHAT[stem]; shows = txt
        if w2: w, h = w2, h2
    if stem.startswith('pt-'): shows = 'portrait of ' + stem[3:]
    if stem.startswith('u-'): shows = 'university ' + stem[2:]
    if stem.startswith('z-PZ-'): shows = 'partner zoo in ' + stem[5:]
    if stem.startswith(('ui-cat-', 'ui-cont-', 'ui-req-')): shows = stem.split('-', 2)[2] + ' icon'
    if kind == 'animal' and shows:
        a = AN.get('a' + str(int(stem[2:])), {})
        shows = f"{shows}: a {'/'.join(dict.fromkeys(IC.get(k, k) for k in a.get('cat', []))) or 'wild'} animal from {'/'.join(IC.get(k, k) for k in a.get('cont', [])) or 'anywhere'}, size {a.get('size', '?')}" 
    have = os.path.exists(os.path.join(MEDIA, stem + '.webp'))
    out.append(dict(slug='wildhaven', stem=stem, group=kind, file=stem + '.webp', w=w, h=h, transparent=tr, fit=fit, pos=pos, shows=shows or stem, where=where, present=have))
json.dump({'note': 'Generated by slots.py. Every picture slot; drop finished files into assets-inbox/wildhaven/ under these names.', 'slots': out},
          open(os.path.join(D, 'asset-slots.json'), 'w', encoding='utf-8'), indent=0, ensure_ascii=False)
L = ['# Wildhaven picture slots (generated by `python3 games-src/wildhaven/slots.py`, do not hand-edit)', '',
     'Every picture the game shows is a stable file under `games/wildhaven/media/`. Drop a finished file into `assets-inbox/wildhaven/` under the',
     'name below (png/jpg/webp, any size at the same aspect or larger), run `python3 games-src/scripts/ingest-assets.py`, then deploy Wildhaven',
     '(`build-all.py --deploy wildhaven`). No code change: the build lists every present file and the page loads it; a missing file falls back',
     'to the drawn placeholder (hex colour, initials, vector icon), a file of another size is cropped by its slot (fit + position below).',
     'Motion (idle bob, hop-in, drop with dust, visitor walk, day/night tint) is CSS/SVG on the picture element, so it works on any image.', '',
     f'{len(out)} slots, {sum(1 for o in out if o["present"])} present now (placeholders), {sum(1 for o in out if not o["present"])} empty (drawn fallback).', '',
     '| File | Group | Size (px) | Aspect | Transparent | Fit / position | Shows | Where | Now |', '|---|---|---|---|---|---|---|---|---|']
from math import gcd
for o in out:
    g = gcd(o['w'], o['h']); asp = f"{o['w'] // g}:{o['h'] // g}"
    L.append(f"| `{o['file']}` | {o['group']} | {o['w']}x{o['h']} | {asp} | {'yes' if o['transparent'] else 'no'} | {o['fit']} {o['pos']} | {o['shows'].replace('|', '/')} | {o['where']} | {'placeholder' if o['present'] else 'empty'} |")
open(os.path.join(D, 'ASSET-SLOTS.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print(len(out), 'slots;', sum(1 for o in out if o['present']), 'present')
