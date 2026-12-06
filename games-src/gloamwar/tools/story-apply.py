# Writes tools/story_data.py (the story text) into campaign.json. Rules fields (goal, ops, ifs, stars, setup) are never touched.
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import story_data as S
P = os.path.join(D, '..', 'campaign.json'); d = json.load(open(P, encoding='utf-8'))
L = lambda xs: [{'who': w, 'text': t} for w, t in xs]
B = lambda xs: [{'who': w, 'text': t, 'bg': bg} for w, t, bg in xs]
for k, v in S.CAST.items():
    c = d['cast'][k]; c.update(v); c['portrait'] = 'p-' + k
d['story'] = {'hook': S.HOOK, 'motif': S.MOTIF, 'antagonist': S.ANTAGONIST, 'opening': B(S.OPENING),
              'acts': {str(a): B(x) for a, x in S.ACTS.items()}, 'ending': B(S.ENDING)}
for a in d['acts']:
    a['title'], a['blurb'] = S.ACT_TITLES[a['act']]
d['title'] = 'The Long Night'
ids = [c['id'] for c in d['chapters']]; assert set(ids) == set(S.CH), set(ids) ^ set(S.CH)
for c in d['chapters']:
    s = S.CH[c['id']]
    c['title'] = s['t']; c['intro'] = L(s['i']); c['outro'] = L(s['o']); c['brief'] = s['b']; c['sum'] = s['s']; c['bg'] = s['bg']; c['why'] = s['y']
    c['echo'] = [{'f': f, 'v': v, 'who': w, 'text': t, 'tag': g} for f, v, w, t, g in S.ECHO.get(c['id'], [])]
    if not c['echo']: del c['echo']
    if c['id'] in getattr(S, 'MARKS', {}): c['stage']['mark']['label'] = S.MARKS[c['id']]
FLAG_AT = {'coal': 'c03', 'hands': 'c12', 'confess': 'c26', 'keep': 'c30', 'brass': 'c32'}
for f, (q, a, b, ea, eb) in S.CHOICES.items():
    c = next((x for x in d['chapters'] if x.get('choice') and x['choice']['f'] == f), None)
    if c is None:
        c = next(x for x in d['chapters'] if x['id'] == FLAG_AT[f]); c['choice'] = {'f': f, 'q': q, 'a': [a, ea], 'b': [b, eb], 'story': True}
    else:
        c['choice']['q'] = q; c['choice']['a'][0] = a; c['choice']['b'][0] = b
        if ea is not None: c['choice']['a'][1] = ea; c['choice']['b'][1] = eb   # story-only choices: the effect is story text
json.dump(d, open(P, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); open(P, 'a').write('\n')
print('story applied:', len(d['chapters']), 'chapters,', sum(1 for c in d['chapters'] if c.get('choice')), 'choices')
