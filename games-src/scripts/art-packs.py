#!/usr/bin/env python3
"""Art prompt packs for Basileia (gloamwar), Wildhaven (wildhaven) and Wickdeep (wickdeep): one ready-to-paste prompt per picture slot.

Reads each game's slot list (gloamwar: ASSET-SLOTS.md tables + src/cards.js; wildhaven: asset-slots.json from slots.py; wickdeep: src/data.js,
src/content.js, art/art-map.json and the card-art pools) and the style prefix in games-src/<game>/ART-BIBLE.md, then writes
  games-src/next-wave/flow-2d/<game>/prompts-art<B>-ratio-<W>x<H>.json    one file per production batch (<= 25 pictures) and picture-tool aspect,
        same {"style", "cards": {slot: prompt}, "meta": {slot: {...}}} format as the other waves; next-wave.py lists them on games/next-wave.html
        as "Art batch <B>"; the meta block carries save_as, target path, size, transparency and background colour for ingest-assets.py
  games-src/gloamwar/asset-slots.json, games-src/wickdeep/asset-slots.json   slot lists for ingest-assets.py (Wildhaven's comes from slots.py)
  games-src/wickdeep/ASSET-SLOTS.md                                           Wickdeep's slot table (Basileia and Wildhaven keep their own)
  games-src/ART-HOWTO.md                                                      the one-page owner guide with per-game counts
Run: python3 games-src/scripts/art-packs.py   then python3 games-src/scripts/next-wave.py"""
import json, math, os, re, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
GS = 'games-src'
rd = lambda p: open(p, encoding='utf-8').read()
GREENISH = re.compile(r'\b(green|grass|leaf|leaves|moss|mossy|frog|turtle|lizard|snake|mamba|python|anaconda|boa|chameleon|iguana|agama|gecko|parrot|lorikeet|macaw|plant|bamboo|jungle|fern|cactus|herb|herbs|poison|slime|ooze|meadow|hedge|vine|kelp|emerald|jade)\b', re.I)
FLOW = [(16 / 9, '16:9'), (4 / 3, '4:3'), (1.0, '1:1'), (3 / 4, '3:4'), (9 / 16, '9:16')]
TITLE = {'gloamwar': 'Basileia', 'wildhaven': 'Wildhaven', 'wickdeep': 'Wickdeep'}

def style_of(g):
    m = re.search(r'## Style prefix.*?```\n(.*?)\n```', rd(f'{GS}/{g}/ART-BIBLE.md'), re.S); return m.group(1).strip()

def flow_aspect(w, h):
    r = w / h; return min(FLOW, key=lambda f: abs(math.log(r / f[0])))[1]

def ratio_of(w, h):
    k = math.gcd(w, h); a, b = w // k, h // k
    return (a, b) if a <= 32 and b <= 32 else (round(w / h * 10), 10)

def md_table(text, heading):
    """Rows (list of cell lists) of the first table after a heading line starting with `heading`."""
    i = text.find(heading); rows = []
    if i < 0: return rows
    for ln in text[i:].split('\n')[0 if heading.startswith('|') else 1:]:
        if ln.startswith('#') and rows: break
        if ln.startswith('|') and not re.match(r'^\|[-| ]+\|$', ln):
            rows.append([c.strip() for c in ln.strip().strip('|').split('|')])
        elif rows and not ln.startswith('|'): break
    return rows[1:]

# ------------------------------------------------------------------ composition per kind of slot (appended after the subject)
MARGIN = 'Keep the whole subject inside the frame with about 6% empty margin on every side.'
def chroma(subject, t):
    if not t: return ''
    return (' Flat chroma magenta #FF00FF background (the subject is green), no ground, no base, no cast shadow.' if GREENISH.search(subject)
            else ' Flat chroma green #00FF00 background, no ground, no base, no cast shadow.')
KIND = {
    'figure': 'One standing tabletop miniature figure seen from the front and slightly above (3/4 top-down, about 30 degrees), full body, feet touching the bottom margin, nothing cut off, the figure fills about 80% of the frame height, centred, only one figure. ' + MARGIN,
    'mounted': 'One tabletop miniature seen from the side and slightly above, facing right, the whole rider and mount inside the frame, hooves on the bottom margin, filling about 85% of the width, only one figure. ' + MARGIN,
    'building': 'One building seen from the front and slightly above (top-down 3/4 board view, about 35 degrees), the whole building inside the frame, its base on the bottom margin, filling about 85% of the width. ' + MARGIN,
    'object': 'One single object, front view, centred, filling about 80% of the frame, crisp readable silhouette at small size. ' + MARGIN,
    'token': 'One single round-readable symbol object, front view, centred, filling about 75% of the frame, bold silhouette that reads at 20 px. ' + MARGIN,
    'portrait': 'Head-and-shoulders portrait, frontal, face in the upper middle third, painted background edge to edge, nothing written.',
    'bust': 'Front 3/4 view from the knees up, slightly from above, face and chest inside the central two-thirds of the frame (the game crops a circle from x 17% to 83%, y 6% to 72%), a dark painted abbey background with a soft vignette, edge to edge.',
    'animal': 'The whole animal in a three-quarter view in its natural habitat, eye level, head in the upper middle, ears, tail and feet inside the central 80% circle (the zoo map crops a round token around 50% 40%), painted background edge to edge.',
    'card': 'Picture for a game card: one strong focal subject in the middle, painted background edge to edge, the top fifth and bottom fifth kept quiet for overlays.',
    'scene': 'Wide establishing scene, eye level, painted edge to edge, main subject in the middle third, the bottom third kept calm and darker for a text card.',
    'tall': 'Tall scene, painted edge to edge, main subject in the middle, the top third open sky for the title, the bottom fifth calm.',
    'table': 'Straight top-down view of a surface, painted edge to edge, no objects in the middle, even light, slightly darker edges.',
    'tile': 'Seamless tileable texture seen straight from above, no focal object, even light, the edges wrap without seams.',
    'sheet': 'Turnaround and style sheet: the listed figures standing side by side in one row, same scale, same light, evenly spaced, each with clear empty space around it.',
}

