/* The pen: how a shape is written down, and the small parts everything is built from. Look and rules: ../ART-BIBLE.md.
   A drawing is an svg text with flat filled shapes; paper.js cuts it out of card. Files: pen, things, heroes, monsters, pack, tiles, cards, mountain, scenes.
   Every file adds its names to HBART.pen (shared), HBART and HB2 (used by the table). */
(function(root){'use strict';
const HBART=root.HBART={pen:{}},HB2=root.HB2={};
const INK='#2a1830';let cur=null,gear=null;   /* gear = worn things: hero.js */
const {mix}=HBP,lite=(c,t)=>mix(c,'#ffd9a0',t),dark=(c,t)=>mix(c,'#2b1a52',t);
const W={},H={},X={},V={},Q={},IT={},FE={};   /* weapons, heroes, monsters, villains, things underground, treasures, what stands on a tile */
const M=(p,w,c)=>L(p,c,w);    /* limb */
function make(w,h,fn,o){o=o||{};const old=cur;cur={};let s=fn();const g=Object.values(cur).join('');cur=old;if(o.flip)s=`<g transform="translate(${2*(o.cx||w/2)} 0) scale(-1 1)">${s}</g>`;
  const v=o.vb||[0,0,w,h];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(' ')}" width="${w}" height="${h}"${o.fit?` preserveAspectRatio="${o.fit}"`:''}${o.clip?' data-clip=""':''}><defs>${g}</defs>${s}</svg>`}
const draw=(key,w,h,o,fn)=>out(key,()=>{const b=gear;gear=o.gear||null;const s=make(w,h,fn,o);gear=b;return s},w,h);
const held=d=>gear&&gear.hold?gear.hold():d;
const worn=(id,r,l,p)=>gear?gear.on(id,r,l,p):'';
const n1=v=>Math.round(v*10)/10;
const rng=n=>{n=(n%2147483646)+1;return()=>{n=(n*16807)%2147483647;return n/2147483647}};
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%2147483629;return h};
const def=(k,s)=>{cur[k]=s.replace('ID','~'+k);return `url(#~${k})`};
const glow=(c,o)=>def('g'+c.slice(1)+(o||''),`<radialGradient id="ID"><stop offset="0" stop-color="${c}" stop-opacity="${(o||80)/100}"/><stop offset=".45" stop-color="${c}" stop-opacity="${(o||80)/260}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
const spl=(p,closed)=>{const n=p.length,at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${n1(p[0][0])} ${n1(p[0][1])}`;
  for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2),k=b[2]?[(c[0]-b[0])/3,(c[1]-b[1])/3]:[(c[0]-a[0])/6,(c[1]-a[1])/6],m=c[2]?[(c[0]-b[0])/3,(c[1]-b[1])/3]:[(e[0]-b[0])/6,(e[1]-b[1])/6];
    d+=`C${n1(b[0]+k[0])} ${n1(b[1]+k[1])} ${n1(c[0]-m[0])} ${n1(c[1]-m[1])} ${n1(c[0])} ${n1(c[1])}`}return d+(closed?'z':'')};
