// PURPOSE: the new Zeil street (STREET-PLAN.md, WORLD): one layout for both looks: what stands where, sizes in men, five places and the station, kerb and edge, calm floor, quiet background
// FLAG: street=new (?street=new; without it this file does nothing)
// TEST: qa/world-test.js, pictures: qa/world-shots.js
/* Every thing has one look and one job. SOLID = stops shots (and is bright); red barrel = explodes; gold crate = something in it; everything in BACK stands behind the kerb, darker, and does nothing.
   A solid's hit box is as big as its picture on the screen. The 3D look adds kerb, pavement and floor in film/street-world.js; here is what both looks share, and the painted street of the classic look. */
(function(){
if(!/[?&]street=new\b/.test(location.search)||!window.FOOT||!FOOT._in||!FOOT.look||!FOOT.look._p||!FOOT.STAGES.zeil)return;
const F=FOOT,IN=F._in,SL=F.look,X=SL._p,ST=F.STAGES.zeil,FL=470,MAN=64,KERB=.912,mk=()=>document.createElement('canvas');   // KERB = size of things at the back line (streetlook.js at(), z .12)
const W=window.WORLD={};
/* ----- the owner's pictures and the part of each that is used: [file, x, y, w, h] in its own pixels ----- */
const CUT={crate:['sc-crate',105,129,151,119],pair:['sc-crate',0,7,256,241],barrel:['sc-barrel',33,0,190,256],machine:['sc-vending',19,0,217,256],door:['sc-door',10,0,235,256],bill:['sc-neon-sign',5,0,245,256],
 can:['bg-near',914,750,94,142],dump:['bg-near',994,700,252,200],boxes:['bg-near',1332,672,186,234],box:['bg-near',1332,776,166,130],barrier:['bg-near',1510,748,192,167],term:['bg-near',640,575,192,302],
 wall:['bg-near',0,370,560,535]};   // wall = his roller door: the picture goes round, so the door is cut from both ends of it
/* outlines for the things cut out of the painted near houses (x, y in the picture) */
const LINE={can:[[916,768],[930,756],[948,754],[956,748],[976,750],[984,758],[1004,768],[1006,782],[996,790],[990,884],[960,892],[930,886],[926,790],[914,780]],
 dump:[[994,712],[1004,706],[1188,700],[1246,752],[1240,764],[1230,866],[1226,886],[1206,886],[1200,874],[1086,884],[1080,898],[1062,896],[1056,880],[1012,866],[1008,770]],
 boxes:[[1332,782],[1344,776],[1374,774],[1374,682],[1386,672],[1506,672],[1518,684],[1518,776],[1500,786],[1496,884],[1422,906],[1336,888]],
 box:[[1332,782],[1344,776],[1374,774],[1380,784],[1498,786],[1496,884],[1422,906],[1336,888]],
 barrier:[[1512,784],[1526,784],[1524,758],[1536,750],[1550,758],[1552,782],[1664,780],[1662,756],[1678,746],[1692,756],[1692,780],[1702,782],[1702,874],[1700,906],[1682,908],[1676,876],[1554,878],[1560,914],[1540,914],[1532,880],[1524,892],[1510,892],[1520,846]],
 term:[[652,614],[664,606],[664,584],[690,574],[720,582],[726,604],[738,604],[740,592],[800,588],[812,606],[824,610],[824,720],[832,734],[822,760],[824,874],[694,878],[690,848],[656,846],[648,700],[640,690]]};
/* ----- solids: hit points as the things they replace; height in men ----- */
const KIND={scrate:['crate',.6,4],pair:['pair',1.1,4],gold:['crate',.6,4],can:['can',.6,4],dump:['dump',.8,7],barrier:['barrier',.62,4],box:['box',.58,4],boxes:['boxes',1.05,4],term:['term',1.1,5],kiosk:['machine',1.15,7],barrel:['barrel',.56,1]};
for(const k in KIND){const[a,h,hp]=KIND[k],q=CUT[a],H=h*MAN;IN.PROPD[k]=Object.assign({c:'#7a5a30',dr:[]},IN.PROPD[k],{hp,h:H,w:H*q[3]/q[4]});}
const C={cover:1,dr:[]},gift=(k,o)=>Object.assign({dr:[k]},o);
W.SOLID=[[612,'scrate',gift('w_shot',{cover:1})],[895,'pair',C],[1154,'gold',gift('w_hmg')],[1354,'scrate',gift('w_rocket',{cover:1})],[1590,'pair',C],
 [1900,'can',C],[2119,'dump',C],[2400,'can',C],[2640,'dump',C],
 [2990,'barrier',C],[3285,'barrier',C],[3410,'barrel'],[3690,'barrier',gift('bomb',{cover:1})],[3950,'barrier',C],
 [4200,'boxes',C],[4400,'box',C],[4568,'gold',gift('heal')],[4760,'kiosk',C],[4960,'boxes',C],[5170,'box',C],
 [5440,'term',C],[5690,'box',gift('w_rocket',{cover:1})],[5934,'term',C],[6200,'term',C],
 [6500,'pair',C],[6829,'scrate',gift('w_shot',{cover:1})],[6947,'barrel'],[7194,'barrel'],[7350,'kiosk',C]];
/* ----- the places: name on the board, colour of the light, night tint of the houses, houses of the classic look (W = a roller door, H = the tall house, '-' = open view of the towers) ----- */
W.PLACES=[{x:0,n:'SHOPS',c:[96,214,255],walls:'HWWHWHWWHW'},{x:1707,n:'GARAGE',c:[255,184,84],walls:'WWWWWW'},{x:2885,n:'BUILDING SITE',c:[255,140,56],walls:'---H---'},
 {x:4062,n:'FOOD MARKET',c:[255,206,120],walls:'HHWHHWHH'},{x:5240,n:'CROSSING',c:[120,240,214],walls:'------'},{x:6417,n:'STATION',c:[178,156,255],walls:'HHHWHHHWHHHHHH'}];
/* ----- behind the kerb, no job but to say where one is: [x, picture, height in men, lift above the pavement in men] ----- */
W.BACK=[];const put=(x,id,h,up)=>W.BACK.push({x,id,h,up:up||0});
W.PLACES.forEach(p=>put(p.x+(p.x?300:330),'board:'+p.n,2.15));
for(let x=90,i=0;x<8200;x+=560,i++){const b=W.BACK.find(q=>/^board/.test(q.id)&&Math.abs(q.x-x)<210);put(b?b.x+(x<b.x?-210:210):x,'lamp'+i%2,2.2);}   // never before a board
put(700,'prop-neon/loop',1.25,1.1);put(1250,'prop-holo/loop',1.5);put(1480,'prop-neon/loop',1.25,1.1);
put(2290,'car',1.5);put(2760,'car',1.5);put(3080,'prop-police/loop',.55);put(3560,'prop-beacon/loop',2.3);put(3830,'prop-police/loop',.55);put(3990,'prop-beacon/loop',2.3);
put(4290,'prop-banner/loop',2.1);put(4620,'prop-steam/glow',.9);put(4840,'prop-banner/loop',2.1);put(5080,'prop-banner/loop',2.1);
put(6060,'bill',2.1);put(6330,'car',1.5);put(6900,'door',1.2);put(7050,'door',1.2);put(7450,'prop-banner/loop',2.1);put(7650,'door',1.2);put(7900,'prop-banner/loop',2.1);
W.BACK.sort((a,b)=>a.x-b.x);W.BACK.unshift({id:'prop-drone/loop',h:.4,up:1.45,fly:1});   // his parcel drone flies by behind everything, every 24 s
/* ----- into the stage: places are the sections (the moods of the 3D street follow them), props through the engine's own list ----- */
ST.props.length=0;ST.props.push(...W.SOLID);F.SEC.forEach((r,i)=>{r.x=W.PLACES[i].x;r.n=W.PLACES[i].n;});
/* things are drawn 1.7 x as big about their own spot (purefoot.js slFrame(L,1.7)) while shots fly in plain street units: the box gets the width one sees (pw, ph = the picture's own size) */
const wide=()=>Math.max(1,.225*1.7*SL.VV/MAN)*KERB;
const step0=ST.hook.step;ST.hook.step=function(S){for(const p of S.pr){if(!p.pw){p.pw=p.w;p.ph=p.h;}p.w=p.pw*wide();p.h=p.ph*KERB;}const r=step0.apply(this,arguments);for(const p of S.pr)if(!p._wn&&p.draw){p._wn=1;p._fs=0;p.draw=(c,K,at)=>solid(c,p,K,at);}return r;};
/* ----- pictures: cut once, baked once per size (dark, softer, or as they are) ----- */
const cuts={},baked={};let nb=0;
function cut(id){if(cuts[id])return cuts[id];const q=CUT[id],im=q&&X.slPic(q[0]);if(!im||!im.width)return null;const k=im.width/(/^bg/.test(q[0])?2048:256),cv=mk();cv.width=Math.round(q[3]*k);cv.height=Math.round(q[4]*k);const g=cv.getContext('2d');g.scale(k,k);
 if(id==='wall'){g.drawImage(im,1984*k,370*k,64*k,535*k,0,0,64,535);g.drawImage(im,0,370*k,496*k,535*k,64,0,496,535);return cuts[id]=cv;}
 if(LINE[id]){g.beginPath();LINE[id].forEach(([x,y])=>g.lineTo(x-q[1],y-q[2]));g.clip();}g.drawImage(im,q[1]*k,q[2]*k,q[3]*k,q[4]*k,0,0,q[3],q[4]);
 if(id==='barrier'){g.clearRect(48,70,102,27);g.clearRect(53,130,112,40);}   // one sees through between the boards
 const D=g.getImageData(0,0,cv.width,cv.height),d=D.data;for(let i=0;i<d.length;i+=4){const a=Math.min(d[i],d[i+1],d[i+2]);if(a>205){d[i]=d[i+1]=14;d[i+2]=22;}else if(id==='barrier'&&d[i+1]>d[i]+22&&d[i+2]>d[i]+18)d[i+3]=0;}g.putImageData(D,0,0);   // white left-overs between cables become shadow
 return cuts[id]=cv;}
// the owner's green barrel in red, his crate in gold: only the big colour turns, stripes, rust and lines stay
// his pink or teal neon in the colour of the place (pink belongs to the enemy shots)
function neon(id,col){const key=id+col;if(cuts[key])return cuts[key];const s=cut(id);if(!s)return null;const cv=mk();cv.width=s.width;cv.height=s.height;const g=cv.getContext('2d');g.drawImage(s,0,0);const D=g.getImageData(0,0,cv.width,cv.height),d=D.data;
 for(let i=0;i<d.length;i+=4){const l=Math.max(d[i],d[i+1],d[i+2]),n=Math.min(d[i],d[i+1],d[i+2]),k=Math.min(1,(l-n)/60);if(d[i+2]>d[i+1]+8)for(let j=0;j<3;j++)d[i+j]+=(col[j]/255*l-d[i+j])*k;}g.putImageData(D,0,0);return cuts[key]=cv;}
function tone(id,to){const key=id+to;if(cuts[key])return cuts[key];const s=cut(id);if(!s)return null;const cv=mk();cv.width=s.width;cv.height=s.height;const g=cv.getContext('2d');g.drawImage(s,0,0);const D=g.getImageData(0,0,cv.width,cv.height),d=D.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],e=d[i+1],b=d[i+2];if(to==='dim'){for(let j=0;j<3;j++)d[i+j]*=.74;}else if(to==='red'){if(e>r&&e>=b*.95){const m=Math.min(255,e*1.45);d[i]=m;d[i+1]=r*.28;d[i+2]=b*.26;}}else{const l=(r*.4+e*.45+b*.15)*1.75;d[i]=Math.min(255,l*1.18);d[i+1]=Math.min(255,l*.86);d[i+2]=l*.28;}}
 g.putImageData(D,0,0);return cuts[key]=cv;}
