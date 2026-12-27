// ---------- the Survey Ship (box x1), fourth linked island: the tribes. Rules: EXPANSION-RULES.md, x1, "Scenario 4". Names and words ours ----------
// OURS, not from the box (not public): the goal, the numbers of the mood table, who reacts at night, what gifts and enticing do, the start.
const TRIBES={wood:['Carvers','wood'],food:['Fishers','food'],fur:['Hunters','fur'],weapon:['Smiths','a weapon']};
const HUTS='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><path fill="#bfe0da" d="M0 0h320v240H0z"/><path fill="#7fb06a" d="M0 120q70-40 150-18t170-14v152H0z"/><path fill="#ecd6a0" d="M0 176q90-26 170-10t150-10v84H0z"/>'+[[30,92,1],[190,84,1.1],[108,124,1.3]].map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(${q[2]})" stroke="#43342a" stroke-width="4" stroke-linejoin="round"><path fill="#9a7146" d="M14 74l4-34h44l4 34z"/><path fill="#2a1d16" d="M32 74V50h16v24z"/><path fill="#c9a253" d="M4 44L32 4h16l28 40q-36-12-72 0z"/></g>`).join('')+'<g stroke="#43342a" stroke-width="4" stroke-linejoin="round"><path fill="#a5743f" d="M56 212l14-8 14 8-4 12H60z"/><path fill="#e0702c" d="M70 204q-14-14 0-34 14 20 0 34z"/></g></svg>');
const START4={easy:{lands:7,weapon:3,finds:5,rp:3,mor:1,res:2,tools:3},standard:{lands:6,weapon:2,finds:4,rp:2,mor:0,res:1,tools:2},hard:{lands:5,weapon:1,finds:3,rp:1,mor:-1,res:0,tools:1}};
SCENARIOS.survey4={ref:'scen-s4',box:'survey',n:'The Neighbours',no:'S4',pic:HUTS,rounds:10,spaces:ISLE10,start:8,startTile:8,out:[],carry:1,ev1:1,noItems:1,
 x:'People live on this island. Each tribe wants one thing, and each has its mood. Win them as friends: in good mood they teach us every night, and in the best mood they tell a secret. On the evening of day 10 we need 3 culture points for each tribe, and at least 1 secret.',
 goal1:'By the evening of day 10 collect 3 culture points for each tribe, and hear at least 1 secret.',more:'Only tribes on our land or next to it react at night. A gift of what they want lifts their mood. The hungry animals make the nearest tribe angry.',
 wx:Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(d=>[d,['animals']])),
 finds:[{n:'Woven Pouch',x:'With a Knife: 2 fur.',ops:[['ifItem','knife',[['res','fur',2]],[]]]},{n:'Hard Wood',x:'With a Knife: weapon +2.',ops:[['ifItem','knife',[['weapon',2]],[]]]},{n:'Smoked Meat',x:'1 food, and one more animal for the hunt.',ops:[['res','food',1],['track4']]},{n:'Glass Beads',x:'A gift for any tribe: its mood rises by 1.',ops:[['beads4']]}],
 invs:{},book:'moods',totem:'none'};