def prompt_of(style, s):
    w, h, t = s['w'], s['h'], s['transparent']
    p = f"{style} {s['subject'].rstrip('.')}. {KIND[s['kind']]}{chroma(s['subject'], t)}"
    return p + f" Final picture {w}x{h} px; make it at {flow_aspect(w, h)} and at least 1024 px on the long side."

def S(stem, kind, w, h, t, subject, target, where, group, fit='', pos=''):
    return dict(stem=stem, kind=kind, w=w, h=h, transparent=t, subject=subject, target=target, where=where, group=group, fit=fit, pos=pos)

# ------------------------------------------------------------------ Basileia
def gloamwar():
    g = 'gloamwar'; A = rd(f'{GS}/{g}/ASSET-SLOTS.md'); out = []
    story = f'{GS}/{g}/src/art/story/'
    for slot, who, brief in md_table(A, '## Portraits'):
        out.append(S(slot, 'portrait', 512, 512, False, brief, story + slot + '.webp', f'story portrait of {who}: speaker card, live lines on the map', 'portrait'))
    for slot, used, scene in md_table(A, '## Backdrops'):
        subj = scene if not slot.startswith(('open-', 'end-')) else f'Illustration of this story moment, no words in the picture: {scene}'
        out.append(S(slot, 'scene', 1600, 900, False, subj, story + slot + '.webp', f'story backdrop ({used})', 'backdrop'))
    for slot, backs, scene in md_table(A, '## Story vignettes'):
        out.append(S(slot, 'scene', 1600, 900, False, scene + ', keep the main object between x 37% and 63% (phones show only the middle)', story + slot + '.webp', f'story vignette, used when these backdrops are empty: {backs}', 'vignette'))
    for row in md_table(A, '| Slot | Box w x h'):
        slot, box, _, what = row[0], row[1], row[2], row[3]
        if slot.startswith('table.webp'): continue
        bw, bh = (int(x) for x in re.findall(r'\d+', box)[:2])
        kind = 'building' if slot.startswith('bld-') else 'mounted' if slot in ('fig-rider', 'fig-shade', 'fig-siege') else 'figure'
        what = re.sub(r'; cataphracts.*$', '', what)
        out.append(S(slot, kind, bw * 6, bh * 6, True, what, f'games/{g}/media/{slot}.webp', 'map miniature on the board (fitted into its box, anchored at the feet)', 'tabletop', 'contain', '50% 100%'))
    out.append(S('table', 'table', 1600, 1000, False, 'An old dark walnut wargaming table with a purple felt runner and faint gold inlay at the edges', f'{GS}/{g}/src/art/table.webp', 'the wooden table under the board (cover-cropped)', 'table', 'cover', '50% 50%'))
    out.append(S('terrain', 'tile', 1024, 1024, False, 'Painted parchment-and-earth map ground: faint hills, field strokes and pale mosaic speckle in ivory and umber', f'{GS}/{g}/src/art/terrain.webp', 'map ground texture (tiled every 400 map units, multiplied over the regions)', 'table'))
    deck = {'DC': 'Empire, dawn side: gold, purple and lapis, icons and lamps', 'DS': 'Empire army strategy: skutatoi, cataphracts, banners, gold domes',
            'GC': 'Night Court: soot black and deep red, dark lamps, wraiths', 'GS': 'Night Court army strategy: black tents, siege engines, red banners'}
    for cid, dk, typ, title, text in re.findall(r"K\('(\w+)', '(\w+)', '(\w)', '((?:[^'\\]|\\.)*)', '[^']*', \[.*?\], '((?:[^'\\]|\\.)*)'", rd(f'{GS}/{g}/src/cards.js')):
        title = title.replace("\\'", "'"); text = text.replace("\\'", "'")
        out.append(S('card-' + cid, 'card', 400, 240, False, f'Scene for an event card about {title} ({deck[dk]}); show the moment, not the words: {text}', f'{GS}/{g}/src/art/cards/own-{cid}.webp',
                     f'event card picture of {cid} (hand, battle card, card sheet; replaces the borrowed picture)', 'card', 'cover', '50% 50%'))
    b1 = ['table', 'terrain', 'fig-foot', 'fig-rider', 'fig-archer', 'fig-dwarf', 'fig-militia', 'fig-captain', 'fig-hero', 'fig-lantern', 'fig-ghoul', 'fig-brass', 'fig-siege',
          'fig-raider', 'fig-warlord', 'fig-shade', 'fig-minion', 'bld-strong', 'bld-city', 'bld-fort', 'bld-town', 'p-pell', 'p-king', 'citadel', 'camp']
    b2 = [s['stem'] for s in out if s['group'] == 'portrait' and s['stem'] not in b1] + ['hobstead', 'woods', 'river', 'coast', 'plains', 'road', 'kiln', 'open-1', 'end-1', 'card-dc01', 'card-ds01', 'card-gc01', 'card-gs01']
    order = ['backdrop', 'vignette', 'card']
    sheets = [S('sheet-empire', 'sheet', 1920, 1080, True, 'Five Empire miniatures: skutatos with round shield and spear, hooded monk archer, Chaldon smith with hammer, theme militia with scythe, strategos in a purple cloak', '', 'Flow reference only', 'ref'),
              S('sheet-night', 'sheet', 1920, 1080, True, 'Five Night Court miniatures: soldier with a dark lamp on a pole, cult acolyte with a glowing black lamp, salt corsair with a curved sword, horned-helm strategos with a black banner, hooded minion with red eyes', '', 'Flow reference only', 'ref')]
    style_sheet = S('style-sheet', 'scene', 1920, 1080, False, 'Style sheet for the whole game: on one panel, an icon-style portrait bust, a small Empire miniature, a small Night Court miniature, a domed city building and a strip of the palette swatches as painted shapes (no words)', '', 'Flow reference only', 'ref')
    return out, b1, b2, order, [style_sheet] + sheets

