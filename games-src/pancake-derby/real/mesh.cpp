// mesh out: the runners as skins of triangles for the browser (src/live.js). Paint, bumps and the shade a body throws on itself are worked out once at every corner.
// A file: names and sizes as text (stdout), the numbers in out. Build: build.sh does it. Shapes and paint are those of figs.h and paint.h.
#include "figs.h"
#include "trace.h"
int OFF = 0, PARTS = 7; float POOL[2] = {4.6f, 6.6f}; bool NOSUN = false, GOBO = false; float RIMK = 1, HK = 1; std::vector<float> GL; std::string GC;
FILE *out; bool firstOne = true;
void put(const std::string &name, Scene &S, const Scene &round, bool front, bool cast = false) {   // cast: only the shape is kept; round: what throws shade on it; front: corners nobody can see are left out
    S.build(); int n = S.P.size(); std::vector<V> nl(n, V(0)); for (auto &t : S.F) { V c = cross(S.Q[t.v[1]] - S.Q[t.v[0]], S.Q[t.v[2]] - S.Q[t.v[0]]), w = cross(S.P[t.v[1]] - S.P[t.v[0]], S.P[t.v[2]] - S.P[t.v[0]]); if (dot(w, S.N[t.v[0]]) < 0) c = -c; for (int k : t.v) nl[k] += c; }
    std::vector<int> part(n, 0), id(n, -1), ord; std::vector<char> see(n, !front); for (auto &t : S.F) for (int k : t.v) part[k] = t.part;
    if (front) for (int i = 0; i < n; i++) for (float y = -1.05f; y < 1.1f; y += .35f) for (float p : {.5f, .75f, 1.f}) if (dot(S.N[i], V(sinf(y) * cosf(p), sinf(p), cosf(y) * cosf(p))) > -.02f) see[i] = 1;
    if (front) { std::vector<char> v(n, 0);
#pragma omp parallel for schedule(dynamic, 64)
        for (int i = 0; i < n; i++) if (see[i]) for (float y = -.9f; y < 1.f && !v[i]; y += .3f) for (float p : {.35f, .6f, .85f, 1.05f}) { V d(sinf(y) * cosf(p), sinf(p), cosf(y) * cosf(p)); Hit h; h.t = 9; if (!S.ray(S.P[i] + S.N[i] * .012f, d, h, [](const Part &) { return true; })) { v[i] = 1; break; } }
        see = v; }
    std::vector<std::array<int, 3>> F; for (auto &t : S.F) if (see[t.v[0]] || see[t.v[1]] || see[t.v[2]]) { std::array<int, 3> f = {t.v[0], t.v[1], t.v[2]}; if (dot(cross(S.P[f[1]] - S.P[f[0]], S.P[f[2]] - S.P[f[0]]), S.N[f[0]]) < 0) std::swap(f[1], f[2]); for (int &k : f) { if (id[k] < 0) id[k] = ord.size(), ord.push_back(k); k = id[k]; } F.push_back(f); }
    int m = ord.size(); std::vector<int16_t> pos(m * 3); std::vector<uint8_t> b(m * 9);
#pragma omp parallel for schedule(dynamic, 64)
    for (int j = 0; j < m; j++) { int i = ord[j]; const Part &p = S.parts[part[i]]; V x = S.P[i], q = S.Q[i], N = S.N[i]; Mat M = paint(p, q, N, norm(nl[i]), x);
        if (M.diel) {   // syrup: the cake under it, seen through what lies above
            int w = (int)((p.seed - .4f) / 1.7f + .5f); Part c = P_(w > 4 ? WAFFLE : CAKE, hex(WHO[w].pale), hex(WHO[w].fried), p.seed); c.k[0] = R0; c.k[1] = H0; float d = w > 4 ? waffD(q, p.seed) : cakeD(q, p.seed); V under = paint(c, q, N, norm(nl[i]), x).base; M.base = under * vexp(-M.absorb * clampf(d * 2.4f, .03f, .13f)) * 1.25f + vexp(-M.absorb * .12f) * .16f; M.rough = .30f; M.coat = 1; M.tr = .45f; }
        if (p.mat == ICING) M.base = p.col;
        Rng r{(uint64_t)i * 7919 + 13}; r.next(); int hit = 0; const int K = 64; for (int k = 0; k < K; k++) { V d = dirIn(N, sqrtf(1 - r.f()), 1, r.f()); Hit h; h.t = 1.1f; hit += round.ray(x + N * .006f, d, h, [&](const Part &) { return true; }); }
        for (int k = 0; k < 3; k++) { pos[j * 3 + k] = lrintf(clampf(x[k], -2.7f, 2.7f) * 800) * 5; b[j * 9 + k] = (uint8_t)(int8_t)(lrintf(clampf(M.n[k], -1, 1) * 31) * 4); b[j * 9 + 4 + k] = lrintf(sqrtf(clampf(M.base[k])) * 127) * 2; }
        b[j * 9 + 3] = (255 - hit * 255 / K) & 248; b[j * 9 + 7] = (int)(clampf(M.rough) * 15 + .5f) << 4 | (int)(clampf(M.coat) * 15 + .5f); b[j * 9 + 8] = (int)(clampf(M.tr) * 255) & 240; }
    // steps of 1/800 are a tenth of a point of the screen; columns one after the other, each as steps from corner to corner: packs to a third
    for (int k = 0; k < 3; k++) { std::vector<uint8_t> lo(m), hi(m); int16_t o = 0; for (int j = 0; j < m; j++) { uint16_t d = pos[j * 3 + k] - o; o = pos[j * 3 + k]; lo[j] = d & 255; hi[j] = d >> 8; } fwrite(lo.data(), 1, m, out); fwrite(hi.data(), 1, m, out); }
    if (!cast) for (int k = 0; k < 9; k++) { std::vector<uint8_t> c(m); uint8_t o = 0; for (int j = 0; j < m; j++) { c[j] = b[j * 9 + k] - o; o = b[j * 9 + k]; } fwrite(c.data(), 1, m, out); }
    { size_t f = F.size() * 3; std::vector<uint8_t> c[3]; int o = 0; for (auto &t : F) for (int k : t) { uint32_t d = k - o; d = (d << 1) ^ (uint32_t)((int32_t)d >> 31); o = k; for (int e = 0; e < 3; e++) c[e].push_back(d >> (8 * e) & 255); } for (auto &e : c) fwrite(e.data(), 1, f, out); }
    printf("%s\"%s\":[%d,%zu%s]", firstOne ? "{" : ",", name.c_str(), m, F.size() * 3, cast ? ",1" : ""); firstOne = false; fprintf(stderr, "%s %d corners %zu triangles\n", name.c_str(), m, F.size()); }
