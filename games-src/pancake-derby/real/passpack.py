"""passpack.py work art: the pictures of passes.sh -> pass-N.webp (table), passr-N.webp (runners), passes.json"""
import sys, os, glob, json, subprocess
if len(sys.argv) == 3:
    for n in (1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12): subprocess.run([sys.executable, __file__, *sys.argv[1:], str(n)], env={**os.environ, 'PASS': str(n)}, check=True)
    print('ok'); sys.exit()
W, A, n = sys.argv[1:4]; import pack, post   # post reads PASS when it is loaded
D = f'{W}/pass/{n}'; pack.flat((f'{D}/tall-sun.raw', f'{A}/pass-{n}.webp', 1.2, 78)); J = f'{A}/passes.json'; P = json.load(open(J)) if os.path.exists(J) else {}
R = [pack.cut(f) for f in glob.glob(f'{D}/r*.raw')]; P[n] = pack.sheet({q[0][1:]: q[1:] for q in R}, 1800, f'{A}/passr-{n}.webp', 78) if R else 0; json.dump(P, open(J, 'w'), separators=(',', ':'))
