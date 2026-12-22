#!/usr/bin/env python3
"""The four laws (PLAYBOOK-MISTAKES.md, top), checked by number. Reads <game>/laws.json and coverage.json, writes LAWS.md.
   python3 scripts/laws.py             table of all games
   python3 scripts/laws.py <slug>...   these games only; exit 1 if one of them breaks a law or was not measured (build-all --deploy asks this)"""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
def load(name):
    out = {}
    for p in sorted(R.glob(f'*/**/{name}')):
        if {'node_modules', '.staging'} & set(p.parts): continue
        d = json.loads(p.read_text()); out[d.get('slug', p.parent.name)] = d
    return out
L, C = load('laws.json'), load('coverage.json')
def num(v): return isinstance(v, (int, float)) and not isinstance(v, bool)
def judge(g):
    d = L.get(g, {}); r = []
    eye = d.get('eye', {}); bad = []
    for size, far in (('laptop', 700), ('phone', 362)):
        e = eye.get(size, {})
        if not (num(e.get('touches')) and num(e.get('median')) and num(e.get('far'))) or e['touches'] < 30: bad.append(f'{size} not measured (30 touches)')
        elif e['far'] or e['median'] > far / 2: bad.append(f"{size}: {e['far']} jumps over {far} px, median {e['median']} px")
    r.append(bad)
    e = d.get('next', {}); bad = []
    if not (num(e.get('pictures')) and num(e.get('right')) and num(e.get('waits')) and num(e.get('silent'))) or e['pictures'] < 10: bad.append('not measured (10 pictures shown to a stranger)')
    else:
        if e['right'] < e['pictures']: bad.append(f"stranger right {e['right']} of {e['pictures']}")
        if e['silent']: bad.append(f"{e['silent']} of {e['waits']} waits without a clear line or a lit thing")
    r.append(bad)
    e = d.get('random', {}); bad = []
    if not all(num(e.get(k)) for k in ('games', 'normal', 'easy', 'hint', 'empty')) or e['games'] < 40: bad.append('not measured (40 games)')
    else:
        for k, top, w in (('normal', 10, 'random taps win on Normal'), ('easy', 20, 'random taps win on Easy'), ('hint', 60, 'always the hint wins'), ('empty', 25, 'touches without a choice')):
            if e[k] >= top: bad.append(f'{w}: {e[k]} % (under {top})')
    r.append(bad)
    b = C.get(g, {}).get('boxes', []); bad = []
    if not b: bad.append('not counted')
    else:
        rows = b[0].get('items', []) + b[0].get('rules', [])
        n = [x.get('what') or x.get('rule') for x in rows if x.get('state') in ('missing', 'part')]
        if n: bad.append(f"{len(n)} of {len(rows)} rows of the base box open, first: {n[0][:60]}")
        for x in b[1:]:
            rr = x.get('items', []) + x.get('rules', []); inn = sum(y.get('state') == 'in' for y in rr); op = sum(y.get('state') in ('missing', 'part') for y in rr)
            if inn and op and 'offered' not in x: bad.append(f"box \"{x.get('name')}\" half built: write offered true or false")
            elif inn and op and x['offered']: bad.append(f"box \"{x.get('name')}\" is offered with {op} rows open")
    r.append(bad)
    return r
want = [g for g in sys.argv[1:] if not g.startswith('mainhattan')]   # the two Mainhattan games have their own rules
if len(sys.argv) > 1 and not want: sys.exit(0); games = want or sorted(set(L) | set(C)); H = ['1 The eye stays', '2 Always clear what next', '3 Random taps lose', '4 Nothing missing']
if not want:
    t = ['# The four laws, game by game (made by scripts/laws.py, do not edit by hand)', '', 'yes = measured and kept. Everything else says what breaks it.', '', '| Game | ' + ' | '.join(H) + ' |', '|---|---|---|---|---|']
    ok = 0
    for g in games:
        j = judge(g); ok += not any(j); t.append(f'| {g} | ' + ' | '.join('**yes**' if not b else '; '.join(b).replace('|', '/') for b in j) + ' |')
    (R / 'LAWS.md').write_text('\n'.join(t) + '\n'); print(f'{len(games)} games, {ok} keep all four laws')
    sys.exit(0)
red = 0
for g in games:
    j = judge(g)
    if not any(j): print(f'LAWS PASS {g}'); continue
    said = L.get(g, {}).get('owner_yes')
    for h, b in zip(H, j):
        for x in b: print(f'LAW {h}: {g}: {x}')
    if said: print(f'  published on the owner\'s word all the same: {said}')
    else: red = 1
sys.exit(red)
