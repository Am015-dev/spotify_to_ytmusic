// rt.h: the small tools: vectors, noise, meshes (ball, box, lathe, tube), a tree of boxes to find what a ray meets. No library, no model file, no picture.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <string>
#include <vector>
using std::max; using std::min; using std::vector;
struct V3 { float x = 0, y = 0, z = 0; V3() {} V3(float a) : x(a), y(a), z(a) {} V3(float a, float b, float c) : x(a), y(b), z(c) {} float &operator[](int i) { return (&x)[i]; } float operator[](int i) const { return (&x)[i]; } };
inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } inline V3 operator*(V3 a, V3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; } inline V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; } inline V3 operator*(float k, V3 a) { return a * k; } inline V3 operator-(V3 a) { return a * -1.f; } inline V3 &operator+=(V3 &a, V3 b) { return a = a + b; }
inline float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } inline float len(V3 a) { return std::sqrt(dot(a, a)); } inline V3 norm(V3 a) { float l = len(a); return l > 1e-12f ? a * (1 / l) : V3(0, 1, 0); }
inline float sat(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; } inline float mix(float a, float b, float t) { return a + (b - a) * t; } inline V3 mix(V3 a, V3 b, float t) { return a + (b - a) * t; } inline float smooth(float a, float b, float x) { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); } inline float lum(V3 c) { return .2126f * c.x + .7152f * c.y + .0722f * c.z; }
const float PI = 3.14159265f;
struct Rng { uint32_t s; Rng(uint32_t a = 1) : s(a * 747796405u + 2891336453u) {} float operator()() { s = s * 747796405u + 2891336453u; uint32_t w = ((s >> ((s >> 28) + 4)) ^ s) * 277803737u; return float(((w >> 22) ^ w) >> 8) / 16777216.f; } float u(float a, float b) { return a + (b - a) * (*this)(); } };
inline uint32_t hsh(int x, int y, int z) { uint32_t h = uint32_t(x) * 374761393u + uint32_t(y) * 668265263u + uint32_t(z) * 3266489917u; h = (h ^ (h >> 15)) * 2246822519u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
inline float h1(int x, int y, int z) { return (hsh(x, y, z) & 0xffffff) / 16777215.f; }
inline float noise(V3 p) { float fx = std::floor(p.x), fy = std::floor(p.y), fz = std::floor(p.z); int x = int(fx), y = int(fy), z = int(fz); float u = p.x - fx, v = p.y - fy, w = p.z - fz; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    return mix(mix(mix(h1(x, y, z), h1(x + 1, y, z), u), mix(h1(x, y + 1, z), h1(x + 1, y + 1, z), u), v), mix(mix(h1(x, y, z + 1), h1(x + 1, y, z + 1), u), mix(h1(x, y + 1, z + 1), h1(x + 1, y + 1, z + 1), u), v), w); }
inline float fbm(V3 p, int o) { float a = .5f, s = 0, n = 0; while (o--) { s += a * noise(p); n += a; p = p * 2.03f + V3(17.1f); a *= .5f; } return s / n; }   // 0..1
struct Cell { float d; V3 c; uint32_t id; }; // nearest point of a loose net
inline Cell cell(V3 p) { int x = int(std::floor(p.x)), y = int(std::floor(p.y)), z = int(std::floor(p.z)); Cell r{9, V3(), 0}; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) for (int k = -1; k < 2; k++) { uint32_t h = hsh(x + i, y + j, z + k); V3 c(x + i + (h & 255) / 255.f, y + j + ((h >> 8) & 255) / 255.f, z + k + ((h >> 16) & 255) / 255.f); float d = len(c - p); if (d < r.d) r = {d, c, h * 2654435761u}; } return r; }
inline V3 lin(const char *h) { unsigned v = strtoul(h + 1, 0, 16); auto f = [](int c) { float s = c / 255.f; return s <= .04045f ? s / 12.92f : std::pow((s + .055f) / 1.055f, 2.4f); }; return {f(v >> 16), f((v >> 8) & 255), f(v & 255)}; }

struct M34 { V3 x{1, 0, 0}, y{0, 1, 0}, z{0, 0, 1}, t; V3 dir(V3 v) const { return x * v.x + y * v.y + z * v.z; } V3 operator()(V3 v) const { return dir(v) + t; } M34 operator*(const M34 &b) const { M34 r; r.x = dir(b.x); r.y = dir(b.y); r.z = dir(b.z); r.t = (*this)(b.t); return r; } };
inline M34 at(V3 p) { M34 m; m.t = p; return m; } inline M34 scl(V3 s) { M34 m; m.x.x = s.x; m.y.y = s.y; m.z.z = s.z; return m; }
inline M34 rot(int ax, float a) { M34 m; float c = std::cos(a), s = std::sin(a); if (ax == 0) { m.y = {0, c, s}; m.z = {0, -s, c}; } else if (ax == 1) { m.x = {c, 0, -s}; m.z = {s, 0, c}; } else { m.x = {c, s, 0}; m.y = {-s, c, 0}; } return m; }
inline M34 rxyz(V3 r) { return rot(0, r.x) * rot(1, r.y) * rot(2, r.z); }

