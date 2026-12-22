// The Sun Palace, drawn: four places with six arches each, tiled stop by stop, and the great sun above with one ray per stop.
// Two drawings of the same palace: a tower for phones, a wide palace for laptops. Pure SVG strings; journey-ui.js puts them on the screen.
var JYMAP=(function(){
const WALL=[['#ecd2a0','#d9b77c'],['#dd9c76','#c47f58'],['#cfe0d0','#a9c6b1'],['#f8edd2','#e4cf9f']],INK='#3a1a0a',ROOF='#8e3e20',ROOFL='#b5532d';
// each stop has its own two or three glazes and its own pattern
const GLZ=[[1,2],[0,4],[4,0],[1,3],[4,1],[0,1,3],[2,3],[0,2],[3,1],[2,4],[0,4,2],[2,1,3],[4,2],[3,2],[0,3],[1,0],[2,0,4],[3,0,1],[4,3],[2,1],[0,2,1],[1,4],[0,1],[1,2,0]];
const PATT=[(r,c)=>r+c,(r,c)=>r,(r,c)=>c,(r,c)=>r>>1,(r,c)=>r*c,(r,c)=>r+2*c];
const f1=n=>(+n).toFixed(1);
function arch(kind,x,y,w,h){const r=w/2;   // round, pointed, flat with small shoulders, keel
  if(kind===1)return `M${f1(x)} ${f1(y+h)}V${f1(y+r)}Q${f1(x)} ${f1(y+r*.35)} ${f1(x+r)} ${f1(y)}Q${f1(x+w)} ${f1(y+r*.35)} ${f1(x+w)} ${f1(y+r)}V${f1(y+h)}Z`;
  if(kind===2)return `M${f1(x)} ${f1(y+h)}V${f1(y+r*.6)}Q${f1(x)} ${f1(y)} ${f1(x+r*.6)} ${f1(y)}H${f1(x+w-r*.6)}Q${f1(x+w)} ${f1(y)} ${f1(x+w)} ${f1(y+r*.6)}V${f1(y+h)}Z`;
  if(kind===3)return `M${f1(x)} ${f1(y+h)}V${f1(y+r*1.05)}C${f1(x)} ${f1(y+r*.4)} ${f1(x+r*.75)} ${f1(y+r*.45)} ${f1(x+r)} ${f1(y)}C${f1(x+w-r*.75)} ${f1(y+r*.45)} ${f1(x+w)} ${f1(y+r*.4)} ${f1(x+w)} ${f1(y+r*1.05)}V${f1(y+h)}Z`;
  return `M${f1(x)} ${f1(y+h)}V${f1(y+r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x+w)} ${f1(y+r)}V${f1(y+h)}Z`}
function tiles(i,x,y,w,h,won){const n=4,s=w/n,g=GLZ[i],p=PATT[i%6];let o='';for(let r=0;r*s<h;r++)for(let c=0;c<n;c++){const k=g[p(r,c)%g.length],yy=y+h-(r+1)*s;
  o+=won?`<use href="#gz${k}" x="${f1(x+c*s)}" y="${f1(yy)}" width="${f1(s)}" height="${f1(s)}"/>`:`<rect x="${f1(x+c*s+.6)}" y="${f1(yy+.6)}" width="${f1(s-1.2)}" height="${f1(s-1.2)}" rx="${f1(s*.1)}" fill="${(p(r,c)%2)?'#b98a62':'#cfa67c'}"/>`}return o}
// where everything stands
function layout(W,H,wide){const N=[],B=[];const put=(i,x,y,w,h,num)=>N[i]={i,x,y,w,h,num};
  if(!wide){const base=12,sh=Math.max(78,Math.min(108,(H-base-146)/4)),IN=[6,12,18,24];let top=0;
    for(let k=0;k<4;k++){const y1=H-base-k*sh,y0=y1-sh,x0=IN[k],w=W-2*x0,pi=(w-8)/6;B.push({k,x:x0,y:y0,w,h:sh,band:21});for(let c=0;c<6;c++){const aw=pi-9;put(k*6+c,x0+4+c*pi+4.5,y0+26,aw,sh-26-18,y1-4)}top=y0}
    const R=Math.min(66,(top-8)/2);return {W,H,wide,N,B,num:14,sun:{x:W/2,y:top-R+4,R},top,gy:H-base}}
  const gy=H-26,csh=Math.min(222,(H-26-440)/2),ssh=Math.min(196,csh*.9),R=Math.min(214,(gy-2*csh-20)/2);
  for(const [k,x0] of [[0,52],[1,1376]]){const w=620,pi=w/3;B.push({k,x:x0,y:gy-2*ssh-0,w,h:2*ssh,band:40});for(let i=0;i<6;i++){const row=i<3?0:1,c=i%3,y1=gy-row*ssh,aw=112,off=row?40:0;put(k*6+i,x0+c*pi+(pi-aw)/2,y1-ssh+16+off,aw,ssh-16-off-34,y1-9)}}
  for(const k of [2,3]){const x0=k===2?660:690,w=W-2*x0,pi=(w-16)/6,y1=gy-(k-2)*csh;B.push({k,x:x0,y:y1-csh,w,h:csh,band:40});for(let c=0;c<6;c++){const aw=pi-24;put(k*6+c,x0+8+c*pi+12,y1-csh+54,aw,csh-54-36,y1-10)}}
  return {W,H,wide,N,B,num:24,sun:{x:W/2,y:gy-2*csh-R+8,R},top:gy-2*csh,gy}}
function sun(L,st){const {x,y,R}=L.sun,n=24,r0=R*.56;let o='';const P=(a,r)=>f1(x+Math.sin(a)*r)+' '+f1(y-Math.cos(a)*r);
  o+=`<circle cx="${x}" cy="${f1(y)}" r="${f1(R+R*.07)}" fill="#e4cf9f" stroke="${ROOF}" stroke-width="${f1(R*.035)}"/><circle cx="${x}" cy="${f1(y)}" r="${f1(R)}" fill="#f4e6c6"/>`;
  for(let i=0;i<n;i++){const d=st.done[i],a=i*2*Math.PI/n,w=Math.PI/n*.86,r1=R*(i%2?.84:.96),won=d&&d.w>=0;
    o+=`<path class="${d?'ray on':'ray'}${st.pop===i?' pop':''}" d="M${P(a-w,r0)}L${P(a,r1)}L${P(a+w,r0)}Z" fill="${!d?'none':won?(i%2?'#e07a1f':'#f0b429'):'#c79b70'}" stroke="${d?(won?'#8a4a10':'#8a6238'):'#a98a58'}" stroke-width="${f1(R*(d?.012:.014))}"${d?'':` stroke-dasharray="${f1(R*.04)} ${f1(R*.03)}"`}/>`}
  for(let q=0;q<4;q++){const on=[0,1,2,3,4,5].every(k=>st.done[q*6+k]),a=q*Math.PI/2,r=R*.5;const p=t=>f1(x+Math.sin(t)*r)+' '+f1(y-Math.cos(t)*r);
    o+=`<path d="M${x} ${f1(y)}L${p(a)}A${f1(r)} ${f1(r)} 0 0 1 ${p(a+Math.PI/2)}Z" fill="${on?['#f0b429','#d9763a','#5aa39a','#f6cf62'][q]:'#ead9b4'}" stroke="${on?'#8a4a10':'#a98a58'}" stroke-width="${f1(R*.012)}"/>`}
  if(st.end){o+=`<circle cx="${x}" cy="${f1(y)}" r="${f1(R*.5)}" fill="#f6c84c" stroke="#8a4a10" stroke-width="${f1(R*.02)}"/><g fill="none" stroke="#7a3d14" stroke-width="${f1(R*.035)}" stroke-linecap="round"><path d="M${f1(x-R*.23)} ${f1(y-R*.06)}q${f1(R*.07)} ${f1(-R*.08)} ${f1(R*.14)} 0M${f1(x+R*.09)} ${f1(y-R*.06)}q${f1(R*.07)} ${f1(-R*.08)} ${f1(R*.14)} 0M${f1(x-R*.2)} ${f1(y+R*.12)}q${f1(R*.2)} ${f1(R*.18)} ${f1(R*.4)} 0"/></g>`;
    if(!st.end.whole)o+=`<g fill="none" stroke="#fff6cf" stroke-width="${f1(R*.022)}" stroke-linejoin="round"><path d="M${f1(x-R*.8)} ${f1(y-R*.4)}l${f1(R*.3)} ${f1(R*.12)}l${f1(R*.1)} ${f1(R*.22)}l${f1(R*.34)} ${f1(R*.05)}l${f1(R*.12)} ${f1(R*.3)}l${f1(R*.36)} ${f1(R*.34)}M${f1(x-R*.06)} ${f1(y-R*.01)}l${f1(R*.24)} ${f1(-R*.3)}l${f1(R*.02)} ${f1(-R*.3)}l${f1(R*.2)} ${f1(-R*.24)}M${f1(x-R*.4)} ${f1(y-R*.06)}l${f1(-R*.12)} ${f1(R*.4)}l${f1(R*.1)} ${f1(R*.4)}"/></g>`}
  return o}
function tree(x,y,h){return `<rect x="${f1(x-h*.03)}" y="${f1(y-h*.2)}" width="${f1(h*.06)}" height="${f1(h*.2)}" fill="#6b4426"/><path d="M${x} ${f1(y-h)}C${f1(x+h*.2)} ${f1(y-h*.6)} ${f1(x+h*.17)} ${f1(y-h*.16)} ${x} ${f1(y-h*.12)}C${f1(x-h*.17)} ${f1(y-h*.16)} ${f1(x-h*.2)} ${f1(y-h*.6)} ${x} ${f1(y-h)}Z" fill="#4f7a4a"/>`}
function scene(L){const {W,H,wide,gy}=L;let o='';
  if(wide){o+=`<path d="M0 ${gy-250}C260 ${gy-420} 520 ${gy-300} 800 ${gy-380}S1400 ${gy-420} 1640 ${gy-330}S1960 ${gy-400} ${W} ${gy-300}V${H}H0Z" fill="#b9d2b0"/><path d="M0 ${gy-120}C300 ${gy-230} 620 ${gy-150} 1020 ${gy-190}S1700 ${gy-240} ${W} ${gy-130}V${H}H0Z" fill="#9cc08f"/>`}
  else o+=`<path d="M0 ${L.top+70}C70 ${L.top+10} 150 ${L.top+60} 220 ${L.top+40}S340 ${L.top+10} ${W} ${L.top+50}V${H}H0Z" fill="#b9d2b0"/>`;
  return o+`<rect x="0" y="${gy}" width="${W}" height="${H-gy+4}" fill="#c98a5a"/><rect x="0" y="${gy}" width="${W}" height="${wide?6:3}" fill="#a5663a"/>`}
function body(L){const {W,wide,gy}=L;let o='';const S=L.sun,hall=L.B.find(b=>b.k===3);
  if(wide){for(const b of L.B.filter(b=>b.k<2)){o+=`<path d="M${b.x-26} ${b.y+2}L${b.x+44} ${b.y-74}H${b.x+b.w-44}L${b.x+b.w+26} ${b.y+2}Z" fill="${ROOFL}"/>`;for(let q=0;q<4;q++)o+=`<path d="M${b.x+30-q*16} ${b.y-56+q*17}H${b.x+b.w-30+q*16}" stroke="${ROOF}" stroke-width="4" opacity=".55"/>`;
      if(b.k===1)for(const cx of [120,310,500])o+=`<rect x="${b.x+cx-26}" y="${b.y-170}" width="52" height="118" fill="#c47f58"/><rect x="${b.x+cx-34}" y="${b.y-182}" width="68" height="18" rx="3" fill="${ROOF}"/><path d="M${b.x+cx} ${b.y-192}c-34-26 26-40 0-74" stroke="#fff8ea" stroke-width="14" stroke-linecap="round" fill="none" opacity=".75"/>`}
    o+=tree(26,gy,250)+tree(2022,gy,250)}
  o+=`<path d="M${hall.x} ${hall.y+4}V${hall.y-(wide?26:12)}Q${S.x-S.R*1.35} ${hall.y-(wide?34:16)} ${S.x-S.R*1.07} ${S.y}H${S.x+S.R*1.07}Q${S.x+S.R*1.35} ${hall.y-(wide?34:16)} ${hall.x+hall.w} ${hall.y-(wide?26:12)}V${hall.y+4}Z" fill="#f8edd2" stroke="#c9a868" stroke-width="${wide?4:2}"/>`;
  for(const b of L.B){const [c,d]=WALL[b.k];o+=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${f1(b.h+1)}" fill="${c}"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${f1(b.h)}" fill="none" stroke="${d}" stroke-width="${wide?5:2}"/>`;
    if(b.k===1){const s=wide?34:16;for(let r=1;r*s<b.h;r++)o+=`<path d="M${b.x+4} ${f1(b.y+r*s+b.band)}H${b.x+b.w-4}" stroke="${d}" stroke-width="1.5" opacity=".6"/>`}}
  return o}
// st: {done, next, pop, end, face(i) -> picture of the rival at stop i, names, places}
function svg(w,h,st){const wide=w>=700&&w>h*1.12,W=wide?2048:402,H=Math.round(Math.max(wide?900:470,h*W/w)),L=layout(W,H,wide),n=Object.keys(st.done).length,t=n/24;
  const mix=(a,b)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t).toString(16).padStart(2,'0')).join('');
  let o=`<defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#a9bccb','#7ec3dc')}"/><stop offset=".75" stop-color="${mix('#ecd9c4','#fdf0c8')}"/></linearGradient>`;
  for(const a of L.N)o+=`<clipPath id="ja${a.i}"><path d="${arch(Math.floor(a.i/6),a.x,a.y,a.w,a.h)}"/></clipPath>`;
  o+=`</defs><rect width="${W}" height="${H}" fill="url(#jsky)"/>`+scene(L)+body(L)+sun(L,st);
  for(const b of L.B){const fs=wide?25:14.5,all=[0,1,2,3,4,5].filter(k=>st.done[b.k*6+k]).length;
    o+=`<rect x="${b.x-(wide?14:4)}" y="${b.y}" width="${b.w+(wide?28:8)}" height="${b.band-(wide?4:1)}" rx="${wide?5:3}" fill="${ROOF}"/>`;
    const nm=st.places[b.k],tw=nm.length*fs*.56+(wide?40:18),s=b.band-(wide?14:7),x1=b.x+tw,x2=b.x+b.w-6,m=Math.floor((x2-x1)/(s+2)),lay=Math.round(m*all/6);   // the frieze: tiles are laid along the ledge as the place fills
    for(let q=0;q<m;q++)o+=q<lay?`<use href="#gz${[1,0,2,4,3][(q+b.k)%5]}" x="${f1(x1+q*(s+2))}" y="${b.y+(wide?5:3)}" width="${s}" height="${s}"/>`:`<rect x="${f1(x1+q*(s+2)+1)}" y="${b.y+(wide?6:4)}" width="${s-2}" height="${s-2}" rx="2" fill="#a5532f"/>`;
    o+=`<text x="${b.x+(wide?14:7)}" y="${b.y+(wide?27:15.5)}" font-size="${fs}" font-weight="800" fill="#fff3d8">${nm}</text>`}
  for(const a of L.N){const i=a.i,d=st.done[i],nx=i===st.next,boss=i%6===5,k=Math.floor(i/6),p=arch(k,a.x,a.y,a.w,a.h),open=i===0||!!st.done[i-1];
    o+=`<g class="jstop${d?' done':nx?' next':' far'}${st.pop===i?' pop':''}" data-jy="card:${i}" role="button" tabindex="0" aria-label="Stop ${i+1}: ${st.names[i]}${d?(d.w>=0?', won':', played'):nx?', next':open?'':', not open yet'}"><rect x="${f1(a.x-4)}" y="${f1(a.y-4)}" width="${f1(a.w+8)}" height="${f1(a.num-a.y+8)}" fill="transparent"/>`;
    if(nx)o+=`<path class="halo" d="${p}" fill="none" stroke="#fff3c0" stroke-width="${wide?22:9}" stroke-linejoin="round"/>`;
    o+=`<path d="${p}" fill="${nx?'#fff6dc':'#e2c795'}" stroke="${nx?'#d08a00':boss?ROOF:'#8a6238'}" stroke-width="${(wide?5:2.4)*(nx||boss?1.5:1)}" stroke-linejoin="round"/><g clip-path="url(#ja${i})">`;
    if(d)o+=`<g class="mos">${tiles(i,a.x,a.y,a.w,a.h,d.w>=0)}</g>`;
    else if(nx||boss){const s=Math.max(a.w,a.h)*1.02;o+=`<image href="${st.face(i)}" x="${f1(a.x+a.w/2-s/2)}" y="${f1(a.y+a.h-s)}" width="${f1(s)}" height="${f1(s)}"${nx?'':' opacity=".55"'} preserveAspectRatio="xMidYMid slice"/>`}
    else {const s=a.w/4;for(let r=1;r*s<a.h;r++)o+=`<path d="M${f1(a.x)} ${f1(a.y+a.h-r*s)}h${f1(a.w)}" stroke="#c9a868" stroke-width="1"/>`;for(let c=1;c<4;c++)o+=`<path d="M${f1(a.x+c*s)} ${f1(a.y)}v${f1(a.h)}" stroke="#c9a868" stroke-width="1"/>`}
    o+=`</g>`+(d||nx?`<path d="${p}" fill="none" stroke="${nx?'#d08a00':'#6b3a1a'}" stroke-width="${wide?(nx?7:5):nx?3.4:2.2}" stroke-linejoin="round"/>`:'');
    const cx=a.x+a.w/2,ns=L.num;if(nx)o+=`<rect x="${f1(cx-ns*1.05)}" y="${f1(a.num-ns*.98)}" width="${f1(ns*2.1)}" height="${f1(ns*1.24)}" rx="${f1(ns*.6)}" fill="#a83c18"/>`;
    o+=`<text x="${f1(cx)}" y="${a.num}" text-anchor="middle" font-size="${ns}" font-weight="800" fill="${nx?'#fff':INK}">${i+1}</text></g>`}
  return `<svg id="jmap" class="${wide?'wide':'tall'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="group" aria-label="The Sun Palace, your journey">${o}</svg>`}
return {svg,arch,tiles}})();
