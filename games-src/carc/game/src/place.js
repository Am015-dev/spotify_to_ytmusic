/* ===== The journey's place: the valley of Vinemoor (JOURNEY.md). Tamsin's old paper map lies on the table; every stop won lays its square tiles on it.
   Scenery only, no words. Each cell of the grid belongs to its nearest stop. A thing is drawn in ink on the paper until its cell is laid, then in colour.
   Everything stands on a baseline y; what would hide the road, a stop, a boss or a sign is left out by clear(). laid(i) = is stop i won. ===== */
window.VM_PLACE=(function(){
  let INK=0;const PAPER='#ecdcb6',SEPIA='#8b6a3e',LINE='#4a2814';
  const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const memo={},ink=c=>{if(!INK||c[0]!=='#')return c;if(memo[c])return memo[c];const h=hex(c),l=(h[0]*.3+h[1]*.59+h[2]*.11)/255;return memo[c]=mix('#cfb381','#f5e9cb',Math.min(1,l*1.15))};
  const n1=v=>Math.round(v*10)/10,edge=w=>` stroke="${INK?SEPIA:LINE}" stroke-width="${w||1.6}" stroke-linejoin="round"`;
  const S=(d,f,w)=>`<path d="${d}" fill="${ink(f)}"${w===0?'':edge(w)}/>`,P=(a,f,w)=>S('M'+a.map(p=>p.map(n1).join(' ')).join('L')+'z',f,w),
    R=(x,y,w,h,f,s)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${ink(f)}"${s?edge(s):''}/>`,
    E=(x,y,a,b,f,s)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${ink(f)}"${s?edge(s):''}/>`,
    L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${INK?SEPIA:c}" stroke-width="${INK?Math.min(w,1.8):w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sh=(x,y,a,b)=>INK?'':`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="#2a1a08" opacity=".22"/>`;
  const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
  const dark=(c,t)=>mix(c,'#2b1a10',t),lite=(c,t)=>mix(c,'#fff6e0',t);

  /* ---- things that stand ---- */
  const WALL=['#f1e2c2','#e8cfa2','#f5ead0','#e2c39a'],ROOF=['#c65f38','#b24a2c','#d47a45','#a8492f'];
  function house(x,y,w,h,c,rf,o){o=o||{};const d=w*.5,g=h*.75;let s=sh(x+w*.7,y+2,w*.85,6);
    s+=P([[x+w,y],[x+w+d,y-d*.34],[x+w+d,y-h-d*.34],[x+w,y-h]],dark(c,.2))+P([[x,y],[x,y-h],[x+w/2,y-h-g],[x+w,y-h],[x+w,y]],c)+P([[x+w+3,y-h+3],[x+w/2,y-h-g-2],[x+w/2+d,y-h-g-2-d*.34],[x+w+d+3,y-h+3-d*.34]],rf)+P([[x-3,y-h+3],[x+w/2,y-h-g-2],[x+w/2+3,y-h-g+2],[x+1,y-h+6]],lite(rf,.25),1);
    s+=R(x+w*.38,y-h*.62,w*.26,h*.62,dark(rf,.35),1)+R(x+w+d*.35,y-h*.75-d*.17,d*.32,h*.3,o.lit?'#ffd766':'#7a5a3a',1);if(o.sign)s+=L(`M${x-2} ${y-h*.9}h${-w*.4}`,LINE,2)+E(x-w*.3,y-h*.62,w*.17,w*.17,'#e2b14a',1.4);
    if(o.smoke&&!INK)s+=`<path d="M${x+w} ${y-h-g*.9}q-7 -9 0 -17t0 -17" fill="none" stroke="#fff" stroke-width="5" opacity=".55" stroke-linecap="round"/>`;return s}
  const tree=(x,y,k,c)=>{c=c||'#6f8f3e';return sh(x+4*k,y+1,15*k,5*k)+R(x-2.5*k,y-13*k,5*k,13*k,'#7a5233',1)+S(`M${n1(x)} ${n1(y-46*k)}c${13*k} 0 ${20*k} ${10*k} ${17*k} ${20*k}c${2*k} ${12*k} ${-9*k} ${16*k} ${-17*k} ${15*k}c${-10*k} ${1*k} ${-19*k} ${-5*k} ${-17*k} ${-15*k}c${-3*k} ${-11*k} ${5*k} ${-20*k} ${17*k} ${-20*k}z`,c)+(INK?'':E(x-5*k,y-34*k,6*k,6*k,lite(c,.25)))};
  const cypress=(x,y,k,c)=>sh(x+3*k,y+1,9*k,3*k)+S(`M${n1(x)} ${n1(y-52*k)}c${8*k} ${14*k} ${10*k} ${34*k} ${6*k} ${50*k}h${-12*k}c${-4*k} ${-16*k} ${-2*k} ${-36*k} ${6*k} ${-50*k}z`,c||'#4f7038');
  const pine=(x,y,k,c)=>sh(x+3*k,y+1,13*k,4*k)+R(x-2*k,y-8*k,4*k,8*k,'#5a3c26',1)+P([[x-15*k,y-7*k],[x+15*k,y-7*k],[x,y-36*k]],c||'#3f5f4a')+P([[x-11*k,y-24*k],[x+11*k,y-24*k],[x,y-50*k]],lite(c||'#3f5f4a',.1));
  /* a bed of vines: posts, leaves, grapes */
  const vines=(x,y,w,n,c)=>{let s='';for(let j=0;j<n;j++){const b=y-(n-1-j)*17,q=Math.max(3,Math.round(w/15));s+=L(`M${n1(x)} ${n1(b-9)}h${n1(w)}`,'#7a5233',1.6);for(let i=0;i<q;i++){const a=x+(i+.5)*w/q;s+=L(`M${n1(a)} ${n1(b)}v-10`,'#6a4427',2)+E(a,b-11,6.6,5.4,(i+j)%2?c:lite(c,.14),1)+(INK?'':E(a+2,b-7,2.1,2.4,'#6c3a6e'))}}return s};
  const wheat=(x,y,w,n)=>{let s='';for(let j=0;j<n;j++){const b=y-(n-1-j)*12;s+=S(`M${n1(x)} ${n1(b)}q${n1(w/2)} -15 ${n1(w)} 0q${n1(-w/2)} 6 ${n1(-w)} 0z`,j%2?'#dfb452':'#e9c566',1)}return s+[.25,.7].map(t=>S(`M${n1(x+w*t-7)} ${n1(y+3)}q7 -28 14 0z`,'#d3a03f',1.2)).join('')};
  const sheep=(x,y)=>sh(x+1,y+1,9,3)+L(`M${x-4} ${y}v-5M${x+5} ${y}v-5`,LINE,2)+E(x,y-9,10,7,'#fbf4e2',1.3)+E(x-9,y-11,4,4.4,'#5a4334',1);
  const fence=(x,y,n)=>{let s='';for(let i=0;i<=n;i++)s+=R(x+i*16-2,y-17,4,17,'#a9753f',1);return s+R(x-4,y-13,n*16+8,3.4,'#c08a4e',1)};
  const wall=(x,y,w)=>{const n=Math.round(w/14);let s=sh(x+w/2,y+2,w/2+6,5)+R(x,y-20,w,20,'#cbb796',1.5);for(let i=0;i<n;i++)s+=R(x+i*w/n+1.5,y-27,w/n*.56,8,'#d8c6a6',1.2);for(let i=0;i<n;i++)s+=L(`M${n1(x+i*w/n+5)} ${n1(y-6-(i%3)*4)}h6`,'#9f8a68',1.3);return s};
  const gate=(x,y)=>[-1,1].map(q=>R(x+q*19-8,y-48,16,48,'#d8c6a6',1.6)+P([[x+q*19-11,y-46],[x+q*19+11,y-46],[x+q*19,y-66]],'#c65f38')).join('')+R(x-12,y-34,24,34,'#cbb796',1.4)+S(`M${x-8} ${y}v-15a8 9 0 0 1 16 0v15z`,'#5b3a22',1.2)+L(`M${x} ${y-34}v-20`,LINE,1.6)+P([[x,y-54],[x+17,y-49],[x,y-43]],'#c0342c',1.2);
  const priory=(x,y,k)=>sh(x+20*k,y+3,62*k,10*k)+house(x-34*k,y,52*k,34*k,'#f1e6cf','#8c5a86')+R(x+38*k,y-86*k,24*k,86*k,'#f7eedb',1.8)+P([[x+34*k,y-85*k],[x+66*k,y-85*k],[x+50*k,y-122*k]],'#8c5a86')+S(`M${n1(x+44*k)} ${n1(y-56*k)}v${-10*k}a${6*k} ${7*k} 0 0 1 ${12*k} 0v${10*k}z`,'#5b3a22',1.2)+E(x+50*k,y-60*k,4*k,4.5*k,'#e2b14a',1)+L(`M${n1(x+50*k)} ${n1(y-122*k)}v${-13*k}m${-5*k} ${5*k}h${10*k}`,LINE,2.4);
  const mill=(x,y,k)=>sh(x+4*k,y+2,30*k,8*k)+P([[x-21*k,y],[x-13*k,y-58*k],[x+13*k,y-58*k],[x+21*k,y]],'#f1e2c2')+S(`M${n1(x-16*k)} ${n1(y-57*k)}q${16*k} ${-32*k} ${32*k} 0z`,'#b24a2c')+R(x-6*k,y-20*k,12*k,20*k,'#5b3a22',1.2)+[0,1,2,3].map(i=>`<g transform="translate(${n1(x)} ${n1(y-60*k)}) rotate(${i*90+24}) scale(${k})">${L('M0 0V-46',LINE,3)}${R(1,-45,12,33,'#fbf4e2',1.3)}${L('M1 -34H13M1 -23H13',LINE,1)}</g>`).join('')+E(x,y-60*k,4.5*k,4.5*k,'#7a5233',1.2);
  const stall=(x,y,c)=>sh(x+20,y+2,30,6)+R(x+2,y-32,3.4,32,'#7a5233',1)+R(x+37,y-32,3.4,32,'#7a5233',1)+R(x,y-15,43,13,'#c08a4e',1.3)+[0,1,2,3].map(i=>E(x+7+i*10,y-17,4.6,4.4,['#c0342c','#e2b14a','#6c3a6e','#7f9c42'][i],1)).join('')+[0,1,2,3,4].map(i=>S(`M${x-3+i*10} ${y-42}h10v11q-5 6 -10 0z`,i%2?'#fbf4e2':c,1.2)).join('');
  const boat=(x,y,c)=>S(`M${x-26} ${y-10}q26 9 52 0q-5 15 -15 15h-22q-10 0 -15 -15z`,c)+R(x-9,y-11,17,3,'#e8cfa2',1)+L(`M${x+6} ${y-16}l19 21`,'#7a5233',3);
  const rock=(x,y,k)=>sh(x,y+1,17*k,5*k)+P([[x-16*k,y],[x-12*k,y-13*k],[x-1*k,y-19*k],[x+12*k,y-11*k],[x+16*k,y]],'#8f8b86')+P([[x-12*k,y-13*k],[x-1*k,y-19*k],[x+2*k,y-8*k]],'#aaa59d',1);
  const bridge=(x,y,w)=>S(`M${x-w/2} ${y+30}v-12q${w/2} -34 ${w} 0v12h-14q-4 -20 -24 -20t-24 20h${-(w-124)}q-4 -20 -24 -20t-24 20z`,'#cbb796',2);
  /* the tower: it stands on the hill from the first day, and the lamp is always lit */
  const tower=(x,y,k)=>{const o=INK;INK=0;const s=`<radialGradient id="vmlamp"><stop offset="0" stop-color="#ffe58c" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd25a" stop-opacity=".42"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>`+sh(x+8*k,y+4,64*k,13*k)+R(x-46*k,y-64*k,30*k,64*k,'#5d5a68',2)+P([[x-51*k,y-63*k],[x-11*k,y-63*k],[x-31*k,y-96*k]],'#3a3546')+R(x+18*k,y-46*k,34*k,46*k,'#6b6776',2)+[0,1,2].map(i=>R(x+(19+i*12)*k,y-54*k,7*k,9*k,'#6b6776',1.4)).join('')+P([[x-23*k,y],[x-18*k,y-140*k],[x+18*k,y-140*k],[x+23*k,y]],'#77727f',2.2)+R(x-24*k,y-150*k,48*k,12*k,'#8a8592',2)+R(x-19*k,y-182*k,38*k,33*k,'#ffd75f',2)+L(`M${n1(x-6*k)} ${n1(y-182*k)}v${33*k}M${n1(x+6*k)} ${n1(y-182*k)}v${33*k}`,LINE,2.4)+P([[x-27*k,y-181*k],[x+27*k,y-181*k],[x,y-224*k]],'#3a3546',2.2)+S(`M${n1(x-9*k)} ${n1(y)}v${-20*k}a${9*k} ${10*k} 0 0 1 ${18*k} 0v${20*k}z`,'#33241c',1.6)+[60,96].map(q=>R(x-4*k,y-q*k,8*k,14*k,'#33241c',1.2)).join('')+`<circle cx="${x}" cy="${n1(y-166*k)}" r="${n1(120*k)}" fill="url(#vmlamp)" class="vm-lamp"/>`;INK=o;return s};

  /* ---- what must stay free (the road is the kit's smooth curve through the stops) ---- */
  function field(o){const p=[o.start].concat(o.stops),pts=[],f=o.free;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,c1=[0,1].map(k=>b[k]+(c[k]-a[k])/6),c2=[0,1].map(k=>c[k]-(d[k]-b[k])/6);
      for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*c[k]))}}
    const zones=o.stops.map(s=>[s[0]-f*1.15,s[1]-f*1.5,s[0]+f*1.15,s[1]+f*1.2]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.5,b[1]-b[2]*.95,b[0]+b[2]*.5,b[1]+8]),o.signs.map(s=>[s[0]-(o.wide?135:95),s[1]-44,s[0]+(o.wide?135:95),s[1]+8]),o.keep||[]);
    return {pts,clear:(x0,y0,x1,y1,m)=>{m=m==null?o.pave:m;return !pts.some(q=>q[0]>x0-m&&q[0]<x1+m&&q[1]>y0-m&&q[1]<y1+m)&&!zones.some(z=>x0<z[2]&&x1>z[0]&&y0<z[3]&&y1>z[1])}}}

  const GROUND=[['#b3bf6d','#a7b661','#bcc479','#aebb68'],['#a4bb6d','#98b264','#aec277','#9fb76a'],['#c4be76','#bab36a','#cfc684','#c0b871'],['#76876a','#6b7d62','#808f72','#728367']];
  const wideStops=[[128,812],[292,660],[176,470],[330,300],[520,400],[596,600],[474,770],[742,836],[952,742],[874,540],[1024,364],[1228,452],[1200,690],[1412,812],[1560,622],[1750,482]];
  const tallStops=[[120,2130],[286,2030],[300,1890],[136,1800],[104,1650],[284,1570],[288,1425],[120,1310],[96,1160],[272,1080],[296,935],[128,850],[100,695],[280,610],[262,455],[120,345]];

  /* the grid: every cell knows its stop; beyond the box the cells go on, so other screen shapes see more valley */
  function cells(o){const a=[],k=o.cell;for(let j=o.y0;j<o.y1;j++)for(let i=o.x0;i<o.x1;i++){const x=i*k,y=j*k,cx=x+k/2,cy=y+k/2;let b=0,bd=1e9;o.stops.forEach((s,q)=>{const d=Math.hypot(s[0]-cx,s[1]-cy);if(d<bd){bd=d;b=q}});a.push({x,y,i,j,s:b,g:b>>2})}return a}
  function build(o){o.f=field(o);o.cells=cells(o);let key='',svg='';
    const laid=i=>!!(window.VM_LAID&&window.VM_LAID(i)),near=(x,y)=>{const k=o.cell,i=Math.floor(x/k),j=Math.floor(y/k),c=o.cells.find(q=>q.i===i&&q.j===j);return c?c.s:0};
    /* things are placed once, as functions, so that ink and colour show the same valley */
    let things=null;const plan=()=>{const T=[],r=rng(o.seed),c=o.f.clear,put=(x0,y0,x1,y1,y,f,m)=>{if(!c(x0,y0,x1,y1,m))return false;if(T.some(t=>x0<t.b[2]&&x1>t.b[0]&&y0<t.b[3]&&y1>t.b[1]))return false;T.push({y,f,s:near((x0+x1)/2,y-4),b:[x0,y0,x1,y1]});return true};
      o.marks(T,put);
      o.cells.slice().sort((a,b)=>(a.i*7+a.j*13)%11-(b.i*7+b.j*13)%11).forEach(q=>{const k=o.cell,g=q.g,u=o.wide?1.22:.86;for(let n=0;n<14;n++){const z=r(),x=q.x+3+r()*k*.62,y=q.y+k*(.26+r()*.7),w=k*(.4+r()*.24),h=Math.round(2+r()*1.6),cx=x+w/2;
        if(g<3&&o.river(cx,y))continue;
        if(g===0){if(z<.3)put(x,y-h*17-4,x+w,y+4,y,()=>vines(x,y,w,h,'#7f9c42'));else if(z<.5)put(x,y-h*12-22,x+w,y+5,y,()=>wheat(x,y,w,h+1));else if(z<.68)put(x,y-56*u,x+48*u,y+4,y,()=>tree(x+18*u,y,u,'#7a963f')+tree(x+36*u,y+2,u*.7,'#8aa54c'));else if(z<.8)put(x,y-22,x+52,y+4,y,()=>sheep(x+12,y)+sheep(x+36,y-5));else put(x,y-60*u,x+48*u,y+4,y,()=>house(x+3,y,26*u,20*u,WALL[(z*40|0)%4],ROOF[(z*70|0)%4],{smoke:z>.92}))}
        else if(g===1){if(z<.4)put(x,y-56*u,x+50*u,y+4,y,()=>tree(x+18*u,y,u,'#5f8d4c')+tree(x+37*u,y+2,u*.72,'#6f9c58'));else if(z<.62)put(x,y-60*u,x+48*u,y+4,y,()=>house(x+3,y,26*u,20*u,WALL[(z*40|0)%4],ROOF[(z*70|0)%4],{smoke:z>.58}));else if(z<.8)put(x,y-h*17-4,x+w,y+4,y,()=>vines(x,y,w,h,'#6f9c4a'));else put(x,y-22,x+52,y+4,y,()=>sheep(x+12,y)+sheep(x+36,y-5))}
        else if(g===2){if(z<.42)put(x,y-66*u,x+82*u,y+4,y,()=>house(x+36*u,y-6*u,26*u,24*u,WALL[(z*30|0)%4],ROOF[(z*50|0)%4])+house(x+3,y,24*u,20*u,WALL[(z*40|0)%4],ROOF[(z*70|0)%4],{smoke:z>.35}));else if(z<.6)put(x,y-46,x+48,y+4,y,()=>stall(x+3,y,['#c0342c','#3f76a8','#8c5a86'][(z*30|0)%3]));else if(z<.78)put(x,y-h*12-22,x+w,y+5,y,()=>wheat(x,y,w,h+1));else put(x,y-56*u,x+38*u,y+4,y,()=>cypress(x+10*u,y,u)+cypress(x+26*u,y+2,u*.8))}
        else{if(z<.55)put(x,y-56*u,x+52*u,y+4,y,()=>pine(x+17*u,y,u)+pine(x+38*u,y+3,u*.76,'#4a6a52'));else if(z<.75)put(x,y-22,x+38,y+4,y,()=>rock(x+18,y,1));else put(x,y-h*17-4,x+w*.8,y+4,y,()=>vines(x,y,w*.8,h,'#64784a'))}}});
      return T.sort((a,b)=>a.y-b.y)};
    o.under=()=>{const fresh=window.VM_FRESH==null?-1:window.VM_FRESH,k2=o.stops.map((s,i)=>laid(i)?1:0).join('')+fresh;if(k2===key)return svg;key=k2;if(fresh>=0)window.VM_FRESH=-1;   // tiles fall once
      things=things||plan();
      const k=o.cell,on=o.cells.filter(q=>laid(q.s)),off=o.cells.filter(q=>!laid(q.s)),B=[o.x0*k,o.y0*k,(o.x1-o.x0)*k,(o.y1-o.y0)*k];
      const patch=(q,i)=>{const c=GROUND[q.g][((q.i*3+q.j*5+(q.i*q.j)%3)%4+4)%4],m=Math.abs(q.i*31+q.j*17);return `<rect x="${q.x}" y="${q.y+5}" width="${k}" height="${k}" fill="#6d4a26"/><rect x="${q.x+1}" y="${q.y+1}" width="${k-2}" height="${k-2}" rx="3" fill="${c}" stroke="${dark(c,.28)}" stroke-width="1.6"/>`+ground(q,m,c)+[0,1,2].map(n=>{const x=q.x+14+((m*(n+3)*7)%(k-34)),y=q.y+16+((m*(n+2)*11)%(k-28));return `<path d="M${n1(x)} ${n1(y)}q3 -8 5 0q3 -9 6 0" fill="none" stroke="${dark(c,.2)}" stroke-width="1.6" stroke-linecap="round"/>`}).join('')};
      const ground=(q,m,c)=>{const z=m%7,a=q.x+3,b=q.y+3,w=k-6,d=dark(c,.12),l=lite(c,.22);
        if(z===1||z===4)return `<g fill="none" stroke="${d}" stroke-width="4">${[.14,.32,.5,.68,.86].map(t=>z===1?`<path d="M${n1(a)} ${n1(b+w*t)}q${n1(w/2)} -9 ${n1(w)} 0"/>`:`<path d="M${n1(a+w*t)} ${n1(b)}q9 ${n1(w/2)} 0 ${n1(w)}"/>`).join('')}</g>`;
        if(z===2)return `<path d="M${n1(a)} ${n1(b+w*.55)}q${n1(w*.45)} ${n1(-w*.3)} ${n1(w)} ${n1(w*.12)}V${n1(b+w)}H${n1(a)}z" fill="${l}"/>`;
        if(z===5)return `<path d="M${n1(a)} ${n1(b)}h${n1(w)}v${n1(w*.4)}q${n1(-w*.5)} ${n1(w*.24)} ${n1(-w)} 0z" fill="${d}"/>`;
        return [0,1,2,3,4].map(n=>`<circle cx="${n1(a+8+(m*(n+5)*13)%(w-16))}" cy="${n1(b+8+(m*(n+4)*19)%(w-16))}" r="2.4" fill="${n%2?'#fff3cf':'#d98a6a'}"/>`).join('')};
      let s=`<rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}" fill="${PAPER}"/>`;
      /* the paper: folds, stains and the faint squares that wait for a tile */
      s+=`<g fill="none" stroke="#c9ad7c">${off.map(q=>`<rect x="${q.x+5}" y="${q.y+5}" width="${k-10}" height="${k-10}" rx="5" stroke-width="1.6" stroke-dasharray="7 7"/>`).join('')}</g>`+o.stains;
      const layer=(list,cls,ink0)=>{INK=ink0;const id='vmc'+(o.wide?'w':'t')+cls;let h=ink0?'':list.map(patch).join('');const d=list.map(q=>`M${q.x} ${q.y}h${k}v${k}h${-k}z`).join('');
        h+=`<clipPath id="${id}"><path d="${d||'M0 0'}"/></clipPath><g clip-path="url(#${id})">${o.water()}</g>`;INK=0;return h};
      s+=layer(off,'a',1);const old=on.filter(q=>q.s!==fresh),nu=on.filter(q=>q.s===fresh);s+=layer(old,'b',0);
      if(nu.length)s+=`<g class="vm-new">${layer(nu,'c',0)}</g>`;
      things.forEach(t=>{const l=laid(t.s);INK=l?0:1;s+=l&&t.s===fresh?`<g class="vm-pop">${t.f()}</g>`:l?t.f():`<g opacity=".8">${t.f()}</g>`;INK=0});
      return svg=s+o.tower()};
    o.over=()=>'';return o}

  const waves=(a)=>INK?'':a.map(q=>L(`M${q[0]} ${q[1]}q7 -5 14 0t14 0`,'#a8d3ea',2.6)).join('');
  /* ================= laptop: 2048 x 1000, cells of 146 ================= */
  const RW='M610 -500C640 -200 700 40 668 170C640 300 760 400 740 540C724 660 860 700 872 840C884 960 800 1100 830 1500';
  const wide=build({wide:1,seed:41,w:2048,h:1000,cell:146.3,x0:-5,x1:19,y0:-3,y1:10,bleed:PAPER,free:46,pave:32,start:[24,930],stops:wideStops,
    signs:[[250,975],[506,975],[1080,975],[1690,975]],boss:{3:[462,238,138],7:[662,985,120],11:[1352,376,138],15:[1640,382,146]},keep:[[1790,120,1990,470],[1660,60,2048,330]],
    river:(x,y)=>x>600&&x<940&&Math.abs(x-(y<300?665:y<560?735:y<700?790:865))<84,
    stains:`<g fill="#d9bf8c" opacity=".55"><ellipse cx="980" cy="170" rx="80" ry="70"/><ellipse cx="980" cy="170" rx="66" ry="57" fill="${PAPER}"/></g><path d="M682 -500V1500M1366 -500V1500M-700 500H2800" stroke="#d6bb88" stroke-width="3" fill="none" opacity=".7"/>`,
    water:()=>`<path d="${RW}" fill="none" stroke="${INK?'#b5935c':'#7a6a3c'}" stroke-width="${INK?92:104}"/><path d="${RW}" fill="none" stroke="${INK?'#e2cf9f':'#5b9fc6'}" stroke-width="88"/>`+(INK?'':`<path d="${RW}" fill="none" stroke="#74b3d6" stroke-width="46"/>`)+waves([[640,120],[655,250],[700,390],[735,520],[790,650],[850,930],[650,40]]),
    marks:(T,put)=>{put(396,404,540,556,512,()=>'',0);const add=(y,s,f,b)=>T.push({y,f,s,b});
      add(182,3,()=>priory(196,182,1),[150,40,300,190]);add(818,7,()=>bridge(852,822,178),[760,790,950,880]);add(330,4,()=>boat(664,330,'#a8492f'),[636,310,692,340]);add(640,5,()=>boat(776,640,'#3f76a8'),[748,620,804,650]);
      add(330,3,()=>'',[440,300,470,331]);put(20,560,110,640,634,()=>fence(24,634,4),0);put(56,150,130,300,296,()=>mill(92,296,1),0);
      put(330,790,410,880,870,()=>house(340,870,34,26,'#f1e2c2','#8c5a30',{sign:1,smoke:1,lit:1}),0);
      put(1016,140,1262,270,262,()=>`<g transform="translate(-46 0)">${house(1088,236,30,28,'#e8cfa2','#b24a2c')+house(1150,226,34,34,'#f5ead0','#c65f38',{smoke:1})+house(1222,238,28,26,'#e2c39a','#d47a45')+wall(1070,262,86)+gate(1186,262)+wall(1216,262,86)}</g>`,0);
      put(1040,560,1120,650,640,()=>stall(1052,640,'#c0342c'),0);put(1330,560,1420,700,696,()=>mill(1376,696,.85),0)},
    tower:()=>{const o=INK;INK=0;const lit=!!(window.VM_LAID&&window.VM_LAID(15));const h=S('M1600 392C1690 300 1790 250 1900 252C2060 236 2240 300 2790 286V480C2300 520 1840 500 1600 392z',lit?'#5f7058':'#c4a670',2)+S('M1690 330C1760 282 1830 262 1900 264C2050 250 2240 306 2790 296V350C2300 380 1880 392 1690 330z',lit?'#76876a':'#d3b984',0)+tower(1890,300,.94);INK=o;return h}});

  /* ================= phone: 402 x 2250, bottom to top, cells of 100.5 ================= */
  const RT='M-500 1500C-200 1530 -40 1470 60 1490C160 1512 200 1390 330 1350C420 1322 560 1370 900 1340';
  const tall=build({wide:0,seed:23,w:402,h:2250,cell:100.5,x0:-4,x1:8,y0:-3,y1:26,bleed:PAPER,free:40,pave:25,start:[40,2215],stops:tallStops,
    signs:[[292,2216],[300,1684],[290,1194],[290,722]],boss:{3:[262,1824,112],7:[262,1318,112],11:[268,842,112],15:[214,338,118]},keep:[[20,20,200,262],[0,60,402,262]],
    river:(x,y)=>Math.abs(y-(x<110?1490:x<220?1450:1352))<66,
    stains:`<path d="M201 -400V2700M-500 740H900M-500 1480H900" stroke="#d6bb88" stroke-width="3" fill="none" opacity=".7"/>`,
    water:()=>`<path d="${RT}" fill="none" stroke="${INK?'#b5935c':'#7a6a3c'}" stroke-width="${INK?70:80}"/><path d="${RT}" fill="none" stroke="${INK?'#e2cf9f':'#5b9fc6'}" stroke-width="66"/>`+(INK?'':`<path d="${RT}" fill="none" stroke="#74b3d6" stroke-width="34"/>`)+waves([[14,1494],[92,1498],[180,1440],[350,1350]]),
    marks:(T,put)=>{const add=(y,s,f,b)=>T.push({y,f,s,b});add(1366,7,()=>bridge(206,1372,132),[140,1340,285,1430]);add(1500,5,()=>boat(44,1500,'#a8492f'),[16,1480,72,1510]);
      put(14,1610,60,1730,1724,()=>'',0);put(10,1700,120,1800,1796,()=>'',0);
      put(170,1900,260,1990,1984,()=>mill(214,1984,.7),0);put(8,1868,130,1985,1980,()=>priory(44,1980,.72),0);put(14,960,170,1060,1050,()=>house(28,1030,26,22,'#e8cfa2','#b24a2c')+house(84,1026,28,26,'#f5ead0','#c65f38',{smoke:1})+wall(16,1050,52)+gate(92,1050)+wall(114,1050,50),0);
      put(160,1490,230,1570,1560,()=>'',0);put(320,1130,402,1200,1190,()=>stall(340,1190,'#c0342c'),0);put(6,540,80,640,634,()=>mill(38,634,.6),0)},
    tower:()=>{const o=INK;INK=0;const lit=!!(window.VM_LAID&&window.VM_LAID(15));const h=S('M-300 262q180 0 300 -14q110 -10 180 -40q70 -26 150 -20q120 10 372 60v44q-500 60 -1002 -30z',lit?'#5f7058':'#c4a670',2)+S('M-300 264q180 2 300 -12q110 -8 180 -38q70 -24 150 -18q120 10 372 58v20q-500 46 -1002 -10z',lit?'#76876a':'#d3b984',0)+tower(322,232,.8);INK=o;return h}});
  /* the same pieces build the stage of the story (stage-art.js) */
  return {wide,tall,art:{S,P,R,E,L,sh,rng,dark,lite,house,tree,cypress,pine,vines,wheat,sheep,fence,wall,gate,priory,mill,stall,boat,rock,bridge,tower,LINE}};
})();
