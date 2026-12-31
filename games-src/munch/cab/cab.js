/* The cab look (?look=cab, off by default; fetched by look3d.js only then): one real room, traced once by our own code (cab/trace.cpp), and in it, live and in the same light,
   the owner's card pictures as printed standees, their shadows, the flames, the puddle and the die (cab.glsl). Drawing only: it reads G after every render and never touches a rule.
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

/* ---------- the printed boards: the owner's picture, cut out along its outline with a rim of paper, or a small arched panel ---------- */
let cuts=null,sheet=null,busts=null;const BUST=['camp-pip','camp-grub','camp-morwen','camp-tansy'];const faces=new Map();
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function faceOf(c){const m=/src="([^"]+)"/.exec(svgArt(c,c.k)),k=[c.k,c.pic].find(q=>q&&DK_ART[q]);return [k||'~'+c.k,m?m[1]:DK_ART.title]}
function heroFace(p){const n=String(p.nm||'').split(/[ ,]/)[0].toLowerCase(),u=DK_PORT.has(n)?n:'hobb';return ['camp-'+u,'media/camp-'+u+'.webp']}
function face(key,src){if(!faces.has(key))faces.set(key,image(src).then(im=>{const N=512,m=canvas(N,N),x=m.getContext('2d',{willReadFrequently:true}),i=cuts.keys.indexOf(key),C=cuts.cell;x.imageSmoothingQuality='high';let cut=true;const bi=BUST.indexOf(key);
    if(bi>=0){x.filter='blur(2px)';x.drawImage(busts,bi*256,0,256,256,0,0,N,N);x.filter='none';const d=x.getImageData(0,0,N,N),a=d.data;for(let k=0;k<a.length;k+=4)a[k+3]=clamp((a[k]-110)*5,0,255);x.putImageData(d,0,0)}
    else if(i>=0){x.filter='blur(3px)';x.drawImage(sheet,i%cuts.cols*C,Math.floor(i/cuts.cols)*C,C,C,0,0,N,N);x.filter='none';const d=x.getImageData(0,0,N,N),a=d.data;for(let k=0;k<a.length;k+=4){a[k+3]=clamp((a[k]-96)*4,0,255)}x.putImageData(d,0,0)}
    else{x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N),a=d.data;if(a[3]<40&&a[N*4-1]<40){for(let k=3;k<a.length;k+=4)a[k]=clamp((a[k]-150)*4,0,255);x.putImageData(d,0,0)}
      else{cut=false;x.clearRect(0,0,N,N);x.beginPath();x.moveTo(62,500);x.lineTo(62,214);x.arc(256,214,194,Math.PI,0);x.lineTo(450,500);x.closePath();x.fill()}}
    // art inside the mask; round it a rim of the card's own paper, as scissors leave it
    if(cut){const s=canvas(N,N),q=s.getContext('2d',{willReadFrequently:true});q.filter='blur(15px)';q.drawImage(m,0,0);q.filter='none';const d=q.getImageData(0,0,N,N),a=d.data;for(let k=3;k<a.length;k+=4)a[k]=clamp((a[k]-58)*9,0,255);q.putImageData(d,0,0);x.clearRect(0,0,N,N);x.filter='blur(3px)';x.drawImage(s,0,0);x.drawImage(s,0,0);x.filter='none'}
    const art=canvas(N,N),y=art.getContext('2d');y.drawImage(m,0,0);y.globalCompositeOperation='source-in';y.drawImage(im,0,0,N,N);
    const rim=canvas(N,N),z=rim.getContext('2d',{willReadFrequently:true}),w=5;for(let k=0;k<20;k++)z.drawImage(m,Math.cos(k*Math.PI/10)*w,Math.sin(k*Math.PI/10)*w);z.globalCompositeOperation='source-in';z.fillStyle='#b8a47c';z.fillRect(0,0,N,N);z.globalCompositeOperation='source-over';z.drawImage(art,0,0);
    const a=z.getImageData(0,0,N,N).data;let x0=N,x1=0,y0=N,y1=0;for(let j=0;j<N;j+=2)for(let q=0;q<N;q+=2)if(a[(j*N+q)*4+3]>128){x0=Math.min(x0,q);x1=Math.max(x1,q);y0=Math.min(y0,j);y1=Math.max(y1,j)}
    // fitted into the square, foot at the lower edge; what is not board takes the paper's colour so that no dark seam shows
    const W=Math.max(1,x1-x0),H=Math.max(1,y1-y0),k=Math.min(500/W,506/H),c=canvas(N,N),t=c.getContext('2d',{willReadFrequently:true});t.imageSmoothingQuality='high';t.drawImage(rim,x0,y0,W,H,256-W*k/2,N-H*k,W*k,H*k);const d=t.getImageData(0,0,N,N),b=d.data;for(let q=0;q<b.length;q+=4)if(b[q+3]<250&&b[q+3]<128){b[q]=184;b[q+1]=164;b[q+2]=124}
    return {px:new Uint8Array(b.buffer),w:W*k/N,h:H*k/N,cut}}).catch(()=>null));if(faces.size>8)faces.delete(faces.keys().next().value);return faces.get(key)||Promise.resolve(null)}   // the last eight are kept, one megabyte each

