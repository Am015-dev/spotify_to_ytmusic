"""Finds the blows in a recording: python3 qa/blow-find.py <data dir> <take ...>  -> second, hand, reach (leg lengths), speed, forward share. For qa/blow-data.py."""
import sys, os; import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); D = sys.argv.pop(1); sys.argv = sys.argv[:1] + [''] + sys.argv[1:]
import importlib.util as iu; sp = iu.spec_from_file_location('wd', os.path.dirname(os.path.abspath(__file__)) + '/walk-data.py'); wd = iu.module_from_spec(sp); sp.loader.exec_module(wd); wd.path = lambda c: D + '/' + c + '.bvh'
for c in sys.argv[2:]:
    P, R = wd.load(c); leg = np.linalg.norm(P['RightUpLeg'] - P['RightLeg'], axis=1).mean() + np.linalg.norm(P['RightLeg'] - P['RightFoot'], axis=1).mean(); h = P['Hips'][:, 1] / leg; print(c, 'leg', round(leg, 2), 'hip', h.min().round(2), h.max().round(2))
    for S in ('Right', 'Left'):
        v = P[S + 'Hand'] - P['Neck']; r = np.hypot(v[:, 0], v[:, 2]) / leg; d = np.gradient(r) * 120; d = np.convolve(d, np.ones(5) / 5, 'same'); i = 20
        while i < len(r) - 40:
            if r[i] == r[max(0, i - 25):i + 26].max() and r[i] > .55 and d[max(0, i - 25):i].max() > 2.2: print('  %s %.2f s reach %.2f speed %.1f up %.2f' % (S[0], i / 120, r[i], d[max(0, i - 25):i].max(), v[i, 1] / leg)); i += 25
            i += 1