# ------------------------------------------------------------------ Wildhaven
SPECIES = {401: 'cheetah', 402: 'lion', 403: 'leopard', 404: 'caracal', 405: 'fennec fox', 406: 'Siberian tiger', 407: 'Sumatran tiger', 408: 'sloth bear', 409: 'Asian black bear', 410: 'yellow-throated marten',
    411: 'grizzly bear', 412: 'jaguar', 413: 'puma', 414: 'coati', 415: 'raccoon', 416: 'brown bear', 417: 'grey wolf', 418: 'Eurasian lynx', 419: 'European badger', 420: 'stoat', 421: 'fur seal', 422: 'Australian sea lion',
    423: 'sea lion', 424: 'dingo', 425: 'barking owl', 426: 'African elephant', 427: 'white rhino', 428: 'giraffe', 429: 'zebra', 430: 'pygmy hippo', 431: 'Asian elephant', 432: 'Indian rhino', 433: 'giant panda',
    434: 'red panda', 435: 'Malayan tapir', 436: 'American bison', 437: 'musk ox', 438: 'reindeer', 439: 'llama', 440: 'mountain tapir', 441: 'European bison', 442: 'moose', 443: 'red deer stag', 444: 'Alpine ibex',
    445: 'crested porcupine', 446: 'dugong', 447: 'red kangaroo', 448: 'koala', 449: 'platypus', 450: 'wombat', 451: 'proboscis monkey', 452: 'bushbaby (galago)', 453: 'white-capped mangabey', 454: 'ring-tailed lemur',
    455: 'black-and-white colobus', 456: 'Barbary macaque', 457: 'mandrill', 458: 'Japanese macaque', 459: 'red-shanked douc', 460: 'spectacled langur', 461: 'tarsier', 462: 'grey langur', 463: 'white-faced capuchin',
    464: 'spider monkey', 465: 'golden lion tamarin', 466: 'red howler monkey', 467: 'squirrel monkey', 468: 'cotton-top tamarin', 469: 'Nile crocodile', 470: 'green mamba', 471: 'desert tortoise', 472: 'rock monitor lizard',
    473: 'red-headed agama', 474: 'reticulated python', 475: 'king cobra', 476: 'Komodo dragon', 477: 'veiled chameleon', 478: 'Chinese water dragon', 479: 'American alligator', 480: 'broad-snouted caiman',
    481: 'Galapagos giant tortoise', 482: 'green anaconda', 483: 'boa constrictor', 484: 'European pond turtle', 485: 'adder', 486: 'wall lizard', 487: 'ribbon snake', 488: 'glass lizard', 489: 'saltwater crocodile',
    490: 'sand goanna', 491: 'frilled lizard', 492: 'inland taipan', 493: 'thorny devil', 494: 'ostrich', 495: 'secretary bird', 496: 'marabou stork', 497: 'greater flamingo', 498: 'shoebill', 499: 'cinereous vulture',
    500: 'griffon vulture', 501: 'peacock', 502: 'great hornbill', 503: 'snowy owl', 504: 'Andean condor', 505: 'bald eagle', 506: 'king vulture', 507: 'greater rhea', 508: 'scarlet macaw', 509: 'golden eagle',
    510: 'white stork', 511: 'American flamingo', 512: 'great horned owl', 513: 'barn owl', 514: 'emu', 515: 'Australian pelican', 516: 'cassowary', 517: 'kookaburra', 518: 'bird of paradise', 519: 'billy goat',
    520: 'sheep', 521: 'pony', 522: 'donkey', 523: 'lop-eared rabbit', 524: 'curly-coated pig', 525: 'guinea pig', 526: 'alpaca', 527: 'rainbow lorikeet', 528: 'wallaby'}
