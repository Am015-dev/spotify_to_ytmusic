// ---------- x25: Last stand. A jamming troop ferry, and four more pilots each for the Lancer and the Dropship ----------
// From common knowledge, not in the card list: the Jam action reaches range 1-2; the Static Veil comes at the start of a round and stays to the end of combat
EXPS.push({k:'x25',n:'Last stand',d:'Talon Ferry with a jam action, Lancers with folding wings, new Dropship pilots, and a prototype gun.'});
Object.assign(SHIPS,{ferry:{n:'Talon Ferry',model:'ferry',ex:'x25',fac:1,atk:3,agi:1,hull:6,sh:2,acts:['F','E','JM'],title:1,nw:'carries two crews and jams enemies',dial:dialFrom([[0,0,3,0,0,0],[1,1,2,1,1,0,3,3],[3,2,2,2,3,0],[0,3,2,3,0,0]])}});
addBox('x25',{
  dace25:{n:'Lucan Reed',ship:'lancer',ps:7,pts:26,u:['T','Tp','M'],uniq:1,ab:'reed',t:'After you boost or barrel roll, you may turn over your Folding Wings.'},
  cassia:{n:'Cassia Bourne',ship:'lancer',ps:5,pts:25,u:['T','Tp','M'],uniq:1,ab:'cassia',t:'After you boost, you may take 1 stress token to take 1 evade token.'},
  benno:{n:'Benno Marsh',ship:'lancer',ps:4,pts:24,u:['T','Tp','M'],uniq:1,ab:'benno',t:'When it is your turn to fly, if you have a focus token, you may take 1 free action.'},
  partis:{n:'Free Partisan',ship:'lancer',ps:1,pts:22,u:['T','Tp','M']},
  toller:{n:'Major Toller',ship:'ferry',ps:6,pts:26,u:['T','C','C'],uniq:1,ab:'toller',t:'When attacking a ship without focus and evade tokens, you may change 1 of your blanks or focus results to a hit.'},
  ostrey:{n:'Captain Ostrey',ship:'ferry',ps:4,pts:24,u:['T','C','C'],uniq:1,ab:'ostrey',t:'When defending against a jammed ship, add 1 evade result.'},
  vesper1:{n:'"Vesper"',ship:'ferry',ps:3,pts:23,u:['C','C'],uniq:1,ab:'vesper',t:'After a friendly ship at range 1 flies a speed 1 maneuver without touching a ship, you may give it 1 of your focus or evade tokens.'},
  shoreline:{n:'Shoreline Base Pilot',ship:'ferry',ps:1,pts:22,u:['C','C']},
  raske:{n:'Tobin Raske',ship:'dropship',ps:6,pts:26,u:['T','Sy','Tp','C','C'],uniq:1,ab:'raske',t:'When a friendly ship at range 1-2 attacks, this one too, if it is damaged or stressed, it may reroll 1 attack die.'},
  dask:{n:'Nerin Dask',ship:'dropship',ps:5,pts:25,u:['Sy','Tp','C','C'],uniq:1,ab:'dask',t:'When another friendly ship at range 1-2 defends, the attacker cannot reroll more than 1 attack die.'},
  karan:{n:'Lise Karan',ship:'dropship',ps:4,pts:24,u:['Sy','Tp','C','C'],uniq:1,ab:'karan',t:'After you take a focus action, you may give 1 focus token to a friendly ship at range 1-2.'},
  rebelsc:{n:'Partisan Scout Pilot',ship:'dropship',ps:1,pts:22,u:['Sy','Tp','C','C']}},{
  u_veil:{n:'Static Veil',slot:'Sy',pts:0,uniq:1,t:'At the start of a round, you may switch your weapons off for the round to give a ship at range 1-3 the condition Scrambled.'},
  u_grim:{n:'Grim Partisan',slot:'C',pts:1,uniq:1,fac:0,t:'When attacking, you may suffer 1 damage to change all your focus results to crits.'},
  u_director:{n:'Weapons Director',slot:'C',pts:5,uniq:1,fac:1,t:'Set-up: give the condition Prototype Gun to a friendly Iron Armada ship with 3 shields or fewer.'},
  u_blackg:{n:'Night Troopers',slot:'C',takes:2,pts:2,uniq:1,fac:1,t:'When another friendly ship at range 1 is attacked, if you are in the attacker\'s firing arc at range 1-3, the attacker takes 1 stress token.'},
  u_stubborn:{n:'Stubborn Flyer',slot:'C',pts:2,uniq:1,fac:0,t:'After you defend, you may lock the attacker.'},
  u_orefit:{n:'Outlaw Refit',slot:'Tp',pts:-2,ships:['dropship','lancer'],addSlots:['Mo'],cheapT:1,t:'You may equip 2 different modifications. Your talents cost 1 point less.'},
  m_foilo:{n:'Folding Wings, open',slot:'Mo',pts:0,ships:['lancer'],twin:'m_foilc',t:'You may barrel roll. Without stress, you may fly a turn 3 as a red half roll. At the start of the Activation phase, you may turn this card over.'},
  m_foilc:{n:'Folding Wings, closed',slot:'Mo',pts:0,ships:['lancer'],back:1,twin:'m_foilo',t:'Your primary weapon loses 1 die, you may boost, and your bank 2 is green. At the start of the Activation phase, you may turn this card over.'},
  t_spoil:{n:'Heavy Flaps',slot:'Ti',pts:0,ship:'ferry',t:'Your bank 3 is white. Just before you reveal your dial, if you have no stress, you must fly a white bank 1 or straight 1.'},
  u_tacoff:{n:'Bridge Tactician',slot:'C',pts:2,fac:1,t:'You may take the Command action.'},
  u_splash:{n:'Signal Slicer',slot:'C',pts:2,fac:1,t:'After you jam a ship, you may also jam a ship at range 1 of it that is not jammed.'},
  m_baffler:{n:'Lock Shedder',slot:'Mo',pts:1,small:1,uniq:1,t:'When an enemy locks you, if it is the only enemy lock on you, roll 1 defense die. On an evade, remove the lock.'},
  u_jink:{n:'Evasive Autopilot',slot:'Sy',pts:1,maxHull:4,t:'When defending, you may take 1 stress token to cancel all your defense dice and add 1 evade result instead. Not with more than 3 stress tokens.'}});
