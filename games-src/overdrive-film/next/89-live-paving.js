/* LIVE PAVING: the ground beside the road in one style, that of the bricks. `?cityoff=paving` / `?cityoff=studs` = without
   PAVING  slabs along both kerbs and before every shop front, joined to one another. They are drawn into the ground itself, so they lie on every slope and nothing flickers:
           a small map (R = pavement here, G = which way its slabs run) of 256 m round me, drawn from the roads and the table of 89-live-shops.js, anew every 40 m of way
   STUDS   near me the lawn is green plates with studs; far away, where a stud is smaller than a point, it stays the scan of 87-scans.js. No loose blades: they were a second style beside brick trees */
if (FILM.city && FILM.city.turfU) {
  const off = (new URLSearchParams(location.search).get('cityoff') || '').split(','), use = k => !off.includes(k), PV = FILM.city.paving = { err: null, n: 0, ms: 0 }, C = THREE.ShaderChunk, U = FILM.city.turfU;
  const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('live paving: a shader has changed: ' + a.slice(0, 60)); return s.replace(a, () => b); };
  if (use('studs')) C.normal_fragment_maps = swap(C.normal_fragment_maps, '#ifdef LC_TURF\n    f=0.;', `#ifdef LC_TURF
    f=0.;
    { /* plates of 16 x 16 studs, .36 m from stud to stud: the studs of my car. Far away the studs end, the plates stay: a smooth hill behind studs was a second style */ float nr=smoothstep(.9,.35,px); if(nr>.01){ vec2 u=p/.36,i=floor(u),e=fract(u)-.5,pl=floor(i/16.); float d=length(e),w=max(px/.36,.02),h=fmH(pl+3.),far=smoothstep(.55,.2,w),top=smoothstep(.31+w,.31-w,d)*far;
        vec3 g=mix(vec3(.040,.120,.030),vec3(.066,.158,.038),h); g*=.86+.28*fmN(p*.9); g=mix(g,vec3(.085,.085,.040),.40*smoothstep(.58,.80,fmN(p*.42+57.)*.75+sm*.25)*(1.-.6*top));
        g*=1.-.42*smoothstep(.13+w,.0,abs(d-.36))*(1.-top)*far; g*=1.+.10*top; vec2 jn=min(fract(u/16.),1.-fract(u/16.))*16.; g*=1.-.55*smoothstep(.07+w,.0,min(jn.x,jn.y))*smoothstep(2.4,.4,w);
        t=mix(t,g/max(studs,.01),nr); float rim=smoothstep(.10+w,.0,abs(d-.30)); normal=normalize(normal+(viewMatrix*vec4(e.x/max(d,.01),0.,e.y/max(d,.01),0.)).xyz*rim*.55*nr*far); } }`);
  if (use('paving')) {
    const N = 512, SIZE = 256, K = N / SIZE, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: false }), tex = new THREE.CanvasTexture(c); c.width = c.height = N; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.flipY = false; if (typeof KEEP_TEX !== 'undefined') KEEP_TEX.add(tex);
    U.tLCw = { value: tex }; U.uLCw = { value: new THREE.Vector3(1e6, 1e6, 1 / SIZE) };
    C.fog_pars_fragment += '\n#ifdef LC_TURF\nuniform sampler2D tLCw; uniform vec3 uLCw;\n#endif';
    C.normal_fragment_maps += `
#ifdef LC_TURF
{ vec3 W=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz; vec2 p=W.xz,m=(p-uLCw.xy)*uLCw.z;
  if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){ float px=max(length(dFdx(p)),length(dFdy(p))),on=texture2D(tLCw,m).r; float a=smoothstep(.5-min(.4,.06+px*.6),.5+min(.4,.06+px*.6),on);
    if(a>.01){ vec4 k=texelFetch(tLCw,ivec2(m*${N}.),0); float an=floor(k.g/max(k.r,.02)*32.+.5)*.0981748; vec2 t=vec2(sin(an),cos(an)),q=vec2(dot(p,vec2(t.y,-t.x)),dot(p,t)),s=vec2(1.05,1.6),u=q/s; u.y+=.5*mod(floor(u.x),2.);
      vec2 i=floor(u),e=min(fract(u),1.-fract(u))*s; float d=min(e.x,e.y),nr=smoothstep(.40,.08,px),h=fmH(i),gr=texture2D(tLCa,p/2.1).r-.502;
      vec3 c=mix(vec3(.205,.196,.182),vec3(.300,.288,.262),mix(.5,h,nr)); c=mix(c,vec3(.235,.165,.125),step(.93,fmH(i+17.))*.6*nr); c*=(.84+.32*fmN(p*.37))*(1.+1.3*gr*nr); c*=1.-.30*smoothstep(.60,.78,fmN(p*1.3+5.)*.7+fmN(p*4.1)*.3);
      float jo=smoothstep(.035+px,.0,d)*nr; c*=1.-.62*jo; c=mix(c,vec3(.070,.095,.030),jo*step(.6,fmN(p*.7+40.))*.7); /* moss in some joints */
      float edge=smoothstep(.84,.76,on); c=mix(c,vec3(.40,.385,.35)*(.85+.3*fmN(p*2.)),edge); /* a pale stone rim to the lawn */
      diffuseColor.rgb=mix(diffuseColor.rgb,c,a); roughnessFactor=mix(roughnessFactor,.80+.12*h,a);
      vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec2 o=(fract(u)-.5)*2.; vec2 tl=vec2(smoothstep(.10,.0,e.x)*sign(o.x),smoothstep(.10,.0,e.y)*sign(o.y))*.30+(vec2(fmH(i+5.),fmH(i+8.))-.5)*.05; vec2 wd=vec2(t.y,-t.x)*tl.x+t*tl.y; normal=normalize(mix(normal,normalize(normalize(vNormal)*(gl_FrontFacing?1.:-1.)+(viewMatrix*vec4(wd.x,0.,wd.y,0.)).xyz*nr),a)); } } }
#endif`;
    /* which way the slabs run: 32 steps of half a turn, so that the pattern of a bend jumps seldom */ /* the edge is a slope in four layers, 1.2 m wide: a hard one showed the half metre steps of the map */ let V = 255, E = 0; const LAY = [[64, .9], [128, .5], [192, .1], [255, -.3]]; const tint = (dx, dz) => { let a = Math.atan2(dx, dz); a = (a % Math.PI + Math.PI) % Math.PI; return `rgb(${V},${Math.round(Math.round(a / Math.PI * 32) / 32 * V)},0)`; };
    let X0 = 0, Z0 = 0; const X = x => (x - X0) * K, Z = z => (z - Z0) * K, line = (a, b, w) => { g.strokeStyle = tint(b[0] - a[0], b[1] - a[1]); g.lineWidth = (w + E * 2) * K; g.beginPath(); g.moveTo(X(a[0]), Z(a[1])); g.lineTo(X(b[0]), Z(b[1])); g.stroke(); };
    const draw = () => { const t0 = performance.now(), cx = RO.x + Math.sin(RO.h) * 70, cz = RO.z + Math.cos(RO.h) * 70, H = SIZE / 2 + 20; X0 = cx - SIZE / 2; Z0 = cz - SIZE / 2; PV.x = RO.x; PV.z = RO.z; PV.h = RO.h; PV.n = 0; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); for (const [v, e] of LAY) { V = v; E = e; g.lineCap = 'round';
      const roads = new Set(); for (let a = Math.floor((cx - H) / 64); a <= Math.floor((cx + H) / 64); a++) for (let b = Math.floor((cz - H) / 64); b <= Math.floor((cz + H) / 64); b++) { const L = CITY_G.get(a * 100000 + b) || []; for (let j = 0; j < L.length; j += 2) { const S = CITY_S[L[j]], p = S.pts[L[j + 1]], q = S.pts[L[j + 1] + 1]; if (q && Math.hypot(q.x - p.x, q.z - p.z) < 40) { line([p.x, p.z], [q.x, q.z], S.r.w + 5.6 /* the tall walls stand 3 m from the road: behind the pavement, not on it */); PV.n++; } } if (FILL_G) for (const r of FILL_G.get(a * 100000 + b) || []) roads.add(r); }
      for (const r of roads) { line([r.x0, r.z0], [r.x1, r.z1], r.w + 5); PV.n++; }
      /* before a shop: as deep as to the kerb, up to 14 m; behind that a strip and a way to the door */ g.lineCap = 'butt'; for (const [x, z, h] of FILM.city.shops && FILM.city.shops.AT || []) { if (Math.abs(x - cx) > H || Math.abs(z - cz) > H) continue; const nx = Math.sin(h), nz = Math.cos(h); let gap = 0; for (; gap < 34; gap += 1) { const px = x + nx * gap, pz = z + nz * gap, q = cityAt(px, pz), f = fillAt(px, pz); if (q && q.d < q.road.w / 2 + 2 || f && f.d < f.r.w / 2 + 1.5) break; }
        const deep = gap <= 14 ? gap + 1 : 5, to = d => [x + nx * d, z + nz * d]; g.strokeStyle = tint(nz, -nx); const bar = (a, b, w, o = 0) => { const A = to(a), B = to(b); g.lineWidth = (w + E * 2) * K; g.beginPath(); g.moveTo(X(A[0] - nz * o), Z(A[1] + nx * o)); g.lineTo(X(B[0] - nz * o), Z(B[1] + nx * o)); g.stroke(); }; bar(-2, deep, 9); if (deep < gap) bar(deep, gap + 1, 2.6); PV.n++; } }
      tex.needsUpdate = true; U.uLCw.value.set(X0, Z0, 1 / SIZE); PV.ms = Math.max(PV.ms, performance.now() - t0); }; PV.draw = draw;
    composer.render = (f => function () { try { if (state === 'roam' && RO.on && CID === 'fra' && (PV.x === undefined || Math.hypot(RO.x - PV.x, RO.z - PV.z) > 40 || Math.abs(angDiff(RO.h, PV.h)) > .8)) draw(); } catch (e) { if (!PV.err) { PV.err = String(e && e.stack || e); console.error('film 89-live-paving', e); } } return f.apply(this, arguments); })(composer.render);
  }
}
