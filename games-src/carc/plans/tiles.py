#!/usr/bin/env python3
"""Tiles of the added boxes, read from public tile pictures. Writes ../game/src/exp-data.js.
Line: id | set | name | copies | edges NESW | towns | roads | fields | flags. Sides 0..3 = N,E,S,W; halves 0..7 clockwise from the NW corner.
Towns "01p" = sides 0 and 1 with a banner, "02pp" two banners; roads "23"; fields "4567" or "in01" = no half edge, touches towns 0 and 1."""
import json, os
T = '''
WY_CcCc_l|wy|Two corner towns, a lady (banner)|1|CCCC|03 12p||in01|lady=0
WY_Ccc_l|wy|Three-sided town with a lady|1|CCCF|012||67|lady=0
WY_Cccp_g|wy|Three-sided town and a magic gate (banner)|1|CCCF|012p||67|gate=1
WY_CccM_w|wy|Priory inside a town, wyrm mark|1|CCCF|012||67|mon=1 min=1 wyr=1
WY_CcFF_l|wy|Corner town between two fields, a lady|1|CCFF|01||45 67|lady=0
WY_Cc_w|wy|Corner town, wyrm mark|1|CCFF|01||4567|wyr=1
WY_Cc_l|wy|Corner town with a lady|1|CCFF|01||4567|lady=0
WY_CC_v|wy|Two town edges by a fire hill|1|CCFF|0 1||4567|vol=1
WY_CcRr_l|wy|Corner town with a lady, bending road|1|CCRR|01|23|47 56|lady=0
WY_CcRr_g|wy|Corner town, bending road, magic gate|1|CCRR|01|23|47 56|gate=1
WY_CFcp_w|wy|Town band, wyrm mark (banner)|1|CFCF|02p||23 67|wyr=1
WY_C_w|wy|Town edge, wyrm mark|1|CFFF|0||234567|wyr=1
WY_C_v|wy|Town edge by a fire hill|1|CFFF|0||234567|vol=1
WY_RrC_w|wy|Town edge, bend south to west, wyrm mark|1|CFRR|0|23|2347 56|wyr=1
WY_RrC_g|wy|Town edge, bend south to west, magic gate|1|CFRR|0|23|2347 56|gate=1
WY_CRcR_w|wy|Town band over a tunnel road, wyrm mark|1|CRCR|02|13|23 67|wyr=1 tunnel=1
WY_CRr_w|wy|Town edge, bend east to south, wyrm mark|1|CRRF|0|12|2567 34|wyr=1
WY_CRr_g|wy|Town edge, bend east to south, magic gate|1|CRRF|0|12|2567 34|gate=1
WY_CRRR_l|wy|Town edge with a lady over a junction|1|CRRR|0|1 2 3|27 34 56|lady=0
WY_F_v|wy|Fire hill|1|FFFF|||01234567|vol=1
WY_R_v|wy|Road to a fire hill|1|FFFR||3|01234567|vol=1
WY_Rr_w|wy|Bend in the road, wyrm mark|2|FFRR||23|012347 56|wyr=1
WY_Rr_v|wy|Bend round a fire hill|1|FFRR||23|012347 56|vol=1
WY_RFr_w|wy|Straight road, wyrm mark|1|FRFR||13|0127 3456|wyr=1
WY_RFr_v|wy|Straight road past a fire hill|1|FRFR||13|0127 3456|vol=1
WY_LRRR_w|wy|Priory at three roads, wyrm mark|1|FRRR||1 2 3|0127 34 56|mon=1 wyr=1
WY_RRR_w|wy|Three-way junction, wyrm mark|1|FRRR||1 2 3|0127 34 56|wyr=1
WY_RRR_g|wy|Three-way junction, magic gate|1|FRRR||1 2 3|0127 34 56|gate=1
WY_RrRr_g|wy|Two bends and a magic gate|1|RRRR||03 12|07 1256 34|gate=1
KR_CcCc|kr|Two towns cross, one over the other|1|CCCC|13 02||in01 in01 in01 in01|over=0
KR_CcRR|kr|Corner town with two lanes to its gates|1|CCRR|01|2 3|4 5 6 7|
KR_LC|kr|Priory below a town edge|1|CFFF|0||234567|mon=1
KR_CR|kr|Town edge with a lane from the west|1|CFFR|0|3|23456 7|
KR_CRRr|kr|Lane to a town gate and a bend|1|CRRR|0|3 12|256 34 7|
TW_CccCp|tw|Town of three sides and an edge (banner), tower base|1|CCCC|013p 2||in01|base=c0
TW_CccR|tw|Town gate, tower base|1|CCCR|012|3|6 7|base=c0
TW_Cc|tw|Corner town, tower base in the field|1|CCFF|01||4567|base=f0
TW_CC|tw|Two town edges, tower base|1|CCFF|0 1||4567|base=f0
TW_CcRF|tw|Corner town, lane from the south, tower base|1|CCRF|01|2|4 5 67|base=c0
TW_C|tw|Town edge, tower base|2|CFFF|0||234567|base=f0
TW_CFR|tw|Tower base at a town gate|1|CFRF|0|2|234 567|base=m
TW_RrC|tw|Town edge and a bend, tower base|1|CFRR|0|23|2347 56|base=f0
TW_CRcR|tw|Road bridge over a town, tower base|1|CRCR|02|13|2 3 6 7|base=c0
TW_CRCR|tw|Road between two town edges, tower base|1|CRCR|0 2|13|27 36|base=c0
TW_CRr|tw|Road touching a town edge, tower base|1|CRFR|0|13|2 3456 7|base=f1 touch=1
TW_F|tw|Tower base in the fields|1|FFFF|||01234567|base=m
TW_L|tw|Priory and tower base|1|FFFF|||01234567|mon=1 base=f0
TW_RR|tw|Two lanes meet at a tower base|1|FFRR||2 3|012347 56|base=m
TW_RRR|tw|Three lanes meet at a tower base|1|RRFR||0 1 3|07 12 3456|base=m
TW_RrRr|tw|Two bends, tower base|1|RRRR||03 12|07 1256 34|base=f1
TW_RRRR|tw|Four lanes meet at a tower base|1|RRRR||0 1 2 3|07 12 34 56|base=m
'''
out = []
for l in T.strip().split('\n'):
    i, s, n, c, e, C, R, F, fl = l.split('|')
    o = {'id': i, 'set': s, 'n': n, 'c': int(c), 'e': list(e), 'C': [], 'R': [], 'V': [], 'F': []}
    for t in C.split():
        d = {'e': [int(x) for x in t if x.isdigit()]}
        if 'p' in t: d['p'] = t.count('p')
        o['C'].append(d)
    for t in R.split(): o['R'].append({'e': [int(x) for x in t]})
    for t in F.split():
        if t.startswith('in'): o['F'].append({'h': [], 'ac': [int(x) for x in t[2:]], 'in': 1}); continue
        h = [int(x) for x in t]
        o['F'].append({'h': h, 'ac': [k for k, d in enumerate(o['C']) if any(q in h for sd in d['e'] for q in ((2*sd+7) % 8, (2*sd+2) % 8))]})
    if i in ('KR_CcRR', 'TW_CcRF'):   # the corner town reaches the far corner of the tile, so every field beside a lane touches it
        for f in o['F']: f['ac'] = [0]
    for q in fl.split():
        k, v = q.split('='); o[k] = int(v) if v.isdigit() else v
    # checks: every side in exactly one piece, every free half edge in exactly one field
    for sd in range(4):
        k = sum(sd in d['e'] for d in o['C' if e[sd] == 'C' else 'R']) if e[sd] in 'CR' else 0
        assert k == (e[sd] in 'CR'), (i, 'side', sd)
        for q in (2*sd, 2*sd+1): assert sum(q in f['h'] for f in o['F']) == (e[sd] != 'C'), (i, 'half', q)
    out.append(o)
want = {'wy': 30, 'kr': 5, 'tw': 18}; tot = {}
for o in out: tot[o['set']] = tot.get(o['set'], 0) + o['c']
assert tot == want, tot
cnt = lambda k, s='wy': sum(o['c'] for o in out if o['set'] == s and k in o)
assert (cnt('vol'), cnt('wyr'), cnt('gate'), cnt('lady')) == (6, 12, 6, 6)
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    js = '// generated by plans/tiles.py: the tiles of the added boxes. Always appended after data.js, never reordered (saves hold tile numbers).\n'
    js += 'TT.push(' + ',\n'.join(json.dumps(o, separators=(',', ':'), ensure_ascii=False) for o in out) + ');\n'
    open(os.path.join(here, '..', 'game', 'src', 'exp-data.js'), 'w').write(js)
    print(len(out), tot)
