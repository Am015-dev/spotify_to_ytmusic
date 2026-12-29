"""python3 measure.py <folder of the library's Adults, outside the repo> <scratch folder, outside the repo>: the library men in numbers.
Out, all in the scratch folder: head.npz (mean head of the men, spread, points for fit.py), body.json (cross sections of trunk and limbs, mean and spread). Nothing of it goes into the repo but the few means printed in measures.js."""
import sys, os, glob, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../../scan'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../../body-make')
from fbx import bodies
G = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0.]]) * .01; HEADS = '01 02 05 06 08 10 12 14'.split(); R = 512
def man(root, n):
    ms, _ = bodies(f'{root}/Male_Adult_{n}/Export/Male_Adult_{n}.fbx'); m = max(ms, key=lambda q: len(q['v'])); F = next(iter(m['bones'].values()))[1]
    m['V'] = (np.c_[m['v'], np.ones(len(m['v']))] @ F.T)[:, :3] @ G.T; m['J'] = {k.replace('Bip01 ', ''): G @ q[0][:3, 3] for k, q in m['bones'].items()}; m['part'] = np.array([0 if 'body' in q else 1 if 'head' in q else 2 for q in m['mats']])[m['mat']]; return m
def spread_out(m):   # the head laid flat: place at every point of the library's map, the same for all its men
    from lib import raster
    t = m['part'] == 1; c = m['tri'][t]; uv = m['uv'][c]; P = m['V'][m['idx'][c]]; S = np.concatenate([uv * R, np.ones(uv.shape[:2] + (1,))], 2).astype('f4'); _, i, b = raster(S, R, R)
    M = i >= 0; o = np.full((R, R, 3), np.nan); w = np.stack([b[M][:, 0], b[M][:, 1], 1 - b[M].sum(1)], 1); o[M] = (P[i[M]] * w[..., None]).sum(1); return o
def sections(m):   # half widths across a bone: ahead, behind, outer, inner; by rays through the triangles
    V, J, K = m['V'], m['J'], m['tri'][m['part'] == 0]; T = V[m['idx'][K]]; own = np.zeros((len(V), 5))
    for b, q in m['bones'].items():
        k = 1 if 'R Up' in b or 'R Fore' in b or 'R Hand' in b or 'R Fin' in b else 2 if 'R Th' in b or 'R Calf' in b or 'R Foot' in b or 'R Toe' in b else 3 if b[6:8] == 'L ' and 'Clav' not in b else 0; own[q[2], k] += q[3]
    w = own.argmax(1)[m['idx'][K]]; out = {}
    def cuts(name, o, a, x, ts, mine):
        z = np.cross(x, a); z = z / np.linalg.norm(z); T_ = T[mine]; res = []
        for t in ts:
            d = (T_ - o - a * t) @ a; hit = (d.min(1) < 0) & (d.max(1) > 0); pts = []
            for q, e in zip(T_[hit], d[hit]):
                for i, j in ((0, 1), (1, 2), (2, 0)):
                    if e[i] * e[j] < 0: k = e[i] / (e[i] - e[j]); pts.append(q[i] + (q[j] - q[i]) * k)
            if len(pts) < 6: res.append([np.nan] * 4); continue
            p = np.array(pts) - o - a * t; X, Z = p @ x, p @ z; res.append([X.max(), -X.min(), Z.max(), -Z.min()])
        out[name] = res
    n = lambda v: v / np.linalg.norm(v); up = np.array([0, 1., 0]); X = np.array([1., 0, 0])
    for nm, a, b in (('upperarm', 'R UpperArm', 'R Forearm'), ('forearm', 'R Forearm', 'R Hand')): d = n(J[b] - J[a]); L = np.linalg.norm(J[b] - J[a]); cuts(nm, J[a], d, n(X - d * (d @ X)), np.linspace(.06, .97, 7) * L, (w == 1).any(1)); out[nm + '_len'] = L
    for nm, a, b in (('thigh', 'R Thigh', 'R Calf'), ('calf', 'R Calf', 'R Foot')): d = n(J[b] - J[a]); L = np.linalg.norm(J[b] - J[a]); cuts(nm, J[a], d, n(X - d * (d @ X)), np.linspace(.12, .97, 8) * L, (w == 2).all(1)); out[nm + '_len'] = L
    cuts('trunk', np.zeros(3), up, X, np.linspace(.90, 1.50, 11), (w == 0).all(1)); out['shoulder_half'] = J['R UpperArm'][2]; out['hip_half'] = J['R Thigh'][2]; out['high'] = m['V'][:, 1].max(); return out
if __name__ == '__main__':
    root, scratch = sys.argv[1:3]; M = [man(root, n) for n in HEADS]; Q = np.stack([spread_out(m) for m in M]); ok = np.isfinite(Q[..., 0]).all(0); mean = Q.mean(0); sd = np.sqrt(((Q - mean) ** 2).sum(-1).mean(0)); np.savez(scratch + '/head.npz', mean=mean, sd=sd, ok=ok, each=Q)
    print('head: shared points', ok.sum(), 'spread between men, mm: mean %.1f, most %.1f' % (np.nanmean(sd[ok]) * 1000, np.nanmax(sd[ok]) * 1000)); B = [sections(m) for m in M]; o = {}
    for k in B[0]: a = np.array([b[k] for b in B], float); o[k] = dict(mean=np.nanmean(a, 0).round(4).tolist(), sd=np.nanstd(a, 0).round(4).tolist()); print(k, json.dumps(np.round(np.array(o[k]['mean']) * 1000).tolist()))
    json.dump(o, open(scratch + '/body.json', 'w'))
