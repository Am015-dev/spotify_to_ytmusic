/* PLACES: every circuit its own town, one big arrow board of worn sheet before each sharp turn and single lit arrows through the bends, a calm edge of the road. Pictures only: no collider, no number of the race. `?places=0` = without this file
   (20-track.js then draws its chains of arrows again). `?pls=` with some of the letters t (towns) b (boards) v (verge) switches single parts on, for comparing; `?nopass=N` leaves out one of the twelve passes on these surfaces: 2 noise and stains, 3 bumps, 4 rough and shiny, 5 dark corners, 6 shadows of boards and ledges, 11 haze on the town, 12 lamps of the boards. Needs 20-track.js. */
if (new URLSearchParams(location.search).get('places') !== '0' && FILM.track && FILM.track.tools) {
const TK = FILM.track, T = TK.tools, ON = new URLSearchParams(location.search).get('pls') || 'tbv', PASS = +new URLSearchParams(location.search).get('nopass') || 0, PL = FILM.places = { st: {}, world: null, fwd: null, back: null };
/* a town = few wall colours, how high it may grow, its roof, its windows (0 single, 1 bands, 2 tall between piers), its roof and shop colours. Low towns let the one landmark stand out */
const TOWN = {
  grand: { c: [0xe6cf9c, 0xb2563a, 0xa8bccb], cap: 150, win: [2, 2, 0], roof: 0x74706a, shop: 0xb02a20 },
  hafen: { c: [0x8f4530, 0x7a3a2a, 0xa8543a], cap: 30, win: [0], gable: .34, roof: 0x4d545c, shop: 0x2c5a86 },
  fraport: { c: [0xd6d8d4, 0xb4bcc0, 0xc9cdca], cap: 22, win: [1], roof: 0x8c9296, shop: 0xd9a521 },
  sky: { c: [0x7fb0c8, 0xdfe6e6, 0x4c86a4], cap: 230, win: [1, 2], roof: 0x6d7a84, shop: 0x2f7f9e },
  nord: { c: [0xf0dcae, 0xf0e8d4, 0xdcb880], cap: 19, win: [0], gable: .62, roof: 0xb04a2c, shop: 0x3c7a46 },
  sachs: { c: [0xe8b868, 0xc0623a, 0xe0d4b8], cap: 30, win: [0], gable: .55, roof: 0x54423a, shop: 0xb8641e } };
const hash = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, KC = new THREE.Color();

/* ---- one surface for walls, ledges, roofs and steel: large noise, fine noise, streaks that run down, worn edges. Everything in metres of the piece itself, so nothing swims ---- */
const GLSL = `const float P2=${PASS === 2 ? '0.' : '1.'},P5=${PASS === 5 ? '0.' : '1.'};
float plH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float plN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(plH(i),plH(i+vec2(1.,0.)),f.x),mix(plH(i+vec2(0.,1.)),plH(i+vec2(1.,1.)),f.x),f.y);}
float plS(vec2 p){return mix(.5,plN(p),P2);}
float plBox(vec2 d,vec2 w){vec2 q=smoothstep(w,-w,d);return q.x*q.y;}\n`;
const normalBit = PASS === 3 ? '' : `{vec3 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),t=cross(u,normal);float l=length(t);if(l>.2)normal=normalize(normal+t/l*plT.x+u*plT.y);}`;
/* the race's haze is thick (it must hide the end of the world): on houses only a good half of it, else brick turns grey at 150 m */
const haze = f => f.replace('#include <fog_fragment>', 'vec3 plC=gl_FragColor.rgb;\n#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,plC,.45);');
function wallMat() { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .8, metalness: 0, emissive: 0xffc873, emissiveIntensity: 0, fog: PASS !== 11 });
  m.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec4 plA;attribute vec3 plB;varying vec4 vPlA;varying vec3 vPlB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlA=plA;vPlB=plB;');
    sh.fragmentShader = 'varying vec4 vPlA;varying vec3 vPlB;\n' + GLSL + haze(sh.fragmentShader).replace('#include <color_fragment>', `#include <color_fragment>
      vec2 plT=vec2(0.);float plG=0.,plLit=0.,plRo=.82,plJ=0.,plSh=0.;
      if(vPlA.z>1.){ vec2 P=vPlA.xy;float W=vPlA.z,H=vPlA.w,sd=floor(vPlB.x*64.+.5)/64.,ty=floor(vPlB.y+.5);vec2 fw=max(fwidth(P),vec2(.004));float px=max(fw.x,fw.y);
        float shop=min(7.,H*.4);bool low=P.y<shop;vec2 cell=ty<.5?vec2(8.5,7.):ty<1.5?vec2(13.,8.):vec2(7.5,16.);
        float nx=max(1.,floor((W-2.)/cell.x+.35)),ny=max(1.,floor((H-shop-1.6)/cell.y+.35));vec2 org=vec2(1.,shop),sz=vec2((W-2.)/nx,(H-shop-1.6)/ny);if(low){org.y=.0;sz.y=shop;}
        vec2 g=(P-org)/sz,id=floor(g),q=(fract(g)-.5)*sz;                 // q: metres from the middle of the window
        vec2 e=low?vec2(sz.x*.42,shop*.33):ty<.5?vec2(sz.x*.29,sz.y*.33):ty<1.5?vec2(sz.x*.485,sz.y*.27):vec2(sz.x*.31,sz.y*.455);if(low)q.y+=shop*.09;
        float in01=step(0.,g.x)*step(g.x,nx)*step(0.,g.y)*(low?1.:step(g.y,ny));vec2 d=abs(q)-e,aw=fw*.75;float open=plBox(d,aw)*in01,r=plH(id+sd*91.+(low?7.:0.));
        /* the wall */
        vec3 c=diffuseColor.rgb;float big=plS(P*.09+sd*40.),mid=plS(P*.55+sd*17.),fine=plS(P*3.1)*smoothstep(.5,.1,px),run=plS(vec2(P.x*1.5+sd*9.,P.y*.07));
        vec2 b=P/vec2(3.,1.2);b.x+=.5*mod(floor(b.y),2.);vec2 bw=fwidth(b),bf=abs(fract(b+.5)-.5);float jv=1.-smoothstep(.1,.38,max(bw.x,bw.y)),j=max(1.-smoothstep(.014,.03+bw.x*1.3,bf.x),1.-smoothstep(.03,.06+bw.y*1.3,bf.y))*jv,bi=plH(floor(b));
        c*=(.90+.30*big)*(.92+.2*mid)*(1.-.12*fine)*(1.-.32*j)*(1.+(bi-.5)*.16*jv);plT+=vec2((bi-.5)*.2,(.5-fract(b.y))*.12)*jv;
        c=mix(c,c*vec3(.50,.45,.40),smoothstep(.52,.86,run)*(.5+.4*smoothstep(H*.45,H,P.y)));                       // rain streaks from the roof
        c*=mix(1.,mix(.68,1.,smoothstep(0.,9.,P.y))*mix(.60,1.,smoothstep(0.,2.6,H-P.y)),P5);                                    // street dirt below, shade below the roof edge
        /* below each window: a sill, its shadow, what the rain washed down from it */
        if(!low&&in01>.5){float under=-e.y-q.y,side=smoothstep(.5+aw.x,.5-aw.x,abs(q.x)-e.x);if(ty>.5&&ty<1.5)side=1.;float sill=smoothstep(-aw.y,aw.y,under)*smoothstep(.62+aw.y,.62-aw.y,under)*side;
          float sh=smoothstep(.62-aw.y,.62+aw.y,under)*smoothstep(1.7,.62,under)*side;c*=1.-.5*sh*P5;c=mix(c,c*vec3(.55,.48,.41),smoothstep(3.4,.6,under)*step(.6,under)*side*smoothstep(.35,.75,plN(vec2(P.x*2.6+sd*5.,id.y*3.)))*.8*P2);
          c=mix(c,vec3(.62,.59,.53)*(.8+.3*mid),sill);plT.y+=sill*.5;}
        if(ty>1.5&&!low){float pier=smoothstep(.9,.4,abs(abs(q.x)-sz.x*.5));c*=1.+.14*pier;plT.x+=sign(q.x)*.35*smoothstep(1.4,.9,abs(abs(q.x)-sz.x*.5))*smoothstep(.5,.9,abs(abs(q.x)-sz.x*.5));}
        /* the pane sits deep in the wall: frame, shade from above and from one side, sky that is mirrored, blinds in some */
        vec3 gl=mix(vec3(.018,.030,.045),vec3(.10,.17,.23),smoothstep(-e.y,e.y,q.y)*(.35+.65*r));gl=mix(gl,vec3(.20,.27,.31),smoothstep(.55,.75,plN(q*.22+r*20.))*.5);
        float blind=step(.62,r)*step(e.y*(1.-1.6*fract(r*7.3)),q.y);gl=mix(gl,vec3(.44,.40,.32)*(.86+.14*sin(q.y*16.)*smoothstep(.2,.05,px)),blind*.8);
        float mull=ty>.5&&ty<1.5?abs(fract(q.x/3.4+.5)-.5)*3.4:abs(q.x);float bar=max(smoothstep(.16+aw.x,.16-aw.x,mull),ty<.5?smoothstep(.13+aw.y,.13-aw.y,abs(q.y-e.y*.3)):0.);float fr=max(bar,1.-plBox(d+.30,aw));
        float shade=max(smoothstep(1.5,.9,e.y-q.y),smoothstep(1.,.55,e.x-q.x));vec3 frame=(ty<.5?vec3(.50,.48,.43):vec3(.13,.14,.15))*(.8+.3*mid);gl=mix(gl,frame,fr)*(1.-.72*shade*P5);
        if(low){float aws=smoothstep(shop*.62-fw.y,shop*.62+fw.y,P.y)*smoothstep(shop*.90+fw.y,shop*.90-fw.y,P.y);c*=.72;open*=1.-aws;}
        float gf=open*(1.-fr);plG=gf*(1.-blind);plLit=gf*step(.55,r);plJ=r-.5;plSh=shade;diffuseColor.rgb=mix(c,gl,open);plRo=mix(.74+.2*mid,mix(.42,.06,plG),open);plT*=1.-open;
      } else { diffuseColor.rgb=vec3(.20,.19,.18)*(.7+.6*plN(vec2(vPlB.x*9.)+vPlA.xy)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=' + (PASS === 4 ? '.7' : 'plRo') + ';').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normalBit).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=plLit;')
      .replace('#include <opaque_fragment>', `${PASS === 4 ? '' : `/* the pane mirrors the sky and a dark row of houses, each pane hangs a little differently */
      if(plG>.01){vec3 V=normalize(vViewPosition),R=inverseTransformDirection(reflect(-V,normalize(normal+vec3(plJ*.07,plJ*.05,0.))),viewMatrix);float F=.22+.78*pow(1.-clamp(dot(V,normal),0.,1.),4.),ro=.10+.10*plN(vec2(atan(R.x,R.z)*9.,3.));
        vec3 sky=mix(vec3(.62,.74,.86),vec3(.06,.22,.62),smoothstep(0.,.75,R.y));sky=mix(vec3(.10,.10,.11),sky,smoothstep(ro-.012,ro+.012,R.y));
        #if NUM_HEMI_LIGHTS > 0
        sky*=dot(hemisphereLights[0].skyColor,vec3(.33))*1.1;
        #endif
        outgoingLight=mix(outgoingLight,sky,plG*F*(1.-.6*plSh));}`}
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'plwall'; m.userData.tkFac = 1; return m; }
/* ledges, roofs, chimneys (instances) and the steel of the boards: kind 0 stone, 1 roof tiles, 2 steel */
function trimMat(steel) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: !!steel, roughness: .8, metalness: 0, fog: PASS !== 11 });
  m.onBeforeCompile = sh => { sh.vertexShader = (steel ? '' : 'attribute float plK;') + 'varying vec3 vPlP,vPlM;varying float vPlK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vPlM=normal;vPlP=position;vPlK=${steel ? '2.' : 'plK'};
      #ifdef USE_INSTANCING
      vPlP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+instanceMatrix[3].zzx*vec3(1.,0.,1.);
      #endif`);
    sh.fragmentShader = 'varying vec3 vPlP,vPlM;varying float vPlK;\n' + GLSL + haze(sh.fragmentShader).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 n=abs(vPlM);vec2 P=n.y>.75?vPlP.xz:n.x>n.z?vPlP.zy:vPlP.xy;float px=max(fwidth(P.x),fwidth(P.y)),big=plS(P*.16),mid=plS(P*.9),fine=plS(P*4.)*smoothstep(.4,.08,px),plRo=.85,plMe=0.;vec2 plT=vec2(0.);vec3 c=diffuseColor.rgb;
      c*=(.76+.36*big)*(.88+.2*mid)*(1.-.15*fine);
      if(vPlK>.5&&vPlK<1.5&&n.y>.2){vec2 q=vec2(n.x>n.z?vPlP.z:vPlP.x,vPlP.y)/vec2(1.5,1.1);q.x+=.5*mod(floor(q.y),2.);vec2 w=fwidth(q),f=fract(q);float v=1.-smoothstep(.12,.45,max(w.x,w.y)),i=plH(floor(q));c*=1.-.42*v*max(smoothstep(.75,1.,f.y),smoothstep(.1,0.,f.x))+(i-.5)*.34*v;c=mix(c,vec3(.13,.15,.07),smoothstep(.62,.85,big)*.45);plT=vec2((i-.5)*.2,(f.y-.5)*.5)*v;plRo=.7;}
      else if(vPlK<.5&&n.y<.75){c=mix(c,c*vec3(.45,.40,.35),smoothstep(.5,.8,plS(vec2(P.x*1.7,P.y*.12)))*.7);}
      else if(vPlK>1.5){float rust=P2*smoothstep(.56,.74,plN(P*.8)+.35*plN(P*5.)-.12);c=mix(c,vec3(.20,.075,.03)*(.7+.6*fine),rust);plRo=mix(.42,.92,rust);plMe=mix(.55,0.,rust);}
      diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=' + (PASS === 4 ? '.7' : 'plRo') + ';').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=plMe;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normalBit); };
  m.customProgramCacheKey = () => 'pltrim' + (steel ? 1 : 0); return m; }

