// ---------- x21: Guns and shields. Three new hulls, small ships that brace one side, bomblets and bombs laid out before the battle ----------
// From common knowledge, not in the card list: the wide arc of the Bulldog, which Raptor pilot flies for which side
EXPS.push({k:'x21',n:'Guns and shields',d:'Bulldog, Talon Brute and Raptor: a brace action, bomblets, minefields and rockets that stay loaded.'});
Object.assign(SHIPS,{
  bulldog:{n:'Bulldog gunship',model:'bulldog',ex:'x21',fac:0,arc:'H',atk:3,agi:1,hull:6,sh:3,acts:['F','RF'],nw:'shoots at the whole front half',dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[1,1,2,1,1,0],[1,1,2,1,1,0],[0,0,1,0,0,0],[0,0,3,0,0,0]])},
  brute:{n:'Talon Brute',model:'brute',ex:'x21',fac:1,atk:2,agi:2,hull:4,sh:1,acts:['F','TL','BR'],nw:'a turret and two missiles',dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[1,1,2,1,1,0],[0,0,1,0,0,3]])},
  raptor:{n:'Raptor bomber',model:'raptor',ex:'x21',fac:2,atk:3,agi:1,hull:5,sh:5,acts:['F','TL','BR'],title:1,nw:'ten hull and shields, many bombs',dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[3,1,2,1,3,0,0,0,3,3],[0,0,1,0,0,0],[0,0,3,0,0,0]])}});
