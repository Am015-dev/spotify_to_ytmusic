/* ================= rules of the later boxes: the extra monsters and their secret powers, gift cards, second menace tiles, masks and challenges.
   engine.js calls these at the moment they matter; with all switches off none of them does anything ================= */
const monOpen=(k,xp,ex)=>k<6||(k<9?xp!=='base':!!(ex&&ex[MONS[k].box]));
const monPool=(xp,ex)=>MONS.map((_,k)=>k).filter(k=>monOpen(k,xp,ex));
/* what a box cannot be played without: Dreadmurk's cards need the cultists, Sabervolt's cards the rampage die, second tiles the gauge */
function boxSwitches(ex,pl){if(!ex.evo){delete ex.draft;delete ex.gift2}
  if(ex.evo&&pl.some(p=>p.m===14))ex.cult=true;if(ex.evo&&pl.some(p=>p.m===17))ex.bers=true;if(ex.wick2||ex.wmix)ex.wick=true}
/* Who starts: everyone rolls six dice, most claws begins, ties roll again. The seats are already dealt at random, so the rolls are thrown (with their own
   dice, not the game's) until seat 1 is the winner: the same chances as rolling first and then walking round the table to the winner. */
function rollOff(){if(!G||G.first)return;const r6=()=>{let n=0;for(let k=0;k<6;k++)if(Math.floor(_mathRandom()*6)===4)n++;return n};
  for(let t=0;t<500;t++){let L=G.pl.map(p=>p.i);const out=[];while(L.length>1&&out.length<9){const c=L.map(r6),m=Math.max(...c);out.push(L.map((i,k)=>`${mname(P(i))} ${c[k]}`).join(', '));L=L.filter((_,k)=>c[k]===m)}
    if(L.length===1&&L[0]===0){lg(-1,`Roll for the first turn, most claws starts: ${out.join('; tie, again: ')}. ${mname(P(0))} starts.`);return}}}
function boxSetup(){G.stomp=-1;if(G.evoOn)G.pl.forEach(p=>{if(p.m===17||exOn('draft'))p.form='b'});
  if(exOn('mask')){G.chDeck=shuffle(CHAL.map(c=>c.k));G.chDisc=[];G.pl.forEach(p=>{p.mk=1;p.maskAt=p.i;p.ch=chDraw()})}}
/* secret power draft: eight cards each, keep one, pass the rest to the left */
function draftEvos(done){const all=shuffle(G.pl.flatMap(p=>p.edeck));let H=G.pl.map((_,k)=>all.filter((c,j)=>j%G.pl.length===k));const got=G.pl.map(()=>[]),n=G.pl.length;G.pl.forEach(p=>p.edeck=[]);
  const round=()=>{if(H.every(h=>!h.length)){G.pl.forEach((p,k)=>p.edeck=shuffle(got[k]));cov('draft');lg(-1,'Everyone has drafted eight secret powers.');done();return}
    seq(G.pl.slice(),(p,next)=>{const h=H[p.i];if(!h.length){next();return}const rec=String(aiEvoPick(p,h)),take=k=>{got[p.i].push(+k);H[p.i]=h.filter(e=>e!==+k);next()};if(h.length===1){take(h[0]);return}
      ask(p.i,`Draft: pick ${9-h.length} of 8`,'Keep one card for your own deck. The others go to the monster on your left.',h.map(e=>({k:String(e),l:evoName(e)+(EVO[e].t==='P'?' · PERMANENT':EVO[e].t==='G'?' · GIFT':' · ONE-SHOT'),g:evoGist(e),d:evoText(e),rec:String(e)===rec})),()=>rec,take,{nocancel:true})},
      ()=>{H=H.map((_,k)=>H[(k-1+n)%n]);round()})};round()}

/* ---- stars, masks, cultists ---- */
const maskStars=p=>exOn('mask')?2*Math.max(0,(p.mk||0)-1):0;   // every mask beyond the worn one is worth 2 stars
function maskMove(a,b,x){if(!a.mk){loseVP(a,2);cov('mask:none');return}if(a.mk>1){a.vp-=2;fx(a.i,'-2★','star')}/* maskAt: who holds a monster's own mask; spares go first */
  x=x||G.pl.find(m=>m!==a&&m.maskAt===a.i)||G.pl.find(m=>m.maskAt===a.i);if(x)x.maskAt=b.i;a.mk--;b.mk=(b.mk||0)+1;if(b.mk>1){b.vp+=2;fx(b.i,'+2★','star')}cov('mask:move');lg(b.i,`${mname(b)} takes a mask from ${mname(a)}.`)}
function boxStars(p,n){if(G.tf.spot===p.i)gainE(p,n);const t=G.tf.vpGot=G.tf.vpGot||{},was=t[p.i]||0;t[p.i]=was+n;if(was<4&&was+n>=4&&has(p,'gf_stomp')){G.stomp=p.i;cov('card:gf_stomp');lg(p.i,`${mname(p)} makes the ground quake: everyone rolls 1 die fewer until its next turn.`)}}
function cultGain(p,n){n=Math.max(0,Math.min(n,15-alive().reduce((a,q)=>a+q.cult,0)));p.cult+=n;return n}
function cultTo(p){const q=others(p).find(x=>hasE(x,123));if(q){q.cult++;cov('evo:123:take');lg(q.i,`${mname(q)} takes the cultist.`)}}

/* ---- start of the turn ---- */
function boxStart(p){const c=inCity(p.i);if(G.evoOn)lateStart(p);
  if(has(p,'w_sonic')){gainVP(p,1);cov('wick:sonic')}if(c&&has(p,'w_defend')){others(p).forEach(q=>loseVP(q,1));cov('wick:defend')}
  if(!G.evoOn)return;
  if(!c&&hasE(p,122)){gainVP(p,1);cov('evo:122')}if(!c&&hasE(p,115)){gainE(p,1);cov('evo:115')}if(c&&hasE(p,133)){heal(p,1);cov('evo:133')}
  if(p.form==='b'&&hasE(p,151)){heal(p,1);cov('evo:151')}if(p.hp<=4&&hasE(p,106)){heal(p,1);cov('evo:106')}
  if(hasE(p,142)&&others(p).every(q=>q.en<p.en)){gainVP(p,1);cov('evo:142')}
  const o=gifted(p,112);if(o&&p.en>0){loseE(p,1);gainE(o,1);cov('evo:112')}}
function boxStartQ(p,Q){if(G.evoOn)lateStartQ(p,Q);
  if(has(p,'gf_secret')&&p.tok.ally===undefined)Q.push(next=>pickAlly(p,next));   /* it came by another way than buying */
  if(has(p,'w_flux'))Q.push(next=>{const t=mimicTargets(p,'flx');if(!t.length){next();return}const on=p.tok.flx&&inPlay(p.tok.flx.id);
    ask(p.i,WTILES2.w_flux.n,'Copy another Keep card?',[{k:'n',l:on?`Keep copying ${CN(p.tok.flx.id)}`:'Not now'},...t.map(x=>({k:x.o+':'+x.id,l:`${CN(x.id)} (${mname(P(x.o))})`,d:CARDS[base(x.id)].x}))],()=>aiMimic(p,t,on),k=>{if(k!=='n')setMimic(p,k,'flx');next()})});
  if(!G.evoOn)return;
  if(G.beau&&G.beau.o===p.i&&G.beau.h!==p.i&&hasE(p,131)){G.tf.jealous=G.beau.h;cov('evo:131:jealous')}
  if(p.skipNext){p.skipNext=false;G.tf.skip=true;cov('evo:202:skip')}
  const nt=gifted(p,192);if(nt)Q.push(next=>{if(!p.alive||!nt.alive){next();return}const go=k=>{cov('evo:192');if(k==='e'){loseE(p,1);gainE(nt,1);next()}else{hitSync(p,1,nt,'fx');flushHits(()=>{deaths();next()})}};if(p.en<1){go('h');return}
    ask(p.i,evoName(192),`Give ${mname(nt)} 1 energy, or lose 1 heart?`,[{k:'e',l:'Give 1 energy'},{k:'h',l:'Lose 1 heart'}],()=>p.hp<=6?'e':'h',go,{nocancel:true})});
  if(hasE(p,76))Q.push(next=>{const n=p.tok.larder||0;ask(p.i,evoName(76),`There ${n===1?'is':'are'} ${n} energy on the card.`,[{k:'p',l:'Put 1 more on it'},...(n?[{k:'t',l:`Take all ${n}`}]:[])],()=>n>=3?'t':'p',k=>{if(k==='p')p.tok.larder=n+1;else{p.tok.larder=0;gainE(p,n)}cov('evo:76');next()})});
  if(hasE(p,152)&&p.form==='b'&&!inCity(p.i))Q.push(next=>{const L=[G.city,G.bay].filter(i=>i>=0).map(P);if(!L.length){next();return}cov('evo:152');const may=!curseOn('k_ego')&&G.bliz<0;let left=false;
    seq(L,(q,nx)=>{const go=k=>{if(k==='y'){leaveCity(q,'yield');left=true;lg(q.i,`${mname(q)} leaves the city at once.`)}else hitSync(q,1,p,'fx');nx()};if(!may){go('n');return}
      ask(q.i,evoName(152),`${mname(p)} cracks its tail. Leave the city now, or lose 1 heart?`,[{k:'n',l:'Stay and lose 1 heart'},{k:'y',l:'Leave the city'}],()=>q.hp<=3?'y':'n',go)},
      ()=>flushHits(()=>{deaths();if(left&&p.alive&&!G.winner){if(G.city===-1)enterCity(p,'marches');else if(G.bayOn&&G.bay===-1)enterBay(p)}flushQ(next)}))});
  if(hasE(p,88)&&!inCity(p.i))Q.push(next=>ask(p.i,evoName(88),'Skip this turn to gain 3 hearts and 3 energy?',[{k:'n',l:'No, roll the dice'},{k:'y',l:'Skip the turn'}],()=>p.hp<=4&&G.city>=0?'y':'n',k=>{if(k==='y'){G.tf.skip=true;heal(p,3);gainE(p,3);cov('evo:88')}next()}));
  if(hasE(p,97))Q.push(next=>{if(p.en<2||G.tf.skip){next();return}ask(p.i,evoName(97),'Pay 2 energy? With at least one claw you add a claw and gain 1 energy for each claw you rolled.',[{k:'y',l:'Pay 2 energy'},{k:'n',l:'No'}],()=>p.en>=3&&(inCity(p.i)||G.city>=0)?'y':'n',k=>{if(k==='y'){p.en-=2;G.tf.sword=true}next()})})}
