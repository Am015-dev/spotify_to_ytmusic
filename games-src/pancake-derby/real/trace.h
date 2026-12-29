// Follows light through the scene. Lights: a low warm sun through the side window (key), a cold window at the back right, the kitchen lamp at the back (warm rim). All are directions, so table and runners get exactly the same light.
#pragma once
#include "paint.h"
struct Rng { uint64_t s; uint32_t next() { s = s * 6364136223846793005ull + 1442695040888963407ull; uint32_t x = ((s >> 18) ^ s) >> 27, r = s >> 59; return x >> r | x << (-r & 31); } float f() { return next() * 2.3283062e-10f; } };
struct Light { V d; float cs; V c; };   // direction to it, cosine of its half width, light it gives a surface that faces it
const V SUN = norm(V(-.70f, .50f, -.40f)); extern bool NOSUN; extern bool GOBO; extern float RIMK;
inline std::vector<Light> lights() { std::vector<Light> L; if (!NOSUN) L.push_back({SUN, .9994f, V(1.f, .64f, .34f) * 4.4f}); L.push_back({norm(V(.62f, .60f, -.50f)), .955f, V(.40f, .62f, 1.f) * (OFF == 10 ? 0 : .28f)}); L.push_back({norm(V(-.30f, .42f, -.86f)), .985f, V(1.f, .55f, .24f) * (OFF == 10 ? 0 : .75f)}); L.push_back({norm(V(.35f, .62f, .75f)), .90f, V(1.f, .72f, .50f) * .23f}); return L; }
inline V sky(V d) { V c = mix(V(.085f, .070f, .060f), V(.16f, .15f, .16f), ss(-.1f, .9f, d.y)); c += V(.10f, .16f, .27f) * ss(-.3f, .9f, d.x) * .9f; c += V(.24f, .14f, .07f) * ss(.2f, 1.f, -d.x) * .8f; c = c * .33f; if (OFF == 1) c = V(.55f); return c; }
extern float POOL[2];   // half sizes of the pool of light: the race lies in it, the rest of the board goes dark
inline float gobo(V p) {
    if (!GOBO) return 1; V q = p - SUN * (p.y / SUN.y); float n = .16f * noise(q * .5f) + .05f * noise(q * 1.7f), e = hypotf(q.x / POOL[0], (q.z - .25f) / POOL[1]) + n, b = fabsf(q.z - .30f * q.x - POOL[1] * .66f), c = fabsf(q.z - .30f * q.x + POOL[1] * .98f); return mixf(1, .05f, ss(.90f, 1.22f, e)) * mixf(.30f, 1, ss(.10f, .34f, b)) * mixf(.30f, 1, ss(.10f, .34f, c)); }   // two bars of the window lie across it
inline V panes(V d) {   // what shiny things mirror: the tall side window with its bars, and the lamp
    V z = norm(V(-.62f, .70f, .42f)), x = norm(cross(V(0, 1, 0), z)), y = cross(z, x); float c = dot(d, z); if (c < .3f) return V(0); float u = dot(d, x) / c, v = dot(d, y) / c; float in = ss(.42f, .39f, fabsf(u)) * ss(.62f, .59f, fabsf(v)) * ss(.025f, .045f, fabsf(u)) * ss(.02f, .04f, fabsf(fabsf(v) - .2f)); return V(1.f, .88f, .70f) * (11.f * in); }
