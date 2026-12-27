// ---------- the Survey Ship (box x1), fifth linked island: the fever. Numbers and effects as printed, names and words ours (content/islands.json) ----------
// Played alone the collection comes from the campaign book's table; after island 4 it is our own, and its culture points give the spare pawns.
// Readings (ours, where the text is short): we win if alive on the evening of day 8 with at least 1 knowledge (the lowest row of the printed table);
// the determination of the common stock is handed out on day 1; a restorative good is taken from the day's gathering or production of land with a totem.
const TENT='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><path fill="#cfe3d6" d="M0 0h320v240H0z"/><path fill="#7fb06a" d="M0 132q80-34 160-16t160-12v136H0z"/><path fill="#ecd6a0" d="M0 186q90-22 170-8t150-10v72H0z"/><g stroke="#43342a" stroke-width="5" stroke-linejoin="round"><path fill="#f6ead0" d="M60 196L140 66l80 130z"/><path fill="#c9b48c" d="M140 66l80 130h-46z"/><path fill="#43342a" d="M118 196l22-56 22 56z"/><path fill="#a5743f" d="M236 188h50v24h-50z"/><path fill="#5c9a52" d="M262 186q-30-6-28-30 26 2 28 30zM262 178q4-28 30-28-2 26-30 28z"/></g></svg>');
const BEACH5={fennel:'Sea Fennel',palm:'Young Palm',grass:'Salt Grass',pea:'Beach Pea',reed:'Lone Reed'};
const START5={easy:{beasts:2,plants:2,tok:3},standard:{beasts:3,plants:4,tok:2},hard:{beasts:5,plants:5,tok:1}};
const RANK5=[[78,'the captain’s medal'],[66,'an officer’s name in the books'],[37,'a young scholar’s paper'],[19,'a bosun’s report'],[1,'a sailor’s tale']];
SCENARIOS.survey5={ref:'scen-s5',box:'survey',n:'The Fever',no:'S5',pic:TENT,rounds:8,spaces:ISLE10,start:8,startTile:8,out:[],carry:1,ev1:1,noItems:1,
 x:'A fever goes through the ship, and what we collected is spoiling: animals are sick, plants wilt, the sets are damp. We land on a small island to save them. The Naturalist must feed, heal and mend what we have. Stay alive until the evening of day 8; what is still sound counts as knowledge.',
 goal1:'Stay alive until the evening of day 8 and bring home as much knowledge as we can.',more:'Only the Naturalist can heal, feed, mend and study fossils. Herbs grow on plains: they stop the die of the day and cure the sick.',
 wx:{},finds:[{n:'Healing Ointment',x:'1 herb.',ops:[['herb5',1]]},{n:'Ripe Fruit',x:'2 food.',ops:[['res','food',2]]},{n:'Rough Green Stone',x:'One morale mark of the Naturalist is covered.',ops:[['stone5']]},{n:'Vanilla Flower',x:'3 determination.',ops:[['det','choose',3]]}],
 invs:{},book:'none',totem:'none'};
const herbs5=n=>`${n} herb${n===1?'':'s'}`;
XOP.herb5=([,n])=>{G.sc.herb+=n;lg(`+${herbs5(n)} (now ${G.sc.herb}).`,'good')};XVAL.herb5=2;XTEXT.herb5=([,n])=>herbs5(n);
XOP.stone5=()=>{const n=natC();if(n&&!n.cov.includes(4)){n.cov.push(4);lg('The Naturalist’s morale mark is covered.','good')}};XVAL.stone5=1;XTEXT.stone5=()=>'the Naturalist’s morale mark is covered';
// five sicknesses: each works at once (1 herb stops it), then the next morning card is turned
const SICK={shake:['the first castaway has 1 pawn less today',c=>{c.pawnMinus=1}],
 rash:['the first castaway loses 1 life',c=>wound(c,1,'the sickness')],
 cough:['the first castaway loses 2 determination',c=>loseDet(c,2,'the sickness')],
 eyes:['the sign “?” lies on exploring, gathering and building',()=>{for(const t of ['explore','gather','build'])G.tok[t].adv=1}],
 stomach:['the castaway on the first castaway’s right cannot eat tonight and loses 2 life',()=>{const l=living(),i=l.indexOf(firstC());G.sc.fast=l[(i+l.length-1)%l.length].i}]};
