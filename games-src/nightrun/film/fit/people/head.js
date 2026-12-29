// A man's head built by code from the measures in measures.js. FITHEAD.build(who, cols, rows) -> {v: 16 numbers a point as every body of the street, n}; who changes the measures: a new face, nobody of the library.
// Own space while building: metres round MID, x ahead, y up, z his right.
(function(){const G=typeof window==='object'?window:globalThis,M=G.FITHEADM,{sin,cos,exp,abs,min,max,sqrt,PI,atan2,asin,hypot,floor}=Math;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,g2=(x,w)=>exp(-x*x/(w*w));
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296;};
const noise=(x,y,z)=>{const X=floor(x),Y=floor(y),Z=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),c=(i,j,k)=>h3(X+i,Y+j,Z+k);return mix(mix(mix(c(0,0,0),c(1,0,0),u),mix(c(0,1,0),c(1,1,0),u),v),mix(mix(c(0,0,1),c(1,0,1),u),mix(c(0,1,1),c(1,1,1),u),v),w);};
// ---------- who: numbers added to the measures. hill k grows by who.hill[k]; own hills in who.own; age 0..1 deepens the folds
function field(W){const H=M.hills.map((h,i)=>{h=h.slice();h[5]*=1+((W.hill||{})[i]||0);return h;}).concat(W.own||[]).map(h=>[h[0],h[1],1/h[2],1/h[3],cos(h[4]),sin(h[4]),h[5]]),K=M.skull;
 return(a,b)=>{const cb=cos(b),x=cb*cos(a),y=sin(b),z=cb*sin(a),q=z*z,x2=x*x,y2=y*y;let r=K[0]+K[1]*x+K[2]*y+K[3]*x2+K[4]*y2+K[5]*x*y+K[6]*x2*x+K[7]*y2*y+K[8]*x2*y+K[9]*x*y2+K[10]*x*q+K[11]*y*q+K[12]*x2*x2+K[13]*y2*y2+K[14]*x2*y2;
  for(const h of H){const v=b-h[1];if(abs(v)*min(h[2],h[3])>3)continue;for(let s=1;s>-2;s-=2){const u=(a-s*h[0])*cb,p=(u*h[4]+v*h[5]*s)*h[2],t=(v*h[4]-u*h[5]*s)*h[3],e=p*p+t*t;if(e<9)r+=h[6]*exp(-e);}}
  return r;};}
