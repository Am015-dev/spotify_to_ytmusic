/* The cab look (?look=cab, off by default; fetched by look3d.js only then): one real room, traced once by our own code (cab/trace.cpp), and in it, live and in the same light,
   the game's own cards, whole, standing in wooden holders, their shadows, the flames, the puddle and the die (cab.glsl). Drawing only: it reads G after every render and never touches a rule.
   Everything that moves is a function of the clock; a tap ends it; nothing is drawn while nothing moves; reduced motion gets stills. ?pass=N takes pass N of twelve away (small pictures, for the check; ?pass=0 is the same size with all twelve). */
(function(){'use strict';
const V='@V@',DIR='cab/',Q=k=>(new RegExp('[?&]'+k+'=([^&]*)').exec(location.search)||[])[1],PQ=Q('pass'),PASS=+PQ||0,$1=s=>document.querySelector(s),HTML=document.documentElement;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),soft=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out3=t=>1-Math.pow(1-t,3),mix=(a,b,t)=>a+(b-a)*t;
const calm=()=>!BF.motion(),phone=()=>HTML.classList.contains('ph'),now=()=>typeof PB!=='undefined'&&PB.cur&&PB.cur.o||G;
let frozen=null,R=null,dead=false,FS='';const clock=()=>frozen!=null?frozen:performance.now(),STATS={draws:0,ms:0};
const image=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+src));i.src=src});
const film=c=>{c*=.72;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0,1);c=Math.pow(c,1/2.2);return c+(c*c*(3-2*c)-c)*.45};
const INV=(()=>{const a=new Float32Array(257);for(let i=0;i<257;i++){let lo=0,hi=14;for(let k=0;k<34;k++){const m=(lo+hi)/2;film(m)<i/256?lo=m:hi=m}a[i]=lo}return a})();
const TIMES=[.001,.04,.08,.12,.16,.21,.28,.38,.50,.68,.90,1.20];   // seconds of the traced pictures of the kick (make.sh)
const flick=t=>{if(t<0||t>5)return 1;const g=(m,w)=>Math.exp(-Math.pow((t-m)/w,2));return 1-.62*g(.13,.07)-.30*g(.36,.07)+.18*g(.24,.04)+.12*g(.52,.07)};