XOP.ill5=([,d])=>{const f={f:'fn',k:'sick5',d};if(!G.sc.herb){push(f);return}ask('team',`A sickness: ${SICK[d][0]}. Use 1 herb to stop it?`,[{l:'Let it be',v:d==='eyes'?1.5:2,frames:[f]},{l:`Use 1 herb (we have ${G.sc.herb})`,v:G.sc.herb>1?2.5:1.8,frames:[{f:'fn',k:'cure5'}]}],{kind:'lesser'})};
XVAL.ill5=-1.5;XTEXT.ill5=([,d])=>`${SICK[d][0]} (1 herb stops it)`;
FN.sick5=fr=>{const c=firstC();lg(cap(SICK[fr.d][0])+'.','bad');SICK[fr.d][1](c)};
const ill=(k,n,icon)=>({k:'i_'+k,n,icon,type:'ill',ops:[],ev:{n,ops:[['ill5',k]]}});
const ILLS=[ill('shake','Shaking Fever','build'),ill('rash','Red Rash','gather'),ill('cough','Deep Cough','explore'),ill('eyes','Spinning Head','build'),ill('stomach','Sour Stomach','gather')];
for(const c of ILLS)CARD[c.k]=c;
// knowledge: plants and animals 2 each once cared for, 5 twice; fossils 1 once studied, 2 twice; a whole set 4; a pair from the beach 2
const sets5=s=>s.cov.slice(0,s.sets).filter(x=>!x).length;
const pairs5=s=>s.beach.filter(b=>b.gone).length/2;
const worth5=g=>{const s=(g||G).sc,v=[0,2,5];return s.plants*v[s.fed]+s.beasts*v[s.healed]+s.fossils*s.dug+sets5(s)*4+pairs5(s)*2};
const TROUBLE=['the first castaway has 1 pawn less tomorrow','morale -1','everybody loses 1 life','a rain cloud','1 food is lost, or a rare animal','an old sickness goes back into the morning cards'];
FN.die5=()=>{const d=rnd(6),o=[{l:'Let it happen',v:[3,2,4,G.camp.roof?0:3,2,3][d],frames:[{f:'fn',k:'trouble5',d}]}];if(G.sc.herb)o.push({l:`Use 1 herb (we have ${G.sc.herb})`,v:G.sc.herb>1||d===2?3.5:1.5,frames:[{f:'fn',k:'cure5'}]});lg(`The die of the day shows ${d+1}: ${TROUBLE[d]}.`,'big');ask('team',`The die shows ${d+1}: ${TROUBLE[d]}.`,o,{kind:'lesser'})};
FN.cure5=()=>{G.sc.herb--;lg('A herb stops it.','good')};
const loseBeast=()=>{if(G.sc.beasts){G.sc.beasts--;lg('A rare animal dies.','bad')}};
FN.beast5=()=>loseBeast();FN.food5=()=>{pay('food',1,[],true)};
FN.trouble5=fr=>{const c=firstC();switch(fr.d){case 0:c.pmNext=1;lg(`${c.nm} will have 1 pawn less tomorrow.`,'bad');break;case 1:morale(-1);break;case 2:for(const x of living())wound(x,1,'the fever');break;case 3:G.wx.rain++;break;
 case 4:{const o=[];if(food())o.push({l:'Give up 1 food',v:food()>eatersNeed()?3:0,frames:[{f:'fn',k:'food5'}]});if(G.sc.beasts)o.push({l:'Lose 1 rare animal',v:1,frames:[{f:'fn',k:'beast5'}]});ask('team','What do we give up?',o,{kind:'first'});break}
 case 5:{const l=G.ev.disc.filter(k=>CARD[k]&&CARD[k].type==='ill');if(!l.length){lg('No sickness has been here yet.');break}const k=l[rnd(l.length)];G.ev.disc.splice(G.ev.disc.indexOf(k),1);G.ev.deck.splice(rnd(G.ev.deck.length+1),0,k);lg(`${CARD[k].n} goes back into the morning cards.`,'bad')}}};