Object.assign(CONDN,{scrambled:{n:'Scrambled',t:'This ship cannot change its attack dice against the ship that gave this, at range 1. It goes at the end of combat.'},
  protogun:{n:'Prototype Gun',t:'1 more shield. Once a round, with the primary weapon, you may give up 1 die result to remove 1 shield from the defender. After your primary attack, a friendly Weapons Director at range 1-2 may lock the defender.'}});
for(const k of ['raske','dask','karan','rebelsc'])PILOTS[k].own=1;
// ---- jamming ----
const jamTargets=s=>enemiesOf(s).filter(o=>!o.token&&within(o,s,2));
on('acts',(s,o)=>{if(!onBar(s,'JM')||(s.doneR||[]).includes('JM')||crit(s,'noact'))return;const l=jamTargets(s);if(!l.length)return;const best=l.filter(e=>!e.jam&&jamHas(e).length).sort((a,b)=>primary(b)-primary(a))[0];o.push({a:'JM',l:'Jam',d:'An enemy at range 1-2 gets 1 jam token: it loses a focus token, an evade token or its lock.',targets:l.map(e=>e.id),ai:!isHuman(s.side)&&best&&!shotsNow(s).length?best.id:null})});
ACTS.JM=(s,id,rec,k)=>{const t=ship(id);if(!t)return false;rec();mark('jamact');lg(s.side,`${sname(s)} jams ${sname(t)}.`);giveJam(t,()=>{const l=up(s,'u_splash')?alive().filter(o=>o!==t&&!o.token&&!o.jam&&within(o,t,1)):[];if(!l.length)return k();const go=o=>{if(!o)return k();mark('slicer');giveJam(o,k)};if(isHuman(s.side))return askShip(s.side,'slicer','Signal Slicer','Jam which ship next to it as well?',l.map(o=>o.id),'Nobody',go);go(l.filter(o=>o.side!==s.side)[0])});return true};
on('bar',(s,out)=>{if(up(s,'u_tacoff'))out.push('CO');if(up(s,'m_foilo'))out.push('BR');if(up(s,'m_foilc'))out.push('BO')});
// ---- folding wings ----
const foil=s=>up(s,'m_foilo')?'m_foilo':up(s,'m_foilc')?'m_foilc':null,foilAsk=(s,key,k)=>{const a=foil(s);if(!a)return k();const far=enemiesOf(s).every(e=>len(sub(e,s))>560);const o=a==='m_foilo',go=()=>{turnCard(s,a);k()},n=s.name.split(' ')[0],yes=o===far;if(!isHuman(s.side))return yes?go():k();
  return ask(s.side,key,s.name,o?`${n}: fold the wings? Folded it flies faster (Boost, an easy bank 2) but fires 1 die less. ${far?'No rival is near: fold.':'Rivals are near: keep them open.'}`:`${n}: open the wings? Open it fires with all its dice and can roll sideways. ${far?'No rival is near: stay folded.':'Rivals are near: open.'}`,[{k:'y',l:o?'Fold':'Open',pri:yes},{k:'n',l:o?'Keep open':'Keep folded',pri:!yes}],a=>a==='y'?go():k())};
