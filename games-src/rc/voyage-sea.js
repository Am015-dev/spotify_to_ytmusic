// ---------- the Survey Ship (box x1), third linked island as printed: the open sea. Facts: content/islands.json "sea"; names and words ours ----------
// (survey-sea.js is the older version with our own numbers: only for old saves.)
// The chart: three rows of four sea places, each row half a place to the left of the one above. 8 is the start (lower left), 3 the harbour (upper right).
// Sides: 0 upper right, 1 right, 2 lower right, 3 lower left, 4 left, 5 upper left.
// Readings, where the text is short: turned off the edge anywhere but at the harbour the ship stays; the anti-"?" tokens help the first job of their kind that throws dice each day;
// played alone, how well the ship was repaired is printed nowhere: 0, 2 or 5 parts start at II (easy, normal, hard), as a table for playing alone has it that is not from the box.
const seaAt=(r,x)=>{const q=(x-(2-r))/2;return r<0||r>2||q<0||q>3||q%1?null:r*4+q},seaX=p=>p%4*2+2-(p/4|0),SEADIR=[[-1,1],[0,2],[1,1],[1,-1],[0,-2],[-1,-1]];
const sail6=(p,d)=>seaAt((p/4|0)+SEADIR[d][0],seaX(p)+SEADIR[d][1]);
const far6=(a,b)=>{const y=Math.abs((a/4|0)-(b/4|0)),x=Math.abs(seaX(a)-seaX(b));return Math.max(y,(x+y)/2)};
const SIDE6=['to the upper right','to the right','to the lower right','to the lower left','to the left','to the upper left'];
const SEA6={start:8,goal:3,tok:[1,1,1,1,2,1,1,1,1,1,1,1].map((n,p)=>p===0?2:n),shoal:[1,3,5,7,9,11],isl:[2,6,10]};
const need6=()=>[1,1,2,3][Math.min(4,G.np)-1];
// what lies on the sea: name, number, what it does, who can stop it for 2 determination
const MEET6={curse:['Old Curse',1,'the ship turns twice, left or right by chance','missionary'],kraken:['Giant Squid',1,'the first castaway fights','soldier'],mist:['Thick Fog',1,'1 food is lost','cook'],shallow:['Shallows',2,'one more hidden token lies here','explorer'],
 rocks:['Sharp Rocks',2,'the hull loses 1 wood','carpenter'],god:['Sea Spirit',1,'one token leaves the sea, or we turn the ship',null],stream:['Strong Current',2,'the ship turns, left or right by chance','explorer'],siren:['Strange Song',1,'the Naturalist does no job today','cook'],
 ghost:['Empty Ship',2,'morale -1','missionary'],whirl:['Whirlpool',1,'one part of the ship is damaged','carpenter'],weed:['Seaweed',2,'everybody loses 1 determination','soldier']};
// the card of each part, turned over when the part is damaged: what it does every morning, what the job needs
const CARD6={mast:['everybody loses 1 determination',{wood:1},'Splint the mast'],cabin:['the Naturalist does no job',{food:1},'Free the Naturalist'],guns:['the hull loses 1 wood',{wood:1},'Wedge the cannons'],rudder:['the ship turns by chance',{},'Lash the rudder','rope'],hold:['morale -1',{},'Stack the barrels'],fore:['the first castaway fights',{},'Catch the animals','weapon']};
const sea6tool=(n,part,r,x,o)=>Object.assign({n,kind:'scen',part,r,x:`${x} Belongs to the ${HULL[part][0].toLowerCase()}.`},o);
const invs6={nest6:sea6tool('Lookout Post','mast',{wood:1},'Once a day an exploring job throws no “?” die.'),study6:sea6tool('Small Study','cabin',{food:1},'2 life back.'),net6:sea6tool('Strong Nets','guns',{},'Weapon +2. Can be made again and again. Needs 1 rope.',{rp:1,multi:1}),
 oars6:sea6tool('Long Oars','rudder',{},'2 oars: each stops one chance turn. Needs 1 big tree.',{tree:1}),chest6:sea6tool('Sea Chests','hold',{wood:1},'Once a day a gathering job throws no “?” die.'),kit6:sea6tool('Tool Kit','fore',{wood:1},'Once a day a building job throws no “?” die. Needs 1 rope.',{rp:1})};
const GUARD6={explore:'nest6',gather:'chest6',build:'kit6'};
SCENARIOS.voyage3={ref:'scen-s3',box:'survey',n:'The Open Sea',no:'S3',pic:SHIPPIC,rounds:12,spaces:ISLE10,start:8,startTile:8,out:[],carry:1,ev1:1,noItems:1,
 x:'We sail with the survey ship. Every night it sails one place on, the way it looks, if nothing lies in its way. Every day the sea damages two parts of it. The Naturalist sounds shoals on the way: 1 with one or two castaways, 2 with three, 3 with four. Then we leave the chart from the harbour, by the evening of day 12.',
 goal1:'By the evening of day 12 sound the shoals (1 with one or two castaways, 2 with three, 3 with four) and sail out through the harbour.',more:'What lies on our place holds the ship until we clear it. A damaged part hurts us every morning until somebody deals with its card.',
 wx:{9:['animals'],10:['animals'],11:['animals'],12:['animals']},
 finds:[{n:'Island People',x:'Everybody who worked there loses 1 life. One of them comes along: 1 more pawn for any job until the end.',ops:[]},{n:'Giant Tortoises',x:'The Naturalist does no job on the next day.',ops:[]},{n:'Bones of a Great Lizard',x:'The Naturalist gets 3 determination.',ops:[]},{n:'Buried Chest',x:'1 treasure card.',ops:[]}],
 invs:invs6,book:'none',totem:'none'};
