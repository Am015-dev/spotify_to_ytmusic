/* What stands on the planet in 3D (after planet3d.js): seas that fill their basin, woods that grow, domed towns that light up, works on a plate. Drawing only.
   P3.st[space] = { t: kind, g: how far grown 0..1, to: where it grows to }. All of one kind is one draw call. */
(function () { 'use strict';
var P3 = window.OH3; if (!P3) return; var T = THREE, sc = P3.scene, M4 = new T.Matrix4(), POS = new T.Vector3(), UP = new T.Vector3(), RT = new T.Vector3(), FW = new T.Vector3(), COL = new T.Color();
function dice3(id, n) { var h = 11, s = id + n; for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 2147483629; return function () { h = (h * 16807 + 7) % 2147483647; return h / 2147483647; }; }
var pop = function (g, late) { g = P3.clamp((g - late) / (1 - late), 0, 1); return g < 1 ? 1 - Math.pow(1 - g, 3) + Math.sin(g * Math.PI) * .08 : 1; };

// ---------- things that stand: one instanced mesh for each shape ----------
function shapeAll(l) { var p = [], n = [], i = []; l.forEach(function (g) { g = g.index ? g.toNonIndexed() : g; p.push.apply(p, g.attributes.position.array); n.push.apply(n, g.attributes.normal.array); }); var o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return o; }
var stands = {};
function stand3(name, geo, mat, max, shadow) { var m = new T.InstancedMesh(geo, mat, max); m.castShadow = shadow !== false; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3); sc.add(m); stands[name] = { m: m, l: [], max: max }; }
var leaf = new T.MeshLambertMaterial({ flatShading: true });
stand3('pine', shapeAll([new T.ConeGeometry(1, 1.5, 6, 1, true).translate(0, .95, 0), new T.ConeGeometry(.72, 1.2, 6, 1, true).translate(0, 1.75, 0)]), leaf, 1100);
stand3('tree', shapeAll([new T.IcosahedronGeometry(1, 0).scale(1, .95, 1).translate(0, 1.35, 0)]), leaf, 700);
var stone = new T.MeshLambertMaterial(); stone.onBeforeCompile = function (s) {   // windows: a grid on the walls, lit once the town stands
  s.vertexShader = 'attribute float aLit; varying float vLit; varying vec3 vWall; varying float vSide;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit=aLit; vSide=abs(normal.y)<.5?1.:0.; vWall=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+vec3(20.);');
  s.fragmentShader = 'varying float vLit; varying vec3 vWall; varying float vSide;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec2 w=vec2((vWall.x+vWall.z)*.78,vWall.y*.62); vec2 f=fract(w); float on=step(.36,f.x)*step(f.x,.74)*step(.36,f.y)*step(f.y,.72)*vSide; float r=fract(sin(dot(floor(w),vec2(12.99,78.2)))*43758.5); outgoingLight=mix(outgoingLight,mix(vec3(.10,.14,.22),vec3(1.,.72,.28)*1.15,vLit*step(.28,r)),on);\n#include <opaque_fragment>');
};
stand3('tower', new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), stone, 420); stands.tower.m.geometry.setAttribute('aLit', new T.InstancedBufferAttribute(new Float32Array(420), 1));
stand3('dome', new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; varying vec3 q; void main(){ q=position; mat3 m=mat3(instanceMatrix); n=normalize(m*normal); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; varying vec3 q; void main(){ float rib=smoothstep(.055,.025,abs(q.z+.42))+smoothstep(.055,.025,abs(q.z-.2))+smoothstep(.045,.02,abs(q.x))*step(-.42,q.z)*step(q.z,.2); rib=min(1.,max(rib,smoothstep(.11,.06,q.y))); float f=pow(1.-abs(n.z),2.2); float s=pow(max(dot(n,normalize(vec3(-.45,.5,.75))),0.),40.); gl_FragColor=vec4(mix(vec3(.62,.9,1.)+s,vec3(.93,.99,1.),rib),max(rib*.92,min(.8,.12+f*.6+s*.7))); }' }), 70, false);
stand3('plate', new T.CylinderGeometry(1, 1, 1, 6).translate(0, .5, 0), new T.MeshLambertMaterial({ flatShading: true }), 40);

var TINT = { pine: ['#3a8038', '#4a963e', '#327346'], tree: ['#74b043', '#90c455', '#5f9e40'], tower: ['#f4f8fb', '#f6dfb4', '#dcecf6', '#ffffff'] };
function put3(k, id, x, y, r, h, col, late) { var c = P3.xy[id], a = stands[k]; if (a.l.length < a.max) a.l.push({ id: id, u: c[0] + x * P3.k, v: c[1] + y * P3.k, r: r * P3.k, h: h * P3.k, col: col, late: late || 0 }); }
P3.refill = function () {   // which things stand where: the same each time for the same space
  var id, i; for (i in stands) stands[i].l = []; var ids = Object.keys(P3.st).sort();
  ids.forEach(function (id) {
    var t = P3.st[id].t, d = dice3(id, t), n, x, y;
    if (t === 'greenery') for (n = 0; n < 21; n++) { var a = n * 2.4 + d() * .5, q = Math.sqrt((n + .6) / 21) * 7.3; x = Math.cos(a) * q; y = Math.sin(a) * q * .98; if (x > 1.2 && y > 2.2 && x < 9 && y < 9.4) continue; var pine = d() < .58, s = .85 + d() * .55; put3(pine ? 'pine' : 'tree', id, x, y, pine ? s * 1.3 : s * 1.45, pine ? s * 2.3 : s * 1.7, TINT[pine ? 'pine' : 'tree'][Math.floor(d() * 3)], d() * .45); }   // the corner of the owner's cube stays free
    if (t === 'city') { [[-3.9, .8, 5, 1.7], [-1.2, -1.6, 8.4, 1.8], [2.2, -.6, 6.2, 1.8], [.4, 3.2, 3.4, 1.7]].forEach(function (b, n) { put3('tower', id, b[0], b[1], b[3] * 2, b[2] * (.88 + d() * .24), TINT.tower[n % 4], n * .06); }); put3('dome', id, 0, .3, 8.8, 9.6, '#ffffff', .3); }
    if (t === 'special') { put3('plate', id, 0, .4, 9.3, 1.1, '#d9a24a', 0); put3('plate', id, 0, .4, 8.2, 1.4, '#3a4458', 0); }
  });
  for (i in stands) { var S = stands[i]; S.m.count = S.l.length; S.l.forEach(function (o, n) { COL.set(o.col); S.m.instanceColor.setXYZ(n, COL.r, COL.g, COL.b); }); S.m.instanceColor.needsUpdate = true; }
  fillSeas(); place3(); P3.soil(); P3.r.shadowMap.needsUpdate = true;
};
function place3() {
  for (var k in stands) { var S = stands[k], lit = k === 'tower' && S.m.geometry.attributes.aLit; S.l.forEach(function (o, n) {
    var g = P3.st[o.id] ? pop(P3.st[o.id].g, o.late * .6) : 0, r = Math.max(.001, o.r * (.35 + .65 * g) * (g > 0 ? 1 : 0)), h = Math.max(.001, o.h * g);
    P3.base(o.u, o.v, POS); P3.lean(o.u, o.v, UP); POS.addScaledVector(UP, -.15); RT.set(1, 0, 0).addScaledVector(UP, -UP.x).normalize(); FW.crossVectors(RT, UP);
    if (k === 'plate') { var a = RT.clone(), b = FW.clone(); RT.copy(a); FW.copy(b); M4.makeBasis(RT.multiplyScalar(r), UP.multiplyScalar(h), FW.set(0, -1, UP.y / Math.max(.3, UP.z) * .55).multiplyScalar(r)); }   // the plate lies in the space as the outline has it
    else M4.makeBasis(RT.multiplyScalar(r), UP.multiplyScalar(h), FW.multiplyScalar(r)); M4.setPosition(POS); S.m.setMatrixAt(n, M4); if (lit) lit.setX(n, P3.ss(.8, 1, P3.st[o.id] ? P3.st[o.id].g : 0)); });
    S.m.instanceMatrix.needsUpdate = true; if (lit) lit.needsUpdate = true; }
}

// ---------- the seas: one net for all, each space with its own level ----------
var seaMat = new T.ShaderMaterial({ uniforms: { t: P3.u.time, warm: P3.u.warm, haze: P3.u.haze }, vertexShader: 'attribute vec3 aSea; attribute vec2 aFlat; varying vec3 s; varying vec2 f; void main(){ s=aSea; f=aFlat; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float t,warm; uniform vec3 haze; varying vec3 s; varying vec2 f;\n' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}\n' +
    'void main(){ float a=n(f*.42+vec2(t*.16,t*.07)),b=n(f*.9-vec2(t*.13,-t*.1)); float w=a*.6+b*.4; vec3 c=mix(vec3(.16,.62,.74),vec3(.025,.20,.46),smoothstep(.6,5.2,s.x)); c*=.86+w*.34; float g=smoothstep(.66,.72,w); c+=g*vec3(.20,.27,.3);\n' +
    'float foam=smoothstep(1.9,.9,s.x+(b-.5)*1.1+sin(t*.9+f.x*.3)*.18); c=mix(c,vec3(.82,.95,.98),foam*.75); float ice=smoothstep(.62+warm*.5,.66+warm*.5,n(f*.33+4.)*.7+n(f*1.1)*.3); c=mix(c,vec3(.84,.93,.97),ice*.85);\n' +
    'float l=smoothstep(.62,1.,length(f)/92.6); c=mix(c,haze,l*l*.5); gl_FragColor=vec4(c,1.); #include <colorspace_fragment>\n}'.replace('1.); #inc', '1.);\n#inc') });
var sea = null, seaKey = '', seaOf = [];
function fillSeas() {
  var ids = Object.keys(P3.st).filter(function (id) { return P3.st[id].t === 'ocean'; }).sort(), key = P3.key + ids.join(); P3.seas = ids.length; if (key === seaKey) return level3(); seaKey = key; if (sea) { sc.remove(sea); sea.geometry.dispose(); sea = null; } seaOf = []; if (!ids.length) return;
  var fl = [], at = [], ix = [], N = 7; ids.forEach(function (id) {   // six wedges, N rings
    var c = P3.xy[id], i, j, w; for (w = 0; w < 6; w++) { var p = [Math.sin(w * Math.PI / 3) * 11.02 * P3.k, -Math.cos(w * Math.PI / 3) * 11.02 * P3.k], q = [Math.sin((w + 1) * Math.PI / 3) * 11.02 * P3.k, -Math.cos((w + 1) * Math.PI / 3) * 11.02 * P3.k], s0 = fl.length / 2;
      for (i = 0; i <= N; i++) for (j = 0; j <= i; j++) { var a = (i - j) / N, b = j / N, u = c[0] + p[0] * a + q[0] * b, v = c[1] + p[1] * a + q[1] * b; fl.push(u, v); at.push(P3.edge(id, u, v, true), 0, 0); seaOf.push(id); }
      var row = function (i) { return s0 + i * (i + 1) / 2; }; for (i = 0; i < N; i++) for (j = 0; j <= i; j++) { ix.push(row(i) + j, row(i + 1) + j + 1, row(i + 1) + j); if (j < i) ix.push(row(i) + j, row(i) + j + 1, row(i + 1) + j + 1); } } });
  var g = new T.BufferGeometry(); g.setIndex(ix); g.setAttribute('aFlat', new T.Float32BufferAttribute(fl, 2)); g.setAttribute('aSea', new T.Float32BufferAttribute(at, 3)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(fl.length / 2 * 3), 3)); sea = new T.Mesh(g, seaMat); seaMat.side = T.DoubleSide; sea.frustumCulled = false; sc.add(sea); level3();
}
function level3() { if (!sea) return; var f = sea.geometry.attributes.aFlat.array, p = sea.geometry.attributes.position; for (var i = 0; i < seaOf.length; i++) { var s = P3.st[seaOf[i]], g = s ? s.g : 0; P3.base(f[i * 2], f[i * 2 + 1], POS); P3.lean(f[i * 2], f[i * 2 + 1], UP); POS.addScaledVector(UP, -4.4 + 3.6 * P3.ss(0, 1, g)); p.setXYZ(i, POS.x, POS.y, POS.z); } p.needsUpdate = true; }
P3.grow = function (dt) {   // one step of growing; false when all stands still
  var any = false, gone = false; for (var id in P3.st) { var s = P3.st[id]; if (s.g === s.to) continue; any = true; var d = dt / 1.3 * (s.to < s.g ? 2.5 : 1); s.g = s.g < s.to ? Math.min(s.to, s.g + d) : Math.max(s.to, s.g - d); if (!s.g && !s.to) { delete P3.st[id]; gone = true; } }
  if (gone) P3.refill(); else if (any) { place3(); level3(); } return any;
};
P3.start();
})();
