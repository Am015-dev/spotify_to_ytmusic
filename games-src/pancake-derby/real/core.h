// Pancake Derby, pictures by code: vectors, noise, shapes from distance functions, a tree of triangles. Own code, no libraries.
#pragma once
#include <cmath>
#include <vector>
#include <array>
#include <functional>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <string>
#include <omp.h>
struct V { float x, y, z; V(float a = 0) : x(a), y(a), z(a) {} V(float a, float b, float c) : x(a), y(b), z(c) {} float operator[](int i) const { return (&x)[i]; } };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; } inline V operator-(V a) { return {-a.x, -a.y, -a.z}; }
inline V operator*(V a, float b) { return {a.x * b, a.y * b, a.z * b}; } inline V operator*(float b, V a) { return a * b; } inline V operator/(V a, float b) { return a * (1 / b); } inline V &operator+=(V &a, V b) { return a = a + b; } inline V &operator*=(V &a, V b) { return a = a * b; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; } inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } inline float len(V a) { return sqrtf(dot(a, a)); } inline V norm(V a) { return a / std::max(1e-12f, len(a)); }
inline float clampf(float v, float a = 0, float b = 1) { return v < a ? a : v > b ? b : v; } inline float mixf(float a, float b, float t) { return a + (b - a) * t; } inline V mix(V a, V b, float t) { return a + (b - a) * t; } inline float ss(float a, float b, float x) { x = clampf((x - a) / (b - a)); return x * x * (3 - 2 * x); }
inline float lum(V c) { return .2126f * c.x + .7152f * c.y + .0722f * c.z; } inline V vexp(V a) { return {expf(a.x), expf(a.y), expf(a.z)}; } inline float fract(float a) { return a - floorf(a); }
inline V hex(uint32_t h) { auto f = [](int v) { return powf(v / 255.f, 2.2f); }; return {f(h >> 16 & 255), f(h >> 8 & 255), f(h & 255)}; }
inline uint32_t hs(int x, int y, int z) { uint32_t h = x * 374761393u + y * 668265263u + z * 2147483647u + 1274126177u; h = (h ^ h >> 13) * 1274126177u; h ^= h >> 16; h *= 2246822519u; return h ^ h >> 15; }
inline float h1(int x, int y = 0, int z = 0) { return hs(x, y, z) * 2.3283064e-10f; }
inline float noise(V p) {   // value noise with smooth steps, -1 .. 1
    int x = floorf(p.x), y = floorf(p.y), z = floorf(p.z); float a = p.x - x, b = p.y - y, c = p.z - z; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); c = c * c * c * (c * (c * 6 - 15) + 10);
    auto r = [&](int i, int j, int k) { return h1(x + i, y + j, z + k); }; float u = mixf(mixf(r(0, 0, 0), r(1, 0, 0), a), mixf(r(0, 1, 0), r(1, 1, 0), a), b), v = mixf(mixf(r(0, 0, 1), r(1, 0, 1), a), mixf(r(0, 1, 1), r(1, 1, 1), a), b); return mixf(u, v, c) * 2 - 1; }
inline float fbm(V p, int n = 4) { float r = 0, a = .5; for (int i = 0; i < n; i++) { r += a * noise(p); p = V(p.y * 2.03f + 7.1f, p.z * 2.01f + 3.7f, p.x * 2.05f + 1.3f); a *= .5f; } return r; }
inline float cells(V p, float *id = 0) {   // distance to the nearest scattered point
    int x = floorf(p.x), y = floorf(p.y), z = floorf(p.z); float best = 9; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) for (int k = -1; k < 2; k++) { int a = x + i, b = y + j, c = z + k; V q(a + .15f + .7f * h1(a, b, c), b + .15f + .7f * h1(a, b, c + 991), c + .15f + .7f * h1(a, b + 577, c)); float d = dot(p - q, p - q); if (d < best) { best = d; if (id) *id = h1(a + 77, b, c); } } return sqrtf(best); }
