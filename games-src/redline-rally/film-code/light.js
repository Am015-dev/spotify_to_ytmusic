/* Light: lamps, glass and water, fog, rays through the box tree. Shared by the tracer and the raster path. */
var GLSL_LIGHT = `
const float PI = 3.14159265; const float FOG = .0026;
uniform sampler2D uLights; uniform int uNS, uNL; uniform vec3 uEye;
struct Lamp { vec3 p, c, d; float r, s, k; };
Lamp lamp(int i) { vec4 a = texelFetch(uLights, ivec2(0, i), 0), b = texelFetch(uLights, ivec2(1, i), 0), c = texelFetch(uLights, ivec2(2, i), 0); return Lamp(a.xyz, b.xyz, c.xyz, a.w, b.w, c.w); }
vec3 reach(Lamp l, vec3 q, vec3 P, out vec3 wi, out float d) { vec3 v = q - P; float d2 = dot(v, v); d = sqrt(d2); wi = v / max(d, 1e-4); if (d > l.r) return vec3(0); float w = 1. - pow(d / l.r, 4.), a = 1.; if (l.k > -1.) { a = clamp((dot(-wi, l.d) - l.k) / (.35 * (1. - l.k)), 0., 1.); a *= a; } return l.c * a * w * w / (d2 + l.s * l.s); }
float coatF(Surf s, float c) { return min(1., s.coat * (.022 + .978 * pow(clamp(1. - c, 0., 1.), 5.))); }
vec3 fres(vec3 f, float c) { return f + (1. - f) * pow(clamp(1. - c, 0., 1.), 5.); }
float ggx(float nh, float nv, float nl, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (PI * d * d) * .5 / max(mix(2. * nl * nv, nl + nv, a), 1e-4); }
vec3 brdf(Surf s, vec3 V, vec3 L, float lim) {   // times cosine; lobes smoother than lim are left to the mirror rays
  vec3 H = normalize(V + L), r = vec3(0); float nl = dot(s.N, L), nv = max(dot(s.N, V), .03), fc = coatF(s, max(dot(s.Nc, V), 0.));
  if (nl > 0.) { vec3 f0 = mix(vec3(.04), s.base, s.metal), F = fres(f0, dot(V, H)); r = s.base * (1. - s.metal) * (1. - F) / PI; if (s.rough >= lim) r += F * ggx(max(dot(s.N, H), 0.), nv, nl, s.rough * s.rough); r *= nl * (1. - fc); }
  float cl = dot(s.Nc, L); if (s.coat > 0. && s.cr >= lim && cl > 0.) { float g = max(s.cr, .05); r += coatF(s, dot(V, H)) * ggx(max(dot(s.Nc, H), 0.), max(dot(s.Nc, V), .03), cl, g * g) * cl; } return r; }
vec3 sky(vec3 d) { float h = clamp(d.y, 0., 1.); vec3 c = mix(vec3(.085, .055, .075), vec3(.020, .024, .042), pow(h, .4)); if (d.y > .03) c *= .5 + fb(vec3(d.xz / (d.y + .15) * 1.4, .5), 4); return c; }
vec3 air(vec3 o, vec3 d, float t) { return vec3(.017, .013, .022) * (1. - exp(-t * FOG * exp(-max(o.y + d.y * t, 0.) / 60.))); }
// Light that hangs in the rain round a lamp, solved along the whole ray.
vec3 halo(vec3 o, vec3 d, float t, int a, int b) { vec3 L = vec3(0); for (int i = a; i < b; i++) { Lamp l = lamp(i); if (l.k > .4) l.c *= l.k > .7 ? 0. : .10; vec3 q = o - l.p; float m = dot(d, q), n2 = max(dot(q, q) - m * m, .012), w = 1. - n2 / (l.r * l.r); if (w <= 0.) continue; float s = inversesqrt(n2); L += l.c * w * w * w * s * (atan((t + m) * s) - atan(m * s)); } return L * FOG * .085; }
vec3 beams(vec3 o, vec3 d, float t, int a, int b, float j, int N) { vec3 L = vec3(0); for (int i = a; i < b; i++) { Lamp l = lamp(i); if (l.k < .7) continue; vec3 q = l.p + l.d * 3. - o; float m = dot(d, q), n = sqrt(max(dot(q, q) - m * m, 1.4)); if (n > 9.) continue; float A = atan(-m / n), B = atan((t - m) / n); for (int k = 0; k < N; k++) { float th = mix(A, B, (float(k) + j) / float(N)), x = m + n * tan(th); if (x > t || x < 0.) continue; vec3 wi; float ds; vec3 E = reach(l, l.p, o + d * x, wi, ds); L += E * min(1., ds * ds * .12) * (B - A) / float(N) * (n * n + (x - m) * (x - m)) / n * (.10 + .5 * pow(max(dot(d, -wi) * -1., 0.), 4.)); } } return L * FOG * 1.1; }
`;
var GLSL_RAY = `
uniform sampler2D uNodes, uTris; uniform int uCarRoot, uSignRoot, uCarsOn; uniform vec4 uCar[18];
struct Hit { float t; int tri; vec2 b; int car; };
vec4 nod(int i) { return texelFetch(uNodes, ivec2(i & 2047, i >> 11), 0); }
vec4 trt(int i) { return texelFetch(uTris, ivec2(i % 2000, i / 2000), 0); }
float slab(vec3 lo, vec3 hi, vec3 o, vec3 iv, float tm) { vec3 a = (lo - o) * iv, b = (hi - o) * iv, n = min(a, b), f = max(a, b); float t0 = max(max(n.x, n.y), max(n.z, 0.)), t1 = min(min(f.x, f.y), min(f.z, tm)); return t0 <= t1 ? t0 : 1e9; }
void walk(int root, vec3 o, vec3 d, inout Hit h, bool any, int car) {
  vec3 iv = 1. / (d + vec3(equal(d, vec3(0))) * 1e-9); int st[28], sp = 0, n = root;
  for (int guard = 0; guard < 600; guard++) { vec4 A = nod(n * 2), B = nod(n * 2 + 1); int c = int(B.w);
    if (c > 0) { int f = int(A.w); for (int i = f; i < f + c; i++) { vec3 a = trt(i * 5).xyz, e1 = trt(i * 5 + 1).xyz - a, e2 = trt(i * 5 + 2).xyz - a, p = cross(d, e2); float det = dot(e1, p); if (abs(det) < 1e-12) continue; det = 1. / det; vec3 s = o - a; float u = dot(s, p) * det; if (u < 0. || u > 1.) continue; vec3 q = cross(s, e1); float v = dot(d, q) * det; if (v < 0. || u + v > 1.) continue; float t = dot(e2, q) * det; if (t > 0. && t < h.t) { h.t = t; h.tri = i; h.b = vec2(u, v); h.car = car; if (any) return; } } }
    else { int l = n + 1, r = int(A.w); float a = slab(nod(l * 2).xyz, nod(l * 2 + 1).xyz, o, iv, h.t), b = slab(nod(r * 2).xyz, nod(r * 2 + 1).xyz, o, iv, h.t); if (b < a) { int k = l; l = r; r = k; float q = a; a = b; b = q; } if (a < 1e8) { if (b < 1e8 && sp < 28) st[sp++] = r; n = l; continue; } }
    if (sp == 0) return; n = st[--sp]; } }
void castCars(vec3 o, vec3 d, inout Hit h, bool any) { for (int i = 0; i < uCarsOn; i++) { vec3 X = uCar[i * 3].xyz, Y = uCar[i * 3 + 1].xyz, Z = uCar[i * 3 + 2].xyz, q = o - vec3(uCar[i * 3].w, uCar[i * 3 + 1].w + .6, uCar[i * 3 + 2].w); float m = dot(q, d); if (dot(q, q) - m * m > 5.2 || (m > 0. && dot(q, q) > 5.2)) continue; q.y += .6; walk(uCarRoot, vec3(dot(q, X), dot(q, Y), dot(q, Z)), vec3(dot(d, X), dot(d, Y), dot(d, Z)), h, any, i); if (any && h.tri >= 0) return; } }
Hit shoot(vec3 o, vec3 d, float tm, bool any) { Hit h = Hit(tm, -1, vec2(0), -1); if (uCarsOn > 0) castCars(o, d, h, any); if (any && h.tri >= 0) return h; walk(0, o, d, h, any, -1); if (uSignRoot > 0 && !(any && h.tri >= 0)) walk(uSignRoot, o, d, h, any, -1); return h; }
vec3 opened(float f) { int v = int(f); vec2 e = vec2(float(v & 4095), float(v >> 12)) / 2047.5 - 1.; vec3 n = vec3(e.x, 1. - abs(e.x) - abs(e.y), e.y); if (n.y < 0.) n.xz = (1. - abs(n.zx)) * vec2(n.x < 0. ? -1. : 1., n.z < 0. ? -1. : 1.); return normalize(n); }
Surf hitSurf(Hit h, vec3 o, vec3 d, float gone, float px, out vec3 P, out vec3 Ng) {
  vec4 a = trt(h.tri * 5), b = trt(h.tri * 5 + 1), c = trt(h.tri * 5 + 2), n = trt(h.tri * 5 + 3), m = trt(h.tri * 5 + 4); vec3 w = vec3(1. - h.b.x - h.b.y, h.b), p = a.xyz * w.x + b.xyz * w.y + c.xyz * w.z, No = normalize(opened(n.x) * w.x + opened(n.y) * w.y + opened(n.z) * w.z), G = normalize(cross(b.xyz - a.xyz, c.xyz - a.xyz)); vec2 uv = vec2(a.w, b.w) * w.x + vec2(c.w, n.w) * w.y + m.xy * w.z; vec3 N = No; P = o + d * h.t;
  if (h.car >= 0) { mat3 M = mat3(uCar[h.car * 3].xyz, uCar[h.car * 3 + 1].xyz, uCar[h.car * 3 + 2].xyz); N = M * No; G = M * G; }
  if (dot(G, d) > 0.) G = -G; if (dot(N, G) < 0.) { N = -N; No = -No; } if (dot(N, d) > -.02) N = normalize(N - d * (dot(N, d) + .03)); Ng = G; int ms = int(m.z), cc = int(m.w);
  return surface(ms & 63, ms >> 6, vec3(cc >> 16, (cc >> 8) & 255, cc & 255) / 255., P, p, No, N, uv, d, (gone + h.t) * px / max(-dot(G, d), .15), h.car); }
`;
/* ---------- the tracer: one path a pixel a round, added up ---------- */
var GLSL_TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; out vec4 oC;
uniform vec3 uF, uR, uU; uniform vec2 uSize, uTan, uShift; uniform int uRound;
` + GLSL_MAT + GLSL_LIGHT + GLSL_RAY + `
uint rs; float rnd() { rs = rs * 747796405u + 2891336453u; uint w = ((rs >> ((rs >> 28u) + 4u)) ^ rs) * 277803737u; return float(((w >> 22u) ^ w) >> 8u) / 16777216.; }
void frame(vec3 n, out vec3 t, out vec3 b) { t = normalize(cross(abs(n.y) > .9 ? vec3(1, 0, 0) : vec3(0, 1, 0), n)); b = cross(n, t); }
vec3 direct(vec3 P, vec3 Ng, vec3 V, Surf s, int M) {   // a few lamps drawn by lot, the best kept, one shadow ray
  float W = 0.; vec3 kc = vec3(0), kq = vec3(0); for (int i = 0; i < M; i++) { Lamp l = lamp(min(uNL - 1, int((float(i) + rnd()) / float(M) * float(uNL)))); float z = rnd() * 2. - 1., a = 6.2832 * rnd(), r = sqrt(1. - z * z), ds; vec3 q = l.p + l.s * vec3(r * cos(a), z, r * sin(a)), wi, E = reach(l, q, P, wi, ds); if (dot(Ng, wi) <= 0. || luma(E) <= 0.) continue; vec3 c = E * brdf(s, V, wi, .25); float w = luma(c); if (w <= 0.) continue; W += w; if (rnd() * W < w) { kc = c / w; kq = q; } }
  if (W <= 0.) return vec3(0); vec3 v = kq - P; float d = length(v); if (shoot(P, v / d, d - .22, true).tri >= 0) return vec3(0); return kc * W * float(uNL) / float(M); }
