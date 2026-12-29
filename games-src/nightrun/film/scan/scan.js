// The scanned people of the street (free library, MIT: data/LICENSE-people-library.txt), made by scan/convert.py. Only with ?shot=1; ?scan=0 = the sculpted men as before.
//   The data lies in scan/ beside the page and is loaded while the title shows; until all of a man is there, the old man stands in his place (STREETFIGS.who).
//   A point: p n | u v - 40+stuff (0 skin 1 cloth 2 shoe 3 eye) | third bone, -, bone, bone | share of the first two, share of the third. Two pictures: colour; slope x, slope y, gloss.
(function(){
const Q=new URLSearchParams(location.search),GS=window.STREETGLSL,FG=window.STREETFIGS;if(!window.STREETREAL||Q.get('scan')==='0')return;
const MEN={rusher:'runner'},DIR=new URL('scan/',location.href).href,B=window.STREETBODY,SC=window.STREETSCAN={ready:{},failed:''};
const cut=(t,a,b)=>{if(!t.includes(a))throw Error('scan: text of another street file has changed: '+a);return t.replace(a,()=>b);};
let V=cut(GS.FIGV,'vec4 h=vec4(p,1);','if(A.a>39.){int e=int(B.x+.5)*3;r0=mix(r0,BN[e],C.y);r1=mix(r1,BN[e+1],C.y);r2=mix(r2,BN[e+2],C.y);}vec4 h=vec4(p,1);');
let F=cut(GS.FIGF,'void body(){',`uniform sampler2D SCC,SCN;
void scan(){int k=int(col.a-39.5);vec2 uv=col.xy;vec3 V=normalize(eye-P),n=normalize(N),c=texture(SCC,uv).rgb;vec4 m=texture(SCN,uv);float dist=length(eye-P),gl=m.b;
 // the frame of his picture on him, from the slopes
 vec3 a=dFdx(P),b=dFdy(P),x=cross(b,n),y=cross(n,a);vec2 ua=dFdx(uv),ub=dFdy(uv);vec3 T3=x*ua.x+y*ub.x,B3=x*ua.y+y*ub.y;float iv=inversesqrt(max(max(dot(T3,T3),dot(B3,B3)),1e-20));vec2 sl=(m.xy*2.-1.)*vec2(1.,-1.);
 vec3 g=on(3.)?normalize(n*sqrt(max(.05,1.-dot(sl,sl)))+(T3*sl.x+B3*sl.y)*iv*1.4):n;
 vec3 rn=normalize(cross(dFdx(Q),dFdy(Q)));mat2x3 M=frame(n,P,Q,rn);vec2 q=flat2(Q,rn);float n1=n3(Q*.9+seed),n2=n3(Q*3.1+seed),top=smoothstep(.0,.9,n.y),low=smoothstep(.75,.05,Q.y);Su s=Su(g,g,c,.8,0.,.3,.3,1.,0.);
 if(k==0){vec4 d=dt(q,2.,.035);s.n=tilt(g,M,d,.16);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.72);s.b=c*(on(2.)?.86+.28*d.y:1.);s.ro=.52;s.co=.35+1.2*gl;s.cr=mix(.42,.24,clamp(gl*3.,0.,1.));s.w=tilt(g,M,d,.22);s.th=.30;}
 else if(k==1){vec4 d=dt(q,1.,.16);float wet=clamp(.25+.6*top+.7*(n1-.5)+.3*low,0.,1.);if(on(2.)){c*=.72+.55*d.y;c*=mix(1.,.62,wet);c=mix(c,vec3(.050,.042,.032)*(.6+.8*n2),low*.5*smoothstep(.35,.7,n2));}s.n=tilt(g,M,d,.22);s.b=c;s.ro=mix(.95,.75,wet);s.co=.20*wet;s.cr=mix(.62,.44,wet);s.w=tilt(g,M,d,.06);s.th=.6*pow(1.-max(dot(n,V),0.),2.);}
 else if(k==2){vec4 d=dt(q,2.,.12);s.n=tilt(g,M,d,.25);s.b=c*(on(2.)?.6+.6*n2:1.);s.ro=.6;s.co=.6;s.cr=.30;}
 else{s.ro=.35;s.co=1.;s.cr=.09;s.w=n;s.ao=.7;}
 if(on(5.))s.ao*=mix(.45,1.,smoothstep(0.,.45,P.y+.12*n.y));
 vec3 r=lit(s,P,n,V,1.);
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*max(dot(n,V),0.)),hit*.6);r+=vec3(1.,.05,.02)*dang*.10*pow(1.-max(dot(n,V),0.),2.);r*=1.-.45*dim;o=vec4(air(min(r,vec3(24)),P),1);}
void body(){`);
F=cut(F,'if(col.a>19.)clean();','if(col.a>39.)scan();else if(col.a>19.)clean();');window.STREETGLSL={...GS,FIGV:V,FIGF:F};
const real=window.STREETREAL;window.STREETREAL=q=>{real(q);q.U.SCC=12;q.U.SCN=13;};
// his numbers -> 16 a point, as every body of the street
function points(b){const h=new DataView(b).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),D=new DataView(b,4+h),S=20,o=new Float32Array(I.t*16),at=4+h+I.n*S,X=new DataView(b,at);
 for(let i=0,k=0;i<I.t;i++){const p=X.getUint16(i*2,true)*S;for(let c=0;c<3;c++){o[k+c]=D.getInt16(p+c*2,true)/16000;o[k+3+c]=D.getInt8(p+6+c)/127;}o[k+6]=D.getUint16(p+10,true)/65535;o[k+7]=D.getUint16(p+12,true)/65535;o[k+9]=40+D.getUint8(p+9);
  const w=[0,1,2].map(c=>D.getUint8(p+17+c)/255);o[k+12]=D.getUint8(p+14);o[k+13]=D.getUint8(p+15);o[k+10]=D.getUint8(p+16);o[k+14]=w[0]/Math.max(1e-3,w[0]+w[1]);o[k+15]=w[2];k+=16;}
 return{v:o,rig:I.rig};}
const get=async f=>{const r=await fetch(DIR+f);if(!r.ok)throw Error(f+' '+r.status);return r;},pic=async f=>createImageBitmap(await(await get(f)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
for(const kind in MEN){const n=MEN[kind];Promise.all([get(n+'.bin').then(r=>r.arrayBuffer()).then(points),pic(n+'-c.webp'),pic(n+'-n.webp')]).then(([p,c,m])=>{
  B['scan_'+kind]=lib=>{const o=Object.assign({},lib.T[kind],p.rig),rig=lib.rigOf(o),g=[];lib.weapon(lib.hard(g),o,[0,1,2].map(i=>rig.W[i]+rig.a[i]*.075),rig.a,[1,0,0],rig);const v=new Float32Array(p.v.length+g.length);v.set(p.v);v.set(g,p.v.length);return{v,n:v.length/16,rig,o,scan:{c,m}};};SC.ready[kind]=1;},e=>{SC.failed=e.message;console.warn('scan: '+e.message);});}
const who=FG.who,tex=FG.tex,made=new WeakMap();FG.who=(k,m)=>{const w=who(k,m);return SC.ready[k]?'scan_'+k:w;};
FG.tex=(gl,m)=>{if(!m||!m.scan)return tex(gl,m);let t=made.get(gl);if(!t)made.set(gl,t=new Map());let q=t.get(m.scan);if(!q)t.set(m.scan,q=[m.scan.c,m.scan.m].map((im,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i?gl.RGBA8:gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}));
 q.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,t);});};
})();