const PART6=Object.keys(HULL);
const nat6Off=r=>{const n=natC();if(n&&!n.dead){n.idle=r;lg(`The Naturalist does no job ${r===G.round?'today':'tomorrow'}.`,'bad')}};
const hullLose=(w,n)=>{const s=G.sc,k=w==='wood'?'hull':'rope',d=Math.min(n||1,s[k]);s[k]-=d;if(d)lg(`The hull loses ${d} ${w} (now ${s[k]}).`,'bad')};
FN.hull6=fr=>hullLose(fr.w);
// one damage by the die: a reroll token takes it, and we throw again
function seaHit(){const s=G.sc;for(;;){const k=PART6[rnd(6)];if(s.rr[k]){delete s.rr[k];lg(`${HULL[k][0]}: the work done there holds. We throw again.`,'good');continue}hit6(k);return}}
function hit6(k){const s=G.sc;s.lv[k]++;s.loose[k]=1;if(s.lv[k]>5){G.over={win:false,why:`The ${HULL[k][0].toLowerCase()} breaks for good. The ship is lost.`};lg(G.over.why,'bad');fx('lose');return}
 lg(`${HULL[k][0]}: damage ${LVL[s.lv[k]]}.`,'bad');if(s.lv[k]<5)return;if(k==='cabin')morale(-2);if(k==='fore'&&G.haul.sets){G.haul.sets--;lg('1 chest set of our collection is lost.','bad')}}
const HULL5={mast:'the ship cannot sail',cabin:'morale -2 at once',guns:'we cannot hunt',rudder:'we cannot turn',hold:'every morning 1 barrel is lost, and what lived from it',fore:'1 chest set is lost'};
// ---------- turning ----------
const turn6=n=>{const s=G.sc;s.dir=(s.dir+n+12)%6;lg(`The ship now looks ${SIDE6[s.dir]}.`,'big')};
FN.turn6=fr=>turn6(fr.n);
FN.flip6=fr=>{const n=rnd(2)?fr.n:-fr.n;lg(`The turn token: ${n<0?'left':'right'}${fr.n>1?', twice':''}.`,'big');if(!G.sc.oars){turn6(n);return}
 ask('team',`The ship turns ${n<0?'left':'right'}${fr.n>1?' twice':''}. Use an oar?`,[{l:'Let it turn',v:want6((G.sc.dir+n+12)%6),frames:[{f:'fn',k:'turn6',n}]},{l:`Use an oar (we have ${G.sc.oars})`,v:want6(G.sc.dir)+.8,frames:[{f:'fn',k:'oar6'}]}],{kind:'lesser'})};
FN.oar6=()=>{G.sc.oars--;lg('The oars hold our course.','good')};
// where the computer and the hint want to go: the shoals still needed, then the harbour, then out
function aim6(){const s=G.sc,n=need6()-s.snd,l=n>0?s.shoal.filter(p=>p!==s.at||!natC()||natC().idle===G.round):[];if(n>0&&s.shoal.includes(s.at)&&n===1)return SEA6.goal;if(!l.length)return SEA6.goal;return l.sort((a,b)=>far6(s.at,a)+far6(a,SEA6.goal)-far6(s.at,b)-far6(b,SEA6.goal))[0]}
// 0: this side takes us nearer
function want6(d){const s=G.sc,t=aim6(),q=sail6(s.at,d);if(s.at===t)return q==null?0:2;return q==null?1.5:Math.max(0,far6(q,t)-far6(s.at,t)+1)}
const turns6=()=>{const c=G.sc.dir,o=[0,1,2,3,4,5].map(d=>[want6(d),Math.min((d-c+6)%6,(c-d+6)%6)]),m=Math.min(...o.map(x=>x[0]));return Math.min(...o.filter(x=>x[0]===m).map(x=>x[1]))};
const turnsAt6=g=>{const k=G;G=g;const n=turns6();G=k;return n};
var W6=Object.assign({d:18,t:13,u:5,f:2.5,h:2,w:4,r:11,n:15,p:7,k:9},typeof AIWX!=='undefined'&&AIWX.s6||{});
// ---------- the tokens on the sea ----------
const lie6=p=>G.sc.lie[p],up6=p=>lie6(p).filter(t=>t.up);
function more6(p){const s=G.sc;if(p==null)return;if(!s.pool.length){s.pool=shuffle(s.used);s.used=[]}const k=s.pool.shift();if(k){lie6(p).push({k});lg('One more hidden token lies on the sea.','bad')}}
FN.meet6=()=>{const t=lie6(G.sc.at).find(x=>!x.up);if(!t)return;t.up=1;const M=MEET6[t.k],c=M[3]&&living().find(x=>x.k===M[3]&&x.det>1);lg(`On our place: ${M[0]}. ${cap(M[2])}.`,'big');
 if(!c){FN.meetGo6({key:t.k});return}ask(c.i,`${M[0]}: ${M[2]}.`,[{l:'Let it happen',v:t.k==='curse'||t.k==='whirl'||t.k==='kraken'?3:1.5,frames:[{f:'fn',k:'meetGo6',key:t.k}]},{l:`${c.nm} stops it (2 determination)`,v:c.det>3?1:2,frames:[{f:'fn',k:'meetStop6',c:c.i}]}],{kind:'lesser'})};