void main() {
  rs = scramble(uvec3(gl_FragCoord.xy, uRound)).x; vec2 j = vec2(rnd() + rnd(), rnd() + rnd()) - 1.; vec2 n = ((gl_FragCoord.xy + j * .75) / uSize * 2. - 1. - uShift) * uTan; vec3 o = uEye, d = normalize(uF + uR * n.x + uU * n.y), L = vec3(0), T = vec3(1); float gone = 0., px = uTan.y * 2. / uSize.y; bool gl = true;
  for (int b = 0; b < 4; b++) { Hit h = shoot(o, d, 500., false);
    if (b == 0) L += halo(o, d, min(h.t, 260.), 0, uNL) + beams(o, d, min(h.t, 200.), uNS, uNL, rnd(), 1) ; L += T * air(o, d, h.t); T *= exp(-h.t * FOG);
    if (h.tri < 0) { L += T * sky(d); break; }
    vec3 P, Ng, V = -d; Surf s = hitSurf(h, o, d, gone, px, P, Ng); gone += h.t; if (dot(s.N, V) < .03) s.N = normalize(s.N + V * (.05 - dot(s.N, V))); if (dot(s.Nc, V) < .03) s.Nc = normalize(s.Nc + V * (.05 - dot(s.Nc, V)));
    vec3 e = T * (s.emit + (gl ? s.emitL : vec3(0))); L += b == 0 ? e : min(e, vec3(6.)); if (b == 3) break; vec3 Q = P + Ng * (.004 + gone * 2e-5);
    L += min(T * direct(Q, Ng, V, s, b == 0 ? 10 : 4), vec3(b == 0 ? 30. : 4.));
    float fc = coatF(s, max(dot(s.Nc, V), 0.)); vec3 f0 = mix(vec3(.04), s.base, s.metal), F = fres(f0, max(dot(s.N, V), 0.)), df = s.base * (1. - s.metal) * (1. - F); float wc = s.coat > 0. ? max(fc, .15) : 0., ws = (1. - fc) * luma(F), wd = (1. - fc) * luma(df), all = wc + ws + wd, r = rnd() * all; if (all < 1e-4) break; vec3 t, u;
    if (r < wc + ws) { bool c = r < wc; vec3 m = c ? s.Nc : s.N; float g = max(c ? s.cr : s.rough, b > 0 ? .08 : .015), a = g * g; frame(m, t, u); float x = rnd(), y = 6.2832 * rnd(), ct = sqrt((1. - x) / (1. + (a * a - 1.) * x)), st = sqrt(1. - ct * ct); vec3 H = t * st * cos(y) + u * st * sin(y) + m * ct; float vh = dot(V, H); if (vh <= 0.) break; d = 2. * vh * H - V; float nl = dot(m, d), nv = max(dot(m, V), .03); if (nl <= 0.) break;
      float G = 2. * nl * nv / mix(2. * nl * nv, nl + nv, a); T *= (c ? vec3(coatF(s, vh)) : (1. - fc) * fres(f0, vh)) * min(G * vh / (nv * max(ct, .01)), 4.) * all / (c ? wc : ws); gl = g < .25; }
    else { frame(s.N, t, u); float x = rnd(), y = 6.2832 * rnd(), q = sqrt(x); d = normalize(t * q * cos(y) + u * q * sin(y) + s.N * sqrt(1. - x)); T *= (1. - fc) * df * all / wd; gl = false; }
    if (dot(d, Ng) <= 0.) break; o = Q; float m = max(T.x, max(T.y, T.z)); if (b > 0) { float k = clamp(m * 1.5, .05, 1.); if (rnd() > k) break; T /= k; } }
  if (any(isnan(L)) || any(isinf(L))) L = vec3(0); oC = vec4(L, 1); }`;
/* ---------- the raster path: same surfaces, every lamp in turn, mirrors from a second picture (or, with RAYS, from single rays) ---------- */
var GLSL_VERT = `#version 300 es
precision highp float; precision highp int; in vec3 aP, aN; in vec2 aT; in float aM, aC; uniform vec4 uM[3]; uniform vec3 uEye, uF, uR, uU; uniform vec2 uTan, uShift, uNear; uniform float uFlip; uniform int uTop; uniform vec4 uTopBox;
invariant gl_Position; out vec3 vP, vp, vN, vn; out vec2 vT; flat out int vM, vC;
void main() { vp = aP; vn = aN; vP = vec3(dot(uM[0], vec4(aP, 1)), dot(uM[1], vec4(aP, 1)), dot(uM[2], vec4(aP, 1))); vN = vec3(dot(uM[0].xyz, aN), dot(uM[1].xyz, aN), dot(uM[2].xyz, aN)); vT = aT; vM = int(aM); vC = int(aC);
  if (uTop == 1) { vec2 q = (vP.xz + vP.y * vec2(.12, .16) - uTopBox.xy) / uTopBox.zw * 2. - 1.; gl_Position = vec4(q, 1. - vP.y / 20., 1); return; }
  vec3 q = vP; q.y *= uFlip; q -= uEye; float w = dot(q, uF); gl_Position = vec4((vec2(dot(q, uR), dot(q, uU)) / uTan) + uShift * w, w * (uNear.y + uNear.x) / (uNear.y - uNear.x) - 2. * uNear.x * uNear.y / (uNear.y - uNear.x), w); }`;
var GLSL_RASTER = function (rays) { return `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; in vec3 vP, vp, vN, vn; in vec2 vT; flat in int vM, vC; out vec4 oC;
uniform int uMode, uCarNo; uniform vec2 uSize, uTan; uniform sampler2D uMirror, uSet; uniform sampler2DShadow uTopMap; uniform vec4 uTopBox; uniform float uFlip; uniform vec4 uBoxes[12];
` + GLSL_MAT + GLSL_LIGHT + (rays ? '#define RAYS\n' + GLSL_RAY : 'uniform int uCarsOn;\n') + `
float openSky(vec3 P) { vec2 q = (P.xz + P.y * vec2(.12, .16) - uTopBox.xy) / uTopBox.zw; float z = 1. - (P.y + .25) / 20., s = 0.; for (int i = 0; i < 16; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + .5) * .0052; s += texture(uTopMap, vec3(q + vec2(cos(a), sin(a) * 1.2) * r, z * .5 + .5)); } return s / 16.; }
float carShade(vec3 P, vec3 q) { float v = 1.; vec3 d = q - P; for (int i = 0; i < uCarsOn; i++) { if (i == uCarNo) continue; vec4 A = uBoxes[i * 2]; vec2 f = uBoxes[i * 2 + 1].xy; vec3 c = P - A.xyz; float L = length(d); vec3 a = vec3(c.x * f.x + c.z * f.y, c.y - .5, -c.x * f.y + c.z * f.x), e = vec3(d.x * f.x + d.z * f.y, d.y, -d.x * f.y + d.z * f.x) / L; float t = clamp(-dot(a, e), 0., L); a = (a + e * t) / vec3(1.95, .5, .62); v *= smoothstep(.75, 1.35, length(a) + .02 * t); } return v; }
vec3 ambient(vec3 N) { return mix(vec3(.034, .024, .027), vec3(.024, .024, .040), .5 + .5 * N.y); }
vec3 lit(vec3 P, vec3 Ng, vec3 V, Surf s, int a, int b, bool shade) { vec3 L = vec3(0); for (int i = a; i < b; i++) { Lamp l = lamp(i); vec3 wi; float ds; vec3 E = reach(l, l.p, P, wi, ds); if (dot(Ng, wi) <= 0. || luma(E) < 1e-4) continue; vec3 c = E * brdf(s, V, wi, 0.); 
#ifdef RAYS
  if (shade && luma(c) > .003 && shoot(P + Ng * .01, wi, ds - .3, true).tri >= 0) continue;
#else
  if (shade) c *= carShade(P, l.p);
#endif
  L += min(c, vec3(12.)); } return L; }
