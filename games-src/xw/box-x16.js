// ---------- x16: Armada veterans. No new hull: six pilots for the Maul and the Trident, titles that trade slots, a long-range scanner ----------
EXPS.push({k:'x16',n:'Armada veterans',d:'Three Maul and three Trident pilots, refits that give up slots, long-range scanners and a systems officer.'});
titleSlot('trident');titleSlot('maul');SLOTN.C4='Crew, up to 4 points';
addBox('x16',{
  tovar:{n:'Tovar Gant',ship:'maul',ps:8,pts:24,u:['T','Tp','Tp','Ms','Ms','Bo'],uniq:1,ab:'tovar',t:'Once per round, after you discard a talent card, it comes back at once.'},
  gammav:{n:'Gauntlet Squadron Veteran',ship:'maul',ps:5,pts:19,u:['T','Tp','Tp','Ms','Ms','Bo']},
  ashfall:{n:'"Ashfall"',ship:'maul',ps:3,pts:17,u:['Tp','Tp','Ms','Ms','Bo'],uniq:1,ab:'ashfall',t:'When you reveal your maneuver or after you take an action, you may use the action of one of your bomb cards for free.'},
  tineace:{n:'Tine Squadron Ace',ship:'trident',ps:6,pts:34,u:['T','Ca','Ms']},
  vessane:{n:'Vessane Roe',ship:'trident',ps:7,pts:35,u:['T','Ca','Ms'],uniq:1,ab:'vessane',t:'When you are dealt a faceup damage card, draw 3, resolve the one you choose and discard the others.'},
  countess:{n:'Countess Ilvane',ship:'trident',ps:5,pts:34,u:['T','Ca','Ms'],uniq:1,ab:'countess',t:'When you reveal a straight maneuver, you may fly it as a K-turn of the same speed and colour.'}},{
  t_x7:{n:'Racing Refit',slot:'Ti',pts:-2,ship:'trident',rm:['Ca','Ms'],t:'You lose your cannon and missile slots. After a speed 3, 4 or 5 maneuver that touches nothing, you may take a free evade action. Costs -2 points.'},
  t_xd:{n:'Gunboat Refit',slot:'Ti',pts:0,ship:'trident',t:'Once per round, after an attack with a cannon of 3 points or less, you may attack with your primary weapon.'},
  t_shut:{n:'Passenger Refit',slot:'Ti',pts:0,ship:'maul',rm:['Tp','Ms','Bo'],addSlots:['C4','C4'],t:'You lose your torpedo, missile and bomb slots and gain 2 crew slots for cards of up to 4 points each.'},
  m_long:{n:'Long Eye Scanner',slot:'Mo',pts:0,t:'You can lock ships at range 3 and beyond, but not at range 1-2. Only for ships with a torpedo and a missile slot.',needSlots:['Tp','Ms']},
  u_sysoff:{n:'Relay Officer',slot:'C',pts:2,lim:1,fac:1,t:'After you fly a green maneuver, another friendly ship at range 1 may lock an enemy.'}});
on('usedUp',(s,u)=>{if(UPGRADES[u.id].slot==='T'&&pilotHas(s,'tovar')&&!once(s,'tovar')){setOnce(s,'tovar');u.gone=false;mark('tovar');lg(s.side,`${sname(s)} keeps ${UPGRADES[u.id].n}: it comes back at once.`)}});
{const BM=['PM','PN','PC'],go=(s,k)=>{if(!pilotHas(s,'ashfall')||s.flags.bombed||!freeActs(s,a=>BM.includes(a.a)).length)return k();offerFree(s,a=>BM.includes(a.a),'ashfall',s.name,'Use the action of a bomb card for free?',ok=>{if(ok)mark('ashfall');k()})};
on('reveal',(s,R,k)=>go(s,k));on('acted',(s,a,was,k)=>BM.includes(a)||G.phase==='combat'||!s.moved?k():go(s,k))}
on('reveal',(s,R,k)=>{if(!pilotHas(s,'countess')||R.m.t!=='S'||!R.m.s)return k();const x=Object.assign({},R.m,{t:'K'}),b=B(s),go=()=>{R.m=x;mark('countess')};if(isHuman(s.side))return ask(s.side,'countess',s.name,`Fly ${mText(R.m)} as a K-turn?`,[{k:'n',l:'Keep it straight',p:finalPose(s,b,R.m),b},{k:'y',l:'Turn back at the end',p:finalPose(s,b,x),b}],a=>{if(a==='y')go();k()});if(aiBetter(s,x,R.m))go();k()});
on('faceups',(n,d)=>pilotHas(d,'vessane')?3:n);
on('flown',(s,m,green,k)=>{if(!up(s,'t_x7')||!m||m.s<3||s.bumped||s.rockHit||s.flags.deb)return k();offerFree(s,a=>a.a==='E','x7',UPGRADES.t_x7.n,`${s.name} may take a free evade action.`,ok=>{if(ok)mark('x7');k()},['E'])});
on('afterAttack',(s,d,A,k)=>{if(!up(s,'t_xd')||!s.alive||A.w==='P'||once(s,'xd')||UPGRADES[s.ups[A.ups].id].slot!=='Ca'||UPGRADES[s.ups[A.ups].id].pts>3)return k();setOnce(s,'xd');bonusAttack(s,{},did=>{if(did)mark('xd');k()})});
on('locks',(l,s)=>up(s,'m_long')?enemiesOf(s).filter(o=>!within(o,s,2)).map(o=>o.id):l);
on('flown',(s,m,green,k)=>{if(!green||!up(s,'u_sysoff'))return k();const fr=friendsOf(s).filter(o=>within(o,s,1)&&lockTargets(o).length);if(!fr.length)return k();
  const pick=f=>{if(!f)return k();const l=lockTargets(f),go=o=>{if(!o)return k();mark('sysoff');lg(s.side,`${sname(f)} locks ${sname(o)} for ${sname(s)}'s officer.`);acquireLock(f,o,k)};if(isHuman(f.side))return askShip(f.side,'sysoff2',f.name,'Lock onto which ship?',l,'No lock',go);go(aiLockPick(f,l))};
  if(isHuman(s.side))return askShip(s.side,'sysoff','Relay Officer','Which friendly ship at range 1 may lock an enemy?',fr.map(o=>o.id),'Nobody',pick);pick(fr.find(o=>!o.tl))});
for(const k of ['tineace','vessane','countess','tovar','gammav','ashfall'])PILOTS[k].own=1;
READYX.x16=[READY[0],rdy('countess+t_x7 tineace+t_xd+u_ionlance tovar+u_adren+m_long+u_plasma+u_quake'),READY[2]];
BOXPAGES.push((mv,pic,H)=>[{id:'x16',title:'Expansion: Armada veterans',size:[112,56],blocks:[
  ['row',pic('maul'),'Maul','Three more pilots. With <b>Passenger Refit</b> it carries crew instead of bombs.'],['row',pic('trident'),'Trident','Three more pilots and two refits.'],
  ['heading','What changes'],['line','A refit may take slots away. <b>Racing Refit</b> makes the ship 2 points cheaper.'],
  ['line','With <b>Long Eye Scanner</b> a ship locks at range 3 and beyond, and no longer at range 1 and 2.'],['line','<b>Gunboat Refit</b>: after a cheap cannon, fire the primary weapon too, once a round.']]}]);