FN.meetStop6=fr=>{const c=P(fr.c);c.det-=2;lg(`${c.nm} knows what to do: it does no harm.`,'good')};
FN.meetGo6=fr=>{const s=G.sc;switch(fr.key){case 'curse':push({f:'fn',k:'flip6',n:2});break;case 'stream':push({f:'fn',k:'flip6',n:1});break;case 'kraken':fight3(G.first,'the giant squid');break;case 'mist':if(food())pay('food',1,[],true);break;case 'shallow':more6(s.at);break;case 'rocks':hullLose('wood');break;
 case 'siren':nat6Off(G.round);break;case 'ghost':morale(-1);break;case 'whirl':seaHit();break;case 'weed':for(const c of living())if(!G.over)loseDet(c,1,'the seaweed');break;
 case 'god':{const o=[-1,1].map(n=>({l:`Turn the ship ${n<0?'left':'right'}`,v:want6((s.dir+n+6)%6)+(want6(s.dir)?0:3),frames:[{f:'fn',k:'turn6',n}]}));s.lie.forEach((l,p)=>{if(l.length)o.push({l:p===s.at?'Take one token from our place':`Take a token from place ${p+1}`,v:p===s.at?.5:2+far6(s.at,p),frames:[{f:'fn',k:'away6',p}]})});ask('team','The sea spirit grants us one thing.',o,{kind:'lesser'})}}};
FN.away6=fr=>{const l=lie6(fr.p),i=Math.max(0,l.findIndex(t=>t.up)),t=l.splice(i,1)[0];if(t){G.sc.used.push(t.k);lg(`${t.up?MEET6[t.k][0]:'A hidden token'}: gone from place ${fr.p+1}.`,'good')}};
// every card that lies on its bad side
FN.loose6=()=>{const l=PART6.filter(k=>G.sc.loose[k]);push(...l.map(p=>({f:'fn',k:'looseGo6',p})))};
FN.looseGo6=fr=>{if(G.over)return;lg(`${HULL[fr.p][0]}: ${CARD6[fr.p][0]}.`,'bad');switch(fr.p){case 'mast':for(const c of living())if(!G.over)loseDet(c,1,'the broken mast');break;case 'cabin':nat6Off(G.round);break;case 'guns':hullLose('wood');break;case 'rudder':push({f:'fn',k:'flip6',n:1});break;case 'hold':morale(-1);break;case 'fore':fight3(G.first,'the loose animals')}};
// ---------- a "?" on the dice: the six-sided die and the card of that kind ----------
const RISK6={build:['1 pawn less tomorrow','the hull loses 1 wood','the hull loses 1 rope','nothing happens','all determination is lost','a reroll token leaves the ship'],explore:['one part of the ship is damaged','nothing happens','a hidden token lies ahead of us','nothing happens','everybody loses 1 determination','one damage less tonight'],gather:['a fight','morale -1','poison: the next time everybody loses 1 life','nothing happens','1 determination is lost','1 rope, 1 wood or 1 food']};
FN.risk6=fr=>{if(G.over)return;const d=rnd(6),t=fr.t,s=G.sc,c=fr.actor>=0?P(fr.actor):firstC();lg(`“?”: the die shows ${d+1}: ${RISK6[t][d]}.`,'big');
 if(t==='build'){if(d===0)c.pmNext=1;if(d===1)hullLose('wood');if(d===2)hullLose('rope');if(d===4&&c.det){lg(`${c.nm} loses ${c.det} determination.`,'bad');c.det=0}
  if(d===5){const o=PART6.filter(k=>s.rr[k]);if(o.length)ask('team','Which part loses its reroll token?',o.map(k=>({l:HULL[k][0],v:s.lv[k],frames:[{f:'fn',k:'rrOff6',p:k}]})),{kind:'lesser'})}}
 if(t==='explore'){if(d===0)seaHit();if(d===2)more6(sail6(s.at,s.dir));if(d===4)for(const x of living())if(!G.over)loseDet(x,1,'the endless grey');if(d===5)s.less=1}
 if(t==='gather'){if(d===0)fight3(c.i,'a loose animal');if(d===1)morale(-1);if(d===2){if(s.poison)for(const x of living())if(!G.over)wound(x,1,'the poison');s.poison=1}if(d===4)loseDet(c,1,'hard work');if(d===5)ask(c.i,'A lucky find. What do we take?',['food','wood','rope'].map(r=>({l:`1 ${r}`,v:r==='food'?food()<eatersNeed()?0:2:r==='wood'?1:3,frames:[{f:'fn',k:'lucky6',r}]})),{kind:'lesser'})}};
