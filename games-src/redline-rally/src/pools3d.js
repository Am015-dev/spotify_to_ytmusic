/* Look "night": the light of the place, worked out ONCE for a circuit and kept as three pictures. Every lamp is a real lamp: a housing that cuts its light off, light that gets weaker with the square
   of the way, and a shadow of everything that stands in it (rails, boards, posts, houses, people, trees), soft because the lamp has a size: eight points of it are followed.
   uPl = light that falls on the ground. uPm = light that passes 90 cm over the ground (rails, boards, people, cars), its 4th number = how much of it nothing keeps away. uPd = where that light comes from.
   film3d.js and side3d.js read them with POOL_GLSL. Off unless ?pools=1 or window.RR_POOLS. Drawing only. */
var POOLS3 = (function () {
  var q = /[?&]pools=(\d)/.exec(location.search), P = { on: q ? q[1] === '1' : !!window.RR_POOLS, lamps: 0 }, T = null, MID = 10, GAIN = 1;
  P.GLSL = !P.on ? '' : ['uniform sampler2D uPl,uPm,uPd;uniform vec4 uPlB;',
    'float inPool(vec2 p){vec2 e=abs((p-uPlB.xy)/uPlB.zw-.5);return smoothstep(.5,.47,max(e.x,e.y));}vec2 pUv(vec2 p){return (p-uPlB.xy)/uPlB.zw;}vec3 pDe(vec4 t){return t.rgb*t.rgb*4.;}',
    'vec3 poolG(vec3 W){return pDe(texture2D(uPl,pUv(W.xz)))*inPool(W.xz);}',
    /* a standing face: the light 90 cm up, as far as the face looks that way; a little of it from all sides (it comes back from the ground) */
    'vec3 poolV(vec3 W,vec3 N){vec2 u=pUv(W.xz+N.xz*5.);vec4 m=texture2D(uPm,u);vec4 d=texture2D(uPd,u);vec3 D=vec3(d.x*2.-1.,d.z,d.y*2.-1.);vec3 g=pDe(textureLod(uPl,pUv(W.xz+N.xz*14.),3.));return (pDe(m)*max(dot(N,D),0.)*1.15+g*.10*(1.1-N.y))*inPool(W.xz);}',
    'vec3 poolAt(vec3 W,vec3 N){vec3 v=poolV(W,N);return N.y>.7?mix(poolG(W),v,smoothstep(3.,9.,W.y)):v;}',
    'float poolSee(vec3 W){return mix(1.,texture2D(uPm,pUv(W.xz)).a,inPool(W.xz));}\n'].join('\n');
  /* how strong a lamp of height h is at a way d, a below the lamp's middle. One formula for the baking, the cars and their shadows */
  var FALL = 'float fall(float a,vec2 c,float d2){return smoothstep(c.y,c.x,a)/d2;}';
  P.FALL = FALL;
  function lampsOf(L) {   /* the lamps that throw shadows: [x, y, z, to x, to z, colour, strength, reach, inner and outer edge as cosine, size] */
    var A = []; L.forEach(function (l) {
      if (l.mast) { var d = Math.hypot(l.to[0] - l.x, l.to[1] - l.z), a = [l.to[0] - l.x, -l.y, l.to[1] - l.z], n = Math.hypot(a[0], a[1], a[2]); A.push({ l: l, x: l.x, y: l.y, z: l.z, a: a.map(function (k) { return k / n; }), c: l.c, i: 3.4 * n * n, r: d + 190, e: [.975, .885], s: 9 }); }
      else if (l.lamp) A.push({ l: l, x: l.x, y: l.y, z: l.z, a: [0, -1, 0], c: l.c, i: (l.y > 40 ? 5.2 : 2.2) * l.y * l.y, r: Math.max(l.y * 1.55, 60), e: l.y > 40 ? [.95, .66] : [.5, .12], s: 4 });
      else if (l.i >= .8 && l.y > 9 && !l.sea && !l.fake) A.push({ l: l, x: l.x, y: l.y, z: l.z, a: [0, -1, 0], c: l.c, i: l.i * .55 * 900, r: Math.min(150, l.r * 1.3), e: [.3, -.2], s: 3 });
    }); return A;
  }
  var CASTV = 'attribute vec4 q;attribute vec2 cu;attribute float off;uniform vec4 uL;uniform vec3 uB;uniform float uH;varying vec2 vC;varying vec4 vO;void main(){float a=off*2.399+.4,r=sqrt((off+.5)/8.)*uL.w;vec3 S=uL.xyz+vec3(cos(a)*r,0.,sin(a)*r),p=position;vC=cu;vec4 k=vec4(0.);float m=mod(off,4.);vO=vec4(m<.5?1.:0.,m>.5&&m<1.5?1.:0.,m>1.5&&m<2.5?1.:0.,m>2.5?1.:0.);' +
    'if(q.w>0.){vec2 f=normalize(S.xz-p.xz+1e-3);p+=vec3(-f.y,0.,f.x)*q.x+vec3(0.,q.y,0.);}float w=S.y-p.y,h=p.y-uH;vec2 g=(p.xz*(S.y-uH)-S.xz*h);g=(g-uB.xy*w)/uB.z;gl_Position=vec4(g*2.-w,-w+h*.01,w);}';   /* a point p thrown from S onto the height uH; what lies lower than uH or higher than the lamp is cut off by the card itself */
  var CASTF = 'uniform sampler2D uF0;varying vec2 vC;varying vec4 vO;void main(){if(vC.x>=0.&&texture2D(uF0,vC).a<.45)discard;gl_FragColor=vO;}';
  var ADDV = 'uniform vec3 uB;uniform vec4 uBox;varying vec2 vU,vW;void main(){vU=position.xy*.5+.5;vW=uB.xy+vU*uB.z;gl_Position=vec4((vW-uBox.xy)/uBox.zw*2.-1.,0.,1.);}';
  var ADDF = 'uniform sampler2D uA,uZ;uniform vec4 uL,uC;uniform vec3 uAx;uniform vec2 uE;uniform float uH,uKind,uR;varying vec2 vU,vW;' + FALL + 'float see(vec2 u){return dot(texture2D(uA,u)+texture2D(uZ,u),vec4(.125));}void main(){vec3 d=uL.xyz-vec3(vW.x,uH,vW.y);float d2=dot(d,d),l=sqrt(d2);d/=l;float s=uC.w*fall(dot(-d,uAx),uE,d2)*smoothstep(1.,.8,length(uL.xz-vW)/uR);if(s<=0.)discard;float o=1./512.,v=1.-(see(vU)*2.+see(vU+vec2(o,o))+see(vU+vec2(-o,o))+see(vU+vec2(o,-o))+see(vU-vec2(o,o)))/6.;float lu=dot(uC.rgb,vec3(.3,.6,.1))*s;' +
    'if(uKind<.5)gl_FragColor=vec4(uC.rgb*s*v*max(d.y,0.),0.);else if(uKind<1.5)gl_FragColor=vec4(uC.rgb*s*v,lu);else gl_FragColor=vec4(d.x*lu*v,d.z*lu*v,d.y*lu*v,lu*v);}';
  var OUTF = 'uniform sampler2D uT;uniform float uKind;varying vec2 vU;void main(){vec4 t=texture2D(uT,vU);if(uKind>1.5){vec3 d=t.xyz/max(t.w,1e-4);gl_FragColor=vec4(d.x*.5+.5,d.y*.5+.5,d.z,1.);return;}float v=uKind>.5?clamp(dot(t.rgb,vec3(.3,.6,.1))/max(t.a,1e-4),0.,1.):1.;vec3 c=t.rgb/(1.+max(max(t.r,t.g),t.b)*.18);gl_FragColor=vec4(sqrt(clamp(c/4.,0.,1.)),t.a<1e-4&&uKind>.5?1.:v);}';
  function casters(piles, cards, box) {   /* everything that can stand in the light, sorted into squares of 160 */
    var B = {}, G = 160, put = function (k, v) { (B[k] = B[k] || []).push(v); }; piles.forEach(function (o) { var p = o.p, w = o.w; for (var i = 0; i < p.length; i += 9) { var hi = Math.max(p[i + 1], p[i + 4], p[i + 7]); if (hi < 3.2 || w[i / 9 * 6 + 1] === 5 || w[i / 9 * 6 + 1] === 16) continue; var x = (p[i] + p[i + 3] + p[i + 6]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3; if (x < box[0] || z < box[1] || x > box[0] + box[2] || z > box[1] + box[2]) continue; put(Math.floor(x / G) + ',' + Math.floor(z / G), [p, i]); } });
    cards.forEach(function (c) { if (c[4] < 0 || c[3] < 9) return; put(Math.floor(c[0] / G) + ',' + Math.floor(c[2] / G), c); });
    return function (x, z, r) { var V = [], Q = [], C = [], a, b; for (a = Math.floor((x - r) / G); a <= Math.floor((x + r) / G); a++) for (b = Math.floor((z - r) / G); b <= Math.floor((z + r) / G); b++) (B[a + ',' + b] || []).forEach(function (e) {
      if (e.length === 2) { for (var i = 0; i < 9; i++) V.push(e[0][e[1] + i]); for (i = 0; i < 3; i++) { Q.push(0, 0, 0, 0); C.push(-1, -1); } return; }
      var man = e[4] < 15.5, k = man ? e[4] : e[4] - 16, cx = man ? k % 8 : k % 4, cy = Math.floor(k / (man ? 8 : 4)), W = .5 * e[3] * e[5]; [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (u) { V.push(e[0], e[1], e[2]); Q.push((u[0] * 2 - 1) * W, u[1] * e[3], 0, 1); C.push((cx + u[0]) / (man ? 8 : 4), man ? 1 - (cy + 1 - u[1]) / 4 : .5 - (cy + 1 - u[1]) / 4); }); }); return [V, Q, C]; };
  }
  P.uniforms = function (U) { if (!P.on) return; var d = new THREE.DataTexture(new Uint8Array(4), 1, 1); d.needsUpdate = true; U.uPl = { value: d }; U.uPm = { value: d }; U.uPd = { value: d }; U.uPlB = { value: new THREE.Vector4(0, 0, 1, 1) }; };
  P.bake = function (R, U, L, piles, cards, f0, tk) {
    var t0 = performance.now(), x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; tk.dense.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }); x0 -= 260; z0 -= 260; var w = Math.max(x1 + 260 - x0, z1 + 260 - z0), box = [x0, z0, w, w], A = P.list = lampsOf(L), near = casters(piles, cards, box);
    P.free(); var tgt = function (n, ty, o) { return new THREE.WebGLRenderTarget(n, n, Object.assign({ type: ty, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o)); }, keep = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }, N = [2048, 1024, 1024];
    T = N.map(function (n) { return tgt(n, THREE.UnsignedByteType, keep); }); var sum = N.map(function (n) { return tgt(n, THREE.HalfFloatType); }), ma = [tgt(512, THREE.UnsignedByteType), tgt(512, THREE.UnsignedByteType)], S = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var u = { uL: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector3() }, uH: { value: 0 }, uF0: { value: f0 }, uA: { value: ma[0].texture }, uZ: { value: ma[1].texture }, uC: { value: new THREE.Vector4() }, uAx: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector2() }, uKind: { value: 0 }, uR: { value: 1 }, uBox: { value: new THREE.Vector4().fromArray(box) }, uT: { value: null } };
    var M = function (v, f, o) { return new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: v, fragmentShader: f, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }, o)); }, full = 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
    var cast = M(CASTV, CASTF, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), add = M(ADDV, ADDF, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), out = M(full, OUTF), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add), mesh = new THREE.Mesh(new THREE.BufferGeometry(), cast); quad.frustumCulled = mesh.frustumCulled = false; S.add(quad, mesh);
    var cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), auto = R.autoClear; R.setClearColor(0, 0); R.autoClear = false; sum.forEach(function (t) { R.setRenderTarget(t); R.clear(); }); var tris = 0;
    A.forEach(function (l) { var g = near(l.x + (l.l.mast ? (l.l.to[0] - l.x) / 2 : 0), l.z + (l.l.mast ? (l.l.to[1] - l.z) / 2 : 0), l.l.mast ? l.r * .62 : l.r), n = g[0].length / 3, G = [0, 1].map(function (k) { var b = new THREE.InstancedBufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g[0], 3)); b.setAttribute('q', new THREE.Float32BufferAttribute(g[1], 4)); b.setAttribute('cu', new THREE.Float32BufferAttribute(g[2], 2)); b.setAttribute('off', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2, 3].map(function (i) { return i + k * 4; })), 1)); b.instanceCount = 4; return b; }); tris += n / 3;
      u.uL.value.set(l.x, l.y, l.z, l.s); u.uB.value.set(l.x - l.r, l.z - l.r, l.r * 2); u.uC.value.set(l.c[0], l.c[1], l.c[2], l.i * GAIN); u.uAx.value.fromArray(l.a); u.uE.value.fromArray(l.e); u.uR.value = l.r;
      [0, 1].forEach(function (h) { u.uH.value = h ? MID : 1.7; if (l.y < u.uH.value + 3) return; quad.visible = false; mesh.visible = n > 0; ma.forEach(function (t, k) { mesh.geometry = G[k]; R.setRenderTarget(t); R.clear(); if (n) R.render(S, cam); }); mesh.visible = false; quad.visible = true; (h ? [1, 2] : [0]).forEach(function (k) { u.uKind.value = k; R.setRenderTarget(sum[k]); R.render(S, cam); }); }); G.forEach(function (b) { b.dispose(); }); });
    quad.material = out; mesh.visible = false; quad.visible = true; T.forEach(function (t, k) { u.uKind.value = k; u.uT.value = sum[k].texture; R.setRenderTarget(t); R.render(S, cam); }); R.setRenderTarget(null); R.setClearColor(cc, ca); R.autoClear = auto;
    sum.concat(ma).forEach(function (t) { t.dispose(); }); [cast, add, out, quad.geometry].forEach(function (e) { e.dispose(); }); U.uPl.value = T[0].texture; U.uPm.value = T[1].texture; U.uPd.value = T[2].texture; U.uPlB.value.fromArray(box); P.lamps = A.length; P.tris = tris; P.ms = Math.round(performance.now() - t0);
  };
  P.free = function () { if (T) T.forEach(function (t) { t.dispose(); }); T = null; };
  P.lit = function (l, x, y, z) {   /* how strong lamp l is at a place (nothing in between) */
    var a = l.x - x, b = l.y - y, c = l.z - z, d2 = a * a + b * b + c * c, d = Math.sqrt(d2), t = -(a * l.a[0] + b * l.a[1] + c * l.a[2]) / d, k = Math.max(0, Math.min(1, (t - l.e[1]) / (l.e[0] - l.e[1]))), r = Math.hypot(a, c) / l.r; return l.i * k * k * (3 - 2 * k) / d2 * Math.max(0, Math.min(1, (1 - r) * 5));
  };
  P.near = function (x, y, z, n) { return P.list.map(function (l) { return [l, P.lit(l, x, y, z) * (.3 * l.c[0] + .6 * l.c[1] + .1 * l.c[2])]; }).filter(function (q) { return q[1] > .004; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n); };
  P.throwAt = function (m, l, y) {   /* the matrix that lays a car flat on the road, away from this lamp */
    var h = l.y - y; return m.set(h, -l.x, 0, l.x * y, 0, -y, 0, l.y * y, 0, -l.z, h, l.z * y, 0, -1, 0, l.y);
  };
  return P;
})();
