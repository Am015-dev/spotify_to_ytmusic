// The skin of the drawn-from-his-sheets bodies (STREETBODY) in the 3D street: his paint, folds as relief, cloth, leather and metal apart, lines that glow, a thin dark edge and a rim light. Loaded after avenue-street-glsl.js; it changes only FIGV and FIGF.
//   A point of such a body: rgb = u, v, edge (1 = the dark outline shell); rough = 2 + material (0 cloth 1 leather 2 hard 3 skin 4 hair 5 rubber 6 metal). Everything else keeps the old material.
(function(){
const G=window.STREETGLSL,F=G.FIGF,i=F.indexOf('centroid in vec3 P,N,Q;'),j=F.indexOf('void main(){');if(i<0||j<0)throw Error('street-figs: text of avenue-street-glsl.js has changed');
G.FIGV=G.FIGV.replace('P=w+M.xyz;','if(A.a>1.5&&A.a<19.&&A.b>.5){float d=length(w+M.xyz-eye);w+=normalize(k)*clamp(d*.00135,.0035,.011);}P=w+M.xyz;').replace('uniform float flip;','uniform float flip;uniform vec3 eye;');
G.FIGF=F.slice(0,j)+`uniform sampler2D BT;
// the men in flat colours (street-people-*.js): rgb = the colour with its hollows already darkened, a = 20 + stuff (0 cloth 1 leather 2 hard 3 skin 4 hair 5 rubber 6 metal 7 a line of light 8 eye).
// Painted light: a lit side and a cool shade side with a soft step between them, a thin rim from the lamps behind him.
void clean(){int k=int(col.a-19.5);vec3 V=normalize(eye-P),n=normalize(N),c=col.rgb;
 if(k==7){vec3 e=c*(1.-dim)*1.5;o=vec4(fog(e+e*dang*.6,P),1);return;}
 float ro=k==0?.85:k==1?.46:k==2?.42:k==3?.60:k==4?.48:k==5?.8:k==6?.26:.14,me=k==6?.55:0.;
 vec3 D,S;lights(P,n,V,ro,.10,1.,D,S);float l=dot(D,vec3(.35,.5,.15)),up=n.y*.5+.5,nv=max(dot(n,V),0.);
 float lit=smoothstep(.05,.42,l);D=D/(l+.10)*mix(.16*smoothstep(0.,.06,l),.62+.38*min(l,1.6),lit);   // the soft step: no slow grey run from light to dark
 vec3 G=groundL(P.x,P.z,3.),cool=AM*(2.2+2.6*up)+vec3(.022,.034,.058)*(.6+up)+TINT*.10*(.4+up)+G*(.05+.09*(1.-up));cool*=1.+.7*hero;   // the hero is always seen from behind, on his dark side
 vec3 r=c*(1.-me*.5)*(D+cool)+min(S,vec3(5.))*mix(vec3(.035),c*1.4,me)*(k==0?.25:k==3?.40:.85);
 float w=pow(1.-nv,2.6);vec3 rim=vec3(0);for(int i=0;i<${G.NL};i++){vec3 q=LP[i].xyz-P;float d2=dot(q,q);q/=sqrt(d2);rim+=LC[i]*LP[i].w/(d2+1.5)*max(dot(n,q),0.)*smoothstep(.35,-.45,dot(q,V));}rim+=KC*max(dot(n,KD),0.)*smoothstep(.35,-.45,dot(KD,V))*gS*.6+TINT*.22*up;
 r+=min(rim,vec3(2.2))*w*(c*.8+.16+.08*hero);
 if(k==6)r+=vec3(1.,.09,.02)*dang*dang*1.6;if(k==8)r+=c*.05;
 r*=on(5.)?mix(.62,1.,smoothstep(0.,.45,P.y+.12*n.y)):1.;
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*nv),hit*.75);r+=vec3(1.,.05,.02)*dang*.10*pow(1.-nv,2.);r*=1.-.45*dim;o=vec4(fog(min(r,vec3(24)),P),1);}
void body(){int k=int(col.a-1.5);vec3 V=normalize(eye-P),n=normalize(N);
 if(col.b>.5){if(gl_FrontFacing==(flip>0.))discard;vec3 e=vec3(.004,.005,.008);o=vec4(fog(mix(e,vec3(1.2,1.1,.9),hit*.5),P),1);return;}
 if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.02);
 vec3 t=texture(BT,col.rg).rgb,c=pow(t,vec3(1.75));float lu=dot(t,vec3(.35,.5,.15));
 float ro=k==0?.80:k==1?.38:k==2?.30:k==3?.52:k==4?.50:k==5?.75:.24,me=k==6?.35:k==2?.35:0.,cloth=k==0?1.:0.;
 // his strokes are the folds: dark lines lie deep, light ones stand up
 if(on(3.))n=bump(n,P,(lu-.25)*(k==3?.0008:.0026));
 float teal=clamp((min(t.g,t.b)-t.r-.34)*6.,0.,1.)*smoothstep(.55,.70,t.g),pink=clamp((min(t.r,t.b)-t.g-.32)*5.,0.,1.)*smoothstep(.45,.62,t.r),li=k==3||k==4?0.:max(teal,pink);
 vec3 lc=teal>pink?vec3(.10,1.,.72):vec3(.95,.16,1.);
 float wet=on(4.)?smoothstep(.1,.9,n.y)*.8+.2:0.;ro=mix(ro,ro*(k==0?.80:.66),wet*(k==3?.4:1.));
 vec3 D,S;lights(P,n,V,ro,.12,1.,D,S);D=mix(D,vec3(dot(D,vec3(.35,.5,.15))),.5);float up=n.y*.5+.5,nv=max(dot(n,V),0.);vec3 Gd=groundL(P.x,P.z,3.);D+=AM*(.9+.8*up)+Gd*(.07+.10*(1.-up))+TINT*.075*(.4+up);
 c*=k==3?vec3(.92,.85,.80):vec3(1.42);vec3 f0=mix(vec3(.05),c*1.6,me),r=c*(1.-me*.6)*D+min(S,vec3(7.))*mix(vec3(.045),f0*1.2,me)*(k==0?.45:k==3?.5:1.0);
 if(on(4.))r+=around(P,reflect(-V,n),ro)*(f0+(1.-f0)*pow(1.-nv,5.))*(1.25-ro)*(k==0?.30:1.0);
 r+=c*(vec3(.115,.112,.118)+.05*TINT);   // never lost in the dark: his figures are always readable
 float ao=on(5.)?mix(.6,1.,smoothstep(0.,.45,P.y+.12*n.y)):1.;r*=ao;
 if(on(10.)){vec3 g=normalize(N);float w=pow(1.-max(dot(g,V),0.),3.5);r+=mix(TINT*.30+vec3(.08,.12,.17),vec3(.07,.30,.28),hero)*w*max(dot(g,normalize(vec3(-.6,.6,-.5))),0.)*.9;}
 if(k==6)r+=vec3(1.,.09,.02)*dang*dang*1.6*(.4+.6*lu);   // the blade heats up before a blow, as before
 r+=lc*li*(1.-dim)*(on(12.)?.62:.3);
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*nv),hit*.75);r+=vec3(1.,.05,.02)*dang*.10*pow(1.-nv,2.);r*=1.-.45*dim;o=vec4(fog(min(r,vec3(24)),P),1);}
`+F.slice(j).replace('void main(){','void main(){if(col.a>1.5){if(flip<0.&&P.y<0.)discard;if(col.a>19.)clean();else body();return;}');
/* small numbers -> points for the card, and his picture on it (unit 9) */
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);},pic=new WeakMap(),img={};
let turn=0;const FG=window.STREETFIGS={
 who:(k,m)=>k==='rusher'&&m&&window.STREETBODY&&STREETBODY.grunt&&(m.two===undefined?m.two=turn++%2:m.two)?'grunt':k,   // the runner has two faces in his sheets: knife man and grunt take turns; rules and moves are the same
 pre(B){if(!img[B.t.length]){const m=img[B.t.length]=new Image();m.src=B.t;}return img[B.t.length];},
 // a man in flat colours: points once, corners as steps back, colours in runs
 flat(B){const P=un(B.p,Int16Array),Q=un(B.q,Int8Array),W=un(B.w,Uint8Array),H=un(B.o,Uint8Array),I=un(B.i,Uint8Array),C=new Uint8Array(H.length),O=new Float32Array(B.n*48),lin=B.l.map(c=>[0,1,2].map(i=>Math.pow(c[i]/255,2.2)));
  for(let i=0,k=0;i<B.c.length;i+=2)for(let e=0;e<B.c[i+1];e++)C[k++]=B.c[i];
  for(let i=0,k=0,o=0;o<O.length;o+=16){let d=I[i++];if(d===255){d=I[i]+256*I[i+1];i+=2;}const v=d?k-d:k++,a=v*3,c=lin[C[v]],h=Math.pow(H[v]/160,.75);O.set([P[a]/16000,P[a+1]/16000,P[a+2]/16000,Q[a]/127,Q[a+1]/127,Q[a+2]/127,c[0]*h,c[1]*h,c[2]*h,20+B.l[C[v]][3],0,0,W[a],W[a+1],W[a+2]/255,0],o);}
  return O;},
 mesh(B,rest){if(B.v===2)return FG.flat(B);FG.pre(B);const P=un(B.p,Int16Array),W=un(B.w,Uint8Array),C=un(B.c,Uint16Array),I=un(B.i,Uint16Array),M=un(B.m,Uint8Array),nb=P.length/3,N=new Float32Array(nb*3),nt=M.length;
  for(let t=0;t<nt;t++){const q=[0,1,2].map(e=>C[I[t*3+e]*3]*3),e=(a,b,k)=>P[b+k]-P[a+k],[a,b,c]=q,x=e(a,b,1)*e(a,c,2)-e(a,b,2)*e(a,c,1),y=e(a,b,2)*e(a,c,0)-e(a,b,0)*e(a,c,2),z=e(a,b,0)*e(a,c,1)-e(a,b,1)*e(a,c,0);for(const v of q){N[v]+=x;N[v+1]+=y;N[v+2]+=z;}}
  let nh=0;for(const m of M)if(m>15)nh++;const O=new Float32Array((nt+nh)*48+rest.length);let o=0;
  for(const hull of[0,1])for(let t=0;t<nt;t++){if(hull&&M[t]<16)continue;for(let e=0;e<3;e++){const c=I[t*3+e]*3,b=C[c]*3,l=Math.hypot(N[b],N[b+1],N[b+2])||1;O.set([P[b]/16000,P[b+1]/16000,P[b+2]/16000,N[b]/l,N[b+1]/l,N[b+2]/l,C[c+1]/65535,C[c+2]/65535,hull,2+(M[t]&15),0,0,W[b],W[b+1],W[b+2]/255,0],o);o+=16;}}
  O.set(rest,o);return O;},
 tex(gl,m){const B=m&&m.body;if(!B||!B.t)return;let t=pic.get(m);const im=FG.pre(B);gl.activeTexture(gl.TEXTURE9);
  if(!t){if(!im.complete||!im.naturalWidth){gl.bindTexture(gl.TEXTURE_2D,null);return;}t=gl.createTexture();pic.set(m,t);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);}
  gl.bindTexture(gl.TEXTURE_2D,t);}};
if(/[?&]street=new/.test(location.search))for(const k in window.STREETBODY||{})if(STREETBODY[k].t)FG.pre(STREETBODY[k]);   // the pictures are ready before the first step
})();
