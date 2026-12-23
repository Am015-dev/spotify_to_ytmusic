// ===== The rules book (shell/gx-rules.js). Content follows rules-notes.md; at most 90 words a page. =====
(function(){
const S=(x,vb)=>`<svg viewBox="0 0 ${vb||'64 64'}">${x}</svg>`,ship=(x,y,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0-12L8 10 0 5-8 10z" fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></g>`;
const B='#3f8cff',R='#e0304a',line=(d,c)=>`<path d="${d}" fill="none" stroke="${c||'#f3f3ff'}" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round"/>`;
const mv={green:()=>S(line('M32 50V20','#56e39a')+ship(32,50,0,B)+`<g opacity=".7">${ship(32,16,0,'#56e39a')}</g>`),white:()=>S(line('M20 50C20 32 40 32 44 20')+ship(20,50,0,B)+`<g opacity=".7">${ship(45,16,25,'#f3f3ff')}</g>`),
  half:()=>S(line('M18 54V34Q18 18 34 18H42','#ff5a6a')+ship(18,54,0,B)+`<g opacity=".8">${ship(47,24,180,'#ff5a6a')}</g>`),debris:()=>S('<g fill="#8b95a8" stroke="#cfd6ea"><path d="M10 40l14-5 3 6-14 5zM30 22l12 3-2 7-12-3zM40 42l12-6 4 6-12 6zM18 18l8-4 3 5-8 4z"/></g>'+ship(32,52,0,B)),
  red:()=>S(line('M22 50V14Q32 4 42 14V20','#ff5a6a')+ship(22,50,0,B)+`<g opacity=".8">${ship(42,26,180,'#ff5a6a')}</g>`),
  bump:()=>S(line('M32 56V44')+ship(32,48,0,B)+ship(32,20,90,R)),edge:()=>S('<path d="M4 16H60" stroke="#ffc86b" stroke-width="3" stroke-dasharray="5 4"/>'+ship(32,14,0,B)),
  loop:()=>S(line('M20 54V38Q20 22 40 16','#ff5a6a')+ship(20,54,0,B)+`<g opacity=".8">${ship(43,14,225,'#ff5a6a')}</g>`),
  roll:()=>S(line('M22 34H40')+ship(16,34,0,B)+`<g opacity=".7">${ship(48,34,0,'#7fd4ff')}</g>`),boost:()=>S(line('M32 44V26')+ship(32,50,0,B)+`<g opacity=".7">${ship(32,18,0,'#7fd4ff')}</g>`),
  turret:()=>S('<circle cx="32" cy="32" r="28" fill="rgba(255,200,107,.3)" stroke="#ffc86b" stroke-width="2.5"/>'+ship(32,32,0,B)),rear:()=>S('<path d="M32 32L14 4h36zM32 32L14 60h36z" fill="rgba(255,200,107,.3)" stroke="#ffc86b" stroke-width="2.5" stroke-linejoin="round"/>'+ship(32,32,0,R)),
  ion:()=>S('<circle cx="32" cy="32" r="24" fill="#0b1430" stroke="#7fd4ff" stroke-width="4"/><path d="M36 12L22 35h9l-3 17 15-24h-9z" fill="#7fd4ff"/>'),bomb:()=>S('<circle cx="30" cy="42" r="11" fill="#30364f" stroke="#ff9d4a" stroke-width="3"/><circle cx="30" cy="42" r="4" fill="#ff9d4a"/>'+ship(30,14,0,B)),
  back:()=>S(line('M32 24V46','#ff5a6a')+ship(32,16,0,B)+`<g opacity=".8">${ship(32,50,0,'#ff5a6a')}</g>`),command:()=>S(line('M22 40L42 24','#ffc86b')+ship(18,44,0,B)+ship(46,20,0,B)),
  tow:()=>S('<circle cx="32" cy="32" r="24" fill="#0b1430" stroke="#c79bff" stroke-width="4"/><path d="M20 16v18a12 12 0 0 0 24 0V16h-8v18a4 4 0 0 1-8 0V16z" fill="#c79bff"/>'),dock:()=>S(line('M32 34V60','#7fd4ff')+ship(32,20,0,B)+`<g opacity=".8">${ship(32,52,180,'#7fd4ff')}</g>`),
  sat:()=>S('<circle cx="32" cy="32" r="9" fill="#cfd6ea"/><path d="M6 24h15v16H6zM43 24h15v16H43z" fill="#3f6fc4" stroke="#cfd6ea" stroke-width="2"/>'),init:()=>S('<circle cx="32" cy="32" r="25" fill="#ffc86b"/><text x="32" y="43" text-anchor="middle" font-size="32" font-weight="800" fill="#1a1a2e">1</text>')};
// hulls with a painted picture show it, the others the drawn model from the battlefield, else a plain ship
const PAINTED=['lancer','talon','anvil','needle','razor','warden','maul','herald','hauler','keel','kestrel'],pic=(k,col)=>PAINTED.includes(k)&&col==null?'media/ship-'+k+'.webp':()=>{const u=typeof V3!=='undefined'&&V3.art&&V3.art[k+':'+(col!=null?col:SHIPS[k].fac)];return u?'<img alt="" src="'+u+'">':S(ship(32,34,0,[B,R,'#39c27f'][col!=null?col:SHIPS[k].fac]))},dv=(f,k)=>die(f,k).match(/<svg.*<\/svg>/s)[0],D=(f,k)=>()=>dv(f,k).replace('0 0 48 52','-8 -6 64 64'),H=k=>()=>HP[k]();
const exAttack=()=>{const dice=a=>a.map(([f,k])=>`<span style="display:inline-block;width:38px;margin-right:8px">${dv(f,k)}</span>`).join('');
  return `<svg viewBox="0 0 420 116"><path d="M56 58L330 6V110z" fill="rgba(255,200,107,.22)" stroke="#ffc86b" stroke-width="2"/><path d="M142 41V75M228 24V92M314 8V108" stroke="#ffc86b" stroke-width="1.5" stroke-dasharray="4 4"/><g fill="#fff" font-size="17" font-weight="700"><text x="108" y="64">1</text><text x="180" y="64">2</text><text x="292" y="50">3</text></g><g transform="translate(46 58) scale(1.5)">${ship(0,0,90,B)}</g><g transform="translate(262 62) scale(1.5)">${ship(0,0,250,R)}</g></svg><div style="padding:4px 14px 14px">${dice([['hit','atk'],['hit','atk'],['focus','atk']])}<span style="display:inline-block;width:20px"></span>${dice([['evade','def'],['blank','def'],['blank','def']])}</div>`};
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Destroy <b>every enemy ship</b> before yours are gone.'],
  ['row',H('me'),'Your ships','Blue, and they start at the bottom.'],
  ['row',H('foe'),'Enemy ships','Red, and they start at the top.'],
  ['row',H('hull'),'Hull','A ship is destroyed when its damage reaches its hull.'],
  ['row',H('shield'),'Shields','They take damage before the hull does.'],
  ['line','A battle has no time limit. A [[missions|mission]] is won only by its own goal.']]},
 {id:'round',title:'Your turn in four steps',blocks:[
  ['line','Both sides play every step together.'],
  ['step','<b>Plan.</b> Choose a move for each of your ships in secret. Then tap Fly.'],
  ['step','<b>Move.</b> Ships fly one by one, <b>lowest pilot skill first</b>. After flying, each takes [[actions|one action]].'],
  ['step','<b>Combat.</b> Ships [[shoot|shoot]] one by one, <b>highest pilot skill first</b>.'],
  ['step','<b>End.</b> Unused focus and evade tokens go away. Target locks and stress stay.'],
  ['note','A skilled pilot moves late, so they see where the others went, and shoots early.']]},
 {id:'plan',title:'Choosing a move',blocks:[
  ['line','Tap your ship, then tap the place where it should fly. The colour tells you how hard the move is.'],
  ['row',mv.green,'Green: easy','Takes away one stress token.'],
  ['row',mv.white,'White: normal','Nothing else happens.'],
  ['row',mv.red,'Red: hard','Gives the ship one stress token.'],
  ['row',H('stress'),'Stress','A stressed ship takes no actions and may not fly red. If its move is red, the enemy picks another one for it.'],
  ['note','The red move that turns back flies straight, then turns the ship around.']]},
 {id:'way',title:'Things in the way',blocks:[
  ['row',mv.bump,'Another ship','You stop just before it and lose your action. Ships that touch cannot shoot each other.'],
  ['row',H('rock'),'An asteroid','Fly through or onto it: you lose your action and roll one attack die for each asteroid touched. A hit is 1 damage, a crit is a critical. While you stand on it you cannot shoot.'],
  ['row',mv.edge,'The edge','If any part of the ship leaves the battlefield, the ship is destroyed.'],
  ['note','A ship that is stopped while turning back keeps facing the old way.']]},
 {id:'actions',title:'Actions',blocks:[
  ['line','After it flies, a ship takes one action. Its card shows which ones it knows.'],
  ['row',H('tFocus'),'Focus','Later, turn all your focus results into hits or evades.'],
  ['row',H('tEvade'),'Evade','Later, add one evade to your defence.'],
  ['row',H('tLock'),'Target lock','Mark an enemy. When you shoot it, reroll any dice you like.'],
  ['row',mv.roll,'Barrel roll','Slide sideways. You choose where along the side you stop.'],
  ['row',mv.boost,'Boost','Fly a short extra move.'],
  ['note','A ship cannot take the same action twice in one round.']]},
 {id:'shoot',title:'Shooting',blocks:[
  ['step','<b>Pick a target.</b> It must be in your firing arc, at range 1 to 3. Each ship shoots once.'],
  ['step','<b>Roll to attack.</b> Roll as many red dice as your weapon value.'],
  ['step','<b>Change your dice.</b> Use focus or a target lock.'],
  ['step','<b>The target defends.</b> It rolls as many green dice as its agility, then uses its tokens.'],
  ['step','<b>Compare.</b> Each evade cancels one hit. Hits go first, crits last. What is left is [[damage|damage]].'],
  ['table',[['Where','Extra die'],['Range 1','+1 attack'],['Range 3','+1 defence'],['Past an asteroid','+1 defence']]]]},
 {id:'dice',title:'Dice',blocks:[
  ['row',D('hit','atk'),'Hit','1 damage.'],
  ['row',D('crit','atk'),'Crit','1 critical damage.'],
  ['row',D('evade','def'),'Evade','Cancels one hit or crit.'],
  ['row',D('focus','atk'),'Focus','Counts only if you spend a focus token.'],
  ['row',D('blank','atk'),'Blank','Nothing.'],
  ['note','The extra dice for range are for main weapons only. A die can be rerolled once per attack. Red has 3 hits, 1 crit, 2 focus; green has 3 evades, 2 focus.']]},
 {id:'example',title:'One attack',blocks:[
  ['example',exAttack,'Your Lancer has a weapon of 3. The enemy Talon is at range 2, with an agility of 3.'],
  ['step','You roll 3 red dice: hit, hit, focus.'],
  ['step','You spend your focus token. The focus becomes a third hit.'],
  ['step','The Talon rolls 3 green dice: one evade, two blanks.'],
  ['step','3 hits minus 1 evade leaves <b>2 damage</b>.'],
  ['step','The Talon has no shields, so it has 1 of its 3 hull left.']]},
 {id:'damage',title:'Damage',blocks:[
  ['row',H('shield'),'Shields first','Each hit or crit takes one shield away while there are any.'],
  ['row',H('hull'),'Then the hull','A hit is a damage card face down. It counts as 1.'],
  ['row',D('crit','atk'),'A crit','A damage card face up. It counts as 1 and has an effect. Read it on the ship.'],
  ['line','Some effects can be repaired with an action. The card says so.'],
  ['line','There are 33 damage cards. Seven are a Hull Rupture, which counts as 2.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',mv.init,'Who is first','The side with fewer squad points chooses who has initiative. If the points are equal, the second side has it.'],
  ['row',H('rock'),'Six asteroids','Take turns. Each goes beyond range 2 of every edge and beyond range 1 of the others.'],
  ['line','Then the side without initiative picks its edge. The far edge turns the rocks half round.'],
  ['row',H('me'),'Your ships','Lowest pilot skill first. Place them within range 1 of your edge, facing any way.'],
  ['line','Drag a piece, turn it, then press Place. <b>Auto-place</b> does it for you.'],
  ['note','First game: one ship against two. Play: 100 points on each side.']]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Same pilot skill'],['line','The side with initiative goes first. In combat both still shoot, even if the first shot destroys the other ship.'],
  ['heading','Both sides destroyed'],['line','If both last ships are destroyed in the same round, the game is a draw.'],
  ['heading','Who changes the dice'],['line','The defender may change the attack dice first, then the attacker. Defence dice are rolled after that.'],
  ['heading','Target locks'],['line','A new lock replaces the old one. Locks on a destroyed ship are gone.'],
  ['heading','Timed battle'],['line','In Options you can play 20 minutes. Then the most points destroyed wins.']]},
 {id:'missions',title:'Mission: The Envoy',blocks:[
  ['line','In a mission only its own goal wins. You can play either side.'],
  ['row',pic('herald'),'One side guards the shuttle','It wins when the shuttle leaves over the far edge.'],
  ['row',pic('talon'),'The other side hunts it','It wins when the shuttle is destroyed. Each lost hunter is replaced.'],
  ['heading','The shuttle'],
  ['line','It may move first each round, straight 2 or bank 1. Crits count as hits.'],
  ['line','A friend within range 1 may take the action <b>Protect</b>. It gives the shuttle an evade token.']],size:[112,64]},
 {id:'mission2',title:'Mission: Broken Drive',blocks:[
  ['row',H('me'),'One ship with a broken drive','It flies only at speed 1 and 2. From round 5 it may leave over either player\'s edge and win.'],
  ['row',H('foe'),'The hunters','They win when they destroy it. They start within range 1 of either player\'s edge.'],
  ['row',H('rock'),'Six asteroids','The hunters place them, beyond range 1 of the broken ship and of each other.'],
  ['note','The broken ship starts beyond range 3 of both players\' edges.']]},
 {id:'mission3',title:'Mission: Silent Relay',blocks:[
  ['row',mv.sat,'Scan the satellites','A raider on a satellite may scan it instead of shooting. It then carries the data.'],
  ['row',H('me'),'Raiders','They win when all satellites are scanned and a carrier leaves over its own edge.'],
  ['row',H('foe'),'Defenders','They win when every raider is destroyed, or no satellite is left. Each lost defender is replaced.'],
  ['line','If a carrier is destroyed, its data is lost and its satellites leave the game.'],
  ['line','A raider that touches a defender on a satellite may scan it too.']]},
 {id:'ships',title:'Ships of the Free Compact',size:[112,56],blocks:[
  ['row',pic('lancer'),'Lancer','Heavy fighter of the core set. Focus and target lock.'],
  ['row',pic('anvil'),'Anvil','Wave 1. Slow, tough bomber.'],
  ['row',pic('needle'),'Needle','Wave 2. Quick, can boost and evade.'],
  ['row',pic('hauler'),'Longhaul freighter','Wave 2. Large, with a turret.'],
  ['row',pic('keel'),'Keel','Wave 3. Strike fighter with 5 shields.'],
  ['row',pic('kestrel'),'Kestrel','Wave 3. Small courier. It never turns back.'],
  ['note','Tap <b>Ships</b> to read every ship in play. All finished waves are on. The title switches them on or off.']]},
 {id:'ships2',title:'Ships of the Iron Armada',size:[112,56],blocks:[
  ['row',pic('talon'),'Talon','Light fighter of the core set. Focus, barrel roll and evade.'],
  ['row',pic('talon'),'Talon Prime','Wave 1. A Talon with shields and a target lock.'],
  ['row',pic('razor'),'Razor','Wave 2. Fast and sharp, without shields.'],
  ['row',pic('warden'),'Warden gunship','Wave 2. Large, shoots forwards and backwards.'],
  ['row',pic('maul'),'Talon Maul','Wave 3. Bomber with 6 hull.'],
  ['row',pic('herald'),'Herald shuttle','Wave 3. Large. It can stand still.']]},
 {id:'weapons',title:'Turrets, ion and bombs',blocks:[
  ['row',mv.turret,'Turrets','They shoot in every direction.'],
  ['row',mv.rear,'Warden gunship','Its main weapon also shoots backwards.'],
  ['row',mv.ion,'Ion','1 damage and an ion token. Next round the ship flies straight 1, without an action. Large ships need two tokens.'],
  ['row',mv.bomb,'Bombs','Dropped behind the ship. They explode after all ships moved and hit everyone at range 1.'],
  ['row',mv.bomb,'Mines','They explode when a ship touches them.'],
  ['note','Some upgrades let the defender change the attack dice first.']]},
 {id:'x4',title:'Expansion: Razor aces',size:[112,56],blocks:[
  ['row',pic('razor'),'New pilots','Five more Razor pilots. Switch the box on under Options, Expansions.'],
  ['heading','What changes'],['line','A ship may carry one modification. With <b>Bare Airframe</b> a Razor pilot of skill 5 or higher carries two different ones.'],
  ['line','Everything else stays as it was.']]},
 {id:'x7',title:'Expansion: Cloaks and strike craft',size:[112,56],blocks:[
  ['row',pic('midge'),'Midge','Small, cheap patrol fighter of the Free Compact.'],
  ['row',pic('heron'),'Heron','Free Compact. Fast, with every basic action but boost.'],
  ['row',pic('trident'),'Trident','Iron Armada. Three of everything, and an easier K-turn.'],
  ['row',pic('shade'),'Shade','Iron Armada. Four attack dice, and it can cloak.'],
  ['heading','Cloak'],['line','Cloaking is an action. A cloaked ship has 2 more agility and cannot attack.'],
  ['line','It stays cloaked until it decloaks: before the first ship moves, it may slide sideways or ahead along a straight 2. Then it flies its dial as usual.'],
  ['line','Decloaking is no action and no maneuver, so stress does not stop it. It may not end on a ship, on a rock or off the mat.'],
  ['heading','Ion missiles'],['line','They give 2 ion tokens at once, enough for a large ship.']]},
 {id:'x8',title:'Expansion: Compact aces',size:[112,56],blocks:[
  ['row',pic('needle'),'Needle','Two aces. One card gives a talent slot, another saves 2 points.'],
  ['row',pic('keel'),'Keel','Two aces, and room for a crew member.'],
  ['heading','What changes'],['line','A card can cost less than nothing: it makes your squad cheaper.'],
  ['line','<b>Delay Circuit</b> sets pilot skill to 0 while ships move. In combat the ship has its own skill again.'],
  ['line','If two cards set a pilot skill, the latest one counts.']]},
 {id:'x9',title:'Expansion: Heavy movers',size:[112,56],blocks:[
  ['row',pic('drifter'),'Drifter','Free Compact. Large, with a turret, and it can barrel roll.'],
  ['row',pic('anvilhead'),'Anvilhead','Iron Armada. Large, 12 hull, a turret, and no defense dice.'],
  ['heading','What changes'],['line','<b>Mirel Sandoz</b> flies through rocks without harm. On a rock she still cannot shoot, unless Gunner Steadfast is aboard.'],
  ['line','Ships never block a shot. A large ship with <b>Interposing Bulk</b> does: the defender rolls 1 more die.'],
  ['line','<b>Open Road</b> lets a Drifter fire its cannon in every direction, but not its primary weapon.']]},
 {id:'x10',title:'Expansion: Rim Outlaws',size:[112,56],blocks:[
  ['line','A third side. Switch the box on, then pick it under Options, Factions. A squad still flies for one side only. Both players may fly for the same side.'],
  ['row',pic('adder'),'Adder','Three attack dice, and it can both roll and boost.'],
  ['row',pic('gnat'),'Gnat','The cheapest nimble ship. A title gives it a heavy weapon.'],
  ['row',pic('reaver'),'Reaver drone','Large but quick. Linked drones share their abilities.'],
  ['heading','Loops'],['row',mv.loop,'Loop','Always red. Fly the bank, then turn the ship to face back the way it came.'],
  ['line','If a ship is in the way, it stops short as usual and does not turn round.'],
  ['heading','New slots'],['line','<b>Salvaged mech</b>: outlaw Anvils carry these. They are no normal mechs.'],['line','<b>Illicit</b>: mostly one-shot tricks.']]},
 {id:'x10b',title:'Rim Outlaws: old ships, new pilots',size:[112,56],blocks:[
  ['row',pic('warden',2),'Warden','Four pilots, with an illicit slot.'],['row',pic('midge',2),'Midge','Four pilots, with an illicit slot.'],
  ['row',pic('anvil',2),'Anvil','Four pilots, with a salvaged mech.'],['row',pic('kestrel',2),'Kestrel','Four pilots, with an illicit slot.'],
  ['line','<b>Feedback Rig</b> works instead of an attack, against 1 enemy at range 1.'],
  ['line','<b>Last Word Charge</b> also hits friends at range 1.'],
  ['line','With <b>Second Trigger</b> an Anvil fires its primary weapon, then a turret card, both only to the front.']]},
 {id:'x12',title:'Expansion: Heavy ordnance',size:[112,56],blocks:[
  ['row',pic('mule'),'Mule','Free Compact. A bomber with a turret, and it can slam.'],['row',pic('bulwark'),'Bulwark','Iron Armada. Room for six bombs, torpedoes and missiles.'],
  ['row',pic('barge'),'Barge','Outlaws. Large. Its primary weapon fires at the whole front half.'],['row',pic('jackal'),'Jackal','Outlaws. Three attack dice on a small hull.'],
  ['heading','Slam'],['line','An action: fly another maneuver with the speed you just flew. Then no attack this round. It is never a free action.'],
  ['heading','Escape Pod'],['line','A Barge with <b>Double Hull</b> launches it when it is destroyed. It starts where the Barge was.']]},
 {id:'x12b',title:'Heavy ordnance: bombs',size:[112,56],blocks:[
  ['row',mv.ion,'Ion charge','Goes off after all moves: every ship at range 1 gets 2 ion tokens.'],
  ['row',mv.bomb,'Snare net','The ship that touches it suffers 1 damage, gets 2 ion tokens and skips its action.'],
  ['row',mv.bomb,'Scatter mines','Three small mines. Each rolls 2 attack dice: hits and crits are 1 damage each.'],
  ['line','Nets and mines go off when a base or a move touches them, at once if they are dropped onto a ship.'],
  ['line','<b>Spare Racks</b> let you use every torpedo, missile and bomb card one more time.']]},
 {id:'x13',title:'Expansion: Second generation',size:[112,56],blocks:[
  ['row',pic('lancer2'),'Lancer II','Free Compact. One shield more than the old Lancer, and it can boost.'],['row',pic('talon2'),'Talon II','Iron Armada. A Talon with a shield and a target lock.'],
  ['line','They have a slot for <b>tech</b> cards. They fly with the ships of their side.'],
  ['heading','New on the mat'],['row',mv.half,'Half roll','Fly the turn, then turn a quarter more the same way. With a ship in the way it stops short and does not roll.'],
  ['row',mv.debris,'Debris cloud','Three of the six obstacles. Touching one: 1 stress, and after your action roll 1 die: a crit is 1 critical damage. You may still attack.']]},
 {id:'x13b',title:'Second generation: damage cards',blocks:[
  ['line','With this box switched on, both sides draw from the new damage deck. It also has 33 cards, 7 of them Hull Ruptures.'],
  ['line','<b>Dazzled Pilot</b>: no attack at your next chance.'],['line','<b>Shaken Pilot</b>: no straight moves on your next dial.'],['line','<b>Loose Fin</b>: white moves give stress.'],
  ['line','<b>Open Gash</b>: from the next round, all damage cards come faceup.'],['line','<b>Chain Blast</b>: a die that may deal another crit.'],['line','<b>Misfiring Guns</b>: 1 attack die fewer with every weapon.'],
  ['line','Most of them can be repaired with an action. The card on the ship says how.']]},
 ...BOXPAGES.flatMap(f=>f(mv,pic,H)),
 {id:'modes',title:'Squads and teams',blocks:[
  ['heading','Build your own squad'],['line','In Options choose <b>Custom squads</b>. You have 100 points. A named pilot or crew member may be in it once.'],
  ['heading','Upgrades'],['line','A pilot shows which kinds it can carry. Every ship has room for one modification.'],
  ['heading','Teams'],['line','Two partners can share a side on one screen. Each plans and flies their own ships.'],
  ['heading','Online'],['line','Two players, each on their own screen. Look for Play online in Options.']]},
 {id:'keys',title:'Camera and keys',blocks:[
  ['table',[['To do this','Use'],['Turn the view','Drag'],['Move the view','Right-drag, or two fingers'],['Zoom','Wheel, or pinch'],['Look from above','T'],['Press the lit button','Enter'],['Pick a choice in the list','1 to 9'],['Skip','S'],['Pause the computer','P']]]]},
 {id:'about',title:'About this version',blocks:[
  ['line','Ship values, pilots, upgrades and damage cards follow the first edition. The core box and three waves have 12 ship classes, 57 pilots and 57 upgrades. Each later box has its own page here.'],
  ['line','Names, texts, pictures and ship models are ours.'],
  ['line','Our own reading: the size of a satellite, and exactly where the shuttle starts. A battle without a winner stops after 100 rounds, and points destroyed decide.'],
  ['line','Not included yet: most boxes after 2015, very large ships, teams of three.']]}];
GXR.init({key:'nebula-aces',title:'Rules',pages:PAGES,opens:'[data-a="rules"]',onClose:()=>schedule(),
  colors:{paper:'#f5f7fb',ink:'#141a30',soft:'#434b66',line:'#cbd2e2',head:'#16204a',go:'#ffc45c',goInk:'#141a30',tile:'#16204a'}});
})();
