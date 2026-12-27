// ---------- the Survey Ship (box x1), fourth linked island as printed: the tribes. Facts: content/islands.json "tribes"; names and words ours ----------
// (survey-tribes.js is the older version with our own numbers: only for old saves. The map step, the lure of goods and "Talk It Over" are shared.)
// Readings, where the text is short: with two castaways the sheet asks for 3 secrets, but only 2 tribes with 1 secret each live here, so 2 are enough;
// a tool given to a tribe is gone for good; the camp goes to a neighbouring land we know that is nearer to the tribe, and stays if there is none.
// mood boxes: furious, angry, calm (3 parts, the start in the middle), friendly, best friends
const FOLK7=[['wood',[1,3,2,1,2,2,1]],['food',[1,3,2,1,2,2,1]],['fur',[1,3,1,1,1,2,1]],['weapon',[1,3,2,1,1,2,1]]],DIE7=['palisade -1','discard 1 food','blank','fight beast strength 3'];
const box7=i=>FOLK7[i][1],top7=i=>box7(i).reduce((a,b)=>a+b,0)-1,mid7=i=>box7(i).slice(0,3).reduce((a,b)=>a+b,0);
const face7=(i,m)=>{let n=0;for(let k=0;k<7;k++){n+=box7(i)[k];if(m<n)return k<2?k:k<5?2:k-2}return 4},FACES7=['furious','angry','calm','friendly','best friends'];
const count7=()=>[2,2,3,4][Math.min(4,G.np)-1],need7=()=>Math.min([2,3,3,4][Math.min(4,G.np)-1],count7());
const t7=i=>G.sc.tr[i],n7=i=>TRIBES[FOLK7[i][0]][0],w7=i=>FOLK7[i][0],own7=i=>owns4(w7(i));
function mood7(i,n){const t=t7(i),b=t.m;t.m=Math.max(0,Math.min(top7(i),b+n));if(t.m!==b)lg(`The ${n7(i)}: mood ${t.m} of ${top7(i)} (${FACES7[face7(i,t.m)]}).`,n>0?'good':'bad')}
const gap7=(a,b)=>{const p=MAP[a],q=MAP[b],y=Math.abs(p.r-q.r);return y+Math.max(0,Math.abs(p.q-q.q)-y/2)};
SCENARIOS.voyage4={ref:'scen-s4',box:'survey',n:'The Neighbours',no:'S4',pic:HUTS,rounds:10,spaces:ISLE10,start:8,startTile:8,out:[],carry:1,ev1:1,noItems:1,
 x:'Tribes live on this island: two with one or two castaways, three with three, four with four. Each wants one thing and guards one secret. We find them on land with a totem, trade with them at night and give them gifts. Whoever is our best friend tells where the secret lies, and we must fetch it. Bring home 2 secrets with one or two castaways, 3 with three, 4 with four, by the evening of day 10.',
 goal1:'By the evening of day 10 fetch the secrets of the tribes: 2 with one or two castaways, 3 with three, 4 with four.',more:'Every night our camp moves towards a tribe that still has its secret. On the same land we must trade: three tools lie out, one goes, one find stays. Then every gift lifts the mood by 1.',
 wx:Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(d=>[d,['animals']])),
 finds:[{n:'Dead Bear',x:'With a Knife: 2 fur.',ops:[['ifItem','knife',[['res','fur',2]],[]]]},{n:'Bundle of Canes',x:'With a Knife: weapon +2.',ops:[['ifItem','knife',[['weapon',2]],[]]]},{n:'Young Birds',x:'1 food, and one more animal for the hunt.',ops:[['res','food',1],['track4']]},{n:'Small Stone Figure',x:'A gift that every tribe takes.',ops:[['beads7']]}],
 invs:{},book:'moods',totem:'none'};