/* ---------- the one graphics context ---------- */
const NAMES=['tShut','tOpen','tShutP','tOpenP','tWet','tKick'];
function open(){const cv=document.createElement('canvas');cv.id='cab';cv.setAttribute('aria-hidden','true');const g=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!g){dead=true;return null}
  const r=R={cv,g,ready:false,figs:[],tw:[],key:'',openAt:0,open:0,kick:-1e9,raf:0,awake:clock(),slots:Array(5).fill(null),tex:{},u:{},kind:'',die:null,q:1,slow:0,was:0};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(R===r){dead=true;close();if(G)render()}});
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error('cab '+g.getShaderInfoLog(o));return o};
  const p=r.p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error('cab '+g.getProgramInfoLog(p));
  g.useProgram(p);const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);r.u[a.name.replace('[0]','')]=g.getUniformLocation(p,a.name)}
  r.arr=g.createTexture();g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D_ARRAY,r.arr);g.texStorage3D(g.TEXTURE_2D_ARRAY,10,g.RGBA8,512,512,5);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,a,b);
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
const fig=(id,f,o)=>{const F=Object.assign({id,slot:R.slots.indexOf(null),x:0,y:0,z:1.45,yaw:0,tilt:0,lean:0,size:1.6,show:1,w:.5},o);if(F.slot<0)return null;R.slots[F.slot]=F;R.figs.push(F);const r=R;F.shown=false;face(f[0],f[1]).then(q=>{if(!q||R!==r||r.slots[F.slot]!==F)return;const g=r.g;g.activeTexture(g.TEXTURE6);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,F.slot,512,512,1,g.RGBA,g.UNSIGNED_BYTE,q.px);g.generateMipmap(g.TEXTURE_2D_ARRAY);F.face=q;F.shown=true;wake()});return F};
function drop(F){if(!F)return;R.slots[F.slot]=null;R.figs=R.figs.filter(q=>q!==F)}
const tall=c=>clamp(1.62+(c.lvl||1)*.028,1.62,2.05);
function places(n,help){const p=phone();return {hero:n?[p?-1.10:-1.45,1.50]:[p?-1.22:-1.75,p?2.2:1.9],help:[p?-.62:-2.35,p?.85:1.0],mon:n===1?[[p?.98:1.10,1.40]]:n===2?[[p?.34:.72,.80],[p?1.58:2.15,1.70]]:Array.from({length:n},(_,i)=>[(p?.30:.55)+i*(p?.62:.95),1.0+(i%2)*.55])}}
const slide=(F,x,z,w,d)=>{const a=F.x,b=F.z;go(w,d,t=>{const e=soft(t);F.x=mix(a,x,e);F.z=mix(b,z,e);F.y=Math.abs(Math.sin(t*Math.PI*2))*.07;F.lean=Math.sin(t*Math.PI*4)*.05*(1-t)})};
/* out of the dark: it comes hopping on its foot, lands hard and rocks once */
function enter(F,x,z,w){F.x=.28;F.z=-1.9;F.show=0;go(w,.62,t=>{F.show=1;const e=t*t*(3-2*t);F.z=mix(-1.9,z,e);F.x=mix(.28,x,soft(clamp((F.z+.1)/(z+.1),0,1)));F.y=Math.abs(Math.sin(t*Math.PI*2.5))*.20*(1-t*.4);F.tilt=.12*Math.sin(t*Math.PI*2.5)});go(w+.62,.55,t=>{F.y=0;F.tilt=-.20*Math.exp(-t*4)*Math.sin(t*13)*(1-t)})}
function sync(){const S=now();if(!S||!S.pl)return;const cb=S.cb,me=cb?cb.who:S.active,pl=S.pl[me],key=S.gid+':'+S.turn+':'+me,mons=cb?cb.mons:[],P=places(mons.length),wasOpen=R.open,O=S.out&&S.out.turn===S.turn&&!cb?S.out:null,first=!R.key,kick=R.revealed;R.revealed=0;
  if(R.gid!==S.gid){R.gid=S.gid;R.figs.slice().forEach(drop);R.tw=[]}
  let hero=R.figs.find(f=>f.id==='h'+me);if(hero&&!R.tw.length&&!kick&&(hero.x!==P.hero[0]||hero.z!==P.hero[1])){if(calm()||first){hero.x=P.hero[0];hero.z=P.hero[1]}else slide(hero,P.hero[0],P.hero[1],0,.35)}if(!hero&&pl){R.figs.filter(f=>f.id[0]==='h').forEach(drop);hero=fig('h'+me,heroFace(pl),{x:P.hero[0],z:P.hero[1],yaw:.34,size:1.40});if(hero&&!first&&!calm()){hero.x=-3.4;slide(hero,P.hero[0],P.hero[1],0,.5)}}
  const help=cb&&cb.help>=0?cb.help:-1;R.figs.filter(f=>f.id[0]==='p'&&f.id!=='p'+help).forEach(drop);if(help>=0&&!R.figs.some(f=>f.id==='p'+help)&&S.pl[help]){const F=fig('p'+help,heroFace(S.pl[help]),{x:calm()||first?P.help[0]:-3.4,z:P.help[1],yaw:.36,size:1.30});if(F&&!calm()&&!first)slide(F,P.help[0],P.help[1],.05,.6)}
  // the door: open while a card or a monster is out
  const want=!!(cb||S.kicked!=null||O&&O.won);if(want!==!!R.open){if(want){R.open=1;if(!kick&&!first&&!calm()&&clock()-R.kick>5e3)R.fade={a:0,b:1,t:clock()}}else{R.open=0;if(!calm()&&!first)R.fade={a:1,b:0,t:clock()}}}
  // the monsters
  const ids=mons.map(m=>'m'+m.id+(m.like!=null?'~'+m.like:''));
  R.figs.filter(f=>f.id[0]==='m'&&ids.indexOf(f.id)<0&&!f.gone).forEach(F=>{F.gone=true;if(calm()){drop(F);return}const won=!O||O.won;go(0,won?.5:.55,t=>{if(won){F.tilt=-1.5*t*t;F.z-=.004;F.show=t>.8?(1-t)*5:1}else{F.z=mix(F.z,-1.9,t*.2);F.show=t>.7?(1-t)/.3:1;F.y=Math.abs(Math.sin(t*9))*.1}},()=>drop(F))});
  mons.forEach((m,i)=>{const c=mdef(m);let F=R.figs.find(f=>f.id===ids[i]);const [x,z]=P.mon[i],size=tall(c)*(mons.length===1?phone()?1.08:1.15:mons.length===2?.80:.64);if(!F){F=fig(ids[i],faceOf(c),{x,z,yaw:-.34,size});if(F&&!calm()&&(!first||kick))enter(F,x,z,kick?Math.max(0,(R.kick+720-clock())/1000):.1)}else if((F.to||[F.x])[0]!==x&&!F.gone){slide(F,x,z,0,.35);F.size=size}if(F)F.to=[x,z]});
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
  const A=proj(J,0,fight?2.05:2.95,fight?1.4:0)[1],B=proj(J,0,-.02,fight?1.75:2.15)[1],u=J.f/(2*J.h*11);let s=ph?Math.min(W/4.95/u,(bot-top)/(B-A)):0;s=Math.max(s,W/J.w,H/J.ht);
  return {W,H,s,x:(W-J.w*s)/2,y:clamp(ph?Math.min(bot-B*s,fight?1e9:top-A*s+(H>300?26:4)):(H-J.ht*s)*.5,H-J.ht*s,0)}}
