// ---------- x22: Hired guns. No new hull: three Adder and two Jackal pilots, refits, and a barb that stays in the ship ----------
EXPS.push({k:'x22',n:'Hired guns',d:'Adder and Jackal pilots who copy skills and shoot out of turn, two cheap refits and barb missiles.'});
titleSlot('jackal');
addBox('x22',{
  vexa:{n:'Vexa Thrall',ship:'jackal',ps:7,pts:25,u:['T','Ms','Il'],uniq:1,ab:'vexa',t:'After you defend, unless you rolled exactly 2 defense dice, the attacker gets 1 stress token.'},
  ferrol:{n:'Captain Ferrol',ship:'jackal',ps:4,pts:24,u:['T','Ms','Il'],uniq:1,ab:'ferrol',t:'Once per round, after an enemy that is not defending suffers damage, you may attack it.'},
  ecke:{n:'Tarrin Ecke',ship:'adder',ps:6,pts:30,u:['T','Tp'],uniq:1,ab:'ecke',t:'When you reveal a turn, bank or loop without stress, you may fly it as a red half roll along the same template.'},
  coilass:{n:'Coil Squadron Assassin',ship:'adder',ps:5,pts:28,u:['T','Tp']},
  mimic:{n:'Mimic',ship:'adder',ps:4,pts:28,u:['Tp'],uniq:1,ab:'mimic',t:'At the start, choose an enemy: you have either its pilot skill or its pilot ability for the whole battle.'}},{
  t_vaks:{n:'Stripped Hull',slot:'Ti',pts:0,ship:'jackal',cheap:1,addSlots:['Mo','Mo'],t:'Each of your other cards costs 1 point less, at least 0. You may carry up to 3 different modifications.'},
  t_mk2:{n:'Second Edition Frame',slot:'Ti',pts:-3,ship:'adder',addSlot:'Ti',t:'You may carry a second title. When you barrel roll, you must use the bank 1 template. Costs -3 points.'},
  u_ground:{n:'Grounding Rig',slot:'Il',pts:2,t:'When you get an ion token with an enemy at range 1, you may choose one: remove the token. That enemy may take 1 ion token; if it does, discard this card.'},
  u_barb:{n:'Barb Missiles',slot:'Ms',pts:4,t:'Attack (target lock): discard this card, keep the lock. Attack 4, range 2-3. After a hit the defender gets the condition Barbed.',wpn:WPN(4,[2,3],{need:'TL',discard:1,barb:1})}});
for(const k of ['vexa','ferrol','ecke','coilass','mimic'])PILOTS[k].own=1;
Object.assign(CONDN,{copyps:{n:'Skill Copied',t:'Another pilot flies with this pilot\'s skill.'},copyab:{n:'Ability Copied',t:'Another pilot flies with this pilot\'s ability.'},
  barb:{n:'Barbed',t:'Hit by an attack with a crit: others at range 1 suffer 1 damage, this ship gets 1 facedown card. Destroyed: 1 damage at range 1. An action removes it.'}});
// ---- pilots ----
on('afterAttack',(s,d,A,k)=>{if(pilotHas(d,'vexa')&&d.alive&&s.alive&&A.rolled!==2){mark('vexa');lg(d.side,`${sname(d)} unnerves ${sname(s)}: 1 stress.`);addStress(s)}k()});
on('defRolled',(s,d,A,k)=>{if(A.rolled==null)A.rolled=A.defN;k()});
on('suffered',(d,i,src,k)=>{if(!d.alive||i.sh+i.cards<1||G.atk&&G.atk.d===d.id)return k();const j=enemiesOf(d).find(o=>pilotHas(o,'ferrol')&&!once(o,'ferrol'));if(!j)return k();G.bonus={id:j.id,any:1,target:d.id};const w=weaponsFor(j).length;G.bonus=null;if(!w)return k();may(j,'ferrol',j.name,`${d.name} is hurt. Attack it now?`,'Attack','No',true,()=>{setOnce(j,'ferrol');bonusAttack(j,{any:1,target:d.id},did=>{if(did)mark('ferrol');k()})},k)});
on('reveal',(s,R,k)=>{const m=R.m;if(!pilotHas(s,'ecke')||s.stress||!'TBL'.includes(m.t))return k();const x=Object.assign({},m,{t:'H',c:'r',hard:1,along:bankT(m)?'B':'T'}),b=B(s),go=()=>{R.m=x;mark('ecke')};
  if(isHuman(s.side))return ask(s.side,'ecke',s.name,`Fly ${mText(m)} as a red half roll?`,[{k:'n',l:'Keep it',p:finalPose(s,b,m),b},{k:'y',l:'Half roll (red)',p:finalPose(s,b,x),b}],a=>{if(a==='y')go();k()});if(aiBetter(s,x,m))go();k()});