/* madness dice are thrown and set aside; a die frozen by another monster stays as it is */
function boxDice(p,nd){if(G.evoOn&&hasE(p,215)){G.dice.push({f:FACES[rnd(6)],k:true,x:true,once:true});cov('evo:215')}const m=Math.min(p.tok.mad||0,nd);for(let k=0;k<m;k++){G.dice[k].md=true;G.dice[k].k=true;cov('mad:die')}
  if(G.ice&&G.ice.o!==p.i&&nd>m){Object.assign(G.dice[nd-1],{f:G.ice.f,k:true,fz:true});cov('evo:15:other');lg(p.i,`One die of ${mname(p)} is still frozen: ${fname(G.ice.f)}.`)}}
function boxDie(p){let n=has(p,'w_dread');if(G.tf.lasso&&p.i===G.active)n--;if(G.evoOn&&hasE(p,306)){n++;cov('evo:306')}if(n)cov('wick:dread');if(G.beau&&G.beau.h===p.i&&G.beau.o===p.i){n++;cov('evo:131:die')}if(gifted(p,111)){n--;cov('evo:111')}if(G.stomp>=0&&G.stomp!==p.i)n--;return n}

/* ---- between the last roll and the results ---- */
const FLIP={'1':'3','3':'1','2':'H',H:'2',C:'E',E:'C',C2:'E2',E2:'C2'};
const flipped=D=>D.map(d=>FLIP[d.f]&&!d.fz?Object.assign({},d,{f:FLIP[d.f]}):d);
function boxPre(r,Q){if(hasE(r,78))Q.push(next=>{const F=flipped(G.dice);ask(r.i,evoName(78),'Flip all your dice?',[{k:'n',l:'Keep them',d:scoreDice(r,G.dice).text},{k:'y',l:'Flip them all',d:scoreDice(r,F).text}],()=>evalDice(r,F)>evalDice(r,G.dice)?'y':'n',k=>{if(k==='y'){G.dice=F;G.rollId++;cov('evo:78');lg(r.i,`${mname(r)} flips all its dice.`)}next()})})}
function boxMeddle(q,r,Q){const hold=(e,when,text,rec,go)=>{if(inHand(q,e)>=0&&when())Q.push(next=>{if(!q.alive||inHand(q,e)<0||!when()){next();return}ask(q.i,evoName(e),text,[{k:'y',l:'Play it'},{k:'n',l:'Keep it'}],rec,k=>{if(k==='y'){playHand(q,e);go()}next()})})};
  hold(211,()=>inCity(r.i),`${mname(r)} is in the city. Chase it out before its dice count?`,()=>counts().C>=2?'y':'n',()=>{leaveCity(r,'yield');G.tf.noClaw=true});
  hold(212,()=>counts().C>0,`${mname(r)} rolled claws. Turn them on itself?`,()=>counts().C>=2?'y':'n',()=>{G.tf.selfharm=true});
  if(inHand(q,91)>=0)Q.push(next=>{if(!q.alive||inHand(q,91)<0){next();return}askDie(q.i,evoName(91),`Play ${evoName(91)} and reroll one of ${mname(r)}'s dice?`,d=>d.t!=='f',()=>aiMeddle(q,r),k=>{if(k>=0){const d=G.dice[k];d.f=faceOf(d);q.hand.splice(q.hand.indexOf(91),1);q.edisc.push(91);cov('evo:91');lg(q.i,`${mname(q)} loosens a screw: ${mname(r)} rerolls a die: ${fname(d.f)}.`)}next()},true)})}

/* ---- what the dice give ---- */
function boxFaces(p,c,R){const out=R.out,four=FACES.some(f=>c[f]>=4);if(G.evoOn)lateFaces(p,c,R);
  if(four&&has(p,'or_drain')){mostOf('vp',others(p)).forEach(q=>gainVP(p,loseVP(q,has(p,'or_drain'))));cov('card:or_drain');out.push('steals stars')}
  if(four&&has(p,'or_aura')){others(p).forEach(q=>hitSync(q,has(p,'or_aura'),p,'fx'));cov('card:or_aura');out.push('everyone is scorched')}
  if(!G.evoOn)return;
  if(hasE(p,132)&&R.inT&&c['1']){gainVP(p,c['1']);cov('evo:132:stars')}
  if(hasE(p,213)&&G.dice.some(d=>d.f==='FA')){gainE(p,2*hasE(p,213));cov('evo:213');out.push('the pyramids shine')}
  if(hasE(p,218)&&c.C>=2&&!p.tok.berserk&&exOn('bers'))later(next=>{if(!p.alive||p.tok.berserk){next();return}ask(p.i,evoName(218),'Start a rampage?',[{k:'y',l:'Rampage'},{k:'n',l:'Not now'}],()=>p.hp>=5?'y':'n',k=>{if(k==='y'){goWild(p);cov('evo:218')}next()})});
  if(hasE(p,206)&&four){gainVP(p,hasE(p,206));cov('evo:206');out.push('a wonder of the world')}
  if(hasE(p,194)&&four)later(next=>{if(!p.alive){next();return}ask(p.i,evoName(194),'Gain 1 energy or 1 heart?',[{k:'e',l:'1 energy'},{k:'h',l:'1 heart'}],()=>p.hp<=6?'h':'e',k=>{if(k==='h')heal(p,1);else gainE(p,1);cov('evo:194');next()},{nocancel:true})});
  if(hasE(p,184)&&c['1']>=3)later(next=>seq(others(p),(q,nx)=>{if(!q.alive){nx();return}const go=k=>{cov('evo:184');if(k==='e'){loseE(q,1);gainE(p,1);nx()}else{hitSync(q,2,p,'fx');flushHits(()=>{deaths();nx()})}};if(q.en<1){go('h');return}
    ask(q.i,evoName(184),`Give ${mname(p)} 1 energy, or lose 2 hearts?`,[{k:'e',l:'Give 1 energy'},{k:'h',l:'Lose 2 hearts'}],()=>'e',go,{nocancel:true})},next));
  const all=(n,k)=>{others(p).forEach(q=>hitSync(q,n,p,'fx'));cov('evo:'+k);out.push(evoName(k).toLowerCase())};
  if(hasE(p,132)&&R.inT&&c['1']>=6){G.winner='P'+(p.i+1);G.winText=`${evoName(132)}: ${mname(p)} rolls six 1s in the city and wins!`;G.phase='over';coWin();cov('evo:132');lg(p.i,G.winText);return}
  if(hasE(p,75)&&FACES.every(f=>c[f])){out.push(gainVP(p,2)+'★ perfect balance');if(!R.bug)G.tf.balance=true;cov('evo:75')}
  if(hasE(p,77)&&c.H>=3){out.push(gainVP(p,c.H-2)+'★ belly rub');cov('evo:77')}
  if(c['1']>=3){if(hasE(p,121)){others(p).forEach(q=>tokGive(q,'mad',1));cov('evo:121');out.push('madness for everyone')}if(hasE(p,171)){gainVP(p,1);heal(p,1);gainE(p,1);cov('evo:171');out.push('the crowd cheers')}if(hasE(p,138))all(hasE(p,138),138)}
  if(hasE(p,222)&&c.H>=2)later(next=>{const o=[];others(p).forEach(q=>{if(exOn('mask')&&p.maskAt===q.i)o.push({k:'m'+q.i,l:`Take your mask back from ${mname(q)}`});if(q.vp-maskStars(q)>0)o.push({k:'s'+q.i,l:`${mname(q)} loses 1 star`})});if(!p.alive||!o.length){next();return}
    ask(p.i,evoName(222),'Pick one.',o,()=>(o.find(x=>x.k[0]==='m')||o.slice().sort((a,b)=>P(+b.k.slice(1)).vp-P(+a.k.slice(1)).vp)[0]).k,k=>{const q=P(+k.slice(1));if(k[0]==='m')maskMove(q,p,p);else loseVP(q,1);cov('evo:222');next()},{nocancel:true})});
  if(hasE(p,164)&&!G.dice.some(d=>d.f==='H')){heal(p,1);cov('evo:164')}
  if(hasE(p,141)&&c.C===1)all(hasE(p,141),141);
  if(hasE(p,147)&&c.E===1){gainE(p,2);cov('evo:147')}
  if(hasE(p,148)&&c.H===1){const t=mostOf('vp',others(p))[0];if(t){loseVP(t,1);cov('evo:148')}}
  if(hasE(p,118)&&c.H>=3){others(p).filter(q=>inCity(q.i)).forEach(q=>hitSync(q,1,p,'fx'));cov('evo:118')}}