int main(int, char **a) {
    const float FINE = 2.5f, CAST = 5.f;   // width of a triangle on the body in steps of .0125; bodies that only throw shadow are coarser (name ends in s)
    out = fopen(a[1], "wb"); const char *N = "UFL"; const int PO[3] = {STAND, RIDE, LOAD};
    for (int w = 0; w < 7; w++) { std::string id = std::to_string(w);
        for (int k = 0; k < 3; k++) { Scene S, R; PARTS = 0; HK = FINE; figure(S, w, PO[k]); PARTS = 6; HK = 2.6f; figure(R, w, PO[k]); R.build(); put(id + N[k], S, R, true); Scene C; PARTS = 0; HK = CAST; figure(C, w, PO[k]); put(id + N[k] + "s", C, C, false, true); PARTS = 7; }
        HK = 2.f; Scene T; topping(T, w, M4(), w * 1.7f + .4f); Scene R = T; R.build(); put(id + "T", T, R, true); Scene C; HK = 4.f; topping(C, w, M4(), w * 1.7f + .4f); put(id + "Ts", C, C, false, true); }
    { Scene S; HK = 2.2f; S.shape([](V h) { float d = ell(h, V(.105f, .10f, .09f)); d = smin(d, caps(h, {0, -.09f, 0}, {0, -.03f, 0}, .058f, .058f), .04f); return smin(d, caps(h, {-.03f, .03f, .02f}, {-.085f, .10f, .05f}, .038f, .034f), .02f) + .008f * noise(h * 14); }, V(-.2f), V(.2f), .015f, P_(DOUGH, V(1), V(.45f), 1)); put("hand", S, S, false); }
    { Scene S; HK = 2.f; shoe(S, 5, {0, 0, 0}, 0, 0); for (auto &p : S.parts) if (p.mat == SHOE) p.col = V(1); put("shoe", S, S, false); } printf("}\n"); fclose(out); }
