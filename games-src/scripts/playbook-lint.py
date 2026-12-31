#!/usr/bin/env python3
"""The playbook stays short and whole. usage: python3 games-src/scripts/playbook-lint.py [--quotes]
Checks: size limits, every link exists, every old section and M number has its row, the owner's words are not lost.
--quotes prints the table "quote -> where it stands now" (made from the old files kept in knowledge/archive/)."""
import pathlib, re, sys
R = pathlib.Path(__file__).resolve().parents[2]; G = R / 'games-src'; A = R / 'knowledge/archive'
MAP, LIST, DOCS = G / 'PLAYBOOK.md', G / 'PLAYBOOK-MISTAKES.md', sorted((G / 'playbook').glob('*.md'))
OLD = [A / 'PLAYBOOK-31DEC.md', A / 'PLAYBOOK-MISTAKES-31DEC.md']
bad = []
for p, kb in [(MAP, 8), (LIST, 20), (R / 'CLAUDE.md', 3)] + [(d, 6) for d in DOCS]:
    if p.stat().st_size > kb * 1024: bad.append(f'too big: {p.relative_to(R)} {p.stat().st_size} bytes, limit {kb} KB')
if not DOCS: bad.append('no feature docs in games-src/playbook/')
for p in [MAP, LIST] + DOCS:
    for l in re.findall(r'\]\(([^)\s]+)\)', p.read_text('utf8')):
        if not re.match(r'[a-z]+:|#', l) and not (p.parent / l.split('#')[0]).exists(): bad.append(f'dead link: {p.relative_to(R)} -> {l}')
text = LIST.read_text('utf8'); have = set()
for row in re.findall(r'^\|(.+)\|\s*$', text, re.M):
    if '](' in row: have.update(re.split(r'[,\s]+', row.split('|')[0].strip()))
want = [f'M{i}' for i in range(1, 73)] + ['M12b'] + list('ABCDEFG')
if OLD[1].exists():
    o = OLD[1].read_text('utf8')
    want += re.findall(r'^(?:### )?([1-6]\.\d+[a-z]?)\b', o, re.M) + re.findall(r'^## (\d)\.', o, re.M)
else: bad.append('old files are not in knowledge/archive/')
miss = [n for n in dict.fromkeys(want) if n not in have]
if miss: bad.append(f'no row "old number -> new place" for {len(miss)} numbers: ' + ' '.join(miss[:30]))
flat = lambda s: re.sub(r'\s+', ' ', s)
quotes = list(dict.fromkeys(q for p in OLD if p.exists() for l in p.read_text('utf8').splitlines() for q in re.findall(r'"([^"]+)"', l)))
live = {p: flat(p.read_text('utf8')) for p in [MAP] + DOCS + [LIST, R / 'CLAUDE.md']}
arch = {p: flat(p.read_text('utf8')) for p in OLD if p.exists()}
where = {q: next((str(p.relative_to(R)) for p, t in [*live.items(), *arch.items()] if f'"{flat(q)}"' in t), None) for q in quotes}
lost = [q for q, w in where.items() if not w]
if lost: bad.append(f'{len(lost)} quotes lost: {lost[:5]}')
# his words in the mistake table ("What he said") must stand in a live page, not only in the archive
if OLD[1].exists():
    said = [q for l in OLD[1].read_text('utf8').splitlines() if re.match(r'\| M\d', l) for q in re.findall(r'"([^"]+)"', l.split('|')[3])]
    gone = [q for q in said if not any(flat(q) in t for t in live.values())]
    if gone: bad.append(f'{len(gone)} of his words in the M rows are only in the archive: {gone[:5]}')
if '--quotes' in sys.argv:
    print('| Quote (first 70 letters) | Stands in |\n|---|---|')
    for q, w in where.items(): print(f'| {q[:70].replace("|", "/")} | {(w or "MISSING").replace("games-src/", "")} |')
    n = sum(1 for w in where.values() if w and w.startswith('knowledge/archive'))
    print(f'\nQuoted strings: {len(quotes)}; in a live page: {len(quotes) - n - len(lost)}; only in the archive: {n}; missing: {len(lost)}')
else:
    print('\n'.join(bad) or f'playbook-lint: ok ({len(DOCS)} docs, {len(quotes)} quotes, 0 lost)')
sys.exit(1 if bad else 0)