addBox('x21',{
  wulfgar:{n:'Wulfgar Roan',ship:'bulldog',ps:7,pts:30,u:['T','C','C'],uniq:1,ab:'wulfgar',t:'While you have no shields and at least 1 damage card, roll 1 more attack die.'},
  lowen:{n:'Lowen Brask',ship:'bulldog',ps:5,pts:28,u:['T','C','C'],uniq:1,ab:'lowen',t:'When another friendly ship at range 1 defends, you may spend your brace token to add 1 evade result.'},
  dogvet:{n:'Bulldog Veteran',ship:'bulldog',ps:3,pts:26,u:['T','C','C']},
  dogrec:{n:'Bulldog Recruit',ship:'bulldog',ps:1,pts:24,u:['C','C']},
  kestrin:{n:'Lieutenant Kestrin',ship:'brute',ps:7,pts:22,u:['T','Tu','Ms','Ms'],uniq:1,ab:'kestrin',t:'When attacking, you may spend a focus token to cancel all blank and focus results of the defender.'},
  twoedge:{n:'"Two Edges"',ship:'brute',ps:4,pts:19,u:['T','Tu','Ms','Ms'],uniq:1,ab:'twoedge',t:'Once per round, after your attack with a card misses, you may attack with a different weapon.'},
  onyxbr:{n:'Onyx Wing Brute',ship:'brute',ps:5,pts:19,u:['Tu','Ms','Ms']},
  sentbr:{n:'Sentry Wing Brute',ship:'brute',ps:2,pts:17,u:['Tu','Ms','Ms']},
  freed:{n:'Captain Ormund, freed',ship:'raptor',fac:0,ps:8,pts:30,u:['T','Tu','Tp','Ms','C','Bo','Bo'],uniq:1,uid:'ormund',ab:'freed',t:'Friendly bombs need not hurt you. When an attack on a friendly ship crosses a friendly bomb token, that ship may add 1 evade result.'},
  ormund:{n:'Captain Ormund',ship:'raptor',ps:8,pts:30,u:['T','Tu','Tp','Ms','C','Bo','Bo'],uniq:1,uid:'ormund',ab:'ormund',t:'Once per round, you may stop a friendly bomb token from going off.'},
  solhex:{n:'Jonas Hexter',ship:'raptor',ps:6,pts:28,u:['T','Tu','Tp','Ms','C','Bo','Bo'],uniq:1,ab:'solhex',t:'You may drop bombs along a turn 1 instead of a straight 1.'},
  rimraid:{n:'Rim Raider',ship:'raptor',ps:3,pts:26,u:['T','Tu','Tp','Ms','C','Bo','Bo']},
  rimpir:{n:'Rim Pirate',ship:'raptor',ps:1,pts:24,u:['Tu','Tp','Ms','C','Bo','Bo']}},{
  u_loosef:{n:'Loose Rockets',slot:'Ms',takes:2,pts:2,t:'Attack (focus): keep the focus and this card. Attack 3, range 1-3. Your dice can only be changed by spending a focus token.',wpn:WPN(3,[1,3],{need:'F',onlyF:1})},
  t_havoc:{n:'Raider\'s Pride',slot:'Ti',pts:0,ship:'raptor',uniq:1,rm:['C'],addSlots:['Sy','SM'],t:'You gain a system slot and a salvaged mech slot, and lose your crew slot. Your salvaged mech must be a unique one.'},
  u_synch:{n:'Linked Turret',slot:'Tu',pts:4,t:'Attack (target lock): keep the lock. Attack 3, range 1-2, any direction. At a ship in your front arc you may reroll as many dice as your primary weapon value.',wpn:WPN(3,[1,2],{arc:'T',need:'TL',synch:1})},
  u_forest:{n:'Forest Commandos',slot:'C',pts:1,fac:0,t:'When attacking, you may reroll your focus results.'},
  u_intense:{n:'High Tempo',slot:'T',pts:2,small:1,twin:'u_intense2',t:'After you boost or barrel roll, you may take 1 focus or evade token. Then turn this card over.'},
  u_intense2:{n:'High Tempo, spent',slot:'T',pts:2,small:1,back:1,twin:'u_intense',t:'At the end of combat, you may spend 1 focus or evade token to turn this card back.'},
  u_selfless:{n:'For the Wing',slot:'T',pts:1,fac:0,small:1,uniq:1,t:'When a friendly ship at range 1 is hit, you may discard this card: you suffer all uncancelled hits instead of it.'},
  u_breach:{n:'Hull Welder',slot:'C',pts:1,t:'When you are dealt a faceup damage card, you may spend your brace token: it and all more this round are flipped facedown at once.'},
  u_bomblet:{n:'Bomblet Rack',slot:'Bo',takes:2,pts:3,uniq:1,keep:1,t:'When you reveal your dial, you may drop a bomblet; you keep this card. At the end of the Activation phase every ship at range 1 of it rolls 2 attack dice and suffers all hits and crits.',bomb:'bomblet'},
  u_voros:{n:'Hunter Voros',slot:'C',pts:2,uniq:1,fac:2,addSlot:'Bo',t:'You gain a bomb slot. Once per round, when an enemy rolls dice for a friendly bomb, you may make it reroll all focus and blank results.'},
  u_mapper:{n:'Sown Field Chart',slot:'Sy',pts:0,t:'After the ships are placed, you may discard bomb cards: their tokens go anywhere beyond range 3 of the enemy.'},
  u_r4e:{n:'Salvaged Mech "Fuse Box"',slot:'SM',pts:1,t:'You may take the actions printed on your torpedo and bomb cards while stressed.'},
  u_cruise:{n:'Long Run Missiles',slot:'Ms',pts:3,t:'Attack (target lock): discard this card, keep the lock. Attack 1, range 2-3. Roll 1 more die for each speed you flew this round, up to 4.',wpn:WPN(1,[2,3],{need:'TL',discard:1,speed:1})}});
