/* Nebula Aces film look: a blast is one body of fire and smoke, not cards. A ball, looked through step by step (22 steps on the phone, 44 on the laptop) in a cloud of numbers worked out once (48 x 48 x 48).
   film-act.js gives the rows (place, size, age, seed), at most three at a time; ?vol=0 shows the rags of before. A picture of any moment can be asked for: nothing is kept from one to the next. */
(X => { 'use strict'; if (!X || !X.on || !X.opt('vol')) return;
  const N = 48, MAX = 3; let noise = null, pool = null, fire = null;
  // 12 moments of a burst worked out by blender/fire.py (32 x 32 x 32 points: smoke, heat), one above the other in one box; without them (?fire=0, an old browser) the cloud of numbers alone makes the shape
  if (window.XWFIRE && X.opt('fire') && typeof DecompressionStream === 'function') new Response(new Blob([Uint8Array.from(atob(window.XWFIRE), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(b => { const t = new THREE.Data3DTexture(new Uint8Array(b), 32, 32, 384); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; fire = t; }).catch(() => 0);
  function cloud() { const d = new Uint8Array(N * N * N * 2), h = (x, y, z, k) => { let a = Math.imul(x * 73 + y * 179 + z * 283 + k * 37 | 0, 0x9e3779b1); a = Math.imul(a ^ a >>> 15, 0x85ebca6b); return ((a ^ a >>> 13) >>> 0) / 4294967296; };
    const G = [4, 8, 16, 32].map((f, k) => { const a = new Float32Array(f * f * f); for (let i = 0; i < a.length; i++) a[i] = h(i % f, Math.floor(i / f) % f, Math.floor(i / f / f), k); return [f, a]; });
    const at = ([f, a], x, y, z) => { x *= f / N; y *= f / N; z *= f / N; const X0 = Math.floor(x), Y0 = Math.floor(y), Z0 = Math.floor(z), s = q => q * q * (3 - 2 * q), u = s(x - X0), v = s(y - Y0), w = s(z - Z0), g = (i, j, k) => a[((Z0 + k) % f * f + (Y0 + j) % f) * f + (X0 + i) % f], m = (p, q, t) => p + (q - p) * t; return m(m(m(g(0, 0, 0), g(1, 0, 0), u), m(g(0, 1, 0), g(1, 1, 0), u), v), m(m(g(0, 0, 1), g(1, 0, 1), u), m(g(0, 1, 1), g(1, 1, 1), u), v), w); };
    for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(G[0], x, y, z), b = at(G[1], x, y, z), c = at(G[2], x, y, z), e = at(G[3], x, y, z), bil = q => Math.abs(q * 2 - 1); d[i++] = 255 * Math.min(1, .42 * a + .28 * (1 - bil(b)) + .18 * (1 - bil(c)) + .12 * e); d[i++] = 255 * Math.min(1, .5 * bil(b) + .32 * bil(c) + .18 * bil(e)); }
    const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
  function build() { noise = cloud(); const g = new THREE.IcosahedronGeometry(1.03, 3); pool = Array.from({ length: MAX }, () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: Object.assign({ STEPS: V3.post ? 44 : 22 }, fire ? { FIRE: 1, SOFT: 'smoothstep(0.,.35,end-t)' } : { SOFT: '1.' }), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { fi: { value: fire }, fk: { value: 0 }, n: { value: noise }, age: { value: 0 }, off: { value: new THREE.Vector3() }, hu: { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, sun: { value: new THREE.Vector3(0, 1, 0) }, pw: { value: 1 } },
      vertexShader: 'varying vec3 vP,vC;void main(){vP=position;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp sampler3D;uniform sampler3D n;uniform float age,pw;
        #ifdef FIRE
        uniform sampler3D fi;uniform float fk;vec2 at(vec3 u,float f){return texture(fi,vec3(u.xy,(clamp(u.z*32.,.5,31.5)+f*32.)/384.)).rg;}
        /* between two moments */vec2 burst(vec3 p){vec3 u=p*.58+.5;float f=floor(fk);return mix(at(u,f),at(u,min(f+1.,11.)),fk-f);}
        #endif
        uniform vec3 off,sun;uniform mat4 hu[2];varying vec3 vP,vC;
        // how much stands at p: a ball that swells and is torn by the cloud, hollow and in rags as it ages
        float R(){return .16+.50*(1.-exp(-4.2*age));}
        
        #ifdef FIRE
        /* the simulated body, torn by the cloud of numbers: soot in its folds, fire where it broke open */
        vec2 den(vec3 p){float a=texture(n,p*.55+off).r;vec3 g=vec3(a,texture(n,p*.7+off.yzx).g,texture(n,p*.7+off.zxy).r)-.45;vec2 v=burst(p+g*.34);if(v.x<.015)return vec2(0.);float b=texture(n,p*1.5+a*.12+off).r,c=texture(n,p*3.4+off.zxy).g;
          float d=(v.x-.20)*1.7+(a-.50)*2.6+(b-.50)*2.3-(c-.35)*.9-smoothstep(.55,1.9,age)*2.2-smoothstep(.30,.92,length(p)+(texture(n,normalize(p+.001)*.23+off.zxy).r-.5)*1.5)*2.8;/* the rim follows large folds, never the ball it is drawn in */return vec2(clamp(d*1.25,0.,1.),clamp(v.y*.95-.16+(b-.5)*3.4+(.4-c)*1.1-smoothstep(.12,.75,length(p))*min(1.,age*2.2)*1.1,0.,1.));}/* the outside is soot first */
        float thin(vec3 p){return clamp(burst(p).x*1.4-.2-smoothstep(.7,1.9,age)*.9,0.,1.);}
        #else
        vec2 den(vec3 p){float r=length(p),rr=R()*(.42+1.25*smoothstep(.32,.68,texture(n,p/max(r,.05)*.13+off.zxy).r));rr=min(rr,.80);/* lobes: never a ball */vec3 q=p/(.35+rr)*.40+off;float a=texture(n,q).r,b=texture(n,q*2.7+a*.12+vec3(0.,-age*.05,0.)).r,c=texture(n,q*6.1).g;float w=(a-.50)*4.6+(b-.50)*2.6;float d=(rr-r)/rr*1.05+w-(c-.35)*.9-smoothstep(.18,1.45,age)*2.9;d-=smoothstep(.45,.95,r)*2.2;
          return vec2(clamp(d*1.9,0.,1.),clamp(.92-r/rr*.85+(b-.5)*3.6+(.4-c)*.9,0.,1.));}
        /* towards the star: the same body with one look into the cloud instead of four */float thin(vec3 p){float r=length(p),rr=R()*1.05;return clamp(((rr-r)/rr*1.05+(texture(n,p/(.35+rr)*.40+off).r-.5)*6.-smoothstep(.18,1.45,age)*2.9)*1.25,0.,1.);}
        #endif
        void main(){vec3 d=normalize(vP-vC);float b=dot(vC,d),c=dot(vC,vC)-1.,h=b*b-c-.20;if(h<=0.)discard;h=sqrt(h);float t0=max(0.,-b-h),t1=-b+h,st=(t1-t0)/float(STEPS),t=t0+st*(.43+.14*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
          
          #ifdef FIRE
          float cool=exp(-age*2.7);
          /* another hull in the way: the look ends there, and the cloud thins out before it */for(int i=0;i<2;i++){vec3 o=(hu[i]*vec4(vC,1.)).xyz,e=mat3(hu[i])*d;float A=dot(e,e),B=dot(o,e),Q=B*B-A*(dot(o,o)-1.);if(A>0.&&Q>0.){float q=(-B-sqrt(Q))/A;if(q>0.)t1=min(t1,q);}}if(t1<=t0)discard;float end=t1;st=(t1-t0)/float(STEPS);t=t0+st*.5;
          #else
          float cool=exp(-age*3.3);
          #endif
          float T=1.;vec3 C=vec3(0.);
          for(int i=0;i<STEPS;i++){vec3 p=vC+d*t;vec2 v=den(p);if(v.x>.01){float s=v.x*.5+.8*thin(p+sun*.26),lit=exp(-s*3.4);float e=max(0.,v.y*v.y*cool*1.35-.085);/* heat: white, yellow, orange, dark red, then only smoke */
              vec3 fire=vec3(1.,.30,.045)*e*2.1+vec3(1.,.62,.22)*pow(e,2.6)*3.6+vec3(.55,.05,.01)*smoothstep(.05,.30,e)*.5;vec3 soot=mix(vec3(.018,.018,.021),vec3(.058,.057,.060),v.y*.6);vec3 col=soot*(vec3(1.,.93,.86)*lit*4.6+vec3(.07,.12,.25)*(1.-.5*s))+fire*pw;
              float k=1.-exp(-v.x*st*11.*SOFT);C+=T*k*col;T*=1.-k;if(T<.05)break;}t+=st;}
          float a=1.-T;gl_FragColor=vec4(C/max(a,.001),1.);
          #include <colorspace_fragment>
          gl_FragColor=vec4(gl_FragColor.rgb*a,a);}` })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.userData.nogrey = 1; V3.scene.add(m); return m; }); }
  // the two nearest hulls that still stand, as long flat balls in the measure of the cloud
  const HM = new THREE.Matrix4(); function hulls(out, m, q) { const L = []; for (const id in V3.ships) { const o = V3.ships[id]; if (id === q.id || !o.visible) continue; const U = o.userData, r = U.half * U.mdl.scale.x / (U.mk0 || U.mdl.scale.x), d = Math.hypot(o.position.x - q.at[0], o.position.z - q.at[2]); if (d < q.R + r) L.push([d, o, r]); } L.sort((a, b) => a[0] - b[0]);
    out.forEach((M, i) => { const h = L[i]; if (!h) { M.makeScale(0, 0, 0); return; } HM.makeRotationY(h[1].rotation.y).scale(new THREE.Vector3(h[2], h[2] * .3, h[2] * .62)).setPosition(h[1].position.x, 3.7, h[1].position.z); M.copy(HM).invert().multiply(m.matrixWorld); }); }
  X.blast = { draw(L) { if (!pool) { if (!L.length) return; build(); } if (pool[0].parent !== V3.scene) for (const m of pool) V3.scene.add(m); L.sort((a, b) => a.g - b.g); for (let i = 0; i < MAX; i++) { const m = pool[i], q = L[i]; if (!(m.visible = !!q)) continue; const u = m.material.uniforms; m.position.set(q.at[0], q.at[1], q.at[2]); m.scale.setScalar(q.R); m.rotation.set(q.seed % 7, q.seed % 5, 0); m.updateMatrixWorld(); hulls(u.hu.value, m, q); u.age.value = q.g; u.fk.value = Math.min(10.99, 11 * Math.pow(1 - Math.exp(-2.3 * q.g), .77)); u.off.value.set(q.seed * .371 % 1, q.seed * .617 % 1, q.seed * .193 % 1); u.pw.value = V3.post ? (fire ? .34 : .5) : .6; u.sun.value.copy(V3.key.position).sub(V3.key.target.position).normalize().applyQuaternion(m.quaternion.clone().invert()); }
    /* it lights what stands round it for as long as it burns */if (L[0]) { let b = L[0], bk = 0; for (const q of L) { const k = q.R * Math.exp(-q.g * 2.6) * Math.min(1, q.g * 14 + .2); if (k > bk) { bk = k; b = q; } } const F = V3.flashL, I = bk * 330; if (F && F.intensity < I) { F.intensity = I; F.color.setRGB(1, .50, .20); F.position.set(b.at[0], b.at[1] + b.R * .35, b.at[2]); } } }, LIFE: 1.95 };
})(window.XWF);
