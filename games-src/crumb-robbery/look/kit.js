/* The Great Crumb Robbery look, part 1 (global CK): one material for every hobby stuff and a small builder.
   Each vertex carries its stuff and its glow: 0 painted figure, 1 painted tin, 2 papier-mache, 3 glued grass, 4 wood, 5 sponge, 6 plain. */
var CK = (function (T) { 'use strict';
  var M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
  function rand(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function Kit() { this.p = []; this.n = []; this.c = []; this.k = []; this.b = []; this.i = []; this.bone = 0; this.stuff = 0; this.glow = 0; }
  Kit.prototype = {
    add: function (geo, x, y, z, col, o) {   // o: rx ry rz, sx sy sz
      o = o || {}; M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)), S.set(o.sx || 1, o.sy || 1, o.sz || 1)); var g = geo.clone().applyMatrix4(M4), a = g.attributes, c = new T.Color(col), base = this.p.length / 3, i, N = a.position.count;
      for (i = 0; i < N; i++) { this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.c.push(c.r, c.g, c.b); this.k.push(this.stuff, o.glow || this.glow); this.b.push(this.bone, 0, 0, 0); }
      if (g.index) for (i = 0; i < g.index.count; i++) this.i.push(base + g.index.getX(i)); else for (i = 0; i < N; i++) this.i.push(base + i);
      return this;
    },
    ball: function (x, y, z, rx, ry, rz, col, o) { return this.add(o && o.lo ? BALLS : Math.max(rx, ry) < .17 ? BALLM : BALL, x, y, z, col, Object.assign({ sx: rx, sy: ry, sz: rz }, o)); },
    box: function (x, y, z, w, h, d, col, o) { if (o && o.lo || Math.min(w, h, d) < .065) return this.add(CUBE, x, y, z, col, Object.assign({ sx: w, sy: h, sz: d }, o)); var r = Math.min(w, h, d) * .22; return this.add(soft(w, h, d, r), x, y, z, col, o); },
    can: function (x, y, z, r, R, h, col, o) { return this.add(new T.CylinderGeometry(r, R, h, (o && o.n) || 16, 1, !!(o && o.open)), x, y, z, col, o); },
    ring: function (x, y, z, R, r, col, o) { return this.add(new T.TorusGeometry(R, r, 5, (o && o.n) || 12, (o && o.arc) || 6.2832), x, y, z, col, o); },
    tube: function (pts, r, col, o) { var c = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })); return this.add(new T.TubeGeometry(c, (o && o.n) || 10, r, (o && o.m) || 7), 0, 0, 0, col, o); },
    limb: function (x, y, z, r, len, col, o) { return this.add(new T.CapsuleGeometry(r, len, 2, 7), x, y, z, col, o); },
    lump: function (x, y, z, rx, ry, rz, col, jag, det, o) { var g = new T.IcosahedronGeometry(1, det || 2), p = g.attributes.position, i, v = new T.Vector3(), se = x * 3.1 + z * 1.7; for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var a = Math.sin(v.x * 4.1 + se) * Math.sin(v.y * 5.3 + se * 2) * Math.sin(v.z * 4.7 - se) + .5 * Math.sin(v.x * 9 + v.y * 8 + se) * Math.sin(v.z * 10 - v.y * 5); v.multiplyScalar(1 + jag * a); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return this.add(g, x, y, z, col, Object.assign({ sx: rx, sy: ry, sz: rz }, o)); },
    geo: function (skin) {
      var g = new T.BufferGeometry(), f = function (a, n) { return new T.Float32BufferAttribute(a, n); }; g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aK', f(this.k, 2)); g.setIndex(this.i);
      if (skin) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.b, 4)); g.setAttribute('skinWeight', f(this.b.map(function (v, i) { return i % 4 ? 0 : 1; }), 4)); } return g;
    }
  };
  var CUBE = new T.BoxGeometry(1, 1, 1), BALL = new T.SphereGeometry(1, 14, 9), BALLM = new T.SphereGeometry(1, 10, 7), BALLS = new T.SphereGeometry(1, 7, 5);
  function soft(w, h, d, r) {   // a box with one bevel all around: catches the lamp like pressed tin
    var g = new T.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, i, A = [w / 2, h / 2, d / 2], v, c, l;
    for (i = 0; i < p.count; i++) { v = [p.getX(i), p.getY(i), p.getZ(i)].map(function (q, j) { return Math.abs(q) > A[j] * .9 ? q : Math.sign(q) * (A[j] - r); }); c = v.map(function (q, j) { return Math.max(-(A[j] - r), Math.min(A[j] - r, q)); }); var e = [v[0] - c[0], v[1] - c[1], v[2] - c[2]]; l = Math.hypot(e[0], e[1], e[2]) || 1; p.setXYZ(i, c[0] + e[0] / l * r, c[1] + e[1] / l * r, c[2] + e[2] / l * r); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); }
    return g;
  }
  var HEAD = 'varying vec3 vO;varying vec2 vK;\n', NOISE = [
    'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    // strips of newspaper: every cell has its own turn, its own edge, its own lines
    'vec3 strip(vec3 p){vec2 q=vec2(p.x+p.z*.7,p.y+p.z*.45)*1.25;vec2 c=floor(q);float b=9.;vec2 B=c;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=c+vec2(i,j);vec2 o=g+vec2(h3(vec3(g,1.)),h3(vec3(g,2.)));float a=h3(vec3(g,3.))*3.1;vec2 d=q-o;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;float l=max(abs(d.x)*.55,abs(d.y)*1.25);if(l<b){b=l;B=d;}}return vec3(B,b);}'].join('\n');
  function material(o) {
    var m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .5, metalness: 0, envMapIntensity: .55 }, o)); m.userData.warm = { value: 0 };
    m.onBeforeCompile = function (s) {
      s.uniforms.uWarm = m.userData.warm;
      s.vertexShader = 'attribute vec2 aK;' + HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vK=aK;');
      s.fragmentShader = HEAD + 'uniform float uWarm;\n' + NOISE + '\nfloat gH,gR;\n' + s.fragmentShader
        .replace('#include <color_fragment>', ['#include <color_fragment>', 'float k=vK.x;gH=0.;gR=.5;vec3 C=diffuseColor.rgb;',
          'if(k<.5){float b=ns(vO*vec3(34.,9.,34.));gH=b*.004+ns(vO*6.)*.01;gR=.42+.16*b;C*=.9+.2*b;}',
          'else if(k<1.5){float n=ns(vO*5.),f=ns(vO*24.);float chip=smoothstep(.79,.81,n*.62+f*.38);C=mix(C*(.9+.16*ns(vO*1.7)),vec3(.4,.38,.38),chip);gR=mix(.26+.2*f,.35,chip);gH=-chip*.012+ns(vO*2.6)*.02;}',
          'else if(k<2.5){vec3 q=strip(vO);float edge=smoothstep(.42,.6,q.z);float row=step(.35,fract(q.y*11.))*step(.2,h3(vec3(floor(q.x*16.),floor(q.y*11.),1.)));float bare=smoothstep(.5,.6,ns(vO*.9+7.));vec3 news=vec3(.8,.76,.66)*(1.-.5*row);C=mix(C*(.84+.3*ns(vO*3.)),news,bare*.8);gH=(1.-edge)*.05+ns(vO*7.)*.03;gR=.85;}',
          'else if(k<3.5){float a=ns(vO*vec3(40.,40.,40.)),b=ns(vO*1.3);C*=.5+.85*a;C=mix(C,C*vec3(1.35,1.12,.6),smoothstep(.5,.8,b)*.6);gH=a*.05;gR=.95;}',
          'else if(k<4.5){float g=ns(vec3(vO.x*.8,vO.y*9.,vO.z*9.)),l=ns(vec3(vO.x*3.,vO.y*40.,vO.z*40.));C*=.72+.35*g+.16*l;gH=l*.012;gR=.6;}',
          'else if(k<5.5){float a=ns(vO*13.),b=ns(vO*27.);C*=.35+.95*a+.25*b;gH=(a+b*.5)*.09;gR=1.;}',
          'diffuseColor.rgb=C;'].join('\n'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <normal_fragment_maps>', '{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec2 d=vec2(dFdx(gH),dFdy(gH));vec3 R1=cross(sy,normal),R2=cross(normal,sx);float D=dot(sx,R1);normal=normalize(abs(D)*normal-sign(D)*(d.x*R1+d.y*R2)*.8);}')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(vK.y+uWarm*vec3(1.,.72,.42));');
    };
    m.customProgramCacheKey = function () { return 'crumb'; }; return m;
  }
  return { T: T, Kit: Kit, rand: rand, material: material };
})(THREE);