// ---- the brace action: one side, until the End phase; the token is not used up ----
const braceSides=[{q:'fore',l:'Brace the front'},{q:'aft',l:'Brace the rear'}],braced=(d,s)=>d.brace&&(d.brace==='fore')===inArcs(d,s);
on('acts',(s,o)=>{if(!onBar(s,'RF')||(s.doneR||[]).includes('RF')||crit(s,'noact'))return;const th=enemiesOf(s).filter(e=>threatTo(e,e,s,s)>0),fr=th.filter(e=>inArcs(s,e)).length;o.push({a:'RF',l:'Brace',d:'+1 evade against every attack from that side this round.',opts:braceSides.map((x,i)=>Object.assign({p:Object.assign(add(s,mul(fwd(s.h+i*Math.PI),B(s)*.9)),{h:s.h+i*Math.PI})},x)),ai:!isHuman(s.side)&&(th.length>1||th.length&&!shotsNow(s).length)?(fr*2>=th.length?0:1):null})});
ACTS.RF=(s,i,rec,k)=>{const x=braceSides[i];if(!x)return false;rec();s.brace=x.q;mark('brace');lg(s.side,`${sname(s)} braces its ${x.q==='fore'?'front':'rear'}.`);fx('token',{id:s.id,k2:'evade'});k();return true};
on('cleanup',s=>{s.brace=null});TOKW.push(s=>s.brace?`braced ${s.brace==='fore'?'ahead':'behind'}: +1 evade against attacks from there`:'');
on('defRolled',(s,d,A,k)=>{if(braced(d,s)){A.def.push('evade');mark('braced');lg(d.side,`${sname(d)} is braced: 1 evade more (${diceText(A.def)}).`)}k()});
// ---- pilots ----
on('atkDice',s=>pilotHas(s,'wulfgar')&&!s.sh&&s.dmg.length?1:0);
on('dmods',(o,A,s,d)=>{const l=friendsOf(d).find(x=>pilotHas(x,'lowen')&&x.brace&&within(x,d,1));if(l)o.push({k:'lowen',l:`${l.name}: add 1 evade`,d:'Spends its brace token.',ai:1});
  if(G.bombs.some(b=>b.by===d.side&&segHitsPoly({x:s.x,y:s.y},{x:d.x,y:d.y},bombPoly(b)))&&[d].concat(friendsOf(d)).some(x=>pilotHas(x,'freed'))&&!A.used.includes('freed'))o.push({k:'freed',l:'Captain Ormund: add 1 evade',d:'The shot crosses a friendly bomb token.',ai:1})});