FN.rrOff6=fr=>{delete G.sc.rr[fr.p]};FN.lucky6=fr=>{if(fr.r==='rope'){G.sc.lineF++;lg('+1 rope (arrives after the actions).','good')}else gain(fr.r,1,{fut:true})};
// ---------- jobs ----------
const on6=o=>Object.assign({as:'explore',tile:1,pos:()=>G.camp.pos,shown:()=>true},o),plan6=(re,ex)=>G.plan.acts.filter(a=>a.type==='special'&&re.test(a.tgt)&&a.tgt!==ex).length;
const rope6=ex=>G.plan.acts.reduce((n,a)=>n+(a.type==='build'&&invs6[a.tgt.k]&&a.tgt.k!==ex?invs6[a.tgt.k].rp||0:a.type==='special'&&a.tgt==='cd_rudder'&&ex!=='cd_rudder'?1:0),0);
const repair6=k=>({n:`Repair the ${HULL[k][0].toLowerCase()}`,as:'build',dice:'build',shown:()=>true,brief:'better, and safe once',get cost(){const l=G.sc.lv[k];return l===5?{wood:2}:l===4?{wood:1}:{}},why:()=>G.sc.lv[k]<2?'as good as new':null,
 gives:()=>`Damage ${LVL[G.sc.lv[k]]} becomes ${LVL[Math.max(1,G.sc.lv[k]-1)]}, and the next damage there does nothing. At damage V: ${HULL5[k]}. One more and the ship is lost.${G.sc.rr[k]?' It is safe once already.':''}`,
 worth:()=>[0,0,1,4,14,40][G.sc.lv[k]]*(G.sc.rr[k]?.4:1)+(k==='mast'&&G.sc.lv[k]>4?8:0),win(){const s=G.sc;s.lv[k]=Math.max(1,s.lv[k]-1);s.rr[k]=1;lg(`${HULL[k][0]}: damage ${LVL[s.lv[k]]}, and safe once.`,'good')}});
const card6=k=>({n:CARD6[k][2],as:'threat',first:1,dice:null,need:1,cost:CARD6[k][1],shown:()=>!!G.sc.loose[k],brief:'ends its harm',why:()=>!G.sc.loose[k]?'nothing is loose there':CARD6[k][3]==='rope'&&G.sc.line-rope6('cd_rudder')<1?'needs 1 rope':CARD6[k][3]==='weapon'&&G.weapon<1?'needs weapon 1':null,
 gives:()=>`Every morning now: ${CARD6[k][0]}. This ends it, gives 1 determination, and the next damage there does nothing.${CARD6[k][3]?` Needs ${CARD6[k][3]==='rope'?'1 rope':'weapon 1'}.`:''}`,worth:()=>({mast:9,cabin:G.sc.snd<need6()?20:4,guns:3,rudder:11,hold:6,fore:9})[k]+(G.sc.rr[k]?0:4),
 win(ctx){if(!G.sc.loose[k])return;if(CARD6[k][3]==='rope')G.sc.line--;delete G.sc.loose[k];G.sc.rr[k]=1;const c=ctx.actor>=0?P(ctx.actor):null;if(c)gainDet(c,1);else friDet(1);lg(`${HULL[k][0]}: all is well again.`,'good')}});
const course6=i=>on6({n:'Turn the ship',short:i?'Again':'Turn',icon:'wheel',dice:'explore',shown:()=>i===0||plan6(/^turn/)>=i,why:()=>G.sc.lv.rudder>4?'the rudder is broken':plan6(/^turn/,'turn'+i)<i?'first the turn before':null,gives:()=>`The ship looks ${SIDE6[G.sc.dir]}. When it works we turn it one side to the left or right.`,
 worth:()=>turns6()>i?(lie6(G.sc.at).length>up6(G.sc.at).length||lie6(G.sc.at).length&&!plan6(/^clear/)?4:15):0,win(ctx){ask(ctx.actor>=0?ctx.actor:'team','Which way do we turn?',[-1,1].map(n=>{const d=(G.sc.dir+n+6)%6;return {l:n<0?'Left':'Right',d:`Then it looks ${SIDE6[d]}.`,v:want6(d)*3+Math.min(...[0,1,2,3,4,5].filter(e=>want6(e)===0).map(e=>Math.min((e-d+6)%6,(d-e+6)%6)),9),frames:[{f:'fn',k:'turn6',n}]}}),{kind:'lesser'})}});
