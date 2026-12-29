"""python3 race-near-pack.py <near.json of race-town.py> <target 45-race-town-near.js>: per house one flat list: kind (0 box 1 wall front 2 hole 3 disc), material, its numbers in cm"""
import json, sys
d = json.load(open(sys.argv[1])); used = sorted({q[1] for h in d['h'] for q in h}); K = {'b': 0, 'f': 1, 'h': 2, 'd': 3}
o = {'m': [[d['m'][k][0], d['m'][k][1], int(d['m'][k][2] > 0)] for k in used], 'h': [[x for q in h for x in [K[q[0]], used.index(q[1])] + q[2:]] for h in d['h']]}
open(sys.argv[2], 'w').write('/* made by games-src/scripts/blender/race-town.py and race-near-pack.py: what the nearest houses are built from. Not edited by hand */\nFILM.rtownNear = ' + json.dumps(o, separators=(',', ':')) + ';\n')