CAST_WH = {'guide': 'Warden Ada, the head keeper and your guide: kind weathered face, green field jacket, a leaf badge', 'rival': 'Juniper, the rival zoo director: sharp smile, rust-red coat, a fox brooch',
           'pip': 'Pip, an eager young keeper: freckles, cap, a paw-print patch', 'marrow': 'Doctor Marrow, the zoo vet: calm, teal scrubs, a stethoscope', 'quill': 'Chair Quill, head of the zoo board: violet suit, a fountain pen',
           'fenn': 'Mr Fenn, the money man: neat moustache, mustard waistcoat, a gold coin', 'lark': 'Professor Lark, a field biologist: round glasses, teal scarf, a notebook',
           'sorrel': 'Captain Sorrel, an explorer: brown hat, compass on a cord', 'ferris': 'Ferris, the night watchman: dark red coat, a ring of keys'}
def wildhaven():
    g = 'wildhaven'; slots = json.load(open(f'{GS}/{g}/asset-slots.json', encoding='utf-8'))['slots']; out = []
    kind = {'animal': 'animal', 'sponsor': 'card', 'project': 'card', 'final': 'card', 'university': 'card', 'partner_zoo': 'card', 'portrait': 'portrait', 'building': 'building',
            'icon': 'object', 'action': 'card', 'tile': 'tile', 'sprite': 'figure', 'ui': 'object'}
    for e in slots:
        st, grp, shows = e['stem'], e['group'], e['shows']
        k = kind.get(grp, 'object')
        if grp == 'animal':
            n = int(st[2:]); m = re.match(r'.*?: an? ([\w/]+) animal from ([\w/]+), size (\d)', shows)
            sz = {'1': 'small', '2': 'small', '3': 'medium-sized', '4': 'large', '5': 'very large'}[m.group(3)] if m else ''
            shows = f'One {SPECIES.get(n, "zoo animal")}' + (f', a {sz} {m.group(1).lower().replace("/", " and ")} from {m.group(2).split("/")[0]}' if m else '')
        elif grp == 'portrait': shows = CAST_WH.get(st[3:], shows)
        elif grp == 'backdrop' or st == 'ui-map': k = 'tall' if e['h'] > e['w'] else 'scene' if grp == 'backdrop' else 'table'
        elif grp == 'sponsor': shows = f'Sponsor card about {shows}: the people or place behind it at a zoo'
        elif grp == 'project': shows = f'Conservation project card about {shows}: the habitat or animals it protects'
        elif grp == 'final': shows = f'End-of-game goal card about {shows}: a zoo scene that shows that goal'
        elif grp == 'university': shows = {'u-U1': 'Keeper College: students in keeper uniforms with an animal', 'u-U2': 'Twin Lab University: two linked lab buildings', 'u-U3': 'Field Studies Institute: researchers in a tent camp'}.get(st, shows)
        elif grp == 'partner_zoo': shows = f'A friendly zoo scene typical of {shows.replace("partner zoo in ", "")}'
        elif grp == 'ui' and st.startswith('ui-frame'): shows = 'An ornamental wooden-and-vine card frame corner piece'
        elif grp == 'ui' and st.startswith('ui-parchment'): shows = 'A sheet of warm field-notebook paper with soft torn edges'
        if grp == 'ui' and st.startswith(('ui-frame', 'ui-parchment')): k = 'object'
        out.append(S(st, k, e['w'], e['h'], bool(e['transparent']), shows, f"games/{g}/media/{e['file']}", e['where'], grp, e.get('fit', ''), e.get('pos', '')))
    b1 = ['ui-map', 'tile-grass', 'tile-water', 'tile-rock', 'tile-path', 'bg-title', 'bg-title-tall', 'ui-enclosure', 'ui-big-enclosure', 'ui-kiosk', 'ui-pavilion', 'ui-reptile-house', 'ui-large-aviary', 'ui-petting-zoo',
          'ui-act-animals', 'ui-act-build', 'ui-act-cards', 'ui-act-association', 'ui-act-sponsors', 'pt-guide', 'pt-rival', 'a-426', 'a-402', 'a-428', 'a-406']
    b2 = ['bg-start', 'bg-result', 'bg-scene', 'bg-twist', 'pt-pip', 'pt-marrow', 'pt-quill', 'pt-fenn', 'pt-lark', 'pt-sorrel', 'pt-ferris', 'fx-visitor',
          'a-401', 'a-403', 'a-429', 'a-430', 'a-433', 'a-447', 'a-448', 'a-457', 'a-469', 'a-497', 'a-501', 'a-508', 'a-503']
    order = ['animal', 'icon', 'building', 'sponsor', 'project', 'final', 'university', 'partner_zoo', 'ui', 'tile', 'sprite', 'backdrop', 'portrait', 'action']
    refs = [S('style-sheet', 'scene', 1920, 1080, False, 'Style sheet for the whole game: on one panel, a giraffe, a flamingo, a small wooden kiosk building, a patch of meadow seen from above and a row of the palette swatches as painted shapes (no words)', '', 'Flow reference only', 'ref'),
            S('sheet-animals', 'sheet', 1920, 1080, False, 'Five zoo animals in three-quarter view: lion, elephant, zebra, chimpanzee, flamingo, on a soft cream paper background', '', 'Flow reference only', 'ref')]
    return out, b1, b2, order, refs