on('startActivation',(s,k)=>foilAsk(s,'foil',k));on('acted',(s,a,was,k)=>(a==='BO'||a==='BR')&&s.alive&&pilotHas(s,'reed')?foilAsk(s,'foil2',k):k());
on('pri',s=>up(s,'m_foilc')?-1:0);on('color',(c,s,m)=>m.t==='B'&&m.s===2&&up(s,'m_foilc')?'g':m.t==='B'&&m.s===3&&up(s,'t_spoil')?'w':c);
on('reveal',(s,R,k)=>{const m=R.m;if(!up(s,'m_foilo')||s.stress||m.t!=='T'||m.s!==3)return k();const x=Object.assign({},m,{t:'H',c:'r',hard:1}),b=B(s),go=()=>{R.m=x;mark('foilroll')};
  if(isHuman(s.side))return ask(s.side,'foilroll',s.name,`Fly ${mText(m)} as a red half roll?`,[{k:'n',l:'Keep it',p:finalPose(s,b,m),b},{k:'y',l:'Half roll (red)',p:finalPose(s,b,x),b}],a=>{if(a==='y')go();k()});if(aiBetter(s,x,m))go();k()});
// ---- pilots ----
on('acted',(s,a,was,k)=>{if(a!=='BO'||!s.alive||!pilotHas(s,'cassia'))return k();may(s,'cassia',s.name,'Take 1 stress token for 1 evade token?','Take both','No',inDanger(s)&&!s.stress,()=>{mark('cassia');s.evade++;addStress(s);flushStress(k)},k)});
on('before',(s,k)=>{if(!pilotHas(s,'benno')||!s.focus||!canAct(s))return k();offerFree(s,()=>true,'benno',`${s.name}: free action`,'You still have a focus token: take 1 free action before you fly.',ok=>{if(ok)mark('benno');k()})});
on('flown',(s,m,green,k)=>{if(!m||m.s!==1||s.bumped)return k();const o=friendsOf(s).find(o=>pilotHas(o,'vesper')&&within(o,s,1)&&(o.focus||o.evade));if(!o)return k();const go=t=>{if(t==='-')return k();mark('vesper');o[t]--;t==='focus'?gainFocus(s,1):s.evade++;lg(o.side,`${sname(o)} hands ${sname(s)} a${t==='focus'?' focus':'n evade'} token.`);flushStress(k)};
  if(isHuman(o.side))return ask(o.side,'vesper',o.name,`Give ${s.name} one of your tokens?`,[o.focus?{k:'focus',l:'A focus token'}:null,o.evade?{k:'evade',l:'An evade token'}:null,{k:'-',l:'Keep them'}].filter(Boolean),go);go(shotsNow(s).length&&!s.focus&&!shotsNow(o).length&&!inDanger(o)?o.focus?'focus':'evade':'-')});
