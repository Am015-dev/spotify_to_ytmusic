#!/usr/bin/env python3
"""Closes one published box in coverage.json as "ours" and writes its Flow prompt cards.   python3 cov-box.py x7 ridge
The box is our own design: the rows of the published box stay as the count of what we did NOT rebuild, our own pieces follow with their tests."""
import json, pathlib, re, subprocess, sys
D = pathlib.Path(__file__).resolve().parent; bid, key = sys.argv[1:3]
file = 'packs' if key in ('lodgers', 'players', 'plans') else key   # the three small packs share one file
d = json.loads(subprocess.run(['node', '-e', f"const w=require('./game/src/data-{file}.js');console.log(JSON.stringify(w.{key}||w))"], cwd=D, capture_output=True, text=True, check=True).stdout)
c = json.loads((D / 'coverage.json').read_text()); b = next(x for x in c['boxes'] if x['id'] == bid); own = json.loads((D / 'boxes-own.json').read_text())[key]
b['items'] = [r for r in b['items'] if not r.get('own')]; b['rules'] = [r for r in b['rules'] if not r.get('own')]
b['switch'] = f"off by default ({d['name']}, our own design in its place)"; b['offered'] = True
for r in b['items'] + b['rules']: r.update(state='ours', note=f"not rebuilt: {d['name']} is our own box ({own['about']}), tested in {file}-test.js"); r.setdefault('pic', {'kind': 'none'}) if 'what' in r else None
for w, n, t in own['items']: b['items'].append({'what': 'Ours: ' + w, 'published': 0, 'ours': n, 'state': 'ours', 'source': 'OWN', 'own': True, 'note': 'our own piece', 'pic': {'kind': t}})
for a, t in own['rules']: b['rules'].append({'rule': 'Ours: ' + a, 'state': 'ours', 'source': 'OWN', 'own': True, 'note': 'our own rule', 'test': f'{file}-test.js: {t}'})
(D / 'coverage.json').write_text(json.dumps(c, indent=1, ensure_ascii=False) + '\n')
style = 'Hand-painted woodland gouache illustration for a cosy forest-critter game, warm autumn earth colours, soft rim light, matte paper texture, no text, no letters, no numbers.'
f = D.parent / 'next-wave/flow-2d/hollowbough' / f'prompts-exp-{bid}-ratio-1x1.json'
f.write_text(json.dumps({'box': bid, 'ratio': '1:1', 'flow_aspect': '1:1', 'style': style, 'cards': [[f'exp-{bid}-{k}', f'{style} {t}'] for k, t in own['pics'].items()]}, indent=1, ensure_ascii=False) + '\n')
print(bid, len(b['items']), 'things', len(b['rules']), 'rules', len(own['pics']), 'prompts')