# ------------------------------------------------------------------ Wickdeep
CA_SUBJ = {'melee': ['a heavy cudgel swung at a wax ghoul', 'a duellist lunging with a thin blade', 'a mace cracking a stone shield', 'a halberd sweeping low', 'a war hammer striking sparks', 'a knife fight in a narrow cell'],
    'ranged': ['an arrow loosed down a candlelit corridor', 'a thrown dart glinting in lamplight', 'a wand firing a bolt of light', 'a burning arrow arcing over water'],
    'area': ['a ring of fire bursting across flagstones', 'a gust of wind blowing out candles', 'a furious whirl of blades', 'a spinning saw trap'],
    'poi': ['a green poison vial cracked open', 'a sour cloud of fumes'], 'fire': ['a hand wreathed in flame', 'a pot of spiced fire oil', 'wildfire licking up a tapestry', 'a little fire imp laughing', 'an inferno in a crypt'],
    'ice': ['frost spreading over a font', 'a silver moon blade cold as ice'], 'air': ['a howling draught through a bell tower', 'feet lifted by the wind'], 'earth': ['falling rocks from a cave roof', 'a boulder rolling', 'a stamping boot cracking the floor'],
    'light': ['a raised lantern driving back shadows', 'a blessing of warm light', 'a candle held high', 'a brave knight lit from above'], 'dark': ['a cloak melting into darkness', 'a figure vanishing in smoke', 'dread eyes in the dark'],
    'heal': ['a healing draught glowing gold', 'holy water poured on a wound', 'a bandaged hand', 'a comforting hand on a shoulder'], 'shield': ['a big wall shield braced', 'a moon-silver buckler', 'a swashbuckler parrying', 'a waxed leather coat', 'a burning shield'],
    'retal': ['spiked knee guards', 'a riposte'], 'move': ['quick boots on wet stone', 'sandals splashing through a flooded hall', 'a sprint up stairs', 'leggings with a climbing rope', 'a slide across the floor'],
    'jump': ['a leap off a stool over a pit', 'a jump between ledges'], 'loot': ['a pile of gold and candle stubs', 'a coin purse', 'a quiet theft from a chest'], 'summon': ['a rat crawling from a hole', 'a hound called to heel', 'a parrot on a shoulder'],
    'inv': ['a thief in the shadows'], 'str': ['a giant fist flexing', 'a roar of courage'], 'pers': ['a ring that turns back time', 'a hat with a lucky feather', 'a sealed scroll', 'a loophole in a contract'], 'bless': [], 'other': []}