// from day 4 a plant dies each evening until the plants were fed once; from day 5 an animal until the animals were healed once
FN.fade5=()=>{if(G.round>3&&!G.sc.fed&&G.sc.plants){G.sc.plants--;lg('A plant nobody has fed dies.','bad')}if(G.round>4&&!G.sc.healed&&G.sc.beasts){G.sc.beasts--;lg('A rare animal nobody has healed dies.','bad')}};
const natJob=o=>Object.assign({nat:1,dice:null,need:1,leadWhy:c=>c!=='fri'&&c.nat?null:'for the Naturalist'},o);
const fit5=v=>{const n=natC();return !n||lifeN(n)<4?v*.2:calm(v)};
const care5=(w,key,n,brief,thing)=>({n,as:'gather',brief,shown:()=>true,gives(){return G.sc[key]>1?'':`${G.sc[key]?'The second time: each '+thing+' counts 5.':'The first time: each '+thing+' counts 2, and none dies any more.'} We have ${G.sc[w]}.`},win(){if(G.sc[key]>1)return;G.sc[key]++;lg(`${n}: each ${thing} counts ${G.sc[key]>1?5:2} now. Knowledge: ${worth5()}.`,'big');fx('build')}});
const openCov=t=>G.sc.cov.slice(0,G.sc.sets).filter(x=>x===t).length;
const wantsRest=t=>G.sc.box[t]<openCov(t);
const hasSeen=t=>G.map.some(m=>tileAt(m.id)&&tileAt(m.id).terr===t);
const JOBS5={
 heal:natJob(Object.assign(care5('beasts','healed','Heal the animals','1 herb: each counts 2, then 5','animal'),{why:()=>!G.sc.beasts?'no animal left':G.sc.healed>1?'healed for good':G.sc.herb<1?'no herb yet':null,worth:()=>fit5(G.sc.beasts*(G.sc.healed?1.5:3))})),
 feed:natJob(Object.assign(care5('plants','fed','Feed the plants','1 food: each counts 2, then 5','plant'),{cost:{food:1},why:()=>!G.sc.plants?'no plant left':G.sc.fed>1?'fed for good':null,worth:()=>food()-1<eatersNeed()&&G.sc.fed?1:fit5(G.sc.plants*(G.sc.fed?1.5:3))})),
 dig5:natJob({n:'Study the fossils',as:'gather',brief:'1 point each, then 2',shown:()=>true,why:()=>!G.sc.fossils?'no fossil left':G.sc.dug>1?'studied twice':!G.sc.dug&&!hasSeen('mountains')?'needs mountains':G.sc.dug&&!hasSeen('hills')?'needs hills':null,gives:()=>`${G.sc.dug?'The second time: each fossil counts 2.':'The first time: each fossil counts 1.'} We have ${G.sc.fossils}.`,worth:()=>fit5(G.sc.fossils*1.5),win(){if(G.sc.dug>1)return;G.sc.dug++;lg(`The fossils count ${G.sc.dug} each now. Knowledge: ${worth5()}.`,'big');fx('build')}}),
 restore:natJob({n:'Mend a damaged set',as:'build',brief:'1 good kept for it: 4 points',shown:()=>true,why:()=>['wood','fish','parrot'].some(t=>G.sc.box[t]&&openCov(t))?null:sets5(G.sc)>=G.sc.sets?'every set is whole':'nothing kept yet',gives:()=>`A whole set counts 4. Damaged: ${G.sc.sets-sets5(G.sc)}. Goods kept for it come from land with a totem.`,worth:()=>fit5(9),win(){const t=['wood','fish','parrot'].find(k=>G.sc.box[k]&&openCov(k));if(!t)return;G.sc.box[t]--;G.sc.cov[G.sc.cov.indexOf(t)]='';lg(`A set is whole again. Knowledge: ${worth5()}.`,'big');fx('build')}}),
 comb:{n:'Search the beach',as:'explore',dice:null,need:1,brief:'turn 2 cards, find a pair',shown:()=>true,why:()=>G.sc.beach.filter(b=>!b.gone).length>2?null:'fewer than 3 cards lie there',gives:()=>'We turn 2 of the cards on the beach. A pair is ours (2 points), else both are turned back. Remember them.',worth:()=>calm(G.round>2?4:1),win(){push({f:'fn',k:'comb5'})}}};
{const w=JOBS5.heal.win;JOBS5.heal.win=()=>{if(G.sc.herb<1)return;G.sc.herb--;w()}}
FN.comb5=fr=>{const b=G.sc.beach,a=fr.a,o=b.map((x,i)=>i).filter(i=>!b[i].gone&&i!==a);if(!o.length)return;const kn=G.chars.some(hum)?()=>false:i=>b[i].seen,mate=i=>o.find(j=>j!==i&&kn(j)&&kn(i)&&b[j].k===b[i].k);
 ask('team',a==null?'Which card on the beach do we turn?':`${BEACH5[b[a].k]}. Which card do we turn now?`,o.map(i=>({l:`Card ${i+1}`,v:a==null?(mate(i)!=null?3:kn(i)?0:1):kn(i)&&b[i].k===b[a].k?3:kn(i)?0:1,frames:a==null?[{f:'fn',k:'turn5',i},{f:'fn',k:'comb5',a:i}]:[{f:'fn',k:'turn5',i},{f:'fn',k:'pair5',a,i}]})),{kind:'lesser'})};
