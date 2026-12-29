// The coded people in the street: only with ?shot=1&fit=1 until they have passed. Joints, names, recorded steps and blows stay as they are; only the points of a body are others. No file to load.
(function(){const Q=new URLSearchParams(location.search),FG=window.STREETFIGS,B=window.STREETBODY;if(Q.get('fit')!=='1'||!window.STREETREAL||!FG||!B)return;
// Kai's lamp reaches a foe: from the side of the eye, on head and shoulders, weaker with the distance. Without it a foe stands dark before the lit haze (measured: 40 of 255 darker than the street behind him).
const G=window.STREETGLSL,was='r+=(s.b*.18+.010)*CO*hero*s.ao;',K=+(Q.get('lamp')||2.9);if(!G.FIGF.includes(was))throw Error('fit: text of street-real-glsl.js has changed');
G.FIGF=G.FIGF.replace(was,was+'{float up=smoothstep(.75,1.35,Q.y),nv=max(dot(s.n,normalize(V+vec3(0.,.30,0.)-normalize(cross(V,vec3(0.,1.,0.)))*.85)),0.);r+=(s.b*(.10+.90*nv)+.05*pow(nv,18.)*(1.-s.ro))*vec3(1.,.95,.86)*'+K.toFixed(2)+'*(1.-hero)*(1.-dim)*(.25+.75*up)*s.ao*mix(.30,1.,smoothstep(2.5,5.5,dist))*min(1.,30./(4.+dist*dist*.35));}');
const q=Math.min(innerWidth,innerHeight)<500?.62:1,KIN=FITPEOPLE.kinds;
for(const k of KIN)B['fit_'+k]=lib=>{const o=k==='guard'?Object.assign({},lib.T[k],{sw:.285,hw:.125,ua:.30,fa:.30}):lib.T[k],rig=lib.rigOf(o),g=[];lib.weapon(lib.hard(g),o,[0,1,2].map(i=>rig.W[i]+rig.a[i]*.075),rig.a,[1,0,0],rig);if(k==='guard')for(let i=0;i<g.length;i+=16)if(Math.abs(g[i+9]-.12)<1e-6&&g[i+6]===.42)g[i+9]=1.25;   // the pane one can look through (street-body-big.js)
 const p=FITPEOPLE.build(k,rig,q),v=new Float32Array(p.length+g.length);v.set(p);v.set(g,p.length);return Object.assign(STREETFAR(v),{o,rig});};
const who=FG.who;FG.who=(k,m)=>{let w=who(k,m);if(w==='scan_rusher')w=m&&m.two?'grunt':'rusher';return KIN.includes(w)?'fit_'+w:w;};
// made one by one while the title stands, never in the middle of a fight
const L=KIN.slice(),idle=window.requestIdleCallback||(f=>setTimeout(f,120)),next=()=>{const k=L.shift();if(k){STREETCAST.build('fit_'+k);idle(next);}};setTimeout(()=>idle(next),1200);})();