inline V dirIn(V z, float cs, float a, float b) { float c = 1 - a * (1 - cs), s = sqrtf(std::max(0.f, 1 - c * c)), f = 6.2831853f * b; V u = norm(cross(fabsf(z.y) < .9f ? V(0, 1, 0) : V(1, 0, 0), z)), v = cross(z, u); return u * (cosf(f) * s) + v * (sinf(f) * s) + z * c; }
inline float ggxD(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1) + 1; return a2 / (3.14159f * d * d); } inline float g1(float nx, float a) { return 2 * nx / (nx + sqrtf(a * a + (1 - a * a) * nx * nx)); }
struct Aov { V alb{0}, n{0}; float z = 0, a = 0; };
struct Tracer {
    const Scene &S; std::vector<Light> L; Tracer(const Scene &s) : S(s), L(lights()) {}
    V shade(V o, V d, float far, bool in, V ab) const {   // what is left of the light: through syrup it is coloured, not black
        V T(1); if (OFF == 6 && far > 1e8f) return T; for (int i = 0; i < 12; i++) { Hit h; h.t = far; if (!S.ray(o, d, h, [](const Part &p) { return !p.noshade; })) { return in ? V(0) + T * vexp(-ab * .3f) : T; } const Part &p = S.parts[S.F[h.tri].part]; if (p.mat != SYRUP || OFF == 7) return V(0); if (in) { T *= vexp(-ab * h.t); in = false; } else { T *= V(.90f); in = true; ab = p.col; } o += d * (h.t + 3e-4f); far -= h.t; } return V(0); }
    V path(V o, V d, Rng &r, Aov &av, bool lens = true) const {
        V Lo(0), T(1), ab(0); bool spec = true, in = false, sharp = true; int diel = 0;
        for (int b = 0; b < 12; b++) {
            Hit h; bool first = lens && b == 0; if (!S.ray(o, d, h, [&](const Part &p) { return !(first && p.hidden) && (spec || !p.noshade); })) { if (first) return V(0); V e = sky(d); if (spec && !first) e += panes(d); if (spec && sharp) for (auto &l : L) if (dot(d, l.d) > l.cs) e += l.c / (6.2832f * (1 - l.cs)) * (dot(d, l.d) > .9993f && l.cs > .999f ? .15f : 1.f); return Lo + T * V(std::min(e.x, 14.f), std::min(e.y, 14.f), std::min(e.z, 14.f)); }
            if (in) T *= vexp(-ab * h.t); const Tri &t = S.F[h.tri]; const Part &p = S.parts[t.part]; float w = 1 - h.u - h.v; V n = norm(S.N[t.v[0]] * w + S.N[t.v[1]] * h.u + S.N[t.v[2]] * h.v), q = S.Q[t.v[0]] * w + S.Q[t.v[1]] * h.u + S.Q[t.v[2]] * h.v, x = o + d * h.t, ng = norm(cross(S.P[t.v[1]] - S.P[t.v[0]], S.P[t.v[2]] - S.P[t.v[0]])); if (dot(ng, n) < 0) ng = -ng; bool back = dot(d, ng) > 0;
            V nl = norm(V(0)); { V q0 = S.Q[t.v[0]], c = cross(S.Q[t.v[1]] - q0, S.Q[t.v[2]] - q0), cw = cross(S.P[t.v[1]] - S.P[t.v[0]], S.P[t.v[2]] - S.P[t.v[0]]); nl = norm(c) * (dot(cw, n) < 0 ? -1.f : 1.f); }
            if (back && p.mat != SYRUP) n = -n, ng = -ng; Mat m = paint(p, q, n, nl, x);
            if (first) { av.a = 1; av.z = h.t; av.n = n; av.alb = m.diel ? vexp(-m.absorb * .08f) : m.emit.x + m.emit.y > 0 ? V(.5f) : m.base; }
            Lo += T * m.emit; if (p.mat == ROOM) return Lo;
            if (m.diel && OFF != 7) { if (++diel > 6) return Lo; V N = back ? -m.n : m.n; float e = back ? 1.44f : 1 / 1.44f, c = clampf(-dot(d, N), 0.02f, 1), k = 1 - e * e * (1 - c * c), F = 1; if (k > 0) { float ct = sqrtf(k), a = (e * c - ct) / (e * c + ct), g = (c - e * ct) / (c + e * ct); F = (a * a + g * g) * .5f; } spec = sharp = true;
                if (first) { if (OFF != 8) { Aov q2; Lo += path(x + ng * 2e-4f, norm(d + N * (2 * c)), r, q2, false) * F; } T *= V(1 - F); F = 0; }   // what the lens sees mirrored is followed every time: no glitter
                if (r.f() < F) { if (OFF == 8) return Lo; d = norm(d + N * (2 * c)); if (!back && dot(d, ng) < 0) d = norm(d - ng * (1.01f * dot(d, ng))); o = x + (back ? -ng : ng) * 2e-4f; } else { d = norm(d * e + N * (e * c - sqrtf(k))); in = !back; ab = m.absorb; o = x + (back ? ng : -ng) * 2e-4f; } continue; }
            if (m.diel) m.base = vexp(-m.absorb * .12f) * .8f, m.rough = .3f;
            V v = -d; float nv = std::max(.03f, dot(m.n, v)); V f0 = mix(V(.04f), m.base, m.metal), df = m.base * (1 - m.metal); float fc = m.coat * (.04f + .96f * powf(1 - nv, 5)), a1 = std::max(.03f, m.rough * m.rough), a2 = std::max(.004f, m.coatR * m.coatR); V fs = f0 + (V(std::max(1 - m.rough, .04f)) - f0) * powf(1 - nv, 5); fs = V(std::max(fs.x, f0.x), std::max(fs.y, f0.y), std::max(fs.z, f0.z)); V so = x + ng * 4e-4f;
            for (auto &l : L) { V ld = dirIn(l.d, l.cs, r.f(), r.f()); float nd = dot(m.n, ld), gd = dot(ng, ld); if (nd <= 0 || gd <= 0) { if (m.tr > 0 && gd < 0) { V s = shade(x - ng * 4e-4f, ld, 1e9f, false, ab); float th = .0f; (void)th; V lt = df * m.tc * m.tr * std::min(1.f, -gd + .2f) * l.c; if (s.x + s.y + s.z > 0) Lo += T * lt * s; else if (p.mat != LEAF && p.mat != CLOTH) Lo += T * lt * .16f; } continue; }
                V hv = norm(ld + v); float nh = std::max(0.f, dot(m.n, hv)); V f = df * (1 - m.tr) * (nd * .3183f * 3.14159f) + V(0); V sp(0); sp += fs * (ggxD(nh, std::max(a1, .05f)) * g1(nd, a1) * g1(nv, a1) / (4 * nv) * 3.14159f); f = f * (1 - fc) + sp * (1 - fc); if (m.coat > 0 && m.coatR >= .06f) { float ac = std::max(a2, .012f); f += V(fc * std::min(60.f, ggxD(nh, ac) * g1(nd, ac) * g1(nv, ac) / (4 * nv) * 3.14159f)); }
                V c = l.c * (&l == &L[0] && !NOSUN ? gobo(x) : 1.f); if (lum(c) < .004f) continue; V s = shade(so, ld, 1e9f, in, ab); Lo += T * f * c * s; }
            if (OFF == 5) { Lo += T * df * V(.30f, .29f, .31f); return Lo; }
            auto half = [&] { if (m.coatR < .02f) return m.n; float a = r.f(), c = sqrtf((1 - a) / (1 + (a2 * a2 - 1) * a)); return dirIn(m.n, c, 1, r.f()); };
            if (first && fc > 0 && m.coatR <= .3f) { V hv = half(), e = norm(d + hv * (2 * std::max(.0f, -dot(d, hv)))); if (dot(e, ng) < 0) e = norm(e - ng * (1.02f * dot(e, ng))); Aov q2; Lo += path(so, e, r, q2, false) * fc; T *= V(1 - fc); fc = 0; }
            float ps = clampf(lum(fs), .05f, .95f), u = r.f();
            if (u < fc) { V hv = half(); d = norm(d + hv * (2 * std::max(.0f, -dot(d, hv)))); if (dot(d, ng) < 0) d = norm(d - ng * (1.02f * dot(d, ng))); spec = m.coatR <= .3f; sharp = m.coatR < .06f; o = so; continue; }
            if (r.f() < ps) { float a = r.f(), c = sqrtf((1 - a) / (1 + (a1 * a1 - 1) * a)); V hv = dirIn(m.n, c, 1, r.f()); d = norm(d + hv * (2 * std::max(0.f, -dot(d, hv)))); if (dot(d, ng) <= 0) return Lo; T *= fs / ps; spec = m.rough <= .3f; sharp = false; o = so; }
            else { T *= df / (1 - ps); if (m.tr > 0 && r.f() < m.tr) { T *= m.tc; d = dirIn(-ng, 0, r.f(), r.f()); o = x - ng * 4e-4f; } else { float a = r.f(); d = dirIn(m.n, sqrtf(1 - a), 1, r.f()); if (dot(d, ng) < 0) d = norm(d - ng * (1.02f * dot(d, ng))); o = so; } spec = false; }
            if (b > 2) { float k = clampf(std::max(T.x, std::max(T.y, T.z)), .05f, .95f); if (r.f() > k) return Lo; T = T / k; } }
        return Lo; }
};
struct Cam { V o, x{1, 0, 0}, y, z; float f, cx, cy; int w, h; float lens = 0, focus = 10; bool ortho = false; float px = 1; };   // z points back to the lens
// colour, share, colour of the paint, direction, distance: 11 numbers a point, raw
inline void shoot(const Scene &S, const Cam &C, int spp, const char *out) {
    std::vector<float> px((size_t)C.w * C.h * 11); Tracer t(S); double t0 = omp_get_wtime();
#pragma omp parallel for schedule(dynamic, 2)
    for (int j = 0; j < C.h; j++) for (int i = 0; i < C.w; i++) { Rng r{(uint64_t)hs(i, j, 7) << 20 | 99}; r.next(); r.next(); V sum(0), al(0), nn(0); float a = 0, z = 0; int g = std::max(1, (int)sqrtf(spp)), n = g * g;
        for (int k = 0; k < n; k++) { float u = (i + (k % g + r.f()) / g - C.cx) / C.f, v = -(j + (k / g + r.f()) / g - C.cy) / C.f; V d = norm(C.x * u + C.y * v - C.z), o = C.o; if (C.ortho) { o = C.o + C.x * u + C.y * v; d = -C.z; } if (C.lens > 0) { float q = sqrtf(r.f()) * C.lens, f = r.f() * 6.28318f; V p = o + d * (C.focus / -dot(d, C.z)); o = o + C.x * (q * cosf(f)) + C.y * (q * sinf(f)); d = norm(p - o); }
            Aov av; V c = t.path(o, d, r, av); float m = std::max(c.x, std::max(c.y, c.z)); if (!(m >= 0)) c = V(0); else if (m > 9) c = c * (9 / m); sum += c; a += av.a; al += av.alb; nn += av.n; z += av.z; if (k == 3 && a == 0) { n = 4; break; } }
        float *p = &px[((size_t)j * C.w + i) * 11], q = 1.f / n; float e[11] = {sum.x * q, sum.y * q, sum.z * q, a * q, al.x * q, al.y * q, al.z * q, nn.x * q, nn.y * q, nn.z * q, a > 0 ? z / a : 0}; memcpy(p, e, sizeof e); }
    FILE *f = fopen(out, "wb"); int hd[2] = {C.w, C.h}; fwrite(hd, 4, 2, f); fwrite(px.data(), 4, px.size(), f); fclose(f); fprintf(stderr, "%s %dx%d %.1f s\n", out, C.w, C.h, omp_get_wtime() - t0); }