FN.turn5=fr=>{const c=G.sc.beach[fr.i];c.seen=1;lg(`Card ${fr.i+1}: ${BEACH5[c.k]}.`,'big')};
FN.pair5=fr=>{const [x,y]=[G.sc.beach[fr.a],G.sc.beach[fr.i]];if(x.k!==y.k){lg('No pair: the cards are turned back.');return}x.gone=y.gone=1;lg(`A pair of ${BEACH5[x.k]}: 2 knowledge. Now ${worth5()}.`,'good')};
// restorative goods: from land with a totem, when gathered or produced
FN.keep5=fr=>{if(G.res[fr.r]<1)return;G.res[fr.r]--;G.sc.box[fr.t]++;lg('We keep it to mend the collection.','good')};
function offer5(r,t,box){if(!wantsRest(t)||(box||G.res)[r]<1)return;ask('team',`A totem land gave ${r}. Keep 1 to mend a set?`,[{l:`Use it as ${r}`,v:r==='food'&&food()<=eatersNeed()?4:1,frames:[]},{l:'Keep it for the collection',v:r==='food'&&food()<=eatersNeed()?0:3,frames:[{f:'fn',k:box?'keepFut5':'keep5',r,t}]}],{kind:'first'})}
FN.keepFut5=fr=>{if(G.fut[fr.r]<1)return;G.fut[fr.r]--;G.sc.box[fr.t]++;lg('We keep it to mend the collection.','good')};
const herbSpec=p=>({n:'Pick herbs',short:'Herbs',icon:'plant',as:'gather',dice:'gather',tile:1,pos:()=>p,shown:()=>!!tileAt(p)&&tileAt(p).terr==='plains',why(){return !this.shown()?'no plains here':hereJob(p)},gives:()=>'1 herb. It stops the die of the day or a sickness, or cures the animals.',worth:()=>calm(G.sc.herb<1?8:G.sc.herb<3?4:1),
 win(){let n=1;for(const it of ['basket','sack'])if(hadItem(it)&&!G.plan.used[it]){G.plan.used[it]=1;n++}XOP.herb5([,n])}});
