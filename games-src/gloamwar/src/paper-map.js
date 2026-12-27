/* The board of the paper look (?look=paper): a relief of card on the table. Sea = blue sheets, each one step deeper; land = thick card, every people its own sheet;
   mountains, woods and the Furnace are folded and stand on it. It takes every place from the game (REGIONS, COAST, setPos, tokPos): layout belongs to mapview.js.
   Then the wiring: the same functions as table.js, with cut card in them. */
(function(root){'use strict';
const X=root.PC;if(!X||!X.on)return;
const {C,P,B,D,E,L,G,Zm,glow,shade,star,poly}=X,A=LANDART,S=X.SC,flat={h:0};
X.GROUND={gr:'#b9cc93',df:'#bdbcae',au:'#ead9a0',hl:'#d5d88e',va:'#dfc68a',pt:'#69506f',cv:'#a99274',sh:'#eec994',n:['#cfd3a6','#d6d7ae','#c9cf9f','#d9d5ab']};
const GROW={gr:['pines','oaks'],df:['stones','pines2'],au:['cyps','wheat'],hl:['wheat','oaks2'],va:['tents','oaks2'],pt:['deads','deads'],cv:['stones','deads'],sh:['palms','dunes'],n:[['oaks','oaks2'],['pines','stones'],['pines2','pines'],['oaks2','wheat']]};
const inside=A.inside,near=A.near,ring=q=>q.concat([q[0]]);
/* a straight outline becomes one that was cut by hand: snips along it, a little out of line */
const cutLine=(q,step,amp,r)=>{const o=[];q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step)),nx=(b[1]-a[1])/(l||1),ny=(a[0]-b[0])/(l||1);for(let j=0;j<n;j++){const t=j/n,w=(r()-.5)*2*amp;o.push([a[0]+(b[0]-a[0])*t+nx*w,a[1]+(b[1]-a[1])*t+ny*w])}});return o};
/* no line of a pair of scissors turns back on itself */
const tame=q=>{for(let k=0;k<8;k++)q=q.filter((p,i)=>{const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length];return(p[0]-a[0])*(b[0]-p[0])+(p[1]-a[1])*(b[1]-p[1])>0});return q};
const area=q=>q.reduce((s,a,i)=>{const b=q[(i+1)%q.length];return s+a[0]*b[1]-b[0]*a[1]},0);
const grow=(q,d,amp,r)=>{const s=area(q)>0?1:-1,n=q.length;return tame(q.map((a,i)=>{const b=q[(i+n-2)%n],c=q[(i+2)%n],l=Math.hypot(c[0]-b[0],c[1]-b[1])||1,w=d+(r()-.5)*2*amp;return[a[0]+(c[1]-b[1])/l*w*s,a[1]-(c[0]-b[0])/l*w*s]}).filter(a=>d<30||near(ring(q),a[0],a[1])>d*.86))};   /* where the offset line would cross itself those points go */
/* the whole board as steps on one canvas; geometry is read now, cut later */
X.board=function(z){
  const W=MAPW,H=MAPH,r=A.rng(41),coast=cutLine(COAST,26,3.4,r),cd=poly(coast),l=[],put=[],cp=a=>a.map(q=>q.slice()),R=REGIONS.map(q=>({id:q.id,x:q.x,y:q.y,nat:q.nat,set:q.set,poly:cp(q.poly)})),lakes=LAKES.map(cp),mts=MOUNTAINS.map(m=>cp(m.pts)),riv=RIVERS.map(q=>cp(q.pts)),kiln=KILN.slice();
  const spr={},sp=(name,art,x,y,k)=>{const key=name+k;put.push([y,{fn:(g,m,zz)=>{const c=spr[key]=spr[key]||X.cutNow(Object.assign({},art),z*k);g.drawImage(c,Math.round(x*z-c.width/2),Math.round(y*z-c.height+4*k*z))}},name,x,k])};
  l.push({fn:g=>{g.fillStyle='#2b6385';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.globalAlpha=.6;const p=g.createPattern(X.grain(),'repeat');g.fillStyle=p;g.fillRect(0,0,g.canvas.width,g.canvas.height);g.globalAlpha=1}});
  [[190,'#30708f',16],[126,'#3b82a0',12],[74,'#529bb0',8],[36,'#79b9c0',5],[14,'#aad6cd',3]].forEach(q=>l.push(D(X.soft(grow(coast,q[0],q[2],r)),q[1],{h:4.2})));
  const sea=(x,y,m)=>!inside(coast,x,y)&&near(ring(coast),x,y)>m;
  for(let i=0,n=0;i<900&&n<20;i++){const x=30+r()*(W-60),y=30+r()*(H-60);if(!sea(x,y,34)||put.w&&put.w.some(q=>Math.hypot(q[0]-x,q[1]-y)<110))continue;(put.w=put.w||[]).push([x,y]);n++;l.push(B([[x-15,y+2,1],[x-7,y-6],[x,y,1],[x+8,y-6],[x+16,y+2,1],[x+8,y-1],[x,y+5],[x-7,y-1]],'#cfe8e0',{h:1.6}))}
  l.push(D(poly(grow(coast,3,.8,r)),C.kraft,{h:6}),D(poly(grow(coast,1.4,.5,r)),C.ivory,{h:1.6}),D(cd,'#cfd3a6',{h:1}));
  l.push({fn:(g,m)=>{g.save();g.scale(z,z);g.clip(new Path2D(cd));g.scale(1/z,1/z)}});
  R.forEach((q,i)=>{if(!q.nat)l.push(P(q.poly,X.GROUND.n[(i*7+3)%4],{h:.7}))});
  const by={};R.forEach(q=>{if(q.nat)(by[q.nat]=by[q.nat]||[]).push(q)});
  Object.keys(by).forEach(n=>{l.push(D(by[n].map(q=>poly(q.poly)).join(''),X.GROUND[n],{h:3.4}));by[n].forEach((q,i)=>{if(i%3)l.push(P(q.poly,i%3>1?'#fff4da':'#2a1a38',{h:0,a:n==='pt'?.09:.07}))})});
  lakes.forEach(q=>{const k=cutLine(q,20,3,r);l.push(D(X.soft(grow(k,5,1,r)),C.ivory,{h:1}),D(X.soft(k),'#79b9c0',{h:0}),D(X.soft(grow(k,-7,1.6,r)),'#529bb0',{h:0}),D(X.soft(grow(k,-20,2,r)),'#3b82a0',{h:0}))});
  riv.forEach(q=>{const d=smoothPath(q);l.push(L(d,C.ivory,14,{h:.9}),L(d,'#5fa9ba',9.4,flat),L(d,'#8cc9cc',3.4,flat))});
  l.push({fn:g=>g.restore()});
  l.push(glow(kiln[0],kiln[1],170,'#ff7a2c',.4));
  /* mountains: a wall nobody walks over, so they stand close */
  const peaks=[];mts.forEach(q=>{for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],(b[1]-a[1])*1.35)/38));for(let j=i>1?1:0;j<=n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t+(r()-.5)*6,y=a[1]+(b[1]-a[1])*t+15,v=1+(r()*3|0),dark=Math.hypot(x-kiln[0],(y-kiln[1])*1.3)<330;peaks.push([x,y]);const wob=Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0])?(j%2?11:-11):0;sp('mt'+v+dark,S.mount(v,dark),x+wob,y,r()<.3?.62:.74)}}});
  /* scenery stands only where no piece will ever stand: far from the anchor of every place and its name */
  const busy=(x,y)=>R.some(q=>q.set?x>q.x-84&&x<q.x+88&&y>q.y-34&&y<q.y+104:Math.abs(x-q.x)<46&&y>q.y-14&&y<q.y+70)||Math.abs(x-kiln[0])<86&&y>kiln[1]-70&&y<kiln[1]+90||peaks.some(p=>Math.abs(p[0]-x)<48&&y<p[1]+36&&y>p[1]-46)||lakes.some(q=>inside(q,x,y)||near(ring(q),x,y)<34)||riv.some(q=>near(q,x,y-6)<26);
  const done=[],spot=(q,x0,y0,x1,y1,want)=>{let best=null,bd=-1;for(let k=0;k<70;k++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(!inside(q||coast,x,y)||!inside(coast,x,y-8)||near(ring(coast),x,y)<24||busy(x,y))continue;const d=Math.min(...done.map(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)),400);if(d<62)continue;const v=Math.min(near(ring(q||coast),x,y),40)+Math.min(d,130)*.2;if(v>bd){bd=v;best=[x,y]}}return best};
  R.forEach((q,i)=>{const g=GROW[q.nat]||GROW.n[(i*7+3)%4],xs=q.poly.map(p=>p[0]),ys=q.poly.map(p=>p[1]);for(let n=0;n<2;n++){const s=spot(q.poly,Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));if(!s)break;done.push(s);sp(g[n%2],S[g[n%2]],s[0],s[1],.84)}});
  sp('furnace',S.furnace,kiln[0],kiln[1]+46,.78);
  /* the sea has its own life */
  const fl=[],free=(m,x0)=>{for(let i=0;i<900;i++){const x=70+r()*(W-140),y=80+r()*(H-150);if(sea(x,y,m)&&fl.every(q=>Math.hypot(q[0]-x,q[1]-y)>m*2.4)){fl.push([x,y]);return[x,y]}}};
  let s=free(86)||free(64);if(s)sp('rose',S.rose,s[0],s[1]+50,1);[C.red,C.lapis,C.gold].forEach((c,i)=>{s=free(46);if(s)sp('boat'+i,S.boat(c),s[0],s[1]+20,[1,.84,.92][i])});s=free(54);if(s)sp('serpent',S.serpent,s[0],s[1]+20,1);
  put.sort((a,b)=>a[0]-b[0]).forEach(q=>{if(!X.bare||q[2]==='rose')l.push([q[1]])});   /* bare: war3d.js sets these up itself, on a painting of its own */
  /* one lamp over the table, upper left */
  l.push({fn:g=>{const w=g.canvas.width,h=g.canvas.height,q=g.createRadialGradient(w*.22,h*.05,0,w*.3,h*.2,Math.hypot(w,h)*.86);q.addColorStop(0,'rgba(255,236,190,.2)');q.addColorStop(.45,'rgba(255,236,190,0)');q.addColorStop(1,'rgba(30,10,50,.26)');g.fillStyle=q;g.fillRect(0,0,w,h)}});
  return{w:W,h:H,l,put,coast};
};
const boards={},sharp=()=>Math.min((PH.wide()?Math.max(innerWidth/MAPW,1):PH.read())*Math.min(3,devicePixelRatio||1),Math.sqrt(12e6/(MAPW*MAPH)));
/* a wide board only stretches along its length, so one cut for nearly the same length is laid down a little stretched and every place still lies right */
const boardNow=X.boardNow=()=>{const o=Object.values(boards).find(b=>b.x===XKEY&&b.h===MAPH&&Math.abs(b.w-MAPW)<MAPW*.06);if(o){o.c.style.width=MAPW+'px';return o}
  const s=sharp(),a=X.board(s),q=X.plan(a,s),b=boards[MAPW+'x'+MAPH+XKEY]={art:a,x:XKEY,c:q.c,w:MAPW,h:MAPH,ok:0,at:null};q.c.id='land';q.c.style.width=MAPW+'px';q.c.style.height=MAPH+'px';X.run(q.ops,q.c).then(ms=>{b.ok=1;b.ms=ms;if(b.at)b.at()});return b};