const B=M.ball,L=M.lids;
function lidLines(W){const o=W.open===undefined?1:W.open,sl=W.slant||0;return z=>{const t=cl((z-L.inner[1])/(L.outer[1]-L.inner[1])),c=mix(L.inner[0],L.outer[0],t)+sl*(t-.5);return[c+(L.up-.0119)*o*Math.pow(sin(PI*Math.pow(t,.80)),.75),c-(.0119-L.low)*Math.pow(sin(PI*Math.pow(t,1.15)),.9),t];};}
// one point of the skin: direction -> [x,y,z, what: 0 skin 1 eye, dark]
function skin(W){const R=field(W),lid=lidLines(W),mo=M.mouth,ag=W.age||0,mw=mo.half*(W.mouth||1);
 return(a,b)=>{const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);let r=R(a,b),x=r*cb*ca,y=r*sb,z=abs(r*cb*sa),what=0,dk=0;
  if(x>.03){
   // eye: ball in the opening, lids as a skin of 1.6 mm on the ball, a fold over the upper one
   if(abs(y-.0135)<.022&&z>.008&&z<.058){const d=[cb*ca,sb,cb*abs(sa)],p=d[0]*B[0]+d[1]*B[1]+d[2]*B[2],hit=q=>{const c=p*p-(B[0]*B[0]+B[1]*B[1]+B[2]*B[2])+q*q;return c>0?p+sqrt(c):0;},e=hit(B[3]),l=hit(B[3]+.0019);
    if(e){const y0=e*sb,z0=e*cb*abs(sa),q=lid(z0),i=q[2]>0&&q[2]<1?min(q[0]-y0,y0-q[1]):-.004;if(i>0){r=e;what=1;dk=ss(.0022,0,q[0]-y0)*.75+ss(.0010,0,y0-q[1])*.35;}
     else{const n=ss(-.0070,-.0010,i);if(l)r=mix(r,max(r-.001,l),n);const up=y0-q[0];if(q[2]>0&&q[2]<1&&up>0){r-=.0013*g2(up-.0052,.0011)*sin(PI*q[2]);dk=max(dk,.30*g2(up-.0052,.0012));}
      if(up<0)r-=.0009*g2(y0-q[1]+.0065+.02*(q[2]-.5)**2,.0016)*(.4+ag)*ss(0,.25,q[2])*ss(1,.7,q[2]);dk=max(dk,.55*ss(-.0012,-.0001,i));}}}
   // mouth: the line between the lips, its corners, the edge of the lips
   const my=mo.y-.0012*(z/mw)**2-(W.sad||0)*(z/mw)**2*.004+.0007*g2(z,.006),my_=y-my;if(abs(my_)<.02&&z<mw*1.35){const k=ss(mw*1.05,mw*.75,z);r-=.0042*g2(my_,.0013)*k+.0024*g2(hypot(my_,z-mw),.0032);dk=max(dk,.9*g2(my_,.0009)*k);}
   // nostrils, crease round the wing
   const nz=hypot((y-M.nostril[0])*1.35,z-M.nostril[1]);if(nz<.014){const g=g2(nz,.0040);r-=.0080*g;dk=max(dk,g*1.2);}
   {const c=hypot(y+.0265,(z-.0085)*1.0);const cr=g2(c-.0105,.0014)*ss(.012,.0175,z)*ss(-.040,-.030,y);r-=.0016*cr;dk=max(dk,cr*.35);}
   // folds of age: from the wing to the corner of the mouth, brow, between the brows, beside the eye
   if(ag>0){const t=cl((-.026-y)/.040),nf=g2(z-(.0185+.016*Math.pow(t,.8)),.0021)*ss(0,.12,t)*ss(1.,.72,t);r-=.0021*ag*nf;dk=max(dk,.35*ag*nf);
    if(y>.034&&y<.075&&z<.05){let w=0;for(let i=0;i<4;i++)w+=g2(y-.041-i*.0083-.003*cos(z*70+i)-.0012*sin(z*260+i*2),.00105)*(.6+.4*sin(i*7+2));w*=ss(.05,.03,z);r-=.0011*ag*w;dk=max(dk,.22*ag*w);}
    const f=g2(z-.0068-.05*max(0,y-.02),.0013)*ss(.012,.018,y)*ss(.040,.030,y);r-=.0014*ag*f;dk=max(dk,.25*ag*f);
    if(z>.047&&z<.068){let w=0;for(const s of[-.5,0,.5])w+=g2(y-.0125-s*(z-.046)*1.5,.0009);w*=ss(.047,.051,z)*ss(.068,.058,z);r-=.0008*ag*w;}}}
  if(what===0)r+=.00045*(noise(cb*ca*r*190+9,r*sb*190,r*cb*sa*190)-.5);
  return[r*cb*ca,r*sb,r*cb*sa,what,dk];};}