/* ---------- the printed cards: the page's own card, drawn once from the same words and the same picture ---------- */
const CW=512,CH=728,HW=CW/CH/2,faces=new Map(),canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function lines(x,t,w){const o=[];let l='';for(const q of String(t).split(/\s+/)){const n=l?l+' '+q:q;if(l&&x.measureText(n).width>w){o.push(l);l=q}else l=n}if(l)o.push(l);return o}
/* what stands on a card: the monster as mdef() gives it, the hero as his seat shows him */
function monCard(m){const c=mdef(m),a=/src="([^"]+)"/.exec(svgArt(c,c.k));return {n:c.n,no:c.lvl,mon:1,x:shortX(c)||'',bad:c.badt||'',gold:c.tr,src:a?a[1]:DK_ART.title}}
function heroCard(p){const n=String(p.nm||'').split(/[ ,]/)[0].toLowerCase(),u=DK_PORT.has(n)?n:'hobb',w=k=>(p[k]||[]).map(i=>cd(i)&&cd(i).n).filter(Boolean);return {n:String(p.nm||'Hero').split(',')[0],no:p.lvl,x:(w('race').concat(w('cls')).join(', ')||'Human')+', level '+p.lvl,src:'media/camp-'+u+'.webp'}}
function print(c){const key=[c.n,c.no,c.x,c.bad].join('|');if(!faces.has(key))faces.set(key,Promise.all([image(c.src),document.fonts?Promise.all(['800 60px "Alegreya SC"','800 40px Alegreya','500 40px Alegreya'].map(f=>document.fonts.load(f))).catch(()=>0):0]).then(([im])=>{const k=canvas(CW,CH),x=k.getContext('2d',{willReadFrequently:true}),F='"Alegreya SC",Alegreya,Georgia,"DejaVu Serif",serif',B=F.slice(14),rnd=(i=>()=>(i=i*16807%2147483647)/2147483647)(7+c.n.length*131+c.no);
    const box=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)},g=x.createLinearGradient(0,0,CW,CH);(c.mon?['#7a4a2b','#54301b','#70432a']:['#6b5236','#473420','#624a30']).forEach((q,i)=>g.addColorStop(i/2,q));x.fillStyle=g;x.fillRect(0,0,CW,CH);
    for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'#0002':'#fff1';x.fillRect(rnd()*CW,rnd()*CH,1+rnd()*26,1)}
    x.lineWidth=5;x.strokeStyle='#c79a4c';box(17,17,CW-34,CH-34,24);x.stroke();x.lineWidth=2;x.strokeStyle='#1008';box(25,25,CW-50,CH-50,18);x.stroke();
    // title plate
    x.textAlign='center';x.textBaseline='middle';let z=72,L;do{z-=3;x.font='800 '+z+'px '+F;L=lines(x,c.n,416)}while(z>40&&(L.length>2||L.some(l=>x.measureText(l).width>424)||L.length>1&&z>58));const th=L.length>1?L.length*z*.92+20:88;const tp=x.createLinearGradient(0,34,0,34+th);(c.mon?['#d8432f','#a32519','#75140d']:['#4d92cc','#2a6394','#1a4268']).forEach((q,i)=>tp.addColorStop(i/2,q));x.fillStyle=tp;x.beginPath();x.moveTo(36,34);x.lineTo(CW-36,34);x.lineTo(CW-48,34+th/2);x.lineTo(CW-36,34+th);x.lineTo(36,34+th);x.lineTo(48,34+th/2);x.closePath();x.fill();x.strokeStyle='#2a120a';x.lineWidth=3;x.stroke();x.fillStyle='#fff6df';L.forEach((l,i)=>x.fillText(l,CW/2,34+th/2+3+(i-(L.length-1)/2)*z*.92));
    // picture
    const top=34+th+9,ph=c.mon?356-(th-88)*.6:416,pw=CW-76;x.save();box(38,top,pw,ph,8);x.clip();const q=Math.max(pw/im.width,ph/im.height);x.imageSmoothingQuality='high';x.fillStyle='#20150d';x.fillRect(38,top,pw,ph);x.drawImage(im,CW/2-im.width*q/2,top+(ph-im.height*q)*.35,im.width*q,im.height*q);const v=x.createRadialGradient(CW/2,top+ph*.45,ph*.35,CW/2,top+ph/2,ph*.82);v.addColorStop(0,'#0000');v.addColorStop(1,'#000a');x.fillStyle=v;x.fillRect(38,top,pw,ph);x.restore();x.strokeStyle='#c79a4c';x.lineWidth=4;box(38,top,pw,ph,8);x.stroke();
    // level: the same red shield as in the fight, gold for a hero
    x.beginPath();x.moveTo(44,top+6);x.lineTo(152,top+6);x.lineTo(152,top+104);x.lineTo(98,top+134);x.lineTo(44,top+104);x.closePath();x.fillStyle=c.mon?'#a92a1f':'#c08a2c';x.fill();x.lineWidth=5;x.strokeStyle='#f3dca8';x.stroke();x.fillStyle='#fff8e4';x.font='800 '+(c.no>9?78:92)+'px '+F;x.fillText(c.no,98,top+62);
    if(c.gold){x.fillStyle='#170d08e8';box(CW-150,top+ph-62,106,52,12);x.fill();x.strokeStyle='#d8a94f';x.lineWidth=3;x.stroke();x.fillStyle='#d8a94f';box(CW-138,top+ph-48,38,26,5);x.fill();x.fillStyle='#170d08';x.fillRect(CW-138,top+ph-38,38,4);x.fillRect(CW-122,top+ph-41,7,10);x.fillStyle='#ffe9b4';x.font='800 42px '+F;x.fillText(c.gold,CW-74,top+ph-34)}
    // words on parchment
    const y=top+ph+9,h=CH-38-y;x.fillStyle='#e4d3a6';box(38,y,pw,h,6);x.fill();for(let i=0;i<260;i++){x.fillStyle='rgba(110,74,30,'+rnd()*.10+')';x.beginPath();x.arc(38+rnd()*pw,y+rnd()*h,1+rnd()*9,0,7);x.fill()}x.save();box(38,y,pw,h,6);x.clip();const T=[[c.x,'#2b1a0e',500],[c.bad,'#8e1c12',800]].filter(t=>t[0]);let f=40,W;do{f-=2;W=T.flatMap(t=>{x.font=t[2]+' '+f+'px '+B;return lines(x,t[0],pw-26).map(l=>[l,t[1],t[2]])})}while(f>22&&W.length*f*1.06>h-12);W.forEach((l,i)=>{x.font=l[2]+' '+f+'px '+B;x.fillStyle=l[1];x.fillText(l[0],CW/2,y+h/2+2+(i-(W.length-1)/2)*f*1.06)});x.restore();
    return new Uint8Array(x.getImageData(0,0,CW,CH).data.buffer)}).catch(e=>(console.warn('cab',e),null)));if(faces.size>8)faces.delete(faces.keys().next().value);return faces.get(key)}   // the last eight are kept, 1.5 megabytes each