on('deployed',(s,k)=>{if(PILOTS[s.pilot].ab!=='mimic')return k();const es=enemiesOf(s).filter(e=>!e.token);if(!es.length)return k();const worth=e=>PILOTS[e.pilot].ab?1:0;const go=(e,what)=>{if(what==='ps'){giveCond(e,'copyps',s.id);s.ps=e.ps}else{giveCond(e,'copyab',s.id);s.ab=PILOTS[e.pilot].ab}mark('mimic');lg(s.side,`${sname(s)} copies the ${what==='ps'?'skill':'ability'} of ${sname(e)}.`);k()};
  if(isHuman(s.side))return ask(s.side,'mimic',s.name,'Whose skill or ability do you copy?',es.flatMap(e=>[{k:e.id+'|ps',l:`${e.name}: skill ${e.ps}`}].concat(PILOTS[e.pilot].ab&&PILOTS[e.pilot].ab!=='mimic'?[{k:e.id+'|ab',l:`${e.name}: ${PILOTS[e.pilot].t}`}]:[])),a=>go(ship(a.split('|')[0]),a.split('|')[1]));
  const e=es.sort((a,b)=>b.ps-a.ps)[0];go(e,'ps')});
// ---- cards ----
on('rolls',(l,s)=>{if(!up(s,'t_mk2'))return l;const out=[];for(const dir of [-1,1])for(const bk of [1,-1])for(const sh of [0,10,-10]){const p=sidePose(s,dir,sh,{s:1,t:'B',d:-dir*bk});if(poseFree(s,p))out.push({dir,sh,bk,free:1,p})}return out});
on('ionIf',s=>up(s,'u_ground'));
on('ionised',(s,k)=>{if(!up(s,'u_ground')||s.ion<1)return k();const l=enemiesOf(s).filter(o=>!o.token&&within(o,s,1));if(!l.length)return k();const go=o=>{if(!o)return k();s.ion--;mark('ground');lg(s.side,`${sname(s)} throws the charge at ${sname(o)}: its ion token is gone.`);may(o,'ground2','Grounding Rig',`Take 1 ion token? ${s.name} then loses its Grounding Rig.`,'Take it','No',o.base==='L'&&!o.ion,()=>{useUp(s,'u_ground');mark('ground2');lg(o.side,`${sname(o)} takes the ion token: the rig is discarded.`);giveIon(o,1);flushStress(k)},()=>flushStress(k))};if(isHuman(s.side))return askShip(s.side,'ground','Grounding Rig','Throw off 1 ion token towards which enemy?',l.map(o=>o.id),'Nobody',go);go(l[0])});
on('afterAttack',(s,d,A,k)=>{const U=A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn,after=()=>{if(U&&U.barb&&A.hit&&d.alive){giveCond(d,'barb',s.id)}k()};if(!A.hit||!hasCond(d,'barb')||preview(A).crits<1)return after();mark('barbgo');dropCond(d,'barb');lg(d.side,`The barb in ${sname(d)} goes off.`);
  seqEach(alive().filter(o=>o!==d&&within(o,d,1)),(o,nx)=>dealDamage(o,1,0,s,nx),()=>{if(!d.alive)return after();dealOne(d,false,s,true,{},()=>{fx('hull',{id:d.id,n:1});destroyCheck(d,s);after()})})});
on('destroyed',s=>{if(!s.barbD||offBoard(s,B(s)))return;s.barbD=0;mark('barbdead');lg(s.side,`The barb in ${sname(s)} blows up with it.`);for(const o of alive().filter(o=>within(o,s,1)))dealDamage(o,1,0,null)});
on('save',s=>{s.barbD=hasCond(s,'barb')?1:0;return false});
on('acts',(s,o)=>{if(hasCond(s,'barb'))o.push({a:'HA',l:'Pull the barb out',d:'Roll 1 attack die: a hit or crit is 1 damage.',ai:!isHuman(s.side)&&!shotsNow(s).length})});
ACTS.HA=(s,x,rec,k)=>{rec();dropCond(s,'barb');mark('barbout');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)} pulls the barb out: rolls ${f}.`);f==='hit'||f==='crit'?dealDamage(s,1,0,null,k):k();return true};
READYX.x22=[READY[0],READY[1],rdy('ecke+t_mk2+u_adren+u_plasma+m_stealth vexa+t_vaks+u_barb+m_shield+u_oldinst ferrol+t_vaks+u_barb+u_ground+m_engine+m_shield')];
BOXPAGES.push((mv,pic,H)=>[{id:'x22',title:'Expansion: Hired guns',size:[112,56],blocks:[
  ['row',pic('adder'),'Adder','Three more pilots. One of them copies an enemy.'],['row',pic('jackal'),'Jackal','Two more pilots, and a refit that makes cards cheaper.'],
  ['heading','What changes'],['line','<b>Second Edition Frame</b>: a second title fits, and barrel rolls follow the bank 1.'],
  ['line','<b>Barbed</b> is a condition. If an attack with a crit gets through, others at range 1 suffer 1 damage and the ship gets a facedown card. If the ship is destroyed, 1 damage at range 1. An action pulls it out.'],
  ['line','<b>Mimic</b> takes the skill or the ability of an enemy for the whole battle.']]}]);
