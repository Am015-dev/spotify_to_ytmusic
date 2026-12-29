"""table.py <robots.jsonl> [title]: the lines of robots.cjs as one table, per robot over all tracks, and places per track"""
import json,sys,collections
R=[json.loads(l) for l in open(sys.argv[1]) if l.strip()];W=['nothing','two','gas','random','poor','middling','good'];F=sorted({r['fps'] for r in R},reverse=True)
mid={(r['track'],r['fps']):r['t'] for r in R if r['who']=='middling'}
print('### '+(sys.argv[2] if len(sys.argv)>2 else sys.argv[1])+'\n\n| robot | pictures/s | races | mean place | won | 8th | s behind middling | walls | s on walls | boosts | slides | brakes by itself, s |\n|---|---|---|---|---|---|---|---|---|---|---|---|')
for w in W:
  for f in F:
    q=[r for r in R if r['who']==w and r['fps']==f]
    if not q: continue
    p=''.join(r['places'] for r in q);m=lambda k:sum(r[k] for r in q)/len(q);b=[r['t']-mid[r['track'],f] for r in q if (r['track'],f) in mid]
    print(f"| {w} | {f} | {len(p)} | {sum(map(int,p))/len(p):.1f} | {p.count('1')*100//len(p)} % | {p.count('8')*100//len(p)} % | {sum(b)/max(1,len(b)):+.1f} | {m('walls'):.1f} | {m('wallT'):.1f} | {m('boosts'):.1f} | {m('slides'):.1f} | {m('help'):.1f} |")
T=list(dict.fromkeys(r['track'] for r in R));print('\nPlaces race by race ('+', '.join(map(str,F))+' pictures/s)\n\n| track | '+' | '.join(W)+' |\n|---|'+'---|'*len(W))
for t in T: print(f'| {t} | '+' | '.join(' '.join(r['places'] for f in F for r in R if r['track']==t and r['who']==w and r['fps']==f) or '-' for w in W)+' |')