XOP.beads7=()=>{G.sc.any++;lg(`A gift that every tribe takes (we have ${G.sc.any}).`,'good')};XVAL.beads7=3;XTEXT.beads7=()=>'a gift that every tribe takes';
var W7=Object.assign({wn:5,fn:3,tw:3,tn:2,ex:7,lu:9,md:7,wd:3,fd:2.5,th:1.5,h:2,un:12,pt:.8},typeof AIWX!=='undefined'&&AIWX.s7||{});
// ---------- morning: the tribes move on ----------
FN.move7=()=>{G.sc.tr.forEach((t,i)=>{if(t.p==null)return;t.p=step4(t.p,rnd(6));lg(`The ${n7(i)} move on to place ${t.p+1}.`)})};
// ---------- jobs ----------
const lure7=i=>({icon:'hut',as:'explore',dice:null,need:1,tile:1,get n(){return `Lure the ${n7(i)}`},get short(){return `${n7(i)} ${t7(i).m}`},pos:()=>t7(i)?t7(i).p:null,shown:()=>!!t7(i)&&t7(i).p!=null,
 why(){return !t7(i)||t7(i).p==null?'not found yet':own7(i)<1?`needs ${TRIBES[w7(i)][1]} to show`:MAP[G.camp.pos].adj.some(tileAt)?null:'no land next to our camp'},gives(){const t=t7(i);return `The ${n7(i)} are ${FACES7[face7(i,t.m)]}: mood ${t.m} of ${top7(i)}. They want ${TRIBES[w7(i)][1]}. We show it and they come to a land next to our camp; it comes back after the work.`},
 worth(){const t=t7(i);if(!t||t.p==null||t.told||G.round>9)return .3;const far=gap7(t.p,G.camp.pos),ready=own7(i)+G.sc.any+3>=top7(i)-t.m;return tileAt(t.p)&&far<2?.4:calm(ready?W7.lu:W7.lu*.4)},
 win(ctx){ask(ctx.actor>=0?ctx.actor:'team',`Where do the ${n7(i)} come to?`,MAP[G.camp.pos].adj.filter(p=>tileAt(p)).map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,v:-srcs(p).filter(s=>!s.ex).length,frames:[{f:'fn',k:'come7',i,p}]})),{kind:'lesser'})}});
FN.come7=fr=>{t7(fr.i).p=fr.p;lg(`The ${n7(fr.i)} come to place ${fr.p+1}.`,'big')};
const fetch7=p=>({n:'Fetch the secret',short:'Secret',icon:'what',as:'explore',dice:'explore',tile:1,pos:()=>p,shown:()=>!!G.sc.mark&&G.sc.mark.includes(p),why(){return !this.shown()?'no secret here':hereJob(p)},gives:()=>`A secret of the tribes. We have ${G.sc.sec} of ${need7()}.`,worth:()=>30,
 win(){const i=G.sc.mark.indexOf(p);if(i<0)return;G.sc.mark.splice(i,1);G.sc.sec++;lg(`Secret ${G.sc.sec} of ${need7()} is ours.`,'big');fx('build')}});
// ---------- night: the camp moves, we trade, we give, they answer ----------
const goal7=()=>G.sc.tr.map((t,i)=>i).filter(i=>t7(i).p!=null&&!t7(i).told);   // tribes we know that still have their secret
FN.march7=()=>{const c=G.camp.pos,l=goal7();if(!l.length||l.some(i=>t7(i).p===c))return;const o=[];
 for(const p of MAP[c].adj.filter(campCan)){const n=l.filter(i=>gap7(p,t7(i).p)<gap7(c,t7(i).p));if(n.length){const near=n.sort((a,b)=>gap7(p,t7(a).p)-gap7(p,t7(b).p))[0];o.push({l:`Place ${p+1} (${tileAt(p).terr}), towards the ${n.map(n7).join(' and the ')}`,v:gap7(p,t7(near).p)*2-Math.min(4,own7(near))*.5-srcs(p).filter(s=>!s.ex).length*.4,frames:[{f:'fn',k:'doMove',p}]})}}
 if(o.length)ask('team','The camp moves towards a tribe tonight. Where to?',o,{kind:'lesser'});else lg('No land we know leads to a tribe: the camp stays.')};
const things7=()=>Object.keys(G.inv.built).filter(k=>INVENTIONS[k]).map(k=>({t:'inv',k,n:INVENTIONS[k].n,v:k==='knife'?4+(G.weapon<3?2:0):(INV_BASE[k]||2)})).concat(G.items.filter(i=>i.uses>0).map(i=>({t:'item',k:i.k,n:ITEMS[i.k].n,v:1})),Object.keys(G.kept).filter(k=>G.kept[k]&&/^m_/.test(k)&&CARD[k]).map(k=>({t:'kept',k,n:cname(k),v:3})));
FN.trade7=fr=>{const i=fr.i;if(G.over||t7(i).p!==G.camp.pos)return;if(things7().length<3){lg(`We have too few things to trade with the ${n7(i)}. They are not pleased.`,'bad');mood7(i,-1);return}t7(i).met=G.round;lg(`We meet the ${n7(i)}.`,'big');push({f:'fn',k:'lay7',i,l:[]})};
FN.lay7=fr=>{if(fr.l.length<3){const o=things7().filter(x=>!fr.l.some(y=>y.t===x.t&&y.k===x.k)).sort((a,b)=>a.v-b.v);ask('team',`Trade: lay out thing ${fr.l.length+1} of 3. One of them will go.`,o.map(x=>({l:x.n,v:x.v,frames:[Object.assign({},fr,{l:fr.l.concat({t:x.t,k:x.k,n:x.n,v:x.v})})]})),{kind:'lesser'});return}
 if(G.discs.length<3){G.discs=shuffle(G.discs.concat(G.sc.old));G.sc.old=[]}const d=G.discs.splice(0,3);
 ask('team',`The ${n7(fr.i)}: which find, for which thing?`,fr.l.slice(0,d.length).map((x,j)=>({l:`Take: ${discName(d[j])}. Give: ${x.n}.`,d:discText(d[j]),v:x.v-discValue(d[j])*W7.pt,frames:[{f:'fn',k:'swap7',x,d:d[j],rest:d.filter((q,n)=>n!==j)}]})),{kind:'lesser'})};