/* ---- pieces as instances, one mesh for each piece and field of 900 m ---- */
const SHAPE = (() => { const bare = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }, prism = new THREE.BufferGeometry(), a = [-.5, 0, -.5], b = [.5, 0, -.5], c = [.5, 0, .5], d = [-.5, 0, .5], e = [0, 1, -.5], f = [0, 1, .5];   // ridge along z
  prism.setAttribute('position', new THREE.Float32BufferAttribute([d, f, e, d, e, a, c, b, e, c, e, f, d, c, f, b, a, e].flat(), 3)); prism.computeVertexNormals();
  return { box: bare(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0)), cyl: bare(new THREE.CylinderGeometry(.5, .5, 1, 14).translate(0, .5, 0)), prism }; })();
function Pieces() { const F = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V3(), s = V3(), up = V3(0, 1, 0);
  return { put(ty, x, y, z, w, h, d, col, k = 0, ry = 0) { const id = ty + Math.floor(x / 900) + ',' + Math.floor(z / 900); let L = F.get(id); if (!L) F.set(id, L = { ty, m: [], c: [], k: [] }); M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s.set(w, h, d)); L.m.push(...M.elements); KC.setHex(col); L.c.push(KC.r, KC.g, KC.b); L.k.push(k); },
    flush(root, mat) { let n = 0; for (const L of F.values()) { const g = SHAPE[L.ty].clone(), N = L.k.length, im = new THREE.InstancedMesh(g, mat, N); g.setAttribute('plK', new THREE.InstancedBufferAttribute(new Float32Array(L.k), 1)); im.instanceMatrix.array.set(L.m); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.c), 3); im.computeBoundingSphere(); im.computeBoundingBox(); im.name = 'pl-' + L.ty; im.receiveShadow = PASS !== 6; root.add(im); n += N * g.attributes.position.count / 3; } PL.st.pieces = F.size; PL.st.tris = Math.round(n); } }; }

