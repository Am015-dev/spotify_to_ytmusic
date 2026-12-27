#!/usr/bin/env python3
"""Learn the chance to win from the dawns of ai-learn.js. python3 ai-fit.py <weights.js> <games.jsonl[:weight]> ... ; env H=24 hidden, EPOCHS=30
logit = MIX x the old points of ai.js + small net over the facts all islands share + per island: a base, its own facts (also times the days left) and small corrections of the shared facts.
Every tenth game is held back; the report says how well the held-back games are told apart (AUC) and how sure the numbers are (log loss, base = always the island's average)."""
import sys, json, os, re
import numpy as np
H = int(os.environ.get('H', 24)); EPOCHS = int(os.environ.get('EPOCHS', 12)); MIX = float(os.environ.get('MIX', 2)); rng = np.random.default_rng(1)
rows, islands = [], {}
for a in sys.argv[2:]:
    f, _, w = a.partition(':')
    for i, line in enumerate(open(f)):
        g = json.loads(line)
        if g.get('err') or not g['rows']: continue
        n = len(g['rows'])
        for x, o, left, pts in g['rows']: rows.append((g['k'], x, o, left, g['win'], float(w or 1) / n ** .5, i % 10 == 0, pts))
keys = sorted({r[0] for r in rows}); K = {k: i for i, k in enumerate(keys)}
names = {k: sorted({q for r in rows if r[0] == k for q in r[2]}) for k in keys}
isl = np.array([K[r[0]] for r in rows]); X = np.nan_to_num(np.array([r[1] for r in rows], np.float32)); y = np.array([r[4] for r in rows], np.float32)
W = np.array([r[5] for r in rows], np.float32); T = np.array([r[3] / 6 for r in rows], np.float32); held = np.array([r[6] for r in rows]); PTS = np.array([r[7] for r in rows], np.float32); pmean = np.array([PTS[isl == i].mean() for i in range(len(keys))]) * MIX; PTS = (PTS * MIX - pmean[isl]).astype(np.float32)   # the old points: a fixed first guess
M = max(len(v) for v in names.values()); O = np.zeros((len(rows), M), np.float32)
for i, r in enumerate(rows):
    for j, q in enumerate(names[r[0]]): O[i, j] = r[2].get(q) or 0
mean = np.zeros((len(keys), M), np.float32); sd = np.ones((len(keys), M), np.float32)
for k, i in K.items():
    m = isl == i; mean[i] = O[m].mean(0); s = O[m].std(0); sd[i] = np.where(s < 1e-3, 1e3, np.maximum(s, .05))
Z = np.clip((O - mean[isl]) / sd[isl], -3, 4); Z = np.concatenate([Z, Z * T[:, None]], 1)
xm, xs = X.mean(0), np.maximum(X.std(0), .05); X = (X - xm) / xs   # undone in the numbers written out
D = X.shape[1]; rate = np.array([np.average(y[isl == i], weights=W[isl == i]) for i in range(len(keys))])
P = dict(w1=rng.normal(0, .03, (H, D)), b1=np.zeros(H), w2=rng.normal(0, .15, H), w=np.zeros((len(keys), 2 * M)), ws=np.zeros((len(keys), D)), b=np.log((rate + .02) / (1.02 - rate)))
P = {k: v.astype(np.float32) for k, v in P.items()}
S = float(os.environ.get('L2', 15)); L2 = dict(w1=1e-4 * S, b1=0, w2=1e-4 * S, w=4e-3 * S, ws=6e-2 * S, b=1e-4)   # per row of the batch, for own facts per row of that island
A = {k: [np.zeros_like(v), np.zeros_like(v)] for k, v in P.items()}; step = 0
def fwd(ix):
    h = np.maximum(0, X[ix] @ P['w1'].T + P['b1']); s = h @ P['w2'] + (P['w'][isl[ix]] * Z[ix]).sum(1) + (P['ws'][isl[ix]] * X[ix]).sum(1) + P['b'][isl[ix]] + PTS[ix]
    return h, 1 / (1 + np.exp(-np.clip(s, -30, 30)))
def report(ix, t):
    p = np.concatenate([fwd(c)[1] for c in np.array_split(ix, 20)]); q = np.clip(p, 1e-5, 1 - 1e-5); yy = y[ix]; b = np.clip(rate[isl[ix]], 1e-3, .999)
    auc = []
    for i in range(len(keys)):
        m = isl[ix] == i; a, c = q[m & (yy > 0)], q[m & (yy < 1)]
        if len(a) > 5 and len(c) > 5: auc.append((a[:, None] > c[None]).mean())
    ll = lambda p: -(yy * np.log(p) + (1 - yy) * np.log(1 - p)).mean()
    print(f'{t}: loss {ll(q):.4f} (base {ll(b):.4f}), AUC within an island {np.mean(auc):.3f} over {len(auc)}', flush=True)
tr, te = np.where(~held)[0], np.where(held)[0]; BS = 1024
print(len(rows), 'dawns,', len(keys), 'islands,', D, 'shared facts, up to', M, 'own')
for ep in range(EPOCHS):
    lr = 3e-3 * (1 - ep / EPOCHS) + 1e-4; pm = rng.permutation(tr)
    for s in range(0, len(pm), BS):
        ix = pm[s:s + BS]; h, p = fwd(ix); d = (p - y[ix]) * W[ix] / W[ix].mean() / len(ix); g = {}
        g['w2'] = h.T @ d; back = (d[:, None] * P['w2']) * (h > 0); g['w1'] = back.T @ X[ix]; g['b1'] = back.sum(0)
        for k in ('w', 'ws', 'b'): g[k] = np.zeros_like(P[k])
        np.add.at(g['w'], isl[ix], d[:, None] * Z[ix]); np.add.at(g['ws'], isl[ix], d[:, None] * X[ix]); np.add.at(g['b'], isl[ix], d); step += 1
        for k in P:
            G = g[k] + L2[k] * P[k] / (len(keys) if k in ('w', 'ws') else 1); m, v = A[k]; m += .1 * (G - m); v += .001 * (G * G - v)
            P[k] -= lr * (m / (1 - .9 ** step)) / (np.sqrt(v / (1 - .999 ** step)) + 1e-8)
    if ep % 6 == 5 or ep == EPOCHS - 1: report(te, f'epoch {ep + 1} held back')
R = lambda a, n=2: [int(v) if v == int(v) else v for v in np.round(np.asarray(a, float), n).tolist()]
own = {}; P['b1'] = P['b1'] - P['w1'] @ (xm / xs); P['w1'] = P['w1'] / xs; P['b'] = P['b'] - P['ws'] @ (xm / xs) - pmean; P['ws'] = P['ws'] / xs
P['w1'], P['ws'] = P['w1'][:, :-1], P['ws'][:, :-1]   # gifts to come: 0 in a real game
for k, i in K.items():
    L = [j for j in range(len(names[k])) if sd[i, j] < 900]
    own[k] = dict(b=R([P['b'][i]])[0], ws=R(P['ws'][i]), names=[names[k][j] for j in L], mean=R(mean[i, L]), spread=R(np.maximum(sd[i, L], .05)), w=R(P['w'][i, L]), wt=R(P['w'][i, [M + j for j in L]]))
js = 'AIV=' + re.sub(r'(?<![\d.])0\.', '.', json.dumps(dict(mix=MIX, net=dict(w1=[R(r, 3) for r in P['w1']], b1=R(P['b1'], 3), w2=R(P['w2'], 3)), own=own), separators=(',', ':'))).replace('"', "'") + ';\n'
open(sys.argv[1], 'w').write(js); print(len(js) // 1024, 'KB')
