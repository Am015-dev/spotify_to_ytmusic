// ===================== Tidewake: the sea chart (the board) =====================
// Vector drawing of the board and every piece on it, so it is sharp at any pixel ratio. It replaces the drawing methods of the kit's flat board
// (TWKit.R2); the kit keeps the state, the movement and the picking. World units: one square = 1, the middle of the chart = 0,0.
// Light water, dark pieces: squares, wake lines, junks and leviathans are the clearest things on it.
(function(){
'use strict';
const R=TWKit.R2,S=TWKit._S,K=TWKit._K,N=7,G=3.5,V=4.08,INK='#10262d',NS='http://www.w3.org/2000/svg';
const f=v=>Math.round(v*1000)/1000;
const add=(p,html,attrs)=>{const g=document.createElementNS(NS,'g');for(const k in attrs||{})g.setAttribute(k,attrs[k]);g.innerHTML=html;p.appendChild(g);return g};
// chart styles, ship woods and sails: the ones after the first are Journey rewards (journey.js)
const CHARTS={
 old:{nm:'Old chart',sea:'#b4d8cf',sea2:'#a9d0c7',shoal:'#d5e6cf',grid:'#4f8a8c',paper:'#ecdcb0',ink:INK,tile:'#17616b',tile2:'#0f4a54',wake:'#fff4d2',band:'#6b4a22'},
 dawn:{nm:'Dawn',sea:'#c6e6dc',sea2:'#bbdfd5',shoal:'#f3e3c4',grid:'#5d9a94',paper:'#f6d9bb',ink:'#2b2333',tile:'#1f7a7c',tile2:'#155d62',wake:'#fff6dc',band:'#a8522f'},
 storm:{nm:'Storm',sea:'#a9bfc6',sea2:'#9db5bd',shoal:'#c9d3cc',grid:'#56727d',paper:'#d3d5c8',ink:'#131f2b',tile:'#2b4a63',tile2:'#1c3449',wake:'#f2f7ff',band:'#33495a'},
 lantern:{nm:'Lantern night',sea:'#a5c4bd',sea2:'#99bab4',shoal:'#d8cfa5',grid:'#4a6f74',paper:'#e8c98a',ink:'#1b1430',tile:'#3b2f63',tile2:'#291f4a',wake:'#ffe3a0',band:'#7a4a12'}};
const WOODS={oak:['#8d5a30','#5d3617'],teak:['#b9793b','#7b4a1c'],cedar:['#a3452f','#6d2417'],ebony:['#3a3338','#1c171b'],driftwood:['#b9b09a','#7d735e'],lacquer:['#7a1f3a','#480e20']};
const SAILS={plain:'',stripes:'M-.2-.28L.26-.19M-.2-.12L.27-.05',sun:'sun',moon:'moon',scales:'scales',stars:'stars',lantern:'lantern'};
const LOOK=window.TWLOOK={chart:'old',wood:'oak',sail:'plain',CHARTS,WOODS,SAILS};
const style=()=>CHARTS[LOOK.chart]||CHARTS.old;
const PORT=[[1/3,0],[2/3,0],[1,1/3],[1,2/3],[2/3,1],[1/3,1],[0,2/3],[0,1/3]],NORM=[[0,1],[0,1],[-1,0],[-1,0],[0,-1],[0,-1],[1,0],[1,0]];
function wake(a,b,s,x,y){const p=PORT[a],q=PORT[b],n=NORM[a],m=NORM[b],k=Math.max(.17,Math.min(.5,Math.hypot(p[0]-q[0],p[1]-q[1])*.55)),z=(u,v)=>f(x+u*s)+' '+f(y+v*s);
  return 'M'+z(p[0],p[1])+'C'+z(p[0]+n[0]*k,p[1]+n[1]*k)+' '+z(q[0]+m[0]*k,q[1]+m[1]*k)+' '+z(q[0],q[1])}
// one current tile, the same drawing on the board, in the hand and in the rules: dark sea, four cream wake lines with a dark edge
function tileArt(paths,s,x,y,o){const c=style();o=o||{};let h=`<rect x="${f(x+s*.015)}" y="${f(y+s*.015)}" width="${f(s*.97)}" height="${f(s*.97)}" rx="${f(s*.07)}" fill="${c.tile}" stroke="${o.edge||c.ink}" stroke-width="${f(s*(o.edge?.035:.025))}"/>`;
  h+=`<path d="M${f(x+s*.12)} ${f(y+s*.2)}q${f(s*.05)}-${f(s*.05)} ${f(s*.1)} 0t${f(s*.1)} 0M${f(x+s*.66)} ${f(y+s*.84)}q${f(s*.05)}-${f(s*.05)} ${f(s*.1)} 0t${f(s*.1)} 0" fill="none" stroke="${c.wake}" stroke-opacity=".22" stroke-width="${f(s*.018)}" stroke-linecap="round"/>`;
  const ds=paths.map(p=>wake(p[0],p[1],s,x,y));
  // each line lies over the one before it, so a crossing reads as over and under
  for(const d of ds)h+=`<path d="${d}" fill="none" stroke="${c.tile2}" stroke-width="${f(s*.15)}"/><path d="${d}" fill="none" stroke="${c.wake}" stroke-width="${f(s*.075)}"/>`;
  return h}
TWKit.cardSVG=function(paths,o){o=o||{};paths=TWKit.rotate(paths,o.rot||0);const z=o.size||120;
  return `<svg xmlns="${NS}" width="${z}" height="${z}" viewBox="0 0 100 100">${tileArt(paths,100,0,0,o.selected?{edge:'#ffc53d'}:null)}</svg>`};
// ---------------------------------------------------------------- leviathans: a face you can read at 44 px, foam at the neck, no tile and no alarm colour
// hd: 0 horned dragon, 1 crested eel, 2 old turtle with one great eye; three deep body colours, light on the belly
const LK=[[0,'#3a3470','#7d78bd'],[1,'#7a2f55','#c98aa4'],[0,'#1f4b4d','#6fa79a'],[1,'#3a3470','#7d78bd'],[1,'#1f4b4d','#6fa79a'],[0,'#7a2f55','#c98aa4'],[1,'#5b3a1f','#c39a63'],[0,'#5b3a1f','#c39a63'],[2,'#235a5e','#8fc0a8'],[0,'#1c1a24','#77708a']];
function levArt(id){const l=LK[id]||LK[0],b=l[1],p=l[2],I=INK,st=`stroke="${I}" stroke-width=".03" stroke-linejoin="round" stroke-linecap="round"`;let h='';
  h+=`<ellipse cy=".34" rx=".45" ry=".13" fill="${style().tile2}" opacity=".45"/>`;
  // the back rises left and right of the head
  h+=`<path d="M-.45 .34Q-.44 .02 -.3 .02Q-.17 .02 -.16 .34Z" fill="${b}" ${st}/><path d="M.45 .34Q.44 .02 .3 .02Q.17 .02 .16 .34Z" fill="${b}" ${st}/><path d="M-.37 .06L-.4-.05L-.3 .02M.37 .06L.4-.05L.3 .02" fill="${p}" ${st}/>`;
  if(l[0]===2){h+=`<path d="M-.31 .36Q-.37-.3 0-.38Q.37-.3 .31 .36Z" fill="${b}" ${st}/><path d="M-.18-.3Q0-.44 .18-.3" fill="none" stroke="${p}" stroke-width=".05" stroke-linecap="round"/><circle cy="-.07" r=".155" fill="#fff3c8" ${st}/><circle cy="-.06" r=".075" fill="${I}"/><circle cx="-.03" cy="-.09" r=".025" fill="#fff"/><path d="M-.19 .17Q0 .27 .19 .17" fill="none" ${st}/><circle cx="-.21" cy="-.2" r=".03" fill="${p}"/><circle cx=".22" cy="-.17" r=".025" fill="${p}"/>`}
  else{
    if(l[0]===0){const crown=id===9;h+=crown?`<path d="M-.2-.2L-.33-.33L-.27-.45L-.17-.33L-.12-.48L-.02-.33L.05-.49L.12-.32L.24-.46L.24-.32L.36-.34L.2-.2Z" fill="#d8604a" ${st}/>`:`<path d="M-.15-.2Q-.4-.22 -.38-.46Q-.27-.34 -.07-.31ZM.15-.2Q.4-.22 .38-.46Q.27-.34 .07-.31Z" fill="#f3e3b8" ${st}/>`}
    else h+=`<path d="M-.2-.14L-.38-.24L-.24-.29L-.27-.43L-.1-.36L0-.49L.1-.36L.27-.43L.24-.29L.38-.24L.2-.14Z" fill="${p}" ${st}/>`;
    h+=`<path d="M-.15 .36L-.13 .12Q-.27 .04 -.26-.13Q-.24-.33 0-.34Q.24-.33 .26-.13Q.27 .04 .13 .12L.15 .36Z" fill="${b}" ${st}/>`;
    h+=`<path d="M-.15 .02Q0-.07 .15 .02Q.15 .19 0 .2Q-.15 .19 -.15 .02Z" fill="${p}" ${st}/><path d="M-.115 .1Q0 .145 .115 .1L.07 .165L.035 .115L0 .17L-.035 .115L-.07 .165Z" fill="#fff" stroke="${I}" stroke-width=".016" stroke-linejoin="round"/><circle cx="-.05" cy=".025" r=".014" fill="${I}"/><circle cx=".05" cy=".025" r=".014" fill="${I}"/>`;
    h+=`<path d="M-.215-.17L-.05-.09Q-.09-.015 -.16-.045Q-.215-.08 -.215-.17ZM.215-.17L.05-.09Q.09-.015 .16-.045Q.215-.08 .215-.17Z" fill="#ffcb3a" stroke="${I}" stroke-width=".024" stroke-linejoin="round"/><circle cx="-.125" cy="-.085" r=".027" fill="${I}"/><circle cx=".125" cy="-.085" r=".027" fill="${I}"/>`}
  return h+`<path d="M-.47 .35Q-.4 .26 -.32 .34Q-.24 .25 -.16 .35Q-.08 .27 0 .36Q.08 .27 .16 .35Q.24 .25 .32 .34Q.4 .26 .47 .35Q.3 .47 0 .47Q-.3 .47 -.47 .35Z" fill="#fff" stroke="${I}" stroke-width=".022" stroke-linejoin="round"/>`}
const box=(h,z)=>`<svg xmlns="${NS}" width="${z}" height="${z}" viewBox="-.5 -.5 1 1">${h}</svg>`,url=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
window.levURL=(id,z)=>url(box(levArt(id),z||96));
// the leviathan card in the rules and in the window you get when you tap one: its face, and round it what each die face makes it do
TWKit.leviathanSVG=function(arrows,o){o=o||{};const id=o.id!=null?o.id:0,z=o.size||120;let h=`<rect width="100" height="100" rx="9" fill="${style().sea}" stroke="${INK}" stroke-width="2"/><g transform="translate(50 50) scale(50)">${levArt(id)}</g>`;
  for(const a of arrows||[]){const d=(a.dir+(o.rot||0)*2)%8,t=(d*45-90)*Math.PI/180,x=50+Math.cos(t)*(d&1?52:40),y=50+Math.sin(t)*(d&1?52:40);
    h+=d&1?`<g transform="translate(${f(x)} ${f(y)})"><circle r="8.5" fill="${a.g?'#f3c957':'#9cc3ff'}" stroke="${INK}" stroke-width="1.6"/><text y="4.200" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}" font-family="sans-serif">${a.n}</text></g>`
      :`<g transform="translate(${f(x)} ${f(y)})"><path transform="rotate(${d*45})" d="M0-11L10 2V9H-10V2Z" fill="${a.g?'#f3c957':'#9cc3ff'}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><text y="6" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}" font-family="sans-serif">${a.n}</text></g>`}
  return `<svg xmlns="${NS}" width="${z}" height="${z}" viewBox="0 0 100 100">${h}</svg>`};
// ---------------------------------------------------------------- junks: one clean piece, the sail carries the captain's colour and shape
const SH=['M10 4l6 11H4z','M10 5.2a4.8 4.8 0 1 0 .01 0z','M10 3.6l5.6 6.4L10 16.4 4.4 10z','M5.4 5.4h9.2v9.2H5.4z','M10 3.4l2 4.6 4.9.4-3.7 3.2 1.1 4.9-4.3-2.6-4.3 2.6 1.1-4.9L3.1 8.4 8 8z','M7 4.6h6l3.2 5.4-3.2 5.4H7L3.8 10z','M10 16L4.4 10a3.3 3.3 0 0 1 5.6-3.6A3.3 3.3 0 0 1 15.6 10z','M8 4h4v4h4v4h-4v4H8v-4H4V8h4z'],INKED=[0,1,0,0,0,1,1,1];
const MAIN='M-.1 .1L-.13-.29Q.1-.4 .27-.22L.29 .1Z';
function sailMark(k){const s='fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".035"';
  return k==='stripes'?`<path d="M-.14-.2L.3-.13M-.14-.04L.3 .02" ${s.replace('.035','.07')}/>`:k==='sun'?`<circle cx=".08" cy="-.1" r=".19" fill="#ffd45a" fill-opacity=".75"/><path d="M.08-.38V.2M-.2-.1H.36M-.12-.3L.28 .1M.28-.3L-.12 .1" stroke="#ffd45a" stroke-width=".03"/>`
   :k==='moon'?`<path d="M.2-.27A.2 .2 0 1 0 .22 .06A.16 .16 0 1 1 .2-.27Z" fill="#fff6d8" fill-opacity=".8"/>`:k==='scales'?`<path d="M-.13-.22q.05 .08 .1 0t.1 0 .1 0 .1 0M-.13-.12q.05 .08 .1 0t.1 0 .1 0 .1 0M-.13-.02q.05 .08 .1 0t.1 0 .1 0 .1 0M-.13 .07q.05 .08 .1 0t.1 0 .1 0 .1 0" ${s}/>`
   :k==='stars'?`<g fill="#fff6d8"><circle cx="-.06" cy="-.23" r=".022"/><circle cx=".22" cy="-.2" r=".026"/><circle cx="-.05" cy=".04" r=".026"/><circle cx=".23" cy=".04" r=".022"/><circle cx=".07" cy="-.31" r=".018"/></g>`:k==='lantern'?`<rect x="-.03" y="-.24" width=".22" height=".28" rx=".07" fill="#ffc53d" fill-opacity=".7"/>`:''}
function junkArt(color,o){o=o||{};const c=TWKit.SHIP_COLORS[color%8],w=WOODS[o.wood]||WOODS.oak,st=`stroke="${INK}" stroke-width=".03" stroke-linejoin="round" stroke-linecap="round"`,id='jc'+color+(o.uid||'');
  return `<path d="M.08 .1V-.42" ${st}/>${o.me?`<path d="M.08-.44L.32-.385L.08-.33Z" fill="#ffc53d" ${st}/>`:''}<path d="M-.31 .08L-.33-.12Q-.23-.19 -.15-.15L-.13 .08Z" fill="${c.sail}" ${st}/>`+
   `<clipPath id="${id}"><path d="${MAIN}"/></clipPath><path d="${MAIN}" fill="${c.sail}"/><g clip-path="url(#${id})">${sailMark(o.sail)}<path d="M-.14-.17L.3-.12M-.14-.04L.3-.01" stroke="${INK}" stroke-opacity=".35" stroke-width=".018"/></g><path d="${MAIN}" fill="none" ${st}/>`+
   `<path transform="translate(.085 -.095) scale(.0155) translate(-10 -10)" d="${SH[color%8]}" fill="${INKED[color%8]?INK:'#fff'}" stroke="${INKED[color%8]?'none':INK}" stroke-width="1.1"/>`+
   `<path d="M-.4 .02L-.29 .1H.27L.4 .02Q.38 .27 .2 .29H-.2Q-.37 .27 -.4 .02Z" fill="${w[0]}" ${st}/><path d="M-.31 .17H.32" stroke="${w[1]}" stroke-width=".035" stroke-linecap="round"/><path d="M-.36 .31Q-.27 .25 -.18 .31T0 .31T.18 .31T.36 .31" fill="none" stroke="#fff" stroke-width=".045" stroke-linecap="round"/>`}
window.junkURL=(color,o,z)=>url(`<svg xmlns="${NS}" width="${z||96}" height="${z||96}" viewBox="-.46 -.5 .92 .92">${junkArt(color,o)}</svg>`);
const mine=s=>{try{return s.id==='s'+youSeat()&&!hotSeat()}catch(e){return false}};
// ---------------------------------------------------------------- the board itself
R.build=function(){const host=K.fallback;if(!host)return;const c=style();host.innerHTML='';host.setAttribute('data-tw2d','1');
  const svg=document.createElementNS(NS,'svg');R.svg=svg;svg.style.background='#ecd9b0';for(const [k,v] of [['viewBox',`${-V} ${-V} ${2*V} ${2*V}`],['role','img'],['data-gx-skip','1'],['aria-label','The sea chart, 7 by 7 squares'],['style','width:100%;height:100%;display:block;touch-action:manipulation;user-select:none']])svg.setAttribute(k,v);host.appendChild(svg);
  const sty=document.createElementNS(NS,'style');sty.textContent='.tw-spin{animation:twspin 7s linear infinite}@keyframes twspin{to{transform:rotate(-360deg)}}.tw-fade{transition:opacity .3s}@media (prefers-reduced-motion:reduce){.tw-spin{animation:none}}';svg.appendChild(sty);
  let h=`<rect x="${-V}" y="${-V}" width="${2*V}" height="${2*V}" fill="${c.paper}"/>`;
  // the chart border: a ruled map scale, black and white by half squares
  const e=V-.05,q=.075;h+=`<rect x="${-e}" y="${-e}" width="${2*e}" height="${2*e}" fill="none" stroke="${c.band}" stroke-width=".02"/>`;for(let i=0;i<14;i++)if(i%2){const a=-G+i*.5;h+=`<path d="M${a} ${-e+q/2}h.5M${a} ${e-q/2}h.5M${-e+q/2} ${a}v.5M${e-q/2} ${a}v.5" stroke="${c.band}" stroke-width="${q}"/>`}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)h+=`<rect x="${x-G}" y="${y-G}" width="1" height="1" fill="${x%6===0||y%6===0?c.shoal:(x+y)%2?c.sea2:c.sea}"/>`;
  h+=`<image href="media/compass-rose.webp" x="-2.65" y="-2.65" width="4.300" height="4.300" opacity=".13"/>`;
  let gl='';for(let i=1;i<N;i++)gl+=`M${i-G} ${-G}V${G}M${-G} ${i-G}H${G}`;h+=`<path d="${gl}" stroke="${c.grid}" stroke-width=".022" fill="none"/>`;
  // the outer ring is the shoals: the printed numbers never name it, so no leviathan can rise there
  h+=`<rect x="${1-G}" y="${1-G}" width="5" height="5" fill="none" stroke="${c.ink}" stroke-width=".035" stroke-dasharray=".12 .1"/><rect x="${-G}" y="${-G}" width="7" height="7" fill="none" stroke="${c.ink}" stroke-width=".05"/>`;
  const T=`font-family="'Alegreya Sans',sans-serif" font-size=".290" fill="${c.ink}"`;
  h+=`<text x="0" y="${G+.37}" text-anchor="middle" ${T} data-shoal="1">Outer ring: no leviathan rises here</text>`;
  // gold die = column, blue die = row: the numbers wear the colours of the dice
  for(const [u,i] of [[-2,'1'],[-1,'2'],[0,'3·4'],[1,'5'],[2,'6']]){h+=`<g font-family="'Alegreya Sans',sans-serif" font-weight="700" font-size="${i.length>1?.24:.3}" text-anchor="middle"><circle cx="${u}" cy="${-G-.31}" r=".18" fill="#f3c957" stroke="${c.ink}" stroke-width=".025"/><text x="${u}" y="${-G-.21}" fill="${INK}">${i}</text><circle cx="${-G-.31}" cy="${-u}" r=".18" fill="#2f66bd" stroke="${c.ink}" stroke-width=".025"/><text x="${-G-.31}" y="${.1-u}" fill="#fff">${i}</text></g>`}
  let sm='';for(let i=0;i<N;i++)for(const k of [1/3,2/3]){const u=i+k-G;sm+=`M${f(u-.07)} ${-G-.13}h.14l-.07 .13zM${f(u-.07)} ${G+.13}h.14l-.07-.13zM${-G-.13} ${f(u-.07)}v.14l.13-.07zM${G+.13} ${f(u-.07)}v.14l-.13-.07z`}h+=`<path d="${sm}" fill="#fff" stroke="${c.ink}" stroke-width=".025" stroke-linejoin="round"/>`;
  add(svg,h);
  for(const k of ['gLine','gTiles','gLegal','gSpecial','gLev','gWave','gGhost','gHover','gShips','gRoute','gDice','gFx'])R[k]=add(svg,'',k==='gLine'||k==='gGhost'||k==='gRoute'||k==='gHover'||k==='gFx'?{'pointer-events':'none'}:{});
  svg.insertBefore(R.gLegal,R.gGhost);
  let hit='';for(let y=0;y<N;y++)for(let x=0;x<N;x++)hit+=`<rect x="${x-G}" y="${y-G}" width="1" height="1" fill="transparent" class="tw2-sq" data-c="${x}" data-r="${y}"/>`;add(svg,hit);
  svg.addEventListener('click',ev=>{if(K.onClick)K.onClick(R.pick(ev.clientX,ev.clientY),ev)});
  svg.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'){const p=R.hover(ev.clientX,ev.clientY);if(K.onHover)K.onHover(p,ev)}});svg.addEventListener('pointerleave',()=>R.hover(null));
  const each=(o,fn)=>Object.keys(o).forEach(k=>fn(o[k]));each(S.tiles,t=>R.tile(t,true));each(S.levs,l=>R.lev(l));each(S.ships,s=>R.ship(s));each(S.gates,g=>R.gate(g.c,g.r,true,g));each(S.mael,m=>R.mael(m.c,m.r,true));R.legal();R.ghost();R.line()};
R.toWorld=function(x,y){const b=R.svg.getBoundingClientRect(),s=Math.min(b.width,b.height)/(2*V);return [(x-b.left-b.width/2)/s,(y-b.top-b.height/2)/s]};
R.hover=function(x,y){if(!R.svg)return null;R.gHover.innerHTML='';S.hover=null;if(x==null)return null;const p=R.pick(x,y);if(p&&p.kind==='square'){S.hover={c:p.c,r:p.r};R.gHover.innerHTML=`<rect x="${p.c-G+.03}" y="${p.r-G+.03}" width=".94" height=".94" rx=".06" fill="none" stroke="${style().ink}" stroke-width=".035"/>`}return p};
R.legal=function(){if(!R.svg)return;R.gLegal.innerHTML=S.legal.map(s=>`<rect x="${s.c-G+.035}" y="${s.r-G+.035}" width=".93" height=".93" rx=".07" fill="#fff" fill-opacity=".4" stroke="#c98a00" stroke-width=".06"/>`).join('')};
R.tileInner=(paths,c,r)=>tileArt(paths,1,c-G,r-G);
R.tile=function(T,now){if(!R.svg)return;if(T.node)T.node.remove();T.node=add(R.gTiles,R.tileInner(T.paths,T.c,T.r),{'data-c':T.c,'data-r':T.r,'pointer-events':'none',class:'tw-fade'});if(now)return;T.node.style.opacity=.2;requestAnimationFrame(()=>{if(T.node)T.node.style.opacity=1})};
const WHO={},_pl=TWKit.placeLeviathan;TWKit.placeLeviathan=function(c,r,o){WHO[c+','+r]=o&&o.arrows&&o.arrows.id||0;return _pl(c,r,o)};   // which leviathan stands on a square
const levBadge=id=>{const l=LEV[id];return l?`<circle cx=".33" cy="-.33" r=".15" fill="${l.gold?'#f3c957':'#2f66bd'}" stroke="${INK}" stroke-width=".03"/><text x=".33" y="-.25" text-anchor="middle" font-family="sans-serif" font-size=".23" font-weight="700" fill="${l.gold?INK:'#fff'}">${l.order}</text>`:''};
R.lev=function(L){if(!R.svg)return;if(L.node)L.node.remove();const id=WHO[L.c+','+L.r]||0;
  L.node=add(R.gLev,`<g transform="translate(${L.c-G+.5} ${L.r-G+.5})"><g class="lv">${levArt(id)}</g>${levBadge(id)}</g>`,{'pointer-events':'none','data-lev':id})};
R.ship=function(s){if(!R.svg)return;if(s.node)s.node.remove();const me=mine(s);s.node=add(R.gShips,'',{'data-ship':s.id,'pointer-events':'none'});
  s.hull=add(s.node,`<path d="M.43-.1L.56 0L.43 .1Z" fill="${TWKit.SHIP_COLORS[s.color%8].sail}" stroke="${INK}" stroke-width=".028" stroke-linejoin="round"/>`);
  s.sail=add(s.node,junkArt(s.color,me?{me:1,wood:LOOK.wood,sail:LOOK.sail,uid:s.id}:{uid:s.id}));s.sailRot=s.sail};
// the Maelstrom may lie on the Rift Gate's square: both stay readable, the whirlpool up left, the gate small on top at the lower right
function share(c,r){const q=l=>R.gSpecial.querySelector(`[data-id="${l+c+','+r}"]`),g=q('g'),m=q('m'),x=c-G+.5,y=r-G+.5,both=g&&m;
  if(m)m.setAttribute('transform',both?`translate(${x-.13} ${y-.13}) scale(.74)`:`translate(${x} ${y})`);if(g){g.setAttribute('transform',both?`translate(${x+.21} ${y+.21}) scale(.56)`:`translate(${x} ${y})`);R.gSpecial.appendChild(g)}}
// painted expansion pictures (media/exp-x1-*.webp) when the file is there, else the drawing below
const painted=(name,w)=>{const u=window.gxExp&&gxExp(name);return u?`<image href="${u}" x="${-w/2}" y="${-w/2}" width="${w}" height="${w}"/>`:''};
R.gate=function(c,r,on){if(!R.svg)return;const id='g'+c+','+r,old=R.gSpecial.querySelector(`[data-id="${id}"]`);if(old)old.remove();if(!on){share(c,r);return}
  add(R.gSpecial,painted('tile-rift',.92)||`<circle r=".43" fill="#d9a441" stroke="${INK}" stroke-width=".035"/><circle r=".34" fill="#3a1f6b" stroke="${INK}" stroke-width=".03"/><g class="tw-spin"><path d="M0-.27A.27 .27 0 0 1 .27 0M0 .27A.27 .27 0 0 1-.27 0M0-.15A.15 .15 0 0 0-.15 0M0 .15A.15 .15 0 0 0 .15 0" fill="none" stroke="#d6bcff" stroke-width=".06" stroke-linecap="round"/></g><circle r=".05" fill="#fff"/>`,{'data-id':id,'pointer-events':'none',transform:`translate(${c-G+.5} ${r-G+.5})`});share(c,r)};
R.mael=function(c,r,on){if(!R.svg)return;const id='m'+c+','+r,old=R.gSpecial.querySelector(`[data-id="${id}"]`);if(old)old.remove();if(!on){share(c,r);return}
  add(R.gSpecial,(painted('tile-maelstrom',.94)||`<circle r=".47" fill="#0d3f4c" stroke="${INK}" stroke-width=".03"/><g class="tw-spin" fill="none" stroke-linecap="round"><path d="M.4 0A.4 .4 0 0 0-.05-.4M-.4 0A.4 .4 0 0 0 .05 .4" stroke="#fff" stroke-width=".07"/><path d="M0-.27A.27 .27 0 0 0-.27 .04M0 .27A.27 .27 0 0 0 .27-.04" stroke="#8fd6d0" stroke-width=".07"/><path d="M.14 0A.14 .14 0 0 0 0-.14" stroke="#fff" stroke-width=".05"/></g><circle r=".06" fill="${INK}"/>`)+maelNums(c,r),{'data-id':id,'pointer-events':'none',transform:`translate(${c-G+.5} ${r-G+.5})`});share(c,r)};
// the printed arrows 1-4: which way each die face takes the whirlpool, turned as the tile was laid
const maelNums=(c,r)=>{const g=G_(),m=g&&(g.arr&&g.arr.k==='M'&&g.arr.x===c&&g.arr.y===r?g.arr:g.mons.find(q=>q.k==='M')),rot=m?m.r:0;
  return [1,2,3,4].map(n=>{const d=DIR[(n-1+rot)%4],x=d[0]*.33,y=d[1]*.33;return `<circle cx="${x}" cy="${y}" r=".13" fill="#ffc53d" stroke="${INK}" stroke-width=".03"/><text x="${x}" y="${y+.075}" text-anchor="middle" font-family="'Alegreya Sans',sans-serif" font-weight="700" font-size=".22" fill="${INK}">${n}</text>`}).join('')};
const need=()=>{try{return G_()&&G_().wave?waveStr():2}catch(e){return 2}},G_=()=>window.TW_G&&window.TW_G();
R.waveTile=function(c,r,on){if(!R.svg)return;const id='w'+c+','+r,old=R.gWave.querySelector(`[data-id="${id}"]`);if(old)old.remove();if(!on)return;const g=G_(),rot=g&&g.wave?g.wave.r:0;
  // a cresting wave, an arrow the way it rolls, and the number a junk in its line must reach on one die
  add(R.gWave,'<g class="wv">'+(painted('tile-rogue',.96)||`<path d="M-.46 .36C-.36-.12 -.1-.42 .16-.34C.36-.28 .4-.04 .22 .04C.24-.1 .1-.14 .04-.02C-.04 .16 .16 .3 .46 .36Z" fill="#2f7fc4" stroke="${INK}" stroke-width=".035" stroke-linejoin="round"/><path d="M-.3 .24C-.22-.04 -.06-.22 .12-.24" fill="none" stroke="#fff" stroke-width=".055" stroke-linecap="round"/>`)+`<path transform="rotate(${rot*90}) translate(0 -.56)" d="M0-.12L.15 .06H-.15Z" fill="#ffc53d" stroke="${INK}" stroke-width=".03" stroke-linejoin="round"/></g><g class="wsign" transform="translate(0 .36)"><rect x="-.36" y="-.13" width=".72" height=".26" rx=".1" fill="#2f66bd" stroke="${INK}" stroke-width=".03"/><text y=".08" text-anchor="middle" font-family="'Alegreya Sans',sans-serif" font-weight="700" font-size=".23" fill="#fff">roll ${need()}+</text></g>`,{'data-id':id,'data-wave':c+','+r,'pointer-events':'none',transform:`translate(${c-G+.5} ${r-G+.5})`})};
// a leviathan on the wave's square: the wave moves to the lower left corner, its sign stays readable beside it
function waveShare(){if(R.gWave)for(const w of R.gWave.children){const on=!!S.levs[w.getAttribute('data-wave')],a=w.querySelector('.wv'),b=w.querySelector('.wsign'),t=on?'translate(-.24 .2) scale(.58)':'translate(0 0)';if(a.getAttribute('transform')!==t){a.setAttribute('transform',t);b.setAttribute('transform',on?'translate(.1 .39)':'translate(0 .36)')}}}
const markerArt=window.markerArt=n=>(painted('marker-rogue',.56)||`<rect x="-.25" y="-.2" width=".5" height=".4" rx=".1" fill="#2f7fc4" stroke="${INK}" stroke-width=".03"/>`)+`<text y=".1" text-anchor="middle" font-family="'Alegreya Sans',sans-serif" font-weight="700" font-size=".3" fill="#fff" stroke="${INK}" stroke-width=".06" paint-order="stroke">${n}+</text>`;
// the strength stands on the wave itself (R.waveTile): nothing on the rim, where it hid the board's numbers and words
R.marker=function(){};
R.line=function(){if(!R.svg)return;const l=S.line,h=l&&l.row!=null;R.gLine.innerHTML=l?`<rect x="${h?-G:l.col-G}" y="${h?l.row-G:-G}" width="${h?7:1}" height="${h?1:7}" fill="#2f7fc4" fill-opacity=".34"/>`:''};
R.ghost=function(){if(!R.svg)return;const g=S.ghost;let h=g?`<g opacity=".86">${tileArt(g.paths,1,g.c-G,g.r-G,{edge:g.valid?'#ffc53d':'#c8371f'})}</g>`:'';
  // the way my junk would sail, over the junks (my junk stands on its first bend), with a clear end: a gold buoy, or a cross where it would sink
  R.gGhost.innerHTML=h;h='';const w=g&&UI.route;if(w){const d='M'+w.pts.map(p=>f(p[0])+' '+f(p[1])).join('L'),q=w.bad?'#ff6a42':'#ffc53d',e=w.stop;h+=`<path d="${d}" fill="none" stroke="${INK}" stroke-width=".19" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${q}" stroke-width=".105" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r=".17" fill="${q}" stroke="${INK}" stroke-width=".045"/>`;
    if(w.bad)h+=`<path d="M${f(e[0]-.07)} ${f(e[1]-.07)}l.14 .14m0-.14l-.14 .14" stroke="${INK}" stroke-width=".05" stroke-linecap="round"/>`}
  R.gRoute.innerHTML=h;if(typeof startGhost==='function')startGhost()};
// a junk rests just ahead of its mark, on the water its next tile will cover, so the tile it came over stays in full view
const AHEAD=.24;
R.update=function(dt,t){if(!R.svg)return;waveShare();const calm=typeof calmMotion==='function'&&calmMotion();
  // two junks waiting on one square stand apart, so neither hides the other
  const at=[];for(const id in S.ships){const s=S.ships[id];if(s.node&&s.alive&&!s.moving)at.push(s);s.dx=s.dy=0}
  for(let i=0;i<at.length;i++)for(let j=i+1;j<at.length;j++){const a=at[i],b=at[j],ax=a.x+Math.cos(a.h)*AHEAD,ay=a.z+Math.sin(a.h)*AHEAD,x=b.x+Math.cos(b.h)*AHEAD-ax,y=b.z+Math.sin(b.h)*AHEAD-ay,d=Math.hypot(x,y);if(d<.6){const k=(.6-d)/2,u=d>.02?x/d:1,v=d>.02?y/d:0;a.dx-=u*k;a.dy-=v*k;b.dx+=u*k;b.dy+=v*k}}
  // the flat chart lies unseen under the 3D sea: nothing to repaint
  if(window.SEA3D&&SEA3D.on)return;
  const front=S.ghost&&UI.route&&UI.sel?'s'+UI.sel.s:'';   // the junk that waits on the tile I hold steps back, so the start of its line is in view
  for(const id in S.ships){const s=S.ships[id];if(!s.node)continue;const ah=id===front?-.12:AHEAD;const gone=!s.alive&&s.sink>=1;s.node.style.display=gone?'none':'';if(gone)continue;
    const bob=calm?0:Math.sin(t*1.7+s.phase)*.012,x=s.x+s.dx+Math.cos(s.h)*ah,y=s.z+s.dy+Math.sin(s.h)*ah+bob-s.y*.5+s.sink*.14,k=Math.max(.01,s.scale*(1-s.sink*.5))*.86;
    if(Math.abs(Math.cos(s.h))>.35)s.face=Math.cos(s.h)<0?-1:1;
    s.node.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${f(k)})`);s.node.setAttribute('opacity',f(1-s.sink*.85));s.hull.setAttribute('transform',`rotate(${f(s.h*180/Math.PI)})`);s.sail.setAttribute('transform',`scale(${s.face||1} 1) rotate(${f(s.roll*30)})`)}
  if(!calm)for(const k in S.levs){const L=S.levs[k],g=L.node&&L.node.querySelector('.lv');if(g)g.setAttribute('transform',`translate(0 ${f(-.018*Math.sin(t*1.5+L.ph))})`)}};
// the one move arrow: from the leviathan's square into the square it swims to
LOOK.arrow=function(a){const p=R.gHover;if(!p)return;const o=R.svg.querySelector('.tw-arr');if(o)o.remove();if(!a)return;const dx=a.b[0]-a.a[0],dy=a.b[1]-a.a[1],L=Math.hypot(dx,dy);if(!L)return;
  const g=add(R.gFx,'<path d="M-.36-.13H.02V-.33L.4 0L.02 .33V.13H-.36Z" fill="#ffc53d" stroke="#10262d" stroke-width=".05" stroke-linejoin="round"/>',{class:'tw-arr',transform:`translate(${f(a.a[0]+dx*(1-.12/L))} ${f(a.a[1]+dy*(1-.12/L))}) rotate(${f(Math.atan2(dy,dx)*180/Math.PI)})`})};
// a new look is put on the table at once
LOOK.apply=function(o){Object.assign(LOOK,o||{});if(K.mode==='2d'&&R.svg)R.build()};
LOOK.junkArt=junkArt;LOOK.levArt=levArt;LOOK.tileArt=tileArt;
})();