/* claws added to the roll; n = claws on the dice */
/* the snake pays the Tomb Warden, once a turn */
function tombCheck(){const p=cur();if(!G.evoOn||G.tf.tomb||!G.dice.some(d=>d.f==='FS'))return;others(p).forEach(q=>{if(hasE(q,217)&&p.en>0){G.tf.tomb=true;loseE(p,1);gainE(q,1);cov('evo:217')}})}
function boxClaws(p,n){let a=G.tf.saw||0;G.tf.saw=0;if(hasE(p,187)&&p.tok.scythe){a+=p.tok.scythe;cov('evo:187')}if(G.tf.sword){G.tf.sword=false;if(n>0){a++;gainE(p,n);cov('evo:97')}}if(n>0&&p.form==='a'&&hasE(p,158)){a++;cov('evo:158')}if(n>1&&has(p,'w_barb')){a+=has(p,'w_barb');cov('wick:barb')}
  if(n>3&&hasE(p,177)){gainVP(p,1);cov('evo:177')}
  if(hasE(p,205)&&inCity(p.i)){a+=hasE(p,205);cov('evo:205')}return a}
function boxWound(p,R,post){if(!G.evoOn)return;const W=R.hurt.filter(q=>q.alive);lateWound(p,R);
  if(hasE(p,225)&&R.c.C>=3)W.forEach(q=>{q.tok.pinch=1;cov('evo:225')});
  if(R.hurt.length>1&&hasE(p,104)){gainVP(p,1);cov('evo:104')}
  if(hasE(p,124))W.forEach(q=>{tokGive(q,'mad',1);cov('evo:124')});
  /* gift cards: from the hand of their owner, or on from a monster that has one in front of it */
  [...p.hand.map(e=>[e,1]),...p.evo.map(e=>[e,0])].filter(([e])=>EVO[e].t==='G').forEach(([e,own])=>post.push(nx=>{const o=ownerOf(e),T=W.filter(q=>q.alive&&q!==o);if(!T.length||!(own?p.hand:p.evo).includes(e)){nx();return}
    ask(p.i,'Hand over a gift?',`${evoName(e)}: ${evoText(e).replace('GIFT. ','')}`,[...T.map(q=>({k:String(q.i),l:'Give it to '+mname(q)})),{k:'n',l:own?'Keep it in hand':'Keep it'}],()=>String(T.slice().sort((a,b)=>b.vp-a.vp)[0].i),k=>{if(k==='n'){nx();return}
      const L=own?p.hand:p.evo;L.splice(L.indexOf(e),1);P(+k).evo.push(e);cov('evo:'+e);cov('gift:give');lg(p.i,`${mname(p)} hands ${mname(P(+k))} a gift: ${evoName(e)}.`);if(hasE(p,108)){gainE(p,2);cov('evo:108')}nx()})}))}

/* ---- losing hearts ---- */
const goBeast=q=>{if(!G.evoOn||q.form!=='b')return;q.form='a';cov('form:a');lg(q.i,`${mname(q)} drops to all fours.`);if(hasE(q,156)){gainVP(q,1);cov('evo:156:form')}};
const goWild=q=>{q.tok.berserk=true;fx(q.i,'RAMPAGE!','hurt')};
const playHand=(q,e)=>{q.hand.splice(q.hand.indexOf(e),1);evoDisc(q,e);cov('evo:'+e);lg(q.i,`${mname(q)} plays ${evoName(e)}.`)};
/* reactions: each returns the hearts that are still to be lost */
const BOXRX={candy:(q,a,src)=>{q.hand.splice(q.hand.indexOf(188),1);src.hand.push(188);cov('evo:188:give');lg(q.i,`${mname(q)} hands ${mname(src)} a ${evoName(188)} instead of bleeding.`);return 0},
  s226:q=>{playHand(q,226);heal(q,1);return 0},
  s95:q=>{playHand(q,95);G.tf.safe[q.i]=true;return 0},s174:q=>{playHand(q,174);G.tf.safe[q.i]=true;return 0},
  shell:q=>{playHand(q,154);G.tf.safe[q.i]=true;goBeast(q);goWild(q);return 1},
  dream:q=>{playHand(q,127);others(q).forEach(r=>hitSync(r,2,q,'fx'));return 0},
  eld:(q,a)=>{if(inHand(q,128)>=0&&!(G.tf.naga&&G.tf.naga[q.i]))playHand(q,128);(G.tf.naga=G.tf.naga||{})[q.i]=1;const n=Math.min(a,q.en);q.en-=n;q.tok.naga=1;q.hp=Math.min(12,q.hp+n);fx(q.i,'+'+n+'♥','heal');cov('evo:128');return a-n},
  elec:(q,a)=>{q.en--;fx(q.i,'sparks!','heal');cov('card:or_elec');return a-1},
  leap:(q,a)=>{q.en--;(G.tf.leap=G.tf.leap||{})[q.i]=1;fx(q.i,'leap!','heal');cov('card:gf_leap');return a-1}};
function boxRx(q,a,src,kind,o){if(has(q,'or_elec')&&q.en>=1)o.push({k:'elec',l:'Spark Plates (pay 1 ⚡)',d:'Lose 1 heart less.'});if(has(q,'gf_leap')&&q.en>=1&&!(G.tf.leap&&G.tf.leap[q.i]))o.push({k:'leap',l:'Leap (pay 1 ⚡)',d:'Lose 1 heart less.'});if(!G.evoOn)return;lateRx(q,a,src,kind,o);
  if(kind==='claw'&&src&&src.i!==q.i&&inHand(q,188)>=0)o.push({k:'candy',l:`Play ${evoName(188)}`,d:'Lose no hearts from this hit; the attacker takes the card.'});
  if(src&&src.i!==q.i&&inHand(q,226)>=0)o.push({k:'s226',l:`Play ${evoName(226)}`,d:'Lose nothing from this hit and gain 1 heart.'});
  [95,174].forEach(e=>{if(inHand(q,e)>=0)o.push({k:'s'+e,l:`Play ${evoName(e)}`,d:'No hearts lost this turn.'})});
  if(inHand(q,154)>=0&&q.form==='b'&&a>1)o.push({k:'shell',l:`Play ${evoName(154)}`,d:'Lose only 1 heart this turn, then rampage on all fours.'});
  if(inHand(q,127)>=0&&inCity(q.i)&&(q.hp-a===1||q.hp-a===2))o.push({k:'dream',l:`Play ${evoName(127)}`,d:'Lose nothing. Everyone else loses 2 hearts.'});
  if((inHand(q,128)>=0||G.tf.naga&&G.tf.naga[q.i])&&q.en>=1)o.push({k:'eld',l:`Pay ${Math.min(a,q.en)} energy: gain hearts instead`,d:evoName(128)})}
function boxLost(q,src,lost,kind){lateLost(q,src,lost,kind);if(hasE(q,165)){loseVP(src,1);cov('evo:165')}if(has(q,'gf_mirror')&&kind!=='mir'){cov('card:gf_mirror');applyLoss(src,has(q,'gf_mirror'),q,'mir',null)}
  if(kind!=='claw')return;
  if(has(q,'lt_swap'))later(next=>{if(!q.alive||q.hp<2||!src.alive){next();return}ask(q.i,CARDS.lt_swap.n,`Lose 1 more heart to make ${mname(src)} lose 1 heart?`,[{k:'y',l:'Trade blows'},{k:'n',l:'No'}],()=>src.hp<=1||q.hp>=7?'y':'n',k=>{if(k==='y'){cov('card:lt_swap');q.hp--;fx(q.i,'-1♥','hurt');hitSync(src,1,q,'fx');flushHits(()=>{deaths();next()})}else next()})});
  if(hasE(src,85)){loseVP(q,1);cov('evo:85')}if(hasE(q,135)&&inCity(q.i)){gainE(q,1);cov('evo:135')}
  if(G.beau&&G.beau.h===q.i){G.beau.h=src.i;cov('beau:move');lg(src.i,`${mname(src)} takes the Darling from ${mname(q)}.`)}}
function drill(src,q,cb){const go=k=>{if(k==='p'){loseE(q,1);gainE(src,1);cb(0)}else cb(1);cov('evo:93')};if(q.en<1){go('t');return}
  ask(q.i,evoName(93),`${mname(src)} drills: give it 1 energy, or lose 1 extra heart?`,[{k:'p',l:'Give 1 energy'},{k:'t',l:'Lose 1 extra heart'}],()=>q.en>=3||q.hp<=5?'p':'t',go)}
