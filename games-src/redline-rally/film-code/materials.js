/* Every material of the scene, computed per pixel from numbers. The path tracer and the raster path call the same surface(). */
var MAT = { WALL: 0, TILES: 1, ROAD: 2, GROUND: 3, FLATROOF: 4, METAL: 5, TUBE: 6, LAMP: 7, PAINT: 8, CHROME: 9, RUBBER: 10, GLASS: 11, CLOTH: 12, TAIL: 13, HEAD: 14, KERB: 15, BOARD: 16, LEATHER: 17, WOOD: 18, STONE: 19, SPOKES: 20, UMBRELLA: 21 };
var GLSL_MAT = `
struct Surf { vec3 N, Nc, base, emit, emitL; float rough, metal, coat, cr; };   // N under the water film, Nc of the film; emitL is also a lamp in the light list
uniform float uTime, uSeg, uLap; uniform vec3 uCarCol[6]; uniform vec2 uCarFx[6]; uniform vec4 uCorner[8]; uniform sampler2D uMap; uniform vec4 uMapBox; uniform float uClay;

uvec3 scramble(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 h3(ivec3 p) { return vec3(scramble(uvec3(p)) >> 8u) / 16777216.; }
vec3 h2(vec2 p, int s) { return h3(ivec3(ivec2(floor(p)), s)); }
float vnoise(vec3 p) { ivec3 i = ivec3(floor(p)); vec3 f = fract(p); f *= f * (3. - 2. * f); vec4 a, b; const ivec2 e = ivec2(0, 1);
  a = vec4(h3(i).x, h3(i + e.yxx).x, h3(i + e.xyx).x, h3(i + e.yyx).x); b = vec4(h3(i + e.xxy).x, h3(i + e.yxy).x, h3(i + e.xyy).x, h3(i + e.yyy).x);
  a = mix(a, b, f.z); a.xy = mix(a.xy, a.zw, f.y); return mix(a.x, a.y, f.x); }
float fb(vec3 p, int n) { float a = .5, s = 0., t = 0.; for (int i = 0; i < n; i++) { s += a * vnoise(p); t += a; p = p.yzx * 2.03 + 11.7; a *= .5; } return s / t; }
vec3 rough3(vec3 N, vec3 p, float k) { return normalize(N + (vec3(vnoise(p), vnoise(p + 31.7), vnoise(p - 17.3)) - .5) * k); }
float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }

// Rings of falling drops: one drop per cell and beat, a short packet of waves runs outwards. Returns the slope.
vec2 rings(vec2 p, float t, int s) { vec2 c = floor(p), g = vec2(0);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 q = c + vec2(x, y); vec3 h = h2(q, s); float b = t * 1.5 + h.z, age = fract(b); vec3 k = h2(q, s + 7 + int(b)); if (k.z > .6) continue;
    vec2 d = p - q - .2 - .6 * k.xy; float r = length(d), w = r - age * .8; g += d / max(r, .001) * sin(w * 42.) * exp(-w * w * 180.) * (1. - age); } return g; }

// A room behind a pane: the ray goes on into a box with a lamp, a shelf, things on the floor, curtains.
vec3 room(vec2 f, vec3 d, vec3 h, float deep) {
  d.z = max(d.z, .02); d.z /= deep; vec3 a = max(abs(d), 1e-4), t3 = vec3((d.x > 0. ? 1. - f.x : f.x) / a.x, (d.y > 0. ? 1. - f.y : f.y) / a.y, 1. / d.z);
  float t = min(t3.x, min(t3.y, t3.z)); vec3 q = vec3(f, 0) + d * t, paint = mix(vec3(.75, .62, .45), vec3(h.y, .5 + .3 * h.z, h.x), .35), c = paint;
  if (t == t3.y) c = d.y > 0. ? vec3(.8) : vec3(.28, .17, .1) * (.7 + .5 * step(.5, fract(q.x * 6.)));
  if (t == t3.z) { vec2 g = q.xy - vec2(.25 + .5 * h.x, .62); if (abs(g.x) < .14 && abs(g.y) < .13) c = vec3(h.z, h.x, .3) * .5; if (q.y < .42 && fract(h.y * 5.) > .4) c = vec3(.16, .08, .05) * (.6 + 1.6 * step(.45, vnoise(vec3(q.xy * vec2(26., 9.), h.x * 40.)))); }
  float tm = .5 / d.z; vec2 m = f + d.xy * tm; if (tm < t && m.x > 0. && m.x < 1.) { if (m.y < .24 + .12 * step(.4, fract(m.x * 2. + h.x))) c = vec3(.05, .03, .025); vec2 p = m - vec2(.25 + .5 * h.z, .52); if (h.y > .55 && (length(p) < .07 || (abs(p.x) < .09 && p.y < -.06))) c = vec3(.03); }
  vec3 lp = vec3(.5, .84, .5), l = q - lp; return c * (.25 + .16 / (.06 + dot(l, l))); }

// Seven strokes make a figure: race numbers on the cars.
float stroke(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
float figure(vec2 p, int n) { int m = n == 1 ? 6 : n == 2 ? 91 : n == 3 ? 79 : n == 4 ? 102 : n == 5 ? 109 : 125; float d = 9.; vec2 a = vec2(-.5, 1), b = vec2(.5, 1), c = vec2(.5, 0), e = vec2(.5, -1), f = vec2(-.5, -1), g = vec2(-.5, 0);
  if ((m & 1) > 0) d = min(d, stroke(p, a, b)); if ((m & 2) > 0) d = min(d, stroke(p, b, c)); if ((m & 4) > 0) d = min(d, stroke(p, c, e)); if ((m & 8) > 0) d = min(d, stroke(p, e, f)); if ((m & 16) > 0) d = min(d, stroke(p, f, g)); if ((m & 32) > 0) d = min(d, stroke(p, g, a)); if ((m & 64) > 0) d = min(d, stroke(p, g, c)); return d; }

float band(float x, float c, float w, float px) { return smoothstep(w + px, w - px, abs(x - c)); }

// P world, p own place on the thing, No its own normal, V from the eye, foot = size of one pixel there, car = which car or -1
Surf surface(int mat, int seed, vec3 col, vec3 P, vec3 p, vec3 No, vec3 N, vec2 uv, vec3 V, float foot, int car) {
  Surf s; s.N = s.Nc = N; s.base = col; s.emit = s.emitL = vec3(0); s.rough = .8; s.metal = 0.; s.coat = 0.; s.cr = .2; float fine = clamp(1. - foot * 9., 0., 1.), px = foot * .55; float fs = float(seed);
  if (mat == ${MAT.ROAD}) {
    float a = uv.x, v = uv.y; vec2 q = P.xz; float n1 = fb(vec3(q * .5, 1.), 4), n2 = fb(vec3(q * 3.3, 2.), 3), n3 = mix(.5, vnoise(vec3(q * 34., 3.)), fine);
    vec3 c = mix(vec3(.022), vec3(.052), n2) * (.6 + .8 * n3); float sp = a / uSeg, id = floor(sp), f = fract(sp); c *= mod(id, 2.) < .5 ? 1.35 : .8;
    float seam = band(fb(vec3(q * .8, 9.), 4), .5, .006, .01); c *= 1. - .5 * seam; c *= 1. - .35 * band(abs(v), 1.2, .5, .3);   // rubber in both lanes
    float lane = abs(abs(v) - 1.2), e = (1. - f) * uSeg, m = band(e, .2, .1, px) * step(lane, .98);                             // the end of every space, one bar and two hooks a lane
    m = max(m, band(lane, .9, .08, px) * step(.1, e) * step(e, 1.05)); m = max(m, band(v, 0., .05, px) * step(.5, fract(sp * 3.)) * .8); m = max(m, band(abs(v), 3.08, .07, px));
    vec3 mc = vec3(.86, .82, .72);
    for (int i = 0; i < 8; i++) if (uCorner[i].y > 0.) { float d = a - uCorner[i].x; if (abs(d) < .5 && abs(v) < 3.2) { m = 1.; mc = mod(floor((v + 3.2) / .8), 2.) < .5 ? vec3(.86, .82, .74) : vec3(.72, .035, .02); if (abs(d) > .44) mc = vec3(.02); } }
    float d0 = min(a, uLap - a); if (d0 < 1.3 && abs(v) < 3.2) { m = 1.; float w = a > uLap * .5 ? a - uLap : a; mc = mod(floor((v + 3.2) / .64) + floor((w + 1.3) / .65), 2.) < .5 ? vec3(.86) : vec3(.015); }
    m *= smoothstep(.2, .42, n2 + .12 * n3 + .1); float pud = smoothstep(.55, .64, n1 + .05 * exp(-lane * lane * 6.) + .07 * smoothstep(2.4, 3.2, abs(v)));
    s.base = mix(c, mc, m * .9) * mix(1., .55, pud * (1. - m)); s.emit = mc * m * .012; s.rough = .85; s.coat = mix(1.8, 3.2, pud) * (1. - .5 * m); s.cr = mix(.15 + .07 * n3, .02, pud);
    s.N = rough3(N, vec3(q * 40., 0.), .3 * fine); vec2 g = vec2(0); if (foot < .06) g = rings(q * 2.6, uTime, 11) + rings(q * 4.1 + 9., uTime + .4, 12);
    vec2 w = vec2(vnoise(vec3(q * 23., 5.)), vnoise(vec3(q * 23., 8.))) - .5; s.Nc = normalize(N + vec3(w.x, 0, w.y) * mix(.13, .008, pud) * (.35 + .65 * fine) + vec3(g.x, 0, g.y) * mix(.05, .16, pud));
  } else if (mat == ${MAT.GROUND}) {
    vec2 q = P.xz; vec2 mp = texture(uMap, (q - uMapBox.xy) / uMapBox.zw).xy; float sea = mp.y;
    if (sea > 0.) { vec2 w = vec2(vnoise(vec3(q * .9, uTime * .7)), vnoise(vec3(q * .9, uTime * .7 + 9.))) - .5, w2 = vec2(vnoise(vec3(q * 4., uTime)), vnoise(vec3(q * 4., uTime + 5.))) - .5; vec2 g = foot < .06 ? rings(q * 2., uTime, 21) : vec2(0);
      s.base = vec3(.004, .010, .014); s.coat = 2.; s.cr = .05; s.rough = 1.; s.Nc = normalize(N + vec3(w.x, 0, w.y) * .10 + vec3(w2.x, 0, w2.y) * .07 + vec3(g.x, 0, g.y) * .12);
      if (sea < .55) { s.base = vec3(.16, .15, .14) * (.5 + .6 * fb(vec3(q * 3., 1.), 3)) * (sea > .47 ? .3 : 1.); s.cr = .18; s.Nc = N; } }
    else { vec2 b = q / vec2(.42, .26); b.x += .5 * mod(floor(b.y), 2.); vec2 e = abs(fract(b) - .5); vec3 h = h2(b, 5); float n = fb(vec3(q * .45, 2.), 4), pud = smoothstep(.56, .64, n), joint = smoothstep(.40, .49, max(e.x, e.y)) * fine;
      s.base = vec3(.075, .07, .068) * (.55 + .7 * h.x * fine + .35 * (1. - fine)) * (.5 + n); s.base *= 1. - .7 * joint; s.coat = mix(1.4, 2.8, pud); s.cr = mix(.21, .03, pud); s.rough = .9;
      vec2 w = vec2(vnoise(vec3(q * 17., 5.)), vnoise(vec3(q * 17., 8.))) - .5; vec2 g = foot < .05 ? rings(q * 2.4, uTime, 13) : vec2(0); s.Nc = normalize(N + (vec3((fract(b.x) - .5), 0, (fract(b.y) - .5)) * .22 * fine + vec3(w.x, 0, w.y) * .15) * (1. - .93 * pud) + vec3(g.x, 0, g.y) * .12 * pud); s.N = s.Nc; }
  } else if (mat == ${MAT.WALL}) {
    float H = 2.9; vec2 g = vec2(uv.x / 2.1, uv.y / H), id = floor(g), f = fract(g); vec3 h = h2(id, seed), hs = h3(ivec3(seed, 3, 9)); bool shop = uv.y < H; if (shop) { g.x = uv.x / 3.4; id = floor(g); f = fract(g); h = h2(id, seed + 40); }
    float n = fb(p * .8 + fs, 4), drip = fb(vec3(uv.x * 2.2, uv.y * .14, fs), 4); vec3 c = col * (.55 + .7 * n);
    if (hs.x < .4) { vec2 b = vec2(uv.x / .26, uv.y / .09); b.x += .5 * mod(floor(b.y), 2.); vec2 e = abs(fract(b) - .5); c *= mix(.8, (.55 + .7 * h2(b, seed).x) * (max(e.x - .04, e.y) > .42 ? .45 : 1.), fine); }   // brick, or old plaster
    else { float peel = smoothstep(.60, .64, fb(p * 1.3 + fs * 2., 4)); c = mix(c, vec3(.16, .075, .05), peel * .8); }
    c *= mix(.35, 1.05, smoothstep(.3, .6, drip)); s.base = c * mix(.6, 1., smoothstep(0., 1.2, uv.y)); s.coat = .7; s.cr = .24; s.Nc = s.N = rough3(N, p * 11., .16 * fine);
    vec2 lo = shop ? vec2(.07, .10) : vec2(.24, .28), hi = shop ? vec2(.93, .80) : vec2(.76, .82); float win = step(lo.x, f.x) * step(f.x, hi.x) * step(lo.y, f.y) * step(f.y, hi.y);
    if (!shop && h.z > .93) win = 0.; vec2 w = (f - lo) / (hi - lo);
    if (win > 0.) { vec2 fr = abs(w - .5); float bar = max(step(.46, fr.x), step(.465, fr.y)); if (!shop) bar = max(bar, max(step(fr.x, .025), step(abs(w.y - .64), .02))); else bar = max(bar, step(abs(w.x - .5), .012));
      if (bar > 0.) { s.base = mix(vec3(.35, .33, .28), vec3(.05, .09, .07), step(.5, hs.y)); s.rough = .5; }
      else { vec3 Nf = dot(No, V) > 0. ? -No : No, T = normalize(cross(vec3(0, 1, 0), Nf)); vec2 sz = shop ? vec2(2.9, 2.) : vec2(1.1, 1.57); vec3 d = vec3(dot(V, T) / sz.x, V.y / sz.y, -dot(V, Nf) / sz.x);
        float on = shop ? step(.18, h.x) : step(.52, h.x); vec3 warm = mix(vec3(1., .55, .2), vec3(1., .74, .42), h.y); if (h.y > .9) warm = vec3(.45, .75, 1.); if (h.y < .05) warm = vec3(1., .2, .35);
        vec3 r = room(w, d, h, shop ? 1.1 : 1.6) * warm * (on * (shop ? 1.5 : .3 + 1.3 * h.z * h.z) + .006); if (!shop) { float cu = abs(w.x - .5); if (cu > .22 + .5 * fract(h.x * 9.)) r = mix(r, warm * on * .28 * (.7 + .3 * sin(w.x * 60.)), .85); }
        r *= .55 + .45 * smoothstep(.25, .6, fb(vec3(uv * vec2(2.5, 1.), fs), 3)); float cs = clamp(-dot(V, Nf), 0., 1.); s.emit = r * (1. - .04 - .96 * pow(1. - cs, 5.)); s.base = vec3(.006); s.rough = .9; s.coat = 1.; s.cr = .03;
        vec2 k = vec2(vnoise(vec3(uv * vec2(14., 1.6) + vec2(0, uTime * .6), 3.)), vnoise(vec3(uv * .8, fs))) - .5; s.Nc = normalize(N + (T * k.x + vec3(0, 1, 0) * k.y) * .05); } }
    else { vec2 o = max(lo - f, f - hi); float e = max(o.x, o.y); if (e < .045 && !(h.z > .93 && !shop)) s.base = vec3(.30, .28, .25) * (.4 + .8 * n); if (shop && f.y > .84) { s.base = mix(vec3(.18, .03, .02), vec3(.03, .10, .09), hs.z); s.rough = .5; s.coat = 1.; s.cr = .12; } }
    s.emit += s.base * vec3(.050, .036, .046);
  } else if (mat == ${MAT.TILES}) {
    vec2 b = uv / vec2(.34, .30); float row = floor(b.y); b.x += .5 * mod(row, 2.); vec2 f = fract(b); vec3 h = h2(vec2(floor(b.x), row), seed); float n = fb(p * .9 + fs, 4), moss = smoothstep(.55, .7, fb(p * 1.7 + 5., 4));
    s.base = col * mix(.8, (.5 + .8 * h.x) * (f.y < .14 ? .3 : 1.), fine) * (.5 + n); s.base = mix(s.base, vec3(.025, .035, .015), moss * .7); s.rough = .8; s.coat = 1.; s.cr = .15; vec3 T = normalize(cross(vec3(0, 1, 0), N) + 1e-4); s.N = s.Nc = normalize(N + (T * (f.x - .5) * .5 + (h - .5) * .16) * fine + (vec3(vnoise(p * 9.), .5, vnoise(p * 9. + 4.)) - .5) * .1); s.emit = s.base * vec3(.030, .032, .05);
  } else if (mat == ${MAT.FLATROOF}) {
    float n = fb(P * vec3(1.1, 1, 1.1) + fs, 4), pud = smoothstep(.52, .6, fb(P * .35 + fs, 3)); s.base = vec3(.05, .05, .054) * (.4 + 1.2 * n); s.coat = 1.; s.cr = mix(.24, .03, pud); s.Nc = rough3(N, P * 15., mix(.14, .015, pud)); s.emit = s.base * vec3(.03, .03, .05);
  } else if (mat == ${MAT.PAINT}) {
    int k = max(car, 0); vec3 c = uCarCol[k]; float side = abs(No.z), n = fb(p * 2.6 + float(k) * 5.3, 4), sm = fb(p * 9. + float(k), 4), fi = vnoise(p * 60.); if (seed == 1) c = mix(c, vec3(.75, .70, .58), band(p.z, 0., .035, .004));
    if (seed == 0) { float stripe = max(band(p.z, 0., .05, .004), band(abs(p.z), .095, .012, .004)) * step(.2, No.y) * step(.3, abs(p.x + .35)); c = mix(c, vec3(.78, .74, .64), stripe);
      vec2 d = No.y > .75 && p.x > .65 ? vec2(-p.z, p.x - 1.02) : side > .4 ? vec2(p.x * sign(No.z) * 1. + sign(No.z) * .92, p.y - .56) : vec2(9.); if (side > .4 && No.y < .75) d.y *= 1.1; float r = length(d);
      if (r < .235) { c = vec3(.80, .77, .68); if (figure(d / .125, k + 1) < .24) c = vec3(.015); if (r > .215) c = vec3(.02); } }
    float low = smoothstep(.72, .26, p.y), front = smoothstep(.8, 1.9, p.x), chip = n * .30 + sm * .72 + .07 * fi + .10 * low + .12 * front; float bare = smoothstep(.70, .712, chip), prim = smoothstep(.678, .688, chip);
    c *= .8 + .3 * n; c = mix(c, vec3(.17, .13, .11), prim); vec3 rust = mix(vec3(.05, .020, .010), vec3(.20, .075, .025), sm); c = mix(c, mix(vec3(.30), rust, step(.5, n + .1)), bare);
    float mud = smoothstep(.50, .62, fb(p * vec3(3., 6., 3.) + 3., 4) * .62 + .42 * low + .10 * smoothstep(.0, -1.6, p.x) - .06 * No.y); c = mix(c, vec3(.075, .048, .028) * (.6 + .8 * sm), mud * .92);
    s.base = c; s.rough = mix(.45, .9, max(mud, bare)); s.coat = mix(1.6, .35, max(mud, bare * .8)); s.cr = mix(.045, .3, max(mud, bare * .7)); s.N = s.Nc = rough3(N, p * 5., .03); s.N = rough3(N, p * 40., .5 * mud * fine);
    s.emit = uCarCol[k] * .5 * smoothstep(.02, .08, foot) * max(No.y, 0.);   // from the table's height the colour must still say whose car it is
    float seam = max(max(band(p.x, .62, .008, px), band(p.x, -.95, .008, px)), band(p.y, .47, .006, px) * step(.5, side)) * step(foot, .03); s.base *= 1. - .85 * seam; s.coat *= 1. - seam;
    vec3 q = p * 34.; vec3 h = h3(ivec3(floor(q))), d = fract(q) - .5 - (h - .5) * .4; if (foot < .006 && h.x < .5 && mud < .3 && dot(d, d) < .10) s.Nc = normalize(s.Nc + d * 1.3);   // standing drops
  } else if (mat == ${MAT.TUBE}) { float fl = seed == 9 ? .5 + .5 * step(.3, vnoise(vec3(uTime * 11., 1., 2.))) : 1.; float c = clamp(-dot(N, V), 0., 1.); s.emitL = mix(col, vec3(1), .42 * c * c) * (3.4 + 4.5 * c * c) * fl; s.base = vec3(.1); s.coat = 1.; s.cr = .05;
  } else if (mat == ${MAT.LAMP}) { s.emitL = col * 16.; s.base = vec3(.4);
  } else if (mat == ${MAT.TAIL}) { float b = car < 0 ? .3 : uCarFx[max(car, 0)].x; s.base = vec3(.3, .01, .01); s.rough = .3; s.coat = 1.; s.cr = .06; s.emitL = vec3(1., .035, .012) * (4. + 22. * b) * (.6 + .4 * step(.4, fract(p.z * 40.)));
  } else if (mat == ${MAT.HEAD}) { s.base = vec3(.6); s.rough = .2; s.coat = 1.; s.cr = .04; vec3 f = car < 0 ? vec3(1, 0, 0) : vec3(1, 0, 0); s.emitL = vec3(1., .82, .55) * (1.5 + 9. * pow(max(dot(No, f), 0.), 3.));
  } else if (mat == ${MAT.CHROME}) { float n = fb(p * 9. + fs, 3), pit = smoothstep(.62, .74, n); s.base = mix(vec3(.62, .60, .57), vec3(.13, .06, .03), pit); s.metal = 1. - pit; s.rough = mix(.17, .8, pit); s.coat = .5; s.cr = .08;
  } else if (mat == ${MAT.SPOKES}) { float r = length(uv), a = atan(uv.y, uv.x), bl = car < 0 ? 0. : clamp(uCarFx[max(car, 0)].y, 0., 1.), sp = smoothstep(.2, .5, abs(sin(a * 11. + r * 2.))); sp = mix(1. - sp, .45, bl); s.base = mix(vec3(.012), vec3(.55, .53, .5), sp); s.metal = sp; s.rough = .3; if (r < .28) { s.base = vec3(.6); s.metal = 1.; } s.base = mix(s.base, vec3(.07, .045, .027), .75 * smoothstep(.45, .65, fb(p * 7., 3))); s.coat = .5; s.cr = .12;
  } else if (mat == ${MAT.RUBBER}) { float tr = seed == 1 ? 0. : step(.55, fract(uv.x * 36.)) * step(.2, abs(uv.y - .5)) * fine; s.base = vec3(.02) * (1. - .7 * tr); s.base = mix(s.base, vec3(.07, .046, .028), .7 * smoothstep(.45, .62, fb(p * 8., 3))); s.rough = .85; s.coat = .8; s.cr = .2;
  } else if (mat == ${MAT.GLASS}) { s.base = vec3(.01, .013, .015); s.rough = .4; s.coat = 1.5; s.cr = .03;
  } else if (mat == ${MAT.CLOTH}) { s.base = col * (.45 + .7 * vnoise(p * 7. + fs)); s.rough = .95; s.coat = .3; s.cr = .35; s.emit = s.base * .03;
  } else if (mat == ${MAT.UMBRELLA}) { s.base = col * (.8 + .3 * step(.5, fract(uv.x * 4.))); s.rough = .6; s.coat = 1.; s.cr = .12;
  } else if (mat == ${MAT.LEATHER}) { s.base = vec3(.07, .028, .015) * (.5 + .9 * vnoise(p * 22.)); s.rough = .6; s.coat = .6; s.cr = .25;
  } else if (mat == ${MAT.KERB}) { s.base = (mod(floor(uv.x / .6), 2.) < .5 ? vec3(.80, .76, .68) : vec3(.62, .03, .02)) * (.45 + .7 * fb(P * 3., 3)); s.coat = 1.; s.cr = .12; s.Nc = rough3(N, P * 14., .09);
  } else if (mat == ${MAT.BOARD}) { s.base = vec3(.012, .014, .02); s.rough = .5; s.coat = 1.; s.cr = .10;
  } else if (mat == ${MAT.WOOD}) { float g = fb(vec3(p.x * 1.2, p.y * 9., p.z * 9.), 3); s.base = col * (.5 + g); s.rough = .7; s.coat = 1.; s.cr = .14;
  } else if (mat == ${MAT.STONE}) { s.base = col * (.45 + fb(p * 2.1 + fs, 4)); s.coat = .9; s.cr = .2; s.Nc = s.N = rough3(N, p * 9., .12); s.emit = s.base * vec3(.03, .028, .04);
  } else { float n = fb(p * 2.4 + fs, 4), r = smoothstep(.56, .66, n); s.base = mix(col, vec3(.16, .06, .022), r * .8) * (.6 + .7 * n); s.metal = .5 * (1. - r); s.rough = .45 + .4 * r; s.coat = .9; s.cr = .13; s.Nc = rough3(N, p * 12., .05); }
  return s; }
float clayTone(int m, int k, vec2 uv) { if (m == ${MAT.PAINT}) return k == 0 ? .95 : .5; if (m == ${MAT.ROAD}) { float f = fract(uv.x / uSeg); return abs(uv.y) > 3. || f > .975 || (abs(uv.y) < .05 && fract(f * 3.) > .5) ? .75 : .26; } return m == ${MAT.RUBBER} || m == ${MAT.GLASS} || m == ${MAT.BOARD} ? .1 : m == ${MAT.GROUND} ? .38 : m == ${MAT.WALL} ? .55 : m == ${MAT.TUBE} || m == ${MAT.LAMP} || m == ${MAT.HEAD} ? .95 : .5; }
`;