/* ---- the town ---- */
function town(S, root) { const grid = new Map(), key = (x, z) => Math.floor(x / 46) + ',' + Math.floor(z / 46), K = Pieces(), wall = PL.wall || (PL.wall = wallMat()); let i = 0;
  for (const b of CITY) { if (b.hd < 2) continue; b.pn = i++; const r = hash(b.pn), v = hash(b.pn + .37); b.pk = Math.min(1, (b.rtCap || S.cap * (.55 + .45 * r)) / b.h); b.ph = b.h * b.pk; b.pc = S.c[Math.floor(v * S.c.length)]; b.pw = S.win[Math.floor(hash(b.pn + .71) * S.win.length)]; b.cyl = false; const k = key(b.x, b.z); (grid.get(k) || grid.set(k, []).get(k)).push(b); }
  const find = (x, z, e) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of grid.get(key(x + a * 46, z + c * 46)) || []) if (Math.abs(x - b.x) <= b.hw + e && Math.abs(z - b.z) <= b.hd + e) return b; return null; };
  WORLD.traverse(o => { const m = o.material, g = o.geometry; if (!m || Array.isArray(m) || o.isInstancedMesh || !g) return;
    /* neon edges and neon words of the night city: by day stripes of colour that belong to nothing */
    if (m.isMeshStandardMaterial && m.vertexColors && m.color.getHex() === 0x9a9a9a || m.isMeshBasicMaterial && m.map && g.type === 'BufferGeometry' && Math.abs(m.color.r - .9) < .001 && m.color.r === m.color.g) { o.visible = false; PL.st.off = (PL.st.off | 0) + 1; return; }
    if (m === MAT.roof && g.type === 'BufferGeometry') { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const b = p.getY(i) > 0 && find(p.getX(i), p.getZ(i), .1); if (b) p.setY(i, b.plOff || S.gable ? -60 : p.getY(i) * b.pk); } p.needsUpdate = true; return; }
    if (!m.userData.tkFac || m === wall) return; const p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal, N = p.count, A = new Float32Array(N * 4), B = new Float32Array(N * 3), C = new Float32Array(N * 3), single = o.userData.tkLm;
    const R = single && m.map ? m.map.repeat : { x: 1, y: 1 }; for (let i = 0; i < N; i++) { const flat = Math.abs(n.getY(i)) > .5, b = single ? null : find(p.getX(i), p.getZ(i), .1); if (!b && !single) { C.fill(.6, i * 3, i * 3 + 3); continue; }
      if (b && b.plOff) p.setY(i, -60); if (b) { const nx = Math.abs(n.getX(i)), nz = Math.abs(n.getZ(i)); if (!flat && nx > .1 && nz > .1) b.cyl = true; const w = b.cyl ? Math.PI * 2 * Math.min(b.hw, b.hd) : nx > .5 ? b.hd * 2 : b.hw * 2; if (p.getY(i) > 0) p.setY(i, p.getY(i) * b.pk); A.set([u.getX(i) * 24, u.getY(i) * 60 * b.pk, flat ? 0 : w, b.ph], i * 4); B.set([hash(b.pn + .11), b.pw, 0], i * 3); KC.setHex(b.pc); }
      else { const s = hash(o.id); A.set([u.getX(i) * R.x * 24, u.getY(i) * R.y * 60, flat ? 0 : R.x * 24, R.y * 60], i * 4); B.set([s, 2, 0], i * 3); KC.setHex(0xb4b8b8); }
      C.set([KC.r, KC.g, KC.b], i * 3); }
    p.needsUpdate = true; g.setAttribute('plA', new THREE.BufferAttribute(A, 4)); g.setAttribute('plB', new THREE.BufferAttribute(B, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeBoundingSphere(); g.boundingBox = null; o.material = wall; });
  for (const b of CITY) { if (b.pn == null || b.tkh || b.plOff || b.hd < 2) continue; const w = b.hw * 2, d = b.hd * 2, H = b.ph, near = nearestTrackDist(b.x, b.z, 170) < 170, r = n => hash(b.pn * 3.1 + n), stone = 0xa89f8e;
    if (b.cyl) { const D = Math.min(w, d); K.put('cyl', b.x, H - .8, b.z, D + 1.6, 1.8, D + 1.6, stone); if (near) K.put('cyl', b.x, H, b.z, D * .5, 5, D * .5, S.roof); continue; }
    if (S.gable) { const turn = w > d, a = turn ? d : w, l = turn ? w : d; K.put('prism', b.x, H - .1, b.z, a + 2.2, a * S.gable, l + 1.4, S.roof, 1, turn ? Math.PI / 2 : 0); if (near) { K.put('box', b.x, H - .7, b.z, w + 1, .9, d + 1, stone); K.put('box', b.x + (r(1) - .5) * w * .5, H, b.z + (r(2) - .5) * d * .5, 2, a * S.gable + 2.2, 2, 0x7a4a38); } }
    else { K.put('box', b.x, H - 1, b.z, w + 1.7, 2, d + 1.7, stone); if (H > 40 && r(4) < .6) { K.put('box', b.x, H + 1, b.z, w * .66, 9, d * .66, b.pc); K.put('box', b.x, H + 9.4, b.z, w * .66 + 1.2, 1.2, d * .66 + 1.2, stone); }
      if (near) { K.put('box', b.x + (r(1) - .5) * w * .5, H + 1, b.z + (r(2) - .5) * d * .5, w * .3, 4.4, d * .26, S.roof); for (let k = 0; k < 2; k++) K.put('box', b.x + (r(5 + k) - .5) * w * .7, H + 1, b.z + (r(7 + k) - .5) * d * .7, 2.6, 2, 3.4, 0x8d9296, 2); } }
    if (near) { const f = Math.min(7, H * .4); K.put('box', b.x, f - .5, b.z, w + 1.3, .9, d + 1.3, stone); K.put('box', b.x, f * .66, b.z, w + 3, .35, d + 3, S.shop); if (H > 60) K.put('box', b.x, f + (H - f) * .5, b.z, w + 1, 1.1, d + 1, stone); } }
  K.flush(root, PL.trim || (PL.trim = trimMat())); TK.fac = [wall]; PL.st.houses = i; }

