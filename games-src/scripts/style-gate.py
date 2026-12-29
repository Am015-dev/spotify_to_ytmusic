#!/usr/bin/env python3
"""style-gate.py <slug> [slug ...]     the style page of a game and the faults the OWNER named for it. Run before work, before a report, before publishing.
--publish   exit 1 while a fault is open or unchecked (styles/faults.json). Way out: check it now and write state gone with a proof (which check, when), or the owner
            ordered it out with the fault known: "owner_yes": "his words, time". Never write one of the two without having it. More than 3 games = a shared change: shown, not stopped."""
import json, pathlib, sys
S = pathlib.Path(__file__).resolve().parent.parent / 'styles'; F = json.loads((S / 'faults.json').read_text('utf8'))
games = [a for a in sys.argv[1:] if not a.startswith('--')]; stop = 0
if not games: sys.exit(__doc__)
for g in games:
    page = [p.name for p in S.glob('*.md') if g in p.read_text('utf8').split('\n')[1]]
    print('%s: read styles/%s' % (g, ', styles/'.join(page) or '?  NO STYLE PAGE NAMES THIS GAME')); stop += not page
    for f in F.get(g, []):
        ok = f['state'] == 'gone' and f.get('proof') or f.get('owner_yes'); stop += not ok
        print('  %-9s "%s" (%s)%s' % (f['state'].upper(), f['said'], f['date'], ' | ' + (f.get('owner_yes') or f['proof']) if f.get('owner_yes') or f.get('proof') else ''))
if '--publish' in sys.argv and stop and len(games) <= 3: sys.exit('publishing stopped by style-gate.py: %d fault(s) of the owner open or not checked' % stop)