const D=(d,c,x)=>`<path d="${d}" fill="${c}"${x||''}/>`;                                   /* free path */
const B=(p,c,x)=>D(spl(p,1),c,x);                                                                        /* soft shape through points; [x,y,1] is a corner */
const P=(p,c,x)=>D('M'+p.map(q=>n1(q[0])+' '+n1(q[1])).join('L')+'z',c,x);
const E=(x,y,a,b,c,r)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${c}"${r?` transform="rotate(${r} ${n1(x)} ${n1(y)})"`:''}/>`;
const R=(x,y,w,h,c,r)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${c}"${r?` rx="${r}"`:''}/>`;
const L=(p,c,w,x)=>`<path d="${typeof p==='string'?p:spl(p)}" fill="none" stroke="${c||INK}" stroke-width="${w||2.5}"${x||''}/>`;
const T=(p,a,b,c)=>{const n=p.length,u=[],l=[];p.forEach((q,i)=>{const o=p[Math.max(0,i-1)],e=p[Math.min(n-1,i+1)],dx=e[0]-o[0],dy=e[1]-o[1],m=Math.hypot(dx,dy)||1,r=(a+(b-a)*i/(n-1))/2;u.push([q[0]-dy/m*r,q[1]+dx/m*r,i===n-1&&b<3?1:0]);l.unshift([q[0]+dy/m*r,q[1]-dx/m*r])});return B(u.concat(l),c)};   /* tapering tail */
const G=(x,y,r,s,k,ky)=>`<g transform="translate(${n1(x)} ${n1(y)})${r?` rotate(${n1(r)})`:''}${k&&(k!==1||ky)?` scale(${k}${ky?' '+ky:''})`:''}">${s}</g>`;
const A=(o,s)=>`<g opacity="${o}">${s}</g>`;
const cache={};
let serial=0;
const stamp=s=>s.replace(/~/g,'hb'+(++serial).toString(36)+'_');
const out=(key,fn)=>stamp(cache[key]||(cache[key]=fn()));
/* ===== parts all figures share ===== */
const STEEL='#b9c3d6';
const GOLD='#f2b632';
const WOOD='#8a5a38';
const LEA='#7a4a32';
const pick=(p,a)=>a[{stand:0,strike:1,hurt:2,down:3}[p]]===undefined?a[0]:a[{stand:0,strike:1,hurt:2,down:3}[p]];
/* arm from shoulder to hand with a bent elbow; returns limb and hand */
const arm=(sx,sy,hx,hy,b,w,c,hand,r)=>{const mx=(sx+hx)/2-(hy-sy)*b,my=(sy+hy)/2+(hx-sx)*b;return M([[sx,sy],[mx,my],[hx,hy]],w,c)+(hand?E(hx,hy,r||9,r||9,hand):'')};
const eyes=(x1,x2,y,r,p,c)=>(p==='hurt'?G(x1+x2,0,0,'',1)+eye(x1,y,r,p)+`<g transform="translate(${2*x2} 0) scale(-1 1)">${eye(x2,y,r*.92,p)}</g>`:eye(x1,y,r,p,c)+eye(x2,y,r*.92,p,c));
const brows=(x1,x2,y,r,c,p,w)=>{const a=pick(p,[1,5,-5,-3]);return L([[x1-r,y-a*.4+1],[x1,y-2],[x1+r,y+a]],c,w||5)+L([[x2-r,y+a],[x2,y-2],[x2+r,y-a*.4+1]],c,w||5)};
function mouth(x,y,w,p,o){o=o||{};if(p==='strike')return D(`M${x-w} ${y-2}Q${x} ${y-7} ${x+w} ${y-3}Q${x+w*.9} ${y+w*1.1} ${x} ${y+w*1.1}Q${x-w*.8} ${y+w} ${x-w} ${y-2}z`,'#6b1f35')+D(`M${x-w*.78} ${y-3}Q${x} ${y-7} ${x+w*.8} ${y-3.5}L${x+w*.7} ${y+1.5}Q${x} ${y-1} ${x-w*.7} ${y+2}z`,'#fffaf0')+E(x,y+w*.8,w*.5,w*.28,'#e06a6a');
  if(p==='hurt')return L([[x-w,y+3],[x-w*.4,y-2],[x+w*.1,y+3],[x+w*.5,y-2],[x+w,y+2]],INK,3);if(p==='down')return L([[x-w*.8,y+2],[x,y],[x+w*.8,y+2]],INK,3)+D(`M${x} ${y+1}q9 -1 9 5q0 7 -5 7q-5 0 -4 -12z`,'#e06a6a');
  return o.grin?D(`M${x-w} ${y-3}Q${x} ${y+3} ${x+w} ${y-5}Q${x+w*.8} ${y+w*.75} ${x} ${y+w*.7}Q${x-w*.8} ${y+w*.6} ${x-w} ${y-3}z`,'#fffaf0')+(o.gap?D(`M${x-w*.1} ${y}h5v7h-5z`,INK):''):L([[x-w,y-1],[x,y+w*.38],[x+w,y-3]],INK,3)}