vec3 guess(vec3 R, vec3 P) { vec3 c = sky(R); float a = atan(R.z, R.x), b = smoothstep(.55, .0, abs(R.y - .08)); vec3 k = h3(ivec3(int(floor(a * 9.)), int(floor(R.y * 14.)), 3)); return c + b * (vec3(.035, .025, .03) + step(.82, k.x) * mix(vec3(.5, .25, .09), vec3(.35, .10, .3), k.y) * k.z); }
vec3 mirror(vec3 P, vec3 Ng, vec3 R, float rg, float t) {
#ifdef RAYS
  Hit h = shoot(P + Ng * .01, R, 200., false); if (h.tri < 0) return sky(R); vec3 Q, G; Surf s = hitSurf(h, P, R, t, uTan.y * 2. / uSize.y, Q, G); return min(s.emit + s.emitL, vec3(5.)) + s.base * ambient(s.N) * 2. + lit(Q, G, -R, s, 0, uNL, false);
#else
  return guess(R, P);
#endif
}
void main() {
  if (uMode == 3) { oC = vec4(1); return; } if (uFlip < 0. && vP.y < .01) discard;
  vec3 d = vP - uEye; if (uFlip < 0.) { d = vec3(vP.x, -vP.y, vP.z) - uEye; d.y = -d.y; } float t = length(d); d /= t; vec3 V = -d, No = normalize(vn), Ng = normalize(cross(dFdx(vP), dFdy(vP))), N = normalize(vN); if (dot(Ng, d) > 0.) Ng = -Ng; if (dot(N, Ng) < 0.) { N = -N; No = -No; } if (dot(N, d) > -.02) N = normalize(N - d * (dot(N, d) + .03));
  int m = vM & 63; float foot = t * uTan.y * 2. / uSize.y / max(-dot(Ng, d), .15);
  if (uClay > .5) { float c = clayTone(m, uCarNo, vT) * (.30 + .55 * openSky(vP) * (.5 + .5 * N.y) + .35 * max(dot(N, normalize(vec3(-.5, .5, .6))), 0.)); if (m == ${MAT.ROAD} || m == ${MAT.GROUND}) for (int i = 0; i < uCarsOn; i++) { vec2 f = uBoxes[i * 2 + 1].xy, q = vP.xz - uBoxes[i * 2].xz; q = vec2(dot(q, f), q.y * f.x - q.x * f.y); c *= 1. - .6 * smoothstep(.5, -.3, length(max(abs(q) - vec2(1.7, .55), 0.))); } oC = vec4(vec3(c * .7), 1); return; }
  Surf s = surface(m, vM >> 6, vec3(vC >> 16, (vC >> 8) & 255, vC & 255) / 255., vP, vp, No, N, vT, d, foot, uCarNo); if (dot(s.Nc, V) < .03) s.Nc = normalize(s.Nc + V * (.05 - dot(s.Nc, V)));
  bool flat_ = m == ${MAT.ROAD} || m == ${MAT.GROUND} || m == ${MAT.KERB}; vec2 suv = gl_FragCoord.xy / uSize; float fc = coatF(s, dot(s.Nc, V)); vec3 R = reflect(d, s.Nc), L; if (R.y < .02 && flat_) R.y = .02;
  if (uMode == 2) {   // the still ground again, with what the cars change on it
    vec3 set = texelFetch(uSet, ivec2(gl_FragCoord.xy), 0).rgb / max(texelFetch(uSet, ivec2(gl_FragCoord.xy), 0).a, 1.); float near = 1e9, under = 1.; for (int i = 0; i < uCarsOn; i++) { vec2 f = uBoxes[i * 2 + 1].xy, q = vP.xz - uBoxes[i * 2].xz; near = min(near, dot(q, q)); q = vec2(dot(q, f), q.y * f.x - q.x * f.y); under *= 1. - .8 * smoothstep(.45, -.35, length(max(abs(q) - vec2(1.75, .6), 0.))); }
    if (near > 700.) { oC = vec4(set, 1); return; } float all = .02, vis = .02; if (near < 40.) for (int i = 0; i < uNS; i++) { Lamp l = lamp(i); vec3 wi; float ds; float E = luma(reach(l, l.p, vP, wi, ds)) * max(wi.y, 0.); if (E < .004) continue; all += E; vis += E * 
#ifdef RAYS
    (luma(l.c) < .1 ? 1. : carShadeRay(vP, l.p));
#else
    carShade(vP, l.p);
#endif
    } L = set * mix(1., vis / all, .92) * mix(1., under, .75) ;  { Surf z = s; z.cr = max(z.cr, .17); z.Nc = normalize(mix(s.Nc, N, .55)); L += min(lit(vP, Ng, V, z, uNS, uNL, true), vec3(3.)); } vec4 c = vec4(0);
#ifdef RAYS
    for (int k = 0; k < 3; k++) { vec3 h = h3(ivec3(gl_FragCoord.xy, k + int(uTime * 60.) * 4)) - .5; vec3 r = reflect(d, normalize(mix(s.Nc, N, .35) + h * s.cr * s.cr * 2.5)); r.y = max(r.y, .01); Hit q = Hit(200., -1, vec2(0), -1); castCars(vP + vec3(0, .01, 0), r, q, false); if (q.tri >= 0) { vec3 Q, G; Surf z = hitSurf(q, vP, r, t, uTan.y * 2. / uSize.y, Q, G); c += vec4(min(z.emit + z.emitL, vec3(2.5)) + z.base * ambient(z.N) * 2. + lit(Q, G, -r, z, 0, uNL, false), 1) / 3.; } }
#else
    c = textureLod(uMirror, suv + (s.Nc.xz - N.xz) * vec2(.10, .22), clamp(s.cr * 14., 0., 4.)); 
#endif
    oC = vec4(L * (1. - .5 * c.a * step(.02, s.coat)) + min(fc * 1.3, 1.) * c.rgb, 1); return; }
  float ao = openSky(vP + Ng * .1); if (uCarNo >= 0) ao = .75 * smoothstep(-.1, .7, vp.y) + .25;
  L = s.emit + s.emitL + s.base * ambient(N) * (.35 + 1.5 * ao) * (1. - fc) + lit(vP, Ng, V, s, 0, uNL, uCarNo >= 0);
  if (uMode == 1) L += fc * sky(R); else if (flat_ && uCarNo < 0) { vec4 a = vec4(0); for (int k = 0; k < 4; k++) a += textureLod(uMirror, suv + (s.Nc.xz - N.xz) * vec2(.10, .22) + vec2(0, (float(k) - 1.5) * s.cr * .05), clamp(s.cr * 16., 0., 4.5)) * .25; L += fc * mix(sky(R), a.rgb / max(a.a, .01), a.a); }
  else { vec3 r = mirror(vP, Ng, R, s.cr, t); L += fc * r; if (s.metal > .3) L += s.base * s.metal * mirror(vP, Ng, reflect(d, s.N), s.rough, t); }
  L = L * exp(-t * FOG) + air(uEye, d, t); if (uMode == 0 && uCarNo < 0) L += halo(uEye, d, t, 0, uNL); if (uMode == 0 && uCarNo >= 0) L += halo(uEye, d, t, 0, uNS); oC = vec4(L, 1); }`.replace('vec3 ambient(', (rays ? 'float carShadeRay(vec3 P, vec3 q) { vec3 v = q - P; float d = length(v); Hit h = Hit(d - .3, -1, vec2(0), -1); castCars(P + vec3(0, .01, 0), v / d, h, true); return h.tri < 0 ? 1. : 0.; }\n' : '') + 'vec3 ambient('); };