function boxBite(res){res.forEach(r=>{const s=r.it.src;if(s&&s!==r.q&&r.it.kind==='claw'&&r.lost>0&&s.alive&&has(s,'w_under')&&r.q.vp>s.vp){const d=loseVP(r.q,1);if(d){gainVP(s,d);cov('wick:under')}}});
  const S=new Set(res.filter(r=>r.lost>0&&r.it.src&&r.it.src!==r.q).map(r=>r.it.src));S.forEach(s=>{if(s.alive&&s.hp>0&&has(s,'gf_bite')){heal(s,has(s,'gf_bite'));cov('card:gf_bite')}})}

/* ---- the city ---- */
/* City Tours: the monster that leaves picks who takes its place */
function guideStep(q,p,next){const L=has(q,'lt_guide')&&q.alive?others(q).filter(x=>x!==p&&!inCity(x.i)):[];if(!L.length){next();return}
  ask(q.i,CARDS.lt_guide.n,'Who takes your place in the city?',[...L.map(x=>({k:String(x.i),l:`${mname(x)} (${x.hp} ♥)`})),{k:'n',l:'The attacker'}],()=>String(L.slice().sort((a,b)=>a.hp-b.hp)[0].i),k=>{if(k!=='n'){const x=P(+k);cov('card:lt_guide');if(G.city===-1)enterCity(x,'is shown');else if(G.bayOn&&G.bay===-1)enterBay(x)}next()})}
function boxYield(q,p){if(G.evoOn)lateYield(q);if(has(q,'or_jag')){gainE(q,1);(G.tf.jag=G.tf.jag||[]).push(q.i)}if(has(q,'gf_swap'))(G.tf.swap=G.tf.swap||[]).push(q.i);if(hasE(p,175)){loseVP(q,1);cov('evo:175')}}
function moveCard(a,b,id){const k=base(id);a.cards.splice(a.cards.indexOf(id),1);if(['smoke','cell'].includes(k)){b.tok[k]=a.tok[k]}if(k==='mimic'&&a.tok.mim)b.tok.mim=a.tok.mim;onLoseCard(a,id);b.cards.push(id)}
function boxEnter(p){lateAnchor(p);if(has(p,'w_defend')){others(p).forEach(q=>loseVP(q,1));cov('wick:defend')}
  const S=G.tf.swap||[];G.tf.swap=[];S.forEach(j=>later(next=>{const q=P(j),L=p.cards.filter(c=>CARDS[base(c)].t!=='W');if(!q.alive||!p.alive||!L.length||!rawCount(q,'gf_swap')){next();return}
    ask(j,CARDS.gf_swap.n,`${mname(p)} took your place. Swap this card for one of its cards?`,[...L.map(c=>({k:c,l:'Take '+CN(c),d:CARDS[base(c)].x})),{k:'n',l:'No'}],()=>{const b=L.slice().sort((x,y)=>cardKeepValue(q,y)-cardKeepValue(q,x))[0];return cardKeepValue(q,b)>2?b:'n'},k=>{if(k!=='n'){moveCard(p,q,k);moveCard(q,p,'gf_swap');cov('card:gf_swap');lg(j,`${mname(q)} swaps ${CN('gf_swap')} for ${CN(k)}.`)}next()})}));
  if(!G.evoOn)return;
  if(hasE(p,84)){heal(p,1);cov('evo:84')}if(hasE(p,197)){heal(p,1);cov('evo:197')}
  if(p.edisc.includes(91)){p.edisc.splice(p.edisc.indexOf(91),1);p.hand.push(91);cov('evo:91:back')}
  [82,72].forEach(e=>{if(inHand(p,e)>=0)later(next=>{if(inHand(p,e)<0||!inCity(p.i)||!p.alive){next();return}
    const T=others(p).filter(q=>e===82||!inCity(q.i));ask(p.i,evoName(e),evoText(e),[{k:'y',l:'Play it'},{k:'n',l:'Keep it'}],()=>e===82||p.hp<=6||T.some(q=>q.hp<=2)?'y':'n',k=>{if(k!=='y'){next();return}playHand(p,e);
      hitAll(T.map(q=>({q,a:2,src:p,kind:'fx'})),()=>{if(e===72){gainE(p,1);leaveCity(p,'run');lg(p.i,`${mname(p)} rolls out of the city again.`)}deaths();next()})})})})}

/* ---- challenges (masks) ---- */
function chDraw(){if(!G.chDeck.length){G.chDeck=shuffle(G.chDisc);G.chDisc=[]}return G.chDeck.pop()}
const CHTXT={e:n=>'+'+n+' ⚡',h:n=>'+'+n+' ♥',v:n=>'+'+n+' ★',foe:n=>`the rival loses ${n} ♥`,hurt:n=>`a monster you pick in the challenge loses ${n} ♥`,claim:()=>'you take the mask, if one is lost',steal:()=>'you take the reward of the monster you help',
  dbl:()=>"twice what your helper's card gives it",copy:()=>"what the rival's card gives",free:()=>'a card for sale, free',mask:()=>'a mask from the monster with the most'};
const gainText=r=>Object.entries(r).map(([k,n])=>CHTXT[k](n)).join(' and ')||'no extra reward';
const CHRULE='A challenge: the higher card wins, the winner takes a mask worth 2 ★.';
const chText=p=>{const c=CHAL[p.ch];return `${CHRULE} Your card: ${c.n}, strength ${c.s}. If you win: ${gainText(c.r)}.`};
/* pay reward r to w. ctx: the rival, the helper of w's side, everybody involved, and whether the rival showed its card */
function chPay(w,r,ctx,done){if(!w.alive){done();return}if(r.v)gainVP(w,r.v);if(r.h)heal(w,r.h);if(r.e)gainE(w,r.e);const {foe,ally}=ctx;
  const hit=(q,n)=>hitAll([{q,a:n,src:w,kind:'fx'}],()=>{deaths();done()});
  const pickOne=(title,text,T,rec,go)=>T.length===1?go(T[0]):ask(w.i,title,text,T.map(q=>({k:String(q.i),l:mname(q)})),()=>String(rec.i),k=>go(P(+k)),{nocancel:true});
  if(r.foe){hit(foe,r.foe);return}
  if(r.hurt){const T=ctx.in.filter(x=>x!==w&&x.alive);if(!T.length){done();return}pickOne('Who loses hearts?',`One monster in the challenge loses ${r.hurt} ♥.`,T,T.includes(foe)?foe:T[0],q=>hit(q,r.hurt));return}
  if(r.dbl){const a=ally?CHAL[ally.ch].a:null;if(!a){done();return}chPay(w,a,ctx,()=>chPay(w,a,ctx,done));return}
  if(r.copy){const x=ctx.seen?CHAL[foe.ch].r:{};chPay(w,x.copy?{}:x,ctx,done);return}
  if(r.free){const L=G.market.filter(Boolean);if(!L.length){done();return}ask(w.i,'A free card','Take one card for sale.',L.map(c=>({k:c,l:CN(c),d:CARDS[base(c)].x})),()=>L.slice().sort((a,b)=>cardValue(w,b)-cardValue(w,a))[0],c=>{G.market[G.market.indexOf(c)]=null;refill();lg(w.i,`${mname(w)} takes ${CN(c)} for free.`);acquire(w,c,false,done)},{nocancel:true});return}
  if(r.mask){const T=others(w).filter(x=>x.mk>0);if(!T.length){done();return}const m=Math.max(...T.map(x=>x.mk)),M=T.filter(x=>x.mk===m);pickOne('Take a mask','From whom?',M,M.includes(foe)?foe:M[0],x=>{maskMove(x,w);done()});return}
  done()}
