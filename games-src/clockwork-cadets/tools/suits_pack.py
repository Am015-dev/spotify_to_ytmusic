# the shapes of the suits, small: each row of numbers as steps from the one before (a triangle's corner: how far under the next new point), low bytes then high bytes, then deflate. Kept to 1/4 mm. src/night-suits.js unpack() is the other way round; tools/pack-test.js compares the two
import json, os, zlib, numpy as np
STEP = (4, 2, 1, 16)
def pack(d):
    J = json.load(open(os.path.join(d, 'suits.json'), encoding='utf-8'))['pieces']; b = open(os.path.join(d, 'suits.bin'), 'rb').read(); out = []
    for o, m, t, _ in J.values():
        for a, w, k, st in (('<i2', 3, 0, STEP[0]), ('i1', 4, 6, STEP[1]), ('<u2', 1, 10, STEP[2]), ('<u2', 2, 12, STEP[3])):
            q = np.rint(np.frombuffer(b, a, m * w, o + m * k).reshape(-1, w) / st).astype(int); out.append(np.diff(q, axis=0, prepend=q[:1] * 0).T)
        i = np.frombuffer(b, '<u2', t, o + m * 16).astype(int); out.append(np.maximum.accumulate(np.concatenate([[-1], i]))[:-1] + 1 - i)
    z = zlib.compressobj(9, zlib.DEFLATED, -15); B = [(q.reshape(-1) & 65535).astype('<u2').view(np.uint8).reshape(-1, 2) for q in out]; return z.compress(b''.join(q[:, 0].tobytes() + q[:, 1].tobytes() for q in B)) + z.flush(), len(b)