function bake(key,src,sx,sy,sw,sh,w,h,o){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));key+='|'+w+'x'+h;if(baked[key])return baked[key];if(nb++>260){for(const k in baked)delete baked[k];nb=0;}
 const cv=mk(),g=cv.getContext('2d'),put=()=>{g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,sw,sh,0,0,w,h);};cv.width=w;cv.height=h;
 if(o.soft){const t=mk(),q=t.getContext('2d');t.width=Math.max(2,w*o.soft|0);t.height=Math.max(2,h*o.soft|0);q.imageSmoothingQuality='high';q.drawImage(src,sx,sy,sw,sh,0,0,t.width,t.height);src=t;sx=sy=0;sw=t.width;sh=t.height;}
 put();if(o.grey){g.globalCompositeOperation='saturation';g.globalAlpha=o.grey;g.fillStyle='#808080';g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='destination-in';put();}
 if(o.dark){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(8,8,20,'+o.dark+')';g.fillRect(0,0,w,h);}return baked[key]=cv;}
/* ----- a solid: picture = box ----- */
W.pic=p=>p.k==='barrel'?tone('barrel','red'):p.k==='gold'?tone('crate','gold'):p.k==='kiosk'?tone('machine','dim'):cut(KIND[p.k][0]);
function solid(c,p,K,at){const im=W.pic(p);if(!im)return false;at(c,p.x,p.y,K);if(!(window.FILMST&&FILMST.live)&&window.FA&&FA.shadow){c.save();c.translate(p.x,p.y);FA.shadow(c,p.pw*1.5,1);FA.shadow(c,p.pw*1.15,1);c.restore();}
 const k=p.fl>0?1.05:1;c.translate(p.x,p.y);c.scale(k,k);c.drawImage(im,-p.pw/2,-p.ph,p.pw,p.ph);c.restore();return true;}
/* ----- pick-ups: small, bobbing, a warm light under them and the word ----- */
const NAME={ammo:'AMMO',heal:'HEART',bomb:'BOMB',w_shot:'SHOTGUN',w_hmg:'FAST GUN',w_rocket:'ROCKET'};
W.pks=(c,S,K,at)=>{for(const p of S.pk)pk(c,p,K,at);};const pk=(c,p,K,at)=>{const ART_=ART,am=p.k==='ammo'&&ART_.anim('pk-ammo/spin'),hl=p.k==='heal'&&ART_.anim('pk-health/spin'),q=X.slPic(X.pkPic(p.k));if(!am&&!hl&&(!q||!q.width))return;
 SL.z=p.z==null?1:p.z;at(c,p.x,p.y+16>FL?FL:p.y+16,K);const y0=Math.min(FL,p.y+16),h=.3*MAN,y=y0-h*.62-2-1.5*Math.sin(p.t*5);if(p.t>13)c.globalAlpha=.5+.5*Math.sin(p.t*20);
 c.save();c.translate(p.x,y0);if(window.FA&&FA.shadow)FA.shadow(c,26,.9);c.restore();c.save();c.globalCompositeOperation='lighter';c.translate(p.x,y0);c.scale(1,.3);const g=c.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.fillRect(-30,-30,60,60);c.restore();
 if(am||hl){const k=am?'pk-ammo/spin':'pk-health/spin',m=ART_.ANIM.s[k];ART_.drawAnim(c,k,p.t,p.x,y,h/m[3]*1.25,false);}else c.drawImage(q,p.x-h*.6,y-h*.6,h*1.2,h*1.2*q.height/q.width);
 c.font='bold 9px monospace';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=2.5;c.lineJoin='round';c.strokeStyle='#0a0814';c.fillStyle='#ffe08a';const t=NAME[p.k]||p.k.replace(/^w_/,'').toUpperCase();c.strokeText(t,p.x,y-h*.72);c.fillText(t,p.x,y-h*.72);c.restore();SL.z=null;};
/* ----- behind the kerb ----- */
let boards={};function board(n){if(boards[n])return boards[n];const cv=mk(),g=cv.getContext('2d'),P=W.PLACES.find(p=>p.n===n),w=Math.max(230,n.length*33+50),col='rgb('+P.c+')';cv.width=w;cv.height=300;
 g.fillStyle='#14151d';for(const x of[34,w-46]){g.fillRect(x,70,12,230);g.fillStyle='#2b2e3a';g.fillRect(x,70,4,230);g.fillStyle='#14151d';}
 g.fillStyle='#0b0c14';g.fillRect(4,4,w-8,92);g.strokeStyle='#4a4f60';g.lineWidth=5;g.strokeRect(6,6,w-12,88);g.font='bold 52px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.shadowColor=col;g.shadowBlur=10;g.fillText(n,w/2,53,w-36);return boards[n]=cv;}
function thing(b,t,H){ // -> [canvas, width, height] in canvas pixels, H = height in canvas pixels
 if(b.id.startsWith('board:')){const s=board(b.id.slice(6)),h=H,w=h*s.width/s.height;return[bake(b.id,s,0,0,s.width,s.height,w,h,{}),w,h];}
 if(/^lamp/.test(b.id)){const T=FILMST.lanterns&&FILMST.lanterns();if(!T)return null;const s=T[+b.id[4]].im,w=H*s.width/s.height;return[bake(b.id,s,0,0,s.width,s.height,w,H,{dark:.18}),w,H];}
 if(b.id==='car'){const m=ART.ANIM.s['prop-car/loop'],im=ART.anim('prop-car/loop');if(!im)return null;const w=H*388/158;return[bake('car',im,0,18*im.height/m[3],388*im.width/(m[0]*m[2]),158*im.height/m[3],w,H,{dark:.42,grey:.35}),w,H];}   // landed: his taxi without the flames
 const m=ART.ANIM.s[b.id];if(m){const im=ART.anim(b.id);if(!im)return null;const f=Math.floor(t*m[1]*.6)%m[0],fw=im.width/m[0],w=H*m[2]/m[3],st=/steam/.test(b.id);return[bake(b.id+f,im,f*fw,0,fw,im.height,w,H,st?{grey:1,dark:.3,soft:.5}:{dark:.42,grey:.45}),w,H];}
 const s=cut(b.id);if(!s)return null;const w=H*s.width/s.height;return[bake(b.id,s,0,0,s.width,s.height,w,H,{dark:.4,grey:.4}),w,H];}
const PV=.34,BK=.64;   // BK = things on the pavement are further away, so smaller   // depth of the pavement on the picture, in men
W.back=(c,S,V,shade)=>{const cam=S.camX,K=SL.k,M=MAN*K*KERB,FR=FL-(SL.band||0),m=c.getTransform();for(const b of W.BACK){const x=b.fly?V.x0-150+S.time%24*70:b.x-cam;if(x<V.x0-320||x>V.x0+V.W+320)continue;const q=thing(b,S.time,b.h*BK*M*m.d*(SL.port&&/^board/.test(b.id)?.6:1));if(!q)continue;
  const w=q[1]/m.a,h=q[2]/m.d,y=FR-(b.up?PV*M:b.id==='car'?.13*M:.2*M)-b.up*BK*M;if(x+w/2<V.x0||x-w/2>V.x0+V.W)continue;
  if(!b.up){c.save();c.translate(x,y);const r=w*(b.id==='car'?.62:.5);c.scale(r,r*.13);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(2,2,8,.85)');g.addColorStop(1,'rgba(2,2,8,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();}
  c.globalAlpha=/steam|holo/.test(b.id)?.5:1;c.drawImage(q[0],x-w/2,y-h,w,h);c.globalAlpha=1;
  if(/^lamp/.test(b.id)){const L=FILMST.lanterns()[+b.id[4]],lx=x+(L.lx-.5)*w,ly=y-h*(1-L.ly);glow(c,lx,ly,h*.34,h*.34,.6);glow(c,lx,FR+10,h*.55,h*.10,.28);}}};
function glow(c,x,y,rx,ry,a){c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,176,84,'+a+')');g.addColorStop(.4,'rgba(255,150,60,'+a*.3+')');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();}
const placeAt=x=>{let i=0;W.PLACES.forEach((p,k)=>{if(x>=p.x)i=k;});return i;};W.placeAt=placeAt;
/* ----- the classic look: his sky and towers far and soft, his houses put together place by place, pavement, kerb, a plain road, a front edge ----- */
W.slBackdrop=(c,S,vw,exl,exr,t0,res)=>{const cam=S.camX,x0=-exl,w=vw+exl+exr,FR=FL-(SL.band||0),K=SL.k,M=MAN*K*KERB,m=c.getTransform(),px=m.a,P={};for(const l of['sky','far','mid','near','floor']){P[l]=X.slPic('bg-'+l);if(!P[l]||!P[l].width)return X.slBackdrop(c,S,vw,exl,exr,t0,res);}
 const H=FR-t0,DH=H/.8,TW=2*DH,E=(im,sy,sh)=>[0,sy*im.height/1024,im.width,sh*im.height/1024];
 const tile=(key,im,sy,sh,y,h,tw,sp,o)=>{const b=bake(key,im,...E(im,sy,sh),(tw+1)*px,h*px,o);let x=x0-(((cam*sp+x0)%tw)+tw)%tw;for(;x<x0+w;x+=tw)c.drawImage(b,x,y,tw+1,h);};
 tile('sky',P.sky,0,800,t0,H,TW,.02,{dark:.45,grey:.5,soft:.4});tile('far',P.far,0,1024,t0,DH,TW,.12,{dark:.5,grey:.45,soft:.4});tile('mid',P.mid,0,1024,t0,DH,TW,.4,{dark:.58,grey:.45,soft:.45});
 const PB=FR-PV*M,hz=c.createLinearGradient(0,t0+H*.35,0,PB);hz.addColorStop(0,'rgba(30,34,58,0)');hz.addColorStop(1,'rgba(38,42,70,.55)');c.fillStyle=hz;c.fillRect(x0,t0,w,PB-t0);
 for(let i=0;i<W.PLACES.length;i++){const p=W.PLACES[i],x1=i+1<W.PLACES.length?W.PLACES[i+1].x:ST.len+400,sw=(x1-p.x)/p.walls.length;if(x1-cam<x0-10||p.x-cam>x0+w+10)continue;
  [...p.walls].forEach((q,j)=>{const x=p.x+j*sw-cam;if(x+sw<x0||x>x0+w)return;
   if(q==='-'){const im=P.near,s=im.width/2048,b=bake('low',im,1322*s,722*s,2*s,140*s,(sw+1)*px,.62*M*px,{dark:.4,grey:.5});c.drawImage(b,x,PB-.62*M,sw+1,.62*M);return;}
   if(q==='H'){const im=ART.anim('prop-windows/loop'),n=ART.ANIM.s['prop-windows/loop'][0];if(!im)return;const h=sw*384/257;c.drawImage(bake('H',im,0,0,im.width/n,im.height,(sw+1)*px,h*px,{dark:.48,grey:.4,soft:.7}),x,PB-h,sw+1,h);return;}
   const s=neon('wall',p.c);if(!s)return;const h=sw*s.height/s.width;c.drawImage(bake('W'+i,s,0,0,s.width,s.height,(sw+1)*px,h*px,{dark:.5,grey:.45,soft:.7}),x,PB-h,sw+1,h);});
  c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.34;c.fillStyle='rgb('+p.c+')';const a=Math.max(x0,p.x-cam);c.fillRect(a,t0,Math.min(x0+w,x1-cam)-a,PB-t0);c.restore();}
 const E1=FL+16,E2=FL+36;tile('pave',P.near,908,66,PB,FR-PB,2048*(FR-PB)/66,1,{dark:.12,grey:.55});tile('road',P.floor,846,96,FR,E1-FR,2048*.55,1,{dark:0,grey:.82});tile('edge',P.floor,812,22,E1,E2-E1,2048*.55,1,{dark:0,grey:.6});
 c.fillStyle='rgba(92,98,122,.16)';c.fillRect(x0,FR,w,E1-FR);c.fillStyle='#07070f';c.fillRect(x0,E2,w,90);
 c.fillStyle='rgba(206,214,232,.62)';c.fillRect(x0,FR-5,w,3.2);c.fillStyle='rgba(4,4,10,.75)';c.fillRect(x0,FR-1.8,w,3.4);c.fillStyle='rgba(206,214,232,.5)';c.fillRect(x0,E1,w,2.6);
 SL.x0=x0;SL.paint=1;W.back(c,S,{x0,W:w});};
})();