function challengeStep(p,R,done){if(!exOn('mask')||R.inT||!p.alive||p.hp<=0){done();return}
  const L=R.stay.filter(q=>q.hp>0&&inCity(q.i));if(!L.length||G.bayOn&&!(L.length===2&&G.city>=0&&G.bay>=0)){done();return}
  ask(p.i,'Challenge a monster?',`${L.map(mname).join(' and ')} stayed in the city. ${chText(p)}`,[...L.map(q=>({k:String(q.i),l:'Challenge '+mname(q)})),{k:'n',l:'No'}],()=>CHAL[p.ch].s>=4?String(L.slice().sort((a,b)=>b.vp-a.vp)[0].i):'n',k=>{if(k==='n'){done();return}
    const q=P(+k),ally={};cov('challenge');lg(p.i,`${mname(p)} challenges ${mname(q)}!`);
    /* the caller may ask for help; the others say if they would; the caller picks one */
    const help=(c,foe,next)=>{const T=others(p).filter(x=>x!==q&&!Object.values(ally).includes(x));if(!T.length){next();return}
      ask(c.i,'Call for help?',`One other monster may add its card to yours. ${chText(c)}`,[{k:'y',l:'Call for help'},{k:'n',l:'Fight alone'}],()=>CHAL[c.ch].s<=4?'y':'n',a=>{if(a==='n'){next();return}const V=[];
        seq(T,(x,nx)=>{const h=CHAL[x.ch];ask(x.i,`Help ${mname(c)}?`,`${CHRULE} ${mname(c)} fights ${mname(foe)}. Your card adds ${h.b}. If ${mname(c)} wins: ${gainText(h.a)}.`,[{k:'y',l:'Help'},{k:'n',l:'Stay out'}],()=>c.vp<=foe.vp?'y':'n',b=>{if(b==='y')V.push(x);nx()})},
          ()=>{if(!V.length){next();return}ask(c.i,'Who helps you?','Pick one.',V.map(x=>({k:String(x.i),l:mname(x)})),()=>String(V[0].i),b=>{ally[c.i]=P(+b);cov('challenge:ally');lg(+b,`${mname(P(+b))} helps ${mname(c)}.`);next()})})})};
    const show=(c,foe,cb)=>ask(c.i,'Show your card?',`${chText(c)} If both cards are shown, the loser gives up a mask. If you hide yours, you lose no mask.`,[{k:'y',l:'Show it'},{k:'n',l:'Keep it hidden'}],()=>CHAL[c.ch].s+(ally[c.i]?2:0)>=3?'y':'n',a=>cb(a==='y'));
    const tot=c=>CHAL[c.ch].s+(ally[c.i]?CHAL[ally[c.i].ch].b:0);
    const redraw=x=>{G.chDisc.push(x.ch);x.ch=chDraw()};
    const fresh=(c,foe,shown,both,next)=>{if(!shown||inHand(c,221)<0){next();return}ask(c.i,evoName(221),`Your side has ${tot(c)}${both?`, ${mname(foe)} has ${tot(foe)}`:''}. New cards for you${ally[c.i]?' and your helper':''}?`,[{k:'y',l:'Play it'},{k:'n',l:'Keep the cards'}],()=>both&&tot(c)<tot(foe)+(c===p?1:0)?'y':'n',k=>{if(k==='y'){playHand(c,221);redraw(c);if(ally[c.i])redraw(ally[c.i])}next()})};
    help(p,q,()=>help(q,p,()=>show(p,q,a=>show(q,p,b=>fresh(p,q,a,a&&b,()=>fresh(q,p,b,a&&b,()=>{
      const sp=tot(p),sq=tot(q);let w=null,l=null;if(a&&b)w=sp>sq?p:q;else if(a)w=p;else if(b)w=q;
      const end=()=>{[p,q,...Object.values(ally)].forEach(redraw);done()};
      if(!w){cov('challenge:none');lg(p.i,'Nobody shows a card: the challenge ends without a winner.');end();return}
      l=w===p?q:p;lg(w.i,a&&b?`${mname(w)} wins the challenge, ${w===p?sp:sq} to ${w===p?sq:sp}.`:`${mname(w)} wins: ${mname(l)} keeps its card hidden.`);cov('challenge:'+(w===p?'won':'held'));
      const h=ally[w.i],ha=h?CHAL[h.ch].a:{},r=CHAL[w.ch].r,ctx={foe:l,ally:h,seen:a&&b,in:[p,q,...Object.values(ally)]};
      if(a&&b)maskMove(l,ha.claim?h:w);R.out.push(`${mname(w)} wins the challenge`);
      if(w===p){leaveCity(q,'yield');R.yielders.push(q);fx(q.i,'YIELD','star')}
      if(ha.steal)chPay(h,r,Object.assign({},ctx,{ally:null}),end);else chPay(w,r,ctx,()=>h?chPay(h,ha,ctx,end):end())}))))))})}

/* ---- knocked out ---- */
function mirrorCheck(){if(!G.evoOn)return;for(const p of G.pl)if(p.alive&&p.tok.icy&&!G.pl.some(q=>q.alive&&q.evo.includes(p.tok.icy.e))){cov('evo:18:gone');lg(p.i,`${mname(p)}'s ${evoName(18)} has nothing left to copy and is discarded.`);if(p.evo.includes(18))dropEvo(p,18);else delete p.tok.icy}}
function dropTiles(q){if(q.cards.some(c=>CARDS[base(c)].t==='W')){q.cards=q.cards.filter(c=>CARDS[base(c)].t!=='W');cov('wick:drop')}}
function dropToy(q){if(!q.tok.toy)return;G.limbo.splice(G.limbo.indexOf(q.tok.toy),1);G.disc.push(q.tok.toy);delete q.tok.toy}
const killerOf=q=>{const k=G.tf.by?G.tf.by[q.i]:-1;return k>=0&&P(k).alive&&P(k).hp>0?P(k):null};
/* cards that keep a monster in the game at 0 hearts; true = saved */
function boxSave(q){if(lateSave(q))return true;if(G.evoOn){const s=[q,...others(q)].find(x=>x.alive&&inHand(x,214)>=0&&!x.tok.soulHold&&(x===q||x.hp>0));if(s){playHand(s,214);const d=loseVP(q,4);q.hp=Math.min(4,maxhp(q));gainVP(s,4);fx(q.i,'SAVED!','heal');lg(q.i,`${mname(s)} leads ${mname(q)} back: 4 hearts${d?`, ${d} stars fewer`:''}.`);return true}}
  if(has(q,'gf_undead')&&!q.und){q.und=1;q.vp=maskStars(q);leaveCity(q,'ko');q.hp=maxhp(q);cov('card:gf_undead');fx(q.i,'UNDEAD!','heal');lg(q.i,`${mname(q)} climbs out of its grave: ${q.hp} hearts, no stars, and heart dice do nothing for it any more.`);return true}
  if(G.evoOn&&q.hand.includes(201)){playHand(q,201);leaveCity(q,'ko');q.hp=Math.min(4,maxhp(q));fx(q.i,'RESCUED!','heal');return true}
  if(G.evoOn&&q.hand.includes(126)){playHand(q,126);q.hp=2;const n=others(q).reduce((a,r)=>{const c=r.cult;r.cult=0;return a+c},0);q.cult+=n;fx(q.i,'DREAMING','heal');lg(q.i,`${mname(q)} is not dead: 2 hearts${n?`, and it steals ${plu(n,'cultist')}`:''}.`);return true}
  const k=killerOf(q);if(has(q,'gf_pal')&&!q.tok.pal&&k){q.tok.pal=1;q.hp=Math.min(10,maxhp(q));q.vp=maskStars(q);(G.pals=G.pals||[]).push({a:q.i,k:k.i});cov('card:gf_pal');fx(q.i,'SIDEKICK!','heal');lg(q.i,`${mname(q)} becomes the sidekick of ${mname(k)}: 10 hearts, no stars, and they win or fall together.`);return true}
  return false}
function boxOut(q){const k=killerOf(q);
  if(G.evoOn&&q.vp>=2)others(q).forEach(x=>{if(x.hp>0&&inHand(x,216)>=0){playHand(x,216);gainVP(x,Math.floor(q.vp/2))}});
  if(k&&hasE(k,187))k.tok.scythe=(k.tok.scythe||0)+1;
  if(exOn('mask')&&q.mk){if(k)while(q.mk>0)maskMove(q,k);q.mk=0}
  if(G.beau){if(G.beau.o===q.i)G.beau=null;else if(G.beau.h===q.i)G.beau.h=G.beau.o}
  dropToy(q);if(G.ice&&G.ice.o===q.i)G.ice=null;if(G.stomp===q.i)G.stomp=-1;
  if(G.evoOn){q.evo=q.evo.filter(e=>{const o=EVO[e].t==='G'?ownerOf(e):null;if(!o||o===q)return true;o.edisc.push(e);return false});
    G.pl.forEach(r=>{if(r!==q)r.evo=r.evo.filter(e=>{if(EVO[e].t!=='G'||ownerOf(e)!==q)return true;q.edisc.push(e);cov('gift:gone');return false})})}
  (G.pals||[]).forEach(x=>{if(x.k===q.i&&P(x.a).alive&&!P(x.a).tok.fallen){const s=P(x.a);s.tok.fallen=1;s.hp=0;cov('pal:fall');lg(s.i,`${mname(s)} falls with ${mname(q)}.`)}});G.pals=(G.pals||[]).filter(x=>x.k!==q.i&&x.a!==q.i)}
/* a sidekick and its partner win together; the person at the table is named first */
const palOf=i=>{const x=(G.pals||[]).find(x=>x.a===i||x.k===i);return x?(x.a===i?x.k:x.a):-1};
function coWin(){pairWin();if(G.winner==='draw')return;const w=+String(G.winner).slice(1)-1,own=+String(G.co||'').slice(1)-1,F=alive().filter(p=>p.i!==w&&p.i!==own&&has(p,'gf_secret')&&(p.tok.ally===w||p.tok.ally===own));if(!F.length)return;
  cov('card:gf_secret:win');G.winText+=` ${F.map(mname).join(' and ')} had secretly chosen ${F.length>1?'the winner':mname(P(F[0].tok.ally))} and win${F.length>1?'':'s'} too.`;const me=F.find(p=>p.human);if(me&&!P(w).human)[G.winner,G.co]=['P'+(me.i+1),G.winner];else if(!G.co)G.co='P'+(F[0].i+1)}