// ---------- colour: zones of blood and shade, brows, lips, stubble, iris
function paint(W){const lid=lidLines(W),mw=M.mouth.half*(W.mouth||1),S=W.skin||[.42,.25,.17],lip=W.lip||[S[0]*.80,S[1]*.52,S[2]*.52],hc=W.hair||[.02,.016,.013],iris=W.iris||[.05,.11,.13];
 const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mx=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 return(x,y,z,what,dk)=>{const w=abs(z),n1=noise(x*60+3,y*60,z*60),n2=noise(x*260,y*260+7,z*260);
  if(what===1){const g=W.gaze||0,s=z<0?-1:1,d=hypot(y-B[1]+.0005,(z-s*B[2])-g);let c=mx([.60,.54,.50],[.42,.17,.13],ss(.008,.014,abs(z-s*B[2]))*.6);if(d<.0068){const u=atan2(y-B[1],z-s*B[2]),f=.6+.8*noise(u*9+20,d*300,1);c=mx(mul(iris,f*(1.6-d*110)),[.004,.004,.005],ss(.0062,.0068,d)*.8);}if(d<.0029)c=[.002,.002,.002];return[mul(c,1-dk*.85),28];}
  let c=S.slice(),red=0;red+=.55*g2(hypot(y+.018,w-.040),.024);red+=.55*g2(hypot(y+.024,w),.016);red+=.35*g2(hypot(y+.092,w),.018);red+=.45*ss(.066,.078,w)*g2(y+.01,.04);const pale=.25*ss(.03,.055,y)*ss(.05,.02,w);if(x>-.05)c=[c[0]*(1+.10*red),c[1]*(1-.24*red+.05*pale),c[2]*(1-.28*red+.05*pale)];
  const eye=x>.04?g2(hypot((y-.010)*1.25,w-.031),.018):0;c=[c[0]*(1-.26*eye),c[1]*(1-.36*eye),c[2]*(1-.30*eye)];
  c=mul(c,.86+.22*n1+.12*(n2-.5));
  let hair=0;
  if(x>.03){const q=w/mw,my=M.mouth.y-.0012*q*q,up=my+.0088*(1-Math.pow(cl(q),1.8))-.0016*g2(w,.0035),lo=my-.0112*(1-Math.pow(cl(q),2.4));if(q<1){const k=min(ss(up+.0008,up-.0010,y),ss(lo-.0012,lo+.0014,y));c=mx(c,mul(lip,y>my?.82:1.05),k*.85);}
   const bt=cl((w-.012)/.046),by=.0268+.0075*sin(bt*2.2)-.006*bt*bt+(W.browy||0),bw=.0052*(1-.55*bt)*(W.brow||1),bk=ss(bw*1.35,bw*.5,abs(y-by))*ss(.009,.015,w)*ss(.062,.050,w);hair=max(hair,bk*(.62+.38*noise(w*900+y*500,y*260,5)));}
  const jaw=ss(-.030,-.050,y)*ss(-.125,-.100,y)*ss(-.02,.02,x)+.8*g2(hypot(y+.046,w*.5),.009)*(x>.05?1:0),be=cl(jaw)*(W.beard||0);if(be>0){const f=noise(x*700,y*420,z*700);c=mx(c,mx(c,hc,.75),be*(.45+.55*f)*.8);}
  const line=.054-.95*max(0,w-.034)**1.35*2.2-.62*max(0,.060-x)*1.0,sc=ss(-.004,.006,y-max(line,-.065-.0*x)+.006*(noise(w*220,y*220,3)-.5))*(x<.062||y>.045?1:0);const cap=W.bald?0:sc*(x>.0||y>-.07?1:1);
  if(cap>.02&&x<.10){c=mx(c,mul(hc,.6+.9*noise(x*330,y*120,z*330)),cap*.94);}
  c=mx(c,mul(hc,1.1),hair*.85);return[mul(c,1-cl(dk)*.80),cap>.5?24:23];};}