// shapes
inline float smin(float a, float b, float k) { float h = std::max(k - fabsf(a - b), 0.f) / k; return std::min(a, b) - h * h * k * .25f; } inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
inline float ell(V p, V r) { float k = len(V(p.x / r.x, p.y / r.y, p.z / r.z)), g = len(V(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z))); return g < 1e-6f ? -std::min(r.x, std::min(r.y, r.z)) : k * (k - 1) / g; }
inline float rbox(V p, V b, float r) { V q(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); return len(V(std::max(q.x, 0.f), std::max(q.y, 0.f), std::max(q.z, 0.f))) + std::min(std::max(q.x, std::max(q.y, q.z)), 0.f) - r; }
inline float disc(float rad, float y, float R, float h, float r) { float a = rad - R + r, b = fabsf(y) - h + r; return hypotf(std::max(a, 0.f), std::max(b, 0.f)) + std::min(std::max(a, b), 0.f) - r; }
inline float caps(V p, V a, V b, float ra, float rb) { V u = p - a, w = b - a; float t = clampf(dot(u, w) / std::max(1e-9f, dot(w, w))); return len(u - w * t) - mixf(ra, rb, t); }
struct M4 { V a{1, 0, 0}, b{0, 1, 0}, c{0, 0, 1}, t; V dir(V p) const { return a * p.x + b * p.y + c * p.z; } V pt(V p) const { return dir(p) + t; } };   // columns
inline M4 operator*(const M4 &m, const M4 &n) { M4 r; r.a = m.dir(n.a); r.b = m.dir(n.b); r.c = m.dir(n.c); r.t = m.pt(n.t); return r; }
inline M4 T(float x, float y, float z) { M4 m; m.t = {x, y, z}; return m; } inline M4 S(float x, float y, float z) { M4 m; m.a = {x, 0, 0}; m.b = {0, y, 0}; m.c = {0, 0, z}; return m; }
inline M4 RX(float r) { M4 m; float c = cosf(r), s = sinf(r); m.b = {0, c, s}; m.c = {0, -s, c}; return m; } inline M4 RY(float r) { M4 m; float c = cosf(r), s = sinf(r); m.a = {c, 0, -s}; m.c = {s, 0, c}; return m; } inline M4 RZ(float r) { M4 m; float c = cosf(r), s = sinf(r); m.a = {c, s, 0}; m.b = {-s, c, 0}; return m; }
struct Part { int mat = 0; V col, col2; float seed = 0; float k[6] = {0, 0, 0, 0, 0, 0}; bool hidden = false, noshade = false; };   // hidden: not seen by the lens; noshade: throws no shadow (the room)
struct Tri { int v[3]; int part; };
struct Node { V lo, hi; int l, n; };   // n > 0: leaf with triangles l .. l + n
struct Hit { float t = 1e9f, u = 0, v = 0; int tri = -1; };
extern float HK;   // coarser skins for the browser
struct Scene {
    std::vector<V> P, N, Q; std::vector<Tri> F; std::vector<Part> parts; std::vector<Node> nodes; struct Fast { V a, e, f; int part, id; }; std::vector<Fast> fast;
    typedef std::function<float(V)> Fn;
    // a distance function becomes a skin of triangles (surface nets); the vertex keeps its place in the thing's own space for the paint
    void shape(const Fn &f, V lo, V hi, float h, const Part &part, const M4 &m = M4()) {
        h *= HK;
        int nx = ceilf((hi.x - lo.x) / h) + 2, ny = ceilf((hi.y - lo.y) / h) + 2, nz = ceilf((hi.z - lo.z) / h) + 2; lo = lo - V(h * .5f); std::vector<float> g((size_t)nx * ny * nz, 1); const int B = 6; int pid = parts.size(); parts.push_back(part);
        auto at = [&](int x, int y, int z) -> float & { return g[(size_t)z * nx * ny + y * nx + x]; };
#pragma omp parallel for collapse(2) schedule(dynamic)
        for (int bz = 0; bz < nz; bz += B) for (int by = 0; by < ny; by += B) for (int bx = 0; bx < nx; bx += B) { V c = lo + V(bx + B * .5f, by + B * .5f, bz + B * .5f) * h; float d = f(c); bool skip = fabsf(d) > B * h * 1.9f;
            for (int z = bz; z < std::min(nz, bz + B); z++) for (int y = by; y < std::min(ny, by + B); y++) for (int x = bx; x < std::min(nx, bx + B); x++) at(x, y, z) = (x == 0 || y == 0 || z == 0 || x == nx - 1 || y == ny - 1 || z == nz - 1) ? h : skip ? d : f(lo + V(x, y, z) * h); }
        std::vector<int> id((size_t)nx * ny * nz, -1); int base = P.size(); std::vector<V> pt;
        for (int z = 0; z < nz - 1; z++) for (int y = 0; y < ny - 1; y++) for (int x = 0; x < nx - 1; x++) {
            float v[8]; int s = 0; for (int i = 0; i < 8; i++) { v[i] = at(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); s += v[i] < 0; } if (!s || s == 8) continue; V c; int n = 0;
            for (int i = 0; i < 8; i++) for (int a = 0; a < 3; a++) { int j = i | 1 << a; if (j == i || (v[i] < 0) == (v[j] < 0)) continue; float t = v[i] / (v[i] - v[j]); V p(i & 1, i >> 1 & 1, i >> 2); (&p.x)[a] += t; c += p; n++; }
            id[(size_t)z * nx * ny + y * nx + x] = base + pt.size(); pt.push_back(lo + (V(x, y, z) + c / n) * h); }
        int n0 = base; P.resize(n0 + pt.size()); N.resize(P.size()); Q.resize(P.size()); V ia = cross(m.b, m.c), ib = cross(m.c, m.a), ic = cross(m.a, m.b); float e = h * .6f;
#pragma omp parallel for
        for (int i = 0; i < (int)pt.size(); i++) { V p = pt[i], n(f(p + V(e, 0, 0)) - f(p - V(e, 0, 0)), f(p + V(0, e, 0)) - f(p - V(0, e, 0)), f(p + V(0, 0, e)) - f(p - V(0, 0, e))); P[n0 + i] = m.pt(p); Q[n0 + i] = p; N[n0 + i] = norm(ia * n.x + ib * n.y + ic * n.z); }
        int st[3] = {1, nx, nx * ny};
        for (int z = 1; z < nz - 1; z++) for (int y = 1; y < ny - 1; y++) for (int x = 1; x < nx - 1; x++) for (int a = 0; a < 3; a++) {
            size_t i = (size_t)z * nx * ny + y * nx + x; float p = g[i], q = g[i + st[a]]; if ((p < 0) == (q < 0)) continue; int b = st[(a + 1) % 3], c = st[(a + 2) % 3]; int k[4] = {id[i], id[i - b], id[i - b - c], id[i - c]}; if (k[0] < 0 || k[1] < 0 || k[2] < 0 || k[3] < 0) continue; F.push_back({{k[0], k[1], k[2]}, pid}); F.push_back({{k[0], k[2], k[3]}, pid}); } }
    void quad(V a, V b, V c, V d, const Part &p) { int k = P.size(); V n = norm(cross(b - a, d - a)); for (V q : {a, b, c, d}) { P.push_back(q); Q.push_back(q); N.push_back(n); } parts.push_back(p); F.push_back({{k, k + 1, k + 2}, (int)parts.size() - 1}); F.push_back({{k, k + 2, k + 3}, (int)parts.size() - 1}); }
    void box(V c, V h, const Part &p) { V a = c - h, b = c + h; auto q = [&](V i, V j, V k, V l) { quad(i, j, k, l, p); }; q({a.x, a.y, b.z}, {b.x, a.y, b.z}, b, {a.x, b.y, b.z}); q({b.x, a.y, a.z}, a, {a.x, b.y, a.z}, {b.x, b.y, a.z}); q({a.x, b.y, b.z}, b, {b.x, b.y, a.z}, {a.x, b.y, a.z}); q(a, {b.x, a.y, a.z}, {b.x, a.y, b.z}, {a.x, a.y, b.z}); q(a, {a.x, a.y, b.z}, {a.x, b.y, b.z}, {a.x, b.y, a.z}); q({b.x, a.y, b.z}, {b.x, a.y, a.z}, {b.x, b.y, a.z}, b); }
    void build() {
        int n = F.size(); std::vector<int> ix(n); std::vector<V> c(n), lo(n), hi(n); for (int i = 0; i < n; i++) { ix[i] = i; V a = P[F[i].v[0]], b = P[F[i].v[1]], d = P[F[i].v[2]]; lo[i] = V(std::min({a.x, b.x, d.x}), std::min({a.y, b.y, d.y}), std::min({a.z, b.z, d.z})); hi[i] = V(std::max({a.x, b.x, d.x}), std::max({a.y, b.y, d.y}), std::max({a.z, b.z, d.z})); c[i] = (lo[i] + hi[i]) * .5f; }
        auto grow = [](V &l, V &h, V a, V b) { l = V(std::min(l.x, a.x), std::min(l.y, a.y), std::min(l.z, a.z)); h = V(std::max(h.x, b.x), std::max(h.y, b.y), std::max(h.z, b.z)); }; auto area = [](V l, V h) { V d = h - l; return d.x * d.y + d.y * d.z + d.z * d.x; };
        nodes.assign(1, {}); nodes.reserve(n); std::vector<std::array<int, 3>> st{{0, 0, n}};
        while (st.size()) { auto [k, a, b] = st.back(); st.pop_back(); V l(1e9f), h(-1e9f), cl(1e9f), ch(-1e9f); for (int i = a; i < b; i++) { grow(l, h, lo[ix[i]], hi[ix[i]]); grow(cl, ch, c[ix[i]], c[ix[i]]); } nodes[k].lo = l; nodes[k].hi = h; int m = b - a; V e = ch - cl; int ax = e.x > e.y ? (e.x > e.z ? 0 : 2) : (e.y > e.z ? 1 : 2);
            if (m <= 3 || e[ax] < 1e-7f) { if (m > 12) goto half; nodes[k].l = a; nodes[k].n = m; continue; }
            { const int Bn = 16; V bl[Bn], bh[Bn]; int bn[Bn] = {0}; for (int i = 0; i < Bn; i++) bl[i] = V(1e9f), bh[i] = V(-1e9f); float s = Bn * .9999f / e[ax]; for (int i = a; i < b; i++) { int q = (c[ix[i]][ax] - cl[ax]) * s; bn[q]++; grow(bl[q], bh[q], lo[ix[i]], hi[ix[i]]); }
                float R[Bn]; V x(1e9f), y(-1e9f); int cn = 0; for (int i = Bn - 1; i > 0; i--) { grow(x, y, bl[i], bh[i]); cn += bn[i]; R[i] = cn ? area(x, y) * cn : 0; } x = V(1e9f); y = V(-1e9f); cn = 0; float best = 1e30f; int cut = -1; for (int i = 0; i < Bn - 1; i++) { grow(x, y, bl[i], bh[i]); cn += bn[i]; if (!cn || cn == m) continue; float v = area(x, y) * cn + R[i + 1]; if (v < best) best = v, cut = i; }
                if (cut < 0) goto half; int md = std::partition(ix.begin() + a, ix.begin() + b, [&](int i) { return (int)((c[i][ax] - cl[ax]) * s) <= cut; }) - ix.begin(); int q = nodes.size(); nodes.push_back({}); nodes.push_back({}); nodes[k].l = q; nodes[k].n = 0; st.push_back({q, a, md}); st.push_back({q + 1, md, b}); continue; }
        half: { int md = (a + b) / 2, q = nodes.size(); nodes.push_back({}); nodes.push_back({}); nodes[k].l = q; nodes[k].n = 0; st.push_back({q, a, md}); st.push_back({q + 1, md, b}); } }
        fast.resize(n); for (int i = 0; i < n; i++) { auto &t = F[ix[i]]; V a = P[t.v[0]]; fast[i] = {a, P[t.v[1]] - a, P[t.v[2]] - a, t.part, ix[i]}; } }
    static inline float slab(const Node &n, V o, V i, float t) { float a = (n.lo.x - o.x) * i.x, b = (n.hi.x - o.x) * i.x, c = (n.lo.y - o.y) * i.y, d = (n.hi.y - o.y) * i.y, e = (n.lo.z - o.z) * i.z, f = (n.hi.z - o.z) * i.z; float l = std::max(std::max(std::min(a, b), std::min(c, d)), std::max(std::min(e, f), 0.f)), h = std::min(std::min(std::max(a, b), std::max(c, d)), std::min(std::max(e, f), t)); return l <= h ? l : 1e30f; }
    template <class Ok> bool ray(V o, V d, Hit &h, Ok ok) const {
        V i(1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)); int st[64], sp = 0, k = 0; if (slab(nodes[0], o, i, h.t) > 1e29f) return false; bool got = false;
        for (;;) { const Node &n = nodes[k];
            if (n.n) { for (int j = n.l; j < n.l + n.n; j++) { auto &f = fast[j]; V p = cross(d, f.f); float det = dot(f.e, p); if (fabsf(det) < 1e-14f) continue; float q = 1 / det; V s = o - f.a; float u = dot(s, p) * q; if (u < 0 || u > 1) continue; V r = cross(s, f.e); float v = dot(d, r) * q; if (v < 0 || u + v > 1) continue; float t = dot(f.f, r) * q; if (t > 1e-5f && t < h.t && ok(parts[f.part])) { h.t = t; h.u = u; h.v = v; h.tri = f.id; got = true; } } if (!sp) return got; k = st[--sp]; }
            else { float a = slab(nodes[n.l], o, i, h.t), b = slab(nodes[n.l + 1], o, i, h.t); int x = n.l, y = n.l + 1; if (b < a) std::swap(a, b), std::swap(x, y); if (a > 1e29f) { if (!sp) return got; k = st[--sp]; } else { k = x; if (b < 1e29f) st[sp++] = y; } } } }
};
