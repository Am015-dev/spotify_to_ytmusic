// ---------- x11: Raiding party. Four Talon Prime aces; the huge Marauder frigate is in huge-cards.js ----------
EXPS.push({k:'x11',n:'Raiding party',d:'The huge Marauder frigate for the epic battle, four Talon Prime aces, a targeting computer and the refit that carries it.'});
titleSlot('talonx');
addBox('x11',{
  steed:{n:'Commander Steed',ship:'talonx',ps:8,pts:28,u:['T','Ms'],uniq:1,ab:'steed',t:'When you reveal your maneuver, you may change its speed by 1. The lowest speed is 1.'},
  kress:{n:'Petra Kress',ship:'talonx',ps:6,pts:26,u:['T','Ms'],uniq:1,ab:'kress',t:'Enemies at range 1 of you roll no extra attack die for the short range.'},
  marrow:{n:'Edrik Marrow',ship:'talonx',ps:5,pts:25,u:['T','Ms'],uniq:1,ab:'marrow',t:'At the start of combat, you may lock an enemy at range 1.'},
  bray:{n:'Lieutenant Bray',ship:'talonx',ps:3,pts:23,u:['Ms'],uniq:1,ab:'bray2',t:'At the start of the end phase, you may spend your lock to turn 1 random facedown damage card of that ship faceup.'}},{
  t_prime:{n:'Prime Refit',slot:'Ti',pts:0,ship:'talonx',addSlots:['Sy'],cheapSy:1,t:'You gain a system slot. The system card there costs 4 points less, at least 0.'},
  u_atc:{n:'Precision Computer',slot:'Sy',pts:5,ship:'talonx',t:'When attacking with your primary weapon a ship you have locked, you may add 1 crit result. Then you cannot spend locks in this attack.'},
  u_sovereign:{n:'The Sovereign',slot:'C',takes:2,pts:8,uniq:1,fac:1,t:'Once a round, after a friendly ship rolls, turn 1 of its dice into any other result. That die cannot be changed again.'}});
on('reveal',(s,R,k)=>{const m=R.m;if(!pilotHas(s,'steed')||!m||m.s<1)return k();const max=m.t==='T'||m.t==='B'?3:5,l=[m.s-1,m.s+1].filter(n=>n>=1&&n<=max).map(n=>Object.assign({},m,{s:n}));if(!l.length)return k();const go=x=>{R.m=x;mark('steed')},b=B(s);
  if(isHuman(s.side))return ask(s.side,'steed',s.name,`Fly ${mText(m)} at another speed?`,[{k:'-',l:'Keep '+mText(m),p:finalPose(s,b,m),b}].concat(l.map((x,i)=>({k:''+i,l:mText(x),p:finalPose(s,b,x),b}))),a=>{if(a!=='-')go(l[+a]);k()});const x=l.filter(x=>aiBetter(s,x,m)).sort((a,b)=>aiValue(s,b)-aiValue(s,a))[0];if(x)go(x);k()});
on('atkDice',(s,d,w,t)=>w.bonus&&t.rg===1&&pilotHas(d,'kress')?-1:0);
on('startCombat',(s,k)=>{if(!pilotHas(s,'marrow'))return k();const l=enemiesOf(s).filter(o=>!o.token&&within(s,o,1)&&!lockOn(s,o));if(!l.length)return k();const go=o=>{if(!o)return k();mark('marrow');lg(s.side,`${sname(s)} locks ${sname(o)} at close range.`);acquireLock(s,o,k)};if(isHuman(s.side))return askShip(s.side,'marrow',s.name,'Lock which enemy at range 1?',l.map(o=>o.id),'Nobody',go);go(s.tl?null:l[0])});
on('lateCombat',(s,k)=>{const t=pilotHas(s,'bray2')&&s.tl&&ship(s.tl),l=t&&t.alive?t.dmg.filter(x=>!x.up):[];if(!l.length)return k();may(s,'bray2',s.name,`Spend the lock on ${t.name} to turn 1 of its damage cards faceup?`,'Spend it','No',true,()=>{const x=l[rnd(l.length)];dropLock(s,t);x.up=true;x.r=G.round;mark('bray2');lg(s.side,`${sname(s)} finds the weak spot of ${sname(t)}: ${DAMAGE[x.c].n}.`);critNow(t,x,true,()=>{destroyCheck(t,s);exLockSpent(s,k)})},k)});
on('amods',(o,A,s,d)=>{if(up(s,'u_atc')&&A.w==='P'&&lockOn(s,d)&&!A.lockSpent&&!A.used.includes('atc'))o.push({k:'atc',l:'Precision Computer: add a crit',d:'Then no lock can be spent in this attack.',ai:!isHuman(s.side)})});
AMOD.atc=(A,s,d,k)=>addDie(A,s,'crit',k);on('amodsEnd',(o,A)=>{if(A.used.includes('atc'))for(let i=o.length;i--;)if(['tl','gunhand','odessa'].includes(o[i].k))o.splice(i,1)});
// the Sovereign: after a friendly ship rolls, one of its dice is turned to any result (we take the best: a crit or an evade); that die is then fixed
const palm=o=>friendsOf(o).concat([o]).find(x=>up(x,'u_sovereign')&&!once(x,'sov'));
const sovAt=D=>['blank','focus','hit'].map(f=>D.indexOf(f)).find(i=>i>=0);
const sovTurn=(o,D,fixed,face)=>{const x=palm(o),i=sovAt(D);setOnce(x,'sov');D[i]=face;fixed[i]=true;mark('sovereign');lg(x.side,`The Sovereign turns a die: ${diceText(D)}.`)};
on('amods',(o,A,s)=>{if(palm(s)&&sovAt(A.dice)!=null)o.push({k:'sov',l:'Turn 1 die: crit',d:'The Sovereign, once a round. That die stays.',ai:!isHuman(s.side)&&A.dice.some(f=>f==='blank'||f==='focus')})});
AMOD.sov=(A,s,d,k)=>{sovTurn(s,A.dice,A.rr,'crit');k()};
on('dmods',(o,A,s,d)=>{if(palm(d)&&A.def.some(f=>f==='blank'||f==='focus'))o.push({k:'sov',l:'Turn 1 die: evade',d:'The Sovereign, once a round. That die stays.',ai:!isHuman(d.side)&&preview(A).hits+preview(A).crits>0})});
DMOD.sov=(A,s,d,k)=>{sovTurn(d,A.def,A.rrd,'evade');k()};
READYX.x11=[READY[0],rdy('steed+t_prime+u_atc+u_adren kress+t_prime+u_atc+u_shock marrow+t_prime+u_atc slate'),READY[2]];
BOXPAGES.push((mv,pic,H)=>[{id:'x11',title:'Expansion: Raiding party',size:[112,56],blocks:[['row',pic('marf'),'Marauder frigate','Iron Armada. Two ship cards, close guns, up to three batteries.'],['row',pic('talonx'),'Talon Prime','Four aces of the Iron Armada.'],['line','<b>Prime Refit</b>: a system slot, and the system card costs 4 points less.'],['line','<b>Precision Computer</b>: with a lock on the target, add 1 crit. Then no lock can be spent in this attack.'],['line','<b>The Sovereign</b>: once a round, turn 1 die a friend has rolled into a crit or an evade. That die stays.']]}]);
