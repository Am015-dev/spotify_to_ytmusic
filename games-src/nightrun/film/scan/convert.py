"""Library man -> our street: python3 convert.py <folder of the avatar, outside the repo> <name>   writes data/<name>.bin, <name>-c.webp (colour), <name>-n.webp (slope x, slope y, gloss); both pictures: head left, body right.
The man is put into the rest pose of avenue-street-cast.js (arms straight along a, legs down, x ahead, y up, z his right) and his 81 bones become our 18, so every recorded step and blow runs unchanged."""
import sys, os, json, glob, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from fbx import bodies
src, name = sys.argv[1:3]; DYE = {'runner': (.25, .29, .17)}.get(name); SIZE = 1024; here = os.path.dirname(os.path.abspath(__file__)) + '/data/'; os.makedirs(here, exist_ok=True)
A = lambda *v: np.array(v, float); nrm = lambda v: v / np.linalg.norm(v); G = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0.]]) * .01   # centimetres, z ahead -> metres, x ahead
ms, par = bodies(next(f for f in glob.glob(src + '/Export/*.fbx') if 'facial' not in f)); m = max(ms, key=lambda q: len(q['v'])); L = {k: G @ q[0][:3, 3] for k, q in m['bones'].items()}
F = next(iter(m['bones'].values()))[1]; V = (np.c_[m['v'], np.ones(len(m['v']))] @ F.T)[:, :3] @ G.T; R3 = F[:3, :3]; N = m['n'] @ np.linalg.inv(R3) @ G.T; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
KAI = __import__('kai') if name == 'kai' else None
if KAI: V = KAI.face(src, m, V, G, L['Bip01 Head'])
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
c = m['tri'].ravel(); I = m['idx'][c]; head = np.repeat(np.array(['head' in q for q in m['mats']])[m['mat']], 3); NN = np.einsum('nij,nj->ni', np.linalg.inv(T3[I]).transpose(0, 2, 1), N[c]); NN /= np.linalg.norm(NN, axis=1)[:, None]
own = W18.argmax(1)[I].reshape(-1, 3); stuff = np.where(np.isin(own, (5, 8)).sum(1) > 1, 0, np.where(np.isin(own, (11, 14)).sum(1) > 1, 2, 1)); stuff = np.repeat(stuff, 3); stuff[head] = 0   # 0 skin 1 cloth 2 shoe 3 eye
eye = np.isin(I, np.unique(np.r_[m['bones']['Bip01 REye'][2], m['bones']['Bip01 LEye'][2]])).reshape(-1, 3).all(1); stuff[np.repeat(eye, 3) & head] = 3
if KAI:   # what a triangle is made of is read from the painted map: 4 leather 5 glove
    kc, kn, kb, kbn, kl, kind = KAI.paint(src, m, V, j, SIZE, None); ct = m['uv'][m['tri']].mean(1); kt = kind[((1 - ct[:, 1]) * SIZE).astype(int).clip(0, SIZE - 1), (ct[:, 0] * SIZE).astype(int).clip(0, SIZE - 1)]; stuff = np.where(head, stuff, np.repeat(kt, 3))
uv = m['uv'][c]; uv = np.c_[np.clip(uv[:, 0], .001, .999) * .5 + np.where(head, 0, .5), 1 - uv[:, 1]]
top = np.argsort(-W18[I], 1)[:, :3]; w = np.take_along_axis(W18[I], top, 1); w /= w.sum(1)[:, None]; w8 = np.round(w * 255).astype(int); w8[:, 0] = 255 - w8[:, 1] - w8[:, 2]
rec = np.zeros(len(I), np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('s', 'u1'), ('uv', '<u2', 2), ('b', 'u1', 3), ('w', 'u1', 3)])); rec['p'] = np.round(P[I] * 16000); rec['n'] = np.round(NN * 127); rec['s'] = stuff; rec['uv'] = np.round(np.clip(uv, 0, 1) * 65535); rec['b'] = top; rec['w'] = w8
if KAI:   # rucksack, straps, pads, hair: made on this body by kai-gear.py (Blender)
    lh = np.zeros((SIZE, SIZE)); spot = KAI.swatches(kc, lh, kn); tmp = os.environ.get('KAI_TMP', '/tmp') + '/kai-'; np.savez(tmp + 'body.npz', p=P[I], own=W18.argmax(1)[I], head=head)
    assert os.system(f"{os.environ['BPY']} {os.path.dirname(os.path.abspath(__file__))}/kai-gear.py {tmp}") == 0; q = np.load(tmp + 'gear.npz'); x = np.zeros(len(q['p']), rec.dtype); x['p'] = np.round(q['p'] * 16000); x['n'] = np.round(q['n'] * 127); x['s'] = q['s']; x['uv'] = np.round(np.array([spot[k] for k in q['c']]) * 65535); x['b'] = q['b']; x['w'] = q['w']; rec = np.r_[rec, x]
u, ix = np.unique(rec, return_inverse=True); ix = ix.ravel(); assert len(u) < 65536; h = json.dumps(dict(n=len(u), t=len(ix), rig=rig)).encode(); h += b' ' * (-len(h) % 4)
open(here + name + '.bin', 'wb').write(len(h).to_bytes(4, 'little') + h + u.tobytes() + ix.astype('<u2').tobytes())
def pic(part, kind): return Image.open(glob.glob(f'{src}/Textures/*_{part}_{kind}.tga')[0]).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
C, S = Image.new('RGB', (SIZE * 2, SIZE)), Image.new('RGB', (SIZE * 2, SIZE))
for i, part in enumerate(('head', 'body')):
    k = np.asarray(pic(part, 'color')).astype(float) / 255
    if DYE:   # the pale cloth takes his colour, everything dark or coloured stays
        mx, mn = k.max(2), k.min(2); q = np.clip((mx - .30) / .12, 0, 1) * np.clip((.24 - (mx - mn) / (mx + .01)) / .06, 0, 1); k *= 1 + q[..., None] * (A(*DYE) * 1.25 - 1)
    C.paste(Image.fromarray((np.clip(k, 0, 1) * 255).astype('u1')), (i * SIZE, 0)); s = np.asarray(pic(part, 'normal')).copy(); s[..., 2] = np.asarray(pic(part, 'specular')).max(2); S.paste(Image.fromarray(s), (i * SIZE, 0))
if KAI:
    im = np.concatenate([np.concatenate([kc, kb], 1), 1 - .6 * np.concatenate([lh, kl], 1)[..., None]], 2); C = Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1'), 'RGBA'); S = Image.fromarray((np.clip(np.concatenate([kn, kbn], 1), 0, 1) * 255).astype('u1')); C.save(here + name + '-c.webp', quality=86, method=6, exact=True)
else: C.save(here + name + '-c.webp', quality=84, method=6)
S.save(here + name + '-n.webp', quality=88, method=6)
print(name, rig, len(u), 'points', len(ix) // 3, 'triangles', 'low', P[:, 1].min().round(3), 'high', P[:, 1].max().round(3), 'skin cloth shoe eye', np.bincount(stuff) // 3); os.system(f'ls -l {here}')