on('acted',(s,a,was,k)=>{if(a!=='F'||!pilotHas(s,'karan')||!s.focus)return k();const l=nearF(s,2);if(!l.length)return k();const go=o=>{if(!o)return k();s.focus--;mark('karan');lg(s.side,`${sname(s)} passes a focus token to ${sname(o)}.`);gainFocus(o,1);flushStress(k)};if(isHuman(s.side))return askShip(s.side,'karan',s.name,`${s.name.split(' ')[0]}: give your focus token to a friend? It makes their dice better instead of yours.`,l.map(o=>o.id),'Nobody',go);go(shotsNow(s).length&&s.focus<2?null:aiPickFocus(l)||l[0])});
on('rrCap',(s,d)=>friendsOf(d).some(o=>pilotHas(o,'dask')&&within(o,d,2)));
on('amodsEnd',(o,A,s,d)=>{if(hkAny('rrCap',s,d)&&(A.rrUsed||A.rr.some(Boolean)))for(let i=o.length;i--;)if(REROLL_MAX[o[i].k]||ARER[o[i].k]||o[i].k==='jax')o.splice(i,1);
  const c=hasCond(s,'scrambled');if(c&&c.by===d.id&&within(s,d,1)&&o.length){mark('scramhit');o.length=0}});
on('defRolled',(s,d,A,k)=>{if(pilotHas(d,'ostrey')&&s.jam){A.def.push('evade');mark('ostrey');lg(d.side,`${sname(d)} slips the jammed guns: 1 evade.`)}k()});
const casOK=s=>[s].concat(friendsOf(s)).some(o=>pilotHas(o,'raske')&&(o===s||within(o,s,2)))&&(s.stress>0||s.dmg.length>0);ARER.raske=()=>({max:1,pool:rerollPool('all')});
on('amods',(o,A,s,d)=>{const hex=pilotHas(d,'hex'),un=k=>!A.used.includes(k);if(!hex&&un('raske')&&casOK(s)&&rerollPool('all').length)o.push({k:'raske',l:'Tobin Raske: reroll 1 die',d:'Reroll 1 attack die.',ai:reAI(s,'raske')});
  if(un('toller')&&pilotHas(s,'toller')&&!d.focus&&!d.evade&&A.dice.some(f=>f==='blank'||f==='focus'))o.push({k:'toller',l:`${s.name}: one more hit`,d:'Change 1 blank or focus result to a hit.',ai:!isHuman(s.side)});
  if(un('grim')&&up(s,'u_grim')&&A.dice.includes('focus'))o.push({k:'grim',l:'Grim Partisan: focus → crits',d:'Suffer 1 damage: all your focus results become crits.',ai:!isHuman(s.side)&&cnt(A.dice,'focus')>1&&s.sh>0&&!s.focus});
  const c=hasCond(s,'protogun');if(c&&A.w==='P'&&!A.gun&&!once(s,'proto')&&d.sh>0&&A.dice.length)o.push({k:'protogun',l:'Prototype Gun: strip a shield',d:'Give up 1 die result: the defender loses 1 shield.',ai:!isHuman(s.side)&&(A.dice.includes('blank')||A.dice.includes('focus')&&!s.focus)})});
AMOD.toller=(A,s,d,k)=>{const i=A.dice.includes('blank')?A.dice.indexOf('blank'):A.dice.indexOf('focus');A.dice[i]='hit';lg(s.side,`${sname(s)} finds the gap: ${diceText(A.dice)}.`);k()};
AMOD.grim=(A,s,d,k)=>{A.dice=A.dice.map(f=>f==='focus'?'crit':f);lg(s.side,`${sname(s)} pays with 1 damage: ${diceText(A.dice)}.`);dealDamage(s,1,0,null,k)};
on('afterAttack',(s,d,A,k)=>{const o=A.w==='P'&&s.alive&&d.alive&&hasCond(s,'protogun')&&friendsOf(s).find(o=>up(o,'u_director')&&within(o,s,2)&&o.tl!==d.id&&lockTargets(o).includes(d.id));if(!o)return k();
  may(o,'protolock','Weapons Director',`${o.name}: lock ${d.name}?`,'Lock it','No',!o.tl,()=>{mark('director');acquireLock(o,d,k)},k)});
