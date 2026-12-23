// ---------- the Survey Ship (box x1): the pieces that work on every island. Functions as published, words ours. Rules: EXPANSION-RULES.md ----------
Object.assign(XPARTS,{sevents:{b:'ship',n:'Mornings from the ship',x:'14 more morning cards. Some leave a mystery mark on a job or a land.'},sfolk:{b:'ship',n:'The Missionary',x:'One more castaway. Better not alone.'},
 boy:{b:'crew',n:'Ship’s Boy',x:'A helping pawn for any job. 5 life, he does not eat, but the weather hurts him.'},horse:{b:'crew',n:'Horse',x:'A helping pawn for any job. A job with the horse is never far away.'},parrot:{b:'crew',n:'Parrot',x:'Every morning the first castaway gets 2 determination, before morale counts.'},
 lookout:{b:'crew',n:'Lookout',x:'We always see which land comes next.'},surgeon:{b:'crew',n:'Ship’s Surgeon',x:'One day he picks a herb, the next day he heals 1 wound with it.'}});
XEVENTS.push(
{k:'s_letter',x:'sevents',n:'A Letter from Home',icon:'gather',ev:[['morale',-1],['ldet','all',1],['actTok','explore','mtrap']],th:{n:'Bury the Letter',pw:1,req:{items:['shovel']},rw:[['det','actor',3]]},te:[]},
{k:'s_awful',x:'sevents',n:'Awful Weather',icon:'explore',ev:[['dayOff','rest'],['dayOff','camp']],th:{n:'Soup for Everybody',pw:1,req:{res:{food:1}},rw:[['det','actor',1]]},te:[['morale',-2]]},
{k:'s_fate',x:'sevents',n:'Bad Fate',icon:'explore',ev:[['badFate']],th:{n:'Face It Together',pw:2,rw:[['det','actor',1]]},te:[['book']]},
{k:'s_blood',x:'sevents',n:'Blood on the Leaves',icon:'build',ev:[['huntTrade']],th:{n:'Keep a Fire',pw:1,req:{items:['fire']},rw:[['det','actor',1]]},te:[['wound','all',1]]},
{k:'s_howl',x:'sevents',n:'Howling All Around',icon:'gather',ev:[['nearTok','reroll']],th:{n:'Look Behind the Bushes',pw:2,rw:[['nearOff','reroll']]},te:[['ldet','all',1]]},
{k:'s_tired',x:'sevents',n:'The Land Is Tired',icon:'gather',ev:[['exhaustOurs']],th:{n:'Dig It Over',pw:1,req:{items:['shovel']},rw:[['det','actor',1]]},te:[['pick',[[['pal',-1]],[['roof',-1]]],['Palisade -1','Roof -1']]]},
{k:'s_luck',x:'sevents',n:'Is This Good Luck?',icon:'gather',ev:[['luck3']],th:{n:'Have a Closer Look',pw:1,rw:[['look2']]},te:[]},
{k:'s_cloud',x:'sevents',n:'Morning Cloudburst',icon:'build',ev:[['cloudNow']],th:{n:'Dig a Drain',pw:1,req:{items:['shovel']},rw:[['det','actor',1]]},te:[['pal',-1]]},
{k:'s_traces',x:'sevents',n:'Strange Traces',icon:'explore',ev:[['actTok','explore','mtrap']],th:{n:'Follow the Traces',pw:1,rw:[['mysOff','explore']]},te:[['actTok','gather','mcreature']]},
{k:'s_awaits',x:'sevents',n:'Something Waits There',icon:'gather',ev:[['mysRnd','explore']],th:{n:'Send Someone Ahead',pw:1,rw:[['mysOff','explore']]},te:[['mysRnd','gather']]},
{k:'s_awake',x:'sevents',n:'Startled Awake',icon:'build',ev:[['animalNow']],th:{n:'Stakes and Traps',pw:1,req:{items:['knife'],res:{wood:1}},rw:[['det','actor',1]]},te:[['animalNow']]},
{k:'s_marks',x:'sevents',n:'Marks on the Trees',icon:'explore',ev:[['noFinds',1]],th:{n:'Go Where They Lead',pw:1,req:{weapon:2},rw:[['det','actor',1]]},te:[['noFinds',2]]},
{k:'s_squeal',x:'sevents',n:'A Terrible Squeal',icon:'build',ev:[['actTok','explore','mcreature']],th:{n:'Drive It Away',pw:1,req:{weapon:2},rw:[['det','actor',1]]},te:[['actTok','gather','mcreature']]},
{k:'s_quarrel',x:'sevents',n:'A Quarrel in the Camp',icon:'explore',ev:[['mysRnd','gather']],th:{n:'Talk It Over',pw:1,rw:[['mysOff','gather']]},te:[['mysRnd','explore']]});
for(const c of XEVENTS)CARD[c.k]=c;
// ---------- mystery marks: mtreasure, mtrap, mcreature on a job or a land; hid = nobody knows which ----------
const MTOK=['mtreasure','mtrap','mcreature'],MNAME={mtreasure:'a treasure',mtrap:'a trap',mcreature:'a creature'};
const mysOn=t=>t?MTOK.filter(k=>t[k]):[];
const mysSay=t=>{const l=mysOn(t);return !l.length?'':t.hid?'Something waits here: a treasure, a trap or a creature.':`${cap(l.map(k=>MNAME[k]).join(' and '))} waits here.`};
FN.mysTok=fr=>{if(G.over)return;for(const k of fr.l){lg(`The mystery mark: ${MNAME[k]}.`,k==='mtreasure'?'good':'bad');ops([['mystery',{[k.slice(1)]:1,draw:1}]],fr.ctx)}};
// what lies on the job and on its land; the marks are gone after the job, whatever came of it
function mysTake(a,at){const l=[];for(const t of [dtype(a)&&G.tok[dtype(a)],at!=null&&G.map[at].tok]){if(!t)continue;l.push(...mysOn(t));for(const k of MTOK)delete t[k];delete t.hid}return l}
const near3=()=>shuffle(MAP[G.camp.pos].adj.filter(p=>G.map[p].down!=='sea')).slice(0,3);
const cloudHit=()=>{if(SC().clouds){SC().clouds({rain:1,snow:0});return}if(G.camp.roof>0){lg('Our roof holds.','good');return}for(const r of ['food','wood']){const m=pay(r,1,inCamp(),true);if(m)for(const c of inCamp())wound(c,m,'soaked and cold')}};
Object.assign(XOP,{
 badFate:()=>{const i=G.ev.deck.findIndex(k=>CARD[k].deck);if(i<0){lg('No old trouble waits in the pile.');return}const k=G.ev.deck.splice(i,1)[0];shuffle(G.ev.deck);G.ev.disc.push(k);lg(`Old trouble comes back: ${CARD[k].ev.n} (from ${CARD[k].n}).`,'bad');ops(CARD[k].ev.ops,{actor:G.first,card:k,half:'ev'})},
 huntTrade:()=>{if(!G.hunt.length)return;const k=G.hunt.shift();lg(`${cname(k)} is found dead: 1 food and 1 fur.`,'good');gain('food',1,{});gain('fur',1,{})},
 nearTok:([,t])=>{for(const p of near3())G.map[p].tok[t]=1},nearOff:([,t])=>{for(const m of G.map)delete m.tok[t];lg('It was only the wind.','good')},
 exhaustOurs:()=>push({f:'fn',k:'exhaustOn',p:G.camp.pos,who:G.first}),
 luck3:()=>{const l=shuffle(MTOK.slice());near3().forEach((p,i)=>{G.map[p].tok[l[i]]=1;G.map[p].tok.hid=1});lg('A treasure, a trap and a creature wait next to our camp. Nobody knows which is where.')},
 look2:()=>push({f:'fn',k:'lookAt',n:2}),
 cloudNow:()=>{lg('A rain cloud, right now.','bad');cloudHit()},
 mysOff:([,a])=>{for(const k of MTOK.concat('hid'))delete G.tok[a][k];G.tokNext=(G.tokNext||[]).filter(t=>!(t[0]===a&&/^m|^hid/.test(t[1])));lg('The way is clear.','good')},
 mysRnd:([,a])=>{const k=MTOK[rnd(3)];putTok(a,k);putTok(a,'hid');lg(cap(tokText(a,'hid'))+'.')},
 animalNow:()=>{const f=DICE['weather-animals'][rnd(6)];lg(`Animals in the camp: ${f}.`,'bad');if(f==='discard 1 food'){const m=pay('food',1,inCamp(),true);if(m)for(const c of inCamp())wound(c,1,'hungry animals')}else if(f==='palisade -1')roofPal('pal',-1,false,false,inCamp().filter(c=>!tr(c,'child')));else if(f==='fight beast strength 3')push({f:'fn',k:'fight',beast:{n:'hungry animals',str:3},who:-2,ctx:{}})},
 noFinds:([,n])=>{G.noFinds=Math.max(G.noFinds||0,n);lg(`The next ${n===1?'new land gives':n+' new lands give'} no finds.`,'bad')}});