def wickdeep():
    g = 'wickdeep'; W = f'{GS}/{g}'; own = f'{W}/art/own/'; out = []
    data = rd(f'{W}/src/data.js') + rd(f'{W}/src/content.js')
    def block(name):
        m = re.search(r'D\.' + name + r' = \{(.*?)\n  \};', data, re.S); return m.group(1) if m else ''
    ent = lambda txt: re.findall(r"(\w+):\s*\{ n: '((?:[^'\\]|\\.)*)',(?: role: '((?:[^'\\]|\\.)*)',)?.*?(?:tip: '((?:[^'\\]|\\.)*)')?", txt)
    for hid, n, role, _ in re.findall(r"(\w+): \{ n: '([^']+)', role: '([^']+)', tile: 'dk:\w+'()", block('HERO')):
        out.append(S('hero-' + hid, 'bust', 256, 256, False, f'The hero {n}, {role.lower()}, a candle-abbey adventurer', own + f'hero-{hid}.webp', 'hero token on the board, hero portraits in the party bar and screens', 'hero'))
    for sid, n in re.findall(r"(\w+): \{ n: '([^']+)', tile: 'dk:\w+'", block('SUMMON')):
        what = 'an allied companion' if sid in ('wren', 'hobb', 'ansel') else 'a summoned creature'
        out.append(S('sum-' + sid, 'bust', 256, 256, False, f'{n}, {what}', own + f'sum-{sid}.webp', 'summon or ally token on the board', 'summon'))
    mons = re.findall(r"(\w+):\s*\{ n: '([^']+)', tile: 'dk:\w+'.*?tip: '((?:[^'\\]|\\.)*)'", block('MON') + '\n' + re.search(r'var NEW = \{(.*?)\n  \};', data, re.S).group(1))
    for mid, n, tip in mons:
        out.append(S('mon-' + mid, 'bust', 256, 256, False, f'The monster {n}: {tip.replace(chr(92), "")}', own + f'mon-{mid}.webp', 'monster token on the board, monster info card', 'monster'))
    for bid, n, tip in re.findall(r"(\w+): \{ n: '([^']+)', tile: 'dk:\w+'.*?tip: '((?:[^'\\]|\\.)*)'", block('BOSS')):
        out.append(S('boss-' + bid, 'bust', 256, 256, False, f'The boss {n}: {tip}, huge and menacing', own + f'boss-{bid}.webp', 'boss token on the board, boss intro', 'boss'))
    items = re.findall(r"\{ id: '(i\d+)', n: '([^']+)', slot: '(\w+)',.*?text: '([^']*)'", data)
    items += [(a, b, c, d) for a, b, c, d in re.findall(r"it\('(i\d+)', '([^']+)', '(\w+)', [^\n]*'([^']*)'\)", data)]
    for iid, n, slot, text in items:
        out.append(S('item-' + iid, 'object', 256, 256, True, f'The item {n} ({slot} gear: {text})', own + f'item-{iid}.webp', 'item icon in the shop, the hero sheet and loot', 'item'))
    EL = {'fire': 'a living flame', 'ice': 'a frost crystal', 'air': 'a swirl of wind', 'earth': 'a cracked rock with a sprout', 'light': 'a radiant candle star', 'dark': 'a black moon of smoke'}
    for e, what in EL.items():
        out.append(S('el-' + e, 'token', 256, 256, True, f'Element token {e}: {what}', own + f'el-{e}.webp', 'element token in the element bar and on cards', 'element'))
    CN = {'poi': 'Poison: a dripping green vial', 'wnd': 'Wound: a bleeding cut on a bandage', 'imm': 'Stuck: a foot caught in hardened wax', 'dis': 'Disarm: a dropped broken sword', 'stn': 'Stun: circling stars over a bell',
          'mud': 'Muddle: a swirling spiral of fog', 'inv': 'Hidden: a hood with no face', 'str': 'Strong: a flexed arm with a glow', 'crs': 'Curse: a black candle with a purple flame', 'shd': 'Shield: a round iron shield',
          'ret': 'Retaliate: crossed thorns', 'bls': 'Bless: a halo of warm light'}
    for c, what in CN.items():
        out.append(S('cond-' + c, 'token', 256, 256, True, f'Condition icon {what}', own + f'cond-{c}.webp', 'condition badge above a figure on the board and in the info card', 'condition'))
    PR = {'tile-door': 'A heavy iron-banded oak dungeon door in a stone arch', 'tile-trap': 'A floor trap: a rusty spinning saw blade in a slot', 'tile-chest': 'A small treasure chest with candle stubs and coins',
          'tile-rock-1': 'A large mossy boulder', 'tile-rock-2': 'A pile of fallen rocks', 'tile-rock-3': 'A broken stone pillar stump', 'tile-rubble': 'Loose rubble and broken tiles (difficult ground)'}
    for st, what in PR.items():
        out.append(S(st, 'object', 256, 256, True, what, own + st + '.webp', 'board prop drawn on its hex (rounded plaque)', 'prop'))
    out.append(S('tile-floor', 'tile', 256, 256, False, 'Old abbey flagstone floor with wax drips', own + 'tile-floor.webp', 'board floor texture under every hex', 'prop'))
    for st, w, h, subj, where in (('bg-title', 1600, 900, 'A drowned candle abbey at night, thousands of candles on the steps, four tiny heroes at the gate', 'title screen backdrop (PC)'),
                                 ('bg-title-phone', 720, 1280, 'The same drowned candle abbey seen tall, candles on the steps, four tiny heroes at the gate', 'title screen backdrop (phone)'),
                                 ('bg-end-win', 1280, 720, 'Heroes raising lanterns in a sunrise-lit abbey hall, the dark retreating', 'result screen: win'),
                                 ('bg-end-lose', 1280, 720, 'Snuffed candles in a flooded crypt, a dropped lantern floating', 'result screen: lose'),
                                 ('desk-tavern', 1376, 768, 'A tavern table seen from above, worn oak planks, candle wax, mugs at the far edges only', 'PC desk around the board (tavern)'),
                                 ('desk-vault', 1376, 768, 'A stone vault slab seen from above, cracks and candle wax at the edges only', 'PC desk around the board (vault)'),
                                 ('map-parchment', 512, 512, 'Old water-stained parchment with faint ink coastlines, seamless', 'campaign map paper')):
        out.append(S(st, 'tall' if h > w else 'table' if st.startswith(('desk', 'map')) else 'scene', w, h, False, subj, own + st + '.webp', where, 'backdrop'))
    for st, subj in (('map-node-open', 'A lit candle on a brass holder (an open location pin)'), ('map-node-locked', 'An unlit candle with a small padlock (a locked location pin)'),
                     ('map-node-done', 'A burnt-down candle stub with a ribbon (a finished location pin)'), ('map-node-boss', 'A black candle with a skull-shaped wax drip (a boss location pin)')):
        out.append(S(st, 'token', 256, 256, True, subj, own + st + '.webp', 'campaign map location pin', 'map'))
    pools = re.search(r'var P = \{(.*?)\n  \};', rd(f'{W}/src/ui12.js'), re.S).group(1)
    first = {}
    for kind_, keys in re.findall(r"(\w+): \[([^\]]*)\]", pools):
        for k in re.findall(r"'(\w+)'", keys): first.setdefault(k, kind_)
    have = sorted(f[:-5] for f in os.listdir(f'{W}/art/cards') if f.endswith('.webp'))
    used = collections.Counter()
    for k in have:
        kd = first.get(k, 'other'); lst = CA_SUBJ.get(kd) or CA_SUBJ['light']; subj = lst[used[kd] % len(lst)]; used[kd] += 1
        out.append(S('ca-' + k, 'card', 256, 256, False, f'Ability card art ({kd} cards): {subj}', own + f'ca-{k}.webp', f'painted picture on {kd} ability cards (replaces card picture "{k}")', 'card-art', 'cover', '50% 50%'))
    b1 = ['bg-title', 'bg-title-phone', 'tile-floor', 'desk-tavern', 'hero-warden', 'hero-ringer', 'hero-ratter', 'hero-lamp', 'mon-rat', 'mon-spider', 'mon-wight', 'mon-ogre', 'mon-ghoul', 'mon-hound', 'mon-crab', 'mon-bandit',
          'boss-matron', 'boss-engine', 'boss-abbot', 'boss-unlit', 'tile-door', 'tile-chest', 'tile-trap', 'tile-rock-1', 'map-parchment']
    b2 = [s['stem'] for s in out if s['group'] in ('monster', 'summon') and s['stem'] not in b1] + ['el-' + e for e in EL]
    order = ['condition', 'item', 'prop', 'backdrop', 'map', 'card-art']
    refs = [S('style-sheet', 'scene', 1920, 1080, False, 'Style sheet for the whole game: on one panel, a hero bust with a lantern, a wax ghoul, a treasure chest, a flame token and a row of the palette swatches as painted shapes (no words)', '', 'Flow reference only', 'ref'),
            S('sheet-monsters', 'sheet', 1920, 1080, False, 'Five dungeon monsters: a mire rat, a tallow wight made of candle wax, a quarry ogre, a brine crab, a chain ghoul, on a dark abbey background', '', 'Flow reference only', 'ref')]
    return out, b1, b2, order, refs