const clear6=i=>on6({n:'Clear the way',short:i?'Again':'Clear',icon:'oars',dice:'explore',shown:()=>up6(G.sc.at).length>i,why:()=>up6(G.sc.at).length>plan6(/^clear/,'clear'+i)?null:'nothing open lies here',gives:()=>'One open token on our place goes away. The ship sails only from a free place.',worth:()=>G.sc.lv.mast>4?3:G.sc.shoal.includes(G.sc.at)&&G.sc.snd<need6()&&natC()&&natC().idle===G.round?2:16,
 win(){const l=lie6(G.sc.at);if(up6(G.sc.at).length)FN.away6({p:G.sc.at});if(!l.length)lg('The way is free.','good')}});
const SHOAL6=['a one-time extra pawn for exploring','5 determination, after the work','one part of the ship is damaged','a one-time extra pawn for building or gathering','1 food','the hull loses 2 wood'];
const sound6=on6({nat:1,n:'Sound the shoal',short:'Sound',icon:'water',dice:null,need:1,shown:()=>G.sc.shoal.includes(G.sc.at),why:()=>!G.sc.shoal.includes(G.sc.at)?'no shoal here':natC()&&natC().idle===G.round?'the Naturalist does no job today':null,leadWhy:c=>c!=='fri'&&c.nat?null:'for the Naturalist',gives:()=>`Sounding ${G.sc.snd+1}. We need ${need6()}. Nobody knows what the shoal brings.`,worth:()=>G.sc.snd<need6()?40:2,
 win(){const s=G.sc,i=s.shoal.indexOf(s.at);if(i<0)return;s.shoal.splice(i,1);const n=s.nos.splice(rnd(s.nos.length),1)[0];s.snd++;lg(`Sounding ${s.snd} is on the chart. The shoal: ${SHOAL6[n]}.`,'big');fx('build');
  if(n===0)G.xp.push({t:'explore',uses:1});if(n===1)s.gulls=1;if(n===2)seaHit();if(n===3)G.xp.push({t:['build','gather'],uses:1});if(n===4)gain('food',1,{fut:true});if(n===5)hullLose('wood',2)}});
const land6=(k,short,icon,w,win)=>on6({n:`Fetch ${short.toLowerCase()} from the islet`,short,icon,as:'gather',dice:'gather',shown:()=>G.sc.isl.includes(G.sc.at),why:()=>G.sc.isl.includes(G.sc.at)?null:'no islet here',gives:()=>`${k==='tree'?'A big tree for the oars':short}. In the evening we turn over one find, and the islet is used up.`,worth:w,win});
const strip6=i=>({n:'Take from the hull',as:'gather',dice:'gather',shown:()=>i===0||plan6(/^hull/)>=i,brief:'1 wood or 1 rope',why:()=>plan6(/^hull/,'hull'+i)<i?'first the one before':G.sc.hull+G.sc.rope>i?null:'the hull has nothing left',gives:()=>`1 wood or 1 rope for our work. The hull still has ${G.sc.hull} wood and ${G.sc.rope} rope.`,
 worth:()=>{const v=PART6.filter(k=>G.sc.lv[k]>4).length*2+PART6.filter(k=>G.sc.lv[k]===4).length+PART6.filter(k=>G.sc.loose[k]&&CARD6[k][1].wood).length,w=G.res.wood+plan6(/^hull/);return G.sc.line-rope6()+G.sc.lineF<1&&G.weapon<W6.w&&!G.plan.acts.some(a=>/^hull/.test(a.tgt))?W6.r:w<v?12:w<2?6.5:.6},
 win(ctx){const s=G.sc,o=[];if(s.hull)o.push({l:`1 wood (${s.hull} left)`,v:s.line+s.lineF<1&&(s.loose.rudder||G.weapon<W6.w)?2:0,frames:[{f:'fn',k:'strip6',w:'wood'}]});if(s.rope)o.push({l:`1 rope (${s.rope} left)`,v:1,frames:[{f:'fn',k:'strip6',w:'rope'}]});if(o.length)ask(ctx.actor>=0?ctx.actor:'team','What do we take from the hull?',o,{kind:'lesser'})}});
FN.strip6=fr=>{const s=G.sc,k=fr.w==='wood'?'hull':'rope';if(!s[k])return;s[k]--;FN.lucky6({r:fr.w})};
const JOBS6=Object.assign(Object.fromEntries(PART6.flatMap(k=>[['fix_'+k,repair6(k)],['cd_'+k,card6(k)]])),{turn0:course6(0),turn1:course6(1),turn2:course6(2),clear0:clear6(0),clear1:clear6(1),sound:sound6,
 is_food:land6('food','3 food','food',()=>food()<eatersNeed()?9:5,()=>gain('food',3,{fut:true})),is_wood:land6('wood','2 wood','wood',()=>6,()=>gain('wood',2,{fut:true})),is_tree:land6('tree','Big tree','plant',()=>has('oars6')?0:3,()=>{G.sc.treesF++;lg('A big tree comes on board after the actions.','good')}),hull0:strip6(0),hull1:strip6(1),
 fish6:{n:'Hunt at sea',as:'hunt',soft:1,dice:null,need:2,shown:()=>true,brief:'food, but a fight',why:()=>G.sc.lv.guns>4?'the cannons are broken':null,gives:()=>`${G.weapon} food, as much as our weapon. First a fight: three dice, and our weapon stops that many wounds. Then the weapon loses 1.`,worth:()=>Math.max(0,Math.min(G.weapon,eatersNeed()*2-1-food()))*W6.k-(G.weapon<2?3:0),win(ctx){const n=G.weapon;fight3(ctx.actor,'a big fish');if(!G.over&&n)gain('food',n,{fut:true})}}});