// one skill of each is lost with every book card
FN.cover5=fr=>{const c=P(fr.c);if(!c||c.dead)return;c.blk=c.blk||[];const o=skillsOf(c).filter(s=>!c.blk.includes(s.k));ask(c.i,`The book: ${c.nm} covers one skill for good.`,o.map((s,i)=>({l:s.n,v:i,frames:[{f:'fn',k:'covered5',c:c.i,s:s.k}]})),{kind:'first'})};
FN.covered5=fr=>{const c=P(fr.c);c.blk.push(fr.s);c.used[fr.s]=1;lg(`${c.nm} can no longer use ${skillsOf(c).find(s=>s.k===fr.s).n}.`,'bad')};
FN.share5=()=>{const l=living();ask('team','1 determination from the common stock: who takes it?',l.map(c=>({l:c.nm,v:c.det?0:2+skillsOf(c).length/10,frames:[{f:'fn',k:'take5',c:c.i}]})),{kind:'first'})};
FN.take5=fr=>gainDet(P(fr.c),1);
const natPawns=()=>{const n=natC();return n?G.plan.acts.reduce((s,a)=>s+a.pw.filter(p=>p.startsWith('c'+n.i+'_')).length,0):0};
SCEN.survey5={
 setup(){const C=G.carry;delete G.carry;addNat();natDeck();G.items=[];G.ev.threat=[null,null];
  G.ev.deck=shuffle(G.ev.deck.concat(shuffle(ILLS.map(c=>c.k)).slice(0,G.np+1)));
  const o=Object.assign({sets:3,fossils:3},START5[G.diff]||START5.standard);if(C){G.from1=1;if(C.haul)for(const k of ['plants','beasts','sets','fossils'])o[k]=C.haul[k];o.tok=C.cul>11?3:C.cul>5?2:C.cul>0?1:0}
  G.sc={herb:0,plants:o.plants,beasts:o.beasts,sets:o.sets,fossils:o.fossils,fed:0,healed:0,dug:0,cov:Array.from({length:o.sets},()=>['parrot','fish','wood'][rnd(6)>>1]),box:{wood:0,fish:0,parrot:0},beach:shuffle(['fennel','palm','grass','pea'].flatMap(k=>[k,k]).concat('reed')).map(k=>({k})),tok:o.tok,fast:null};
  giveTools(['knife','rope','pot'].filter(k=>!G.inv.built[k]));const i=Math.min(4,G.np)-1;G.morale=[-1,-2,-3,-3][i];for(const c of G.chars)c.w=i===3?5:4;G.res.pfood=G.np+1},
 roundStart(){for(const c of G.chars)for(const k of c.blk||[])c.used[k]=1;if(G.round===1)push(...Array.from({length:G.np+1},()=>({f:'fn',k:'share5'})))},
 bookText:'everybody covers one of their skills: it cannot be used any more',book(){push(...living().map(c=>({f:'fn',k:'cover5',c:c.i})))},
 prod(){const t=campTile();if(!t||!t.totem)return;for(const s of srcs(G.camp.pos))if(!s.ex)offer5(s.s==='wood'?'wood':'food',s.s)},
 gathered(pos,s,r){if(tileAt(pos).totem)offer5(r,s,G.fut)},
 spare:p=>!!(natC()&&p.c===natC().i&&(natPawns()>0||!p.id.endsWith('_0'))),
 points:()=>worth5(),goal(){return `Knowledge ${worth5()}`},
 words(){const s=G.sc;return `Live through day 8 and save knowledge: ${worth5()} now. Plants ${s.plants} (${['not fed','fed','fed twice'][s.fed]}), animals ${s.beasts} (${['sick','healed','sound'][s.healed]}), fossils ${s.fossils}, whole sets ${sets5(s)} of ${s.sets}, pairs ${pairs5(s)}. Herbs ${s.herb}. Spare pawns of the Naturalist: ${s.tok}.`},
 soon(){const r=G.round;return r<4&&!G.sc.fed?'From day 4 a plant dies each evening, from day 5 an animal too, until the Naturalist has fed and healed them.':`${9-r===1?'The last day':9-r+' days left'}. Stay alive; every point of knowledge counts.`},
 places:()=>['s_feed','s_heal','s_dig5','s_restore','s_comb',tired().length?'s_mend':null].filter(Boolean),pics:{s_feed:'media/icon-act-gather.webp',s_heal:'art/inv-medicine.webp',s_dig5:'media/icon-act-gather.webp',s_restore:CHESTS,s_comb:'media/hex-beach.webp',s_mend:'media/icon-act-gather.webp'},small:{s_feed:'Feed plants',s_heal:'Heal animals',s_dig5:'Fossils',s_restore:'Mend sets',s_comb:'Beach cards',s_mend:'Recover'},
 afterActions(){const n=Math.max(0,natPawns()-1);if(n){G.sc.tok-=n;lg(`${n} spare pawn${n>1?'s':''} of the Naturalist used up.`)}push({f:'fn',k:'die5'},{f:'fn',k:'fade5'});mendNight()},
 nightKids(){const i=G.sc.fast;if(i==null)return;G.sc.fast=null;const c=P(i);if(c&&!c.dead&&!c.out)wound(c,2,'a sour stomach')},
 tonight(add){const s=G.sc;add('die5',s.herb?'ok':'maybe',s.herb?'The die of the day brings trouble, but a herb can stop it.':'The die of the day brings trouble. A herb would stop it.',s.herb?0:1);const p=G.round>3&&!s.fed&&s.plants,b=G.round>4&&!s.healed&&s.beasts;if(p||b)add('fade5','bad',`Tonight ${[p?'a plant nobody has fed':'',b?'an animal nobody has healed':''].filter(Boolean).join(' and ')} die${p&&b?'':'s'}.`,0,p?'s_feed':'s_heal')},
 specials:Object.assign({mend:JOBS1.mend},JOBS5,...ISLE10.map(p=>({['hg'+p]:herbSpec(p)}))),
 invWorth:k=>k==='shelter'?2:0,exploreWorth:()=>(!G.sc.herb&&!hasSeen('plains'))||(!G.sc.dug&&G.sc.fossils&&!hasSeen('mountains'))?5:sets5(G.sc)<G.sc.sets&&!G.map.some(m=>tileAt(m.id)&&tileAt(m.id).totem)?3:0,woodNeed:()=>0,aiMove:()=>null,
 score:g=>worth5(g)*4+(g.camp.shelter?20:0)+g.camp.roof*4+Math.min(3,g.sc.herb)*5+(g.sc.box.wood+g.sc.box.fish+g.sc.box.parrot)*6+g.sc.plants+g.sc.beasts,
 endRound(){if(G.round<8)return;const n=worth5(),r=RANK5.find(x=>n>=x[0]);if(r)win(`The ship takes us home. ${n} knowledge: ${r[1]}.`);else{G.over={win:false,why:'We are alive, but nothing of the collection is left.'};lg('Nothing of the collection is left.','bad');fx('lose')}}};