FN.swap7=fr=>{const x=fr.x;G.sc.old.push(...fr.rest,fr.d);G.own.push({k:fr.d,fut:false});lg(`We take: ${discName(fr.d)}. We give: ${x.n}.`,'good');if(x.t==='inv'){loseInv(x.k);G.inv.board=G.inv.board.filter(k=>k!==x.k)}else if(x.t==='item')G.items=G.items.filter(i=>i.k!==x.k);else delete G.kept[x.k]};
FN.gift7=fr=>{const i=fr.i,t=t7(i);if(G.over||t.met!==G.round||t.p!==G.camp.pos||t.m>=top7(i))return;const w=w7(i),o=[],left=top7(i)-t.m,all=own7(i)+G.sc.any;if(all<1)return;
 if(own7(i)>0)o.push({l:`Give 1 ${w==='weapon'?'weapon level':w}`,d:`Mood ${t.m} becomes ${t.m+1} of ${top7(i)}. We have ${own7(i)}.`,v:t.told?3:w==='food'&&!G.res.food?(all>=left?0:G.res.pfood>eatersNeed()?0:2):0,frames:[{f:'fn',k:'give7',i},fr]});
 if(G.sc.any)o.push({l:'Give what every tribe takes',d:`Mood ${t.m} becomes ${t.m+1}. We have ${G.sc.any}.`,v:!t.told&&all>=left?.5:3,frames:[{f:'fn',k:'give7',i,any:1},fr]});
 ask('team',`Gifts for the ${n7(i)}. At mood ${top7(i)} they tell their secret.`,o.concat([{l:'No more gifts tonight',v:1,frames:[]}]),{kind:'lesser'})};
FN.give7=fr=>{const w=w7(fr.i);if(fr.any)G.sc.any--;else if(w==='weapon')weapon(-1);else pay(w,1,[],true);mood7(fr.i,1)};
FN.react7=fr=>{const i=fr.i,t=t7(i),n=n7(i);if(G.over)return;const f=face7(i,t.m);
 if(f<2){lg(`The ${n} are ${FACES7[f]} and come at night.`,'bad');if(f<1)roofPal('pal',-1,false,false,inCamp());for(const c of living())if(!G.over)loseDet(c,1,`the ${n}`)}
 if(f>2){G.sc.cul++;lg(`The ${n} share their ways with us: culture point ${G.sc.cul}.`,'good')}
 if(f>3&&!t.told&&t.p!=null){t.told=1;const p=step4(t.p,rnd(6));G.sc.mark.push(p);lg(`The ${n} tell us where their secret lies: place ${p+1}. An exploring job can fetch it.`,'big')}};
