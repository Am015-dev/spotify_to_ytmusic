#!/usr/bin/env python3
# proof/flight-weapons/TABLE.md out of the lists of qa/weapons-table.js:  python3 qa/weapons-table.py before.json [after.json] > proof/flight-weapons/TABLE.md
import json,sys
A=[json.load(open(p)) for p in sys.argv[1:]]
key=lambda r:(r['kind'],r['id'],str(r['l']))
now=A[-1];old={key(r):r for r in A[0]};two=len(A)>1
HOW={'weapon':'garage, Neon; in a run +1 level at the 2nd and +1 at the 5th UPGRADE','pick-up':'glowing foe, boss','pit stop':'pit stop, Neon','garage':'garage, Neon, equipped','drop':'boss, big foes','button':'button','ship':'always'}
# what the stand cannot trigger (needs a kill, an edge, a dash, low hull, a pit stop): value of the rules, read in the code
RULE={'nr':'kills pay double Neon','bub':'hits bounce off for 2 bars','magb':'pick-ups fly in on the beat','ric':'shots bounce off the edges','leech':'kills repair the hull','splint':'a kill throws 2 shards','dashr':'an empty dash refills once','zone':'points x2 in the ring','decoy':'draws aimed shots','stasis':'shots within 130 crawl','gwell':'pulls pick-ups, bends shots','mag':'pulls in every pick-up','empr':'+1 EMP, meter x2','bomb':'+1 to 2 EMP','fix':'hull +1','dc':'+1 dash charge from level 2','mg':'reach +70 a level','lp':'powers last +30 % a level','wd':'beat window +14 ms','ck':'tier lasts 4 beats longer','db':'dash hurts foes','nx':'Neon +30 %','hl':'repair 1 (bought at the stop)','mh':'max hull +1 (bought at the stop)','rv':'one more life','cl':'kill on the beat leaps on','bt':'dash on the beat slows the world','rc':'shots bounce off the edges','og':'gauge: 8 beats of double fire','as':'shield at low hull','sm':'gems pay more','ni':'interest at the stop','wn':'one full revive','ec':'EMP full after a district','lk':'more drops','cool':'less heat','rgn':'a shield every 50 to 24 s','dsh':'charges come back sooner','ckp':'tier lasts longer','pwd':'SLOW, MAGNET, TEMPO last longer','rev':'returns from death','nmn':'Neon +5 %','tdl':'dash on the beat slows time','nint':'interest','hsk':'see garage card','grd':'reach shrinks, see garage card','pc':'shots go through foes','prc':'shots go through foes','rg':'shoots back','hp':'hull +1','emp':'EMP +1','up':'1 step to the next weapon level','shard':'points','hul':'max hull +1','cres':'+12 % damage a bar without a hit'}
OWN={'laser','swarm','beat','disc','mine','frost','flame','wave','shell','drone','echo','ghost','blade','bolt','well','rail','storm','ring','shield','dash','bubble','charge','shard'}
print('# What every weapon, pick-up, upgrade and button does, measured in the running game'+(' (before > after)' if two else ' (before any change)'))
print('Stand: qa/weapons-table.js: phone, ship still, three dummies ahead, 5 s, same dice. Damage = taken from the dummies a second (plain ship 19.6, with TWIN GUN level 1 51.2). "Drawn" = bodies that only this thing has in the near look; "the same bolts" = nobody can see which weapon or power it is. "Rule" = its condition does not occur in the stand, value read in the code, not measured.\n')
print('| kind | name, level | won by | damage a second | shots a second | other change, measured or rule | drawn in the near look | verdict |\n|---|---|---|---|---|---|---|---|')
B={k:next(r for r in a if r['id']=='pulse' and r['l']==1) for k,a in enumerate(A)};plain=next(r for r in A[0] if r['id']=='plain');lv1={}
n={}
for r in now:
    if r.get('err'):print('|',r['kind'],r['id'],'| ERROR',r['err']);continue
    o=old.get(key(r),r);arm=lambda f:f"{o[f]} > {r[f]}" if two and o[f]!=r[f] else str(r[f])
    b=plain if r['kind']=='weapon' else B[len(A)-1];ch=[]
    if r['me']:ch.append(r['me'])
    if r['ev']!=91:ch.append(f"their shots {r['ev']} instead of 91")
    if r['eb']!='14 of 14':ch.append('their shots left '+r['eb'])
    if r['hurt']==0:ch.append('takes a hit')
    if r['far']>9:ch.append(f"flies {r['far']} units")
    if r['id'] in RULE and not(r['kind']=='weapon'):ch.append('rule: '+RULE[r['id']])
    see=sorted(set(r['look'])&OWN)
    bad=''
    if r['kind']=='weapon' and r['id'] in lv1 or r['kind']=='weapon' and r['l']==1:
        if r['l']==1:lv1[r['id']]=o
        else:
            f=lambda q:q['n']*q['dm'];was='weaker than level 1' if f(o)<f(lv1[r['id']])-.05 else '';is_=f(r)<f(lv1[r['id']])-.05
            if was and two and not is_:bad='REPAIRED: level was '+was
            elif was:bad='level does not work: '+was
            elif abs(r['dps']-lv1[r['id']]['dps'])<.15:bad='level: no gain on the dummies'
    # after: the drawer itself counts bodies, glow and lamps (pix); a sum over 3.3 % away from the plain TWIN GUN ship = something else is on the picture (upgrades that certainly draw nothing, such as interest, stay under 3.1 %); words = what the screen says
    new=[] 
    if two:
        ref=B[1]['pix'];d=max(abs(a-c)/max(c,1) for a,c in zip(r['pix'],ref));own=r['kind']=='weapon' or d>.033
        new=(['its own parts, shots, light'] if own else [])+(['words: '+r['said']] if r.get('said') else [])
        if r['kind']=='drop':new=['large shape of its family, ring, words']
        if r['id'] in('dash','emp'):new=['see '+r['id']+'.jpg, words']
    seen=bool(new) if two else bool(see) or r['kind']=='drop'
    v=bad+(', ' if bad else '')+('works and seen' if seen else 'works, not seen')if not bad else bad+(', seen' if seen else ', not seen')
    n[v]=n.get(v,0)+1
    print('|',' | '.join([r['kind'],f"{r['id']} {r['l']}".strip(),HOW[r['kind']],arm('dps'),arm('n'),'; '.join(ch) or '-',('; '.join(new) or 'no difference in the stand') if two else ' '.join(see) or ('its badge' if r['kind']=='drop' else 'the same bolts'),v]),'|')
print('\nSum: '+', '.join(f'{v} x {k}' for k,v in sorted(n.items(),key=lambda a:-a[1])))