/* ---------- the one graphics context ---------- */
const NAMES=['tShut','tOpen','tShutP','tOpenP','tWet','tKick'];
function open(){const cv=document.createElement('canvas');cv.id='cab';cv.setAttribute('aria-hidden','true');const g=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!g){dead=true;return null}
  const r=R={cv,g,ready:false,figs:[],tw:[],key:'',openAt:0,open:0,kick:-1e9,raf:0,awake:clock(),slots:Array(5).fill(null),tex:{},u:{},kind:'',die:null,q:1,slow:0,was:0};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(R===r){dead=true;close();if(G)render()}});
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error('cab '+g.getShaderInfoLog(o));return o};
  const p=r.p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error('cab '+g.getProgramInfoLog(p));
  g.useProgram(p);const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);r.u[a.name.replace('[0]','')]=g.getUniformLocation(p,a.name)}
  r.arr=g.createTexture();g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D_ARRAY,r.arr);g.texStorage3D(g.TEXTURE_2D_ARRAY,10,g.RGBA8,CW,CH,5);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,a,b);
  g.uniform1i(r.u.tFig,6);NAMES.forEach((k,i)=>g.uniform1i(r.u[k],i));g.uniform1fv(r.u.uInv,INV);g.uniform1i(r.u.uPass,PASS);return r}
function close(){if(!R)return;const r=R;R=null;cancelAnimationFrame(r.raf);clearTimeout(r.idle);clearTimeout(r.late);if(r.ro)r.ro.disconnect();HTML.classList.remove('cab','cabin','cab2');r.cv.remove();const x=r.g.getExtension('WEBGL_lose_context');Object.values(r.tex).forEach(t=>r.g.deleteTexture(t));r.g.deleteTexture(r.arr);r.g.deleteProgram(r.p);if(x)x.loseContext();r.cv.width=r.cv.height=1}
const sets={};
function set(kind){return sets[kind]||(sets[kind]=Promise.all([fetch(DIR+kind+'.json?v='+V).then(r=>r.json()),...['shut','open','shut-part','open-part','wet','kick'].map(n=>image(DIR+(PQ!=null&&kind==='phone'&&(n==='shut'||n==='open'||n==='kick')?'off-'+n+PASS:kind+'-'+n)+'.webp?v='+V))]))}
function dress(kind){const r=R;r.kind=kind;r.ready=false;set(kind).then(a=>{if(R!==r||r.kind!==kind)return;const g=r.g,J=r.J=a[0],u=r.u;NAMES.forEach((k,i)=>{if(r.tex[k])g.deleteTexture(r.tex[k]);const t=r.tex[k]=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGB8,g.RGB,g.UNSIGNED_BYTE,a[i+1]);for(const [b,c] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,b,c)});
    g.uniform3fv(u.uO,J.o);g.uniform3fv(u.uX,J.x);g.uniform3fv(u.uY,J.y);g.uniform3fv(u.uZ,J.z);g.uniform1f(u.uH,J.h);g.uniform2f(u.uPic,J.w,J.ht);g.uniform1f(u.uF,J.f);g.uniform4fv(u.uPl,J.p);g.uniform4fv(u.uCrop,J.kick);const L=J.lamps;g.uniform1i(u.uL,L.length);g.uniform4fv(u.uLp,new Float32Array(L.flatMap(l=>[l[0],l[1],l[2],l[7]])));g.uniform4fv(u.uLc,new Float32Array(L.flatMap(l=>[l[3],l[4],l[5],l[6]])));
    r.ready=true;HTML.classList.add('cabin');wake()}).catch(e=>{console.warn('cab',e);dead=true;close();if(G)render()})}

/* ---------- time: a list of moves, each a function of the clock ---------- */
function go(wait,dur,f,end){if(calm()){f(1);if(end)end();return}R.tw.push({t0:clock()+wait*1000,d:dur*1000,f,end})}
function run(t){const l=R.tw;R.tw=[];const keep=l.filter(w=>{const k=(t-w.t0)/w.d;if(k<0)return true;w.f(Math.min(1,k));if(k>=1){if(w.end)w.end();return false}return true});R.tw=keep.concat(R.tw)}
function skip(){if(!R)return;for(let n=0;n<9&&R.tw.length;n++){const l=R.tw;R.tw=[];l.forEach(w=>{w.f(1);if(w.end)w.end()})}if(clock()-R.kick>0)R.kick=-1e9;wake()}

