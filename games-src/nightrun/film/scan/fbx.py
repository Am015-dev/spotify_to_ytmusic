"""Reads a binary FBX of the free people library: bodies(path) -> [{name, v (points, metres-free bind pose), poly corners, normals, uv, material per triangle, bones {name: (4x4 bind, indexes, weights)}}], parents {bone: parent}"""
import struct, zlib, numpy as np
def read(path):
    d = open(path, 'rb').read(); assert d[:18] == b'Kaydara FBX Binary'; big = struct.unpack_from('<I', d, 23)[0] >= 7500; h = '<QQQB' if big else '<IIIB'; hl = struct.calcsize(h)
    def prop(p):
        t = chr(d[p]); p += 1
        if t in 'YCIFDL': f = {'Y': 'h', 'C': '?', 'I': 'i', 'F': 'f', 'D': 'd', 'L': 'q'}[t]; return struct.unpack_from('<' + f, d, p)[0], p + struct.calcsize(f)
        if t in 'SR': n = struct.unpack_from('<I', d, p)[0]; b = d[p + 4:p + 4 + n]; return (b.decode('latin1') if t == 'S' else b), p + 4 + n
        n, e, c = struct.unpack_from('<III', d, p); b = d[p + 12:p + 12 + c] if e else None; ty = {'f': 'f4', 'd': 'f8', 'l': 'i8', 'i': 'i4', 'b': 'i1'}[t]; size = c if e else n * np.dtype(ty).itemsize
        return np.frombuffer(zlib.decompress(b) if e else d[p + 12:p + 12 + size], ty), p + 12 + size
    def node(p):
        end, n, _, nl = struct.unpack_from(h, d, p)
        if not end: return None, p + hl
        name = d[p + hl:p + hl + nl].decode(); p += hl + nl; ps = []
        for _ in range(n): v, p = prop(p); ps.append(v)
        kids = []
        while p < end:
            k, p = node(p)
            if k is None: break
            kids.append(k)
        return (name, ps, kids), end
    p = 27; out = []
    while p < len(d) - 200:
        k, p = node(p)
        if k is None: break
        out.append(k)
    return out
def kid(n, name): return next((k for k in n[2] if k[0] == name), None)
def val(n, name): k = kid(n, name); return k[1][0] if k else None
def bodies(path):
    top = read(path); O = {o[1][0]: o for o in next(n for n in top if n[0] == 'Objects')[2]}; up, down = {}, {}
    for c in next(n for n in top if n[0] == 'Connections')[2]:
        if c[1][0] == 'OO': up.setdefault(c[1][1], []).append(c[1][2]); down.setdefault(c[1][2], []).append(c[1][1])
    nm = lambda o: o[1][1].split('\0')[0]; out = []
    par = {nm(O[i]): nm(O[p]) for i, o in O.items() if o[0] == 'Model' for p in up.get(i, []) if p in O and O[p][0] == 'Model'}
    for i, g in O.items():
        if g[0] != 'Geometry' or g[1][2] != 'Mesh': continue
        V = kid(g, 'Vertices')[1][0].reshape(-1, 3); I = kid(g, 'PolygonVertexIndex')[1][0]; model = next(O[p] for p in up[i] if p in O and O[p][0] == 'Model')
        T, start = [], 0   # corners of triangles, fan
        for k, a in enumerate(I):
            if a < 0:
                for q in range(start + 1, k): T.append((start, q, q + 1))
                start = k + 1
        poly = np.cumsum(np.r_[0, (I < 0)[:-1].astype(int)]); T = np.array(T); I = np.where(I < 0, ~I, I)
        def layer(n, data, idx, w):
            L = kid(g, n)
            if L is None: return None
            a = kid(L, data)[1][0].reshape(-1, w); ix = kid(L, idx); m = val(L, 'MappingInformationType'); ref = ix[1][0] if ix and val(L, 'ReferenceInformationType') != 'Direct' else None
            c = I if m.startswith('ByVert') else np.arange(len(I)); return a[ref[c] if ref is not None else c]
        N = layer('LayerElementNormal', 'Normals', 'NormalsIndex', 3); uv = layer('LayerElementUV', 'UV', 'UVIndex', 2)
        M = kid(g, 'LayerElementMaterial'); mi = kid(M, 'Materials')[1][0] if M else np.zeros(1, int); mt = mi[poly[T[:, 0]]] if len(mi) > 1 else np.full(len(T), mi[0]); mats = [nm(O[q]) for q in down.get(model[1][0], []) if q in O and O[q][0] == 'Material']
        B = {}
        for s in down.get(i, []):
            if s in O and O[s][0] == 'Deformer' and O[s][1][2] == 'Skin':
                for c in down[s]:
                    b = next(nm(O[q]) for q in down[c] if q in O and O[q][0] == 'Model'); x = kid(O[c], 'Indexes'); L = val(O[c], 'TransformLink').reshape(4, 4).T; F = val(O[c], 'Transform').reshape(4, 4).T
                    B[b] = (L, L @ F, x[1][0] if x else np.zeros(0, int), val(O[c], 'Weights') if x else np.zeros(0))
        out.append(dict(name=nm(model), v=V, idx=I, tri=T, n=N, uv=uv, mat=mt, mats=mats, bones=B))
    return out, par
if __name__ == '__main__':
    import sys; b, p = bodies(sys.argv[1])
    for m in b:
        print(m['name'], len(m['v']), 'points', len(m['tri']), 'tris', m['mats'], np.bincount(m['mat']), 'uv', m['uv'].min(0), m['uv'].max(0))
        for k, (L, F, i, w) in m['bones'].items(): print(' ', k, '<', p.get(k), np.round(L[:3, 3], 1), len(i))
        k = next(iter(m['bones'].values())); q = (k[1] @ np.c_[m['v'], np.ones(len(m['v']))].T).T; print(q.min(0), q.max(0))
