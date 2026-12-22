/* The large pictures of the paper look (?look=paper): title, comic pages, the posters of victory and defeat, and the letters cut from card. */
(function(root){'use strict';
const X=root.PC;if(!X||!X.on)return;
const {C,P,B,D,E,L,G,Zm,M,glow,shade,star,poly}=X,S=X.SC,{brad,thread}=X.parts,flat={h:0},wide=()=>innerWidth>899,dp=Math.min(3,devicePixelRatio||1);
const rng=n=>()=>(n=n*16807%2147483647)/2147483647;
/* ---- letters cut from card, 14 high ---- */
const AB={' ':[5],K:[10.6,[[0,0],[3.6,0],[3.6,4.6],[6.4,0],[10.4,0],[6.8,6.6],[10.6,14],[6.4,14],[3.6,8.8],[3.6,14],[0,14]]],L:[9,[[0,0],[3.6,0],[3.6,10.4],[9,10.4],[9,14],[0,14]]],A:[10.4,[[3.4,0],[7,0],[10.6,14],[6.9,14],[6.4,11.4],[4,11.4],[3.5,14],[-.2,14]],[[5.2,4],[4.5,8.4],[5.9,8.4]]],N:[10.2,[[0,0],[3.4,0],[6.8,7],[6.8,0],[10.2,0],[10.2,14],[6.8,14],[3.4,7],[3.4,14],[0,14]]],
  G:[10,[[2.6,0],[10,0],[10,3.6],[4,3.6],[3.6,4],[3.6,10],[4,10.4],[6.6,10.4],[6.6,9],[5.4,9],[5.4,6],[10,6],[10,14],[2.6,14],[0,11.4],[0,2.6]]],O:[10.2,[[2.6,0],[7.6,0],[10.2,2.6],[10.2,11.4],[7.6,14],[2.6,14],[0,11.4],[0,2.6]],[[4,3.6],[3.6,4],[3.6,10],[4,10.4],[6.2,10.4],[6.6,10],[6.6,4],[6.2,3.6]]],B:[10.2,[[0,0],[7.4,0],[9.8,2],[9.8,5.4],[8.4,6.8],[10.2,8.4],[10.2,12],[7.8,14],[0,14]],[[3.4,3],[3.4,5.4],[6.2,5.4],[6.2,3]],[[3.4,8.2],[3.4,11],[6.6,11],[6.6,8.2]]],
  R:[10.4,[[0,0],[7.6,0],[10,2.2],[10,6.4],[8,8.2],[10.4,14],[6.7,14],[4.8,8.8],[3.6,8.8],[3.6,14],[0,14]],[[3.6,3.2],[3.6,5.8],[6.4,5.8],[6.4,3.2]]],C:[9.6,[[2.6,0],[9.6,0],[9.6,3.6],[4,3.6],[3.6,4],[3.6,10],[4,10.4],[9.6,10.4],[9.6,14],[2.6,14],[0,11.4],[0,2.6]]],S:[10,[[2.4,0],[9.6,0],[9.6,3.4],[3.8,3.4],[3.8,5.2],[7.6,5.2],[10,7.4],[10,11.8],[7.6,14],[0,14],[0,10.6],[6.2,10.6],[6.2,8.8],[2.4,8.8],[0,6.6],[0,2.2]]],
  H:[10.2,[[0,0],[3.5,0],[3.5,5],[6.7,5],[6.7,0],[10.2,0],[10.2,14],[6.7,14],[6.7,8.6],[3.5,8.6],[3.5,14],[0,14]]],W:[13.4,[[0,0],[3.4,0],[4.3,8],[5.6,3],[7.8,3],[9.1,8],[10,0],[13.4,0],[11,14],[8,14],[6.7,9.4],[5.4,14],[2.4,14]]],I:[3.6,[[0,0],[3.6,0],[3.6,14],[0,14]]],E:[9,[[0,0],[9,0],[9,3.5],[3.6,3.5],[3.6,5.2],[8,5.2],[8,8.6],[3.6,8.6],[3.6,10.5],[9,10.5],[9,14],[0,14]]],U:[10.2,[[0,0],[3.6,0],[3.6,10],[4,10.4],[6.2,10.4],[6.6,10],[6.6,0],[10.2,0],[10.2,11.4],[7.6,14],[2.6,14],[0,11.4]]],T:[9.6,[[0,0],[9.6,0],[9.6,3.6],[6.6,3.6],[6.6,14],[3,14],[3,3.6],[0,3.6]]],Y:[10.4,[[0,0],[3.8,0],[5.2,4.6],[6.6,0],[10.4,0],[7,8.4],[7,14],[3.4,14],[3.4,8.4]]],
  '!':[4,[[0,0],[4,0],[3.2,9],[.8,9]],[[.4,10.6],[3.6,10.6],[3.6,14],[.4,14]]]};
const glyph=a=>a.slice(1).map(p=>poly(p.map(z=>[z[0]-a[0]/2,z[1]-7]))).join('')||'M0 0h.1v.1z';
X.word=t=>{const n=[...t].length,w=[...t].reduce((a,c)=>a+AB[c][0]*4+7,0),W=w+120,H=190;let x=60;return{w:W,h:H,seed:n*13+w|0,l:()=>[P(star(13,W/2,H/2,W*.5,W*.4).map((q,i)=>[q[0],H/2+(q[1]-H/2)*(H/W)*1.02]),C.red,{h:5}),P(star(13,W/2,H/2,W*.45,W*.36,.05).map(q=>[q[0],H/2+(q[1]-H/2)*(H/W)*1.02]),C.gold,{h:2.4}),
  [...t].map((c,i)=>{const a=AB[c],m=(i-(n-1)/2),y=H/2-32+m*m*1.6-(i%2?5:0),q=G(x+a[0]*2,y+28,m*3+(i%2?3:-3),[[C.night,1.16,2,3,4],[C.ivory,1,0,0,2.2]].map(v=>Zm(v[2],v[3],0,4.1*v[1],D(glyph(a),v[0],{h:v[4]/4}))));x+=a[0]*4+7;return q})]}};
/* ---- the comic page ---- */
X.page=(W,H,c1,c2)=>({w:W,h:H,flat:1,seed:W,l:()=>{const m=wide()?18:8,r=rng(W*3+1),R=Math.hypot(W,H),cx=W*.5,cy=H*.44,z=[...Array(9)].map((_,i)=>[cx+(i%2?1:-1)*W*.022+(4-i)*W*.012,m+(H-2*m)*i/8]),rays=(c,s)=>{const o=[];for(let i=0;i<(wide()?17:11);i++){const a=(s?-Math.PI/2:Math.PI/2)+(i+.5+(r()-.5)*.5)/(wide()?17:11)*Math.PI,w=.018+r()*.032,q=R*(.13+r()*.12);o.push(P([[cx+Math.cos(a)*q,cy+Math.sin(a)*q],[cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R],[cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R]],i%3?X.lt(c,.2):X.dk(c,.2),{h:1.8}))}return o},clip=(p,l)=>[{fn:(g,_,s)=>{g.save();g.scale(s,s);g.clip(new Path2D(poly(p)));g.scale(1/s,1/s)}},l,{fn:g=>g.restore()}];
  const A=[[m,m],...z,[m,H-m]],Bq=[...z,[W-m,H-m],[W-m,m]];
  return [P([[2,5],[W-5,1],[W-2,H-4],[4,H-1]],C.ivory,{h:0}),P(A,c1,{h:0}),clip(A,rays(c1,0)),P(Bq,c2,{h:3}),clip(Bq,rays(c2,1)),
   [...Array(wide()?70:34)].map((_,i)=>{const s=i%2,x=s?W-m-r()*W*.2:m+r()*W*.2,d=s?W-m-x:x-m,k=(1-d/(W*.2))*(wide()?8:4.5);return k>1?E(x,H-m-r()*H*.42,k,k,s?X.dk(c2,.34):X.lt(c1,.4),{h:.6}):[]}),
   L(poly(z).slice(0,-1),C.ivory,wide()?12:7,{h:2.4}),[[0,0,W,m],[0,H-m,W,m],[0,0,m,H],[W-m,0,m,H]].map(q=>P([[q[0],q[1]],[q[0]+q[2],q[1]],[q[0]+q[2],q[1]+q[3]],[q[0],q[1]+q[3]]],C.ivory,{h:2.6}))]}});
/* the page is cut before anybody fights; its height is the room battle.js leaves above my table edge */
const pageKey=X.pageKey=me=>{const W=innerWidth,H=innerHeight-(wide()?306:319),k='page-'+me+W+'x'+H;if(!X.known[k])X.def(k,()=>X.page(W,H,me==='D'?'#4d86b8':'#7d3550',me==='D'?'#7d3550':'#4d86b8'),Math.min(dp,2.5));return k};

/* ---- the logo: eight letters on one strip, a little out of line, as a proud person glues them ---- */
X.logo=t=>{const w=[...t].reduce((a,c)=>a+AB[c][0]*5+9,0);return{w:w+70,h:128,seed:5,l:()=>{let x=40;return[P([[8,26],[w+58,16],[w+64,104],[14,114]],C.wine,{h:4}),P([[16,33],[w+51,24],[w+56,97],[21,106]],C.red,{h:1}),[...t].map((c,i)=>{const a=AB[c],q=G(x+a[0]*2.5,65-i*.9+(i%2?-3:3),i%2?2.4:-2.2,[[C.night,1.1,3,4,5],[C.gold,1,0,0,3],[C.butter,.8,-.4,-.6,.6]].slice(0,2).map(v=>Zm(v[2],v[3],0,5*v[1],D(glyph(a),v[0],{h:v[4]/5}))));x+=a[0]*5+9;return q}),brad(24,40,6),brad(w+48,90,6)]}}};
/* ---- a scene of dusk, used by the title and by both ends of the war ---- */
const wave=(W,y,a,n,r)=>[...Array(n+1)].map((_,i)=>[W*i/n,y+(r()-.5)*2*a]);
const sheet=(q,H,c,h)=>D(X.soft([[-60,q[0][1]]].concat(q,[[q[q.length-1][0]+60,q[q.length-1][1]]]),1)+'V'+(H+60)+'H-60z',c,{h});
const put=(a,x,y,k)=>G(x-a.w*k/2,y-a.h*k,0,Zm(0,0,0,k,typeof a.l==='function'?a.l():a.l));
const sky=(W,H,q,r,n)=>q.map((c,i)=>i?sheet(wave(W,H*(.1+i*.12),H*.013,n,r),H,c,3.4):P([[-9,-9],[W+9,-9],[W+9,H],[-9,H]],c,flat));
const lamp=k=>({fn:c=>{const w=c.canvas.width,h=c.canvas.height,v=c.createRadialGradient(w*.35,h*.05,0,w*.45,h*.4,Math.hypot(w,h)*.62);v.addColorStop(0,'rgba(255,240,200,.12)');v.addColorStop(.5,'rgba(255,240,200,0)');v.addColorStop(1,`rgba(24,8,44,${k})`);c.fillStyle=v;c.fillRect(0,0,w,h)}});
X.titleArt=(W,H)=>({w:W,h:H,flat:1,seed:9,l:()=>{const r=rng(77),b=wide(),u=b?H/1146:H/900,l=[sky(W,H,['#231838','#33204c','#4a2858','#743558','#b2514d','#e58a4c'],r,b?8:4)];
  l.push([...Array(b?15:8)].map((_,i)=>{const x=W*(i+.5)/(b?15:8)+(r()-.5)*30*u,y=H*(.05+r()*.2);return[thread(x,-4,y),P(star(5,x,y+7*u,9*u+r()*5*u,4.4*u),i%3?C.butter:C.gold,{h:2})]}));
  const mx=W*.8,my=H*.16,R=58*u;if(b)l.push(thread(mx,-4,my-R),E(mx,my,R,R,C.butter,{h:3}),E(mx-R*.3,my-R*.2,R*.18,R*.16,C.sand,{h:.6}),E(mx+R*.25,my+R*.3,R*.24,R*.2,C.sand,{h:.6}));
  const hy=H*(b?.66:.8);[...Array(b?9:5)].forEach((_,i)=>{const n=b?9:5,x=W*(i+.5)/n,h=H*(.12+r()*.1),w=W/n*.95,c=i%2?'#54345c':'#5f3c63';l.push(P([[x-w,hy+30],[x-w*.4,hy-h*.5],[x,hy-h],[x+w*.45,hy-h*.45],[x+w,hy+30]],c,{f:[x,hy-h,x+w*.08,hy],h:4}))});
  l.push(put(S.furnace,W*(b?.71:.8),hy+34*u,(b?1.75:.86)*u));
  l.push(sheet(wave(W,hy-4*u,16*u,b?8:4,r),H,'#5b4a62',4.4));l.push(put(X.town('strong','au'),W*(b?.3:.2),hy+12*u,(b?1.25:.62)*u));
  l.push(sheet(wave(W,hy+(b?64:34)*u,14*u,b?7:4,r),H,'#4a5a58',4.6));(b?[[.04,1],[.13,.8],[.39,.7],[.46,.8],[.57,.8],[.87,.9],[.96,1.1]]:[[.05,.8],[.42,.6],[.6,.7],[.97,.8]]).forEach((q,i)=>l.push(put(i%2?S.pines:S.pines2,W*q[0],hy+(b?96:50)*u,q[1]*(b?2:1.2)*u)));
  l.push(sheet(wave(W,hy+(b?150:70)*u,16*u,b?6:3,r),H,'#3d4c4c',5),D(X.soft([[-20,H*.985,1],[W*.2,H*(b?.93:.95)],[W*.5,H*(b?.9:.935)],[W*.8,H*(b?.885:.92)],[W+20,H*(b?.86:.9),1],[W+20,H*(b?.91:.94),1],[W*.8,H*(b?.94:.96)],[W*.5,H*(b?.96:.975)],[W*.2,H*1.02],[-20,H*1.06,1]]),'#a98d74',{h:2}),lamp(.42));return l}});
/* ---- both ends of the war: one poster, the winner in the largest pose he owns ---- */
X.endArt=(W,H,s,why)=>({w:W,h:H,flat:1,seed:3,l:()=>{const b=wide(),r=rng(s==='D'?21:33),em=s==='D',cx=W*(b?.3:.5),cy=H*(b?.5:.22),R=Math.hypot(W,H),c1=em?'#4d86b8':'#6a2c48',l=[P([[-9,-9],[W+9,-9],[W+9,H+9],[-9,H+9]],c1,flat)],n=b?30:20,m=b?18:8;
  for(let i=0;i<n;i++){const a=(i+.5+(r()-.5)*.6)/n*Math.PI*2,w=.02+r()*.045,q=R*(.05+r()*.08);l.push(P([[cx+Math.cos(a)*q,cy+Math.sin(a)*q],[cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R],[cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R]],i%2?X.lt(c1,.16):X.dk(c1,.14),{h:2}))}
  const fy=H*(b?.965:.47),k=H*(b?.74:.35)/(em?250:240),bk=b?H*.62/250:H*.3/250;
  if(why==='kiln')l.push(put(S.furnace,cx+W*(b?.17:.27),fy-H*(b?.04:.015),bk*1.25));else l.push(put(X.town('strong',em?'pt':'au'),cx+W*(b?.15:.22),fy-H*(b?.06:.02),bk*1.25));
  l.push(sheet(wave(W,fy-H*(b?.05:.03),H*.01,b?6:3,r),H,em?'#8fa65c':'#3d2a4a',5));
  l.push(shade(cx-W*.03,fy,(b?210:92),b?26:12,.5),X.man(em?'captain':'warlord',cx-W*(b?.05:.12),fy,k));
  if(why==='kiln')l.push(X.man('relic',cx+W*(b?.16:.24),fy+H*(b?.005:.003),k*.42,0,'done'));else l.push(X.man(em?'ghoul':'foot',cx+W*(b?.19:.29),fy+H*.004,k*.5,1,'sad'));
  [[0,0,W,m],[0,H-m,W,m],[0,0,m,H],[W-m,0,m,H]].forEach(q=>l.push(P([[q[0],q[1]],[q[0]+q[2],q[1]],[q[0]+q[2],q[1]+q[3]],[q[0],q[1]+q[3]]],C.ivory,{h:3})));l.push(lamp(.3));return l}});
const need=(k,f,s)=>{if(!X.known[k])X.def(k,f,s);return k},pic=(k,c)=>`<img alt="" class="${c}" data-pc="${k}"${X.url(k)?` src="${X.url(k)}"`:''}>`;
/* titleart.js asks here: the picture behind the title or the result */
X.backdrop=el=>{const W=innerWidth,H=innerHeight,z=Math.min(dp,2.5);if(el.id==='title'){el.querySelectorAll('.pcbg').forEach(e=>e.remove());const n=wide()?.62*H:0,f=(k,he,h)=>{const q=X.FOLK[k],s=h/q.ay,m=need('t-'+k+H,()=>X.fig(k,0),s*dp);if(he&&!X.known['t-m'+k+H])X.def('t-m'+k+H,()=>X.fig(k,0),s*dp,1);return`<img alt="" class="pcbg ${he?'pcr':'pcl'}" data-pc="${he?'t-m'+k+H:m}" ${X.url(he?'t-m'+k+H:m)?`src="${X.url(he?'t-m'+k+H:m)}"`:''} style="width:${q.w*s}px;height:${q.h*s}px">`};
    el.insertAdjacentHTML('afterbegin',pic(need('title'+W+'x'+H,()=>X.titleArt(W,H),z),'pcbg pcfull')+(wide()?f('captain',0,n)+f('warlord',1,n):'')+pic(need('t-relic'+H,()=>X.fig('relic',0),(wide()?.72:.3)*dp),'pcbg pcrel')+pic(need('t-shade'+H,()=>X.fig('shade',0),(wide()?.62:.28)*dp),'pcbg pcshade'));
    const h=el.querySelector('.logo');if(h&&!h.querySelector('img')){need('logo',()=>X.logo('BASILEIA'),(wide()?1.15:.72)*dp);h.innerHTML='<img alt="" data-pc="logo"'+(X.url('logo')?' src="'+X.url('logo')+'"':'')+'>'}X.soon(['title'+W+'x'+H,'logo'])}};
const ENDS={Dkiln:['HURRAY!','The relic is ash. The mule has asked for leave.'],Dvp:['HURRAY!','Four points of castles. The plume gets its own room.'],Gtaint:['HA HA!','The Court rules. Breakfast is now at midnight.'],Gvp:['HA HA!','Ten points of cities. All curtains stay closed.']};
X.theEnd=(el,w)=>{const W=innerWidth,H=innerHeight,why=w.why==='kiln'?'kiln':w.why==='taint'?'taint':'vp',e=ENDS[w.side+why]||ENDS[w.side+'vp'],k=need('end'+w.side+why+W+'x'+H,()=>X.endArt(W,H,w.side,why),Math.min(dp,2.5)),wd=need('word-'+e[0],()=>X.word(e[0]),(wide()?1.5:.62)*dp);el.querySelectorAll('.pcbg,.pcend').forEach(q=>q.remove());X.soon([k,wd]);el.insertAdjacentHTML('afterbegin',pic(k,'pcbg pcfull')+pic(wd,'pcend pcword')+'<p class="pcend pcline">'+e[1]+'</p>')};
})(typeof window!=='undefined'?window:globalThis);
