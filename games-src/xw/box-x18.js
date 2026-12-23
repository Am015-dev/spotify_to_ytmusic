// ---------- x18: Compact heroes. No new hull: four Lancer II and four Longhaul pilots, quick shots at a moving enemy, stress that waits ----------
EXPS.push({k:'x18',n:'Compact heroes',d:'Four Lancer II and four Longhaul pilots, hidden holds, a one-time slam and a shot at whoever flies past.'});
titleSlot('lancer2');SLOTN.M3='Modification, up to 3 points';
addBox('x18',{
  rafe9:{n:'Rafe Dunmore, veteran',ship:'lancer2',ps:9,pts:33,u:['T','Tp','M','Te'],uniq:1,uid:'rafe',ab:'rafe',t:'While you have a focus token, you may change 1 of your focus results to a hit or an evade in every attack.'},
  dob:{n:'Dob Carrow',ship:'lancer2',ps:7,pts:29,u:['T','Tp','M','Te'],uniq:1,ab:'dob',t:'When you get a stress token while an enemy is in your firing arc at range 1, you may discard that token.'},
  timm:{n:'Timm Holloway',ship:'lancer2',ps:6,pts:28,u:['T','Tp','M','Te'],uniq:1,ab:'timm',t:'After you fly a speed 2, 3 or 4 maneuver, if you touch no ship, you may take a free boost.'},
  mina:{n:'Mina Kova',ship:'lancer2',ps:3,pts:25,u:['Tp','M','Te'],uniq:1,ab:'mina',t:'When attacking or defending, you may reroll 1 of your dice for each other friendly ship at range 1.'},
  hal:{n:'Hal Dekker',ship:'hauler',ps:9,pts:46,u:['T','Ms','C','C'],uniq:1,ab:'hal',t:'You may start the battle anywhere on the mat beyond range 3 of every enemy.'},
  suri:{n:'Suri Dunn',ship:'hauler',ps:8,pts:45,u:['T','Ms','C','C'],uniq:1,uid:'suri',ab:'suri',t:'When attacking or defending, if the enemy is in your firing arc, you may reroll up to 2 of your blanks.'},
  gruff:{n:'"Gruff"',ship:'hauler',ps:5,pts:42,u:['T','Ms','C','C'],uniq:1,ab:'gruff',t:'After another friendly ship at range 1-3 is destroyed, you may attack at once.'},
  rimsm:{n:'Rim Smuggler',ship:'hauler',ps:3,pts:38,u:['Ms','C','C']}},{
  t_loop:{n:'Backyard Rebuild',slot:'Ti',pts:1,ship:'hauler',uniq:1,t:'After you fly a bank 3 without stress and touch no ship, you may take 1 stress token to turn your ship round.'},
  t_arrow:{n:'Black Arrow',slot:'Ti',pts:1,ship:'lancer2',uniq:1,minPs:7,t:'After you boost or barrel roll, you may remove 1 enemy lock from a friendly ship at range 1. Pilot skill 7 or higher only.'},
  m_hidden:{n:'Hidden Hold',slot:'Mo',pts:0,ships:['hauler','drifter'],lim:1,addSlots:['Il','M3'],t:'You gain an illicit slot and may carry a second modification of up to 3 points.'},
  u_burnout:{n:'Burnout Booster',slot:'Il',pts:1,large:1,addAct:'SA',t:'Your action bar gains slam. After you slam, discard this card.'},
  u_suri:{n:'Suri Dunn',slot:'C',pts:2,uniq:1,uid:'suri',fac:0,t:'At the start of the End phase, you may put 1 of your focus tokens on this card. At the start of combat, you may take 1 back.'},
  u_runaway:{n:'Runaway Trooper',slot:'C',pts:5,uniq:1,fac:0,t:'When attacking with your primary weapon or defending, if the enemy is in your firing arc, you may add 1 blank result.'},
  u_warm:{n:'Warm Thrusters',slot:'Te',pts:1,small:1,t:'You may boost and barrel roll while you have 1 or 2 stress tokens.'},
  u_record:{n:'Flight Recorder',slot:'Te',pts:2,t:'After a red maneuver you take the stress token only after your action.'},
  u_trigger:{n:'Quick Trigger',slot:'T',pts:2,t:'After an enemy flies a maneuver, you may attack it: 2 dice, range 1, dice cannot be changed. Once per Activation phase.',wpn:WPN(2,[1,1],{need:'SNAP',nomod:1})},
  u_meddler:{n:'Mech "Meddler"',slot:'M',pts:3,uniq:1,t:'When a ship you have locked attacks, you may choose 1 attack die: it must be rerolled. You may also lock other friendly ships.'},
  u_pushy:{n:'Pushy Copilot',slot:'C',pts:4,t:'When you attack with your primary weapon, the defender must spend a focus token if it has one. When you defend, the attacker must.'},
  u_gap:{n:'Through the Gap',slot:'T',pts:0,t:'When your attack is obstructed, roll 1 more attack die.'}});
