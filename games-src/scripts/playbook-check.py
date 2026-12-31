#!/usr/bin/env python3
"""playbook-check.py brief <job.md>            the job names the worker's playbook (run before every start of a worker)
playbook-check.py <REPORT.md> [--look]      the hand-in has all 15 rules (and the twelve passes) with a proof; rules: games-src/orch/WORKER-PLAYBOOK.md"""
import re, sys
a = sys.argv[1:]
if len(a) == 2 and a[0] == 'brief':
    t = open(a[1]).read()[:2500]; miss = [w for w, k in (('the map and his decisions, games-src/PLAYBOOK.md', 'games-src/PLAYBOOK.md'), ('games-src/orch/WORKER-PLAYBOOK.md', 'WORKER-PLAYBOOK.md'), ('the style page of the game, games-src/styles/<style>.md', 'styles/'), ('the line on machine speed: scripts/turbo.js, no waits', 'turbo.js')) if k not in t]
    print('ok' if not miss else 'MISSING in the first lines: ' + '; '.join(miss)); sys.exit(bool(miss))
if not a: sys.exit(__doc__)
rows = [[c.strip() for c in l.strip().strip('|').split('|')] for l in open(a[0]) if l.count('|') >= 2]
def table(n, words, title):
    got = {}
    for r in rows:
        m = re.match(r'(?:rule|pass)?\s*(\d+)\b', r[0], re.I)
        if m and len(r) >= 3 and re.match(words, r[1], re.I) and len(r[2]) > 3: got[int(m[1])] = r[1].lower()
    miss = [i for i in range(1, n + 1) if i not in got]; no = [i for i, w in got.items() if w.startswith(('no', 'not'))]
    print('%s: %d of %d lines with a proof; missing %s; answered no: %s' % (title, len(got), n, miss or '-', no or '-')); return miss
bad = table(15, r'yes|no|does not apply', 'rules')
if '--look' in a:
    i = next((k for k, r in enumerate(rows) if re.search('seen', ' '.join(r), re.I)), 0); rows = rows[i:]; bad += table(12, r'seen|not seen|does not', 'passes')
t = open(a[0]).read(); m = re.search(r'^#+ *PICTURES\b.*?$(.*?)(?=^#|\Z)', t, re.I | re.M | re.S)
pics = [l for l in (m[1].splitlines() if m else []) if re.search(r'\.(png|jpg|webp)', l)]
if not 1 <= len(pics) <= 8: print('PICTURES: a heading "## PICTURES" with 1 to 8 lines "file | situation | what is wrong and where" is needed, found %d' % len(pics)); bad.append('pictures')
sys.exit(1 if bad else 0)