FN.lookAt=fr=>{const o=[...G.map.filter(m=>m.tok.hid).map(m=>({l:`Place ${m.id+1}`,frames:[{f:'fn',k:'lookGo',p:m.id},{f:'fn',k:'lookAt',n:fr.n-1}]})),...['build','gather','explore'].filter(a=>G.tok[a].hid).map(a=>({l:`The job: ${VERB[a]}`,frames:[{f:'fn',k:'lookGo',a},{f:'fn',k:'lookAt',n:fr.n-1}]}))];if(fr.n<1||!o.length)return;ask('team','Which mark do we look at?',o,{kind:'heal'})};
FN.lookGo=fr=>{const t=fr.a?G.tok[fr.a]:G.map[fr.p].tok;delete t.hid;lg(`${fr.a?'At this job':`On place ${fr.p+1}`} waits ${mysOn(t).map(k=>MNAME[k]).join(' and ')}.`,'good')};
Object.assign(XVAL,{badFate:-1.5,huntTrade:.8,nearTok:-1,nearOff:.6,exhaustOurs:-2,luck3:0,look2:.5,cloudNow:-1.5,mysOff:1.2,mysRnd:-.8,animalNow:-1.5,noFinds:-1});
Object.assign(XTEXT,{badFate:()=>'the next old injury or trouble in the pile comes back now, if there is one',huntTrade:()=>'the first animal of the hunting grounds, if there is one, goes away for 1 food and 1 fur',nearTok:()=>'on 3 lands next to our camp the next good throw must be thrown again',nearOff:()=>'these marks are gone',
 exhaustOurs:()=>'one source of our own land is used up',luck3:()=>'a treasure, a trap and a creature wait on 3 lands next to our camp, and nobody knows which is where',look2:()=>'we look at 2 of the hidden marks',cloudNow:()=>'a rain cloud comes right now',mysOff:([,a])=>`nothing waits any more the next time we ${VERB[a]}`,mysRnd:([,a])=>tokText(a,'hid'),animalNow:()=>'we throw the animals die right now',noFinds:([,n])=>n===1?'the next new land gives no finds':`the next ${n} new lands give no finds`});
