/* ?look=film: the same race at night in the rain. Drawing only, loaded before race3d.js and only for this look; road3d.js, scenery3d.js and live.js ask for it with `window.FILM3`.
   How it is cheap: all lamps of a circuit are added up ONCE into one small map of the ground (light(), 512 x 512). Every surface looks its light up there, so a hundred lamps cost one look.
   What shines in the wet road is one mesh of cards (glow): halo of each lamp, its long mirror on the ground, head lamps, tail lamps. No picture is drawn twice, no pass comes after it. */
var FILM3 = (function () {
  /* one place for the mood. Later ones get a line here and are chosen by F.mood; only the rainy night is built */
  var MOODS = { rain: { haze: '#30374f', sky: ['#454458', '#4a485c', '#383b52', '#1e2439', '#171c2f', '#111625', '#0b0f1b'], cloud: ['#1b2033', '#262c42'], amb: [.105, .125, .20], fog: .00052, lamp: [[1, .60, .25], [1, .66, .32], [1, .56, .22], [.62, .80, 1]], neon: ['#ff3f7a', '#35e0d0', '#ffb02e', '#5ab4ff', '#7dff8a'], falls: 520 } };
  var F = { mood: 'rain', on: true, pics: 0, twice: 0, waitMs: 0 }, M = function () { return MOODS[F.mood]; }, U = null, L = [], BOX = [-600, -700, 3200, 2600], SIZE = 512, X = {}, R = null;
  var PAINT = { '#fff2d6': 1, '#fffaf0': 1, '#ffd35a': 1, '#dd3f28': 1, '#2f7be0': 1, '#fffbe8': 1 }, WATER = { '#2f7f9c': 1, '#4fa9c4': 1, '#a9dfe8': 1, '#e9fbff': 1 }, GLOW = { '#ffe08a': 1, '#ffe9a8': 1 };
  var lin = function (h) { var c = new THREE.Color(h); return [c.r, c.g, c.b]; }, rnd = null;

  /* ---------- what a face is: 0 any, 1 asphalt, 2 paint on the road, 4 standing water, 5 a light ---------- */
  F.paint = function (f, y) { return PAINT[f] ? 2 : WATER[f] ? 4 : y > 1.2 && y < 1.75 ? 1 : 0; };
  F.kind = function (f, a, b, c) { if (!GLOW[f]) return 0; var s = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); L.push({ x: (a[0] + b[0] + c[0]) / 3, y: a[1], z: (a[2] + b[2] + c[2]) / 3, c: [1, .62, .27], i: Math.min(.4, s * .008), r: 70 }); return 5; };

  /* ---------- the light of the place ---------- */
  F.begin = function (S) { L = []; rnd = rng(71); return Object.assign({}, S, { sky: M().sky, cloud: M().cloud, disc: null, sun: [.16, 1, -.12] }); };   /* the only general light is the sky: what lies in shadow lies right under the thing */
  F.kit = function (k) {   /* houses near the road get a tube of light. Own dice: the place itself stays as it is */
    var o = k.o, house = k.house;
    k.house = function (x, z, a, w, d, h) { house.apply(k, arguments); if (k.away(x, z) > 520 || rnd() > .62) return; var f = M().neon[Math.floor(rnd() * 5)], c = lin(f), fr = { x: x, z: z, a: a }, y = h * .66; [-1, 1].forEach(function (e) { o.kind = 5; o.box(fr, -w * .34, w * .34, y, y + 6, e * (d / 2 + 2) - 1.5, e * (d / 2 + 2) + 1.5, f); o.kind = 0; var p = o.at(fr, 0, y, e * (d / 2 + 26)); L.push({ x: p[0], y: y, z: p[2], c: c, i: 1.3, r: 130, halo: 40 }); }); };
  };
  F.crowd = function (o, fr, w, dp, top) {   /* lamps under the roof of a stand */
    for (var i = 0; i < 4; i++) { var u = w * (i / 3 - .5) * .84, p = o.at(fr, u, top - 14, -6), q = o.at(fr, u, 0, dp * .45); o.kind = 5; o.box(fr, u - 6, u + 6, top - 19, top - 15, -9, -4, '#ffdca0'); o.kind = 0; L.push({ x: p[0], y: top - 16, z: p[2], c: [1, .80, .55], i: .5, r: 110, halo: 26 }); L.push({ x: q[0], y: 60, z: q[2], c: [1, .80, .55], i: 1.5, r: 95 }); }
  };
  F.lamps = function (k, tk) {   /* street lamps on both sides, as tall as the view of the road allows; where nothing may stand, a low one */
    var o = k.o, s = tk.seg, n = Math.round(tk.N / 2), i, C = M().lamp; for (i = 0; i < n; i++) for (var t = 0; t < 2; t++) {
      var arc = (i * 2 + .5) * s, sd = (i + t) % 2 ? 1 : -1, g = k.side(arc, sd * 104); if (lift3(tk, arc) > 1 || k.away(g.x, g.z) < 97 || !k.dry(g.x, g.z)) continue;
      var room = k.sky0(g.x, g.z, 0), h = Math.min(104, room * .92); if (h < 50) h = Math.min(17, h); if (h < 9) continue; var c = C[i % 4], fr = { x: g.x, z: g.z, a: g.a }, hx = lin('#26262e');
      if (h > 20) { o.box(fr, -1.6, 1.6, 0, h, -1.6, 1.6, '#4a4a58'); o.box(fr, -1.2, 1.2, h, h + 2.4, sd > 0 ? -30 : 0, sd > 0 ? 0 : 30, '#4a4a58'); var p = o.at(fr, 0, h, -sd * 28); o.kind = 5; o.box({ x: p[0], z: p[2], a: g.a }, -5, 5, h - 2.4, h, -7, 7, i % 4 === 3 ? '#cfe4ff' : '#ffcf8a'); o.kind = 0; L.push({ x: p[0], y: h, z: p[2], c: c, i: 2.6, r: 215, halo: 60, lamp: 1 }); }
      else { o.box(fr, -4, 4, 0, h * .6, -4, 4, '#4a4a58'); o.kind = 5; o.box(fr, -3.4, 3.4, h * .6, h, -3.4, 3.4, i % 4 === 3 ? '#cfe4ff' : '#ffcf8a'); o.kind = 0; L.push({ x: g.x, y: h, z: g.z, c: c, i: 2.0, r: 175, halo: 52, lamp: 1 }); }
      break; }
  };
  F.light = function (tk) {   /* add them all up; the fourth number says how wet the ground is: the road most */
    var n = SIZE, A = new Float32Array(n * n * 4), kx = n / BOX[2], kz = n / BOX[3], i, x, z; for (i = 3; i < A.length; i += 4) A[i] = .22;
    var each = function (px, pz, r, f) { var x0 = Math.max(0, Math.floor((px - r - BOX[0]) * kx)), x1 = Math.min(n - 1, Math.ceil((px + r - BOX[0]) * kx)), z0 = Math.max(0, Math.floor((pz - r - BOX[1]) * kz)), z1 = Math.min(n - 1, Math.ceil((pz + r - BOX[1]) * kz)); for (z = z0; z <= z1; z++) for (x = x0; x <= x1; x++) { var d = Math.hypot((x + .5) / kx + BOX[0] - px, (z + .5) / kz + BOX[1] - pz); if (d < r) f((z * n + x) * 4, d); } };
    L.forEach(function (l) { var r = l.r * 1.7, q = l.r * .42; each(l.x, l.z, r, function (k, d) { var e = 1 - d / r, v = l.i * e * e / (1 + d * d / (q * q)); A[k] += l.c[0] * v; A[k + 1] += l.c[1] * v; A[k + 2] += l.c[2] * v; }); });
    for (i = 0; i < tk.dense.length; i += 3) each(tk.dense[i][0], tk.dense[i][1], 150, function (k, d) { A[k + 3] = Math.max(A[k + 3], d < 84 ? 1 : 1 - .78 * (d - 84) / 66); });
    var H = new Uint16Array(A.length); for (i = 0; i < A.length; i++) H[i] = THREE.DataUtils.toHalfFloat(A[i]); if (X.lm) X.lm.dispose(); var t = X.lm = new THREE.DataTexture(H, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLm.value = t; F.n = L.length; cards();
  };
  function noise() {   /* one small picture of clouds in four sizes, made here, repeated everywhere */
    var n = 128, D = new Uint8Array(n * n * 4), r = rng(9), k, x, z; for (k = 0; k < 4; k++) { var g = [4, 8, 16, 64][k], V = []; for (x = 0; x < g * g; x++) V.push(r()); for (z = 0; z < n; z++) for (x = 0; x < n; x++) { var u = x / n * g, v = z / n * g, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); var G = function (i, j) { return V[(b + j) % g * g + (a + i) % g]; }; D[(z * n + x) * 4 + k] = 255 * ((G(0, 0) * (1 - p) + G(1, 0) * p) * (1 - q) + (G(0, 1) * (1 - p) + G(1, 1) * p) * q); } }
    var t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }

  /* ---------- surfaces ---------- */
  var HEAD = 'uniform sampler2D uLm,uNz;uniform vec4 uBox;uniform vec3 uAmb,uHaze;uniform float uFog,uTm;\nvec4 lampAt(vec2 p){return texture2D(uLm,(p-uBox.xy)/uBox.zw);}\nfloat pool(vec4 a,vec4 b){return smoothstep(.50,.66,a.x*.40+a.y*.35+b.x*.29);}\nfloat puddle(vec2 p){return pool(texture2D(uNz,p*.0021),texture2D(uNz,p*.021));}\nvec3 curve(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}\nvec3 damp(vec3 c,float d,vec3 l){float f=1.-exp(-pow(d*uFog,1.35));return mix(c,uHaze+l*.045,f);}\n';
  var LIT = [   /* after the paint is known: light, water film, haze. W place, K what it is */
    'vec3 W=vW;vec3 E=cameraPosition-W;float far=length(E);vec3 V=E/far;vec3 N=normalize(cross(dFdx(W),dFdy(W)));if(dot(N,V)<0.)N=-N;',
    'vec3 a=diffuseColor.rgb;float g=dot(a,vec3(.21,.72,.07));int K=int(vK+.5);vec4 l=lampAt(W.xz+N.xz*34.);vec3 lamp=l.rgb*(1.-.8*smoothstep(50.,240.,W.y));vec3 c;',
    'if(K==5){c=a*2.6+.22;}',
    'else if(K==2){c=a*(uAmb*1.5+lamp*.45+.58);}',   /* paint gives light back: it is read by itself, between two lamps too */
    'else if(N.y>.9){vec2 p=W.xz;float fine=clamp(1.-far/1500.,0.,1.);float fr=pow(1.-max(dot(N,V),0.),4.);vec4 n1=texture2D(uNz,p*.0021),n2=texture2D(uNz,p*.021);',
    ' if(K==4||W.y<-12.){vec2 q=texture2D(uNz,p*.004+vec2(uTm*.013,uTm*.008)).yz+texture2D(uNz,p*.011-vec2(uTm*.02,-uTm*.01)).yz-1.;c=a*uAmb*.16+uHaze*(.10+.9*fr)*(.8+q.x);vec3 m=lampAt(p-V.xz*90.+q*70.).rgb;c+=m*(.05+.5*fr)*smoothstep(-.05,.5,q.y);if(K==4)c=c*.6+vec3(.012,.026,.036);}',
    ' else{float w=l.a,pu=pool(n1,n2)*w;if(K==1){a=vec3(.93,.97,1.08)*(.030*pow(g/.165,2.2));a*=.55+.7*n1.z+.35*(n2.w-.5)*fine;pu*=.9;}else{a=mix(vec3(g),a,.62)*(.30+.40*n1.y+.22*n2.z*fine);}',
    '  a*=1.-.45*pu;c=a*(uAmb*2.+lamp*(K==1?2.1:1.25));',
    '  vec2 rip=vec2(0.);if(far<760.&&w>.5){vec2 q=p*.055,i=floor(q),f=fract(q)-.5;vec4 h=texture2D(uNz,(i+.5)*.1373);float t=fract(uTm*1.1+h.w*7.+h.y*3.),r=length(f-(h.xz-.5)*.5),z=(r-t*.42)*30.;rip=vec2(exp(-z*z)*(1.-t)*step(.42,h.w)*(1.-far/760.));}',
    '  vec3 sky=uHaze*(.55+.5*n2.y);c+=sky*(.20+1.3*fr)*w*(.30+.9*pu);vec3 m=lampAt(p-V.xz*80.+(n2.yz-.5)*46.).rgb;c+=m*(.014+.26*fr)*w*(.30+1.0*n2.w*fine+2.2*pu);c+=rip.x*(.02+lamp*.10)*(.4+pu);}}',
    'else{vec4 n1=texture2D(uNz,vec2(W.x+W.z,W.y)*.009);a=mix(vec3(g),a,.80)*(.42+.36*n1.z);float up=max(N.y,0.);c=a*(uAmb*(1.5+up)+lamp*(1.15+.35*up));float fr=pow(1.-abs(dot(N,V)),3.);c+=uHaze*fr*.22*(.3+up)+lamp*fr*.05;}',
    'c=damp(curve(c),far,l.rgb);diffuseColor.rgb=c;'].join('\n');
  F.world = function (m) {   /* every painted face of the place: land, road, arch, bridge, mills. m = the plain material */
    m.fog = false; m.onBeforeCompile = function (s) { Object.assign(s.uniforms, U); s.vertexShader = 'attribute vec2 aw;uniform float uTm,uUp;varying vec3 vW;varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=0.;if(aw.x>0.)transformed.y+=abs(sin(uTm*8.+aw.y))*10.*uUp+max(0.,sin(uTm*.9+aw.y*7.)-.9)*26.;else if(aw.x<0.){float k=-aw.x;transformed.y+=sin(uTm*5.+aw.y-k*.16)*k*.13;transformed.z+=sin(uTm*4.+aw.y-k*.12)*k*.3;}else vK=aw.y;\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vW;varying float vK;\n' + HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + LIT); }; m.customProgramCacheKey = function () { return 'film'; }; return m;
  };
  var CARV = 'varying vec3 vW,vN,vC;attribute vec3 color;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;gl_Position=projectionMatrix*viewMatrix*w;}';
  var CARF = ['varying vec3 vW,vN,vC;uniform float uHero,uMir;', HEAD, 'void main(){vec3 W=vW,E=cameraPosition-W;float far=length(E);vec3 V=E/far,N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),0.);vec4 l=lampAt(W.xz+N.xz*40.);vec3 a=vC;float g=dot(a,vec3(.21,.72,.07));',
    'if(uMir>0.){vec2 p=cameraPosition.xz+(W.xz-cameraPosition.xz)*cameraPosition.y/max(cameraPosition.y-W.y,1.);float n=texture2D(uNz,p*.02).z*.7+texture2D(uNz,p*.05).w*.5;gl_FragColor=vec4(a*(uAmb*2.+l.rgb+uHero*vec3(.55,.42,.28))*(.08+.26*puddle(p)+.16*n)*exp(min(W.y,0.)*.035),1.);return;',
    '}else{a=mix(vec3(g),a,mix(.86,1.12,uHero));a=max(a,0.);vec3 R=reflect(-V,N);float up=N.y*.5+.5;vec3 c=a*(uAmb*(1.2+1.6*up)+l.rgb*(.35+1.1*up));',
    ' vec3 k=normalize(V*.9+vec3(-V.z*.55,.95,V.x*.55));float kd=max(dot(N,k),0.);c+=a*kd*uHero*vec3(1.35,1.02,.66);c+=a*kd*(1.-uHero)*vec3(.16,.18,.22);',   /* my car carries its own warm light, the rivals only a trace of the sky's */
    ' float f=.05+.95*pow(1.-nv,5.);vec2 q=W.xz+R.xz/max(R.y+.25,.3)*55.;vec3 e=lampAt(q).rgb*smoothstep(-.1,.45,R.y);float st=smoothstep(.55,.95,texture2D(uNz,q*.006).z);c+=(uHaze*.9+e*(.7+2.*st))*f*1.2+e*st*.10;',
    ' vec3 h=normalize(k+V);c+=pow(max(dot(N,h),0.),70.)*(.25+uHero*vec3(1.2,.95,.65));c+=pow(1.-nv,3.)*(l.rgb*.30+mix(vec3(.10,.13,.20),vec3(.42,.27,.13),uHero));gl_FragColor=vec4(damp(curve(c),far*(1.-.5*uHero),l.rgb),1.);}', '#include <colorspace_fragment>', '}'].join('\n');
  function carMat(hero, mir) { var m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, U, { uHero: { value: hero }, uMir: { value: mir } }), vertexShader: CARV, fragmentShader: CARF, side: THREE.DoubleSide }); if (mir) { m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.depthFunc = THREE.GreaterDepth; } m.keep = true; return m; }   /* the mirror is my own car upside down, seen THROUGH the road: only where something lies before it */
  F.car = function (hero) { return hero ? X.hero : X.rival; };
  F.dress = function (c, hero) { var m = c.mir = new THREE.Mesh(c.P.far, hero ? X.mirHero : X.mirRival); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 3; R3.scene.add(m); c.hero = hero; };

  /* ---------- the cards of light ---------- */
  var N0 = 0, G0 = null, MAX = 700;
  var GV = 'attribute vec4 iP,iC,iD;uniform vec4 uBox;varying vec2 vU;varying vec3 vG;varying vec4 vC;void main(){vU=position.xy;vC=iC;vec3 e=cameraPosition,p=iP.xyz,w;float s=iP.w;' +
    'if(iC.a<.5){vec3 d=normalize(e-p);vec4 q=viewMatrix*vec4(p+d*min(14.,s*.4),1.);q.xy+=position.xy*s;vG=p;vC.rgb*=exp(-length(e-p)*.00035);gl_Position=projectionMatrix*q;return;}' +
    'if(iC.a<1.5){vec2 m=mix(e.xz,p.xz,(e.y-iD.y)/max(e.y+p.y-2.*iD.y,1.));vec2 r=e.xz-p.xz;float l=length(r);r/=max(l,1.);float D=distance(e,vec3(m.x,iD.y,m.y)),sn=clamp((e.y-iD.y)/D,.12,1.);float len=clamp(.075*D/sn,16.,210.)*iD.x,wd=(4.+.020*D)*s;w=vec3(m.x,iD.y+3.3,m.y);w.xz+=r*position.y*len+vec2(-r.y,r.x)*position.x*wd;vC.rgb*=exp(-D*.0005);}' +
    'else{float c=cos(iD.x),n=sin(iD.x);vec2 q=iC.a<2.5?vec2((position.y*.5+.5)*s,position.x*s*.46):position.yx*s*vec2(1.,.62);w=vec3(p.x+c*q.x-n*q.y,p.y+3.25,p.z+n*q.x+c*q.y);}vG=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
  var GF = 'varying vec2 vU;varying vec3 vG;varying vec4 vC;' + HEAD + 'void main(){float a;if(vC.a<.5){float r=length(vU);a=max(0.,exp(-r*r*7.)*.34+exp(-r*r*70.)*.9-.0004);}' +
    'else if(vC.a<1.5){float n=texture2D(uNz,vG.xz*.013).z,b=texture2D(uNz,vG.xz*.034+vec2(0.,uTm*.02)).w,w=lampAt(vG.xz).a;a=exp(-vU.x*vU.x*5.)*exp(-vU.y*vU.y*4.)*(1.-smoothstep(.8,1.,abs(vU.y)));a*=(.10+1.25*smoothstep(.40,.72,n*.55+b*.5)+.55*puddle(vG.xz))*w*w;}' +
    'else if(vC.a<2.5){float u=vU.y*.5+.5,v=abs(vU.x)/(.22+.78*u);a=smoothstep(1.,.25,v)*smoothstep(0.,.10,u)*pow(1.-u,1.5)*(.75+.5*texture2D(uNz,vG.xz*.02).z);}else{float r=dot(vU,vU);a=exp(-r*3.6)*(1.-smoothstep(.7,1.,r));}' +
    'gl_FragColor=vec4(vC.rgb*a,1.);}';
  function put(n, x, y, z, s, c, k, type, d0, d1) { var P = G0.attributes.iP.array, C = G0.attributes.iC.array, D = G0.attributes.iD.array, i = n * 4; if (n >= MAX) return n; P[i] = x; P[i + 1] = y; P[i + 2] = z; P[i + 3] = s; C[i] = c[0] * k; C[i + 1] = c[1] * k; C[i + 2] = c[2] * k; C[i + 3] = type; D[i] = d0 || 0; D[i + 1] = d1 || 0; return n + 1; }
  function cards() {   /* what stands still */
    if (X.glow && X.glow.parent) X.glow.parent.remove(X.glow); if (!G0) { G0 = new THREE.InstancedBufferGeometry(); G0.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); G0.setIndex([0, 1, 2, 0, 2, 3]); ['iP', 'iC', 'iD'].forEach(function (k) { G0.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage)); }); G0.keep = true; }
    var n = 0; L.forEach(function (l) { if (!l.halo || n > MAX - 130) return; n = put(n, l.x, l.y, l.z, l.halo, l.c, l.lamp ? .55 : .26, 0); n = put(n, l.x, Math.max(l.y, 64), l.z, l.lamp ? 1.5 : 2.2, l.c, l.lamp ? .36 : .24, 1, l.lamp ? 1.7 : 1.4, 0); }); N0 = n;
    F.fresh = true; X.glow = new THREE.Mesh(G0, X.glowM); X.glow.frustumCulled = false; X.glow.renderOrder = 5; R3.scene.add(X.glow);
  }
  F.smoke = function (c) { return /ffffff|fff6e6/.test(c || '#fff6e6') ? '#8d99ad' : /e6c98e/.test(c) ? '#77716c' : /^#(f1|ef)/.test(c) ? '#7f8a9e' : c; };
  F.spray = function (q, c, sp, dt, smoke) {   /* water thrown up by both rear wheels, red where the tail lamps stand in it */
    var C = Math.cos(q.a), S = Math.sin(q.a), v = Math.min(1, sp * 60); [-1, 1].forEach(function (d) { if (Math.random() > dt * 46 * v) return; var u = c.P.W[0] - 12, w = d * c.P.W[2]; smoke(q.x + C * u - S * w, q.y + 5, q.z + S * u + C * w, 1, { vx: -C * 70, vz: -S * 70, r: 3, g: 15, w: 9, c: Math.random() < .22 ? '#a0605c' : '#8f9bb0', d: .7 }); });
  };
  F.frame = function () {   /* before every picture: time, the lamps of the cars, their mirrors */
    U.uTm.value = CALM ? 1 : LIVE.t; U.uFog.value = F.fog * (1 - .62 * R3.whole); U.uUp.value = CALM ? 0 : LIVE.cheer; var n = N0, t3 = !$('#title').hidden; (R3.cars || []).forEach(function (c, i) {
      var v = UI.vis[i], on = c.g.visible && v && !v.gone, e = c.g.matrixWorld.elements, me = c.hero; c.mir.visible = on; if (!on) return; var a = -c.g.rotation.y, C = Math.cos(a), S = Math.sin(a), x = e[12], z = e[14], y = e[13] - 2.7, T = c.P.tail, w = c.P.tw * .75, br = c.brake.visible ? 1 : 0, big = c.g.scale.x;
      var m = c.mir.matrix; m.copy(c.g.matrixWorld); [1, 5, 9].forEach(function (k) { m.elements[k] *= -1; }); m.elements[13] = 2 * y + 2.4 - m.elements[13]; c.mir.matrixWorldNeedsUpdate = true;
      [-1, 1].forEach(function (d) { var X0 = x + (C * T - S * w * d) * big, Z0 = z + (S * T + C * w * d) * big; n = put(n, X0, y + 15, Z0, br ? 30 : 15, [1, .07, .03], br ? 1.1 : .8, 0); n = put(n, X0, y + 15, Z0, 1.1, [1, .06, .03], br ? .8 : .42, 1, br ? 1.3 : .9, y); });   /* red long mirrors behind every car */
      n = put(n, x + C * 34, y, z + S * 34, me ? 270 : 170, me ? [1, .74, .42] : [.75, .82, 1], me ? .36 : .11, 2, a); if (me) n = put(n, x, y, z, 104, [1, .62, .30], .13, 3, a);
    }); R3.signs.forEach(function (s) { if (s.idx == null || !s.m.visible) return; n = put(n, s.x, s.top * .72 || 60, s.z, (s.size || 74) * .95, [1, .30, .20], .30, 0); });
    ['iP', 'iC', 'iD'].forEach(function (k) { var A = G0.attributes[k]; A.updateRange.offset = N0 * 4; A.updateRange.count = F.fresh ? -1 : (n - N0) * 4; if (F.fresh) A.updateRange.offset = 0; A.needsUpdate = true; }); F.fresh = false; G0.instanceCount = n; F.cards = n; var S0 = F.stamp; F.pics++; if (S0 && S0 === LIVE.tick) F.twice++; F.stamp = LIVE.tick;
  };
  F.falls = function (w) {   /* rain: lines that fall in a box round the lens, calculated on the graphics chip, brighter near a lamp */
    var amount = { sun: .0, cloud: .45, fog: .4, storm: 1.5 }[w]; if (amount == null) amount = 1; if (w === 'snow' || !amount) return null; var n = Math.round(M().falls * amount * (isWide() ? 1 : .6)), P = new Float32Array(n * 6), r = rng(3); for (var i = 0; i < n; i++) { var a = r(), b = r(), c = r(); P.set([a, b, c, a, b + 2, c], i * 6); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); var m = new THREE.LineSegments(g, X.rainM); m.frustumCulled = false; m.renderOrder = 8; m.fall = function (cam) { var e = cam.matrixWorld.elements; X.rainM.uniforms.uC.value.set(cam.position.x - e[8] * 330, cam.position.y - e[9] * 200, cam.position.z - e[10] * 330); }; return m;
  };
  F.dust = function () { var m = new THREE.InstancedMesh(X.plane, X.puffM, 140); return m; };
  F.weather = function (w) { var c = lin(M().haze), k = w === 'fog' ? 1.7 : w === 'storm' ? 1.25 : 1; U.uHaze.value.set(c[0] * (w === 'fog' ? 1.5 : 1), c[1] * (w === 'fog' ? 1.5 : 1), c[2] * (w === 'fog' ? 1.5 : 1)); F.fog = M().fog * k; R3.r.setClearColor(U.uHaze.value); if (R3.fallW !== w || !R3.falls) { if (R3.falls && R3.falls.parent) { R3.falls.parent.remove(R3.falls); R3.falls.geometry.dispose(); } R3.falls = null; R3.fallW = w; if (!CALM) { R3.falls = w === 'snow' ? Sky3fall(w) : F.falls(w); if (R3.falls) R3.scene.add(R3.falls); } } };

  /* ---------- start and end ---------- */
  F.build = function (r) {   /* materials once for the whole race; every program is handed to the browser at once, side by side */
    R = r; var m = M(); r.debug.checkShaderErrors = /[?&]dev=1/.test(location.search); X = { plane: new THREE.PlaneGeometry(2, 2) }; X.plane.keep = true; G0 = null; U = { uLm: { value: null }, uNz: { value: X.nz = noise() }, uBox: { value: new THREE.Vector4().fromArray(BOX) }, uAmb: { value: new THREE.Vector3().fromArray(m.amb) }, uHaze: { value: new THREE.Color(m.haze) }, uFog: { value: m.fog }, uTm: { value: 0 }, uUp: { value: 0 } };
    R3.airM.color.set('#9fb0c8'); X.hero = carMat(1, 0); X.rival = carMat(0, 0); X.mirHero = carMat(1, 1); X.mirRival = carMat(0, 1);
    X.glowM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: GV, fragmentShader: GF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    X.puffM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU;varying vec3 vC,vP;void main(){vU=position.xy;vC=instanceColor;vec3 c=instanceMatrix[3].xyz;vP=c;float s=instanceMatrix[0][0]*1.9;vec4 q=viewMatrix*vec4(c,1.);q.xy+=position.xy*s;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 vU;varying vec3 vC,vP;' + HEAD + 'void main(){float r=dot(vU,vU);if(r>1.)discard;float n=texture2D(uNz,vU*.09+vP.xz*.01).z;vec3 l=lampAt(vP.xz).rgb;gl_FragColor=vec4(curve(vC*(uAmb*2.4+l*1.3+.12)),(1.-r)*(1.-r)*(.06+.42*n));\n#include <colorspace_fragment>\n}' });
    X.rainM = new THREE.ShaderMaterial({ uniforms: Object.assign({ uC: { value: new THREE.Vector3() } }, U), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform vec3 uC;uniform float uTm;uniform vec4 uBox;uniform sampler2D uLm;varying vec3 vC;void main(){vec3 p=position;float e=step(1.5,p.y);p.y-=e*2.;vec3 B=vec3(760.,420.,760.),v=vec3(-70.,-900.-300.*p.x,40.);vec3 w=mod(p*B+v*uTm-uC,B)-B*.5+uC;w-=v*.022*e;vec3 l=texture2D(uLm,(w.xz-uBox.xy)/uBox.zw).rgb;float d=distance(w,cameraPosition);vC=(vec3(.17,.20,.26)+l*.30)*smoothstep(40.,150.,d)*(1.-smoothstep(300.,640.,d))*(1.-.7*e);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}' });
    [X.glowM, X.puffM, X.rainM].forEach(function (e) { e.keep = true; }); F.t0 = 0; F.done = false;
  };
  F.warm = function (road) {   /* also the surfaces that appear only later (glass arch, ghost, corner line): none may be built in the middle of a race */
    if (F.t0) return; F.t0 = performance.now(); var S = R3.scene, g = X.warm = new THREE.Group(), geo = new Pile3({ ink: '#000', sun: '#fff' }); geo.tri([0, 0, 0], [1, 0, 0], [0, 0, 1], '#fff'); geo = geo.geo(); var t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    var B = function (o) { return new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o)); }; [F.world(B({ side: THREE.FrontSide })), F.world(B({ side: THREE.FrontSide, transparent: true })), F.world(B()), B({ transparent: true }), B({ transparent: true, side: THREE.FrontSide }), B({ fog: false }), B(), new THREE.MeshBasicMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ map: t, transparent: true })].forEach(function (m) { m.keep = true; g.add(new THREE.Mesh(geo, m)); });
    g.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, alphaTest: .4 }))); S.add(g); var hid = []; S.traverse(function (e) { if (!e.visible) { hid.push(e); e.visible = true; } }); R.compile(S, R3.camera); hid.forEach(function (e) { e.visible = false; }); S.remove(g); F.had = R.info.programs.length;
  };
  F.ready = function () {   /* ask without stopping anything (KHR_parallel_shader_compile); at the latest after 15 s the pictures begin */
    if (F.done) return true; if (performance.now() - F.t0 < 15000 && R.info.programs.some(function (p) { return !p.isReady(); })) return false; F.done = true; F.waitMs = Math.round(performance.now() - F.t0); return true;
  };
  F.end = function () { Object.keys(X).forEach(function (k) { if (X[k] && X[k].dispose) X[k].dispose(); }); if (X.warm) X.warm.traverse(function (e) { if (e.material) e.material.dispose(); }); if (G0) G0.dispose(); G0 = null; R = null; };
  return F;
})();