AMOD.protogun=(A,s,d,k)=>{setOnce(s,'proto');const f=['blank','focus','hit','crit'].find(f=>A.dice.includes(f)),i=A.dice.indexOf(f);A.dice.splice(i,1);A.rr.splice(i,1);d.sh--;fx('shield',{id:d.id,n:1});lg(s.side,`The prototype gun strips 1 shield from ${sname(d)}.`);k()};
// ---- cards ----
const refitVeil=(s,k)=>{if(!up(s,'u_veil'))return k();const l=alive().filter(o=>o!==s&&!o.token&&within(o,s,3));if(!l.length)return k();const go=o=>{if(!o)return k();s.flags.disarm=true;giveCond(o,'scrambled',s.id);k()};if(isHuman(s.side))return askShip(s.side,'veil','Static Veil','Switch your weapons off this round to scramble which ship?',l.map(o=>o.id),'Nobody',go);go(null)};
on('startPlan',refitVeil);on('endCombat',s=>{if(hasCond(s,'scrambled'))dropCond(s,'scrambled')});
on('deployed',(s,k)=>{if(!up(s,'u_director'))return k();const l=[s].concat(friendsOf(s)).filter(o=>!o.token&&SHIPS[o.type].fac===1&&o.shMax<=3);if(!l.length)return k();const go=o=>{giveCond(o,'protogun',s.id);o.sh++;o.shMax++;k()};if(isHuman(s.side))return askShip(s.side,'director','Weapons Director','Which ship gets the Prototype Gun?',l.map(o=>o.id),null,go);go(l.sort((a,b)=>primary(b)-primary(a)||psOf(b)-psOf(a))[0])});
on('preRoll',(s,d,w,t,P,k)=>{const o=friendsOf(d).find(o=>up(o,'u_blackg')&&within(o,d,1)&&within(o,s,3)&&inArcs(s,o));if(!o)return k();mark('blackg');lg(o.side,`${sname(o)}'s troopers open up: ${sname(s)} takes 1 stress.`);addStress(s);k()});
on('afterAttack',(s,d,A,k)=>{if(!d.alive||!s.alive||s.token||!up(d,'u_stubborn')||lockOn(d,s)||!within(s,d,3))return k();may(d,'stubborn','Stubborn Flyer',`Lock ${s.name}?`,'Lock it','No',!d.tl,()=>{mark('stubborn');lg(d.side,`${sname(d)} locks its attacker.`);acquireLock(d,s,k)},k)});
on('locked',(s,t,k)=>{if(t.side===s.side||!up(t,'m_baffler')||enemiesOf(t).filter(e=>lockOn(e,t)).length!==1||!lockOn(s,t))return k();mark('baffler');const f=DEF_FACES[rnd(8)];if(f==='evade'){dropLock(s,t);mark('baffled')}lg(t.side,`${sname(t)} tries to shed the lock: ${f}.`);k()});
on('dmods',(o,A,s,d)=>{if(up(d,'u_jink')&&d.stress<=3&&!A.used.includes('jink'))o.push({k:'jink',l:'Evasive Autopilot',d:'1 stress token: cancel your dice and add 1 evade.',ai:!isHuman(d.side)&&!A.def.includes('evade')&&!(d.focus&&A.def.includes('focus'))&&!d.stress})});
on('dmodsEnd',(o,A)=>{if(A.used.includes('jink'))o.length=0});DMOD.jink=(A,s,d,k)=>{A.def=['evade'];A.rrd=[true];A.defN=0;addStress(d);lg(d.side,`${sname(d)} lets the autopilot fly: 1 evade.`);flushStress(k)};
READYX.x25=[rdy('dace25+m_foilo+u_adren cassia+m_foilo benno+m_foilo karan'),rdy('toller+u_adren+u_splash+u_spot ostrey+t_spoil+u_blackg+u_will vesper1+u_tacoff+u_director slate'),READY[2]];
BOXPAGES.push((mv,pic,H)=>[{id:'x25',title:'Expansion: Last stand',size:[112,56],blocks:[
  ['row',pic('ferry'),'Talon Ferry','Iron Armada. A tough troop carrier that jams enemies.'],['row',pic('lancer'),'Lancer','Four more pilots of the Free Compact. Their wings fold.'],['row',pic('dropship'),'Dropship','Four more pilots of the Free Compact.'],
  ['line','<b>Jam</b>, an action: an enemy at range 1-2 gets 1 jam token.'],['line','<b>Folding Wings</b>: at the start of the Activation phase, open them for guns and rolls or close them for speed.'],
  ['line','<b>Scrambled</b>: no changes to attack dice against the ship that gave it, at range 1, until combat ends.'],['line','<b>Prototype Gun</b>: 1 more shield; once a round, give up a die to strip a shield.']]}]);
