"""layout.py: where the road of the journey runs, for the phone (bottom to top) and the laptop (left to right). Writes journey/map.json, read by the picture (scene.py), by the page and by its test.
A stop is where its plate lies; boss: [x, feet, height]; edge: where one region ends and the next begins, along the way."""
import json, math, os
D = os.path.dirname(os.path.abspath(__file__))
def tall():
    h, st = 2660, []; xs = [120, 286, 212, 96, 262, 300, 130, 98, 256, 292, 150, 92, 236, 306, 172, 98, 250, 304, 138, 214]
    y = h - 210
    for i, x in enumerate(xs): st.append([x, round(y)]); y -= 118 + (14 if i % 5 == 4 else 0)
    ed = [round((st[k][1] + st[k + 1][1]) / 2) for k in (4, 9, 14)]
    side = lambda i: [st[i][0] + (118 if st[i][0] < 201 else -118), st[i][1] - 6, 96]
    return dict(w=402, h=h, start=[212, h - 96], stops=st, edge=ed, signs=[[201, h - 28]] + [[(300 if st[k][0] < 201 else 102), e - 12] for k, e in zip((5, 10, 15), ed)], boss={str(i): side(i) for i in (4, 9, 14, 19)})
def wide():
    st = []; cols = [(120, 800), (250, 640), (120, 470), (225, 300), (385, 215)], [(560, 330), (640, 520), (560, 700), (700, 820), (850, 730)], [(935, 560), (1075, 440), (965, 290), (1110, 185), (1285, 235)], [(1400, 390), (1500, 560), (1420, 740), (1590, 835), (1800, 700)]
    for c in cols: st += [list(p) for p in c]
    return dict(w=2048, h=1000, start=[60, 930], stops=st, edge=[470, 895, 1345], signs=[[345, 985], [680, 985], [1120, 985], [1700, 985]], boss={'4': [395, 400, 130], '9': [860, 905, 130], '14': [1270, 420, 130], '19': [1850, 520, 150]})
def curve(p):   # the road as shell/gx-journey.js draws it
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]; q = [b, [b[k] + (c[k] - a[k]) / 6 for k in (0, 1)], [c[k] - (d[k] - b[k]) / 6 for k in (0, 1)], c]
        out += [[sum(m * q[j][k] for j, m in enumerate(((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3))) for k in (0, 1)] for t in [s / 24 for s in range(24)]]
    return out + [p[-1]]
def dishes(m, r, wide):   # beside every stop the place for its dish: off the road, off every plate, boss and sign, inside the picture
    R = curve([m['start']] + m['stops']); k = 1.25 if wide else 1; keep = [[x - 44 * k, y - 66 * k, x + 44 * k, y + 50 * k] for x, y in m['stops']] + [[b[0] - b[2] * .4, b[1] - b[2], b[0] + b[2] * .4, b[1] + 8] for b in m['boss'].values()] + [[x - 80 * k, y - 40, x + 80 * k, y + 6] for x, y in m['signs']]; out = []
    for x, y in m['stops']:
        best = None
        for dx in range(-150, 151, 6):
            for dy in range(-90, 91, 6):
                a, b = x + dx, y + dy; q = [a - r * .8, b - r, a + r * .8, b + r * .5]
                if q[0] < 4 or q[2] > m['w'] - 4 or q[1] < 4 or any(q[0] - 26 * k < p[0] < q[2] + 26 * k and q[1] - 20 * k < p[1] < q[3] + 20 * k for p in R) or any(q[0] < z[2] and q[2] > z[0] and q[1] < z[3] and q[3] > z[1] for z in keep): continue
                c = dx * dx + dy * dy * 1.6
                if best is None or c < best[0]: best = [c, a, b, q]
        assert best, (x, y); out.append(best[1:3]); keep.append(best[3])
    m['dish'] = out
    x, y = m['stops'][-1]; m['bell'], m['gold'] = ([130, 984], [x - 104, y - 14]) if wide else ([314, 2594], [x - 78, y - 10])   # set by eye on the finished picture: the empty bell at the start, the golden one at the end
    m['pad'] = [270, 170] if wide else [40, 40]; return m
if __name__ == '__main__': json.dump(dict(tall=dishes(tall(), 34, 0), wide=dishes(wide(), 44, 1)), open(os.path.join(D, 'map.json'), 'w'), separators=(',', ':')); print('map.json')
