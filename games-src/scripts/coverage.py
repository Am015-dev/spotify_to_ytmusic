#!/usr/bin/env python3
"""Reads every */coverage.json (format: BRIEF-COMPLETE.md), checks the claims, writes the overview COVERAGE.md and one page per game in coverage/. Exit 1 if a claim does not hold."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
ST = ['in', 'part', 'ours', 'missing', 'not public']
bad, top, body = [], [], []
(R / 'coverage').mkdir(exist_ok=True)
fs = sorted(p for p in R.glob('*/**/coverage.json') if 'node_modules' not in p.parts and '.staging' not in p.parts)
for p in fs:
    try: d = json.loads(p.read_text())
    except Exception as e: bad.append(f'{p.relative_to(R)}: {e}'); continue
    g = d.get('slug', p.parent.name); body = [f'# {g}: what is in, what is missing (made by scripts/coverage.py)\n']
    for b in d.get('boxes', []):
        n = f"{g} / {b.get('name', b.get('id'))}"; I, U = b.get('items', []), b.get('rules', [])
        for r in I + U:
            w = r.get('what') or r.get('rule', '?')
            if r.get('state') not in ST: bad.append(f'{n}: "{w}" has no valid state')
            if not r.get('source'): bad.append(f'{n}: "{w}" has no source')
            if r.get('state') == 'in' and 'what' in r and r.get('published') != r.get('ours'): bad.append(f'{n}: "{w}" is called in, but published {r.get("published")}, ours {r.get("ours")}')
            if r.get('state') == 'in' and 'rule' in r and not r.get('test'): bad.append(f'{n}: rule "{w[:60]}" is called in without a test')
            if r.get('state') in ('part', 'ours', 'not public') and not r.get('note'): bad.append(f'{n}: "{w[:60]}" is {r["state"]} without a note')
        c = lambda L, s: sum(r.get('state') == s for r in L)
        gaps = sum(c(I + U, s) for s in ST[1:]); state = 'complete' if I and U and not gaps else 'not started' if not c(I + U, 'in') and not c(I + U, 'part') else 'incomplete'
        top.append((g, b.get('name', b.get('id')), f"{c(I,'in')} of {len(I)}", f"{c(U,'in')} of {len(U)}", c(I+U,'part'), c(I+U,'ours'), c(I+U,'missing'), c(I+U,'not public'), state))
        body.append(f"### {b.get('name', b.get('id'))} ({b.get('year', '?')}, {b.get('switch', '?')}): {state}\n")
        if I: body += ['| Thing | Published | Ours | State | Source |', '|---|---|---|---|---|'] + [f"| {r.get('what')} | {r.get('published', '')} | {r.get('ours', '')} | {r.get('state')}{': ' + r['note'] if r.get('note') else ''} | {r.get('source', '')} |" for r in I] + ['']
        if U: body += ['| Rule | Change by this box | State | Test |', '|---|---|---|---|'] + [f"| {r.get('rule')} | {(r.get('kind', '') + ': ' if r.get('change') else '') + r.get('change', '')} | {r.get('state')}{': ' + r['note'] if r.get('note') else ''} | {r.get('test', '')} |" for r in U] + ['']
    (R / 'coverage' / f'{g}.md').write_text('\n'.join(body).rstrip() + '\n')
head = ['# What is in, what is missing (made by scripts/coverage.py, do not edit by hand)', '', 'Things and rules: how many are in with the published number and function. A box is complete only when nothing is left in the other columns. Every thing and rule of a game: coverage/<game>.md.', '',
        '| Game | Box | Things in | Rules in | Part | Our own | Missing | Not public | State |', '|---|---|---|---|---|---|---|---|---|'] + ['| ' + ' | '.join(map(str, t)) + ' |' for t in top]
(R / 'COVERAGE.md').write_text('\n'.join(head).rstrip() + '\n')
print(f'{len(fs)} games, {len(top)} boxes, {sum(t[-1] == "complete" for t in top)} complete'); [print('WRONG', b) for b in bad]; sys.exit(bool(bad))