const tribe=i=>G.sc.tr[i],tribeN=t=>`${TRIBES[t.w][0]}`,near4=t=>t.p===G.camp.pos||MAP[G.camp.pos].adj.includes(t.p),need4=()=>3*G.sc.tr.length;
const FACE4=m=>m<2?'furious':m<4?'angry':m<7?'calm':m<9?'friendly':'best friends';
const mood4=(i,n)=>{const t=tribe(i),b=t.m;t.m=Math.max(0,Math.min(10,b+n));if(t.m!==b)lg(`The ${tribeN(t)}: mood ${t.m} of 10 (${FACE4(t.m)}).`,n>0?'good':'bad')};
const owns4=w=>w==='weapon'?G.weapon:w==='food'?food():G.res[w];
Object.assign(XOP,{track4:()=>{const k=G.beast.shift();if(k){G.hunt.push(k);shuffle(G.hunt)}},beads4:()=>ask('team','Which tribe gets the glass beads?',G.sc.tr.map((t,i)=>({l:`The ${tribeN(t)} (mood ${t.m})`,v:t.m,frames:[{f:'fn',k:'mood4',i,n:1}]})),{kind:'lesser'})});
Object.assign(XVAL,{track4:.5,beads4:3});Object.assign(XTEXT,{track4:()=>'one more animal for the hunt',beads4:()=>'the mood of one tribe rises by 1'});
FN.mood4=fr=>mood4(fr.i,fr.n);
// one step on the map; over the edge we come back at the other side of the same line
const STEP4=[[1,0],[-1,0],[.5,-1],[-.5,-1],[.5,1],[-.5,1]];
function step4(p,d){const at=(q,r)=>MAP.find(m=>ISLE10.includes(m.id)&&m.q===q&&m.r===r),[dq,dr]=STEP4[d];let m=MAP[p],n=at(m.q+dq,m.r+dr);if(n)return n.id;for(;;){n=at(m.q-dq,m.r-dr);if(!n)return m.id;m=n}}
const entice4=i=>({icon:'hut',as:'explore',dice:null,tile:1,get n(){return `Invite the ${tribeN(tribe(i))}`},get short(){return `${tribeN(tribe(i))} ${tribe(i).m}`},get need(){return 1+way(tribe(i).p)},pos:()=>tribe(i)?tribe(i).p:null,shown:()=>!!tribe(i),
 why(){const t=tribe(i);return hereJob(t.p)||(owns4(t.w)<1?`they want to see ${TRIBES[t.w][1]}`:t.p===G.camp.pos&&t.m>9?'they are here, in the best mood':null)},gives(){const t=tribe(i);return `The ${tribeN(t)} are ${FACE4(t.m)}: mood ${t.m} of 10. They want ${TRIBES[t.w][1]}. We show it, and they come to our land: mood +1.`},
 worth(){const t=tribe(i);return calm(t.m<9?8-(near4(t)?1.5:0):near4(t)?1:6)},win(){const t=tribe(i);t.p=G.camp.pos;lg(`The ${tribeN(t)} come to our camp.`,'big');mood4(i,1)}});
const secret4=i=>({icon:'what',as:'explore',dice:'explore',tile:1,short:'Secret',get n(){return `Ask the ${tribeN(tribe(i))} for a secret`},pos:()=>tribe(i)?tribe(i).p:null,shown:()=>!!tribe(i)&&tribe(i).m>6&&!tribe(i).s,why(){return tribe(i).s?'we know it':hereJob(tribe(i).p)},gives:()=>'A secret of this tribe. We need at least 1.',worth:()=>G.sc.sec?4:calm(12),win(){tell4(tribe(i))}});
const SPECS4=[0,1,2,3,4].map(n=>Object.assign({},...[0,1,2,3].slice(0,n).map(i=>({['en'+i]:entice4(i),['se'+i]:secret4(i)}))));
const tell4=t=>{if(t.s)return;t.s=1;G.sc.sec++;lg(`The ${tribeN(t)} tell us a secret.`,'big');fx('build')};
const TALK4={k:'talk',n:'Talk It Over',c:0,get x(){return `All of us together pay ${G.np+1} determination: draw 2 ideas and keep 1.`}};
PLANSKILLS.push('talk');XSKILL_AI.push(['talk',()=>G.chars.reduce((n,c)=>n+c.det,0)>G.np+6]);
XSKILL.talk={why:()=>living().reduce((n,c)=>n+c.det,0)<G.np+1?`needs ${G.np+1} determination from all of us`:null,use(){for(let i=0;i<G.np+1;i++){const c=living().sort((a,b)=>b.det-a.det)[0];c.det--}invRefill();const l=G.inv.deck.splice(0,2);if(l.length)ask('team','Which idea do we keep?',l.map((k,i)=>({l:INVENTIONS[k].n,d:INVENTIONS[k].x,frames:[{f:'fn',k:'addInv',key:k},{f:'fn',k:'back4',key:l[1-i]}]})),{kind:'inv'})}};
FN.back4=fr=>{if(fr.key&&G.scen==='survey4')G.inv.deck.push(fr.key)};
// ---------- the evening with the tribes near us ----------
FN.gift4=fr=>{const t=tribe(fr.i);if(!near4(t)||owns4(t.w)<1||t.m>9)return;ask('team',`Give the ${tribeN(t)} 1 ${t.w==='weapon'?'weapon level':t.w}?`,[{l:'Give it',d:`Mood ${t.m} becomes ${t.m+1}.`,v:t.w==='food'&&food()<2&&t.m>6?3:0,frames:[{f:'fn',k:'give4',i:fr.i}]},{l:'Not tonight',v:1,frames:[]}],{kind:'lesser'})};
FN.give4=fr=>{const t=tribe(fr.i);if(t.w==='weapon')weapon(-1);else pay(t.w,1,[],true);mood4(fr.i,1)};
FN.trade4=fr=>{const o=G.own.map((x,i)=>({x,i})).filter(q=>!q.x.fut),l=G.inv.board.filter(k=>!has(k)&&INVENTIONS[k]&&['start','normal'].includes(INVENTIONS[k].kind));if(fr.n<1||!o.length||!l.length||!G.sc.tr.some(near4))return;
 ask('team','Trade a find for a tool?',[{l:'No trade tonight',v:1,frames:[]}].concat(o.map(q=>({l:`Give: ${discName(q.x.k)}`,v:q.x.k==='sc4'?2:0,frames:[{f:'fn',k:'tradeFor4',d:q.x.k,n:fr.n}]}))),{kind:'lesser'})};
