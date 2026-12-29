"""Library man -> our street: BPY=<python with Blender's bpy> WEAR_TMP=<folder> python3 convert.py <folder of the avatar, outside the repo> <name of wear.py WHO>   writes data/<name>.bin, <name>-c.webp (colour), <name>-n.webp (slope x, slope y, gloss); both pictures: head left, body right.
The man is put into the rest pose of avenue-street-cast.js (arms straight along a, legs down, x ahead, y up, z his right) and his 81 bones become our 18, so every recorded step and blow runs unchanged."""
import sys, os, json, glob, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from fbx import bodies
src, name = sys.argv[1:3]; SIZE = 1024; here = os.path.dirname(os.path.abspath(__file__)) + '/data/'; os.makedirs(here, exist_ok=True)
A = lambda *v: np.array(v, float); nrm = lambda v: v / np.linalg.norm(v); G = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0.]]) * .01   # centimetres, z ahead -> metres, x ahead
ms, par = bodies(next(f for f in glob.glob(src + '/Export/*.fbx') if 'facial' not in f)); m = max(ms, key=lambda q: len(q['v'])); import wear as KAI; MAN = KAI.WHO[name]; KIT = MAN.get('kit'); KAI.solid(m, ('helmet', 'equipment') if KIT else ()); L = {k: G @ q[0][:3, 3] for k, q in m['bones'].items()}
F = next(iter(m['bones'].values()))[1]; V = (np.c_[m['v'], np.ones(len(m['v']))] @ F.T)[:, :3] @ G.T; R3 = F[:3, :3]; N = m['n'] @ np.linalg.inv(R3) @ G.T; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
V = V if KIT else KAI.face(src, m, V, G, L['Bip01 Head'], MAN); LOOKS = np.zeros((2, len(V), 3)) if KIT else KAI.looks(m, V, L); LEFT = KAI.kit_uv(m) if KIT else np.array(['head' in q for q in m['mats']])[m['mat']]   # LEFT: what has its place on the left half of the map
wide = A(MAN.get('wide', 1), 1, MAN.get('wide', 1)); V = V * wide; L = {k: q * wide for k, q in L.items()}; print({k[6:]: q.round(3).tolist() for k, q in L.items() if k[6:] in ('MJaw', 'Head')})
j = lambda s: L['Bip01 ' + s]; a = A(0, -.766, .643); a = nrm(a)
def turn(ax, t): ax = nrm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
def bring(u, w): u, w = nrm(u), nrm(w); c = np.cross(u, w); s = np.linalg.norm(c); return np.eye(3) if s < 1e-6 else turn(c, np.arctan2(s, u @ w))
rig = dict(sw=round(float(j('R UpperArm')[2]), 4), ua=round(float(np.linalg.norm(j('R Forearm') - j('R UpperArm'))), 4), fa=round(float(np.linalg.norm(j('R Hand') - j('R Forearm'))), 4), hw=round(float(j('R Thigh')[2]), 4))
M = {}   # bone -> (3x3, from, to)
for b, o in L.items():   # trunk: only pushed to the heights of our joints
    y = np.interp(o[1], [j('Pelvis')[1], j('Neck')[1]], [.93, 1.52]) if o[1] < j('Neck')[1] else o[1] + 1.52 - j('Neck')[1]; M[b] = (np.eye(3), o, A(o[0] if o[1] > 1.5 else o[0], y, o[2]))
for b in L:
    if any(q in b for q in ('Eye', 'Mouth', 'Lip', 'lip', 'Cani', 'Nose', 'Cheek', 'Mass', 'Tongue', 'Jaw')): M[b] = M['Bip01 Head']
def limb(b, p, q, P, Q):   # turned and stretched along the bone, never across
    d, D = q - p, Q - P; R = bring(d, D); u = nrm(d); k = np.linalg.norm(D) / np.linalg.norm(d); M['Bip01 ' + b] = (R @ (np.eye(3) + (k - 1) * np.outer(u, u)), p, P)
