/* A battle in the paper look (?look=paper): the field is a pop-up scene (sheets of sky, folded hills, the city that is fought for), the armies are cut figures, my hand is card.
   When a battle of mine opens, a comic page lies over the field first: the two who meet, their armies behind them in their true number, a sound word cut from card, one dry line.
   A tap or the throw takes the page away; the place, the odds and the number of troops stay in sight above it. Places and rules: battle.js. */
(function(root){'use strict';
const X=root.PC;if(!X||!X.on||!root.T2)return;
const {C,P,B,D,E,L,G,Zm,M,glow,shade,star,poly,rng,wave,sheet}=X,S=X.SC,{brad,thread}=X.parts,flat={h:0},wide=()=>innerWidth>899,dp=Math.min(3,devicePixelRatio||1);
/* ---- the field ---- */
const SKY={day:['#7fb6cc','#9cc8d2','#bcdad6','#dfe6cc','#f6e3b0'],dusk:['#2c1d44','#4a2850','#7c3553','#b8503f','#e58a4c'],sand:['#7fbcc6','#a5d0cc','#d3dfc4','#f2dfae','#f8cf8c']};
const pal=n=>n==='pt'||n==='cv'?'dusk':n==='sh'?'sand':'day';
const cloud=(x,y,k,c)=>[thread(x-14*k,-4,y),thread(x+20*k,-4,y),Zm(x,y,0,k,B([[-52,14],[-44,-4],[-24,-10],[-10,-28],[14,-30],[26,-14],[46,-10],[56,12],[30,20],[-28,20]],c,{h:3}),B([[-34,10],[-22,0],[0,-6],[10,8],[-10,14]],X.lt(c,.4),{h:1}))];
X.field=(W,H,hy,n)=>({w:W,h:H,flat:1,seed:W+n.length,l:()=>{const r=rng(W+H+n.charCodeAt(0)),t=pal(n),q=SKY[t],dk=t==='dusk',u=H/840*(wide()?1:1.25),big=wide(),l=[],near=(c,k)=>X.mix(c,dk?'#2a1838':'#5c7a3a',k),g=n==='n'?'#cfd3a6':X.GROUND[n],gg=dk?'#8a6a74':X.mix(g,'#9dbb6a',.35);
  q.forEach((c,i)=>l.push(i?sheet(wave(W,hy*(.12+i*.17),9*u,big?9:4,r),H,c,3):P([[-9,-9],[W+9,-9],[W+9,H],[-9,H]],c,flat)));
  const sx=W*.5,sy=hy*.66,R=46*u;l.push(glow(sx,sy,R*3.4,dk?'#ff8a4a':'#fff0b0',.8),P(star(18,sx,sy,R*1.75,R*1.2),dk?C.orange:C.gold,{h:2.6}),E(sx,sy,R*1.12,R*1.12,dk?'#ffd9a0':C.butter,{h:2.4}),brad(sx,sy,3*u));
  (big?[[.17,.36,1.3],[.33,.17,.9],[.69,.2,1],[.84,.4,1.35]]:[[.16,.42,.7],[.86,.36,.8]]).forEach(c=>l.push(cloud(W*c[0],hy*c[1],c[2]*u,dk?'#6a3a5c':C.ivory)));
  const N=big?10:5;[...Array(N)].forEach((_,i)=>{const x=W*(i+.5)/N+(r()-.5)*40*u,h=hy*(.3+r()*.17),w=W/N*.86,c=dk?'#5a3a58':'#9fb0ba';l.push(P([[x-w,hy+20*u],[x-w*.4,hy-h*.52],[x,hy-h],[x+w*.45,hy-h*.46],[x+w,hy+20*u]],r()<.5?c:X.lt(c,.12),{f:[x,hy-h,x+w*.08,hy+20],h:3.6}));if(!dk&&t!=='sand')l.push(P([[x,hy-h],[x+w*.17,hy-h*.74],[x+w*.06,hy-h*.78],[x+w*.01,hy-h*.66],[x-w*.08,hy-h*.77],[x-w*.17,hy-h*.72]],'#fffaf0',{f:[x,hy-h,x,hy-h*.6],h:1.2}))});
  l.push(sheet(wave(W,hy-6*u,13*u,big?8:4,r),H,near(gg,.3),4));
  const tr={gr:'pines',df:'pines2',au:'cyps',hl:'oaks',va:'oaks2',pt:'deads',cv:'deads',sh:'palms'}[n]||'oaks',set=(x,y,k)=>{const a=S[tr];l.push(G(x-a.w*k/2,y-a.h*k,0,Zm(0,0,0,k,a.l())))};
  for(let i=0;i<(big?9:4);i++){const x=W*((i+.5)/(big?9:4))+(r()-.5)*50*u;if(Math.abs(x-W/2)>W*.07)set(x,hy+(10+r()*8)*u,(.8+r()*.3)*u)}
  l.push(sheet(wave(W,hy+18*u,8*u,big?7:4,r),H,near(gg,.16),4.4),sheet(wave(W,hy+(H-hy)*.3,12*u,big?6:3,r),H,gg,4.6));
  l.push(D(X.soft([[W*.5-20*u,hy+18*u,1],[W*.5+18*u,hy+18*u,1],[W*.5+34*u,hy+(H-hy)*.35],[W*.55,H*.86],[W*.68,H+20,1],[W*.34,H+20,1],[W*.45,H*.86],[W*.5-10*u,hy+(H-hy)*.35]]),dk?'#b08f7c':C.sand,{h:1.6}));
  (big?[[.035,.3,1.9],[.965,.3,1.9],[.37,.2,1.35],[.63,.2,1.35]]:[[.05,.24,1.2],[.95,.24,1.2]]).forEach(c=>set(W*c[0],hy+(H-hy)*c[1],c[2]*u));
  [[.02,1],[.16,.7],[.4,.6],[.62,.6],[.86,.7],[.98,1]].forEach(c=>l.push(Zm(W*c[0],H-4*u,0,u*c[1]*1.5,[-34,-14,6,24].map((x,i)=>B([[x-9,8,1],[x-12+i*4,-18-i%2*12,1],[x-2,-6],[x+4+i*2,-26+i%2*8,1],[x+10,8,1]],near(gg,.42+i%2*.12),{h:2})))));
  l.push({fn:(c,m,z)=>{const w=c.canvas.width,h=c.canvas.height,v=c.createRadialGradient(w*.3,h*.1,0,w*.45,h*.4,Math.hypot(w,h)*.62);v.addColorStop(0,'rgba(255,240,200,.14)');v.addColorStop(.55,'rgba(255,240,200,0)');v.addColorStop(1,'rgba(28,10,48,.34)');c.fillStyle=v;c.fillRect(0,0,w,h)}});return l}});
const tent=c=>({w:120,h:100,l:()=>[shade(66,90,54,9,.4),P([[8,90],[60,14],[112,90]],C.ivory,{f:[60,14,66,90],h:3}),P([[8,90],[60,14],[112,90],[96,90],[60,38],[24,90]],c,{f:[60,14,60,90],h:1.4}),P([[48,90],[60,54],[72,90]],C.bark,flat),P([[59,18],[59,-6],[62,-6],[62,18]],C.wood),P([[62,-4],[84,1],[62,9]],c,{h:1.4})]});
[['D',C.lapis],['G',C.red]].forEach(q=>X.def('tent-'+q[0],()=>tent(q[1]),(wide()?1.5:1)*dp));
const fire={w:70,h:70,l:()=>[glow(35,44,34,'#ff9a3c',.8),P([[12,56],[58,62],[57,67],[11,61]],C.bark),P([[58,56],[12,62],[13,67],[59,61]],C.wood),B([[20,60,1],[22,40],[18,24,1],[30,34],[36,10,1],[42,34],[54,24,1],[48,42],[50,60,1]],C.orange,{h:2}),B([[27,60,1],[31,42],[36,28,1],[42,44],[44,60,1]],C.gold,{h:1.2})]};X.def('campfire',()=>fire,dp);
X.scenery=(o,W,H,hy,B0)=>{const r=REG[B0.to],n=r.nat||'n',me=T2.me(),right=B0.ds!==me,u=o.u,key=fieldKey(n,W,H,hy);let h=X.img(key,0,0,W,H),X0=right?0:W,sg=right?1:-1,yc=hy+(H-hy)*.19;
  if(!B0.sortie)h+=[[.3,-10,1],[.19,4,1.3],[.07,20,1.7]].map(q=>{const w=(wide()?84:58)*u*q[2];return X.img('tent-'+B0.as,X0+sg*W*q[0]-w/2,yc+q[1]*u-w*.75,w,w*.833)}).join('')+X.img('campfire',X0+sg*W*.25-32*u,yc-12*u,64*u,64*u);
  let front='';if(o.w){const set=r.set||'town',base=o.top+(set==='strong'?118:set==='city'?84:66)*u,cw=Math.min(o.w*.96,(base-(wide()?96:52))*240/250),k='bt-'+set+(r.nat||'au')+W;if(!X.known[k])X.def(k,()=>X.town(set,r.nat||'au'),cw/240*dp);
    h+=X.img(k,o.x+(o.w-cw)*(right?.62:.38),base-cw*240/240+cw*.02,cw,cw*256/240);
    if(o.front){const kk=(base-o.top)/40,bw=o.w/kk,fk='bw-'+set+n+W;if(!X.known[fk])X.def(fk,()=>({w:bw+8,h:52,l:G(4,-156,0,X.wall(X.WAY[r.nat]||X.WAY.au,0,bw,40))}),kk*dp);front=X.img(fk,o.x-4*kk,o.top-8*kk,(bw+8)*kk,52*kk)}}
  return{back:h,front,top:o.top,x:o.x,w:o.w,u}};
/* ---- figures of the battle: larger, on their own tab, and his turned round with the lamp still at the upper left ---- */
const FS=(wide()?3.3:1.9)*dp;Object.keys(X.FOLK).forEach(k=>{X.def('b-'+k,()=>X.fig(k,1),FS*X.FOLK[k].s);X.def('bm-'+k,()=>X.fig(k,1),FS*X.FOLK[k].s,1)});
const swap=e=>{e.querySelectorAll('.bside use').forEach(q=>{const he=q.closest('.bside').classList.contains('he'),id=(q.closest('.bf')||{dataset:{}}).dataset.f,f=T2.bs&&T2.bs[he?'he':'me'].find(z=>z.id===id),k=f&&f.ch&&X.leader(f.ch)||(q.getAttribute('href')||'').slice(4);if(!X.FOLK[k])return;const g=document.createElementNS(SVGNS,'g');if(he)g.setAttribute('transform','scale(-1,1)');g.innerHTML=X.figImg(k,(he?'bm-':'b-')+k,he);q.replaceWith(g)})};
/* ---- my hand ---- */
const palmArt=s=>({w:260,h:130,l:()=>{const k=s==='D'?C.skin:X.parts.pale,c=s==='D'?C.lapis:C.wine;return [[84,14,-9],[108,4,-3],[132,8,3],[155,18,9]].map(q=>G(q[0]+11,66,q[2],B([[-10,6,1],[-10.5,-50+q[1]],[0,-60+q[1]],[10.5,-50+q[1]],[10,6,1]],k,{f:[0,-60,0,6],h:2.4}))).concat(B([[74,58,1],[128,50],[184,58,1],[186,86],[168,112,1],[96,112,1],[74,88]],k,{f:[90,60,170,110],h:3}),B([[78,60,1],[56,50],[42,34],[28,36],[30,54],[52,78],[82,94,1]],k,{h:3}),P([[88,102],[176,102],[186,132],[78,132]],c,{f:[88,117,176,117],h:3}),L('M88 108H176',C.gold,5,{h:1.2}))}});
['D','G'].forEach(s=>X.def('hand-'+s,()=>palmArt(s),1.3*dp));
X.palm=s=>'<svg viewBox="0 0 260 120" aria-hidden="true">'+X.img('hand-'+s,0,0,260,130)+'</svg>';
/* ---- the comic page: letters, page and posters come from paper-page.js ---- */
const fieldKey=(n,W,H,hy)=>{const k='field-'+[n,W,H].join('-');if(!X.known[k])X.def(k,()=>X.field(W,H,hy,n),Math.min(dp,2.5));return k};
const poster=(k,he)=>{const H=innerHeight-(wide()?306:319),f=X.FOLK[k],s=H*(wide()?.8:.58)/(k==='shade'?300:f.ay),key='p-'+(he?'m':'')+k+H;if(!X.known[key])X.def(key,()=>X.fig(k,0),s*dp,he?1:0);return[key,s]};
const top=F=>{const a=F.filter(f=>!f.dead),l=a.filter(f=>f.k==='hero')[0]||a.filter(f=>f.k==='lead')[0];if(l)return l.ch&&X.leader(l.ch)||l.t;const c={};a.forEach(f=>c[f.t]=(c[f.t]||0)+1);return Object.keys(c).sort((x,y)=>c[y]-c[x])[0]};
const turnNow=()=>root.G?root.G.turn:0;
const num=n=>['No one','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][n]||n;
const say=(l,B0)=>l[(turnNow()+B0.to.length)%l.length];
const quip=(n,m,att,B0)=>{const low=k=>String(num(k)).toLowerCase(),court=T2.me()==='G';
  if(B0.siege||B0.shut)return say(att?['You knock with a ram. Nobody says "come in".','The door is thick. So is the ram.']:['They knock with a ram. You are not at home.','The walls hold. The neighbours complain.'],B0);
  if(n>=m*2)return say([num(n)+' against '+low(m)+'. Try to look modest.','They counted you twice. It did not help.'],B0);
  if(m>=n*2)return say([num(m)+' against '+low(n)+'. '+(n===1?'The one is not impressed.':'They brought too few chairs.'),'A good day to be brave. Or quick.'],B0);
  if(court)return say(['Daylight again. Somebody hold the parasol.','Bite first, bow later.'],B0);
  return say(att?['The plan is simple: forward, and mind the plume.','Everybody charges. Somebody forgot the map.']:['They came at noon. They regret the noon.','Hold the line. And the soup.'],B0)};
X.splash=(el,Q,B0)=>{const sc=el.querySelector('.bscene'),W=innerWidth,H=parseInt(getComputedStyle(sc).getPropertyValue('--fh')),me=T2.me(),big=wide(),att=B0.as===me,a=top(Q.me),b=top(Q.he);if(!a||!b||!H)return;
  const n=Q.me.filter(f=>f.k==='reg'||f.k==='elite').length,m=Q.he.filter(f=>f.k==='reg'||f.k==='elite').length,pk=X.pageKey(me),word=B0.siege||B0.shut?'BONK!':/shade/.test(a+b)?'SWOOSH!':/raider|rider/.test(a+b)?'CRASH!':'KLANG!';
  if(!X.known['word-'+word])X.def('word-'+word,()=>X.word(word),(big?1.5:.62)*dp);
  const ph=H*(big?.8:.58),fig=(k,he)=>{const f=X.FOLK[k],[key,s]=poster(k,he);return'<img alt="" class="who '+(he?'he':'me')+'" data-pc="'+key+'" src="'+(X.url(key)||BLANK)+'" style="width:'+f.w*s+'px;height:'+f.h*s+'px;--ax:'+(he?f.w-f.ax:f.ax)*s+'px">'};
  const crowd=(F,he)=>{const l=F.filter(f=>f.k==='reg'||f.k==='elite').slice(0,10),h=ph*(big?.5:.46),room=W*(big?.4:.46),st=l.length?Math.min(h*.5,(room-h*.5)/l.length):0;   /* never more room than half a page: a large army stands closer */return'<div class="mob '+(he?'he':'me')+'">'+l.map((f,i)=>{const q=X.FOLK[f.t],s=h/q.ay,k=(he?'bm-':'b-')+f.t;return'<img alt="" data-pc="'+k+'" src="'+(X.url(k)||BLANK)+'" style="width:'+q.w*s+'px;height:'+q.h*s+'px;margin-inline:'+(st-q.w*s)/2+'px;--i:'+i+'">'}).join('')+'</div>'};
  const d=document.createElement('div');d.className='pcs';d.style.height=H+'px';d.innerHTML='<img alt="" class="pg" data-pc="'+pk+'" src="'+(X.url(pk)||BLANK)+'">'+crowd(Q.me,0)+crowd(Q.he,1)+fig(a,0)+fig(b,1)+'<img alt="'+word+'" class="wd" data-pc="word-'+word+'" src="'+(X.url('word-'+word)||BLANK)+'"><p class="ln">'+quip(n,m,att,B0)+'</p>';
  sc.insertBefore(d,sc.querySelector('.bscroll'));X.soon([...d.querySelectorAll('[data-pc]')].map(e=>e.dataset.pc).sort((x,y)=>'pwb'.indexOf(x[0])-'pwb'.indexOf(y[0])));const end=X.endSplash=()=>{X.endSplash=null;clearTimeout(X.sT);d.classList.add('go');setTimeout(()=>d.remove(),420)};d.onclick=e=>{e.stopPropagation();end()};if(!X.hold)X.sT=setTimeout(()=>X.endSplash===end&&end(),3200);T2.sfx('horn')};
let last=null,told='';   /* one page for one place in one round, also if I only look at the odds first */
X.fight=(el,Q)=>{if(!Q){last=null;return}const sv=el.querySelector('.bland');if(sv&&!sv._pc){sv._pc=1;swap(sv);X.soon([...sv.querySelectorAll('[data-pc]')].map(e=>e.dataset.pc))}
  if(last!==Q){last=Q;const k=turnNow()+Q.B.to;if(!(Q.lost[0]||Q.lost[1]||Q.threw)&&told!==k){told=k;X.splash(el,Q,Q.B)}}else if(X.endSplash&&(Q.threw||Q.lost[0]||Q.lost[1]||el.querySelector('.bdie')||/^(cas|retreat|advance|extend)$/.test(Q.B.stage)))X.endSplash()};   /* dice on the ground or a question to me: the joke is over */
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/* ---- a city falls, the relic is found: one page for one event, above the map, gone by a tap or after a moment ---- */
const oneKey=c=>{const W=innerWidth,H=innerHeight-(wide()?306:319),k='one-'+c+W+'x'+H;if(!X.known[k])X.def(k,()=>X.page1(W,H,c==='D'?'#4d86b8':'#6a2c48'),Math.min(dp,2.5));return k};
const wordKey=w=>{const k='word-'+w;if(!X.known[k])X.def(k,()=>X.word(w),(wide()?1.5:.62)*dp);return k},pict=(k,c,st)=>'<img alt="" class="'+c+'" data-pc="'+k+'" src="'+(X.url(k)||BLANK)+'"'+(st?' style="'+st+'"':'')+'>';
X.moment=e=>{const r=e.k==='capture'&&REG[e.rid];if(!(e.k==='reveal'||r&&/^(city|strong)$/.test(r.set))||UI.fast||document.hidden||/^(tut|lesson)$/.test(UI.mode)||root.FG&&FG.on()||document.body.classList.contains('scr-on'))return;
  const H=innerHeight-(wide()?306:319),big=wide(),man=(k,he,h,cls)=>{const f=X.FOLK[k],s=h/(k==='shade'?300:f.ay),key=(he?'mm':'mo')+k+H;if(!X.known[key])X.def(key,()=>X.fig(k,0),s*dp,he?1:0);return pict(key,'who '+cls,'width:'+f.w*s+'px;height:'+f.h*s+'px')};
  let bg,w,h,fact,dry;if(r){const k='fall-'+r.set+(r.nat||'au')+H,tw=Math.min(H*.7,innerWidth*(big?.4:.5));if(!X.known[k])X.def(k,()=>X.town(r.set,r.nat||'au'),tw/240*dp);bg=oneKey(e.s);w=wordKey('CRACK!');h=pict(k,'town','width:'+tw+'px')+man(e.s==='D'?'captain':'warlord',0,H*(big?.78:.6),'one');fact=rn(e.rid)+' falls to the '+(e.s==='D'?'Empire':'Night Court');dry=e.s==='D'?'The keys were under the mat.':'The curtains are closed by noon.'}
  else{bg=oneKey('G');w=wordKey('AHA!');h=man('shade',1,H*(big?.62:.46),'spy')+man('relic',0,H*(big?.46:.36),'one');fact='The Watch has found the relic';dry='It glowed. Nobody had thought of that.'}
  document.querySelectorAll('.pcm').forEach(q=>q.remove());const d=document.createElement('div');d.className='pcs pcm '+(r?'fall':'aha');d.style.cssText='height:'+H+'px;top:'+Math.round(document.getElementById('t2rim').getBoundingClientRect().bottom)+'px';d.innerHTML=pict(bg,'pg')+h+pict(w,'wd')+'<p class="ln"><b>'+T2.esc(fact)+'</b>'+dry+'</p>';
  document.getElementById('app').appendChild(d);X.soon([...d.querySelectorAll('[data-pc]')].map(q=>q.dataset.pc));const end=()=>{if(d.classList.contains('go'))return;d.classList.add('go');setTimeout(()=>d.remove(),420)};d.addEventListener('pointerup',q=>{q.stopPropagation();end()});if(!X.hold)setTimeout(end,G.pend&&G.pend.h==='reveal'&&G.pend.side===UI.side?1300:2600);T2.sfx(r?'knock':'horn')};
/* what every battle needs is cut while the map lies there */
const oldPre=X.pre;X.pre=()=>{oldPre();X.url('hand-D');X.url('hand-G');X.url('campfire');X.url('tent-D');X.url('tent-G');X.url(X.pageKey(T2.me()));'foot captain ghoul archer dwarf militia rider raider brass shade'.split(' ').forEach(k=>{X.url('b-'+k);X.url('bm-'+k)});['KLANG!','CRASH!','BONK!','SWOOSH!'].forEach(w=>{X.def('word-'+w,()=>X.word(w),(wide()?1.5:.62)*dp);X.url('word-'+w)});
  ['CRACK!','AHA!'].forEach(w=>X.url(wordKey(w)));X.url(oneKey('D'));X.url(oneKey('G'));const D=T2.me()==='D';Object.keys(X.FOLK).forEach(k=>{if(!/relic|lantern|siege|^lead/.test(k))X.url(poster(k,X.court(k)===D)[0])});
  const H=innerHeight-(wide()?306:319);['n','au','pt','gr','hl','va','sh','df','cv'].forEach(n=>X.url(fieldKey(n,innerWidth,H,Math.round(H*(wide()?.46:.5)))))};
})(typeof window!=='undefined'?window:globalThis);
