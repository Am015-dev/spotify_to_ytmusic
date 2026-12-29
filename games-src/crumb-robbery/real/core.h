// Small path tracer, part 1: vectors, noise, building tools, triangle tree. Everything here is made by code, no model files, no pictures.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <string>
#include <algorithm>
#include <functional>
#include <xmmintrin.h>
using std::vector; using std::max; using std::min;
struct V { float x, y, z; V(float a = 0) : x(a), y(a), z(a) {} V(float a, float b, float c) : x(a), y(b), z(c) {} float &operator[](int i) { return (&x)[i]; } float operator[](int i) const { return (&x)[i]; } };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; } inline V operator*(V a, float s) { return {a.x * s, a.y * s, a.z * s}; } inline V operator*(float s, V a) { return a * s; } inline V operator/(V a, float s) { return a * (1 / s); } inline V operator-(V a) { return {-a.x, -a.y, -a.z}; }
inline V &operator+=(V &a, V b) { a = a + b; return a; } inline V &operator*=(V &a, V b) { a = a * b; return a; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; } inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } inline float len(V a) { return sqrtf(dot(a, a)); } inline V norm(V a) { float l = len(a); return l > 1e-12f ? a / l : V(0, 1, 0); }
inline float clamp(float v, float a = 0, float b = 1) { return v < a ? a : v > b ? b : v; } inline float mix(float a, float b, float u) { return a + (b - a) * u; } inline V mix(V a, V b, float u) { return a + (b - a) * u; } inline float smooth(float a, float b, float x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); } inline float lum(V c) { return .2126f * c.x + .7152f * c.y + .0722f * c.z; } inline V hex(unsigned h) { auto f = [](int v) { return powf(v / 255.f, 2.2f); }; return {f(h >> 16 & 255), f(h >> 8 & 255), f(h & 255)}; }
struct Rng { uint64_t s; Rng(uint64_t a) : s(a * 0x9E3779B97F4A7C15ull + 0x1234567) { u(); u(); } uint32_t u() { s ^= s >> 12; s ^= s << 25; s ^= s >> 27; return (s * 2685821657736338717ull) >> 32; } float operator()() { return (u() >> 8) * (1.f / 16777216.f); } float operator()(float a, float b) { return a + (b - a) * (*this)(); } };
inline uint32_t h3(int x, int y, int z) { uint32_t h = x * 374761393u + y * 668265263u + z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); } inline float hf(int x, int y = 0, int z = 0) { return (h3(x, y, z) & 0xffffff) / 16777216.f; }
inline float noise(V p) { int x = floorf(p.x), y = floorf(p.y), z = floorf(p.z); float u = p.x - x, v = p.y - y, w = p.z - z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); auto L = [&](int k) { return mix(mix(hf(x, y, z + k), hf(x + 1, y, z + k), u), mix(hf(x, y + 1, z + k), hf(x + 1, y + 1, z + k), u), v); }; return mix(L(0), L(1), w); }   // 0..1
inline float fbm(V p, int n = 4) { float a = .5f, s = 0, t = 0; for (int i = 0; i < n; i++) { s += a * noise(p); t += a; a *= .5f; p = p * 2.03f + V(17.3f, 9.1f, 4.7f); } return s / t; }
inline float ridge(V p, int n = 5) { float a = .5f, s = 0, t = 0; for (int i = 0; i < n; i++) { float v = 1 - fabsf(2 * noise(p) - 1); s += a * v * v; t += a; a *= .5f; p = p * 2.07f + V(7.3f, 3.1f, 14.7f); } return s / t; }

enum Kind { PLAIN, PAINT, WOOD, IRON, BRASS, CLOTH, ROCK, LEAF, STONE, ROOF, GLASS, WATER, EMIT, EARTH, QUILT, SOOT };
struct Mat { Kind k; V a, b; float rough = .5, metal = 0, trans = 0; V emit; };
extern vector<Mat> mats;
struct Obj { int mat; float seed; V g; bool front, ground; float tone; bool roll = false; };   // g: the way the grain runs
struct Tri { V a, e1, e2, n[3]; int obj; float edge; };
struct M34 { V x{1, 0, 0}, y{0, 1, 0}, z{0, 0, 1}, t; V p(V v) const { return x * v.x + y * v.y + z * v.z + t; } V d(V v) const { return x * v.x + y * v.y + z * v.z; } };
inline M34 mul(const M34 &a, const M34 &b) { M34 r; r.x = a.d(b.x); r.y = a.d(b.y); r.z = a.d(b.z); r.t = a.p(b.t); return r; }
inline M34 at(float x, float y, float z) { M34 m; m.t = {x, y, z}; return m; } inline M34 rot(int ax, float a) { M34 m; float c = cosf(a), s = sinf(a); if (ax == 0) { m.y = {0, c, s}; m.z = {0, -s, c}; } if (ax == 1) { m.x = {c, 0, -s}; m.z = {s, 0, c}; } if (ax == 2) { m.x = {c, s, 0}; m.y = {-s, c, 0}; } return m; }