/* ---- the arrow board: four sheets on a steel frame, screwed on, bent, scratched, rust below the screws, three hooded lamps ---- */
function sheetPic() { if (PL.sheet) return PL.sheet; const W = 1024, H = 448, [c, g] = cv(W, H), [cr, r] = cv(W, H), rnd = mul(82), sp = (ctx, x, y, a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, a, b, rnd() * 3, 0, 7); ctx.fill(); };
  g.fillStyle = '#17191d'; g.fillRect(0, 0, W, H); r.fillStyle = 'rgb(0,120,0)'; r.fillRect(0, 0, W, H);   // rough = green, metal = blue
  for (let i = 0; i < 500; i++) sp(g, rnd() * W, rnd() * H, 20 + rnd() * 70, 10 + rnd() * 40, `rgba(${rnd() < .5 ? '70,72,76' : '4,4,6'},.05)`);
  for (let k = 0; k < 3; k++) { const x = 96 + k * 296; g.fillStyle = '#ffbe0a'; g.beginPath(); for (const [a, b] of [[0, 48], [120, 48], [250, 224], [120, 400], [0, 400], [130, 224]]) g.lineTo(x + a, b); g.fill(); }
  g.strokeStyle = '#c98a00'; g.lineWidth = 12; g.strokeRect(14, 14, W - 28, H - 28);
  for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * H, l = 10 + rnd() * 90, a = (rnd() - .5) * .5; g.strokeStyle = `rgba(${rnd() < .5 ? '165,168,172' : '12,12,14'},${.1 + rnd() * .3})`; g.lineWidth = .6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  const chip = (x, y, q) => { sp(g, x, y, q * 1.25, q, '#5b2a14'); sp(g, x, y, q * .85, q * .6, '#8e9196'); sp(r, x, y, q * 1.25, q, 'rgb(0,225,0)'); sp(r, x, y, q * .85, q * .6, 'rgb(0,80,220)'); };
  for (let k = 0; k <= 4; k++) for (let i = 0; i < 16; i++) chip(k * W / 4 + (rnd() - .5) * 14, rnd() * H, 1.5 + rnd() * 6); for (let i = 0; i < 90; i++) chip(rnd() * W, rnd() < .5 ? rnd() * 14 : H - rnd() * 14, 2 + rnd() * 8);
  for (let k = 0; k < 4; k++) { const x0 = k * W / 4; for (const x of [x0 + 22, x0 + W / 4 - 22]) for (const y of [26, H / 2, H - 26]) { const l = 50 + rnd() * 120, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(112,48,18,.85)'); q.addColorStop(1, 'rgba(112,48,18,0)'); g.fillStyle = q; g.fillRect(x - 4 - rnd() * 4, y, 7 + rnd() * 8, l); sp(g, x, y, 9, 9, '#2a2420'); sp(g, x - 2, y - 2, 6, 6, '#a5a8ac'); sp(r, x, y, 9, 9, 'rgb(0,90,200)'); }
    g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(x0 - 2, 0, 4, H); }
  const mud = g.createLinearGradient(0, H, 0, H - 130); mud.addColorStop(0, 'rgba(96,80,60,.45)'); mud.addColorStop(1, 'rgba(96,80,60,0)'); g.fillStyle = mud; g.fillRect(0, H - 130, W, 130);
  /* only the arrows are lit from inside, not the dark sheet: rows of lamps behind yellow glass */
  const [cl, l] = cv(W, H); l.fillStyle = '#000'; l.fillRect(0, 0, W, H); for (let k = 0; k < 3; k++) { const x = 96 + k * 296; l.fillStyle = '#ffae12'; l.beginPath(); for (const [a, b] of [[0, 48], [120, 48], [250, 224], [120, 400], [0, 400], [130, 224]]) l.lineTo(x + a, b); l.fill(); } l.fillStyle = 'rgba(0,0,0,.55)'; for (let y = 48; y < 400; y += 44) l.fillRect(0, y, W, 5);
  const t = tex(c, false), n = tex(cr, false, false), li = tex(cl, false); for (const q of [t, n, li]) { KEEP_TEX.add(q); KEEP_TEX.add(q.source); }
  return PL.sheet = new THREE.MeshStandardMaterial({ map: t, roughnessMap: PASS === 4 ? null : n, metalnessMap: PASS === 4 ? null : n, roughness: PASS === 4 ? .7 : 1, metalness: PASS === 4 ? 0 : 1, emissive: 0xffffff, emissiveMap: li, emissiveIntensity: PASS === 12 ? 0 : 2.6 }); }
