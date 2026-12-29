"""python pack.py <work folder> <figure>...   from make.py's folder into games-src/hoardbreakers/scan: <figure>.bin (mesh), -c -n -o (colour, shape, dark corners/gloss/metal), -stand -strike (pictures)"""
import sys, os, json, struct, numpy as np; from PIL import Image
def lighter(i): r, g, b, a = i.split(); k = [min(255, int(255 * (v / 255) ** .8 * 1.12)) for v in range(256)]; return Image.merge('RGBA', [q.point(k) for q in (r, g, b)] + [a])   # the layer of cave light on the table edge darkens it again
def fill(a, ok):
    a = a.copy(); a[~ok] = 0; w = ok.astype('f4')
    for _ in range(40):
        if w.min() > 0: break
        s, n = np.zeros_like(a), np.zeros_like(w)
        for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)): s += np.roll(a * w[..., None], d, x); n += np.roll(w, d, x)
        h = (w == 0) & (n > 0); a[h] = s[h] / n[h][:, None]; w[h] = 1
    return a
W, D = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'scan'); os.makedirs(D, exist_ok=True); tot = 0
for f in sys.argv[2:]:
    z = np.load(W + '/' + f + '.npz'); v, ix = z['v'], z['i']; n = len(v); assert n < 65536 and abs(v[:, :3]).max() < 3.2; J = z['joints'].item().encode(); J += b' ' * ((4 - len(J) % 4) % 4)
    P = np.zeros((n, 4), '<i2'); P[:, 0] = np.round(v[:, 0] * 1e4); P[:, 1] = np.round(v[:, 2] * 1e4); P[:, 2] = np.round(-v[:, 1] * 1e4); P[:, 3] = v[:, 8]; N = np.zeros((n, 4), 'i1'); N[:, 0] = np.round(v[:, 3] * 127); N[:, 1] = np.round(v[:, 5] * 127); N[:, 2] = np.round(-v[:, 4] * 127); U = np.round(np.clip(np.c_[v[:, 6], 1 - v[:, 7]], 0, 1) * 65535).astype('<u2')
    open(D + '/' + f + '.bin', 'wb').write(struct.pack('<3I', n, len(ix), len(J)) + J + P.tobytes() + U.tobytes() + N.tobytes() + ix.astype('<u2').tobytes())
    ok = z['o'][..., 1] > .03; z = {k: fill(z[k], ok & (z['n'][..., 2] > .55) if k == 'n' else ok) for k in 'cno'}   # where the ray of the baking met nothing (no gloss there), or a shape that looks into the body: that of the neighbour
    c = np.clip(z['c'] * 1.45, 0, 1); c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    for k, a, s, q in (('c', c, 768, 82), ('n', z['n'], 768, 84), ('o', np.clip(z['o'], 0, 1), 512, 80)): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).resize((s, s), Image.LANCZOS).save('%s/%s-%s.webp' % (D, f, k), quality=q, method=6)
    for p in ('stand', 'strike'): lighter(Image.open('%s/%s-%s.png' % (W, f, p)).convert('RGBA').resize((840, 840), Image.LANCZOS)).save('%s/%s-%s.webp' % (D, f, p), quality=86, method=6)
    s = sum(os.path.getsize(D + '/' + q) for q in os.listdir(D) if q.split('-')[0].split('.')[0] == f); tot += s; print(f, n, 'points', len(ix) // 3, 'triangles', s // 1024, 'KB')
print('all', tot // 1024, 'KB')
