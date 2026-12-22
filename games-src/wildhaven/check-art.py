#!/usr/bin/env python3
"""Recompute the art proof for Wildhaven from assets.json and games/wildhaven/media.
Usage: python3 games-src/wildhaven/check-art.py [--md]   (--md rewrites ART-MAP.md)
Exit code 1 if any proof line fails."""
import json, os, sys, hashlib, collections
from PIL import Image, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
MEDIA = os.path.join(ROOT, 'games', 'wildhaven', 'media')
items = json.load(open(os.path.join(HERE, 'assets.json')))['items']
EXPECT = {'animal': 128, 'sponsor': 64, 'project': 32, 'final': 11, 'university': 3, 'partner_zoo': 5}
CARD_KINDS = set(EXPECT) | {'action'}
LABEL = {'animal': 'animals', 'sponsor': 'sponsors', 'project': 'conservation projects', 'final': 'final scoring cards',
         'university': 'universities', 'partner_zoo': 'partner zoos'}

def media(it): return os.path.join(MEDIA, it['stem'] + '.webp')

def placeholder(it):
    p = media(it)
    if not os.path.isfile(p) or os.path.getsize(p) < 1500: return True
    im = Image.open(p).convert('RGBA')
    if min(im.size) < 64 and it['kind'] not in ('icon',): return True
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    return max(ImageStat.Stat(bg.convert('L')).stddev) < 6   # flat grey/solid block

def main():
    lines = []; ok = True
    h = {}
    for it in items: h[it['stem']] = hashlib.sha1(open(media(it), 'rb').read()).hexdigest() if os.path.isfile(media(it)) else None
    src_share = collections.Counter(it['src'] for it in items if it['kind'] in CARD_KINDS)
    # visual share: identical resized bytes
    byhash = collections.Counter(h[it['stem']] for it in items if it['kind'] in CARD_KINDS)
    maxshare = max(max(src_share.values()), max(byhash.values()))
    for k, n in EXPECT.items():
        got = [it for it in items if it['kind'] == k]
        have = sum(1 for it in got if h[it['stem']])
        good = have == n and len(got) == n
        ok &= good
        lines.append(f"{LABEL[k]} {have} of {n} have a picture" + ('' if good else '  FAIL'))
    ph = [it['stem'] for it in items if placeholder(it)]
    ok &= not ph
    lines.append(f"max share {maxshare} (limit 2){'' if maxshare <= 2 else '  FAIL'}; {len(ph)} placeholders{'' if not ph else ' FAIL: ' + ','.join(ph)}")
    ok &= maxshare <= 2
    ui = [it for it in items if it['kind'] not in CARD_KINDS]
    lines.append(f"ui/icons/buildings/actions {sum(1 for it in ui if h[it['stem']])} of {len(ui)} have a picture")
    ok &= all(h[it['stem']] for it in ui)
    act = [it for it in items if it['kind'] == 'action']
    lines.append(f"action cards {len(act)} of 5 have art" + ('' if len(act) == 5 else '  FAIL')); ok &= len(act) == 5
    mb = sum(os.path.getsize(media(it)) for it in items if os.path.isfile(media(it))) / 1e6
    extra = [f for f in os.listdir(MEDIA) if f[:-5] not in h]
    lines.append(f"media {len(items)} files, {mb:.1f} MB (limit 25); {len(extra)} unlisted files in media" + ('' if mb < 25 and not extra else '  FAIL'))
    ok &= mb < 25 and not extra
    folders = sorted({os.path.dirname(it['src']) for it in items})
    lines.append(f"source folders used: {len(folders)}")
    for l in lines: print(l)
    if '--md' in sys.argv:
        o = ['# Wildhaven art map', '',
             'Card pictures are 1890s engraved plates from public-domain natural history books (archive.org item/page in the source column), printed in one brown ink; the rest is reused repo art. Ids are research ids; subject = picture subject. Regenerate with `python3 games-src/wildhaven/check-art.py --md`.', '',
             '## Proof', ''] + ['- ' + l for l in lines] + ['']
        names = {'animal': 'Animals (a-<id>)', 'sponsor': 'Sponsors (s-<id>)', 'project': 'Conservation projects (p-<id>)',
                 'final': 'Final scoring (f-<id>)', 'university': 'Universities (u-<id>)', 'partner_zoo': 'Partner zoos (z-<id>)',
                 'action': 'Action cards', 'ui': 'UI', 'icon': 'Icons', 'building': 'Buildings',
                 'portrait': 'Story cast portraits (pt-<cast id>)', 'backdrop': 'Story backdrops (bg-*)'}
        for k in ['animal', 'sponsor', 'project', 'final', 'university', 'partner_zoo', 'action', 'ui', 'icon', 'building', 'portrait', 'backdrop']:
            o += ['## ' + names[k], '', '| id | stem | source | subject |', '|---|---|---|---|']
            for it in items:
                if it['kind'] == k: o.append(f"| {it['id']} | {it['stem']} | {it['src']} | {it['subject']} |")
            o.append('')
        o += ['## Source folders', ''] + [f'- {f}' for f in folders] + ['']
        open(os.path.join(HERE, 'ART-MAP.md'), 'w').write('\n'.join(o))
    sys.exit(0 if ok else 1)
main()