function pairWin(){const w=+String(G.winner).slice(1)-1,o=palOf(w);if(G.winner==='draw'||o<0||!P(o).alive)return;G.co='P'+(o+1);G.winText+=` ${mname(P(o))} wins with it.`;cov('pal:win');if(P(o).human&&!P(w).human)[G.winner,G.co]=[G.co,G.winner]}
function palsWin(a){if(a.length!==2||palOf(a[0].i)!==a[1].i)return false;G.winner='P'+(a[0].i+1);G.winText=`Last standing: ${mname(a[0])} and its partner.`;G.phase='over';coWin();lg(-1,G.winText);return true}

/* ---- buying ---- */
/* Sales Pitch: another monster changes what p buys. Returns true when it takes over */
function salesPitch(p,k,done){if(!G.evoOn)return false;const id=G.market[k],H=others(p).filter(q=>inHand(q,73)>=0),alt=()=>G.market.map((_,j)=>j).filter(j=>j!==k&&canBuy(p,j));if(!H.length||!alt().length)return false;let hit=false;
  seq(H,(q,next)=>{if(hit||inHand(q,73)<0){next();return}ask(q.i,evoName(73),`${mname(p)} wants to buy ${CN(id)}. Make it buy another card?`,[...alt().map(j=>({k:String(j),l:'Make it buy '+CN(G.market[j]),d:CARDS[base(G.market[j])].x})),{k:'n',l:'No'}],
      ()=>{const b=alt().sort((x,y)=>cardValue(p,G.market[x])-cardValue(p,G.market[y]))[0];return cardValue(p,id)-cardValue(p,G.market[b])>=3?String(b):'n'},a=>{if(a==='n'){next();return}
        hit=true;playHand(q,73);(G.tf.noBuy=G.tf.noBuy||[]).push(id);lg(p.i,`${mname(p)} must buy ${CN(G.market[+a])} instead.`);buyCore(p,+a,done,true)})},()=>{if(!hit)buyCore(p,k,done,true)});return true}
function toyPick(p,done){if(!G.market.length||p.tok.toy){done();return}ask(p.i,evoName(163),'Put one card for sale aside: only you can buy it.',G.market.map(c=>({k:c,l:`${CN(c)} (${CARDS[base(c)].c} ⚡)`,d:CARDS[base(c)].x})),()=>G.market.slice().sort((a,b)=>cardValue(p,b)+costOf(p,b)-cardValue(p,a)-costOf(p,a))[0],
  c=>{G.market[G.market.indexOf(c)]=null;G.limbo=(G.limbo||[]).concat([c]);p.tok.toy=c;refill();lg(p.i,`${mname(p)} keeps ${CN(c)} for itself.`);done()})}

/* ---- playing a secret power ---- */
function boxUsable(p,e){const t=G.tf;switch(e){case 87:return !!(t.hpGot&&t.hpGot[p.i]);case 94:return !!(t.enGot&&t.enGot[p.i]);case 153:case 154:return p.form==='b';case 157:return p.form==='a'&&(t.lost[p.i]||0)>0;case 163:return G.market.length>0;case 241:case 245:case 254:case 262:case 268:case 277:case 282:case 284:case 287:case 295:return lateUsable(p,e);case 227:return G.phase==='roll'&&p===cur()&&!G.dice.some(d=>d.f==='C'||d.f==='C2');case 166:return others(p).some(q=>q.vp>p.vp);case 198:return G.phase==='buy'&&t.boughtKeep===p.i;case 211:case 212:case 214:case 216:return false}}
/* returns true when it calls done itself */
function boxPlay(p,e,done){const E=EVO[e],oth=others(p),F=E.fx;
  if(F){if(F.h)heal(p,F.h);if(F.e)gainE(p,F.e);if(F.v>0)gainVP(p,F.v);if(F.v<0)loseVP(p,-F.v);oth.forEach(q=>{if(F.oe)gainE(q,F.oe);if(F.ov)loseVP(q,-F.ov)});return false}
  if(E.plus){G.tf.plus=(G.tf.plus||0)+E.plus;return false}
  if(e>230&&e<310)return latePlay(p,e,done);
  switch(e){
    case 81:G.tf.tide=true;break;
    case 183:hitAll(oth.filter(q=>q.vp>=12).map(q=>({q,a:2,src:p,kind:'fx'})),()=>{deaths();done()});return true;
    case 186:seq(oth,(q,next)=>{const o=[];if(q.en>0)o.push({k:'e',l:'Give 1 energy'});if(q.vp-maskStars(q)>0)o.push({k:'v',l:'Give 1 star'});if(q.hp>0)o.push({k:'h',l:'Give 1 heart'});if(!o.length){next();return}
      ask(q.i,E.n,`${mname(p)} wants 1 heart, star or energy from you.`,o,()=>q.en>0?'e':q.hp>5?'h':o[0].k,k=>{if(k==='e'){loseE(q,1);gainE(p,1);next()}else if(k==='v'){gainVP(p,loseVP(q,1));next()}else{q.hp--;fx(q.i,'-1♥','hurt');heal(p,1);deaths();next()}},{nocancel:true})},done);return true;
    case 187:p.tok.scythe=1;break;
    case 196:hitAll(oth.map(q=>({q,a:2,src:p,kind:'fx'})),()=>{deaths();done()});return true;
    case 198:gainE(p,2);heal(p,2);G.tf.boughtKeep=-1;break;
    case 203:{const r=[0,1,2,3,4,5].map(()=>FACES[rnd(6)]),en=r.filter(f=>f==='E').length,h=r.filter(f=>f==='H').length;gainE(p,en);heal(p,h);
      lg(p.i,`${mname(p)} rolls ${r.map(fname).join(', ')}.`);if(en+h<2){const j=p.edisc.lastIndexOf(203);if(j>=0){p.edisc.splice(j,1);p.hand.push(203);cov('evo:203:back')}}break}
    case 87:gainVP(p,(G.tf.hpGot||{})[p.i]||0);break;
    case 94:gainE(p,(G.tf.enGot||{})[p.i]||0);break;
    case 114:gainE(p,alive().length);break;
    case 117:{const t=mostOf('hp')[0];hitAll([{q:t,a:3,src:p,kind:'fx'}],()=>{deaths();done()});return true}
    case 123:cultGain(p,2);break;
    case 131:G.beau={o:p.i,h:p.i};break;
    case 134:G.dice.push({f:'1',k:true,x:true});G.rollId++;break;
    case 143:oth.forEach(q=>{if(loseE(q,1))gainE(p,1)});break;
    case 144:ask(p.i,E.n,'Which monster loses 2 hearts?',oth.map(q=>({k:String(q.i),l:`${mname(q)} (${q.hp} ♥)`})),()=>String(oth.slice().sort((a,b)=>a.hp-b.hp||b.vp-a.vp)[0].i),k=>hitAll([{q:P(+k),a:2,src:p,kind:'fx'}],()=>{deaths();done()}));return true;
    case 146:gainVP(p,p.hp<=3?3:1);break;
    case 153:oth.forEach(q=>{if(q.tok.berserk){gainVP(p,loseVP(q,2));q.tok.berserk=false}});goWild(p);goBeast(p);break;
    case 154:applyLoss(p,1,p,'fx',null);G.tf.safe[p.i]=true;goWild(p);goBeast(p);break;
    case 155:G.tf.skip=true;heal(p,3);gainE(p,3);break;
    case 157:gainE(p,2*(G.tf.lost[p.i]||0));break;
    case 163:toyPick(p,done);return true;
    case 166:oth.forEach(q=>{if(q.vp>p.vp)G.tf.gift166=(G.tf.gift166||0)+loseVP(q,1)});gainVP(p,G.tf.gift166||0);G.tf.gift166=0;break;
    case 168:G.tf.cheer=(G.tf.cheer||0)+2;break}
  return false}

/* ---- the seven single gift cards ---- */
/* Blood Money: hearts pay like energy, never the last one */
const purse=p=>p.en+(has(p,'gf_blood')?Math.max(0,p.hp-1):0);
function payCard(p,c,go){const lo=Math.max(0,c-p.en),hi=purse(p)>p.en?Math.min(c,p.hp-1):0,pay=h=>{p.en-=c-h;if(h){p.hp-=h;fx(p.i,'-'+h+'♥','hurt');cov('card:gf_blood');lg(p.i,`${mname(p)} pays ${plu(h,'heart')} for a card.`)}go()};if(hi<1){pay(0);return}
  ask(p.i,CARDS.gf_blood.n,`The price is ${c}. How do you pay?`,Array.from({length:hi-lo+1},(_,k)=>lo+k).map(h=>({k:String(h),l:h===0?`${c} energy`:h===c?plu(c,'heart'):`${c-h} energy and ${plu(h,'heart')}`})),()=>String(lo),k=>pay(+k),{nocancel:true})}
