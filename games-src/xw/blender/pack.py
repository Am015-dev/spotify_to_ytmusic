"""python pack.py <folder of make.py>  -> ../media/hulls.bin (gzip: length of the head, head as json, bytes): corners shared, 16 bytes each, right half only of every pair; sheets as webp"""
import sys, io, json, gzip, os, numpy as np
from PIL import Image
d = sys.argv[1]; BLOB = []; H = {}
def dif(a): d = np.diff(a.astype('i4'), prepend=0); assert abs(d).max() < 32768; d = np.where(d >= 0, d * 2, -d * 2 - 1); return np.column_stack([d & 255, d >> 8 & 255]).astype('u1')   # steps from one to the next, small ones near zero: packs far better
def put(b): b += b'\0' * (-len(b) % 4); at = sum(map(len, BLOB)); BLOB.append(b); return at
for n in ('talon', 'talonx', 'lancer', 'razor', 'warden', 'maul', 'brute'):
    z = np.load(f'{d}/{n}.npz'); L = []; k = max(np.abs(z[f'v{q}'][:, :3]).max() for q in (0, 1, 2))
    for q in (0, 1, 2):
        A = z[f'v{q}']; a, b, c = A[0::3, :3], A[1::3, :3], A[2::3, :3]; ok = np.repeat(np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-7, 3); A = A[ok]
        p = np.round(A[:, :3] / k * 16000).astype('<i2'); nn = np.round(np.clip(A[:, 3:6], -1, 1) * 127).astype('i1'); uv = np.round((A[:, 6:8]) * 1024).astype('<i2'); assert np.abs(A[:, 6:8]).max() < 15.9
        m = np.column_stack([A[:, 8] * 128 + A[:, 9] * 2 + A[:, 10], A[:, 11] + A[:, 12] * 128, np.clip(A[:, 13], 0, 1) * 255]).astype('u1')   # sheet, paint, rim | part, pair | open sky
        R = np.concatenate([p.view('u1').reshape(-1, 6), uv.view('u1').reshape(-1, 4), nn.view('u1'), m], axis=1); u, inv = np.unique(R, axis=0, return_inverse=True); assert len(u) < 65536; ix = inv.ravel()
        # corners in the order they are drawn: packs better
        _, first = np.unique(ix, return_index=True); order = ix[np.sort(first)]; new = np.empty(len(u), 'i'); new[order] = np.arange(len(u)); V = u[order]; V = np.concatenate([dif((V[:, 2 * c].astype('i4') | V[:, 2 * c + 1].astype('i4') << 8).astype('<i2')) for c in range(5)] + [V[:, c:c + 1] for c in range(10, 16)], axis=1); L.append([len(u), len(ix), put(V.T.tobytes()), put(dif(new[ix]).T.tobytes())])
    H[n] = dict(k=float(k), q=L, eng=np.round(z['eng'], 4).tolist(), fx=np.round(z['fx'], 4).tolist())
S = {}
for n in ('a-n', 'a-m', 'b-n', 'b-m'): o = io.BytesIO(); Image.open(f'{d}/sheet-{n}.png').save(o, 'webp', quality=86 if n[2] == 'n' else 78, method=6); S[n.replace('-', '')] = [put(o.getvalue()), len(o.getvalue())]; print(n, len(o.getvalue()) // 1000, 'kB')
h = json.dumps(dict(ships=H, sheets=S), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
t = gzip.compress(len(h).to_bytes(4, 'little') + h + b''.join(BLOB), 9, mtime=0); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../media/hulls.bin'), 'wb').write(t); print('hulls.bin', len(t) // 1000, 'kB', {n: [q[1] // 3 for q in H[n]['q']] for n in H})
