// The film look on foot: puts film/street.js behind the running street level and sets the owner's figures into its light. Draws only: nothing here writes to the game (rules, boxes, clock).
// Hooks: parts/street/purefoot.js calls FILMST.back (instead of the painted street) and FILMST.front (after the fighters); the canvas and the switch are the flight's (parts/render/film.js FILMV.lend).
(function(){
const FL=470,clamp=(v,a,b)=>v<a?a:v>b?b:v,FS=window.FILMST={live:false,why:'',dts:[]};
let S3=null,gl=null,cv=null,hook=0,deep=0,art=null;
const rgb=(v,a)=>'rgba('+v.map(x=>Math.round(255*clamp(x,0,1))).join()+','+a+')';
function open(L,s){const q=FILMV.lend(L);if(!q)return false;if(q.gl!==gl||!S3){gl=q.gl;cv=q.c;const F=FOOT,len=(F.S.st.len||8200)/s;
   try{S3=STREET.make(gl,{quality:FS.q===undefined?q.q:FS.q,len,edges:edges(s),lamp:520/s,city:CITY.tex()});}catch(e){console.warn('street: '+e.message);S3=null;FS.why=e.message;return false;}
   if(!S3)return false;FS.q=STREET.quality();FS.dts.length=0;wrap();}return true;}
const edges=s=>{const r=FOOT.SEC;return r&&r.length?r.map(q=>q.x/s):[0];};
// the frame's numbers, all from the game's own layout
let SET={};
function back(c,L,ART,set){FS.live=false;art=ART;SET=set;if(FS.why||!window.FILMV||!FILMV.want())return false;const F=FOOT,SL=F.look,S=F.S,s=64*SL.k/1.8;
 if(gl&&gl.isContextLost()||S3&&!FILMV.on){S3=gl=null;}
 if(!open(L,s))return false;
 const fr=FL-(SL.band||0),yh=SL.t0+SL.VV*.34,D0=5.6;   // the walking strip is as deep as the ground behind it wants: no kink at its back line
 const m=c.getTransform(),t0=-m.f/m.d,x0=-m.e/m.a,H=c.canvas.height/m.d;const V={x0,t0,W:c.canvas.width/m.a,H,FR:fr,FL,yh,s,D0,B:(FL-fr||1)*D0/(fr-yh)};
 STREET.view(V);STREET.edges(edges(s));FS.V=V;look(S);if(!STREET.now()||!FILMV.busy()){STREET.draw(S.time,S.camX/s,window.WORLD?{sign:.3,band:[-.2,1.2,1-(fr-.17*s-V.t0)/V.H,1-(FL+16-V.t0)/V.H],calm:.3}:undefined);FILMV.sent(down);feed(S);}
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore();FS.live=true;for(const p of S.pr)if(p.draw&&!p._fs)prop(p);props(c,S);return true;}
// ---- light of shots, explosions and the boss's blow on walls, ground and figures: looks at what the game has, each thing once. Settings > Flash intensity; never more than 2.5 a second (street.js GAP)
let seen=new WeakSet(),shotT=0,blow=null;const WARM=[1,.62,.28],COLD=[.45,.75,1];
function look(S){const P=S.P,B=S.boss,V=FS.V,k=(SET.flash===2?1:SET.flash?.4:0)*(SET.rm?.4:1),go=(x,y,z,c,p)=>{if(k)STREET.flash(x/V.s,Math.max(.2,(FL-y)/V.s*FOOT.look.k),STREET.ZB+(z==null?1:z)*V.B,c,p*k,S.time);},one=o=>!seen.has(o)&&!!seen.add(o);
 if(P.shotT>shotT+1e-4)go(P.x+P.facing*34,P.y-40,P.z,WARM,.5);shotT=P.shotT;
 for(const b of S.eb)if(one(b))go(b.x,b.y,b.z,WARM,.5);
 for(const f of S.fx)if(f.pic&&one(f)){if(/rocket-hit|boom/.test(f.pic))go(f.x,f.y-20,f.z,WARM,3);else if(/hit|spark/.test(f.pic))go(f.x,f.y,f.z,WARM,.5);}
 const b=B&&!B.dead&&B.state==='sb_go'&&B.atk;if(b!==blow&&b==='pound')go(B.x,FL-10,B.z,COLD,2.2);blow=b;}
const down=ms=>{if(FS.q<STREET.LAST){FS.q=STREET.quality(FS.q+1);FS.dts.length=0;console.info('film look: street step '+FS.q+', two pictures over '+ms+' ms');}else FILMV.tooSlow(ms);};
// steps down between fights only, like the flight; too slow at the last step = the classic look for the whole game
function feed(S){const n=performance.now(),d=n-(FS.ln||n);FS.ln=n;if(FILMV.pin>=0||d<=0||d>400||S.sim||S.paused||S.end)return;const D=FS.dts;D.push(d);if(D.length>90)D.shift();FS.fps=1000/(D.reduce((a,b)=>a+b,0)/D.length);
 if(D.length<45||S.eb.length||S.E.some(e=>!e.dead))return;const m=D.slice().sort((a,b)=>a-b)[D.length>>1],want=L_t()?33.4:16.8;if(m>want*1.2&&FS.q<STREET.LAST){FS.q=STREET.quality(FS.q+1);D.length=0;console.info('film look: street step '+FS.q+', a picture took '+m.toFixed(0)+' ms, goal '+want+' ms');}else if(FS.q>=STREET.LAST&&m>36)FILMV.tooSlow(m);}
const L_t=()=>FOOT._in.L().touch;
// ---- the owner's figures in the light of the street: a mirror picture on the wet ground, a contact shadow, the night over them, the lamp's colour from its side, a thin rim
const mk=()=>{const a=document.createElement('canvas');a.id='footC';return a.getContext('2d');};let A,B,D0;
function lit(c,bx,by,bw,bh,gy,wx,z,o,fn){   // box and ground line in canvas pixels, wx = place on the street
 bx=Math.floor(bx);by=Math.floor(by);bw=Math.ceil(bw);bh=Math.ceil(bh);if(bx>c.canvas.width||bx+bw<0||bw<4||bh<4){fn(c);return;}
 if(!A){D0=mk();A=mk();B=mk();}const m=c.getTransform(),V=FS.V,k=Math.min(1,260/bh),w=Math.ceil(bw*k),h=Math.ceil(bh*k);
 const room=(g,w,h)=>{if(g.canvas.width<w||g.canvas.height<h){g.canvas.width=Math.max(g.canvas.width,w);g.canvas.height=Math.max(g.canvas.height,h);}g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);};
 room(D0,bw,bh);room(A,w,h);room(B,w,h);D0.imageSmoothingEnabled=c.imageSmoothingEnabled;D0.imageSmoothingQuality=c.imageSmoothingQuality;D0.setTransform(m.a,m.b,m.c,m.d,m.e-bx,m.f-by);   // the figure once, at its real size (the sprite copies are kept per size: art.js drawAnim)
 const sf=window.FA&&FA.shadow;deep++;if(sf)FA.shadow=null;try{fn(D0);}finally{deep--;if(sf)FA.shadow=sf;}D0.setTransform(1,0,0,1,0,0);A.drawImage(D0.canvas,0,0,bw,bh,0,0,w,h);
 const l=STREET.light(wx/V.s,STREET.ZB+z*V.B),M=STREET.now(),col=l.c.slice(),L=l.k,sd=l.side;
 const only=(g,f)=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(A.canvas,0,0,w,h,0,0,w,h);f(g);g.globalCompositeOperation='source-over';};
 c.save();c.setTransform(1,0,0,1,0,0);
 // mirror picture: squashed a little, fading with the distance from the feet
 const foot=gy-by;if(o.mir&&foot>4&&FS.q<3){const fh=Math.min(h,foot*k);only(B,g=>{g.globalCompositeOperation='source-atop';g.fillStyle=rgb(M.amb.map(v=>v*.5),.35);g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,fh,0,fh-h*.72);q.addColorStop(0,'rgba(0,0,0,.9)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h);});
  c.setTransform(1,0,0,-.86,bx,gy+foot*.86);c.globalAlpha=o.mir;c.drawImage(B.canvas,0,0,w,h,0,0,bw,bh);c.setTransform(1,0,0,1,0,0);}
 // contact shadow, a little away from the lamp
 const r=o.r*Math.abs(m.a),q=c.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba(2,2,6,.85)');q.addColorStop(.45,'rgba(2,2,6,.5)');q.addColorStop(1,'rgba(2,2,6,0)');c.globalAlpha=.8*(o.lift||1);c.setTransform(1,0,0,.2,o.cx-sd*r*.22,gy);c.fillStyle=q;c.fillRect(-r,-r,2*r,2*r);c.restore();
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(D0.canvas,0,0,bw,bh,bx,by,bw,bh);c.restore();if(o.flash)return;
 c.save();c.setTransform(1,0,0,1,0,0);
 only(B,g=>{g.globalCompositeOperation='source-in';const q=g.createLinearGradient(0,h*.1,0,h);q.addColorStop(0,rgb(M.amb.map(v=>v*.42),1));q.addColorStop(1,rgb(M.amb.map((v,i)=>v*.22+M.low[i]*.10),1));g.fillStyle=q;g.fillRect(0,0,w,h);});c.globalAlpha=o.dark*(1-.45*L);c.drawImage(B.canvas,0,0,w,h,bx,by,bw,bh);   // the night
 c.globalCompositeOperation='lighter';
 if(FS.q<3){only(B,g=>{g.globalCompositeOperation='source-in';const cx=(o.cx-bx)*k,hw=r*k*1.3,e=sd>=0?1:-1,q=g.createLinearGradient(cx+e*hw,h*.1,cx-e*hw*.4,h*.55);q.addColorStop(0,rgb(col,1));q.addColorStop(1,rgb(col,0));g.fillStyle=q;g.fillRect(0,0,w,h);});c.globalAlpha=.26*L;c.drawImage(B.canvas,0,0,w,h,bx,by,bw,bh);}   // the lamp from its side
 const d=Math.max(1,h/150);only(B,g=>{g.globalCompositeOperation='source-in';const e=sd>=0?1:-1,q=g.createLinearGradient(w/2+e*w*.3,0,w/2-e*w*.3,h*.25);q.addColorStop(0,rgb(col.map(v=>v*.88+.12),1));q.addColorStop(1,rgb(col.map(v=>v*.5+.05),.25));g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';g.drawImage(A.canvas,0,0,w,h,-(sd>=0?1:-1)*d,d*1.1,w,h);});c.globalAlpha=o.rim*(.35+.65*L);c.drawImage(B.canvas,0,0,w,h,bx,by,bw,bh);   // the rim
 c.restore();}
function wrap(){if(hook)return;hook=1;const IN=FOOT._in,od=IN.drawWho,SL=FOOT.look;
 IN.drawWho=function(c,who,pose,x,y,h,flip,t,col,crouch){const e=art&&art.fE,a=arguments;if(!FS.live||deep||!e||c!==IN.L().ctx)return od.apply(this,a);
  const m=c.getTransform(),hh=(e.h||h),X=m.a*x+m.e,Y=m.d*y+m.f,z=e.z==null?1:e.z,ground=Y+(SL.my(FL)-SL.my(Math.min(FL,e.y)))*(m.d/SL.k)/(.9+.1*z),wd=Math.abs(m.a)*hh*1.15;
  lit(c,X-wd,Y-m.d*hh*1.4,2*wd,m.d*hh*1.45,ground,e.x,z,{cx:X,r:hh*.46,mir:.75,dark:.22,rim:.85,flash:e.flash>0,lift:clamp(1-(ground-Y)/(m.d*hh*2.2),.35,1)},g=>od.apply(this,[g].concat([].slice.call(a,1))));};}
function prop(p){const d=p.draw;p._fs=1;p.draw=function(c,K,at){if(!FS.live||deep||c!==FOOT._in.L().ctx)return d.apply(this,arguments);const SL=FOOT.look,L=FOOT._in.L(),far=!window.WORLD&&p.k==='kiosk'&&L.touch&&L.vw<500;if(far)K*=.66;const m=c.getTransform(),z=p.z==null?1:p.z,k=K*(.9+.1*z),X=m.a*p.x+m.e,Y=m.d*(SL.my(p.y)-(1-z)*(SL.band||0))+m.f,pw=p.pw||p.w,ph=p.ph||p.h,w=m.a*k*Math.max(pw,ph*.7)*.75,h=m.d*k*Math.max(ph*1.35,pw*.8);let r=false;
  lit(c,X-w,Y-h,2*w,h+4,Y,p.x,z,{cx:X,r:pw*.62*k,mir:window.WORLD?.2:.6,dark:far?.7:window.WORLD?.14:.52,rim:.4,flash:p.fl>0},g=>{r=d.call(p,g,K,at);});return r;};}
// ---- the owner's own props of the classic street, on the same places as there (parts/street/streetlook.js footProps): steam vents, police lamp, hologram, beacon; his two lanterns; his taxi and parcel drone in the air
const hash=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v);},GLOW=(c,x,y,rx,ry,col,a)=>{c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.translate(x,y);c.scale(1,ry/rx);const q=c.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,rgb(col,1));q.addColorStop(.35,rgb(col,.32));q.addColorStop(1,rgb(col,0));c.fillStyle=q;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();};
let lamps=null,own=null,raw=null;
// one of his sheets on a canvas of its own (canvas pixels), through a coloured glass: his magenta lamps become violet or red there, because pink belongs to the enemy shots
function sheet(m,k,t,sc,glass){const a=art.ANIM.s[k],w=Math.ceil(a[2]*sc*m.a),h=Math.ceil(a[3]*sc*m.d),g=own||(own=mk()),put=()=>{g.setTransform(m.a,0,0,m.d,w/2,h/2);(raw||art.drawAnim).call(art,g,k,t,0,0,sc,false,1);g.setTransform(1,0,0,1,0,0);};
 if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h;}g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);put();
 if(glass){g.globalCompositeOperation='multiply';g.fillStyle=rgb(glass,1);g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';put();}g.globalCompositeOperation='source-atop';return g;}
const BLUE=[.42,.78,1],REDD=[1,.72,.42];
function lanterns(){if(lamps)return lamps;const im=FOOT.look._p.slPic('bg-near');if(!im||!im.width)return null;const cut=(x,y,w,h,p)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d');g.beginPath();p.forEach(([i,j])=>g.lineTo(i-x,j-y));g.clip();g.drawImage(im,-x,-y);return a;};   // his picture of the near houses, 2048 x 1024: the outline of each lantern
 return lamps=[{im:cut(1212,372,104,506,[[1218,408],[1262,372],[1312,408],[1290,492],[1276,506],[1276,722],[1284,770],[1296,846],[1304,876],[1224,876],[1236,846],[1248,770],[1254,722],[1254,506],[1240,492]]),h:2.05,lx:.49,ly:.14},
  {im:cut(846,404,176,480,[[850,470],[884,436],[900,440],[960,408],[1018,404],[1018,424],[980,428],[988,470],[986,520],[962,532],[930,518],[930,470],[944,428],[904,452],[902,520],[904,720],[912,850],[918,880],[852,880],[862,850],[872,720],[874,500],[850,490]]),h:1.95,lx:.64,ly:.15}];}
function props(c,S){if(window.WORLD)return WORLD.back(c,S,FS.V);const A_=art,od=A_.drawAnim,V=FS.V,SL=FOOT.look,m=c.getTransform(),FR=V.FR,cam=S.camX,x0=V.x0-10,x1=V.x0+V.W+10,t=S.time,M=STREET.now(),night=rgb(M.amb.map((v,i)=>v*.7+M.fogLo[i]*.4),.55);
 const box=(x,y,w,h,o,fn)=>lit(c,m.a*(x-w/2)+m.e,m.d*(y-h)+m.f,m.a*w,m.d*h+4,m.d*y+m.f,cam+x,0,Object.assign({cx:m.a*x+m.e,r:w*.4,mir:.6,dark:.4,rim:.4},o),fn);
 // in the air, far behind: his taxi and his parcel drone, a pure function of time
 for(const[k,len,y,v,gap,n]of[['prop-car/loop',1.15,.20,1.5,30,1],['prop-drone/loop',.5,.36,.8,21,2]]){const a=A_.ANIM.s[k];if(!a||!A_.anim(k))continue;const q=t*v+n*9-cam/V.s*.15,i=Math.floor(q/gap),x=x0+(q-i*gap-6)*V.s,h=len*V.s*a[3]/a[2],yy=V.t0+(FR-V.t0)*(y+.10*hash(i+n*31))-Math.sin(t*1.1+n)*4;if(x<x0-200||x>x1+200)continue;
  const g=sheet(m,k,t,h/a[3],n===1?BLUE:null);g.fillStyle=night;g.fillRect(0,0,g.canvas.width,g.canvas.height);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(g.canvas,m.a*x+m.e-g.canvas.width/2,m.d*yy+m.f-g.canvas.height/2);c.restore();}
 // lanterns: one every 900 units at the back line of the ground, with their own light on air and ground
 const T=lanterns();if(T)for(let i=Math.floor((cam+x0)/900)-1;i<=Math.ceil((cam+x1)/900);i++){const q=T[((i%2)+2)%2],x=(i+.25+.5*hash(i))*900-cam,h=q.h*V.s,w=h*q.im.width/q.im.height;if(x+w<x0-120||x-w>x1+120)continue;
  box(x,FR+3,w,h,{r:w*.45,dark:.22,mir:.7},g=>g.drawImage(q.im,x-w/2,FR+3-h,w,h));const lx=x+(q.lx-.5)*w,ly=FR+3-h*(1-q.ly),f=.93+.07*Math.sin(t*7+i)*Math.sin(t*3.1+i*2);GLOW(c,lx,ly,h*.30,h*.30,[1,.62,.24],.75*f);GLOW(c,lx,FR+16,h*.62,h*.13,[1,.55,.2],.34*f);}
 // vents, police lamp, hologram, beacon: his sheets through the classic code, each set into the light on the way
 SL.x0=V.x0;raw=od;A_.drawAnim=function(g,k,tt,x,y,sc,fl,al){const a=A_.ANIM.s[k];if(g!==c||!a||deep)return od.apply(this,arguments);if(/^prop-car/.test(k))return;c.filter='none';
  const w=a[2]*sc,h=a[3]*sc,steam=/steam/.test(k),holo=/holo/.test(k),q=sheet(m,k,tt,sc,holo?BLUE:/police/.test(k)?REDD:null).canvas;
  if(!steam){const z=/police/.test(k)?.72:1,W=w*z,H=h*z,by=y+h/2;c.save();c.globalAlpha=holo?.62:1;box(x,by,W,H,{dark:holo?.45:.35},g=>g.drawImage(q,x-W/2,by-H,W,H));c.restore();return;}
  const l=STREET.light((cam+x)/V.s,STREET.ZB);own.fillStyle=rgb(l.c.map((v,i)=>v*.45+M.amb[i]*1.2),.62);own.fillRect(0,0,q.width,q.height);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.42;c.drawImage(q,m.a*x+m.e-q.width/2,m.d*y+m.f-q.height/2);c.restore();};
 try{A_.footProps(c,cam,V.W,FR,t);}finally{A_.drawAnim=od;raw=null;c.filter='none';}}
// ---- things at the edge of the picture, before the fighters: car roofs and posts along the lower edge, cables along the upper one. Never higher than the ground before the front line
let fg=null;function fgs(){if(fg)return fg;const one=(w,h,f)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d');g.filter='blur(3px)';f(g,w,h);return a;},D='#020308';
 const rim=(g,p)=>{g.strokeStyle='rgba(150,175,215,.34)';g.lineWidth=2.5;g.stroke(p);};
 return fg=[one(520,120,(g,w,h)=>{const p=new Path2D('M6 125 L14 92 Q22 76 66 72 L128 66 L176 26 Q190 14 220 13 L330 13 Q356 14 372 28 L414 66 L486 74 Q508 78 512 96 L516 125 Z');g.fillStyle=D;g.fill(p);g.filter='blur(1.5px)';g.fillStyle='rgba(60,84,120,.20)';g.fill(new Path2D('M146 66 L184 32 Q194 23 214 23 L262 23 L262 66 Z M274 23 L334 23 Q350 24 360 34 L394 66 L274 66 Z'));rim(g,p);}),
  one(260,90,(g,w,h)=>{g.fillStyle=D;for(let i=0;i<4;i++){g.fillRect(16+i*70,22,14,80);}g.fillRect(0,34,w,8);g.fillStyle='rgba(150,170,210,.20)';g.fillRect(0,32,w,2.5);}),
  one(200,90,(g,w,h)=>{const p=new Path2D('M30 95 L38 34 Q40 26 50 26 L128 26 Q138 26 140 34 L148 95 Z');g.fillStyle=D;g.fill(p);rim(g,p);})];}
function front(c,L){if(!FS.live)return;const S=FOOT.S,V=FS.V,q=fgs(),P=1.55,cell=520,mid=S.camX+L.vw/2,y1=V.t0+V.H,lim=FL+Math.max(26,(y1-FL)*.44);
 {const h=92*V.H/L.cv.height*(L.dpr||1),q=c.createLinearGradient(0,V.t0,0,V.t0+h);q.addColorStop(0,'rgba(4,4,10,.72)');q.addColorStop(.55,'rgba(4,4,10,.5)');q.addColorStop(1,'rgba(4,4,10,0)');c.fillStyle=q;c.fillRect(V.x0,V.t0,V.W,h);}   // clock and score stand on a bright sign otherwise
 if(window.WORLD)return;c.save();for(let i=Math.floor(((V.x0-600)/P+mid)/cell);i<=Math.ceil(((V.x0+V.W+600)/P+mid)/cell);i++){const r=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,r2=r*7.3%1;if(r>.66)continue;const im=q[Math.floor(r2*2.99)],x=((i+.2+.6*r2)*cell-mid)*P+L.vw/2,h=Math.min(im.height*.72,y1-lim),w=im.width*.95*(L.touch&&L.vw<500?.72:1);c.globalAlpha=.94;c.drawImage(im,x-w/2,y1-h,w,h*1.02);}
 c.restore();}
const safe=f=>(...a)=>{try{return f(...a);}catch(e){console.warn('street: '+e.message);FS.live=false;FS.why='a drawing error';return false;}};   // never stops the game: the next picture is classic
Object.assign(FS,{lanterns,back:safe(back),front:safe(front),step:q=>{FS.q=STREET.quality(q);}});})();
