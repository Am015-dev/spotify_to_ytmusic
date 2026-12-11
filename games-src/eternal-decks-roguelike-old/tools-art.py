#!/usr/bin/env python3
"""Copy every picture Eternal Decks uses from the other shelf games into games/eternal-decks/media/ (no new art is made).
Prefixes: dk- = Doorkick Dungeon cards/ or media/, sa- = Sands of Qamar media/, sh- = Shipwreck Isle media/, ec- = Emberclimb media/ (map table).
Also writes art-used.json (key -> source) for ART-MAP.md. Run after changing art keys in src/data.js."""
import os, re, shutil, json, sys
D = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(D, '..', '..'))
G = os.path.join(REPO, 'games'); OUT = os.path.join(G, 'eternal-decks', 'media'); os.makedirs(OUT, exist_ok=True)
EXTRA = ['dk-title', 'dk-table-vault-stone', 'dk-table-tavern', 'dk-back-crypt-bone', 'dk-end-win', 'dk-end-lose', 'dk-ui-node-boss', 'dk-ui-node-done', 'dk-ui-node-locked',
         'dk-camp-morwen', 'dk-camp-pip', 'dk-camp-tansy', 'dk-camp-wrenna', 'dk-camp-hobb', 'dk-camp-grub', 'dk-camp-bodkin', 'dk-pile-treasure', 'dk-title-phone', 'dk-ui-parchment', 'ec-bg-map', 'ec-bg-title-wide']
keys = set(re.findall(r"'((?:dk|sa|sh|ec)-[a-z0-9-]+)'", open(os.path.join(D, 'src', 'data.js')).read())) | set(EXTRA)
def src(k):
    p, n = k[:2], k[3:]
    c = {'dk': [os.path.join(G, 'doorkick-dungeon', 'cards', n + '.webp'), os.path.join(G, 'doorkick-dungeon', 'media', n + '.webp')],
         'sa': [os.path.join(G, 'sands-of-qamar', 'media', n + '.webp')], 'sh': [os.path.join(G, 'shipwreck-isle', 'media', n + '.webp')], 'ec': [os.path.join(G, 'emberclimb', 'media', n + '.webp')]}[p]
    return next((x for x in c if os.path.exists(x)), None)
used, missing = {}, []
for k in sorted(keys):
    s = src(k)
    if not s: missing.append(k); continue
    dst = os.path.join(OUT, k + '.webp')
    if k.startswith('dk-title') or k.startswith('dk-table') or k.startswith('dk-end'):   # big scenes: keep, they are already web-sized
        shutil.copyfile(s, dst)
    else: shutil.copyfile(s, dst)
    used[k] = os.path.relpath(s, REPO)
json.dump(used, open(os.path.join(D, 'art-used.json'), 'w'), indent=0, sort_keys=True)
print('copied', len(used), 'pictures;', 'MISSING: ' + ', '.join(missing) if missing else 'none missing')
sys.exit(1 if missing else 0)