// ---------- the crew of the ship: they never count as castaways ----------
const boyUp=()=>X('boy')&&G.boy<6,onHorse=a=>X('horse')&&(a.pw||[]).includes('horse');
const boyWx=(n,why)=>{if(!boyUp()||n<1)return;G.boy+=n;lg(G.boy>=6?`The Ship’s Boy dies (${why}). The others carry on.`:`The Ship’s Boy takes ${pl2(n)} (${why}).`,'bad')};
const pl2=n=>`${n} wound${n===1?'':'s'}`;
const nextLand=()=>X('lookout')&&G.tileDeck.length?landWords(G.tileDeck[0]):'';
FN.surgeon=()=>{if(!X('surgeon'))return;if(!G.herbS){G.herbS=1;lg('The Ship’s Surgeon picks a healing herb today.');return}const hurt=inCamp().some(c=>c.w)||G.fri&&!G.fri.dead&&G.fri.w;if(!hurt)return;G.herbS=0;healWho(1,'The Ship’s Surgeon has a herb. Who gets 1 life back?')};
// ---------- the Missionary ----------
INVENTIONS.mdiary={n:'Diary',kind:'personal',owner:'missionary',r:{fur:1},x:'In each morale phase the first player gains 1 extra determination.'};
CHARS.missionary={n:'Missionary',x3:'sfolk',die:11,arrows:[9],up:[4],inv:'mdiary',skills:[
 {k:'fresh',n:'Bless the Food',c:2,x:'No food spoils tonight.'},{k:'share',n:'A Good Word',c:1,x:'One castaway gives another any number of determination.'},
 {k:'mercy',n:'Mercy',c:3,x:'Throw one waiting morning card away. Nothing happens.'},{k:'calm',n:'Do Not Worry',c:2,x:'After a throw with a “?”: the surprise card does not come.'}]};