SCEN.voyage4={
 setup(){const C=G.carry;delete G.carry;addNat();natDeck();G.ev.threat=[null,null];G.items=[{k:'pistol',uses:1}];giveTools(['rope','pot','knife']);G.camp.shelter=true;G.res.pfood=G.np+1;
  G.sc={cul:0,sec:0,any:C&&C.gifts||0,detF:0,old:[],mark:[],tr:FOLK7.slice(0,count7()).map((x,i)=>({m:mid7(i),p:null}))};
  G.haul=C&&C.haul||null;if(C){G.from1=1;for(const k in C.kept||{})if(/^m_/.test(k)&&CARD[k])G.kept[k]=C.kept[k]}},
 goal(){return `Secrets ${G.sc.sec}/${need7()}`},
 words(){return `${G.sc.sec} of ${need7()} secrets${G.sc.mark.length?`, ${G.sc.mark.length} to fetch`:''}. ${G.sc.tr.map((t,i)=>t.told?`${n7(i)}: secret told`:`${n7(i)} (want ${TRIBES[w7(i)][1]}): mood ${t.m} of ${top7(i)}${t.p==null?', not found':`, place ${t.p+1}`}`).join('; ')}. Culture points: ${G.sc.cul}.`},
 soon(){const d=11-G.round,h=G.sc.tr.filter(t=>t.p==null).length;return `${d===1?'The last day':d+' days left'}. ${G.sc.mark.length?'A secret waits to be fetched.':h?`${h} tribe${h>1?'s':''} not found: they live on land with a totem.`:goal7().length?'At night the camp moves towards a tribe. Bring gifts.':'Fetch the last secret.'}`},
 bookText:'the mood of every tribe falls by 1',book(){G.sc.tr.forEach((t,i)=>mood7(i,-1))},animalW:'The red die makes one tribe angrier: mood -1. It does not hurt us.',
 skills:c=>c.nat?[TALK4]:[],event(){push({f:'fn',k:'drawEvent'},{f:'fn',k:'move7'})},
 totem(pos){const i=G.sc.tr.findIndex(t=>t.p==null);if(i<0)return;t7(i).p=pos;lg(`A village: the ${n7(i)} live here. They want ${TRIBES[w7(i)][1]}.`,'big')},
 noFinds:()=>true,land(t){if(t.disc){G.sc.detF+=t.disc;lg(`No finds on this island: ${t.disc} determination after the work.`,'good')}},
 afterActions(){const n=G.sc.detF;G.sc.detF=0;if(n)ops([['det','choose',n]],{})},
 animal(f){const i=DIE7.indexOf(f);if(i>=0&&t7(i)){lg(`The red die: the ${n7(i)} are angry with us.`,'bad');mood7(i,-1)}if(G.wx.animals){const g=DICE['weather-animals'][rnd(6)];lg(`The card wants the die once more: ${g}.`,'big');redDie(g)}},
 marching:()=>goal7().length>0,
 evening:()=>[{f:'fn',k:'march7'},...G.sc.tr.flatMap((t,i)=>[{f:'fn',k:'trade7',i},{f:'fn',k:'gift7',i}]),...G.sc.tr.map((t,i)=>({f:'fn',k:'react7',i}))],
 tonight(add){G.sc.tr.forEach((t,i)=>{const f=face7(i,t.m);if(f<2)add('tribe'+i,'bad',`The ${n7(i)} are ${FACES7[f]}: everybody loses 1 determination${f<1?', palisade -1':''}.`,0)});const l=goal7();if(l.length&&!l.some(i=>t7(i).p===G.camp.pos))add('march','ok','The camp moves towards a tribe; half of roof and palisade is lost.',0);else if(l.length)add('march','ok','A tribe is here: we trade tonight.',0)},
 note:p=>G.sc.tr.map((t,i)=>t.p===p?` The ${n7(i)} live here now.`:'').join('')+(G.sc.mark.includes(p)?' A secret lies here.':''),
 specials:Object.assign(Object.fromEntries([0,1,2,3].map(i=>['lu'+i,lure7(i)])),...ISLE10.map(p=>({['se'+p]:fetch7(p)}))),
 aiMove:()=>null,foodNeed:()=>t7(1).told||t7(1).p==null?0:W7.fn,invWorth:k=>({sack:7,basket:7,cellar:t7(1).told?0:5,snare:3,map:2}[k]||0)+(things7().length<4?W7.tw:-W7.tn),weaponWorth:()=>t7(3)&&!t7(3).told?2:0,get hor(){return W7.h},woodNeed:()=>t7(0).told?0:W7.wn,exploreWorth:()=>G.sc.tr.some(t=>t.p==null)?W7.ex:0,
 score(g){const s=g.sc;return s.sec*160+s.mark.length*90+s.tr.reduce((n,t,i)=>n+(t.told?0:t.m*W7.md+(face7(i,t.m)>1?0:-6)+(t.p==null?-W7.un:-gap7(t.p,g.camp.pos)*2)),0)+s.any*5+(s.tr[0].told?0:Math.min(6,g.res.wood)*W7.wd)+Math.min(6,Object.keys(g.inv.built).length+g.items.length)*W7.th*2+(s.tr[1].told?0:Math.min(7,g.res.food+g.res.pfood)*W7.fd)+(s.tr[2]&&!s.tr[2].told?Math.min(5,g.res.fur)*3:0)+(s.tr[3]&&!s.tr[3].told?Math.min(5,g.weapon)*3:0)},
 endRound(){if(G.sc.sec>=need7())win(`The last secret is in the Naturalist’s book. We leave as friends, with ${G.sc.cul} culture point${G.sc.cul===1?'':'s'}.`)}};