FN.tradeFor4=fr=>{const l=G.inv.board.filter(k=>!has(k)&&INVENTIONS[k]&&['start','normal'].includes(INVENTIONS[k].kind)).sort((a,b)=>(INV_BASE[b]||2)-(INV_BASE[a]||2));ask('team','Which tool do they make for us?',l.map(k=>({l:INVENTIONS[k].n,d:INVENTIONS[k].x,frames:[{f:'fn',k:'got4',key:k,d:fr.d},{f:'fn',k:'trade4',n:fr.n-1}]})),{kind:'inv'})};
FN.got4=fr=>{const i=G.own.findIndex(o=>o.k===fr.d&&!o.fut);if(i<0)return;G.own.splice(i,1);completeInv(fr.key,null,true)};
FN.react4=fr=>{const t=tribe(fr.i);if(G.over||!near4(t))return;const n=tribeN(t);if(t.m<4){lg(`The ${n} are ${FACE4(t.m)} and come at night.`,'bad');if(t.m<2)roofPal('pal',-1,false,false,inCamp());for(const c of living())if(!G.over)loseDet(c,1,`the ${n}`)}
 else if(t.m>6){G.sc.cul++;lg(`The ${n} sit by our fire: culture point ${G.sc.cul}.`,'good');if(t.m>8)tell4(t)}else lg(`The ${n} watch us and stay calm.`)};