function boards(root) { const open = T.isOpen(), L = TF.L, BW = 26, BH = 11; PL.list = [];
  /* what can stand before a board: everything of the track but the town */
  const solid = [], ray = new THREE.Raycaster(); WORLD.updateMatrixWorld(true); WORLD.traverse(o => { if (o.isMesh && o.visible && !/air|^pl-/.test(o.name) && ![].concat(o.material)[0].transparent && !(o.geometry.attributes.position.count > 30000)) solid.push(o); });
  const seen = (s0, sg, q, y) => { const f = frameAt(TF, s0 - sg * 105, mkF()), t = f.t.clone().multiplyScalar(sg).setY(0).normalize(), e = V3().copy(f.p).addScaledVector(t, -11); e.y += 6.5; const v = V3(q.x, q.y + y, q.z).sub(e), a = v.dot(t); if (a < 40 || Math.abs(v.x * t.z - v.z * t.x) / a > .34) return false; ray.set(e, v.clone().normalize()); ray.far = v.length() - 9; return !ray.intersectObjects(solid, false).length; };
  for (const back of [0, 1]) { const steel = [], sheets = [], glow = [], group = new THREE.Group(); group.name = back ? 'pl-boards-back' : 'pl-boards'; const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); KC.setHex(hex); const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([KC.r, KC.g, KC.b], i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    for (const c of T.corners()) { if (c.k < 1 / (open ? 150 : 135) || c.turn < 45) continue; const sg = back ? -1 : 1, s0 = back ? c.b : c.a, dir = c.dir * sg, sd = -c.dir;
      /* on the outer side, where the turn begins: near enough to be read 2 s before, still close to the middle of the picture. It looks at the driver and its inner edge stays behind the wall */
      const eye = V3().copy(frameAt(TF, s0 - sg * 115, mkF()).p), look = frameAt(TF, s0 - sg * 60, mkF()).t.clone().multiplyScalar(sg).setY(0).normalize(); let best = null;
      for (let k = -10; k < Math.min(c.b - c.a, 120); k += 5) { const s = s0 + sg * k; if (!T.sideFree(s, sd, 14)) continue; const e = V3().setFromMatrixPosition(T.at(s, sd * HALF)), w = e.clone().sub(eye).setY(0).normalize(), rt = frameAt(TF, s, mkF()).r, lean = Math.abs(w.z * rt.x - w.x * rt.z), q = V3().setFromMatrixPosition(T.at(s, sd * (HALF + (open ? 3 : 1.5) + BW / 2 * lean + 3)));
        const v = q.clone().sub(eye).setY(0), ahead = v.dot(look), off = Math.abs(v.x * look.z - v.z * look.x); if (ahead < 70 || nearestTrackDist(q.x, q.z, HALF + 20) < HALF + 3) continue; const sc = off * 1.1 + ahead * .8; if (!best || sc < best.sc) best = { sc, s, q, off }; }
      const over = !best || !seen(s0, sg, best.q, (open ? 3.4 : T.wallTop() + .9) + BH / 2);   /* no free ground (short cut, water, crossing), or something stands before it 2 s ahead: it hangs over the road */ let hy = 0; if (over) for (const [d, y] of [[8, 17], [30, 17], [8, 27], [30, 27], [-15, 17], [-15, 27]]) { const s = s0 + sg * d; best = { s, q: V3().copy(frameAt(TF, s, mkF()).p), off: 0 }; if (seen(s0, sg, best.q, y + BH / 2)) { hy = y; break; } }
      if (over && !hy) { PL.list.push({ from: Math.round(s0), back, none: 1 }); continue; }   /* in a tunnel or behind the game's own short cut sign: none, instead of half a board */
      const q = best.q, yaw = Math.atan2(eye.x - q.x, eye.z - q.z), y0 = over ? hy : open ? 3.4 : T.wallTop() + .9, M = new THREE.Matrix4().makeRotationY(yaw).setPosition(q), foot = Math.min(60, q.y - T.groundY(q.x, q.z, q.y)) + 1, add = (w, h, d, x, y, z, hex, rx = 0, rz = 0) => steel.push(paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z).applyMatrix4(M), hex));
      if (over) add(HALF * 2 + 6, 1, 1.2, 0, y0 + BH / 2, -1.2, 0x4c5258); for (const x of over ? [-HALF - 2.4, HALF + 2.4] : [-8.5, 8.5]) { for (const z of [-.95, -.45]) add(.9, y0 + BH + foot, .12, x, (y0 + BH - foot) / 2, z, 0x4c5258); add(.14, y0 + BH + foot, .5, x, (y0 + BH - foot) / 2, -.7, 0x3c4146); if (!over) add(.34, 13, .34, x, y0 + 1, -4.6, 0x4c5258, .62); }
      for (const y of [.5, BH / 2, BH - .5]) add(BW + .5, .45, .3, 0, y0 + y, -.28, 0x565d63); for (const x of [-BW / 2 - .12, BW / 2 + .12]) add(.26, BH + .5, .42, x, y0 + BH / 2, -.02, 0x30343a); for (const y of [-.12, BH + .12]) add(BW + .5, .26, .42, 0, y0 + y, -.02, 0x30343a);
      const r = n => hash(best.s * .13 + n); for (let k = 0; k < 4; k++) { const g = new THREE.PlaneGeometry(BW / 4 - .07, BH - .06, 4, 4), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const cx = Math.abs(p.getX(i)) / (BW / 8), cy = p.getY(i) / (BH / 2), dent = r(k) < .5 ? Math.exp(-((p.getX(i) - r(k + 5)) ** 2 + (p.getY(i) + 1.6) ** 2) * .7) * .3 : 0, curl = cy < -.9 && cx > .9 && r(k + 9) < .5 ? .5 : 0; p.setZ(i, curl - dent); let U = (k + u.getX(i)) / 4; u.setX(i, dir > 0 ? U : 1 - U); } g.computeVertexNormals();
        sheets.push(g.toNonIndexed().rotateX((r(k + 2) - .5) * .03).translate((k - 1.5) * BW / 4, y0 + BH / 2, .06 + r(k + 3) * .06).applyMatrix4(M)); }
      for (const x of PASS === 12 ? [] : [-8.6, 0, 8.6]) { add(.13, .13, 2.1, x, y0 + BH + .75, .9, 0x3c4146, -.18); add(1.7, .5, .8, x, y0 + BH + .95, 2, 0x2b2f34, .5); glow.push(paint(new THREE.BoxGeometry(1.4, .1, .55).rotateX(.5).translate(x, y0 + BH + .68, 1.86).applyMatrix4(M), 0xffffff)); }
      /* houses that would hide a part of it sink (picture only) */
      for (const b of CITY) { const vx = q.x - eye.x, vz = q.z - eye.z, t = Math.max(0, Math.min(1, ((b.x - eye.x) * vx + (b.z - eye.z) * vz) / (vx * vx + vz * vz))); if (Math.hypot(b.x - eye.x - vx * t, b.z - eye.z - vz * t) < BW / 2 * t + Math.max(b.hw, b.hd) + 2) b.plOff = 1; }
      PL.list.push({ s: Math.round(best.s), over, turn: Math.round(c.turn), dir, back, from: Math.round(s0), off: Math.round(best.off), at: [q.x, q.y + y0 + BH / 2, q.z] }); }
    /* through the bend itself: single lit arrows on the outer wall, far enough apart to be counted (a judge on 29 Dec: with the large board alone nobody knew the way inside the turn) */
    for (const c of T.corners()) { const sg = back ? -1 : 1, dir = c.dir * sg, sd = -c.dir, w = 5, h = 6.4, step = c.k > 1 / 135 ? 24 : 36; if (FILM.rview && c.k > (open ? 1 / 200 : 1 / 150)) continue; /* 39-race-view.js has its own arrows there: one row, not two */ for (let s = c.a + 6; s <= c.b + 4; s += step) { if (!T.sideFree(s, sd, 6)) continue; const q = V3().setFromMatrixPosition(T.at(s, sd * (HALF + (open ? 4 : 3.4)))), e = frameAt(TF, s - sg * 70, mkF()).p; if (nearestTrackDist(q.x, q.z, HALF + 20) < HALF + 1) continue;
      const y0 = (open ? 1.4 : T.wallTop() + 1.2), M = new THREE.Matrix4().makeRotationY(Math.atan2(e.x - q.x, e.z - q.z)).setPosition(q), add = (a, b, d, x, y, z, hex) => steel.push(paint(new THREE.BoxGeometry(a, b, d).translate(x, y, z).applyMatrix4(M), hex)); add(w + .4, h + .4, .22, 0, y0 + h / 2, -.16, 0x30343a); add(.5, y0 + 5, .3, 0, (y0 - 5) / 2, -.4, 0x4c5258);
      const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) { const U = .062 + u.getX(i) * .31; u.setXY(i, dir > 0 ? U : .434 - U, .04 + u.getY(i) * .92); } sheets.push(g.toNonIndexed().translate(0, y0 + h / 2, 0).applyMatrix4(M)); PL.st.arrows = (PL.st.arrows | 0) + 1; } }
    const mesh = (gs, m, name) => { if (!gs.length) return; const o = new THREE.Mesh(mergeGeometries(gs), m); o.name = name; o.receiveShadow = true; group.add(o); };
    mesh(steel, PL.steel || (PL.steel = trimMat(1)), (PASS === 6 ? 'pl-' : 'tk-pl-') + 'steel'); mesh(sheets, sheetPic(), (PASS === 6 ? 'pl-' : 'tk-pl-') + 'sheet'); mesh(glow, PL.glow || (PL.glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), vertexColors: true, toneMapped: false })), 'tk-pl-lamp');
    root.add(PL[back ? 'back' : 'fwd'] = group); }
  PL.half = BW / 2; PL.st.boards = PL.list.length; }