/* Night of the Fans: 1 energy keeps everybody safe */
function hordeEnd(p,next){if(!p.alive||!has(p,'gf_horde')){next();return}const go=()=>{cov('card:gf_horde');lg(p.i,`${mname(p)} lets the fans loose: every monster loses 1 heart.`);hitAll(alive().map(q=>({q,a:1,src:p,kind:'fx'})),()=>{deaths();next()})};if(p.en<1){go();return}
  ask(p.i,CARDS.gf_horde.n,'Pay 1 energy, or every monster loses 1 heart, you too.',[{k:'y',l:'Pay 1 energy',d:'Nobody loses a heart.'},{k:'n',l:'Do not pay',d:'Every monster loses 1 heart.'}],()=>p.hp<=3||others(p).every(q=>q.hp>p.hp+2)?'y':'n',k=>{if(k==='y'){loseE(p,1);cov('card:gf_horde:pay');lg(p.i,`${mname(p)} pays 1 energy and keeps the fans at home.`);next()}else go()},{nocancel:true})}
/* Helping Claw: one more roll for a star, asked before anything else happens to the dice */
function boxTeam(r,Q){others(r).forEach(q=>{if(!has(q,'gf_team'))return;Q.push(next=>{const U=G.tf.team=G.tf.team||{};if(U[q.i]||!q.alive||!has(q,'gf_team')||r.vp-maskStars(r)<1){next();return}U[q.i]=1;
  ask(q.i,CARDS.gf_team.n,`Offer ${mname(r)} one more roll for 1 star?`,[{k:'y',l:'Offer it'},{k:'n',l:'No'}],()=>r.vp<winAt(r)-3&&!willWound(r,q)?'y':'n',k=>{if(k!=='y'){next();return}
    ask(r.i,CARDS.gf_team.n,`${mname(q)} offers you one more roll for 1 of your stars.`,[{k:'y',l:'Pay 1 star, roll again'},{k:'n',l:'No, thanks'}],()=>evalDice(r,G.dice)<3?'y':'n',a=>{if(a!=='y'){next();return}
      loseVP(r,1);gainVP(q,1);cov('card:gf_team');lg(q.i,`${mname(r)} gives ${mname(q)} 1 star for one more roll.`);G.phase='roll';G.step=1;G.rolls=1;UI.banner='One more roll: choose what you keep.';next()})})})})}
/* Best Friends */
function shareStar(p,j){const q=P(j);if(!q||!q.alive||q===p||onceUsed('share')||!has(p,'gf_share'))return;useOnce('share');gainVP(p,1);gainVP(q,1);cov('card:gf_share');lg(p.i,`${mname(p)} and ${mname(q)} gain 1 star each.`)}
/* Kind Trainer: asked at the next calm moment; its own heart does not start it again */
let COACHING=false;
function boxHealed(p){if(COACHING)return;others(p).forEach(q=>{if(!has(q,'gf_coach'))return;later(next=>{if(!q.alive||!p.alive||!has(q,'gf_coach')||p.hp>=maxhp(p)){next();return}
  const full=q.hp>=maxhp(q);ask(q.i,CARDS.gf_coach.n,`${mname(p)} gained hearts. Let it gain 1 more?`,[{k:'v',l:'Yes, and I gain 1 star'},...(full?[]:[{k:'h',l:'Yes, and I gain 1 heart'}]),{k:'n',l:'No'}],()=>p.hp<=2?'n':!full&&q.hp<=5?'h':'v',k=>{if(k==='n'){next();return}
    COACHING=true;try{heal(p,1);if(k==='v')gainVP(q,1);else heal(q,1)}finally{COACHING=false}cov('card:gf_coach');lg(q.i,`${mname(q)} trains ${mname(p)}: 1 more heart, and ${k==='v'?'a star':'a heart'} for the trainer.`);next()})})})}
/* Secret Fan Club: the choice stands on my own card only */
function pickAlly(p,done){if(!p.alive||!others(p).length){done();return}ask(p.i,CARDS.gf_secret.n,'Choose a player. If that player wins, you win too. Nobody sees your choice.',others(p).map(q=>({k:String(q.i),l:`${mname(q)} (${q.vp} ★, ${q.hp} ♥)`})),()=>String(others(p).slice().sort((a,b)=>b.vp+b.hp/2-a.vp-a.hp/2)[0].i),k=>{p.tok.ally=+k;cov('card:gf_secret');lg(p.i,`${mname(p)} secretly chooses a player.`);done()},{nocancel:true})}

/* ---- buttons on my turn ---- */
function scavList(p){return has(p,'or_scav')?G.disc.filter(c=>CARDS[base(c)].t!=='W'&&buyOK(p,c)&&purse(p)>=costOf(p,c)):[]}
function scavBuy(p,id,done){const c=costOf(p,id);payCard(p,c,()=>{G.disc.splice(G.disc.indexOf(id),1);if(p.i===G.active)G.tf.bought=true;cov('card:or_scav');lg(p.i,`${mname(p)} buys “${CN(id)}” from the discard pile.`);
  acquire(p,id,true,()=>{if(CARDS[base(id)].t==='D'){const j=G.disc.indexOf(id);if(j>=0){G.disc.splice(j,1);G.deck.unshift(id)}}done()})})}
function faceSwap(p,from,to){const d=G.dice.find(d=>d.f===from&&!d.fz&&!d.t);if(!d)return false;d.f=to;G.rollId++;return true}
function boxActions(p,add,roll,buy){lateActions(p,add,roll);
  if(buy&&has(p,'or_scav'))add('scav','Buy from the discards',!scavList(p).length,CARDS.or_scav.n);
  if(roll&&has(p,'or_two')&&G.dice.some(d=>d.f==='2'&&!d.fz))add('two','Use a 2 as a 1',false,CARDS.or_two.n);
  if(roll&&has(p,'or_bio')&&G.dice.some(d=>d.f==='H'&&!d.fz))add('bio','Use a heart as energy',false,CARDS.or_bio.n);
  if(G.evoOn&&p.human&&inHand(p,214)>=0)add('soul',p.tok.soulHold?'Ready Soul Ferry':'Hold Soul Ferry back',false,p.tok.soulHold?'it waits for your word':'it plays itself when a monster falls');
  if(buy&&G.evoOn&&p.edisc.includes(191))add('boo','Take back '+evoName(191),p.en<1,'1 ⚡');
  if(has(p,'gf_walk'))add('walk','Buy a star',p.en<3,'Moonlight Stroll, 3 ⚡');
  if(has(p,'gf_share')&&others(p).length)add('share','Share a star',onceUsed('share'),'Best Friends, once a turn');if(has(p,'gf_secret')&&p.human&&P(p.tok.ally))add('ally','Secret player: '+mname(P(p.tok.ally)),true,'if it wins, you win too');
  if(roll&&hasE(p,224))add('tiger','Double your claws',onceUsed('tiger')||p.en<3,evoName(224)+', 3 ⚡');
  if(roll&&hasE(p,161))add('tiny','Make two dice 1s',onceUsed('tiny'),evoName(161)+', once a turn');
  if(roll&&p.form==='a')add('beast','Reroll one die',onceUsed('beast'),'on all fours, once a turn');
  if(buy&&p.form)add('form',p.form==='a'?'Stand upright':'Drop to all fours',onceUsed('form')||p.en<1||!!G.tf.bought,p.form==='a'?'1 ⚡: you can buy cards again':'1 ⚡: extra reroll, no buying');
  if(buy&&p.tok.toy){const c=costOf(p,p.tok.toy);add('toy','Buy '+CN(p.tok.toy),purse(p)<c||!buyOK(p,p.tok.toy),`kept for you, ${c} ⚡`)}}
function boxAct(p,a,pickDie){const roll=G.phase==='roll',buy=G.phase==='buy';if(lateAct(p,a))return true;switch(a){
  case 'boo':if(buy&&p.en>=1&&p.edisc.includes(191)){p.en--;p.edisc.splice(p.edisc.indexOf(191),1);p.hand.push(191);cov('evo:191:back');refresh()}return true;
  case 'soul':p.tok.soulHold=!p.tok.soulHold;refresh();return true;
  case 'walk':if(has(p,'gf_walk')&&p.en>=3){p.en-=3;gainVP(p,1);cov('card:gf_walk');lg(p.i,`${mname(p)} takes a moonlight stroll (+1 star).`);refresh()}return true;
  case 'share':if(!has(p,'gf_share')||onceUsed('share'))return true;ask(p.i,CARDS.gf_share.n,'Who gains 1 star with you?',[...others(p).map(q=>({k:String(q.i),l:`${mname(q)} (${q.vp} ★)`})),{k:'n',l:'Not now'}],()=>String(others(p).slice().sort((a,b)=>a.vp-b.vp)[0].i),k=>{if(k!=='n')shareStar(p,+k);refresh()});return true;
  case 'ally':return true;
  case 'scav':{const L=buy?scavList(p):[];if(L.length)ask(p.i,CARDS.or_scav.n,'Buy a card from the discard pile.',[...L.map(c=>({k:c,l:`${CN(c)} (${costOf(p,c)} ⚡)`,d:CARDS[base(c)].x})),{k:'n',l:'None'}],()=>'n',k=>{if(k==='n')refresh();else scavBuy(p,k,()=>afterBuy(p))});return true}
  case 'two':if(roll&&has(p,'or_two')&&faceSwap(p,'2','1')){cov('card:or_two');refresh()}return true;
  case 'bio':if(roll&&has(p,'or_bio')&&faceSwap(p,'H','E')){cov('card:or_bio');refresh()}return true;
  case 'tiger':if(roll&&!onceUsed('tiger')&&hasE(p,224)&&p.en>=3){p.en-=3;useOnce('tiger');G.tf.tiger=true;cov('evo:224');lg(p.i,`${mname(p)} pays 3 energy: its claws count twice.`);refresh()}return true;
  case 'tiny':if(!roll||onceUsed('tiny')||!hasE(p,161))return true;pickDie(evoName(161)+': first die',d=>d.f!=='1',d1=>{d1.f='1';useOnce('tiny');cov('evo:161');refresh();pickDie(evoName(161)+': second die',d=>d.f!=='1',d2=>{d2.f='1';refresh()})});return true;
  case 'beast':if(!roll||onceUsed('beast')||p.form!=='a')return true;pickDie('Reroll one die',d=>!noReroll(d),d=>{d.f=faceOf(d);G.rollId++;useOnce('beast');cov('form:reroll');refresh()});return true;
  case 'form':flipForm(p);refresh();return true;
  case 'toy':{const id=p.tok.toy,c=id?costOf(p,id):0;if(!buy||!id||purse(p)<c||!buyOK(p,id))return true;payCard(p,c,()=>{delete p.tok.toy;G.limbo.splice(G.limbo.indexOf(id),1);if(p.i===G.active)G.tf.bought=true;cov('evo:163:buy');lg(p.i,`${mname(p)} buys “${CN(id)}”, the card it kept.`);
    acquire(p,id,true,()=>{if(hasE(p,163)&&p.evo.includes(163))toyPick(p,()=>afterBuy(p));else afterBuy(p)})});return true}}
  return false}