const star=(x,y,r,c)=>{const p=[];for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.5:r*(i%4?.8:1.05);p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}return P(p,c||'#ffe08a')};
const spark=(x,y,r,c)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}z" fill="${c||'#fff3c4'}"/>`;
/* ===== the five heroes ===== */
const HC={cleric:'#2f9d97',fighter:'#d8452e',paladin:'#3f74b8',rogue:'#4c9a56',wizard:'#7d4fc0'};
const coin=(x,y,r)=>E(x,y+r*.3,r,r*.5,'#b8741c')+E(x,y,r,r*.5,GOLD);
/* ===== things that lie about underground; each stands on 0,0 ===== */
const sh=(a,b,x)=>E((x||0)+a*.14,1,a,b||a*.3,'rgba(16,10,40,.42)');
/* ===== the cave round the board, and the title ===== */
const flatP=(p,c,o)=>`<path d="${spl(p,1)}" fill="${c}"${o?` opacity="${o}"`:''}/>`;
const teeth=(w,y,n,len,c,seed,k)=>{const r=rng(seed);let d=`M-20 -20H${w+20}V${y}`;for(let i=n;i>0;i--){const x=w*i/n,g=w/n,l=len*(.35+r()*.8);d+=`Q${n1(x-g*.2)} ${n1(y+6*k)} ${n1(x-g*.42)} ${n1(y+l)}Q${n1(x-g*.62)} ${n1(y+4*k)} ${n1(x-g)} ${n1(y+(r()-.5)*14*k)}`}return `<path d="${d}V-20z" fill="${c}"/>`};
const eyesDark=(x,y,k,c)=>G(x,y,0,E(-9,0,5,6,c||'#ffd35a')+E(9,0,5,6,c||'#ffd35a')+E(-8,0,1.6,5,INK)+E(10,0,1.6,5,INK),k);
const bat=(x,y,k)=>G(x,y,0,B([[0,-4],[8,-10,1],[10,-2],[30,-14],[46,2,1],[34,2],[28,12,1],[18,6],[8,14],[0,10],[-8,14],[-18,6],[-28,12,1],[-34,2],[-46,2,1],[-30,-14],[-10,-2],[-8,-10,1]],'#2a2352')+E(-3,1,1.6,2,'#ffd35a')+E(4,1,1.6,2,'#ffd35a'),k);
const fig2=(f,x,y,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k}) translate(-100 -210)">${f}</g>`;
const rays=(x,y,r0,r1,n,c,o)=>{let s='';for(let i=0;i<n;i++){const a=i/n*6.283,b=a+3.14/n*.8;s+=`<path d="M${n1(x+Math.cos(a)*r0)} ${n1(y+Math.sin(a)*r0)}L${n1(x+Math.cos(a)*r1)} ${n1(y+Math.sin(a)*r1)}L${n1(x+Math.cos(b)*r1)} ${n1(y+Math.sin(b)*r1)}L${n1(x+Math.cos(b)*r0)} ${n1(y+Math.sin(b)*r0)}z" fill="${c}" opacity="${o||.35}"/>`}return s};
const bolt=(x,y,k,r)=>G(x,y,r||0,P([[4,-60],[-20,-2],[-3,-4],[-14,48],[22,-18],[4,-16],[20,-58]],'#ffe04a'),k);
const dart=(x,y,r,k)=>G(x,y,r,L('M-40 0H34','#e8cf9a',4)+P([[30,-9],[52,0],[30,9]],STEEL)+P([[-40,0],[-54,-10],[-36,-9],[-26,0],[-36,9],[-54,10]],'#d8553a'),k||1);
const drop=(x,y,k,c)=>G(x,y,0,B([[0,-24,1],[13,-2],[10,12],[0,17],[-10,12],[-13,-2]],c)+E(-4,4,3,4,'#ffffff'),k);
const lay=(f,x,y,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k}) rotate(-84) translate(-100 -120)">${f}</g>`;
const hand=(c,k)=>G(0,0,0,B([[-26,70],[-28,26],[-44,2],[-42,-10],[-30,-6],[-22,4],[-24,-34],[-18,-44],[-11,-34],[-8,-8],[-5,-46],[2,-54],[9,-45],[8,-8],[13,-38],[20,-44],[26,-34],[22,-2],[28,-20],[36,-24],[39,-14],[32,20],[24,40],[24,70]],c),k);
const potion=(c,k)=>G(0,0,0,B([[-14,-66,1],[14,-66,1],[12,-36],[34,-6],[38,24],[22,46],[-22,46],[-38,24],[-34,-6],[-12,-36]],'#cfe4f0')+B([[-33,2],[-16,-4],[4,6],[20,-2],[35,4],[35,24],[20,42],[-20,42],[-35,24]],c)+E(-14,22,5,5,lite(c,.6))+E(8,14,4,4,lite(c,.6))+E(14,30,6,6,lite(c,.6))+L([[-22,-4],[-28,14]],'#ffffff',5)+R(-13,-82,26,18,'#b57a48',3)+R(-17,-68,34,8,GOLD,3),k);
const p=(q,c,a)=>P(q,c,a);
const b=(q,c,a)=>B(q,c,a);
const e=(x,y,a,d,c,r)=>E(x,y,a,d,c,r);
const f=(a,d,x,y)=>` data-f="${a} ${d} ${x} ${y}"`;
const up=h=>` data-h="${h}"`;
const TORN=' data-t=""';
const flat=' data-g=""';
const K=' data-k=""';
const mir=(x,s)=>`<g transform="translate(${2*x} 0) scale(-1 1)">${s}</g>`;
const wrap=(a,s)=>`<g${a}>${s}</g>`;
const c={night:'#141b3a',deep:'#1d2750',blue:'#2c3868',mid:'#46548a',slate:'#7484ad',pale:'#b4c1d8',plumd:'#2e1f42',plum:'#46305c',violet:'#6b4f92',lilac:'#a18bc6',white:'#fbf4e4',cream:'#f3e4c6',sand:'#dfc496',kraft:'#b98a58',wood:'#86603f',bark:'#57392f',red:'#c74636',wine:'#8e2d38',rose:'#e98a72',orange:'#df7f35',gold:'#ecb545',butter:'#f8da86',green:'#5f9456',pine:'#35604a',moss:'#9dbb6a',teal:'#37908a',mint:'#7fc4b6',sea:'#1f5a60',skin:'#efbd98',tan:'#cf9068',brown:'#8a5b44',grey:'#948ca0',iron:'#6c6880'};
const at=(a,q)=>a[{stand:0,strike:1,hurt:2,down:3}[q]]||a[0];
/* ---- small parts ---- */
const brad=(x,y,r)=>e(x,y,r||4.4,r||4.4,c.gold)+L(`M${x-2.2} ${y-1}L${x+2.2} ${y+1}`,'#86603f',1.1);                    /* paper fastener */
const tab=(x,y,r,col,holes)=>{let s=`<ellipse cx="${x+r*.22}" cy="${y+r*.3}" rx="${r*1.35}" ry="${r*.34}" fill="rgba(12,6,30,.32)"/>`+p([[x-r*.98,y-r*.12],[x+r*1.0,y-r*.14],[x+r*1.24,y+r*.36],[x-r*1.2,y+r*.38]],col,f(x-r,y+r*.03,x+r,y+r*.03)+up(2.4));for(let i=0;i<(holes||0);i++)s+=E(x+(i-(holes-1)/2)*r*.3,y+r*.22,r*.07,r*.055,'#1c1030').replace('/>',flat+'/>');return s};
const dots=(a,d,y,r,q,col)=>q==='down'?[a,d].map(x=>L(`M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}`,col||'#2a1a38',2.4)).join(''):q==='hurt'?L([[a-r,y-r,1],[a+r,y,1],[a-r,y+r,1]],col||'#2a1a38',2.6)+L([[d+r,y-r,1],[d-r,y,1],[d+r,y+r,1]],col||'#2a1a38',2.6):[a,d].map(x=>`<ellipse cx="${x}" cy="${y}" rx="${r*.82}" ry="${r}" fill="${col||'#2a1a38'}" data-g=""/><circle cx="${x-r*.25}" cy="${y-r*.35}" r="${r*.24}" fill="#fbf4e4" data-g=""/>`).join('');
const nose=(x,y,w,h,col)=>p([[x-w*.1,y],[x+w*.62,y+h],[x-w*.55,y+h*.92]],col,f(x-w*.1,y,x+w*.02,y+h)+up(2.2));
const brow=(a,d,y,w,col,q)=>{const k=q==='strike'?3:q==='hurt'?-3.4:-.6;return p([[a-w,y-k-2.4],[a+w,y+k-2.6],[a+w-1,y+k+1.8],[a-w+1,y-k+2.4]],col)+p([[d-w,y+k-2.6],[d+w,y-k-2.4],[d+w-1,y-k+2.2],[d-w+1,y+k+2]],col)};
const maw=(x,y,w,q)=>q==='strike'?b([[x-w,y-3,1],[x+w,y-4,1],[x+w*.7,y+w*.8],[x,y+w],[x-w*.7,y+w*.75]],'#5a1c30',up(.6))+p([[x-w*.7,y-2.5],[x+w*.7,y-3],[x+w*.5,y+1.6],[x-w*.5,y+2]],c.white):q==='stand'?'':L([[x-w*.6,y+2],[x,y-1.5],[x+w*.6,y+2]],'#5a1c30',2.6);
const limb=(x,y,hx,hy,bend,w,col,hand,hr)=>{const mx=(x+hx)/2-(hy-y)*bend,my=(y+hy)/2+(hx-x)*bend;return L(`M${x} ${y}L${mx} ${my}L${hx} ${hy}`,col,w,' data-h="2.2"')+(hand?e(hx,hy,hr||8.6,hr||8.6,hand):'')};
const rod=(y0,y1,w,col)=>p([[-w/2,y0],[w/2,y0],[w/2+.6,y1],[-w/2-.4,y1]],col||c.kraft,f(0,y0,0,y1)+up(1.6));
/* ---- shared parts of the older drawings, cut in the new way ---- */
const base=(x,y,rx,rim,holes)=>tab(x,y-3,rx*.92,rim==='#2a1830'?c.plumd:HBP.sheet(rim),holes);
const eye=(x,y,r,q,col)=>dots(x,x,y,r*.62,q).split('/>').slice(0,2).join('/>')+(q==='hurt'||q==='down'?'':'/>');   /* one punched dot, never a round white eye */
const flame=(x,y,k)=>G(x,y,0,wrap(' data-h="1"',B([[0,4],[-14,-6],[-12,-22],[-6,-30],[-5,-48,1],[8,-34],[14,-18],[11,-4]],c.orange)+B([[0,3],[-8,-6],[-6,-18],[1,-34,1],[8,-15],[7,-3]],c.gold)+B([[0,1],[-3.6,-5],[0,-17,1],[4,-5]],c.white)),k);
/* ---- things of a scene ---- */
const snow=(q,h)=>p(q,h||c.white,TORN+up(2));
const tree=(x,y,k,col)=>G(x,y,0,rod(-10,18,14,c.bark)+[[0,64,56],[-42,54,52],[-82,42,52]].map((t,i)=>p([[0,t[0]-t[2]-14],[t[1],t[0]],[t[1]*.45,t[0]-5],[0,t[0]+3],[-t[1]*.5,t[0]-5],[-t[1],t[0]]],col||[c.pine,'#35604a',c.green][i%3],f(0,t[0]-t[2]-14,0,t[0])+up(3))+snow([[0,t[0]-t[2]-15],[t[1]*.42,t[0]-t[2]*.5],[t[1]*.2,t[0]-t[2]*.58],[0,t[0]-t[2]*.4],[-t[1]*.24,t[0]-t[2]*.6],[-t[1]*.42,t[0]-t[2]*.48]])).join(''),k);
const star5=(x,y,r,col)=>p([...Array(10)].map((_,i)=>{const a=i*Math.PI/5,z=i%2?r*.45:r;return[x+Math.sin(a)*z,y-Math.cos(a)*z]}),col||c.butter,f(x,y-r,x,y+r)+up(3));
const glowLamp=(x,y,k)=>G(x,y,0,L('M0 -60V-30',c.cream,2)+`<circle cx="0" cy="0" r="90" fill="${glow('#ffb347',75)}"/>`+p([[-18,-22],[0,-38],[18,-22]],c.bark,f(0,-38,0,-22))+p([[-15,-22],[15,-22],[12,20],[-12,20]],c.butter,up(1.5))+flame(0,14,.62)+p([[-17,-24],[-12,-24],[-9,22],[-14,22]],c.bark)+p([[17,-24],[12,-24],[9,22],[14,22]],c.bark)+p([[-19,18],[19,18],[16,28],[-16,28]],c.bark),k);
const fern=(x,y,k,col)=>G(x,y,0,[-52,-28,-6,16,38,58].map((a,i)=>G(0,0,a,p([[-6,4],[-13,-44],[0,-96-(i*31%24)],[12,-46],[6,4]],col,f(0,-100,0,4)+up(4)))).join(''),k);
const shroom=(x,y,k,col,dot)=>G(x,y,0,p([[-9,-34],[9,-34],[12,4],[-12,4]],c.cream,f(0,-34,0,4)+up(2))+b([[-44,-30,1],[-34,-58],[0,-74],[34,-58],[44,-30,1],[0,-24]],col,f(0,-74,0,-24)+up(3))+[[-20,-46,6],[4,-58,7],[22,-42,5]].map(q=>e(q[0],q[1],q[2],q[2]*.8,dot||c.cream)).join(''),k);
const gem=(x,y,k,col,c2)=>G(x,y,0,[[-24,-20,54],[22,14,62],[0,-3,104]].map((q,i)=>p([[q[0]-13,4],[q[0]-15,-q[2]+22],[q[0]+q[1]*.2,-q[2]],[q[0]+14,-q[2]+20],[q[0]+12,4]],i%2?c2:col,f(q[0],-q[2],q[0]-1,4)+up(3))).join(''),k);
const batP=(x,y,k)=>G(x,y,0,L('M0 -400V-8',c.slate,1.6)+p([[0,-12],[10,-22],[14,-10],[46,-26],[66,2],[46,-4],[36,10],[22,0],[0,18],[-22,0],[-36,10],[-46,-4],[-66,2],[-46,-26],[-14,-10],[-10,-22]],c.plum,f(0,-20,0,18)+up(3))+`<circle cx="-4" cy="-6" r="2.4" fill="#ecb545"/><circle cx="5" cy="-6" r="2.4" fill="#ecb545"/>`,k);
/* the unknown: clouds of dark tissue, one behind the other */
const puff=(x,y,R,col,h)=>p([...Array(26)].map((_,i)=>{const a=i*Math.PI/13,q=R*(1+.1*Math.abs(Math.sin(a*3.5)));return[x+Math.cos(a)*q*1.5,y+Math.sin(a)*q*.62]}),col,up(h));
/* ---- things that lie about, folded: every picture that uses them gets better at once ---- */
const S2=HBP.sheet;
const dk=(q,t)=>HBP.mix(q,'#2e1f42',t||.35);
const lt=(q,t)=>HBP.mix(q,'#fbf4e4',t||.35);
const under=(a,d)=>`<ellipse cx="${a*.14}" cy="2" rx="${a*1.15}" ry="${d||a*.3}" fill="rgba(12,6,30,.5)"/>`;
const kite=(q,e0)=>b([[-32,-40,1],[0,-48],[32,-40,1],[31,3],[0,51,1],[-31,3]],q==='#dbe3f0'?c.slate:c.pale,up(2.6))+b([[-26,-33,1],[0,-40],[26,-33,1],[25,2],[0,42,1],[-25,2]],q,f(0,-40,0,42)+up(1.2))+p([[-25,4],[0,-19],[25,2],[25,13],[0,-7],[-25,15]],e0||c.gold)+brad(0,18,5);
const round=(q,e0)=>e(0,0,33,35,c.wood).replace('/>',up(2.6)+'/>')+e(0,0,26,28,q).replace('/>',f(0,-28,0,28)+'/>')+p([...Array(16)].map((_,i)=>{const a=i*Math.PI/8,z=i%2?9:16;return[Math.sin(a)*z,-Math.cos(a)*z]}),e0||c.pale)+brad(0,0,4.6);
const heart=(q,k)=>G(0,1,0,p([[0,16],[-10,8],[-17,-1],[-17.5,-9],[-12,-15],[-5,-15],[0,-10],[5,-15],[12,-15],[17.5,-9],[17,-1],[10,8]],q,f(0,-12,0,16)+up(1.8)),k||1);
const cloud=(x,y,k,q)=>G(x,y,0,[[-34,4,30,20,dk(q,.3)],[36,2,32,22,dk(q,.3)],[0,-12,40,27,q],[-14,12,36,18,lt(q,.25)],[26,14,28,14,lt(q,.4)]].map(z=>p([...Array(18)].map((_,i)=>{const a=i*Math.PI/9,m=1+.13*Math.abs(Math.sin(a*2.5+z[0]));return[z[0]+Math.cos(a)*z[2]*m,z[1]+Math.sin(a)*z[3]*m]}),z[4],up(3))).join(''),k);
Object.assign(HBART.pen,{INK,mix,lite,dark,W,H,X,V,Q,IT,FE,make,draw,held,worn,n1,rng,hash,def,glow,spl,D,B,P,E,R,L,T,G,A,out,STEEL,GOLD,WOOD,LEA,arm,eyes,brows,mouth,star,spark,HC,coin,sh,flatP,teeth,eyesDark,bat,fig2,rays,bolt,dart,drop,lay,hand,potion,p,b,e,f,up,TORN,flat,K,mir,c,at,brad,tab,dots,nose,brow,maw,limb,rod,base,eye,flame,snow,tree,star5,glowLamp,fern,shroom,gem,batP,puff,S2,dk,under,kite,round,heart,cloud});
Object.assign(HB2,{HC});
})(window);
