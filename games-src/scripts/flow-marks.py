#!/usr/bin/env python3
"""Marks every expansion piece for Google Flow (owner, 22 Dec): needs a picture or not, which kind, how many, prompt ready, picture in.
   python3 scripts/flow-marks.py   reads */coverage.json (boxes after the base box) and next-wave/flow-2d/<slug>/prompts-exp-*.json,
   writes FLOW-EXPANSIONS.md (overview) and flow-marks/<slug>.md (every piece).
A row can say it itself (wins over the guess below): "pic": {"kind": "card|tile|board|portrait|token|3d|none", "count": 12}
A prompt file: next-wave/flow-2d/<slug>/prompts-exp-<box id>-ratio-<5x7|1x1|5x3|...>.json, {"box":"x1","ratio":"5:7","flow_aspect":"3:4","style":"...","cards":[["exp-x1-<name>","<style> <what>"]]}
The finished picture goes to assets-inbox/<slug>/exp-x1-<name>.png, then scripts/ingest-assets.py."""
import collections, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
KINDS = {'card': ('card picture', '5:7', '3:4'), 'tile': ('tile', '1:1', '1:1'), 'board': ('board or map', '5:3', '16:9'), 'portrait': ('person or creature', '1:1', '1:1'), 'token': ('token picture', '1:1', '1:1'), '3d': ('figure (3D source)', '1:1', '1:1')}
NONE = r'\b(cube|coin|score ?pad|pad|tray|lid|bag|box part|insert|rule ?book|leaflet|dice|die|reference|summary|marker|disc|peg|template|ruler|stand|reprint|copies|cost|costs|look only|cosmetic|playmat|sleeve)s?\b'
RULE = [('board', r'\b(board|map|mat|circuit|track|strip|estate|overlay|sheet)s?\b'), ('3d', r'\b(figure|pawn|miniature|mini|ship model|meeple|worker|car)s?\b'),
        ('portrait', r'\b(leader|hero|monster|villain|character|driver|djinn|spirit|governor|patron|god|animal|bird)s?\b'),
        ('card', r'\b(card|event|upgrade|pilot|title|guest|wonder|item|artefact|artifact|booster|one-shot|project|prelude|opener|compan|quest|legend|curse)\w*\b'),
        ('tile', r'\b(tile|building|workshop|site|city|cities|garden|shrine)s?\b'), ('token', r'\b(token|chip|counter|egg|food|badge)s?\b')]
def kind(r):
    p = r.get('pic')
    if isinstance(p, dict) and p.get('kind') in (*KINDS, 'none'): return p['kind'], p.get('count'), 'set'
    w = r.get('what', '').lower()
    if re.search(NONE, w) and not re.search(r'\bcards?\b|\btiles?\b', w): return 'none', 0, 'guess'
    if re.search(r'look only|reprint|score ?pad', w): return 'none', 0, 'guess'
    if re.search(r'\bcards?\b', w) and not re.search(r'\bboards?\b', w): return 'card', None, 'guess'
    for k, x in RULE:
        if re.search(x, w): return k, None, 'guess'
    return '?', None, 'guess'
total = collections.Counter(); over = []; (R / 'flow-marks').mkdir(exist_ok=True)
for f in sorted(p for p in R.glob('*/**/coverage.json') if not {'node_modules', '.staging'} & set(p.parts)):
    d = json.loads(f.read_text()); g = d.get('slug', f.parent.name); boxes = d.get('boxes', [])[1:]
    if not boxes: continue
    ready = collections.defaultdict(set)
    for q in (R / 'next-wave/flow-2d' / g).glob('prompts-exp-*.json'):
        j = json.loads(q.read_text()); ready[j.get('box') or q.name.split('-')[2]] |= {c[0] for c in j['cards']}
    media = {p.stem for p in (R.parent / 'games' / g / 'media').rglob('exp-*')} if (R.parent / 'games' / g / 'media').exists() else set()
    out = [f'# {g}: expansion pieces for Flow (made by scripts/flow-marks.py)', '', 'FLOW = needs a picture. "?" = not clear from its name, the builder decides. Drop finished pictures into `assets-inbox/' + g + '/` under the exact name of the prompt card.', '']
    for b in boxes:
        c = collections.Counter(); rows = []
        for r in b.get('items', []):
            k, n, how = kind(r); n = n if n is not None else r.get('published') if isinstance(r.get('published'), int) else 1
            if k != 'none': c[k] += 1
            t = KINDS.get(k); rows.append(f"| {'**FLOW**' if t else '?' if k == '?' else 'no picture'} | {str(r.get('what')).replace('|', '/')} | {n if k != 'none' else ''} | {t[0] + ', ' + t[1] + ' (Flow ' + t[2] + ')' if t else ''} | {r.get('state')} |")
        s = ready.get(b.get('id'), set()); have = len(s & media); need = sum(v for k, v in c.items() if k != '?')
        total.update({'need': need, 'ready': len(s), 'in': have, '?': c['?']})
        over.append(f"| {g} | {b.get('name', b.get('id'))} | {b.get('id')} | {need or ''} | " + ', '.join(f'{v} {KINDS[k][0]}' for k, v in c.most_common() if k != '?') + f" | {c['?'] or ''} | {len(s) or ''} | {have or ''} |")
        out += [f"## {b.get('id')}: {b.get('name', '')}", '', f"{need} rows need pictures. Prompts ready: {len(s)}. Pictures in: {have}." + (' Prompt cards: ' + ', '.join(f'`{x}`' for x in sorted(s)) if s else ''), '', '| Mark | Piece | Pieces in the box | Kind and shape | In the game |', '|---|---|---|---|---|', *rows, '']
    (R / 'flow-marks' / f'{g}.md').write_text('\n'.join(out))
(R / 'FLOW-EXPANSIONS.md').write_text('\n'.join(['# Expansion pieces to generate in Flow (made by scripts/flow-marks.py, do not edit by hand)', '',
    f"{total['need']} rows of the box lists need pictures (**FLOW**), {total['?']} are not clear from their name (**?**, the builder decides), {total['ready']} prompts ready, {total['in']} pictures in. A row can stand for several pictures and rows can overlap: the exact number of pictures is the number of prompt cards.", '',
    'Generate only where "Prompts ready" has a number: the files `next-wave/flow-2d/<game>/prompts-exp-*.json`. Every single piece: `flow-marks/<game>.md`.', '',
    '| Game | Box | Id | Rows marked FLOW | Kinds | Rows with ? | Prompts ready | Pictures in |', '|---|---|---|---|---|---|---|---|', *over]) + '\n')
print(dict(total), len(over), 'boxes')