/* ---------- who stands where ---------- */
const fig=(id,c,o)=>{const F=Object.assign({id,slot:c?R.slots.indexOf(null):-1,x:0,y:0,z:1.45,yaw:0,tilt:0,cl:0,roll:0,turn:0,ox:0,oy:0,oz:0,size:1.6,show:1},o);if(c&&F.slot<0)return null;if(c)R.slots[F.slot]=F;R.figs.push(F);F.shown=!c;if(c)show(F,c);return F};
function show(F,c){const r=R,k=F.key=[c.n,c.no,c.x].join('|');print(c).then(px=>{if(!px||R!==r||r.slots[F.slot]!==F||F.key!==k)return;const g=r.g;g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D_ARRAY,r.arr);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,F.slot,CW,CH,1,g.RGBA,g.UNSIGNED_BYTE,px);g.generateMipmap(g.TEXTURE_2D_ARRAY);F.shown=true;wake()})}
function drop(F){if(!F)return;if(F.slot>=0)R.slots[F.slot]=null;R.figs=R.figs.filter(q=>q!==F)}
// x, z, height, turn: hero | helper | monsters. Two thirds of the door (2.62) is 1.75
function places(n){const p=phone();return {hero:n>1?(p?[-1.50,1.75,1.46,.20]:[-2.05,1.7,1.72,.22]):p?[-1.02,1.62,1.62,.20]:[-1.30,1.55,1.78,.24],help:p?[-1.72,.85,1.30,.30]:[-3.0,1.0,1.55,.36],mon:n<2?[p?[.98,1.45,1.76,-.20]:[1.28,1.45,1.86,-.24]]:n===2?(p?[[.10,.85,1.50,-.06],[1.42,1.62,1.46,-.22]]:[[-.02,.95,1.78,-.08],[1.62,1.62,1.74,-.22]]):Array.from({length:n},(_,i)=>p?[-.25+i*(2.0/(n-1)),.75+i*.38,1.12,-.10]:[.25+i*(2.8/(n-1)),.9+i*.32,1.42,-.12])}}
const stand=(F,p)=>{F.x=p[0];F.z=p[1];F.size=p[2];F.yaw=p[3];F.to=p[0]+','+p[1]};
const slide=(F,p,w,d)=>{const a=F.x,b=F.z,h=F.size,y=F.yaw;F.to=p[0]+','+p[1];go(w,d,t=>{const e=soft(t);F.x=mix(a,p[0],e);F.z=mix(b,p[1],e);F.size=mix(h,p[2],e);F.yaw=mix(y,p[3],e);F.cl=LEAN-.10*Math.sin(t*Math.PI)*(1-t)-.03*Math.sin(t*9)*(1-t)})},LEAN=-.055;
/* out of the dark: the card alone slides over the sill, lifts, and drops into the slot of the holder that waits for it; both rock once */
function enter(F,w){const x=F.x,z=F.z;F.ox=.30-x;F.oz=-2.1-z;F.oy=0;F.card=0;go(w,.46,t=>{F.card=1;const e=t*t*(3-2*t),l=clamp((t-.55)/.45,0,1);F.oz=(-2.1-z)*(1-e);F.ox=(.30-x)*(1-soft(clamp((t-.45)/.55,0,1)));F.oy=.34*soft(l);F.cl=LEAN-.16*Math.sin(t*Math.PI);F.roll=.05*Math.sin(t*7)*(1-t)});go(w+.46,.12,t=>{F.ox=F.oz=0;F.oy=.34*(1-t*t);F.cl=LEAN});go(w+.58,.50,t=>{F.oy=0;F.tilt=-.085*Math.exp(-t*3.5)*Math.sin(t*Math.PI*3)*(1-t);F.roll=0},()=>{F.tilt=0})}
function sync(){const S=now();if(!S||!S.pl)return;const cb=S.cb,me=cb?cb.who:S.active,pl=S.pl[me],key=S.gid+':'+S.turn+':'+me,mons=cb?cb.mons:[],P=places(mons.length),wasOpen=R.open,O=S.out&&S.out.turn===S.turn&&!cb?S.out:null,first=!R.key,kick=R.revealed;R.revealed=0;
  if(R.gid!==S.gid){R.gid=S.gid;R.figs.slice().forEach(drop);R.tw=[]}
  let hero=R.figs.find(f=>f.id==='h'+me);const hc=pl&&heroCard(pl);if(hero&&hc&&hero.key!==[hc.n,hc.no,hc.x].join('|'))show(hero,hc);if(hero&&!R.tw.length&&!kick&&hero.to!==P.hero[0]+','+P.hero[1]){if(calm()||first)stand(hero,P.hero);else slide(hero,P.hero,0,.35)}if(!hero&&pl){R.figs.filter(f=>f.id[0]==='h').forEach(drop);hero=fig('h'+me,hc,{cl:LEAN});if(hero){stand(hero,P.hero);if(!first&&!calm()){hero.x=-3.6;slide(hero,P.hero,0,.5)}}}
  const help=cb&&cb.help>=0?cb.help:-1;R.figs.filter(f=>f.id[0]==='p'&&f.id!=='p'+help).forEach(drop);if(help>=0&&!R.figs.some(f=>f.id==='p'+help)&&S.pl[help]){const F=fig('p'+help,heroCard(S.pl[help]),{cl:LEAN*1.4});if(F){stand(F,P.help);if(!calm()&&!first){F.x=-3.8;slide(F,P.help,.05,.6)}}}
  // the door: open while a card or a monster is out
  const want=!!(cb||S.kicked!=null||O&&O.won);if(want!==!!R.open){if(want){R.open=1;if(!kick&&!first&&!calm()&&clock()-R.kick>5e3)R.fade={a:0,b:1,t:clock()}}else{R.open=0;if(!calm()&&!first)R.fade={a:1,b:0,t:clock()}}}
  // the monsters
  const ids=mons.map(m=>'m'+m.id+(m.like!=null?'~'+m.like:''));
  R.figs.filter(f=>f.id[0]==='m'&&ids.indexOf(f.id)<0&&!f.gone).forEach(F=>{F.gone=true;if(calm()){drop(F);return}const won=!O||O.won;go(0,.5,t=>{if(won){F.cl=LEAN-1.35*t*t;F.show=t>.75?(1-t)*4:1}else{F.oz=(-2.1-F.z)*t*t;F.show=t>.7?(1-t)/.3:1}},()=>drop(F))});
  mons.forEach((m,i)=>{const p=P.mon[i];let F=R.figs.find(f=>f.id===ids[i]);if(!F){F=fig(ids[i],monCard(m),{cl:LEAN*(i?.6:1.3)});if(F){stand(F,p);if(!calm()&&(!first||kick))enter(F,kick?Math.max(0,(R.kick+250-clock())/1000):.1)}}else{const c=monCard(m);if(F.key!==[c.n,c.no,c.x].join('|'))show(F,c);if(F.to!==p[0]+','+p[1]&&!F.gone)slide(F,p,0,.35)}});
  // an empty holder waits where the monster will stand
  const e=R.figs.find(f=>f.id==='e');if(mons.length)drop(e);else if(!e){const E=fig('e',null,{card:0});stand(E,P.mon[0])}else stand(e,P.mon[0]);
  if(hero&&cb&&cb.stage==='run'&&!R.ran){R.ran=1}if(!cb)R.ran=0;
  // the die, thrown on the stone by the page's own roll
  const L=S.lastRoll,box=$1('.rollbox');if(box&&L&&L.v){if(!R.die||R.die.id!==L.id){R.die={id:L.id,v:L.v};const t0=clock(),D=R.die;D.t=calm()?1:0;go(0,1.05,t=>{D.t=t})}}else R.die=null;
  HTML.classList.toggle('cab2',mons.length>1);wake()}