/* the form card: once per turn, before buying, 1 energy */
function flipForm(p){if(G.phase!=='buy'||!p.form||onceUsed('form')||p.en<1||G.tf.bought)return false;p.en--;useOnce('form');if(p.form==='b')goBeast(p);else{p.form='b';cov('form:b');lg(p.i,`${mname(p)} stands upright again.`)}return true}
function boxEnd(p){if(G.evoOn)lateEnd(p);if(has(p,'gf_truck')&&Object.values(G.tf.wound[p.i]||{}).some(n=>n>=3)){gainVP(p,2*has(p,'gf_truck'));cov('card:gf_truck');lg(p.i,`${mname(p)} throws a truck (+2 stars).`)}
  if(hasE(p,116)&&!inCity(p.i)){heal(p,1);cov('evo:116')}if(has(p,'w_dog')&&alive().every(q=>q.vp>=p.vp)){gainVP(p,1);cov('wick:dog')}}

/* ---- computer players ---- */
Object.assign(EVOV,{221:3,222:4,223:4,224:4,225:3,226:4,227:3,71:5,72:3,73:3,74:3,75:3,76:4,77:4,78:4,81:2,82:4,83:3,84:4,85:4,86:4,87:2,88:3,91:3,92:4,93:4,94:3,95:4,96:4,97:3,98:3,101:4,102:4,103:3,104:3,105:3,106:3,107:3,108:2,111:5,112:3,113:3,114:3,115:4,116:4,117:4,118:3,121:3,122:5,123:4,124:4,125:3,126:5,127:4,128:5,131:4,132:1,133:3,134:2,135:3,136:3,137:3,138:3,141:4,142:3,143:3,144:3,145:3,146:3,147:3,148:2,151:4,152:4,153:3,154:3,155:3,156:3,157:2,158:3,161:5,162:4,163:3,164:4,165:3,166:3,167:3,168:4,171:4,172:3,173:3,174:4,175:3,176:3,177:3,178:3});
const AIWAIT={221:p=>exOn('mask')&&p.en>=3,227:p=>G.rolls>0,87:p=>((G.tf.hpGot||{})[p.i]||0)<2,94:p=>((G.tf.enGot||{})[p.i]||0)<3,83:p=>maxhp(p)-p.hp<2,113:p=>maxhp(p)-p.hp<3,178:p=>maxhp(p)-p.hp<2,74:p=>maxhp(p)-p.hp<2&&p.en>=4,153:p=>!others(p).some(q=>q.tok.berserk),154:()=>true,146:p=>p.hp>3&&p.vp<winAt(p)-1,144:p=>!others(p).some(q=>q.hp<=2)&&G.turn<4};
function boxAiBuy(p){if(lateAiBuy(p))return true;const S=scavList(p).filter(c=>cardValue(p,c)>0).sort((a,b)=>cardValue(p,b)-cardValue(p,a))[0];if(S&&G.market.every(m=>!m||cardValue(p,m)<cardValue(p,S))){scavBuy(p,S,()=>afterBuy(p));return true}if(has(p,'gf_walk')&&p.en>=3&&(p.vp+Math.floor(p.en/3)>=winAt(p)||p.en>=9)){doAct(p,'walk');return true}
  if(has(p,'gf_share')&&!onceUsed('share')&&others(p).length){const q=others(p).slice().sort((a,b)=>a.vp-b.vp)[0];if(q.vp+1<winAt(q)-1){shareStar(p,q.i);refresh();return true}}
  if(p.tok.toy&&purse(p)>=costOf(p,p.tok.toy)&&buyOK(p,p.tok.toy)&&cardValue(p,p.tok.toy)>0){doAct(p,'toy');return true}
  if(p.form==='a'&&!onceUsed('form')&&!G.tf.bought&&p.en>=5){doAct(p,'form');return true}
  if(p.form==='b'&&!onceUsed('form')&&!G.tf.bought&&p.en>=1&&p.en<=2&&(hasE(p,158)||hasE(p,156))){doAct(p,'form');return true}
  return false}
function boxAiTweak(p){if(lateAiTweak(p))return true;const U=G.tf.uses,c=counts(),try1=(n,key)=>{const D=G.dice.map(d=>({f:d.f,t:d.t}));let ch=0;for(let j=0;j<n;j++){let b=-1,bv=-1e9;G.dice.forEach((d,k)=>{if(d.t||d.fz||D[k].f==='1')return;const E2=D.map((x,m)=>m===k?{f:'1'}:x),v=evalDice(p,E2);if(v>bv){bv=v;b=k}});if(b>=0){D[b].f='1';ch++}}
    if(ch&&evalDice(p,D)>evalDice(p,G.dice)+.4){D.forEach((d,k)=>G.dice[k].f=d.f);U[key]=1;return true}return false};
  for(const [card,from,to] of [['or_two','2','1'],['or_bio','H','E']]){if(!has(p,card))continue;const E2=G.dice.map(d=>({f:d.f,t:d.t})),k=G.dice.findIndex(d=>d.f===from&&!d.fz&&!d.t);if(k<0)continue;E2[k].f=to;
    if(evalDice(p,E2)>evalDice(p,G.dice)+.4){G.dice[k].f=to;G.rollId++;cov('card:'+card);return true}}
  if(hasE(p,224)&&!U.tiger&&p.en>=3&&c.C>=2&&G.rolls<=0){doAct(p,'tiger');return true}
  if(hasE(p,161)&&!U.tiny&&c['1']>=1&&try1(2,'tiny')){cov('evo:161');lg(p.i,`${mname(p)} wobbles and turns two dice into 1s.`);return true}
  if(p.form==='a'&&!U.beast){const k=G.dice.findIndex(d=>!noReroll(d)&&!d.t&&(['1','2','3'].includes(d.f)&&c[d.f]===1||d.f==='H'&&!canHealDice(p)));if(k>=0){G.dice[k].f=faceOf(G.dice[k]);G.rollId++;U.beast=1;cov('form:reroll');return true}}
  return false}
function boxAiHit(ks,q,a,lethal){if(ks.includes('dream'))return 'dream';if(ks.includes('elec')&&(lethal||q.en>=3||a===1))return 'elec';if(ks.includes('s226')&&(lethal||a>=2))return 's226';if(ks.includes('s95')&&(lethal||a>=4))return 's95';if(ks.includes('s174')&&(lethal||a>=4))return 's174';if(ks.includes('s238')&&(lethal||a>=4))return 's238';if(ks.includes('hat')&&(lethal||q.en>=3||a===1))return 'hat';if(ks.includes('dep'))return 'dep';if(ks.includes('deep')&&(lethal||a>=2))return 'deep';if(ks.includes('duel')&&(lethal||a>=2))return 'duel';if(ks.includes('candy')&&(lethal||a>=2))return 'candy';if(ks.includes('shell')&&(lethal||a>=3))return 'shell';
  if(ks.includes('eld')&&(lethal||q.en>=a+3))return 'eld';if(ks.includes('leap')&&(lethal||q.en>=3||a===1))return 'leap';return null}
function boxScore(p,c,inT){let vp=0,add=0;if(hasE(p,77)&&c.H>=3)vp+=c.H-2;if(hasE(p,75)&&FACES.every(f=>c[f]))vp+=4;if(hasE(p,171)&&c['1']>=3)vp+=1;if(c.C>1)add+=has(p,'w_barb');if(c.C>0&&p.form==='a')add+=hasE(p,158);if(c.C>0&&p.i===G.active&&G.tf&&G.tf.sword)add++;return {vp,add}}