// ---------- the net: closer where the face is
function lines(n,lo,hi,dens){const F=[0],N=400;for(let i=0;i<N;i++)F.push(F[i]+dens(lo+(hi-lo)*(i+.5)/N));const o=[];for(let k=0,i=0;k<=n;k++){const t=F[N]*k/n;while(i<N-1&&F[i+1]<t)i++;o.push(lo+(hi-lo)*(i+(t-F[i])/(F[i+1]-F[i]))/N);}return o;}
function net(P,nx,ny,T,flip){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;flip?T.push(a,b,c,b,d,c):T.push(a,c,b,b,c,d);}}
function build(W={},nx=120,ny=110){const S=skin(W),C=paint(W),V=[],K=[],T=[],put=(p,w,d)=>{V.push(p);K.push(C(p[0],p[1],p[2],w,d));};
 const A=lines(nx,-PI,PI,a=>1+3.6*g2(abs(a),.62)+2.2*g2(abs(a)-.40,.16)),low=a=>mix(-1.0,-.70,ss(.5,1.6,abs(a))),bs=lines(ny,0,1,t=>{const b=mix(1.5707,-1.,t);return .8+2.0*g2(b+.22,.42)+3.6*g2(b-.145,.055)+1.6*g2(b+.50,.08);});
 // the neck goes on where the head ends
 const nr=7,neck=(a,t)=>{const y=mix(-.115,-.185,t);return[-.020-.016*t+(.060+.004*t)*cos(a),y,(.0605+.007*t)*sin(a)];};
 for(let j=0;j<=ny;j++)for(const a of A){const p=S(a,mix(1.5707,low(a),bs[j]));put(p,p[3],p[4]);}
 for(let j=1;j<=nr;j++)for(const a of A){const l=low(a),p=S(a,l),q=S(a,l+.05),t=j/nr,n=neck(a,t),k=t*t*(3-2*t),e=t*(1-t)*(1-t)*4;put([0,1,2].map(c=>mix(p[c]+(p[c]-q[c])*e*1.1,n[c],k)),0,.10*t);}
 net(0,nx,ny+nr,T,true);
 // ears: rim, the groove, the inner fold, the bowl, the small flap in front; back side down to the skull
 const E=max(14,nx/5|0),D=max(9,ny/9|0),er=W.ear||1,out=u=>{const c=cos(u),s=sin(u);return[(-.004+.0185*c*(1+.12*s)-.0085*s),(-.0125+.0335*s*(1+.02*c))];};   // u: 0 = front, PI/2 = top
 for(const s of[1,-1]){const o=V.length;for(let j=0;j<=D*2;j++)for(let i=0;i<=E;i++){const u=i/E*2*PI,[ox,oy]=out(u),back=j>D,t=back?1-(j-D)/D*.55:j/D;const cx=-.0015,cy=-.017,x=mix(cx,ox*er,t),y=mix(cy,oy*er,t),front=.5+.5*cos(u),lobe=ss(-.6,-1,sin(u)),base=.0765+.0135*ss(.012,-.024,x)+.0045*ss(-.03,.012,y);let h;const rim=ss(-.62,-.15,sin(u))*(1-.80*ss(.75,1,front)*ss(.35,-.35,sin(u)));
   if(!back){const bx=x-.0035,by=y+.0215,bowl=ss(1.25,.55,hypot(bx/.0085,by/.0115)),y1=hypot(x+.0085-.10*(y+.005),0),inner=g2(y1,.0030)*ss(-.034,-.026,y)*ss(.012,.002,y);
    h=base-.0030*ss(1,.4,t)-.0120*bowl+.0030*g2(t-.93,.075)*rim-.0030*g2(t-.75,.085)*rim+.0032*inner+.0040*g2(hypot(x-.0125,(y+.0200)*.8),.0036)+.0022*g2(hypot(x+.0005,y+.0345),.0040)+.0018*lobe;}
   else{const q=(j-D)/D;h=mix(base-.0012,.070,Math.pow(q,.7));}
   const dk=back?.35*(j-D)/D:.80*ss(1.2,.5,hypot((x-.0035)/.0085,(y+.0215)/.0115))+.35*g2(t-.75,.085)*rim;put([x,y,s*h],0,dk*.8);}
  net(o,E,D*2,T,s<0);}
 // normals from the net, then 16 numbers a corner
 const n=V.length,N=new Float32Array(n*3),same=new Map();for(let t=0;t<T.length;t+=3){const[a,b,c]=[V[T[t]],V[T[t+1]],V[T[t+2]]],x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let k=0;k<3;k++){const q=T[t+k]*3;N[q]+=x;N[q+1]+=y;N[q+2]+=z;}}
 const key=p=>Math.round(p[0]*5e4)+','+Math.round(p[1]*5e4)+','+Math.round(p[2]*5e4);V.forEach((p,i)=>{const k=key(p),q=same.get(k);if(q)q.push(i);else same.set(k,[i]);});for(const q of same.values())if(q.length>1){const s=[0,0,0];for(const i of q)for(let k=0;k<3;k++)s[k]+=N[i*3+k];for(const i of q)for(let k=0;k<3;k++)N[i*3+k]=s[k];}
 const O=[];for(let t=0;t<T.length;t+=3){const q=[T[t],T[t+1],T[t+2]],a=V[q[0]],b=V[q[1]],c=V[q[2]];if(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-7||hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])<1e-7||hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])<1e-7)continue;const m=max(...q.map(i=>K[i][1]===28?1:0))&&q.every(i=>K[i][1]===28)?28:0;
  for(const i of q){const p=V[i],l=hypot(N[i*3],N[i*3+1],N[i*3+2])||1,k=K[i],sm=m||(k[1]===28?23:k[1]),nk=ss(-.10,-.17,p[1]);O.push(p[0]+M.mid[0],p[1]+M.mid[1],p[2],N[i*3]/l,N[i*3+1]/l,N[i*3+2]/l,k[0][0],k[0][1],k[0][2],sm,0,0,2,1,1-nk,0);}}
 return{v:new Float32Array(O),n:O.length/16};}
G.FITHEAD={build,field,skin};if(typeof module==='object')module.exports=G.FITHEAD;})();
