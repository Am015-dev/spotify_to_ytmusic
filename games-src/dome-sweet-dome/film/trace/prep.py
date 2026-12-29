"""prep.py geo : toys.json, atlas.png and the letters -> plain numbers for trace.cpp (toys.bin, atlas.raw)"""
import json, struct, sys; import numpy as np; from PIL import Image
g = sys.argv[1]; D = json.load(open(g + '/toys.json')); f = open(g + '/toys.bin', 'wb'); f.write(struct.pack('i', len(D)))
for n, d in D.items():
    f.write(n.encode().ljust(24, b'\0') + struct.pack('ii', len(d['p']) // 3, len(d['i'])))
    for k in 'pntcm': f.write(np.array(d[k], np.float32).tobytes())
    f.write(np.array(d['i'], np.int32).tobytes())
a = Image.open(g + '/atlas.png').convert('RGB'); open(g + '/atlas.raw', 'wb').write(struct.pack('ii', *a.size) + a.tobytes()); print(len(D), a.size)
