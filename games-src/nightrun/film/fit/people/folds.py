"""python3 folds.py <folder of the library's Adults, outside the repo>: how deep, wide and long the creases of real clothes are, from the slope pictures of the library men (sleeves and trousers)."""
import sys, glob, numpy as np; from PIL import Image; from measure import man, HEADS
root = sys.argv[1]; out = {k: [] for k in ('sleeve', 'leg', 'trunk')}
for n in HEADS:
    f = glob.glob(f'{root}/Male_Adult_{n}/Textures/*_body_normal.tga')
    if not f: continue
    im = Image.open(f[0]).convert('RGB').resize((1024, 1024), Image.LANCZOS); a = np.asarray(im).astype(float) / 127.5 - 1; gx, gy = -a[..., 0] / np.maximum(a[..., 2], .3), a[..., 1] / np.maximum(a[..., 2], .3); m = man(root, n); t = m['part'] == 0; c = m['tri'][t]; P = m['V'][m['idx'][c]]; uv = m['uv'][c]
    own = np.zeros((len(m['V']), 3))
    for b, q in m['bones'].items():
        k = 0 if any(s in b for s in ('UpperArm', 'Forearm')) else 1 if any(s in b for s in ('Thigh', 'Calf')) else 2; own[q[2], k] += q[3]
    who = own.argmax(1)[m['idx'][c]]; e = np.linalg.norm(P[:, 1] - P[:, 0], axis=1); d = np.linalg.norm((uv[:, 1] - uv[:, 0]) * 1024, axis=1)
    for k, name in enumerate(out):
        s = (who == k).all(1); mm = np.median(e[s] / np.maximum(d[s], 1e-6)) * 1000; mid = uv[s].mean(1) * 1024
        # windows of 96 points that lie wholly on this garment
        M = np.zeros((1024, 1024), bool); 
        from PIL import ImageDraw
        I = Image.new('1', (1024, 1024)); D = ImageDraw.Draw(I); [D.polygon([(x * 1024, 1024 - y * 1024) for x, y in q], fill=1) for q in uv[s]]; M = np.asarray(I)
        W = 128
        for y in range(0, 1024 - W, 48):
            for x in range(0, 1024 - W, 48):
                if M[y:y + W, x:x + W].mean() < .985: continue
                gxw, gyw = gx[y:y + W, x:x + W], gy[y:y + W, x:x + W]; h = np.hanning(W); w = np.outer(h, h); fx = np.fft.fftfreq(W); FX, FY = np.meshgrid(fx, fx); A, B = np.fft.fft2((gxw - gxw.mean()) * w), np.fft.fft2((gyw - gyw.mean()) * w); k2 = FX ** 2 + FY ** 2; k2[0, 0] = 1; H = (-1j * (FX * A + FY * B)) / (2 * np.pi * k2); H[0, 0] = 0; fr = np.sqrt(FX ** 2 + FY ** 2) / mm * 1000; pw = np.abs(H) ** 2; band = (fr > 6) & (fr < 60); rms = np.sqrt((pw * band).sum()) / W / np.sqrt((w ** 2).sum()) * mm; st = np.sqrt(((np.abs(A) ** 2 + np.abs(B) ** 2) * band).sum()) / W / np.sqrt((w ** 2).sum()); mf = (pw * band * fr).sum() / (pw * band).sum(); co = np.array([[(np.abs(A) ** 2 * band).sum(), (A * B.conj()).real[band].sum()], [0, (np.abs(B) ** 2 * band).sum()]]); co[1, 0] = co[0, 1]; ev = np.linalg.eigvalsh(co); out[name].append((rms, 1000 / mf, st, np.sqrt(ev[1] / ev[0])))
for k, v in out.items():
    v = np.array(v)
    if len(v): print(k, len(v), 'windows: height rms %.2f mm (most %.2f), wave length %.0f mm, slope rms %.2f, longer than wide %.1f' % (np.median(v[:, 0]), np.percentile(v[:, 0], 90), np.median(v[:, 1]), np.median(v[:, 2]), np.median(v[:, 3])))