// lands, used-up spots, ideas and tools for an island played alone
function openLands(n){const o=[G.camp.pos];for(let i=1;i<n;i++){const f=[...new Set(o.flatMap(p=>MAP[p].adj))].filter(p=>!o.includes(p)&&G.map[p].down!=='sea');const p=f[rnd(f.length)];G.map[p].tile=G.tileDeck.shift();o.push(p)}G.stats.explored=n}
function giveTools(l){for(const k of l){G.inv.built[k]=1;if(k==='knife')G.weapon++}}
SCEN.survey4={
 setup(){const C=G.carry,o=START4[G.diff]||START4.standard;delete G.carry;addNat();natDeck();G.items=[];G.ev.threat=[null,null];openLands(o.lands);G.camp.shelter=true;G.camp.roof=0;G.camp.pal=o.rp;
  const n=Math.max(2,G.np),far=ISLE10.filter(p=>p!==G.camp.pos),kinds=shuffle(Object.keys(TRIBES)).slice(0,n);G.sc={cul:0,sec:0,tr:kinds.map(w=>({w,m:5,p:far[rnd(far.length)],s:0}))};
  if(C)arrive(C);else{G.weapon=o.weapon;G.morale=o.mor;G.res.wood=G.res.fur=o.res;G.res.pfood=G.np+1;giveTools(shuffle(G.inv.board.filter(k=>INVENTIONS[k].kind==='start')).slice(0,o.tools))}drawDiscs(C?1:o.finds,{})},
 goal(){return `Culture ${G.sc.cul}/${need4()}, secret ${Math.min(1,G.sc.sec)}/1`},
 words(){return `${G.sc.cul} of ${need4()} culture points, ${G.sc.sec} secret${G.sc.sec===1?'':'s'}. ${G.sc.tr.map(t=>`${tribeN(t)} ${t.m}${near4(t)?', near us':''}`).join('; ')}.`},
 soon(){const d=11-G.round,l=need4()-G.sc.cul,a=G.sc.tr.filter(t=>t.m<4&&near4(t));return a.length?`The ${a.map(tribeN).join(' and the ')} are angry and near us.`:`${d===1?'The last day':d+' days left'}. ${l>0?`${l} culture point${l===1?'':'s'} to go.`:G.sc.sec?'We have enough. Stay alive.':'Still no secret.'}`},
 bookText:'the mood of every tribe falls by 1',book(){G.sc.tr.forEach((t,i)=>mood4(i,-1))},animalW:'The animals may make the nearest tribe angry: mood -1.',
 skills:c=>c.nat?[TALK4]:[],
 roundStart(){if(G.round>1)for(const t of G.sc.tr){t.p=step4(t.p,rnd(6));lg(`The ${tribeN(t)} move on to place ${t.p+1}.`)}},
 animal(f){if(f==='blank')return;const l=G.sc.tr.map((t,i)=>({i,d:t.p===G.camp.pos?0:MAP[G.camp.pos].adj.includes(t.p)?1:2+Math.abs(MAP[t.p].q-MAP[G.camp.pos].q)})).sort((a,b)=>a.d-b.d);lg('The hungry animals run through a village.','bad');mood4(l[0].i,-1)},
 night(){push(...G.sc.tr.map((t,i)=>({f:'fn',k:'gift4',i})),{f:'fn',k:'trade4',n:3},...G.sc.tr.map((t,i)=>({f:'fn',k:'react4',i})))},
 tonight(add){for(const t of G.sc.tr)if(near4(t))add('tribe'+t.w,t.m<4?'bad':'ok',t.m<4?`The ${tribeN(t)} are ${FACE4(t.m)}: everybody loses 1 determination${t.m<2?', palisade -1':''}.`:t.m>6?`The ${tribeN(t)} are near and ${FACE4(t.m)}: 1 culture point.`:`The ${tribeN(t)} are near and calm. A gift helps.`,0)},
 note:p=>G.sc.tr.filter(t=>t.p===p).map(t=>` The ${tribeN(t)} live here now.`).join(''),
 get specials(){return SPECS4[G.sc.tr?G.sc.tr.length:0]},
 aiMove(){const v=p=>G.sc.tr.reduce((n,t)=>n+(t.p===p||MAP[p].adj.includes(t.p)?t.m>6?3:t.m>4?.5:-2:0),0),o=MAP[G.camp.pos].adj.filter(campCan).sort((a,b)=>v(b)-v(a))[0];return o!=null&&G.round<10&&v(o)>v(G.camp.pos)+2?o:null},
 invWorth:k=>k==='knife'?3:0,weaponWorth:()=>G.sc.tr.some(t=>t.w==='weapon')?2:0,woodNeed:()=>G.sc.tr.some(t=>t.w==='wood')?2:0,exploreWorth:()=>1,
 score:g=>g.sc.cul*22+Math.min(1,g.sc.sec)*45+g.sc.tr.reduce((n,t)=>n+t.m*5+(t.p===g.camp.pos||MAP[g.camp.pos].adj.includes(t.p)?(t.m-5)*2:0),0),
 endRound(){if(G.round<10)return;if(G.sc.cul>=need4()&&G.sc.sec)win('The drums play for us all night. We leave as friends, with a secret nobody at home will believe.');else{G.over={win:false,why:G.sc.cul>=need4()?'No tribe has told us a secret.':`Only ${G.sc.cul} of ${need4()} culture points. The tribes remain strangers.`};lg(G.over.why,'bad');fx('lose')}}};