struct Vtx { V3 p, n, c, q; float k = 0; };   // q: place for the pattern (stays with the thing), k: bend of the surface (- gap, + edge)
struct Tri { int a, b, c; int m; };
struct Mesh {
    vector<Vtx> v; vector<Tri> t; int mat = 0; V3 col; float seed = 0;
    int add(V3 p, V3 q) { Vtx w; w.p = p; w.q = q + V3(seed * 7.3f, seed * 3.1f, seed * 5.7f); w.c = col; v.push_back(w); return int(v.size()) - 1; }
    void tri(int a, int b, int c) { t.push_back({a, b, c, mat}); }
    void quad(int a, int b, int c, int d) { tri(a, b, c); tri(a, c, d); }
    void with(int m, const char *c, float s = 0) { mat = m; col = lin(c); seed = s; }
    // the grain of wood and the pull of clay run along q.x
    void ball(V3 p, V3 r, V3 e = V3(), int n = 28) { M34 m = at(p) * rxyz(e); int o = int(v.size()), h = n / 2; for (int i = 0; i <= h; i++) for (int j = 0; j <= n; j++) { float a = PI * i / h, b = 2 * PI * j / n; V3 l(r.x * std::sin(a) * std::cos(b), r.y * std::cos(a), r.z * std::sin(a) * std::sin(b)); add(m(l), l + p); } for (int i = 0; i < h; i++) for (int j = 0; j < n; j++) { int a = o + i * (n + 1) + j; quad(a, a + 1, a + n + 2, a + n + 1); } }
    void lump(V3 p, V3 r, float amp, float f, int n = 34) { size_t o = v.size(); ball(p, r, V3(), n); for (size_t i = o; i < v.size(); i++) v[i].p += (v[i].p - p) * (amp * 2 * (fbm(v[i].q * f, 3) - .5f)); }
    // box with rounded edges: a ball blown up into the corners, n cuts a side
    void box(V3 p, V3 s, float b, V3 e = V3(), int n = 6, V3 g = V3(1)) { M34 m = at(p) * rxyz(e); V3 h = s * .5f; b = min(b, min(h.x, min(h.y, h.z)) * .98f); V3 in = h - V3(b); for (int f = 0; f < 6; f++) { int ax = f / 2, u = (ax + 1) % 3, w = (ax + 2) % 3; float sg = f % 2 ? -1 : 1; int o = int(v.size()); auto cut = [&](int i, float H) { return i == 0 ? -H : i == n ? H : i <= 2 ? -H + b * i / 3.f * 1.5f : i >= n - 2 ? H - b * (n - i) / 3.f * 1.5f : -H + b + (2 * H - 2 * b) * (i - 2.f) / max(1, n - 4); };
        for (int i = 0; i <= n; i++) for (int j = 0; j <= n; j++) { V3 l; l[ax] = sg * h[ax]; l[u] = cut(i, h[u]); l[w] = cut(j, h[w]); V3 c(max(-in.x, min(in.x, l.x)), max(-in.y, min(in.y, l.y)), max(-in.z, min(in.z, l.z))); l = c + norm(l - c) * b; add(m(l), (l + p) * g); } for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { int a = o + i * (n + 1) + j; quad(a, a + 1, a + n + 2, a + n + 1); } } }
    // turned on a wheel: r, y from below to above; q runs along the axis
    void lathe(V3 p, vector<std::pair<float, float>> f, V3 e = V3(), int n = 40, int sub = 3) { M34 m = at(p) * rxyz(e); vector<std::pair<float, float>> g; for (size_t i = 0; i + 1 < f.size(); i++) for (int k = 0; k < sub; k++) g.push_back({mix(f[i].first, f[i + 1].first, k / float(sub)), mix(f[i].second, f[i + 1].second, k / float(sub))}); g.push_back(f.back()); int o = int(v.size());
        for (auto &r : g) for (int j = 0; j <= n; j++) { float a = 2 * PI * j / n; V3 l(r.first * std::cos(a), r.second, r.first * std::sin(a)); add(m(l), V3(l.y, l.x, l.z) + p); } for (int i = 0; i + 1 < int(g.size()); i++) for (int j = 0; j < n; j++) { int a = o + i * (n + 1) + j; quad(a, a + 1, a + n + 2, a + n + 1); } }
    void can(V3 p, float r, float h, V3 e = V3(), int n = 24, float b = .012f) { lathe(p, {{0, -h / 2}, {r - b, -h / 2}, {r, -h / 2 + b}, {r, h / 2 - b}, {r - b, h / 2}, {0, h / 2}}, e, n, 2); }
    void tube(vector<V3> P, float r, int n = 10, int sub = 6, float end = 1, bool cap = true) { auto cr = [&](float t) { int N = int(P.size()) - 1, i = min(N - 1, int(t * N)); float u = t * N - i; V3 a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(N, i + 2)]; return .5f * (b * 2 + (c - a) * u + (a * 2 - b * 5 + c * 4 - d) * (u * u) + (b * 3 - a - c * 3 + d) * (u * u * u)); };
        int K = int(P.size() - 1) * sub, o = int(v.size()); float s = 0; V3 last = P[0], up = std::fabs(norm(P[1] - P[0]).y) > .9f ? V3(1, 0, 0) : V3(0, 1, 0); for (int i = 0; i <= K; i++) { float t = i / float(K); V3 p = cr(t), d = norm(cr(min(1.f, t + .01f)) - cr(max(0.f, t - .01f))), a = norm(cross(d, up)), b = cross(a, d); up = b; s += len(p - last); last = p; float R = r * mix(1, end, t); if (cap && (i == 0 || i == K)) R *= .35f; for (int j = 0; j <= n; j++) { float w = 2 * PI * j / n; add(p + a * (R * std::cos(w)) + b * (R * std::sin(w)), V3(s, r * std::cos(w), r * std::sin(w)) + P[0]); } }
        for (int i = 0; i < K; i++) for (int j = 0; j < n; j++) { int a = o + i * (n + 1) + j; quad(a, a + 1, a + n + 2, a + n + 1); } }
    void normals() { for (auto &a : v) a.n = V3(); for (auto &f : t) { V3 n = cross(v[f.b].p - v[f.a].p, v[f.c].p - v[f.a].p); v[f.a].n += n; v[f.b].n += n; v[f.c].n += n; } for (auto &a : v) a.n = norm(a.n); }
    // pressed by hand: every point moves along its own normal; then the bend is measured and kept in the point
    void press(size_t from, std::function<float(V3)> f) { normals(); for (size_t i = from; i < v.size(); i++) v[i].p += v[i].n * f(v[i].q); }
    void bend() { normals(); vector<V3> s(v.size()); vector<float> n(v.size()); for (auto &f : t) { int q[3] = {f.a, f.b, f.c}; for (int i = 0; i < 3; i++) for (int j = 1; j < 3; j++) { s[q[i]] += v[q[(i + j) % 3]].p; n[q[i]]++; } } for (size_t i = 0; i < v.size(); i++) if (n[i]) { V3 d = v[i].p - s[i] * (1 / n[i]); v[i].k = dot(d, v[i].n); } }
    void put(const Mesh &o, const M34 &m) { int b = int(v.size()); for (Vtx w : o.v) { w.p = m(w.p); v.push_back(w); } for (Tri f : o.t) { f.a += b; f.b += b; f.c += b; t.push_back(f); } }
};

