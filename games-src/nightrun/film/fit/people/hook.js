// The coded people in the street: only with ?shot=1&fit=1 until they have passed. Joints, names, recorded steps and blows stay as they are; only the points of a body are others. No file to load.
(function(){const Q=new URLSearchParams(location.search),FG=window.STREETFIGS,B=window.STREETBODY;if(Q.get('fit')!=='1'||!window.STREETREAL||!FG||!B)return;
const q=Math.min(innerWidth,innerHeight)<500?.62:1,KIN=FITPEOPLE.kinds;
for(const k of KIN)B['fit_'+k]=lib=>{const o=lib.T[k],rig=lib.rigOf(o),g=[];lib.weapon(lib.hard(g),o,[0,1,2].map(i=>rig.W[i]+rig.a[i]*.075),rig.a,[1,0,0],rig);const p=FITPEOPLE.build(k,rig,q),v=new Float32Array(p.length+g.length);v.set(p);v.set(g,p.length);return Object.assign(STREETFAR(v),{o,rig});};
const who=FG.who;FG.who=(k,m)=>{let w=who(k,m);if(w==='scan_rusher')w=m&&m.two?'grunt':'rusher';return KIN.includes(w)?'fit_'+w:w;};})();