DMOD.lowen=(A,s,d,k)=>{const l=friendsOf(d).find(x=>pilotHas(x,'lowen')&&x.brace&&within(x,d,1));A.used.pop();l.brace=null;addDef(A,d,'evade',k)};DMOD.freed=(A,s,d,k)=>addDef(A,d,'evade',k);
on('defRolled',(s,d,A,k)=>{const n=cnt(A.def,'blank')+cnt(A.def,'focus');if(!pilotHas(s,'kestrin')||!s.focus||quelled(s)||pilotHas(d,'hex')||!n)return k();may(s,'kestrin',s.name,`Spend a focus token to cancel ${n} blank and focus results?`,'Cancel them','No',d.focus>0&&cnt(A.def,'focus')>0&&cnt(A.dice,'hit')+cnt(A.dice,'crit')>cnt(A.def,'evade'),()=>{mark('kestrin');A.def=A.def.filter(f=>f==='evade');A.defN=A.def.length;lg(s.side,`${sname(s)} leaves no way out: ${diceText(A.def)}.`);spendFocus(s,k)},k)});
on('afterAttack',(s,d,A,k)=>{if(A.hit||!s.alive||A.w==='P'||!pilotHas(s,'twoedge')||once(s,'twoedge'))return k();setOnce(s,'twoedge');bonusAttack(s,{any:1,notw:A.w},did=>{if(did)mark('twoedge');k()})});
// ---- bombs ----
BOMBN.bomblet='a bomblet';FUSED.push('bomblet');
on('bombDice',(d,s,t)=>{const c=G.ships.find(o=>o.alive&&o.side===t.by&&o.side!==s.side&&up(o,'u_voros')&&!once(o,'voros'));if(c&&d.some(f=>f==='focus'||f==='blank')){setOnce(c,'voros');mark('voros');d=d.map(f=>f==='focus'||f==='blank'?ATK_FACES[rnd(8)]:f);lg(c.side,`${sname(c)}'s hunter makes it worse: ${diceText(d)}.`)}return d});
BOMBFX.bomblet=(s,nx,t)=>{mark('bomblet');const d=bombDice(s,t,2);lg(s.side,`${sname(s)} is caught by the bomblet: ${diceText(d)}.`);dealDamage(s,cnt(d,'hit'),cnt(d,'crit'),null,nx)};
on('bombSafe',(s,t)=>pilotHas(s,'freed')&&t.by===s.side);
on('bombStop',(t,k,go)=>{const o=G.ships.find(o=>o.alive&&o.side===t.by&&pilotHas(o,'ormund')&&!once(o,'ormund'));if(!o)return go();const near=alive().filter(s=>polyPointDist(t,corners(s,B(s)))-BOMB_R<=RANGE),bad=near.filter(s=>s.side===t.by).length>near.filter(s=>s.side!==t.by).length;may(o,'ormund',o.name,`Stop the ${BOMBN[t.k].replace(/^an? /,'')} from going off? It stays on the mat.`,'Stop it','Let it go off',bad,()=>{setOnce(o,'ormund');mark('ormund');t.held=G.round;lg(o.side,`${sname(o)} keeps the ${BOMBN[t.k].replace(/^an? /,'')} asleep.`);k()},go)});
on('ways',(o,s)=>{if(pilotHas(s,'solhex'))o.push({k:'sl',l:'Drop it to the rear left',m:{s:1,t:'T',d:1}},{k:'sr',l:'Drop it to the rear right',m:{s:1,t:'T',d:-1}})});
on('deployed',(s,k)=>{if(!up(s,'u_mapper'))return k();const next=()=>{const l=s.ups.filter(u=>!u.gone&&UPGRADES[u.id].slot==='Bo'&&!UPGRADES[u.id].keep);if(!l.length)return k();const spots=[];for(let j=0;j<7;j++)for(let i=0;i<7;i++){const x=MAT*(i+.5)/7,y=MAT*(j+.5)/7;if(enemiesOf(s).every(e=>polyPointDist({x,y},corners(e,B(e)))>3*RANGE)&&!G.rocks.some(r=>inPoly({x,y},rockPoly(r)))&&!G.bombs.some(b=>len(sub(b,{x,y}))<60)&&!friendsOf(s).concat([s]).some(f=>polyPointDist({x,y},corners(f,B(f)))<50))spots.push({k:i+'_'+j,l:`${'ABCDEFG'[i]}${j+1}`,p:{x,y,h:0},b:24})}
    const kind=u=>UPGRADES[u.id].bomb||{u_mines:'mine',u_net:'net',u_scatter:'clus'}[u.id],put=(u,o)=>{spendCard(u);mark('mapper');const at=k=>G.bombs.push({id:'b'+(++G.nb),k:kind(u),x:o.p.x+k,y:o.p.y,by:s.side});at(0);if(kind(u)==='clus'){at(-32);at(32)}lg(s.side,`${sname(s)} lays out ${BOMBN[kind(u)]}.`);next()};
    if(!spots.length)return k();const u=l[0];if(isHuman(s.side))return ask(s.side,'mapper','Sown Field Chart',`Put ${BOMBN[kind(u)]} on the mat now?`,spots.concat([{k:'-',l:'Keep the bombs'}]),a=>a==='-'?k():put(u,spots.find(o=>o.k===a)));
    const m=l.find(x=>!FUSED.includes(kind(x)));if(!m)return k();const E=enemiesOf(s)[0];put(m,spots.sort((a,b)=>len(sub(a.p,E))-len(sub(b.p,E)))[0])};next()});
on('stressOK',s=>up(s,'u_r4e')?['PM','PN','PC','QT']:[]);
// ---- weapons and dice ----
on('amodsEnd',(o,A,s)=>{if(A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn.onlyF)for(let i=o.length;i--;)if(o[i].k!=='focus')o.splice(i,1)});
ARER.synch=(A,s)=>({max:primary(s),pool:rerollPool('all')});ARER.forest=()=>({max:9,pool:rerollPool('wired')});
on('amods',(o,A,s,d)=>{if(pilotHas(d,'hex'))return;if(A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn.synch&&inFront(s,d)&&!A.used.includes('synch')&&rerollPool('all').length)o.push({k:'synch',l:`Linked Turret: reroll up to ${primary(s)}`,d:'The target is ahead.',ai:reAI(s,'synch')});
  if(up(s,'u_forest')&&!A.used.includes('forest')&&rerollPool('wired').length)o.push({k:'forest',l:'Forest Commandos: reroll focus results',d:'Reroll any focus results.',ai:!isHuman(s.side)&&!s.focus})});