struct Hit { float t = 1e30f, u = 0, v = 0; int i = -1; int which = 0; };
struct Tree {
    struct N { V3 lo, hi; int a, n; }; vector<N> n; struct T { V3 p, e1, e2; int i; }; vector<T> t; const Mesh *m = nullptr;
    void build(const Mesh &M) { m = &M; t.clear(); n.clear(); for (int i = 0; i < int(M.t.size()); i++) { auto &f = M.t[i]; V3 a = M.v[f.a].p, b = M.v[f.b].p, c = M.v[f.c].p; t.push_back({a, b - a, c - a, i}); } if (t.empty()) return; n.reserve(t.size() * 2); n.push_back({}); split(0, 0, int(t.size())); }
    static V3 mid(const T &q) { return q.p + (q.e1 + q.e2) * (1 / 3.f); } static void grow(V3 &lo, V3 &hi, V3 p) { for (int k = 0; k < 3; k++) { lo[k] = min(lo[k], p[k]); hi[k] = max(hi[k], p[k]); } } static float area(V3 lo, V3 hi) { V3 d = hi - lo; return d.x * d.y + d.y * d.z + d.z * d.x; }
    void split(int id, int a, int b) {
        V3 lo(1e30f), hi(-1e30f), cl(1e30f), ch(-1e30f); for (int i = a; i < b; i++) { grow(lo, hi, t[i].p); grow(lo, hi, t[i].p + t[i].e1); grow(lo, hi, t[i].p + t[i].e2); grow(cl, ch, mid(t[i])); } n[id].lo = lo; n[id].hi = hi; int bx = -1, bs = 0; float best = (b - a) * area(lo, hi) * 1.f; const int B = 12;
        if (b - a > 2) for (int x = 0; x < 3; x++) { float w = ch[x] - cl[x]; if (w < 1e-7f) continue; V3 L[B], H[B]; int c[B] = {}; for (int i = 0; i < B; i++) L[i] = V3(1e30f), H[i] = V3(-1e30f); for (int i = a; i < b; i++) { int k = min(B - 1, int((mid(t[i])[x] - cl[x]) / w * B)); c[k]++; grow(L[k], H[k], t[i].p); grow(L[k], H[k], t[i].p + t[i].e1); grow(L[k], H[k], t[i].p + t[i].e2); }
            float R[B]; V3 l(1e30f), h(-1e30f); int cn = 0; for (int i = B - 1; i > 0; i--) { if (c[i]) grow(l, h, L[i]), grow(l, h, H[i]); cn += c[i]; R[i] = cn ? cn * area(l, h) : 0; } l = V3(1e30f); h = V3(-1e30f); cn = 0; for (int i = 0; i < B - 1; i++) { if (c[i]) grow(l, h, L[i]), grow(l, h, H[i]); cn += c[i]; if (!cn || cn == b - a) continue; float s = area(lo, hi) * .7f + cn * area(l, h) + R[i + 1]; if (s < best || (bx < 0 && b - a > 6)) best = s, bx = x, bs = i; } }
        if (bx < 0) { n[id].a = a; n[id].n = b - a; return; } float w = ch[bx] - cl[bx]; int k = int(std::partition(t.begin() + a, t.begin() + b, [&](const T &q) { return min(B - 1, int((mid(q)[bx] - cl[bx]) / w * B)) <= bs; }) - t.begin()); if (k == a || k == b) { n[id].a = a; n[id].n = b - a; return; }
        int c = int(n.size()); n.push_back({}); n.push_back({}); n[id].a = c; n[id].n = 0; split(c, a, k); split(c + 1, k, b); }
    static float slab(const N &q, V3 o, V3 r, float tm) { float a = (q.lo.x - o.x) * r.x, b = (q.hi.x - o.x) * r.x, l = min(a, b), h = max(a, b); a = (q.lo.y - o.y) * r.y; b = (q.hi.y - o.y) * r.y; l = max(l, min(a, b)); h = min(h, max(a, b)); a = (q.lo.z - o.z) * r.z; b = (q.hi.z - o.z) * r.z; l = max(l, min(a, b)); h = min(h, max(a, b)); return h >= max(l, 0.f) && l < tm ? max(l, 0.f) : 1e31f; }
    bool ray(V3 o, V3 d, Hit &h, bool any = false) const { if (t.empty()) return false; V3 r(1 / (std::fabs(d.x) > 1e-9f ? d.x : 1e-9f), 1 / (std::fabs(d.y) > 1e-9f ? d.y : 1e-9f), 1 / (std::fabs(d.z) > 1e-9f ? d.z : 1e-9f)); int st[64], sp = 0; bool got = false; if (slab(n[0], o, r, h.t) > 1e30f) return false; st[sp++] = 0;
        while (sp) { const N &q = n[st[--sp]]; if (q.n) { for (int i = q.a; i < q.a + q.n; i++) { const T &f = t[i]; V3 p = cross(d, f.e2); float det = dot(f.e1, p); if (std::fabs(det) < 1e-12f) continue; float inv = 1 / det; V3 s = o - f.p; float u = dot(s, p) * inv; if (u < 0 || u > 1) continue; V3 k = cross(s, f.e1); float v = dot(d, k) * inv; if (v < 0 || u + v > 1) continue; float T_ = dot(f.e2, k) * inv; if (T_ > 1e-5f && T_ < h.t) { h.t = T_; h.u = u; h.v = v; h.i = f.i; got = true; if (any) return true; } } continue; }
            float a = slab(n[q.a], o, r, h.t), b = slab(n[q.a + 1], o, r, h.t); if (a < b) { if (b < 1e30f) st[sp++] = q.a + 1; if (a < 1e30f) st[sp++] = q.a; } else { if (a < 1e30f) st[sp++] = q.a; if (b < 1e30f) st[sp++] = q.a + 1; } } return got; }
};