for(const k of ['rafe9','dob','timm','mina','hal','suri','gruff','rimsm'])PILOTS[k].own=1;
// ---- pilots ----
on('stressedIf',s=>pilotHas(s,'dob'));
on('stressed',(s,k)=>{if(!pilotHas(s,'dob')||!s.stress||!enemiesOf(s).some(e=>inFront(s,e)&&within(e,s,1)))return k();may(s,'dob',s.name,'An enemy is right in front of you. Discard the stress token?','Discard it','Keep it',true,()=>{dropStress(s);mark('dob');lg(s.side,`${sname(s)} thrives up close: the stress token is gone.`);k()},k)});
on('flown',(s,m,green,k)=>{if(!pilotHas(s,'timm')||!m||m.s<2||m.s>4||s.bumped)return k();offerFree(s,a=>a.a==='BO','timm',`${s.name}: free boost`,'You may take a free boost.',ok=>{if(ok)mark('timm');k()},['BO'])});
const minaN=s=>pilotHas(s,'mina')?friendsOf(s).filter(o=>within(o,s,1)).length:0,suriOK=(s,o)=>pilotHas(s,'suri')&&inFront(s,o);
ARER.mina=(A,s)=>({max:minaN(s),pool:rerollPool('all')});ARER.suri=()=>({max:2,pool:rerollPool('horace')});DRER.mina=(A,s,d)=>({max:minaN(d),pool:defPool('all')});DRER.suri=()=>({max:2,pool:defPool('lone')});
const reAI=(s,k)=>{const A=G.atk,x=ARER[k](A,s,ship(A.d));return !isHuman(s.side)&&aiRerollAtk(s,x.pool,x.max).length>0},reDI=(d,k)=>{const A=G.atk,x=DRER[k](A,ship(A.a),d);return !isHuman(d.side)&&aiRerollDef(d,x.pool,x.max).length>0};
on('amods',(o,A,s,d)=>{const hex=pilotHas(d,'hex'),un=k=>!A.used.includes(k);if(hex)return;if(minaN(s)&&un('mina')&&rerollPool('all').length)o.push({k:'mina',l:`${s.name}: reroll ${minaN(s)>1?'up to '+minaN(s):'1 die'}`,d:'1 die for each other friendly ship at range 1.',ai:reAI(s,'mina')});
  if(suriOK(s,d)&&un('suri')&&rerollPool('horace').length)o.push({k:'suri',l:`${s.name}: reroll blanks`,d:'Reroll up to 2 blanks.',ai:reAI(s,'suri')});
  if(un('meddle')&&rerollPool('all').length){const h=friendsOf(s).find(o=>up(o,'u_meddler')&&lockOn(o,s));if(h)o.push({k:'meddle',l:'Mech "Meddler": reroll 1 die',d:`${h.name} watches over this ship.`,ai:reAI(s,'meddle')})}});