# ------------------------------------------------------------------ batches + files
def batches(slots, b1, b2, order):
    by = {s['stem']: s for s in slots}
    for b in (b1, b2): assert all(x in by for x in b), [x for x in b if x not in by]
    assert len(b1) <= 25 and len(b2) <= 25 and not set(b1) & set(b2)
    rest = [s['stem'] for s in sorted(slots, key=lambda s: (order.index(s['group']) if s['group'] in order else len(order), s['stem'])) if s['stem'] not in b1 + b2]
    out = [b1, b2] + [rest[i:i + 25] for i in range(0, len(rest), 25)]
    return {stem: n + 1 for n, b in enumerate(out) for stem in b}

def write(g, slots, bat, refs):
    style = style_of(g); d = f'{GS}/next-wave/flow-2d/{g}'; os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.startswith('prompts-art'): os.remove(os.path.join(d, f))
    files = collections.defaultdict(list)
    for s in slots: files[(bat[s['stem']], flow_aspect(s['w'], s['h']))].append(s)
    for s in refs: files[(1, flow_aspect(s['w'], s['h']))].append(s)
    for (b, fa), lst in sorted(files.items()):
        rw, rh = fa.split(':')
        meta = {'game': g, 'title': TITLE[g], 'count': len(lst)}; cards = {}
        for s in lst:
            ref = s['group'] == 'ref'
            cards[s['stem']] = prompt_of(style, s)
            meta[s['stem']] = dict(tag='ref' if ref else 'art', element=f"{s['group']}: {s['stem']}", save_as=s['stem'] + '.png', target=s['target'], size=f"{s['w']}x{s['h']}",
                                   ratio='%d:%d' % ratio_of(s['w'], s['h']), pri=min(b, 3), wave=f'Art batch {b}', transparent=s['transparent'], bg=('magenta' if GREENISH.search(s['subject']) else 'green') if s['transparent'] else '',
                                   why=('Reference picture: generate first, attach to every later prompt; never drop it into the inbox.' if ref else s['where']))
        json.dump(dict(wave=b, ratio=fa, flow_aspect=fa, style=style,
                       notes=f'{TITLE[g]} art batch {b}, picture tool aspect {fa} (each card names its exact final size). Generate at the flow_aspect, save each result as <slot>.png into assets-inbox/{g}/ and run python3 games-src/scripts/ingest-assets.py. No text in any picture.',
                       meta=meta, cards=cards), open(f'{d}/prompts-art{b}-ratio-{rw}x{rh}.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

def slot_json(g, slots, bat):
    json.dump(dict(note=f'Generated by games-src/scripts/art-packs.py from the game data; ingest-assets.py writes each dropped file to its target.',
                   slots=[dict(slug=g, stem=s['stem'], group=s['group'], file=os.path.basename(s['target']), target=s['target'], w=s['w'], h=s['h'], transparent=s['transparent'],
                               fit=s['fit'], pos=s['pos'], shows=s['subject'], where=s['where'], batch=bat[s['stem']]) for s in slots]),
              open(f'{GS}/{g}/asset-slots.json', 'w', encoding='utf-8'), indent=0, ensure_ascii=False)

def wickdeep_md(slots, bat):
    L = ['# Wickdeep picture slots (generated by `python3 games-src/scripts/art-packs.py`, do not hand-edit)', '',
         'Every picture Wickdeep shows has a stable slot name. Drop `<slot>.png` (or webp/jpg, any size) into `assets-inbox/wickdeep/`, run',
         '`python3 games-src/scripts/ingest-assets.py`: it fits the file to the size below and writes `games-src/wickdeep/art/own/<slot>.webp`.',
         'build.py inlines every file in `art/own/` and it replaces the borrowed picture for that id; a missing slot keeps the current picture.',
         'Board figures are drawn as round tokens cut from x 17-83%, y 6-72% of the picture, props as rounded plaques, so keep faces in the middle.', '',
         f'{len(slots)} slots. Prompts: `games-src/next-wave/flow-2d/wickdeep/prompts-art*.json` (art bible: `ART-BIBLE.md`).', '',
         '| Slot | Batch | Size (px) | Transparent | Shows | Where |', '|---|---:|---|---|---|---|']
    L += [f"| `{s['stem']}` | {bat[s['stem']]} | {s['w']}x{s['h']} | {'yes' if s['transparent'] else 'no'} | {s['subject']} | {s['where']} |" for s in sorted(slots, key=lambda s: (bat[s['stem']], s['stem']))]
    open(f'{GS}/wickdeep/ASSET-SLOTS.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')

GUIDE = '''# Art how-to: making the real pictures for Basileia, Wildhaven and Wickdeep

The games run on placeholder drawings today. Your pictures replace them one by one, with no code change: each picture has a fixed
**slot name**, the game shows the file under that name and keeps the placeholder for every slot you have not made yet.

## Step by step

1. **Open the picture tool** (Google Flow) and start one project per game: "Basileia", "Wildhaven", "Wickdeep".
2. **Paste the style prefix.** Open the game's art bible and copy the block under "Style prefix":
   `games-src/gloamwar/ART-BIBLE.md`, `games-src/wildhaven/ART-BIBLE.md`, `games-src/wickdeep/ART-BIBLE.md`.
   (Every prompt on the to-make page already starts with it, so copying a whole prompt is enough.)
3. **Make the style sheet first.** In batch 1 of each game the first item is `style-sheet` (16:9). Generate 4, keep the best one,
   and set it as the reference image for every later picture of that game (same seed). Also make the `sheet-...` turnaround
   sheet and attach it when you make figures, animals or monsters. These reference pictures never go into the inbox.
4. **Run batch 1.** Open `games/next-wave.html` (on the site: https://am015-dev.github.io/spotify_to_ytmusic/next-wave.html, or the
   file in the repo), tap **Art batch 1**, then the game. Each card shows the slot name, the size, the background colour and the
   prompt with a Copy button. Generate at the aspect written in the prompt ("make it at 3:4 ..."). Batch 1 is the 25 pictures that
   change the look the most (table and board, figures, main enemies, title scene); then batch 2, batch 3 and so on.
5. **Name each file exactly like its slot:** `fig-foot.png`, `p-pell.png`, `a-426.png`, `hero-warden.png`. png, jpg or webp,
   1024 px or larger. Case, `_` instead of `-` and a `(1)` suffix are forgiven. Cut-outs (figures, buildings, items, icons) are made
   on flat green `#00FF00` (magenta `#FF00FF` when the subject is green): leave that background, the script removes it.
6. **Drop the files** into the game's inbox folder: `assets-inbox/gloamwar/`, `assets-inbox/wildhaven/` or `assets-inbox/wickdeep/`.
7. **Run the one command** from the repo folder: `python3 games-src/scripts/ingest-assets.py` (add `--check` first for a dry run).
   It crops and fits every file to its slot, removes the green, converts to webp, puts it where the game reads it and moves your
   original to `done/`. PASS is fine; WARN means look at it (too small, wrong ratio: regenerate at the aspect in the prompt).
8. **Tell the orchestrator** "inbox ready, <game>". It rebuilds and deploys the game; the picture is live after that.

## Coverage

__COVER__

## Slots per game

__TABLE__

Slot details: `games-src/gloamwar/ASSET-SLOTS.md`, `games-src/wildhaven/ASSET-SLOTS.md`, `games-src/wickdeep/ASSET-SLOTS.md`.
Wiring proof (odd sizes stay inside their slot on iPhone Safari and Chromium): `games-src/<game>/ART-WIRING-CHECK.md`.
Regenerate this page and the prompt files: `python3 games-src/scripts/art-packs.py && python3 games-src/scripts/next-wave.py`.
'''

def main():
    rows, cover = [], []
    for g, fn in (('gloamwar', gloamwar), ('wildhaven', wildhaven), ('wickdeep', wickdeep)):
        slots, b1, b2, order, refs = fn()
        assert len({s['stem'] for s in slots}) == len(slots), g
        bat = batches(slots, b1, b2, order); write(g, slots, bat, refs)
        if g != 'wildhaven': slot_json(g, slots, bat)
        if g == 'wickdeep': wickdeep_md(slots, bat)
        nb = max(bat.values())
        cover.append(f'- **{TITLE[g]}** (`{g}`): prompts for **{len(slots)} of {len(slots)}** slots, in {nb} batches (batch 1: {sum(1 for v in bat.values() if v == 1)} pictures), plus {len(refs)} reference sheets.')
        grp = collections.OrderedDict()
        for s in slots: grp.setdefault(s['group'], []).append(s)
        for gname, lst in grp.items():
            bs = sorted({bat[s['stem']] for s in lst}); w = lst[0]
            rows.append(f"| {TITLE[g]} | {gname} | {len(lst)} | {bs[0] if len(bs) == 1 else f'{bs[0]}-{bs[-1]}'} | {w['w']}x{w['h']}{' +' if len({(s['w'], s['h']) for s in lst}) > 1 else ''} | {'cut-out (green)' if w['transparent'] else 'full picture'} | {w['where']} |")
        print(f'{g:10} {len(slots)} slots, {nb} batches, refs {len(refs)}')
    table = '| Game | Slot | Images | Batch | Size (px) | Background | Where it shows |\n|---|---|---:|---|---|---|---|\n' + '\n'.join(rows)
    open(f'{GS}/ART-HOWTO.md', 'w', encoding='utf-8').write(GUIDE.replace('__COVER__', '\n'.join(cover)).replace('__TABLE__', table))

if __name__ == '__main__':
    main()