PLANSKILLS.push('fresh','share','mercy');
Object.assign(XSKILL,{fresh:{why:()=>G.night.fresh?'already active':null,use(){G.night.fresh=1;lg('No food spoils tonight.','good')}},
 share:{why:()=>living().filter(c=>!c.npc).length>1&&living().some(c=>c.det>0)?null:'nobody has determination to give',use(c){const o=[];for(const a of living().filter(x=>!x.npc&&x.det>0))for(const b of living().filter(x=>!x.npc&&x!==a))o.push({l:`${a.nm} (${a.det}) gives to ${b.nm} (${b.det})`,frames:[{f:'fn',k:'shareN',a:a.i,b:b.i}]});ask(c.i,'Who gives determination to whom?',o,{kind:'heal'})}},
 mercy:{why:()=>G.ev.threat.some(Boolean)?null:'no card waits',use(c){ask(c.i,'Which card do we throw away?',[0,1].filter(i=>G.ev.threat[i]).sort((a,b)=>opsValue(CARD[G.ev.threat[a]].te)-opsValue(CARD[G.ev.threat[b]].te)).map(i=>({l:cname(G.ev.threat[i]),d:ifLeft(CARD[G.ev.threat[i]].te),frames:[{f:'fn',k:'mercyGo',i}]})),{kind:'heal'})}}});
const ifLeft=te=>te&&te.length?`If it stays: ${opsText(te)}`:'It would do nothing.';
FN.shareN=fr=>{const a=P(fr.a);ask(a.i,`How much does the ${a.nm} give?`,Array.from({length:a.det},(_,i)=>({l:`${a.det-i} determination`,frames:[{f:'fn',k:'shareGo',a:fr.a,b:fr.b,n:a.det-i}]})),{kind:'heal'})};
FN.shareGo=fr=>{P(fr.a).det-=fr.n;P(fr.b).det+=fr.n;lg(`The ${P(fr.a).nm} gives ${fr.n} determination to the ${P(fr.b).nm}.`,'good')};
FN.mercyGo=fr=>{const k=G.ev.threat[fr.i];G.ev.threat[fr.i]=null;G.plan.acts=G.plan.acts.filter(a=>!(a.type==='threat'&&a.tgt===fr.i));if(k){G.ev.disc.push(k);lg(`${cname(k)} is gone. Nothing happens.`,'good')}};
FN.calm=fr=>{const c=P(fr.c);c.det-=2;c.used.calm=1;fr.fr.d.q=false;fr.fr.forced=1;lg(`${c.nm}: “Do not worry.” No surprise card comes.`,'good');push(fr.fr)};
XSKILL_AI.push(['mercy',()=>G.ev.threat[0]&&opsValue(CARD[G.ev.threat[0]].te)<-3],['fresh',c=>c.det>=5&&G.res.food-eatersNeed()>=2&&!has('cellar')]);