const proj=(J,x,y,z)=>{const q=[x-J.o[0],y-J.o[1],z-J.o[2]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=J.f/(2*J.h*-d(q,J.z));return [J.w/2+d(q,J.x)*k,J.f/2-d(q,J.y)*k]};
function draw(){if(!R)return;R.raf=0;if(!R.cv.isConnected||document.hidden||!R.ready)return;const t0=performance.now(),t=clock();run(t);if(!R)return;const kind=innerWidth>innerHeight&&!phone()?'laptop':'phone';if(kind!==R.kind){dress(kind);return}
  const v=fit();if(!v)return;const g=R.g,u=R.u,J=R.J,go_=R.tw.length||t-R.kick<1500;if(go_&&R.was&&frozen==null&&t-R.was>110){if(++R.slow>2){R.q=Math.max(.35,R.q*.6);R.slow=0}}R.was=go_?t:0;   // too slow: what moves is drawn smaller, what rests stays sharp
  const px=(go_?R.q:1)*Math.min(phone()?2.5:2,window.devicePixelRatio||1)*(typeof GFX!=='undefined'&&GFX.level==='low'?.7:1),cw=Math.round(v.W*px),ch=Math.round(v.H*px);if(R.cv.width!==cw||R.cv.height!==ch){R.cv.width=cw;R.cv.height=ch}g.viewport(0,0,cw,ch);
  let tk=(t-R.kick)/1000,kon=tk>=0&&tk<1.52,op=R.open,sx=0,sy=0;if(R.fade){const k=clamp((t-R.fade.t)/380,0,1);op=mix(R.fade.a,R.fade.b,soft(k));if(k>=1)R.fade=null}
  if(kon){op=1;let i=0;while(i<10&&TIMES[i+1]<tk)i++;g.uniform1f(u.uKick,PQ!=null&&R.kind==='phone'?0:i+clamp((tk-TIMES[i])/(TIMES[i+1]-TIMES[i]),0,1));g.uniform1f(u.uRest,clamp((tk-1.16)/.34,0,1));const a=5*Math.exp(-tk*10);sx=a*Math.sin(tk*95)*px;sy=a*.8*Math.cos(tk*80)*px}
  else if(R.kick>t&&R.kick-t<2e3)op=0;
  g.uniform1i(u.uKickOn,kon?1:0);g.uniform1f(u.uOpen,op);g.uniform2f(u.uSize,cw,ch);g.uniform1f(u.uS,v.s*px);g.uniform2f(u.uOff,v.x*px+sx,v.y*px+sy);g.uniform1f(u.uT,calm()?1.7:t/1000%600);
  g.uniform1f(u.uTorch,kon?flick(tk):1);g.uniform1f(u.uDust,calm()?0:kon?Math.min(1,tk*4):clamp(1-(t-R.awake-1500)/2500,0,1)*.55);
  const L=R.figs.filter(f=>f.shown&&f.show>0).sort((a,b)=>a.z-b.z),A=k=>new Float32Array(L.flatMap(k));R.vis=L.length;g.uniform1i(u.uN,L.length);
  if(L.length){const ord=L.map(f=>f.slot);const b=L.map(f=>{const cy=Math.cos(f.yaw),s=Math.sin(f.yaw),ct=Math.cos(f.tilt),st=Math.sin(f.tilt),cl=Math.cos(f.lean),sl=Math.sin(f.lean);let r=[cy,0,-s],n=[s,0,cy],w=[0,1,0];const u2=[w[0]*ct+n[0]*st,ct,w[2]*ct+n[2]*st],n2=[n[0]*ct,-st,n[2]*ct],r3=[r[0]*cl+u2[0]*sl,u2[1]*sl,r[2]*cl+u2[2]*sl],u3=[u2[0]*cl-r[0]*sl,u2[1]*cl,u2[2]*cl-r[2]*sl];return {r:r3,u:u3,n:n2,S:f.size/Math.max(f.face.h,f.face.w*.80)}});
    g.uniform4fv(u.uFp,A((f,i)=>[f.x,f.y,f.z,b[i].S]));g.uniform4fv(u.uFr,A((f,i)=>[...b[i].r,clamp(f.face.w*b[i].S*.50,.36,.80)]));g.uniform4fv(u.uFu,A((f,i)=>[...b[i].u,f.face.h*b[i].S]));g.uniform4fv(u.uFn,A((f,i)=>[...b[i].n,f.show]));g.uniform1iv(u.uFl,new Int32Array(ord))}
  if(R.die){const d=dieAt(R.die);g.uniform4fv(u.uDie,d.p);g.uniformMatrix3fv(u.uDieR,true,d.M)}else g.uniform4f(u.uDie,0,0,0,0);
  g.drawArrays(g.TRIANGLES,0,3);STATS.draws++;STATS.ms=STATS.ms*.8+(performance.now()-t0)*.2;pin(v);
  const busy=R.tw.length||kon||R.kick>t||R.fade;if(busy)wake();else if(!calm()&&frozen==null&&t-R.awake<4000){clearTimeout(R.idle);R.idle=setTimeout(wake,60)}}   // after four quiet seconds the flames stand still and nothing is drawn
function wake(){if(R&&!R.raf&&frozen==null)R.raf=requestAnimationFrame(draw)}
/* the page's own signs go where their things lie in the room: the numbers of the two decks */
function pin(v){const f=$1('.felt'),J=R.J,a=[proj(J,-J.p[0],J.p[3]+.28,J.p[1]),proj(J,J.p[0],J.p[3]+.28,J.p[1])],k=J.f/(2*J.h*11);f.style.setProperty('--cabs',(v.s*k).toFixed(1)+'px');a.forEach((q,i)=>{f.style.setProperty('--px'+i,clamp(q[0]*v.s+v.x,44,v.W-44).toFixed(1)+'px');f.style.setProperty('--py'+i,(q[1]*v.s+v.y).toFixed(1)+'px')})}

/* ---------- hooks: the page draws first, then the room looks ---------- */
function after(){if(dead)return;const f=G&&$1('.felt');if(!f){close();return}if(!R&&!open())return;HTML.classList.add('cab');if(R.cv.parentNode!==f)f.appendChild(R.cv);if(R.felt!==f&&window.ResizeObserver){R.felt=f;if(!R.ro)R.ro=new ResizeObserver(wake);R.ro.disconnect();R.ro.observe(f)}clearTimeout(R.late);R.late=setTimeout(wake,420);if(!R.kind)dress(innerWidth>innerHeight&&!phone()?'laptop':'phone');sync()}
function start(){const _render=render;render=function(){const x=_render.apply(this,arguments);try{after()}catch(e){UI.lastErr='cab '+e;console.warn('cab',e&&e.stack);dead=true;close()}return x};
  const _kick=bfKick;bfKick=function(){const was=BF.kicking,x=_kick.apply(this,arguments);if(R&&BF.kicking&&!was){R.tw=[];const h=R.figs.find(f=>f.id[0]==='h'),K=.40;R.kick=clock()+K*1000;R.awake=clock();if(h){const x0=h.x,z0=h.z;   // back, up, both feet into the oak, and home again
        go(0,.17,t=>{const e=soft(t);h.x=x0-.16*e;h.z=z0+.22*e;h.tilt=.22*e;h.lean=.06*e});go(.17,.23,t=>{const e=t*t;h.x=mix(x0-.16,-.86,e);h.z=mix(z0+.22,.62,e);h.y=.40*Math.sin(t*1.9);h.tilt=mix(.22,-.66,soft(t));h.lean=mix(.06,.22,t)});go(.40,.10,t=>{h.tilt=mix(-.66,.34,out3(t));h.lean=mix(.22,-.12,t);h.z=.62+.10*t;h.y=.40*Math.sin(1.9)*(1-t*.5)});go(.50,.36,t=>{const e=soft(t);h.x=mix(-.86,x0,e);h.z=mix(.72,z0,e);h.y=.19*(1-t)*(1-t)+.16*Math.sin(t*Math.PI);h.tilt=.34*(1-t)*(1-t);h.lean=-.12*(1-t)});go(.86,.40,t=>{h.y=0;h.tilt=.10*Math.exp(-t*4)*Math.sin(t*12)*(1-t);h.lean=0;h.x=x0;h.z=z0})}wake()}return x};
  const _rev=bfReveal;bfReveal=function(id,who){if(!R)return _rev(id,who);if(clock()-R.kick>900)R.kick=clock()+60;R.revealed=1;R.awake=clock();const S=now(),mine=S&&who===viewSeat(),mon=cd(id).t==='monster';wake();if(!mine)return;if(!mon)return _rev(id,who);bfHold(1);BF.ev={door0:0,door1:0,card:0};if(bfBossClip(id,who))return;UI.hold=Math.max(UI.hold||0,Date.now()+1200);
    let done=0;const end=()=>{if(!done){done=1;bfHold(0);BF.revClose=null}};BF.revClose=()=>{skip();end()};if(typeof sfx==='function')setTimeout(()=>sfx('roar'),520);go(1.0,.01,()=>0,end)};
  addEventListener('pointerdown',()=>{if(R){R.awake=clock();if(!BF.kicking)skip();wake()}},true);addEventListener('keydown',()=>{if(R){R.awake=clock();wake()}},true);addEventListener('resize',()=>wake());document.addEventListener('visibilitychange',wake);
  if(G)render()}
/* does anything of the page lie over the door (shut) or over a monster? asked by the scenes */
function free(){if(!R||!R.ready)return 'room not on';const v=fit(),F=$1('.felt').getBoundingClientRect(),at=(x,y,z)=>{const q=proj(R.J,x,y,z);return [q[0]*v.s+v.x+F.left,q[1]*v.s+v.y+F.top]},P=[],m=R.figs.filter(f=>f.id[0]==='m'&&f.face);if(m.length)m.forEach(f=>{const S=f.size/Math.max(f.face.h,f.face.w*.8);[.25,.5,.8].forEach(k=>P.push([f.id,...at(f.x,.1+k*f.face.h*S,f.z)]))});else [[-.7,.4],[.7,.4],[0,1.2],[-.6,1.9],[.6,1.9],[0,2.4]].forEach(q=>P.push(['door',...at(q[0],q[1],0)]));
  for(const [n,x,y] of P){if(y<F.top||y>F.bottom||x<0||x>innerWidth)return n+' lies outside the table';const e=document.elementFromPoint(x,y);if(e&&!e.matches('.felt,.arena,.bfdoor,.bfdoor *,.row.mons,.mon,.vs,.pile,.pile *,.gx-tag,.scn-tag'))return n+' is covered by '+(e.className||e.tagName)+' at '+Math.round(x)+','+Math.round(y)}return true}
window.CAB={stats:()=>Object.assign({on:!!R,ready:!!(R&&R.ready),dead,busy:R?R.tw.length:0,figs:R?R.figs.map(f=>[f.id,+f.x.toFixed(2),+f.z.toFixed(2),f.shown]):[],faces:faces.size},STATS),freeze:t=>{frozen=t;if(t==null)wake();else if(R)draw()},clock,now:()=>R,off:()=>{dead=true;close()},free,proj:(x,y,z)=>{const v=fit(),q=proj(R.J,x,y,z);return [q[0]*v.s+v.x,q[1]*v.s+v.y]}};
const css=document.createElement('link');css.rel='stylesheet';css.href=DIR+'cab.css?v='+V;document.head.appendChild(css);
Promise.all([fetch(DIR+'cab.glsl?v='+V).then(r=>r.text()),fetch(DIR+'outlines.json?v='+V).then(r=>r.json()),image(DIR+'outlines.webp?v='+V),image(DIR+'heroes.webp?v='+V)]).then(a=>{FS=a[0];cuts=a[1];sheet=a[2];busts=a[3];const w=()=>typeof render==='function'&&typeof BF!=='undefined'?start():setTimeout(w,40);w()}).catch(e=>console.warn('cab',e));
})();