for S, s in (('R', 1), ('L', -1)):
    z = A(1, 1, s); hw = rig['hw']; J, K, An = A(0, .93, hw) * z, A(.012, .50, hw + .02) * z, A(0, .09, hw + .025) * z; Sh = A(0, 1.42, rig['sw']) * z; az = a * z; E = Sh + az * rig['ua']; W = E + az * rig['fa']; g = lambda n: j(S + ' ' + n)
    limb(S + ' Thigh', g('Thigh'), g('Calf'), J, K); limb(S + ' Calf', g('Calf'), g('Foot'), K, An); k = .09 / g('Foot')[1]
    for b in ('Foot', 'Toe0'): M[f'Bip01 {S} {b}'] = (np.diag([1, k, 1]), g('Foot'), An)
    limb(S + ' UpperArm', g('UpperArm'), g('Forearm'), Sh, E); limb(S + ' Forearm', g('Forearm'), g('Hand'), E, W); M[f'Bip01 {S} Clavicle'] = (np.eye(3), g('UpperArm'), Sh)
    H = bring(g('Finger2') - g('Hand'), az); M[f'Bip01 {S} Hand'] = (H, g('Hand'), W); palm = A(0, -a[2], a[1]) * z * A(1, 1, -1); ax = np.cross(az, palm)   # curl: from the back of the hand to the palm
    grip = 1. if s > 0 else .38
    for f, c in ((1, 1.), (2, 1.05), (3, 1.1), (4, 1.15)):
        R, at = H, W + H @ (g(f'Finger{f}') - g('Hand')); o = g(f'Finger{f}')
        for n, t in (('', 1.15), ('1', 1.45), ('2', .85)):
            b = f'Finger{f}{n}'; at = at + R @ (g(b) - o); o = g(b); R = turn(ax, t * grip * c) @ R; M[f'Bip01 {S} {b}'] = (R, o, at)
    R, at, o = H, W + H @ (g('Finger0') - g('Hand')), g('Finger0')
    for n, t in (('', .50), ('1', .35), ('2', .55)): b = 'Finger0' + n; at = at + R @ (g(b) - o); o = g(b); R = turn(az * s if n == '' else ax, t * (.4 + .6 * grip) * (1 if n else -1)) @ R; M[f'Bip01 {S} {b}'] = (R, o, at)
O18 = {'Pelvis': {0: 1}, 'Spine': {0: .5, 1: .5}, 'Spine1': {1: 1}, 'Spine2': {1: 1}, 'Neck': {1: .6, 2: .4}}
def to18(b):
    b = b[6:]
    if b in O18: return O18[b]
    if b[:2] in ('R ', 'L '):
        k = 3 if b[0] == 'L' else 0; b = b[2:]
        for t, i in (('Clav', 1), ('Upper', 3 + k), ('Fore', 4 + k), ('Hand', 5 + k), ('Finger', 5 + k), ('Thigh', 9 + k), ('Calf', 10 + k), ('Foot', 11 + k), ('Toe', 11 + k)):
            if b.startswith(t): return {i: 1}
    return {2: 1}
n = len(V); P = np.zeros((n, 3)); W18 = np.zeros((n, 18)); T3 = np.zeros((n, 3, 3)); sw = np.zeros(n)
for b, (_, _, ix, w) in m['bones'].items():
    R, p, q = M[b]; P[ix] += w[:, None] * ((V[ix] - p) @ R.T + q); T3[ix] += w[:, None, None] * R; sw[ix] += w
    for i, k in to18(b).items(): W18[ix, i] += w * k
