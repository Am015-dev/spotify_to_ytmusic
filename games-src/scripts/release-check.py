#!/usr/bin/env python3
"""release-check.py <slug> [slug ...]   is every file the game loads really in the release, not only on this machine?
The tests run on the full project folder; the website gets only what git holds. So: games/<slug>/index.html, offline.json and each file it names (without that list: every file of the folder) must be in git
(added is enough, run it after `git add`, before the commit). publish-cloud.sh does. No slug = all games with an offline.json. Exit 1 = do not push."""
import json, pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parents[2]
have = set(subprocess.run(['git', 'ls-files', '-z', '--', 'games'], cwd=R, capture_output=True, text=True, check=True).stdout.split('\0'))
bad = n = 0
for g in sys.argv[1:] or sorted(p.parent.name for p in (R / 'games').glob('*/offline.json')):
    m = R / 'games' / g / 'offline.json'
    if m.exists(): want = ['index.html', 'offline.json'] + [f['p'] for f in json.loads(m.read_text('utf8'))['files']]
    else: want = ['index.html'] + [str(f.relative_to(m.parent)) for f in m.parent.rglob('*') if f.is_file()]   # no Download button, so no list: every file of the folder
    miss = [f for f in dict.fromkeys(want) if 'games/%s/%s' % (g, f) not in have]
    n += len(want); bad += len(miss)
    if miss: print('RELEASE %s: %d file(s) only on this machine: %s' % (g, len(miss), ', '.join(miss[:6])))
print('release: %s (%d files looked up)' % ('FAIL' if bad else 'ok', n)); sys.exit(bool(bad))