X.land=m=>{if(MV.laid==null&&PH.wide())return;const b=boardNow(),go=()=>{const e=m.querySelector('#land');if(e&&e!==b.c)e.replaceWith(b.c)};if(b.ok)go();b.at=go};
/* ---- pieces: table.js, land.js and battle.js ask here when the look is on; where a piece stands stays their business ---- */
const dp=Math.min(3,devicePixelRatio||1),SZ=innerWidth>899?1.5*dp:3.1*(dp/3);
const small=(k,w,h,l,s)=>X.def(k,()=>({w,h,l}),s||SZ);
Object.keys(X.FOLK).forEach(k=>{const f=X.FOLK[k];X.def('m-'+k,()=>X.fig(k),SZ*f.s*1.25);});X.figure=k=>X.figImg(k,'m-'+k);
const side={D:C.lapis,G:'#a62a26',R:C.gold,N:'#8f8878'};
[['D',side.D],['G',side.G],['R',side.R]].forEach(q=>{const w=q[0]==='R'?47:25;
  small('base-'+q[0],2*w+14,30,[shade(w+9,15,w+4,9,.42),P([[6,7],[2*w+2,7],[2*w+7,20],[1,20]],q[1],{f:[2*w+4,12,4,12],h:2})]);});
X.stand=c=>{const k=c===SIDECOL.D?'D':c===SIDECOL.G?'G':'R',w=k==='R'?47:25;return X.img('base-'+k,-w-4,-9,2*w+14,30)};
X.plaque=(k,d,inner)=>{if(!X.known['plq-'+k])small('plq-'+k,72,42,[G(36,21,0,Zm(0,0,0,1.13,D(d,C.ivory,{h:1.8})),D(d,side[k],{h:.8}))]);return'<g class="plq p'+k+'" transform="translate(0,16)">'+X.img('plq-'+k,-36,-21,72,42)+inner+'</g>'};
['D','G','N'].forEach(k=>small('flag-'+k,30,40,[P([[4,4],[6.4,4],[6.8,38],[3.8,38]],C.wood,{h:1}),P([[6,5],[27,7],[21,13],[27,20],[6,19]],side[k],{f:[16,5,16,20],h:1.4}),E(5,4,2.4,2.4,C.gold,{h:.8})]));
const TS={strong:.38,city:.345,fort:.31,town:.29};
REGIONS.map(q=>[q.set,q.nat,q.id]).concat([['city','df']]).forEach(q=>{if(q[0])X.def('t-'+q[0]+(q[1]||'au'),()=>X.town(q[0],q[1]||'au'),SZ*TS[q[0]]*(q[2]==='citadel'?1.15:1))});   /* a city of the Smiths stands only on the map of a box */
X.city=(set,x,y,col,r)=>{const s=TS[set]*(r&&r.id==='citadel'?1.15:1),w=240*s,h=256*s,k=col===SIDECOL.D?'D':col===SIDECOL.G?'G':'N';
  return '<g class="bld b-'+set+'" transform="translate('+x+','+(y+10)+')">'+X.img('t-'+set+(r&&r.nat||'au'),-w/2,-h+6,w,h)+'<g class="flag">'+X.img('flag-'+k,-w*.5-5,-38,30,40)+'</g><g class="fire">'+X.img('fire',-16,-34,32,34)+'</g></g>'};
small('fire',32,34,[glow(16,20,16,'#ff8a2c',.8),B([[4,32,1],[6,18],[4,8,1],[12,14],[16,2,1],[20,14],[28,8,1],[26,20],[28,32,1]],C.orange,{h:1.6}),B([[9,32,1],[12,20],[16,12,1],[21,22],[23,32,1]],C.gold,{h:1})]);
/* everything the first turn needs is cut while the title stands there */
X.pre=()=>{if(PH.wide()){const w0=MV.laid||0;layBoard(Math.round(Math.max(1300,Math.min(2500,BOARD_H*innerWidth/(innerHeight-258)))));try{boardNow()}finally{layBoard(w0);if(MV.laid===0&&w0===0)MV.laid=null}}else boardNow();   /* 258: the two table edges of desk.js */
  X.soon(Object.keys(X.FOLK).filter(k=>!/^lead/.test(k)).map(k=>'m-'+k).concat(['base-D','base-G','base-R','flag-D','flag-G','flag-N']));REGIONS.forEach(q=>q.set&&X.url('t-'+q.set+(q.nat||'au')))};
addEventListener('load',()=>setTimeout(()=>X.pre(),60));
X.boards=boards;
})(typeof window!=='undefined'?window:globalThis);