struct Build {   // the small set of tools: everything in the scene is made of these
    vector<Tri> T; vector<Obj> O; M34 m; bool front = false, ground = false, roll = false; Rng R{7}; float tone = 1;
    int obj(int mat, V g = V(1, 0, 0)) { O.push_back({mat, R() * 100, norm(m.d(g)), front, ground, tone, roll}); return O.size() - 1; }
    void tri(V a, V b, V c, V na, V nb, V nc, float e = 0) { a = m.p(a); b = m.p(b); c = m.p(c); if (len(cross(b - a, c - a)) < 1e-12f) return; T.push_back({a, b - a, c - a, {norm(m.d(na)), norm(m.d(nb)), norm(m.d(nc))}, (int)O.size() - 1, e}); }
    void flat(V a, V b, V c, float e = 0) { V n = cross(b - a, c - a); tri(a, b, c, n, n, n, e); }
    void quad(V a, V b, V c, V d, float e = 0) { flat(a, b, c, e); flat(a, c, d, e); }
    void box(int mat, V c, V h, float bv = .012f, V g = V(0)) {   // bevelled, the rim is marked as edge: paint wears off there
        if (dot(g, g) == 0) g = h.x >= h.y && h.x >= h.z ? V(1, 0, 0) : h.y >= h.z ? V(0, 1, 0) : V(0, 0, 1); obj(mat, g); bv = min(bv, .45f * min(h.x, min(h.y, h.z)));
        auto P = [&](int s, int ax) { V p; for (int i = 0; i < 3; i++) p[i] = c[i] + ((s >> i & 1) ? 1 : -1) * (h[i] - (i == ax ? 0 : bv)); return p; };
        for (int ax = 0; ax < 3; ax++) for (int s = 0; s < 2; s++) { int u = (ax + 1) % 3, v = (ax + 2) % 3; V q[4]; int o[4][2] = {{0, 0}, {1, 0}, {1, 1}, {0, 1}}; for (int i = 0; i < 4; i++) q[i] = P((s << ax) | (o[i][0] << u) | (o[i][1] << v), ax); if (s) quad(q[0], q[1], q[2], q[3]); else quad(q[3], q[2], q[1], q[0]); }
        for (int ax = 0; ax < 3; ax++) { int u = (ax + 1) % 3, v = (ax + 2) % 3; for (int s = 0; s < 4; s++) { int b = ((s & 1) << u) | ((s >> 1) << v); V a = P(b, u), d = P(b | 1 << ax, u), e = P(b | 1 << ax, v), f = P(b, v); V n; n[u] = s & 1 ? 1 : -1; n[v] = s >> 1 ? 1 : -1; if (dot(cross(d - a, e - a), n) < 0) std::swap(a, d), std::swap(e, f); quad(a, d, e, f, 1); } }
        for (int s = 0; s < 8; s++) { V a = P(s, 0), b = P(s, 1), d = P(s, 2), n(s & 1 ? 1 : -1, s & 2 ? 1 : -1, s & 4 ? 1 : -1); if (dot(cross(b - a, d - a), n) < 0) std::swap(b, d); flat(a, b, d, 1); }
    }
    static void frame(V d, V &u, V &v) { u = norm(cross(fabsf(d.y) < .9f ? V(0, 1, 0) : V(1, 0, 0), d)); v = cross(d, u); }
    void lathe(int mat, V o, V d, const vector<std::pair<float, float>> &pr, int n = 20, float sharp = .6f) {   // (radius, along)
        obj(mat, d); d = norm(d); V u, v; frame(d, u, v); auto P = [&](int i, int j) { float a = 6.2831853f * j / n; return o + d * pr[i].second + (u * cosf(a) + v * sinf(a)) * pr[i].first; };
        auto Nn = [&](int i, int j) { float dr = pr[i + 1].first - pr[i].first, dl = pr[i + 1].second - pr[i].second, a = 6.2831853f * j / n; return norm((u * cosf(a) + v * sinf(a)) * dl - d * dr); };
        for (size_t i = 0; i + 1 < pr.size(); i++) for (int j = 0; j < n; j++) { V a = Nn(i, j), b = Nn(i, j + 1), p0 = P(i, j), p1 = P(i, j + 1), q0 = P(i + 1, j), q1 = P(i + 1, j + 1), a1 = a, b1 = b, a0 = a, b0 = b; if (i + 2 < pr.size()) { V c = Nn(i + 1, j); if (dot(c, a) > sharp) { a1 = norm(a + c); b1 = norm(b + Nn(i + 1, j + 1)); } } if (i) { V c = Nn(i - 1, j); if (dot(c, a) > sharp) { a0 = norm(a + c); b0 = norm(b + Nn(i - 1, j + 1)); } } tri(p0, p1, q1, a0, b0, b1); tri(p0, q1, q0, a0, b1, a1); }
    }
    void can(int mat, V a, V b, float r0, float r1 = -1, int n = 16, float bv = .01f) { if (r1 < 0) r1 = r0; float l = len(b - a); bv = min(bv, min(l * .4f, r0 * .5f)); lathe(mat, a, b - a, {{0, 0}, {r0 - bv, 0}, {r0, bv}, {r1, l - bv}, {max(0.f, r1 - bv), l}, {0, l}}, n); }
    void ball(int mat, V c, V r, int n = 12) { obj(mat); int k = n / 2; auto P = [&](int i, int j) { float t = 3.14159265f * i / k, a = 6.2831853f * j / n; return V(sinf(t) * cosf(a), cosf(t), sinf(t) * sinf(a)); }; for (int i = 0; i < k; i++) for (int j = 0; j < n; j++) { V a = P(i, j), b = P(i, j + 1), d = P(i + 1, j + 1), e = P(i + 1, j); auto N = [&](V q) { return V(q.x / r.x, q.y / r.y, q.z / r.z); }; tri(c + b * r, c + a * r, c + e * r, N(b), N(a), N(e)); tri(c + b * r, c + e * r, c + d * r, N(b), N(e), N(d)); } }
    void tube(int mat, const vector<V> &p, float r, int n = 8, bool shut = false) { obj(mat, p[1] - p[0]); int N = p.size(); vector<V> U(N), W(N); for (int i = 0; i < N; i++) { V d = norm(shut ? p[(i + 1) % N] - p[(i + N - 1) % N] : p[min(i + 1, N - 1)] - p[max(i - 1, 0)]); if (!i) frame(d, U[0], W[0]); else { U[i] = norm(U[i - 1] - d * dot(U[i - 1], d)); W[i] = cross(d, U[i]); } } auto D = [&](int i, int j) { float a = 6.2831853f * j / n; return U[i] * cosf(a) + W[i] * sinf(a); }; for (int i = 0; i + (shut ? 0 : 1) < N; i++) { int e = (i + 1) % N; for (int j = 0; j < n; j++) { V a = D(i, j), b = D(i, j + 1), c = D(e, j), d = D(e, j + 1); tri(p[i] + a * r, p[i] + b * r, p[e] + d * r, a, b, d); tri(p[i] + a * r, p[e] + d * r, p[e] + c * r, a, d, c); } } }
    void ring(int mat, V c, V d, float R, float r, int n = 20, int k = 8, float sq = 1) { V u, v; frame(norm(d), u, v); vector<V> p; for (int i = 0; i < n; i++) { float a = 6.2831853f * i / n; p.push_back(c + u * (R * cosf(a)) + v * (R * sq * sinf(a))); } tube(mat, p, r, k, true); }
    void rivet(int mat, V c, V n, float r) { n = norm(n); lathe(mat, c, n, {{r, 0}, {r * .85f, r * .45f}, {r * .4f, r * .7f}, {0, r * .75f}}, 7, 0); }
    void rivets(int mat, V a, V b, int k, V n, float r) { for (int i = 0; i < k; i++) rivet(mat, mix(a, b, (i + .5f) / k), n, r); }
};
struct Node { float lo[3]; int l; float hi[3]; int n; };   // n > 0: leaf of n triangles from l; else children l, l + 1
struct Tree {
    vector<Tri> T; vector<Node> N;
    void build(vector<Tri> &in) { T.swap(in); int n = T.size(); if (!n) return; vector<int> id(n); vector<V> lo(n), hi(n), c(n); for (int i = 0; i < n; i++) { id[i] = i; V a = T[i].a, b = a + T[i].e1, d = a + T[i].e2; for (int k = 0; k < 3; k++) { lo[i][k] = min(a[k], min(b[k], d[k])); hi[i][k] = max(a[k], max(b[k], d[k])); } c[i] = (lo[i] + hi[i]) * .5f; }
        N.reserve(2 * n); N.push_back({}); std::function<void(int, int, int)> go = [&](int q, int s, int e) { V L(1e9f), H(-1e9f), cl(1e9f), ch(-1e9f); for (int i = s; i < e; i++) for (int k = 0; k < 3; k++) { int j = id[i]; L[k] = min(L[k], lo[j][k]); H[k] = max(H[k], hi[j][k]); cl[k] = min(cl[k], c[j][k]); ch[k] = max(ch[k], c[j][k]); } for (int k = 0; k < 3; k++) { N[q].lo[k] = L[k]; N[q].hi[k] = H[k]; }
            int cnt = e - s, bk = -1, bb = 0; float best = 1e30f; auto area = [](V a, V b) { V d = b - a; return d.x < 0 ? 0 : d.x * d.y + d.y * d.z + d.z * d.x; }; if (cnt > 3) for (int k = 0; k < 3; k++) { if (ch[k] - cl[k] < 1e-6f) continue; const int B = 14; int m[B] = {}; V bl[B], bh[B]; for (int i = 0; i < B; i++) bl[i] = V(1e9f), bh[i] = V(-1e9f); float f = B * .9999f / (ch[k] - cl[k]); for (int i = s; i < e; i++) { int j = id[i], b = (c[j][k] - cl[k]) * f; m[b]++; for (int d = 0; d < 3; d++) { bl[b][d] = min(bl[b][d], lo[j][d]); bh[b][d] = max(bh[b][d], hi[j][d]); } } float ar[B]; int cr[B]; V l(1e9f), h(-1e9f); int n = 0; for (int i = B - 1; i > 0; i--) { n += m[i]; for (int d = 0; d < 3; d++) { l[d] = min(l[d], bl[i][d]); h[d] = max(h[d], bh[i][d]); } ar[i] = area(l, h); cr[i] = n; } l = V(1e9f); h = V(-1e9f); n = 0; for (int i = 0; i < B - 1; i++) { n += m[i]; for (int d = 0; d < 3; d++) { l[d] = min(l[d], bl[i][d]); h[d] = max(h[d], bh[i][d]); } float co = n && cr[i + 1] ? n * area(l, h) + cr[i + 1] * ar[i + 1] : 1e30f; if (co < best) best = co, bk = k, bb = i; } }
            if (bk < 0 || (cnt <= 6 && best > cnt * area(L, H))) { N[q].l = s; N[q].n = cnt; return; } float f = 14 * .9999f / (ch[bk] - cl[bk]); int mid = std::partition(id.begin() + s, id.begin() + e, [&](int j) { return int((c[j][bk] - cl[bk]) * f) <= bb; }) - id.begin(); int l = N.size(); N.push_back({}); N.push_back({}); N[q].l = l; N[q].n = 0; go(l, s, mid); go(l + 1, mid, e); };
        go(0, 0, n); vector<Tri> S(n); for (int i = 0; i < n; i++) S[i] = T[id[i]]; T.swap(S); }
    bool hit(V o, V d, float &t, int &tri, float &bu, float &bv, bool any, const vector<Obj> &O) const {   // any: a shadow question, glass lets light through
        if (N.empty()) return false; __m128 oo = _mm_set_ps(0, o.z, o.y, o.x), id = _mm_set_ps(0, 1 / (fabsf(d.z) > 1e-9f ? d.z : 1e-9f), 1 / (fabsf(d.y) > 1e-9f ? d.y : 1e-9f), 1 / (fabsf(d.x) > 1e-9f ? d.x : 1e-9f)); int st[64], sp = 0, q = 0; bool got = false;
        auto slab = [&](const Node &n) { __m128 a = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.lo), oo), id), b = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.hi), oo), id), l = _mm_min_ps(a, b), h = _mm_max_ps(a, b); alignas(16) float L[4], H[4]; _mm_store_ps(L, l); _mm_store_ps(H, h); float t0 = max(max(L[0], L[1]), max(L[2], 0.f)), t1 = min(min(H[0], H[1]), min(H[2], t)); return t0 <= t1 * 1.00001f ? t0 : 1e30f; };
        if (slab(N[0]) > 1e29f) return false;
        for (;;) { const Node &n = N[q]; if (n.n) { for (int i = n.l; i < n.l + n.n; i++) { const Tri &r = T[i]; V p = cross(d, r.e2); float D = dot(r.e1, p); if (fabsf(D) < 1e-14f) continue; D = 1 / D; V s = o - r.a; float u = dot(s, p) * D; if (u < 0 || u > 1) continue; V k = cross(s, r.e1); float v = dot(d, k) * D; if (v < 0 || u + v > 1) continue; float w = dot(r.e2, k) * D; if (w <= 1e-5f || w >= t) continue; if (any) { if (mats[O[r.obj].mat].k == GLASS) continue; return true; } t = w; tri = i; bu = u; bv = v; got = true; } }
            else { float a = slab(N[n.l]), b = slab(N[n.l + 1]); int l = n.l, r = n.l + 1; if (b < a) std::swap(a, b), std::swap(l, r); if (a < 1e29f) { if (b < 1e29f) st[sp++] = r; q = l; continue; } } if (!sp) return got; q = st[--sp]; }
    }
};