/* the die at time t of its throw: two bounces, rolling, and it lies with the thrown number up */
const UP={1:[1,0,0,0,1,0,0,0,1],6:[1,0,0,0,-1,0,0,0,-1],2:[1,0,0,0,0,1,0,-1,0],5:[1,0,0,0,0,-1,0,1,0],3:[0,1,0,-1,0,0,0,0,1],4:[0,-1,0,1,0,0,0,0,1]};
const mul3=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]);return o},turn=(ax,a)=>{const c=Math.cos(a),s=Math.sin(a);return ax===0?[1,0,0,0,c,-s,0,s,c]:ax===1?[c,0,s,0,1,0,-s,0,c]:[c,-s,0,s,c,0,0,0,1]};
function dieAt(D){const t=D.t,s=phone()?.17:.20,e=1-Math.pow(1-t,2.2),h=t<.42?1.5*(1-Math.pow(t/.42,2)):t<.70?.42*Math.sin((t-.42)/.28*Math.PI):t<.88?.10*Math.sin((t-.70)/.18*Math.PI):0,k=1-Math.min(1,t/.88);let M=UP[D.v];M=mul3(turn(0,-k*k*11),mul3(turn(2,k*k*7),mul3(turn(1,.5+k*3),M)));return {p:[mix(-2.6,phone()?-.10:.0,e),s+h,mix(3.6,phone()?1.95:2.2,e),s],M}}