// ---------- the chart on the table ----------
function chart6(){const s=G.sc,q=lie6(s.at).length||s.lv.mast>4?null:sail6(s.at,s.dir);
 const cell=(l,p)=>{const here=p===s.at,nm=p===SEA6.start?'Start':p===SEA6.goal?'Harbour':'',up=l.filter(t=>t.up),hid=l.length-up.length;
  return `<div class="sq ${here?'here':''} ${p===q?'next':''} ${nm?'end':''}" style="grid-area:${(p/4|0)+1}/${seaX(p)+1}/auto/span 2">${nm?`<b>${nm}</b>`:''}${here?`<span class="shp" style="rotate:${s.dir*60+30}deg">${SHIP3}</span>`:''}${up.map(t=>`<em class="bad">${MEET6[t.k][0].split(' ').pop()}</em>`).join('')}${hid?`<span class="hid">${'<i class="rx" data-r="what"></i>'.repeat(hid)}</span>`:''}${s.shoal.includes(p)?'<small class="sho">Shoal</small>':''}${s.isl.includes(p)?'<small class="isl">Islet</small>':''}<span class="sr">place ${p+1}${here?', our ship':''}${hid?`, ${hid} hidden`:''}</span></div>`};
 const off=sail6(s.at,s.dir)==null;
 return `<div class="chart3 chart6"><div class="sqs">${s.lie.map(cell).join('')}</div><p>${lie6(s.at).length?'Something lies here: the ship stays tonight.':s.lv.mast>4?'The mast is broken: the ship stays.':off?s.at===SEA6.goal?s.snd>=need6()?'Tonight we sail out of the harbour!':'Tonight we leave the chart with too few soundings!':'The chart ends there: the ship stays.':'Tonight it sails to the yellow place.'}</p><div class="sjobs">${specBtns(G.camp.pos)}</div></div>`}