/* ---- the edge: a calm wall of toy bricks, own colour for each circuit, one course in the circuit's own bright colour; red and white is left for the bends ---- */
const WALL = { grand: '#d9cba8', hafen: '#a85a40', fraport: '#c9ced0', sky: '#8fb4c8', nord: '#8fa870', sachs: '#dfa75c', akro: '#d8bd90', synt: '#e4dcc8', kifi: '#cf9f94', pana: '#dcd2bc' };
function vergePic(id, col) { PL.walls = PL.walls || {}; if (PL.walls[id]) return PL.walls[id]; const [c, g] = cv(1024, 128), r = mul(12), H = 32; g.fillStyle = WALL[id.replace('-top', '')] || '#d9cba8'; g.fillRect(0, 0, 1024, 128);
  for (let y = 0; y < 4; y++) for (let x = -1; x < 16; x++) { const X = x * 64 + y % 2 * 32, Y = y * H; if (col && y === 1) { g.fillStyle = col; g.fillRect(X, Y, 64, H); } g.fillStyle = `rgba(${r() < .5 ? '40,30,20' : '255,250,235'},${r() * .16})`; g.fillRect(X, Y, 64, H); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X + 2, Y + 2, 61, 2); g.fillStyle = 'rgba(20,14,10,.5)'; g.fillRect(X, Y, 2, H); g.fillRect(X, Y + H - 2, 64, 2); }
  for (let i = 0; i < 40; i++) { const x = r() * 1024, l = 20 + r() * 60, q = g.createLinearGradient(0, 4, 0, 4 + l); q.addColorStop(0, `rgba(48,40,32,${.05 + r() * .12})`); q.addColorStop(1, 'rgba(48,40,32,0)'); g.fillStyle = q; g.fillRect(x, 4, 2 + r() * 8, l); }
  const q = g.createLinearGradient(0, 128, 0, 84); q.addColorStop(0, `rgba(34,28,22,${col ? .5 : .1})`); q.addColorStop(1, 'rgba(34,28,22,0)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 128); const t = tex(c); KEEP_TEX.add(t); KEEP_TEX.add(t.source); return PL.walls[id] = t; }

function dressPlaces() { if (!WORLD || !TK.g || TK.g.parent !== WORLD || PL.world === WORLD) return; const t0 = performance.now(); PL.world = WORLD; PL.st = {}; PL.fwd = PL.back = null; const root = PL.g = new THREE.Group(); root.name = 'pl';
  if (ON.includes('b')) boards(root); if (ON.includes('t') && TOWN[TRK.id]) town(TOWN[TRK.id], root); if (ON.includes('v') && !T.isOpen()) { MAT.wall.map = vergePic(TRK.id, TK.set.wall[0]); MAT.wall.roughness = .5; MAT.wall.needsUpdate = true; if (MAT.cap) { MAT.cap.color.set(0xc4beb0); MAT.cap.map = vergePic(TRK.id + '-top', null); MAT.cap.needsUpdate = true; } }
  WORLD.add(root); PL.st.ms = Math.round(performance.now() - t0); face(); }
/* by day: lamps are warm and pale, the red balls of light on the masts are out, the gates of light are amber like everything that gives speed (they were pink and cyan) */
for (const c of UW_GC) c.set('#ffb52a');
function lamps() { const day = MOOD.lamps <= .3; WORLD.traverse(o => { if (o.isSprite && o.material.map === GLOW) o.visible = !day; if (o.material === MAT.lampHead && !o.userData.plWarm && o.geometry.attributes.color) { o.userData.plWarm = 1; const a = o.geometry.attributes.color; for (let i = 0; i < a.count; i++) { const m = Math.max(a.getX(i), a.getY(i), a.getZ(i)); a.setXYZ(i, m, m * .86, m * .62); } a.needsUpdate = true; } }); }
const face = () => { if (WORLD) lamps(); if (PL.fwd) PL.fwd.visible = !(PL.back.visible = !!(TD && TD.rev)); };
/* phone: the button for the thing picked up was an empty pink ring while the thing is being drawn */
{ const st = document.createElement('style'); st.textContent = '#tF{border-color:#ffd12c;color:#ffd12c}body:not([data-mode=roam]) #tF:empty:not([style*="url("])::before{content:"?";font-size:24px}'; document.head.append(st); }
loadTrack = (f => function () { const r = f.apply(this, arguments); try { dressPlaces(); } catch (e) { console.error('film places', e); } return r; })(loadTrack);
startRace = (f => function () { const r = f.apply(this, arguments); face(); return r; })(startRace);
/* shapes made here go with the track; the two walls of pictures and the surfaces stay for the next one */
disposeWorld = (f => function () { if (PL.g && PL.g.parent) { PL.g.parent.remove(PL.g); PL.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); }); } PL.world = null; return f.apply(this, arguments); })(disposeWorld);
dressPlaces();
}