on('dmods',(o,A,s,d)=>{const un=k=>!A.used.includes(k+'def');if(minaN(d)&&un('mina')&&defPool('all').length)o.push({k:'mina',l:`${d.name}: reroll ${minaN(d)>1?'up to '+minaN(d):'1 die'}`,d:'1 die for each other friendly ship at range 1.',ai:reDI(d,'mina')});if(suriOK(d,s)&&un('suri')&&defPool('lone').length)o.push({k:'suri',l:`${d.name}: reroll blanks`,d:'Reroll up to 2 blanks.',ai:reDI(d,'suri')})});
on('roam',s=>pilotHas(s,'hal'));
on('destroyed',s=>{if(offBoard(s,B(s)))return;for(const o of friendsOf(s))if(pilotHas(o,'gruff')&&within(o,s,3))(G.pendF=G.pendF||[]).push({id:o.id,ev:'avenge'})});
on('avenge',(s,k)=>{if(!pilotHas(s,'gruff'))return k();bonusAttack(s,{any:1},did=>{if(did)mark('gruff');k()})});
// ---- flying ----
on('flown',(s,m,green,k)=>{if(!up(s,'t_loop')||!m||m.t!=='B'||m.s!==3||s.stress||s.bumped)return k();const v=h=>enemiesOf(s).reduce((t,e)=>t+threatTo(s,{x:s.x,y:s.y,h},e,e),0);may(s,'loop','Backyard Rebuild','Take 1 stress token to turn your ship round?','Turn round','Fly on',v(s.h+Math.PI)>v(s.h)+.8,()=>{mark('loop');const h0=s.h;s.h=normA(s.h+Math.PI);lg(s.side,`${sname(s)} swings right round.`);fx('move',{id:s.id,path:[{x:s.x,y:s.y,h:h0},{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0});addStress(s);k()},k)});
on('acted',(s,a,was,k)=>{if((a!=='BO'&&a!=='BR'&&a!=='EH')||!up(s,'t_arrow'))return k();const l=[s].concat(friendsOf(s)).filter(o=>within(o,s,1)).flatMap(o=>enemiesOf(s).filter(e=>lockOn(e,o)).map(e=>({k:o.id+'|'+e.id,l:`${o.name}: lose ${e.name}'s lock`,o,e})));if(!l.length)return k();const go=x=>{if(x){dropLock(x.e,x.o);mark('arrow');lg(s.side,`${sname(s)} breaks ${sname(x.e)}'s lock on ${sname(x.o)}.`)}k()};
  if(isHuman(s.side))return ask(s.side,'arrow','Black Arrow','Remove which enemy lock?',l.map(x=>({k:x.k,l:x.l})).concat([{k:'-',l:'None'}]),a=>go(l.find(x=>x.k===a)));go(l[0])});
on('acted',(s,a,was,k)=>{if(a==='SA'&&up(s,'u_burnout')&&!SHIPS[s.type].acts.includes('SA')){useUp(s,'u_burnout');mark('burnout');lg(s.side,`${sname(s)}'s booster burns out.`)}k()});
on('actStress',s=>up(s,'u_warm')&&s.stress<=2?'move':false);
on('actList',(l,s)=>s.stress>0&&!pilotHas(s,'tamsin')&&!HK.actStress.some(f=>f(s)===true)&&up(s,'u_warm')&&s.stress<=2?l.filter(a=>a.a==='BO'||a.a==='BR'):l);
on('lateStress',s=>up(s,'u_record')&&!s.bumped&&!s.rockHit);
on('endStart',s=>{const u=s.ups.find(u=>u.id==='u_suri'&&!u.gone);if(u&&s.focus>0){s.focus--;u.store=(u.store||0)+1;mark('suristore');lg(s.side,`${sname(s)} saves a focus token on ${UPGRADES.u_suri.n}.`)}});// the token would be lost otherwise: always saved
on('startCombat',(s,k)=>{const u=s.ups.find(u=>u.id==='u_suri'&&!u.gone);if(!u||!u.store)return k();may(s,'surib','Suri Dunn',`Take a saved focus token? ${u.store} left.`,'Take 1','Save it',!s.focus,()=>{u.store--;mark('suritake');gainFocus(s,1);k()},k)});
// ---- a shot at an enemy that has just flown ----
on('moved',(s,m,bump,k)=>{seqEach(enemiesOf(s).filter(o=>upT(o,'u_trigger')&&!once(o,'trigger')&&!G.inCombat&&s.moved),(o,nx)=>{if(!s.alive||!o.alive)return nx();G.bonus={id:o.id,only:'T',target:s.id};const w=weaponsFor(o);G.bonus=null;if(!w.length)return nx();may(o,'trigger','Quick Trigger',`${s.name} flies past ${o.name}. Shoot now with 2 dice?`,'Shoot','No',true,()=>{setOnce(o,'trigger');bonusAttack(o,{only:'T',target:s.id},did=>{if(did)mark('trigger');nx()})},nx)},k)});
on('amodsEnd',(o,A,s)=>{if(A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn.nomod)o.length=0});
// ---- dice ----
on('amods',(o,A,s,d)=>{if(up(s,'u_runaway')&&A.w==='P'&&inFront(s,d)&&!A.used.includes('runaway'))o.push({k:'runaway',l:'Runaway Trooper: add a blank',d:'A blank you may reroll or change.',ai:!isHuman(s.side)&&(!!lockBy(s,d)||suriOK(s,d))})});
on('dmods',(o,A,s,d)=>{if(up(d,'u_runaway')&&inFront(d,s)&&!A.used.includes('runawayd'))o.push({k:'runaway',l:'Runaway Trooper: add a blank',d:'A blank you may reroll or change.',ai:!isHuman(d.side)&&suriOK(d,s)&&!A.used.includes('suridef')})});
AMOD.runaway=(A,s,d,k)=>{A.dice.push('blank');lg(s.side,`${sname(s)} adds a blank: ${diceText(A.dice)}.`);k()};DMOD.runaway=(A,s,d,k)=>{A.used.push('runawayd');A.def.push('blank');A.defN=A.def.length;lg(d.side,`${sname(d)} adds a blank: ${diceText(A.def)}.`);k()};
on('atkDice',(s,d,w,t)=>upT(s,'u_gap')&&t.obstructed?1:0);
on('damods',(o,A,s,d)=>{const h=[d].concat(friendsOf(d)).find(x=>up(x,'u_meddler')&&lockOn(x,s));if(h&&!A.used.includes('meddled')&&A.dice.some((f,i)=>!A.rr[i]))o.push({k:'meddled',l:'Mech "Meddler": force a reroll',d:'Choose 1 attack die: it must be rerolled.',ai:!isHuman(d.side)&&cnt(A.dice,'hit')+cnt(A.dice,'crit')>0})});
DAMOD.meddled=(A,s,d,k)=>{const pool=A.dice.map((f,i)=>i).filter(i=>!A.rr[i]),go=l=>{if(!l){A.used.pop();G.phase='damod';return refresh()}const i=l[0];A.dice[i]=ATK_FACES[rnd(8)];A.rr[i]=true;mark('meddler');lg(d.side,`A mech meddles: ${sname(s)} rerolls 1 die (${diceText(A.dice)}).`);k()};if(isHuman(d.side))return pickDice(d.side,'atk','Mech "Meddler": this die is rerolled',pool,1,go);go(aiSlipDie(pool))};
ARER.meddle=()=>({max:1,pool:rerollPool('all')});
on('locks',(l,s)=>up(s,'u_meddler')&&isHuman(s.side)?l.concat(friendsOf(s).filter(o=>within(o,s,3)).map(o=>o.id)):l);
on('spentFocus',(s,k)=>{if(G.atk)G.atk['sp'+s.id]=1;k()});
const pushy=(who,o,A,k)=>{if(!who||o.focus<1||A['sp'+o.id]||!o.alive)return k();mark('pushy');lg(o.side,`${sname(o)} is pushed into spending a focus token.`);spendFocus(o,k)};
on('amodDone',(s,d,A,k)=>pushy(up(d,'u_pushy'),s,A,k));on('dmodDone',(s,d,A,k)=>pushy(up(s,'u_pushy')&&A.w==='P',d,A,k));
READYX.x18=[rdy('rafe9+t_arrow+u_gap+u_warm mina rimsm+t_loop+m_hidden+u_burnout'),READY[1],READY[2]];
BOXPAGES.push((mv,pic,H)=>[{id:'x18',title:'Expansion: Compact heroes',size:[112,56],blocks:[
  ['row',pic('lancer2'),'Lancer II','Four more pilots of the Free Compact.'],['row',pic('hauler'),'Longhaul','Four more pilots, all with three attack dice.'],
  ['heading','What changes'],['line','<b>Hal Dekker</b> may start anywhere beyond range 3 of every enemy.'],['line','<b>Quick Trigger</b> shoots at range 1 while ships still move, once a round. Its dice cannot be changed.'],
  ['line','<b>Warm Thrusters</b> let a ship with 1 or 2 stress boost and roll. With <b>Flight Recorder</b> the stress of a red move comes after the action.'],
  ['line','<b>Burnout Booster</b> gives one slam to a large ship.']]}]);