// ---------- set-up ----------
const NOSKILL6=['idea','moonshine','recon','keeneye','track','fortify','knows','fresh','mercy','calm'];   // skills that cannot be used at sea
// the collection when an island is played alone: the printed table
const HAUL6={easy:{beasts:2,plants:2,sets:3,fossils:3},standard:{beasts:3,plants:4,sets:3,fossils:3},hard:{beasts:5,plants:5,sets:3,fossils:3}};
SCEN.voyage3={atSea:1,campN:'Our ship',box:{q:0,r:0,w:7.4,h:6.7},isle:chart6,animalW:'From day 9 the red die: it may cost wood or rope of the hull, food, or a fight.',
 setup(){const C=G.carry,d=G.diff in HAUL6?G.diff:'standard';delete G.carry;addNat();for(const m of G.map){m.tile=null;m.down='sea';m.tok={}}G.tileDeck=[];G.hunt=[];G.items=[];G.discs=[];G.inv.board=[];G.inv.deck=[];G.ev.threat=[null,null];
  G.ev.deck=shuffle(['book','build','gather','explore'].flatMap(i=>shuffle(EVENTS.filter(e=>e.icon===i).map(e=>e.k)).slice(0,3)));
  const all=shuffle(Object.keys(MEET6).flatMap(k=>Array(MEET6[k][1]).fill(k))),small=C?PART6.filter(k=>!(C.best||[]).includes(k)):shuffle(PART6.slice()).slice(0,{easy:0,standard:2,hard:5}[d]);
  G.haul=C&&C.haul?C.haul:Object.assign({},HAUL6[d]);
  G.sc={at:SEA6.start,dir:1,lv:Object.fromEntries(PART6.map(k=>[k,small.includes(k)?2:1])),rr:{},loose:{},hull:10,rope:5,line:0,lineF:0,trees:0,treesF:0,oars:0,full:C&&C.full!=null?C.full:Math.ceil((G.haul.plants+G.haul.beasts)/2),snd:0,less:0,lie:SEA6.tok.map(n=>all.splice(0,n).map(k=>({k}))),pool:null,used:[],shoal:SEA6.shoal.slice(),nos:[0,1,2,3,4,5],isl:SEA6.isl.slice()};G.sc.pool=all;
  G.camp.shelter=true;G.weapon={easy:3,standard:2,hard:1}[d];
  if(C){G.weapon=C.weapon;G.morale=C.morale<0?C.morale+1:C.morale;Object.assign(G.res,C.res,{food:0});for(const c of G.chars){const o=C.chars.find(x=>x.k===c.k);if(o)c.w=Math.max(0,o.w-6)}G.from1=1}G.res.food+=G.np+1},
 goal(){return `Soundings ${G.sc.snd}/${need6()}, then out of the harbour`},
 words(){const s=G.sc;return `${s.snd} of ${need6()} soundings. The harbour is ${pl(far6(s.at,SEA6.goal),'place')} away; we leave from there. Hull: ${s.hull} wood, ${s.rope} rope. For our work: ${s.line} rope${s.trees?`, ${s.trees} big tree${s.trees>1?'s':''}`:''}${s.oars?`, ${s.oars} oar${s.oars>1?'s':''}`:''}.`},
 soon(){const s=G.sc,w=PART6.filter(k=>s.lv[k]>4).map(k=>HULL[k][0].toLowerCase()),f=far6(s.at,SEA6.goal);return w.length?`Damage V: ${w.join(' and ')}. One more breaks the ship.`:`${13-G.round===1?'The last day':13-G.round+' days left'}, ${f} place${f===1?'':'s'} to the harbour and one night to sail out.`},
 campIds:()=>[...PART6.filter(k=>G.sc.loose[k]).map(k=>'s_cd_'+k),...PART6.map(k=>'s_fix_'+k),'s_fish6','s_hull0',...(plan6(/^hull/)?['s_hull1']:[]),'work','camp','rest'],
 pics:Object.fromEntries(PART6.flatMap(k=>[['s_fix_'+k,'media/icon-act-build.webp'],['s_cd_'+k,'media/icon-act-threat.webp']]).concat([['s_fish6','media/icon-act-hunt.webp'],['s_hull0','media/icon-res-wood.webp'],['s_hull1','media/icon-res-wood.webp']])),
 small:Object.fromEntries(PART6.flatMap(k=>[['s_fix_'+k,HULL[k][0]],['s_cd_'+k,CARD6[k][2]]]).concat([['s_fish6','Hunt at sea'],['s_hull0','From the hull'],['s_hull1','Hull, once more']])),
 lvl:id=>/^s_fix_/.test(id)?LVL[G.sc.lv[id.slice(6)]]+(G.sc.rr[id.slice(6)]?', safe once':''):'',
 roundStart(){const s=G.sc,h=G.haul;s.less=0;G.night.fresh=1;for(const c of G.chars)for(const k of NOSKILL6)c.used[k]=2;
  if(s.lv.hold>4&&s.full){s.full--;lg('The main hold leaks: 1 barrel is lost.','bad');while(h.plants+h.beasts>s.full*2){if(h.plants)h.plants--;else h.beasts--;lg('Without water 1 plant or animal of our collection dies.','bad')}}},
 // the morning: only the sign of the card counts, then one hidden token on our place, then every damaged part
 event(){const k=G.ev.deck.shift(),c=k&&CARD[k],s=G.sc;push({f:'fn',k:'meet6'},{f:'fn',k:'loose6'});if(!c)return;G.ev.disc.push(k);
  if(c.icon==='book')push({f:'fn',k:'flip6',n:1});else if(c.icon==='explore')more6(s.at);
  else if(c.icon==='build'){const o=[['wood',s.hull],['rope',s.rope]].filter(x=>x[1]).map(([w,n])=>({l:`1 ${w} from the hull (${n} left)`,v:w==='wood'?1:n<3?2:0,frames:[{f:'fn',k:'hull6',w}]}));if(o.length)ask('team','A wave takes something from the hull. What?',o,{kind:'lesser'})}
  else{const o=RES.filter(r=>G.res[r]).map(r=>({l:`1 ${RNAME[r]}`,v:{fur:0,wood:1,food:2,pfood:2.5}[r],ops:[['lose',r,1]]}));if(s.line)o.push({l:'1 rope',v:.5,frames:[{f:'fn',k:'line6'}]});if(o.length)ask('team','The sea wants its share. What do we lose?',o,{kind:'lesser'});else wound(firstC(),1,'nothing left to give')}},
 prodAll(){gain('food',1,{})},
 guard(t){const k=GUARD6[t];if(!k||!hadItem(k)||G.plan.used[k])return false;G.plan.used[k]=1;return true},risk:(t,actor)=>({f:'fn',k:'risk6',t,actor}),
 invWhy(k){const I=invs6[k];if(!I)return null;return G.sc.loose[I.part]?`the ${HULL[I.part][0].toLowerCase()} is damaged: deal with its card first`:I.rp&&G.sc.line-rope6(k)<1?'needs 1 rope: take it from the hull':I.tree&&!G.sc.trees?'needs a big tree from an islet':null},
 built(k){if(k==='net6'){G.sc.line--;G.sc.netF=1;lg(`${invs6[k].n}: ready.`,'big');fx('build')}},
 made(k){const s=G.sc,I=invs6[k];if(!I)return;s.line-=I.rp||0;s.trees-=I.tree||0;if(k==='study6')healWho(2);if(k==='oars6')s.oars=2},
 afterActions(){const s=G.sc;s.line+=s.lineF;s.trees+=s.treesF;s.lineF=s.treesF=0;if(s.netF){s.netF=0;weapon(2)}if(s.gulls){s.gulls=0;ops([['det','choose',5]],{})}
  const l=G.plan.acts.filter(a=>a.type==='special'&&/^is_/.test(a.tgt)&&a.pw.length&&!a.off);if(l.length&&s.isl.includes(s.at)){s.isl=s.isl.filter(p=>p!==s.at);push({f:'fn',k:'find6',who:[...new Set(l.flatMap(a=>a.pw.map(pawnInfo).filter(p=>p&&(p.c!=null||p.f===1)).map(p=>p.c!=null?p.c:'fri')))]})}
  push({f:'fn',k:'storm6',n:2-s.less})},
 animal(f){if(/palisade/.test(f)){const s=G.sc;const o=[['wood',s.hull],['rope',s.rope]].filter(x=>x[1]).map(([w,n])=>({l:`1 ${w} from the hull (${n} left)`,v:w==='wood'?1:n<3?2:0,frames:[{f:'fn',k:'hull6',w}]}));if(o.length)ask('team','Something gnaws at the hull. What is lost?',o,{kind:'lesser'})}else redDie(f)},
 tonight(add){const s=G.sc,sure=k=>G.plan.acts.some(a=>a.type==='special'&&a.tgt==='fix_'+k&&jobSure(a)===1),w=PART6.filter(k=>s.lv[k]>4&&!s.rr[k]&&!sure(k));add('sea',w.length?'bad':'maybe',w.length?`The ${w.map(k=>HULL[k][0].toLowerCase()).join(' and the ')} may break for good tonight: then all is lost.`:`Tonight the sea damages ${2-s.less} part${s.less?'':'s'} of the ship.`,w.length?1:0,w.length?'s_fix_'+w[0]:null)},
 specials:JOBS6,get hor(){return W6.h},invWorth:k=>({nest6:2,study6:living().some(c=>lifeN(c)<6)?6:0,net6:G.weapon<W6.w?W6.n:0,oars6:2,chest6:1,kit6:2})[k]||0,exploreWorth:()=>0,aiMove:()=>null,
 score(g){const s=g.sc,a=s.at,n=[1,1,2,3][Math.min(4,g.np)-1]-s.snd,d=n>0&&s.shoal.length?Math.min(...s.shoal.map(p=>far6(a,p)+far6(p,SEA6.goal))):far6(a,SEA6.goal);return -Math.max(0,n)*70-d*W6.d-s.lie[a].length*W6.t-turnsAt6(g)*W6.u+Math.min(9,g.res.food+g.res.pfood)*W6.f+Math.min(W6.w+1,g.weapon)*W6.p+Math.min(1,s.line)*W6.p-Object.values(s.lv).reduce((t,l)=>t+[0,0,4,10,26,90][l],0)+Math.min(3,g.res.wood)*4+Object.keys(s.rr).length*4-Object.keys(s.loose).length*6+s.hull*.3+s.line*2+s.oars*2},
 endRound(){const s=G.sc;if(lie6(s.at).length){lg('Something lies in our way: the ship stays.');return}if(s.lv.mast>4){lg('No mast, no sailing: the ship stays.','bad');return}const q=sail6(s.at,s.dir);
  if(q!=null){s.at=q;lg(`The ship sails to place ${q+1}.`,'big');return}if(s.at!==SEA6.goal){lg('The chart ends here: the ship stays.');return}
  if(s.snd>=need6())win(`Out of the harbour, with ${s.snd} sounding${s.snd===1?'':'s'} on the chart. The ship still floats.`);else{G.over={win:false,why:`The ship left the chart with only ${s.snd} of ${need6()} soundings.`};lg(G.over.why,'bad');fx('lose')}}};
FN.line6=()=>{G.sc.line--;lg('1 rope is lost.','bad')};
FN.storm6=fr=>{for(let i=0;i<fr.n&&!G.over;i++)seaHit()};
// the find of the islet: one of four, then it goes back among them
FN.find6=fr=>{const i=rnd(4),F=SCENARIOS.voyage3.finds[i],n=natC();lg(`On the islet: ${F.n}. ${F.x}`,'big');if(i===0){for(const w of fr.who)if(!G.over)wound(w==='fri'?'fri':P(w),1,'the island people');G.xp.push({t:['threat','hunt','build','gather','explore','camp','special'],uses:99})}if(i===1)nat6Off(G.round+1);if(i===2&&n)gainDet(n,3);if(i===3)ops([['mystery',{treasure:1,until:1}]],{actor:G.first})};
// the red die where it works as in every game
function redDie(f){if(f==='discard 1 food'){if(pay('food',1,inCamp(),true))for(const c of inCamp())wound(c,1,'hungry animals')}else if(f==='palisade -1')roofPal('pal',-1,false,false,inCamp());else if(f==='fight beast strength 3')push({f:'fn',k:'fight',beast:{n:'hungry animals',str:3},who:-2,ctx:{}})}
