/* Hoardbreakers: every picture of the game, drawn in code. Look and rules: ../ART-BIBLE.md. Slots for later paintings: ../ART-FLOW.md.
   HBART.hero(id,pose) monster(id,pose,v) villain(id,pose)  a figure on its base; viewBox and anchor: HBART.box(id) = {w,h,ax,ay}, feet at bottom centre
     poses stand strike hurt down; v 0..2 = the three figures of a kind; heroes look right, the others left; last argument {flip:1} turns a figure round
   HBART.face(id) 100x100   HBART.tile(t) 400x400, 100 per space, joins edge to edge   HBART.card(kind,id) 300x200   HBART.back(kind) 200x280
   HBART.d20(n) 100x100   HBART.token(id) 60x60   HBART.world(w,h)   HBART.title(w,h)   HBART.img(svg) = the same picture as an <img> (cheapest to move)
   t = {id, exits:'NESW' (any of), walls:[[x,y]] solid spaces, pillars:[[x,y]], mark:[x,y], markKind:'bones'|'mushroom', arrow:'white'|'black', dir:'N', feat:[[kind,x,y]],
        name, room, rot:0..3 quarter turns clockwise, lit:false}; x and y run 0..3 from the top left.
   Strings are cached; every call gets its own gradient ids. HBART.own[id]=url: a painting that wins over the drawing. */
(function(root){'use strict';
const wrap=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`;
const HC={cleric:'#e9dcc0',fighter:'#c8452f',paladin:'#4d78b0',rogue:'#4f8f5a',wizard:'#7a4fa8'},MC={newt:'#4fa58c',archer:'#8a6a4a',brute:'#7c5540',cultist:'#a02c34',digger:'#6d6f86',jelly:'#a06fc8',murmur:'#a9b04a',fiend:'#e0702c',bear:'#6b4a38',viper:'#6fa03c'},VC={dragon:'#c22f2a',chief:'#3f9c86',captain:'#8c5a40',ogre:'#b08a5a',witch:'#5d7a4a',statue:'#8d8fa0',shade:'#2c2a55'};
const BOX={dragon:[480,420],ogre:[300,320],statue:[280,300],chief:[220,250],captain:[220,250],witch:[240,260],shade:[240,280]};
const box=id=>{const b=BOX[id]||[200,240];return {w:b[0],h:b[1],ax:b[0]/2,ay:b[1]}};
const fig=(id,c,pose)=>{const b=box(id),x=b.w/2,y=b.h-28,r=b.w*.22,a={strike:14,hurt:-14,down:-80}[pose]||0;return wrap(b.w,b.h,`<ellipse cx="${x}" cy="${b.h-18}" rx="${b.w*.28}" ry="17" fill="#2a1830"/><g transform="rotate(${a} ${x} ${y})" stroke="#2a1830" stroke-width="4"><path d="M${x-r} ${y}L${x-r*.7} ${y-b.h*.42}H${x+r*.7}L${x+r} ${y}z" fill="${c}"/><circle cx="${x}" cy="${y-b.h*.52}" r="${r*.8}" fill="#f2c79c"/></g>`)};
const tile=t=>{let s='<rect width="400" height="400" fill="#6d6580"/>';for(let i=0;i<16;i++)s+=`<rect x="${i%4*100+3}" y="${(i>>2)*100+3}" width="94" height="94" rx="8" fill="#8a8098"/>`;const e=(t&&t.exits||'NESW')+'';[['N','0,0,400,34'],['S','0,366,400,34'],['W','0,0,34,400'],['E','366,0,34,400']].forEach(q=>{if(!e.includes(q[0])){const a=q[1].split(',');s+=`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" fill="#3b3152"/>`}});return wrap(400,400,s)};
root.HBART={box,own:{},hero:(id,p)=>fig(id,HC[id]||'#999',p),monster:(id,p)=>fig(id,MC[id]||'#999',p),villain:(id,p)=>fig(id,VC[id]||'#999',p),face:id=>wrap(100,100,`<rect width="100" height="100" fill="#2f2648"/><circle cx="50" cy="56" r="32" fill="${HC[id]||MC[id]||VC[id]||'#999'}"/>`),
tile,card:()=>wrap(300,200,'<rect width="300" height="200" fill="#4a3a66"/>'),back:()=>wrap(200,280,'<rect width="200" height="280" rx="14" fill="#7a2a30"/>'),
d20:n=>wrap(100,100,`<path d="M50 4L92 27V73L50 96L8 73V27z" fill="#c8452f"/><text x="50" y="60" font-size="30" text-anchor="middle" fill="#fff">${n}</text>`),token:()=>wrap(60,60,'<circle cx="30" cy="30" r="26" fill="#c8452f"/>'),
world:(w,h)=>wrap(w||2048,h||1085,'<rect width="100%" height="100%" fill="#1f2342"/>'),title:(w,h)=>wrap(w||2048,h||1085,'<rect width="100%" height="100%" fill="#1f2342"/>'),img:s=>`<img alt="" src="data:image/svg+xml,${encodeURIComponent(s)}">`};
if(typeof module!=='undefined')module.exports=root.HBART;
})(typeof window!=='undefined'?window:globalThis);
