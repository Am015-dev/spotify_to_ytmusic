// The scanned people of the street (free library, MIT: data/LICENSE-people-library.txt), made by scan/convert.py. Only with ?shot=1; ?scan=0 = the sculpted men as before.
//   The data lies in scan/ beside the page and is loaded while the title shows; until all of a man is there, the old man stands in his place (STREETFIGS.who).
//   A point: p n | u v - 40+stuff (0 skin 1 cloth 2 shoe 3 eye 4 leather 5 glove 6 nylon 7 hair 8 hard) | third bone, -, bone, bone | share of the first two, share of the third. Two pictures: colour, its fourth number under 1 = a line of light; slope x, slope y, gloss.
(function(){
const Q=new URLSearchParams(location.search),GS=window.STREETGLSL,FG=window.STREETFIGS;if(!window.STREETREAL||Q.get('scan')==='0')return;
const MEN={rusher:'runner',kai:'kai'},DIR=new URL('scan/',location.href).href,B=window.STREETBODY,SC=window.STREETSCAN={want:Object.keys(MEN),ready:{},failed:''};
const cut=(t,a,b)=>{if(!t.includes(a))throw Error('scan: text of another street file has changed: '+a);return t.replace(a,()=>b);};
let V=cut(GS.FIGV,'vec4 h=vec4(p,1);','if(A.a>39.){int e=int(B.x+.5)*3;r0=mix(r0,BN[e],C.y);r1=mix(r1,BN[e+1],C.y);r2=mix(r2,BN[e+2],C.y);}vec4 h=vec4(p,1);');
// the skin, eyes and hair of fit/skin/skin-glsl.js; both parts of a man lie in one picture: head left, body right; the card has straightened its colours already (skE turns that back)
const SKT_=(()=>{let t=SCANSKIN.GLSL,i=t.indexOf('float skHairAt('),j=t.indexOf('Sk skBody('),k=t.indexOf('Sk skCard(');const at=(s,m)=>s.replace(/texture(Lod)?\(([CM]),((?:[^(),]|\([^()]*\))+)/g,(_,l,c,u)=>(c==='C'?'skE':'')+'texture'+(l||'')+'('+c+','+m(u));return 'vec4 skEtexture(sampler2D C,vec2 u){vec4 c=texture(C,u);return vec4(pow(c.rgb,vec3(1./2.2)),c.a);}vec4 skEtextureLod(sampler2D C,vec2 u,float l){vec4 c=textureLod(C,u,l);return vec4(pow(c.rgb,vec3(1./2.2)),c.a);}\n'+t.slice(0,i)+at(t.slice(i,j),u=>'('+u+')*vec2(.5,1.)')+at(t.slice(j,k),u=>'('+u+')*vec2(.5,1.)+vec2(.5,0.)')+t.slice(k);})();
let F=cut(GS.FIGF,'void body(){',(Math.min(innerWidth,innerHeight)<500?'\n#define SKLOW\n':'')+SKT_+`uniform sampler2D SCC,SCN;
// Kai's lamp reaches a foe, as in fit/people/hook.js: without it he stands dark before the lit haze
vec3 reach(vec3 b,vec3 n,float ro,vec3 V,float dist){float up=smoothstep(.75,1.35,Q.y),nv=max(dot(n,normalize(V+vec3(0.,.30,0.)-normalize(cross(V,vec3(0.,1.,0.)))*.85)),0.);return (b*(.10+.90*nv)+.05*pow(nv,18.)*(1.-ro))*vec3(1.,.95,.86)*`+(+(Q.get('lamp')||8.5)).toFixed(2)+`*(1.-hero)*(1.-dim)*(.25+.75*up)*mix(.30,1.,smoothstep(2.5,5.5,dist))*min(1.,30./(4.+dist*dist*.35));}
// every lamp of the street on skin, eye and hair (skLamp), with the same shadows and reach as lit()
vec3 skinLit(Sk s,vec3 P,vec3 G,vec3 V){SkL a=skL0();float k=dot(G,KD);gS=k>-.12?shadow(P,G):0.;gS*=mix(1.,.13,smoothstep(-2.,-9.,P.z));skLamp(s,V,KD,KC,gS,0.,a);gF=FR.w>.01?fireSh(P,G):1.;
 for(int i=0;i<${GS.NL};i++){vec3 l=LP[i].xyz-P;float d2=dot(l,l),rc=rch(LP[i].w,d2);if(rc<.002)continue;l/=sqrt(d2);float w=LP[i].w/(d2+.6)*rc;if(FR.w>.01){vec3 q=LP[i].xyz-FR.xyz;if(dot(q,q)<.2)w=LP[i].w*1.35*gF/(d2+5.)*rch(34.,d2);else if(LP[i].z<-7.&&LP[i].w>40.)w*=smoothstep(-3.5,-7.,P.z);}skLamp(s,V,l,LC[i]*w,1.,1.,a);}
 for(int i=0;i<${GS.NF};i++){if(FP[i].w<=0.)continue;vec3 l=FP[i].xyz-P;float d2=dot(l,l),rc=max(0.,1.-d2/(1.5+FP[i].w*.22));if(rc<=0.)continue;l/=sqrt(d2);skLamp(s,V,l,FC[i]*FP[i].w/(d2+.35)*rc*rc,1.,0.,a);}
 vec3 sky=mix(CO,vec3(dot(CO,vec3(.3,.5,.2))),.45),g=gL(P.x,P.z,2.5)*.22*exp(-max(P.y,0.)*.55);return skSum(s,V,a,sky*.52+.05,g+sky*.18+.04,env(P,reflect(-V,s.w),s.cr),env(P,reflect(-V,s.n),s.ro));}
void scan(){int k=int(col.a-39.5);vec2 uv=col.xy;vec3 V=normalize(eye-P),n=normalize(N),c=texture(SCC,uv).rgb;float li=(1.-texture(SCC,uv).a)/.6;vec3 r;vec2 hu=vec2(fract(uv.x*2.),uv.y);bool face=uv.x<.5;vec4 m=texture(SCN,uv);float dist=length(eye-P),gl=m.b;
 // the frame of his picture on him, from the slopes
 vec3 a=dFdx(P),b=dFdy(P),x=cross(b,n),y=cross(n,a);vec2 ua=dFdx(uv),ub=dFdy(uv);vec3 T3=x*ua.x+y*ub.x,B3=x*ua.y+y*ub.y;float iv=inversesqrt(max(max(dot(T3,T3),dot(B3,B3)),1e-20));vec2 sl=(m.xy*2.-1.)*vec2(1.,-1.);
 vec3 g=on(3.)?normalize(n*sqrt(max(.05,1.-dot(sl,sl)))+(T3*sl.x+B3*sl.y)*iv*1.4):n;
 vec3 rn=normalize(cross(dFdx(Q),dFdy(Q)));mat2x3 M=frame(n,P,Q,rn);vec2 q=flat2(Q,rn);float n1=n3(Q*.9+seed),n2=n3(Q*3.1+seed),top=smoothstep(.0,.9,n.y),low=smoothstep(.75,.05,Q.y);Su s=Su(g,g,c,.8,0.,.3,.3,1.,0.);
 if(k==0||k==3){mat2x3 E=mat2x3(T3,B3)*iv;Sk z;if(face)z=skHead(SCC,SCN,hu,n,E[0],E[1],V,1.,1.,vec2(.004,0.),.55,.4,dist);else z=skBody(3.,SCC,SCN,hu,n,E[0],E[1],V,.5,1.,.55,dist);if(on(5.))z.ao*=mix(.45,1.,smoothstep(0.,.45,P.y+.12*n.y));r=skinLit(z,P,n,V);s.b=z.b;s.n=z.n;s.ro=z.ro;s.ao=z.ao;}
 else{if(k==0){vec4 d=dt(q,2.,.035);s.n=tilt(g,M,d,.16);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.72);s.b=c*(on(2.)?.86+.28*d.y:1.);s.ro=.52;s.co=.35+1.2*gl;s.cr=mix(.42,.24,clamp(gl*3.,0.,1.));s.w=tilt(g,M,d,.22);s.th=.30;}
 else if(k==1){vec4 d=dt(q,1.,.16);float wet=clamp(.25+.6*top+.7*(n1-.5)+.3*low,0.,1.);if(on(2.)){c*=.72+.55*d.y;c*=mix(1.,.62,wet);c=mix(c,vec3(.050,.042,.032)*(.6+.8*n2),low*.5*smoothstep(.35,.7,n2));}s.n=tilt(g,M,d,.22);s.b=c;s.ro=mix(.95,.75,wet);s.co=.20*wet;s.cr=mix(.62,.44,wet);s.w=tilt(g,M,d,.06);s.th=.6*pow(1.-max(dot(n,V),0.),2.);}
 else if(k==2){vec4 d=dt(q,2.,.12);s.n=tilt(g,M,d,.25);s.b=c*(on(2.)?.6+.6*n2:1.);s.ro=.6;s.co=.6;s.cr=.30;}
 else if(k==4||k==5){vec4 d=dt(q,2.,.075),e=dt(q+.31,3.,.42);float wet=clamp(.35+.65*top+.5*(n1-.5),0.,1.),wear=smoothstep(.52,.75,n2*.6+e.y*.5);s.n=tilt(g,M,d,.20);s.w=tilt(g,M,d,.07);if(on(2.)){c*=.78+.44*d.y;c=mix(c,c*1.7+.012,wear*.45);c=mix(c,vec3(.045,.038,.030),low*.35*smoothstep(.4,.7,n2));}s.b=c*(k==5?.9:1.05);s.ro=.50+.12*(n1-.5);s.co=.35+.40*wet;s.cr=mix(.40,.20,wet*(.5+.5*d.y));s.ao*=.75+.25*smoothstep(.2,.6,d.x);drops(s,M,q,dist,.55*top+.15);}
 else if(k==6){vec4 d=dt(q,1.,.10),e=dt(q+.2,4.,.55);float wet=clamp(.2+.8*top+.5*(n1-.5),0.,1.);if(on(2.)){c*=(.60+.70*d.y)*(.70+.6*n1);c=mix(c,vec3(.075,.066,.052),.45*smoothstep(.45,.75,n2)*(1.-.5*top));c*=mix(1.,.60,wet);}s.b=c*1.2;s.n=tilt(tilt(g,M,d,.34),M,e,.45);s.w=tilt(g,M,d,.10);s.ro=mix(.88,.66,wet);s.co=.45*wet;s.cr=mix(.50,.30,wet);s.th=.3*pow(1.-max(dot(n,V),0.),2.);}
 else if(k==7){float h=nz(vec2((Q.x+Q.z)*60.,Q.y*6.)).y;s.b=c*(.5+1.2*h);s.n=s.w=normalize(n+vec3(h-.5,0.,.5-h)*.7);s.ro=.48;s.co=.55;s.cr=.26;s.th=.3;}
 else{vec4 d=dt(q,3.,.30);s.n=tilt(g,M,d,.22);s.w=tilt(g,M,d,.05);if(on(2.))c=mix(c*(.7+.5*n1),vec3(.20,.20,.19),smoothstep(.45,.8,d.y)*.5);s.b=c;s.ro=.42;s.co=.8;s.cr=.16;drops(s,M,q,dist,.4);}
 if(on(5.))s.ao*=mix(.45,1.,smoothstep(0.,.45,P.y+.12*n.y));
 r=lit(s,P,n,V,1.);r+=(s.b*.18+.010)*CO*hero*s.ao;}
 r+=reach(s.b,s.n,s.ro,V,dist)*s.ao;
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*max(dot(n,V),0.)),hit*.6);r=mix(r,vec3(.10,1.,.76)*(on(12.)?2.6:.9)*(1.-.8*dim),clamp(li,0.,1.));r+=vec3(1.,.05,.02)*dang*.10*pow(1.-max(dot(n,V),0.),2.);r*=1.-.45*dim;o=vec4(air(min(r,vec3(24)),P),1);}
void body(){`);
if(Q.get('fit')!=='1'){F=cut(F,'void clean(){','vec3 reach(vec3 b,vec3 n,float ro,vec3 V,float dist);\nvoid clean(){');F=F.replace('vec3 r=lit(s,P,n,V,1.);r+=(s.b*.18+.010)*CO*hero*s.ao;','vec3 r=lit(s,P,n,V,1.);r+=(s.b*.18+.010)*CO*hero*s.ao;r+=reach(s.b,s.n,s.ro,V,dist)*s.ao;');}   // the men without a scan too
F=cut(F,'if(col.a>19.)clean();','if(col.a>39.)scan();else if(col.a>19.)clean();');window.STREETGLSL={...GS,FIGV:V,FIGF:F};
const real=window.STREETREAL;const skt=new WeakMap();window.STREETREAL=q=>{const g=q.gl;let t=skt.get(g);g.activeTexture(g.TEXTURE8);if(!t)skt.set(g,t=SCANSKIN.tile(g));g.bindTexture(g.TEXTURE_2D_ARRAY,t);real(q);q.U.SKT=8;q.U.SCC=12;q.U.SCN=13;};
// his numbers -> 16 a point, as every body of the street
function points(b){const h=new DataView(b).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),D=new DataView(b,4+h),S=20,o=new Float32Array(I.t*16),at=4+h+I.n*S,X=new DataView(b,at);
 for(let i=0,k=0;i<I.t;i++){const p=X.getUint16(i*2,true)*S;for(let c=0;c<3;c++){o[k+c]=D.getInt16(p+c*2,true)/16000;o[k+3+c]=D.getInt8(p+6+c)/127;}o[k+6]=D.getUint16(p+10,true)/65535;o[k+7]=D.getUint16(p+12,true)/65535;o[k+9]=40+D.getUint8(p+9);
  const w=[0,1,2].map(c=>D.getUint8(p+17+c)/255);o[k+12]=D.getUint8(p+14);o[k+13]=D.getUint8(p+15);o[k+10]=D.getUint8(p+16);o[k+14]=w[0]/Math.max(1e-3,w[0]+w[1]);o[k+15]=w[2];k+=16;}
 return{v:o,rig:I.rig,g:I.g};}
const get=async f=>{const r=await fetch(DIR+f);if(!r.ok)throw Error(f+' '+r.status);return r;},pic=async f=>createImageBitmap(await(await get(f)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
for(const kind in MEN){const n=MEN[kind];Promise.all([get(n+'.bin').then(r=>r.arrayBuffer()).then(points),pic(n+'-c.webp'),pic(n+'-n.webp')]).then(([p,c,m])=>{
  B['scan_'+kind]=lib=>{const o=Object.assign({},lib.T[kind],p.rig),rig=lib.rigOf(o),g=[];lib.weapon(lib.hard(g),o,[0,1,2].map(i=>rig.W[i]+rig.a[i]*.075),rig.a,[1,0,0],rig);const b0=p.v.subarray(0,p.g*16),r=p.v.subarray(p.g*16),G0=new Float32Array(r.length+g.length);G0.set(r);G0.set(g,r.length);const f=STREETFAR(G0),v=new Float32Array(b0.length*2+f.v.length);v.set(b0);v.set(G0,b0.length);v.set(b0,p.v.length+g.length);v.set(f.v.subarray(G0.length),p.v.length+g.length+b0.length);return{v,n:(p.v.length+g.length)/16,nf:p.g+f.nf,rig,o,scan:{c,m}};   // far, shadow, mirror: his body whole, the gear with fewer points
 };SC.ready[kind]=1;},e=>{SC.failed=e.message;console.warn('scan: '+e.message);});}
const who=FG.who,tex=FG.tex,made=new WeakMap();FG.who=(k,m)=>{const w=who(k,m);return SC.ready[w]?'scan_'+w:w;};   // the bat man keeps his own body, so the two runners differ

FG.tex=(gl,m)=>{if(!m||!m.scan)return tex(gl,m);let t=made.get(gl);if(!t)made.set(gl,t=new Map());let q=t.get(m.scan);if(!q)t.set(m.scan,q=[m.scan.c,m.scan.m].map((im,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i?gl.RGBA8:gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}));
 q.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,t);});};
})();