/* ---------- the camera stands still: it only fits the room into the free part of the table ---------- */
function fit(){const f=$1('.felt');if(!f)return null;const W=Math.round(f.clientWidth),H=Math.round(f.clientHeight);if(W<40||H<40)return null;const J=R.J,ph=R.kind==='phone',F=f.getBoundingClientRect(),q=s=>{const e=$1(s),r=e&&e.getBoundingClientRect();return r&&r.height?r:null};
  const ln=q('.arena>.sline'),lab=q('.arena .row.mons'),fight=ph&&ln&&lab,top=fight?ln.bottom-F.top:4,bot=fight?lab.top-F.top:H-4;   // the free part: under the strengths, above the words of the monster
  const A=proj(J,0,fight?2.05:2.95,fight?1.4:0)[1],B=proj(J,0,-.02,fight?2.10:2.15)[1],u=J.f/(2*J.h*11);let s=ph?Math.min(W/4.95/u,(bot-top)/(B-A)):0;s=Math.max(s,W/J.w,H/J.ht);
  return {W,H,s,x:(W-J.w*s)/2,y:clamp(ph?Math.min(bot-B*s,fight?1e9:top-A*s+(H>300?26:4)):(H-J.ht*s)*.5,H-J.ht*s,0)}}
const proj=(J,x,y,z)=>{const q=[x-J.o[0],y-J.o[1],z-J.o[2]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=J.f/(2*J.h*-d(q,J.z));return [J.w/2+d(q,J.x)*k,J.f/2-d(q,J.y)*k]};
function draw(){if(!R)return;R.raf=0;if(!R.cv.isConnected||document.hidden||!R.ready)return;const t0=performance.now(),t=clock();run(t);if(!R)return;const kind=innerWidth>innerHeight&&!phone()?'laptop':'phone';if(kind!==R.kind){dress(kind);return}
  const v=fit();if(!v)return;const g=R.g,u=R.u,J=R.J,go_=R.tw.length||t-R.kick<1500;if(go_&&R.was&&frozen==null&&t-R.was>110){if(++R.slow>2){R.q=Math.max(.35,R.q*.6);R.slow=0}}R.was=go_?t:0;   // too slow: what moves is drawn smaller, what rests stays sharp
  const px=(go_?R.q:1)*Math.min(phone()?2.5:2,window.devicePixelRatio||1)*(typeof GFX!=='undefined'&&GFX.level==='low'?.7:1),cw=Math.round(v.W*px),ch=Math.round(v.H*px);if(R.cv.width!==cw||R.cv.height!==ch){R.cv.width=cw;R.cv.height=ch}g.viewport(0,0,cw,ch);
  let tk=(t-R.kick)/1000,kon=tk>=0&&tk<1.52,op=R.open,sx=0,sy=0;if(R.fade){const k=clamp((t-R.fade.t)/380,0,1);op=mix(R.fade.a,R.fade.b,soft(k));if(k>=1)R.fade=null}
  if(kon){op=1;let i=0;while(i<10&&TIMES[i+1]<tk)i++;g.uniform1f(u.uKick,PQ!=null&&R.kind==='phone'?0:i+clamp((tk-TIMES[i])/(TIMES[i+1]-TIMES[i]),0,1));g.uniform1f(u.uRest,clamp((tk-1.16)/.34,0,1));const a=5*Math.exp(-tk*10);sx=a*Math.sin(tk*95)*px;sy=a*.8*Math.cos(tk*80)*px}
  else if(R.kick>t&&R.kick-t<2e3)op=0;
  g.uniform1i(u.uKickOn,kon?1:0);g.uniform4f(u.uHit,.42,.46,.06,Math.abs(tk)<1&&!calm()?tk:-9);g.uniform1f(u.uOpen,op);g.uniform2f(u.uSize,cw,ch);g.uniform1f(u.uS,v.s*px);g.uniform2f(u.uOff,v.x*px+sx,v.y*px+sy);g.uniform1f(u.uT,calm()?1.7:t/1000%600);
  g.uniform1f(u.uTorch,kon?flick(tk):1);g.uniform1f(u.uDust,calm()?0:kon?Math.min(1,tk*4):clamp(1-(t-R.awake-1500)/2500,0,1)*.55);
  const L=R.figs.filter(f=>f.shown&&f.show>0).sort((a,b)=>a.z+a.oz*.5-b.z-b.oz*.5).slice(0,5),A=k=>new Float32Array(L.flatMap(k));R.vis=L.length;g.uniform1i(u.uN,L.length);
  if(L.length){const b=L.map(f=>{const c=Math.cos(f.yaw),s=Math.sin(f.yaw),W=[c,0,-s],N=[s,0,c],lean=(a,l)=>{const ct=Math.cos(a),st=Math.sin(a),cl=Math.cos(l),sl=Math.sin(l),u2=[N[0]*st,ct,N[2]*st];return {n:[N[0]*ct,-st,N[2]*ct],r:[W[0]*cl+u2[0]*sl,u2[1]*sl,W[2]*cl+u2[2]*sl],u:[u2[0]*cl-W[0]*sl,u2[1]*cl,u2[2]*cl-W[2]*sl]}};return [lean(f.tilt+f.cl,f.roll+f.turn),lean(f.tilt,f.turn)]});
    g.uniform4fv(u.uFp,A(f=>[f.x,f.y,f.z,f.size]));g.uniform4fv(u.uFr,A((f,i)=>[...b[i][0].r,HW*f.size]));g.uniform4fv(u.uFu,A((f,i)=>[...b[i][0].u,0]));g.uniform4fv(u.uFn,A((f,i)=>[...b[i][0].n,f.show]));g.uniform4fv(u.uHr,A((f,i)=>[...b[i][1].r,0]));g.uniform4fv(u.uHu,A((f,i)=>[...b[i][1].u,0]));g.uniform4fv(u.uFo,A(f=>[f.ox,f.oy,f.oz,f.card===0?0:1]));g.uniform1iv(u.uFl,new Int32Array(L.map(f=>Math.max(0,f.slot))))}
  if(R.die){const d=dieAt(R.die);g.uniform4fv(u.uDie,d.p);g.uniformMatrix3fv(u.uDieR,true,d.M)}else g.uniform4f(u.uDie,0,0,0,0);
  g.drawArrays(g.TRIANGLES,0,3);STATS.draws++;STATS.ms=STATS.ms*.8+(performance.now()-t0)*.2;pin(v);
  const busy=R.tw.length||kon||R.kick>t||R.fade;if(busy)wake();else if(!calm()&&frozen==null&&t-R.awake<4000){clearTimeout(R.idle);R.idle=setTimeout(wake,60)}}   // after four quiet seconds the flames stand still and nothing is drawn
function wake(){if(R&&!R.raf&&frozen==null)R.raf=requestAnimationFrame(draw)}
/* the page's own signs go where their things lie in the room: the numbers of the two decks */
function pin(v){const f=$1('.felt'),J=R.J,a=[-1,1].map(s=>proj(J,s*J.p[0],J.p[3]+J.p[2]*1.9,J.p[1])),k=J.f/(2*J.h*11);f.style.setProperty('--cabs',(v.s*k).toFixed(1)+'px');a.forEach((q,i)=>{f.style.setProperty('--px'+i,clamp(q[0]*v.s+v.x,44,v.W-44).toFixed(1)+'px');f.style.setProperty('--py'+i,(q[1]*v.s+v.y).toFixed(1)+'px')})}

/* ---------- hooks: the page draws first, then the room looks ---------- */
function after(){if(dead)return;const f=G&&$1('.felt');if(!f){close();return}if(!R&&!open())return;HTML.classList.add('cab');if(R.cv.parentNode!==f)f.appendChild(R.cv);if(R.felt!==f&&window.ResizeObserver){R.felt=f;if(!R.ro)R.ro=new ResizeObserver(wake);R.ro.disconnect();R.ro.observe(f)}clearTimeout(R.late);R.late=setTimeout(wake,420);if(!R.kind)dress(innerWidth>innerHeight&&!phone()?'laptop':'phone');sync()}
function start(){const _render=render;render=function(){const x=_render.apply(this,arguments);try{after()}catch(e){UI.lastErr='cab '+e;console.warn('cab',e&&e.stack);dead=true;close()}return x};
  const _kick=bfKick;bfKick=function(){const was=BF.kicking,x=_kick.apply(this,arguments);if(R&&BF.kicking&&!was){R.tw=[];const h=R.figs.find(f=>f.id[0]==='h'),K=.40;R.kick=clock()+K*1000;R.awake=clock();if(h){const x0=h.x,z0=h.z,y0=h.yaw,P=places(1).hero,X=.36,Y=.42,Z=.26;   // weight back, lunge, the foot of the holder strikes the oak below the lock at K, a short stop, home in one hop, two rocks
        go(0,.25,t=>{const e=soft(t);h.x=x0-.22*e;h.z=z0+.12*e;h.cl=mix(LEAN,.06,e);h.tilt=.08*e;h.turn=.20*e;h.y=0});go(.25,.15,t=>{const e=t*t;h.x=mix(x0-.22,X,e);h.z=mix(z0+.12,Z,e);h.y=Y*Math.sin(t*Math.PI/2);h.tilt=mix(.08,.34,t);h.turn=mix(.20,.62,soft(t));h.cl=.06;h.yaw=mix(y0,.05,e)});
        go(.40,.10,t=>{h.x=X;h.y=Y-.02*t;h.z=Z;h.tilt=.34;h.turn=.62+.07*t;h.cl=.06-.12*t});go(.50,.30,t=>{const e=soft(t);h.x=mix(X,P[0],e);h.z=mix(Z,P[1],e);h.y=(Y-.02)*(1-t)+.30*Math.sin(t*Math.PI)*(1-t*.3);h.tilt=.34*(1-e);h.turn=mix(.69,-.10,e);h.cl=mix(-.06,LEAN,t);h.yaw=mix(.05,P[3],e);h.size=mix(h.size,P[2],t)});go(.80,.60,t=>{stand(h,P);h.y=0;h.cl=LEAN;h.tilt=0;h.turn=-.10*Math.exp(-t*2.6)*Math.cos(t*Math.PI*4)*(1-t)},()=>{h.turn=0})}wake()}return x};
  const _rev=bfReveal;bfReveal=function(id,who){if(!R)return _rev(id,who);if(clock()-R.kick>900)R.kick=clock()+60;R.revealed=1;R.awake=clock();const S=now(),mine=S&&who===viewSeat(),mon=cd(id).t==='monster';wake();if(!mine)return;if(!mon)return _rev(id,who);bfHold(1);BF.ev={door0:0,door1:0,card:0};if(bfBossClip(id,who))return;UI.hold=Math.max(UI.hold||0,Date.now()+1200);
    let done=0;const end=()=>{if(!done){done=1;bfHold(0);BF.revClose=null}};BF.revClose=()=>{skip();end()};if(typeof sfx==='function')setTimeout(()=>sfx('roar'),420);go(.92,.01,()=>0,end)};
  addEventListener('pointerdown',()=>{if(R){R.awake=clock();if(!BF.kicking)skip();wake()}},true);addEventListener('keydown',()=>{if(R){R.awake=clock();wake()}},true);addEventListener('resize',()=>wake());document.addEventListener('visibilitychange',wake);
  if(G)render()}
/* does anything of the page lie over the door (shut) or over a monster? asked by the scenes */
function free(){if(!R||!R.ready)return 'room not on';const v=fit(),F=$1('.felt').getBoundingClientRect(),at=(x,y,z)=>{const q=proj(R.J,x,y,z);return [q[0]*v.s+v.x+F.left,q[1]*v.s+v.y+F.top]},P=[],m=R.figs.filter(f=>f.id[0]==='m');if(m.length)m.forEach(f=>[.35,.6,.92].forEach(k=>P.push([f.id,...at(f.x,.06+k*f.size,f.z)])));else [[-.7,.4],[.7,.4],[0,1.2],[-.6,1.9],[.6,1.9],[0,2.4]].forEach(q=>P.push(['door',...at(q[0],q[1],0)]));
  for(const [n,x,y] of P){if(y<F.top||y>F.bottom||x<0||x>innerWidth)return n+' lies outside the table';const e=document.elementFromPoint(x,y);if(e&&!e.matches('.felt,.arena,.bfdoor,.bfdoor *,.row.mons,.mon,.vs,.pile,.pile *,.gx-tag,.scn-tag'))return n+' is covered by '+(e.className||e.tagName)+' at '+Math.round(x)+','+Math.round(y)}return true}
window.CAB={stats:()=>Object.assign({on:!!R,ready:!!(R&&R.ready),dead,busy:R?R.tw.length:0,figs:R?R.figs.filter(f=>f.id!=='e').map(f=>[f.id,+f.x.toFixed(2),+f.z.toFixed(2),f.shown]):[],faces:faces.size},STATS),freeze:t=>{frozen=t;if(t==null)wake();else if(R)draw()},clock,now:()=>R,off:()=>{dead=true;close()},free,proj:(x,y,z)=>{const v=fit(),q=proj(R.J,x,y,z);return [q[0]*v.s+v.x,q[1]*v.s+v.y]}};
const css=document.createElement('link');css.rel='stylesheet';css.href=DIR+'cab.css?v='+V;document.head.appendChild(css);
Promise.all([fetch(DIR+'cab.glsl?v='+V).then(r=>r.text())]).then(a=>{FS=a[0];const w=()=>typeof render==='function'&&typeof BF!=='undefined'?start():setTimeout(w,40);w()}).catch(e=>console.warn('cab',e));
})();