assert sw.min() > .5, 'a point without a bone'; P /= sw[:, None]; W18 /= sw[:, None]
P = P if KIT else KAI.tuck(P, W18, rig)
c = m['tri'].ravel(); I = m['idx'][c]; head = np.repeat(LEFT, 3); NN = np.einsum('nij,nj->ni', np.linalg.inv(T3[I]).transpose(0, 2, 1), N[c]); NN /= np.linalg.norm(NN, axis=1)[:, None]
own = W18.argmax(1)[I].reshape(-1, 3); stuff = np.where(np.isin(own, (5, 8)).sum(1) > 1, 0, np.where(np.isin(own, (11, 14)).sum(1) > 1, 2, 1)); stuff = np.repeat(stuff, 3); stuff[head] = 0   # 0 skin 1 cloth 2 shoe 3 eye
eye = np.isin(I, np.unique(np.r_[m['bones']['Bip01 REye'][2], m['bones']['Bip01 LEye'][2]])).reshape(-1, 3).all(1); stuff[np.repeat(eye, 3) & head] = 3
# what a triangle is made of is read from the painted map: 4 leather 5 glove
kc, kn, kb, kbn, kl, kind, kindL = KAI.kit(src, m, V, SIZE) if KIT else KAI.paint(src, m, V, j, SIZE, MAN) + (None,); ct = m['uv'][m['tri']].mean(1); kt = kind[((1 - ct[:, 1]) * SIZE).astype(int).clip(0, SIZE - 1), (ct[:, 0] * SIZE).astype(int).clip(0, SIZE - 1)]; at2 = lambda K: K[((1 - ct[:, 1]) * SIZE).astype(int).clip(0, SIZE - 1), (ct[:, 0] * SIZE).astype(int).clip(0, SIZE - 1)]; stuff = np.where(head, np.where(stuff == 3, 3, np.repeat(at2(kindL), 3)) if KIT else stuff, np.repeat(kt, 3))
uv = m['uv'][c]; uv = np.c_[np.clip(uv[:, 0], .001, .999) * .5 + np.where(head, 0, .5), 1 - uv[:, 1]]
top = np.argsort(-W18[I], 1)[:, :3]; w = np.take_along_axis(W18[I], top, 1); w /= w.sum(1)[:, None]; w8 = np.round(w * 255).astype(int); w8[:, 0] = 255 - w8[:, 1] - w8[:, 2]
rec = np.zeros(len(I), np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('s', 'u1'), ('uv', '<u2', 2), ('b', 'u1', 3), ('w', 'u1', 3), ('e', 'i1', (2, 3))])); rec['p'] = np.round(P[I] * 16000); rec['n'] = np.round(NN * 127); rec['s'] = stuff; rec['uv'] = np.round(np.clip(uv, 0, 1) * 65535); rec['b'] = top; rec['w'] = w8; rec['e'] = LOOKS[:, I].transpose(1, 0, 2)
# rucksack, straps, pads, hair: made on this body by wear-gear.py (Blender)
lh = np.zeros((SIZE, SIZE)); spot = KAI.swatches(kc, lh, kn, MAN['gear']); tmp = os.environ['WEAR_TMP'] + f'/{name}-'; np.savez(tmp + 'body.npz', p=P[I], own=W18.argmax(1)[I], head=head, eye=np.repeat(eye, 3) & head, rig=A(rig['sw'], rig['ua'], rig['fa']))
assert os.system(f"{os.environ['BPY']} {os.path.dirname(os.path.abspath(__file__))}/{'wear-guard' if KIT else 'wear-gear'}.py {tmp} {name}") == 0; q = np.load(tmp + 'gear.npz'); x = np.zeros(len(q['p']), rec.dtype); x['p'] = np.round(q['p'] * 16000); x['n'] = np.round(q['n'] * 127); x['s'] = q['s']; x['uv'] = np.round((q['uv'] if KIT else np.array([spot[k] for k in q['c']])) * 65535); x['b'] = q['b']; x['w'] = q['w']; 
nb = len(rec); rec = np.r_[rec, x]; near = len(rec); cover = np.ones((SIZE, SIZE)); hair = near
if 'cards' in MAN:   # hair cards: only the near body has them
    q, g, u, cover = KAI.cards(src, G, V / wide, m, L['Bip01 Head'] / wide, MAN, kc, kn); R, p0, p1 = M['Bip01 Head']; x = np.zeros(len(q), rec.dtype); x['p'] = np.round(((q * wide - p0) @ R.T + p1) * 16000); x['n'] = np.round(g * 127); x['s'] = 10; x['uv'] = np.round(u * [.5, 1] * 65535); x['b'] = 2; x['w'] = (255, 0, 0); rec = np.r_[rec, x]; near = len(rec)
# the light body for shadow, mirror and far away: wear-far.py (Blender)
np.savez(tmp + 'near.npz', gear=(np.arange(hair) >= nb) & (not KIT), **{k: rec[k][:hair] for k in rec.dtype.names}); assert os.system(f"{os.environ['BPY']} {os.path.dirname(os.path.abspath(__file__))}/wear-far.py {tmp} {2000 if name == 'kai' else 1600 if name == 'grunt' else 1400}") == 0
q = np.load(tmp + 'far.npz'); x = np.zeros(len(q['p']), rec.dtype)
for k in ('p', 'n', 's', 'uv', 'b', 'w'): x[k] = q[k]
rec = np.r_[rec, x]
u, ix = np.unique(rec, return_inverse=True); ix = ix.ravel(); assert len(u) < 65536; h = json.dumps(dict(n=len(u), t=len(ix), near=near, s=26, rig=rig)).encode(); h += b' ' * (-len(h) % 4)
open(here + name + '.bin', 'wb').write(len(h).to_bytes(4, 'little') + h + u.tobytes() + ix.astype('<u2').tobytes())
im = np.concatenate([np.concatenate([kc, kb], 1), 1 - .6 * np.concatenate([lh, kl], 1)[..., None]], 2); C = Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1'), 'RGBA'); S = np.concatenate([kn, kbn], 1); S = Image.fromarray((np.clip(np.concatenate([S, np.concatenate([cover, np.ones_like(cover)], 1)[..., None]], 2) if 'cards' in MAN else S, 0, 1) * 255).astype('u1')); C.save(here + name + '-c.webp', quality=86, method=6, exact=True)
S.save(here + name + '-n.webp', quality=88, method=6, exact=True)
print(name, rig, len(u), 'points', near // 3, 'triangles, of them body', nb // 3, 'far', (len(ix) - near) // 3, 'low', P[:, 1].min().round(3), 'high', P[:, 1].max().round(3), 'skin cloth shoe eye', np.bincount(stuff) // 3); os.system(f'ls -l {here}')