on('atkDice',(s,d,w)=>w.ui!=null&&UPGRADES[s.ups[w.ui].id].wpn.speed&&s.rev&&s.moved?Math.min(4,s.rev.s):0);
on('acted',(s,a,was,k)=>{if(!['BO','BR','EH'].includes(a)||!upT(s,'u_intense')||!s.alive)return k();const go=t=>{t==='focus'?gainFocus(s,1):s.evade++;turnCard(s,'u_intense');mark('intense');k()};if(isHuman(s.side))return ask(s.side,'intense','High Tempo','Take a token and turn this card over?',[{k:'focus',l:'Focus'},{k:'evade',l:'Evade'},{k:'-',l:'No'}],a=>a==='-'?k():go(a));go(shotsNow(s).length&&!s.focus?'focus':'evade')});
on('lateCombat',(s,k)=>{if(!upT(s,'u_intense2')||!(s.focus||s.evade)||once(s,'int2'))return k();setOnce(s,'int2');const go=t=>{const f=()=>{turnCard(s,'u_intense2');k()};if(t==='evade'){s.evade--;return f()}spendFocus(s,f)};if(isHuman(s.side))return ask(s.side,'intense2','High Tempo','Spend a token to turn this card back?',(s.focus?[{k:'focus',l:'Spend a focus token'}]:[]).concat(s.evade?[{k:'evade',l:'Spend an evade token'}]:[],[{k:'-',l:'No'}]),a=>a==='-'?k():go(a));go(s.focus?'focus':'evade')});
on('takeAll',(s,d,r,k)=>{const n=r.hits+r.crits,o=n>0&&friendsOf(d).find(o=>upT(o,'u_selfless')&&within(o,d,1));if(!o)return k();may(o,'selfless','For the Wing',`${d.name} is about to suffer ${n}. Should ${o.name} suffer it all instead?`,'Take it all','No',remaining(d)<=n&&remaining(o)>n,()=>{useUp(o,'u_selfless');mark('selfless');lg(o.side,`${sname(o)} throws itself in front of ${sname(d)}.`);const h=r.hits,c=r.crits;r.hits=r.crits=0;dealDamage(o,h,c,s,k)},k)});
on('card',(d,C,inter,k)=>{if(!C.faceup||!up(d,'u_breach'))return k();if(once(d,'breach')){C.faceup=false;mark('breach2');return k()}if(!d.brace)return k();const go=()=>{setOnce(d,'breach');d.brace=null;C.faceup=false;mark('breach');lg(d.side,`${sname(d)}'s welder closes the gap: the card goes facedown.`);k()};if(inter&&isHuman(d.side))return ask(d.side,'breach','Hull Welder','Spend your brace token to flip this damage card facedown?',[{k:'y',l:'Spend it'},{k:'n',l:'No'}],a=>a==='y'?go():k());go()});
READYX.x21=[rdy('wulfgar+u_adren+u_breach+u_hired+m_stealth lowen+u_selfless+u_breach+u_hired dogvet+u_oldinst+u_forest+u_scout'),rdy('kestrin+u_adren+u_synch+u_loosef twoedge+u_oldinst+u_loosef+u_ionturret onyxbr+u_loosef+u_twin sentbr+u_loosef'),rdy('ormund+t_havoc+u_mapper+u_bomblet+u_ionturret solhex+u_quake+u_voros+u_snap rimpir+u_twin')];
BOXPAGES.push((mv,pic,H)=>[{id:'x21',title:'Expansion: Guns and shields',size:[112,56],blocks:[
  ['row',pic('bulldog'),'Bulldog','Free Compact. Its primary weapon fires at the whole front half.'],['row',pic('brute'),'Talon Brute','Iron Armada. A heavier Talon with a turret and two missile slots.'],
  ['row',pic('raptor'),'Raptor','Outlaws; one captain flies it for the Free Compact. Ten hull and shields.'],
  ['heading','Brace'],['line','An action. Choose front or rear: until the End phase, every attack from there meets 1 evade more. The front is your firing arc.'],
  ['row',mv.bomb,'Bomblet','The rack is not used up. After all moves, every ship at range 1 rolls 2 attack dice and suffers hits and crits.'],
  ['line','<b>Sown Field Chart</b> puts bombs on the mat before the battle, beyond range 3 of the enemy.']]}]);
