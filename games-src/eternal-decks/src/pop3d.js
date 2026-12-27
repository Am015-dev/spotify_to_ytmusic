/* ?look=3d, part 1: the paper things of the pop-up book. Pure makers: they get sizes and hand back three.js objects, they know nothing of the game.
   Space: 1 unit = 1 logical pixel of the table, x right, y up (= minus the table's y), z out of the page towards the reader. */
var POP3D = (function () { 'use strict';
  var T = THREE, PI = Math.PI, INK = 0xfdf3df, GOLD = 0xf6cf55, bin = [], loads = {}, onload = function () { };
  function keep(o) { bin.push(o); return o; }
  function lam(c, o) { return keep(new T.MeshLambertMaterial(Object.assign({ color: c }, o))); }
  var M = {};
  function mats() {
    M.cream = lam(INK); M.edge = lam(0xe2cda6); M.gold = lam(0xffdf80); M.goldSide = lam(0xc98f1c); M.slip = lam(0xffffff); M.slipSide = lam(0x6fb6d6); M.leaf = lam(0xf5e6cb); M.cover = lam(0x7c4a3a); M.wood = lam(0xa2693f); M.woodSide = lam(0x6b3f22); M.pool = lam(0x3f8290); M.poolSide = lam(0x23525e); M.bank = lam(0xd9bd8d);
    M.star = lam(0xf7c22c, { emissive: 0x5a3a00 }); M.starEdge = lam(0x8a6a2c); M.starOff = lam(0xefe3c8);
    M.gem = keep(new T.MeshBasicMaterial({ vertexColors: true }));
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function tex(c) { var t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  function picture(src, ok) { var e = loads[src]; if (!e) { e = loads[src] = { img: new Image(), wait: [] }; e.img.onload = function () { e.done = 1; e.wait.forEach(function (f) { f(e.img); }); e.wait = []; onload(); }; e.img.src = src; } if (e.done) ok(e.img); else e.wait.push(ok); }
  function round(s, x, y, w, h, r) { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  var made = {};   // the same block or stone is cut only once
  function slab(w, h, d, r, hole) { var id = [w, h, d, r].join(); if (!hole && made[id]) return made[id]; var s = round(new T.Shape(), 0, 0, w, h, r); if (hole) s.holes.push(round(new T.Path(), hole.x, hole.y, hole.w, hole.h, hole.r)); var g = keep(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 })); if (!hole) made[id] = g; return g; }
  function mesh(g, m, cast, get) { var o = new T.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = !!get; return o; }

  // the lying page: cream paper; every row is one printed lane that runs from its name to the beds at its end
  function pageTex(w, h, lanes) {
    var q = 2, c = canvas(w * q, h * q), g = c.getContext('2d'), i; g.scale(q, q); g.fillStyle = '#fdf1da'; g.fillRect(0, 0, w, h);
    lanes.forEach(function (l) { g.fillStyle = l.c || '#f4e4c4'; g.beginPath(); g.roundRect(l.x, l.y, l.w, l.h, l.r || 11); g.fill(); });
    var r = 7; for (i = 0; i < w * h / 26; i++) { r = (r * 16807) % 2147483647; var x = r % w; r = (r * 16807) % 2147483647; g.fillStyle = i % 2 ? 'rgba(150,105,60,.07)' : 'rgba(255,255,255,.16)'; g.fillRect(x, r % h, 1.5, 1); }
    return tex(c);
  }
  // a painted Sleeper cut out of card: a cream rim all around, as scissors leave it
  function cutout(src, arm, px, ok) {   // px: how high it will be in the picture; the scissors work at that size, so the edge stays clean
    picture(src, function (im) {
      var go = function (ar) {
        var h = Math.max(96, Math.round(px * 1.15)), w = Math.round(h * 2 / 3), p = h * .03, c = canvas(w, h), g = c.getContext('2d'), a = canvas(w, h), k = a.getContext('2d'), s = Math.min((w - 2 * p) / im.width, (h - 2 * p) / im.height), iw = im.width * s, ih = im.height * s, x = (w - iw) / 2, y = h - p - ih;
        k.drawImage(im, x, y, iw, ih);
        if (ar) [[72, .16], [140, -.16]].forEach(function (q) { var u = iw / 212; k.save(); k.translate(x + q[0] * u, y + 190 * u); k.rotate(q[1]); k.drawImage(ar, -30 * u, -16 * u, 60 * u, 100 * u); k.restore(); });
        for (var i = 0; i < 20; i++) g.drawImage(a, Math.cos(i * PI / 10) * h * .018, Math.sin(i * PI / 10) * h * .018);
        g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.drawImage(a, 0, 0); ok(tex(c));
      };
      if (arm) picture(arm, go); else go(null);
    });
  }
  // a whole picture with round corners and a cream rim (own art, and Sleepers without a standing figure)
  function framed(src, ok) { picture(src, function (im) { var w = 256, h = 330, c = canvas(w, 384), g = c.getContext('2d'), s = Math.max((w - 20) / im.width, (h - 20) / im.height); g.translate(0, 54); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(0, 0, w, h - 4, 40); g.fill(); g.beginPath(); g.roundRect(10, 10, w - 20, h - 24, 32); g.clip(); g.drawImage(im, (w - im.width * s) / 2, 10, im.width * s, im.height * s); ok(tex(c)); }); }

  // a figure that folds up from the page: its feet are the hinge
  function stand(w, h, load) {
    var o = new T.Group(), fold = new T.Group(), g = keep(new T.PlaneGeometry(w, h)); g.translate(0, h / 2, 0); o.add(fold); o.fold = fold; o.h = h;
    load(function (t) {
      var m = keep(new T.MeshBasicMaterial({ map: t, alphaTest: .3, transparent: true, side: T.DoubleSide })), b = keep(new T.MeshBasicMaterial({ map: t, alphaTest: .5, color: 0xb9a48c, side: T.DoubleSide })), f = mesh(g, m, 1), k = mesh(g, b);
      k.position.set(1.1, .3, -1.6); fold.add(f, k); onload();
    });
    return o;
  }
  // the bed of a sleeping Sleeper: a flap with the painting, half lifted, hinged above its curse
  function bed(w, h, src, look) {   // look: the flap leans back, so its picture is painted that much shorter
    var o = new T.Group(), fold = new T.Group(), b = mesh(keep(new T.BoxGeometry(w, h, 1.6).translate(0, h / 2, -.9)), M.cream, 1); o.add(fold); o.fold = fold; fold.add(b); o.back = b;
    picture(src, function (im) {
      var q = 3, c = canvas(w * q, h * q), g = c.getContext('2d'), p = 1.6 * q, s = Math.max((c.width - 2 * p) / im.width, (c.height - 2 * p) / im.height / look); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, c.width, c.height); g.beginPath(); g.roundRect(p, p, c.width - 2 * p, c.height - 2 * p, 4 * q); g.clip();
      var ih = im.height * s * look; g.drawImage(im, (c.width - im.width * s) / 2, p + (c.height - 2 * p - ih) * .45, im.width * s, ih);
      fold.add(mesh(keep(new T.PlaneGeometry(w, h).translate(0, h / 2, .1)), keep(new T.MeshBasicMaterial({ map: tex(c) })))); onload();
    });
    return o;
  }
  function gem(r) {   // a cut stone standing on its point
    if (made['gem' + r]) return mesh(made['gem' + r], M.gem, 1);
    var g = made['gem' + r] = keep(new T.LatheGeometry([[0, 0], [1, 1.25], [.92, 1.55], [.55, 1.95], [0, 1.95]].map(function (p) { return new T.Vector2(p[0] * r, p[1] * r); }), 6).toNonIndexed()); g.computeVertexNormals();
    var n = g.attributes.normal, c = new Float32Array(n.count * 3), a = new T.Color(0x0f5f92), b = new T.Color(0x8fe0ff), u = new T.Color(); for (var i = 0; i < n.count; i++) { u.copy(a).lerp(b, Math.pow(Math.max(0, Math.min(1, .30 - n.getX(i) * .45 + n.getY(i) * .40 + n.getZ(i) * .15)), 1.2)); u.toArray(c, i * 3); }   // every facet its own blue
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.rotateX(PI / 2);
    return mesh(g, M.gem, 1);
  }
  var starG = {};
  function star(r, lit) {
    var mk = function (k, d) { var s = new T.Shape(), i, a, q; for (i = 0; i < 10; i++) { a = PI / 2 + i * PI / 5; q = (i % 2 ? .47 : 1) * r * k; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return keep(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false })); }, key = r + (lit ? 'l' : '');
    var g = starG[key] || (starG[key] = [mk(1, 2.4), mk(lit ? .82 : .74, 3.2)]), o = new T.Group(); o.add(mesh(g[0], M.starEdge, 1), mesh(g[1], lit ? M.star : M.starOff)); o.rotation.x = 1.0; return o;
  }
  // moving water of cut paper: layers of waves, each a shade darker, sliding slowly
  function water(w, h) {
    var m = keep(new T.ShaderMaterial({ uniforms: { t: { value: 0 }, s: { value: new T.Vector2(w, h) } }, vertexShader: 'varying vec2 p;uniform vec2 s;void main(){p=uv*s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 p;uniform vec2 s;uniform float t;void main(){float y=s.y-p.y;vec3 c=vec3(.36,.62,.68);float e=0.;for(int i=0;i<9;i++){float j=float(i);float d=mod(j,2.)*2.-1.;float q=y-(j*11.+3.)-2.6*sin(p.x*.085+j*1.9+t*d*.55);if(q>0.){c=mix(vec3(.45,.72,.76),vec3(.58,.80,.81),mod(j,2.));c=mix(vec3(.90,.97,.95),c,smoothstep(.7,1.5,q));c*=1.-.10*(1.-smoothstep(-11.,0.,q-11.));}}c*=.80+.20*smoothstep(0.,16.,y);gl_FragColor=vec4(c,1.);}' }));
    return mesh(keep(new T.PlaneGeometry(w, h)), m);
  }
  function free() { bin.forEach(function (o) { o.dispose(); }); bin = []; loads = {}; starG = {}; made = {}; M = {}; }
  return { mats: mats, free: free, slab: slab, mesh: mesh, pageTex: pageTex, cutout: cutout, framed: framed, stand: stand, bed: bed, gem: gem, star: star, water: water, picture: picture, tex: tex, canvas: canvas, keep: keep, lam: lam, get M() { return M; }, set onload(f) { onload = f; } };
})();
