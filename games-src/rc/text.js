// ---------- card text: every effect is written out from its ops, so the text always matches what the game does ----------
const cap=s=>String(s).replace(/^./,x=>x.toUpperCase());
const WHO={all:'everyone',first:'the first player',actor:'the acting character',sp:'whoever has that injury',choose:'one castaway'};
const TERRN=t=>({beach:'beach',river:'river',plains:'plains',hills:'hills',mountains:'mountains'}[t]||t);
// the card words are what a person at the table would say: what happens, to whom, and what it means for us
function whoN(w){if(typeof w==='number')return G&&G.chars[w]?G.chars[w].nm:'a castaway';if(w==='first'&&G&&G.chars[G.first])return G.chars[G.first].nm;return WHO[w]||w}
const VERB={threat:'deal with a card',hunt:'hunt',build:'build',gather:'gather',explore:'explore',camp:'tidy the camp',rest:'rest'};
function tokText(job,t){const v=VERB[job];return {adv:`the next time we ${v}, a surprise card comes too`,reroll:`the next time we ${v}, a good throw must be thrown again`,time:`the next time we ${v}, it takes 1 more pawn`,wood:'the next thing we build with wood costs 1 more wood',black:`the next time we ${v}, the work is wasted: we get nothing`,beast:`the next time we ${v}, whoever goes loses 1 life unless we have a weapon`}[t]}
function bookText(){return {hexed:'fog rolls over 2 places (we pick them); work there takes 1 more pawn',stranded:'a storm breaks our palisade by 1',settlers:'bad crops: our camp gives half today',volcano:'ash falls on 2 places (we pick them); work there takes 1 more pawn'}[G&&G.scen]||(G&&G.scen==='raiders'?raidText():'')}
const raidText=()=>`raiders attack: ${G.sc.burnt>=3?'nobody is hurt':`each of us loses ${3-G.sc.burnt} life`}, and the camp must move to the next place`;
const an=w=>(/^[aeiou]/i.test(w)?'an ':'a ')+w;
const RN=(a,n)=>`${n} ${a==='pfood'?'dry food':RNAME[a]||a}`,by=a=>a>0?`goes up by ${a}`:`goes down by ${-a}`;
function opText(op){const [k,a,b,c]=op;const pl=(n,s)=>`${n} ${s}${n===1?'':'s'}`,v=one=>one;
  switch(k){
  case 'res':return `we get ${RN(a,b)}`;case 'resPer':return `we get 1 ${RNAME[a]} for each person`;
  case 'lose':return `we lose ${RN(a,b)}`;case 'loseAllRes':return 'we lose all our food, wood and fur';
  case 'wound':return `${whoN(a)} ${v('takes','take')} ${pl(b,'wound')}`;case 'det':return `${whoN(a)} ${v('gains','gain')} ${b} determination`;
  case 'ldet':return `${whoN(a)} ${v('loses','lose')} ${b} determination`;case 'ldetAll':return `${whoN(a)} ${v('loses','lose')} all determination`;
  case 'heal':return `${whoN(a)} ${v('heals','heal')} ${pl(b,'wound')}`;case 'morale':return `morale ${by(a)}`;
  case 'roof':return `our roof ${by(a)}${b==='shelter'?' (needs a shelter)':''}`;case 'pal':return `our palisade ${by(a)}${b==='shelter'?' (needs a shelter)':''}`;
  case 'weapon':return `our weapon ${by(a)}`;case 'weaponTo':return `our weapon drops to ${a}`;
  case 'roofOrPal':return `our roof or palisade ${by(a)}${b==='shelter'?' (needs a shelter)':''}`;case 'halfRoofOrPal':return 'we lose half our roof or half our palisade';case 'halfRoof':return 'we lose half our roof';
  case 'wx':return {rain:'a rain cloud comes tonight',snow:'a snow cloud comes tonight',storm:'a storm comes tonight',animals:'hungry animals may come tonight'}[a];
  case 'actTok':return tokText(a,b);case 'actTokOff':return `the warning on "${VERB[a]}" is gone`;
  case 'beastStr':return 'the next animal we hunt is 1 stronger';case 'nightFood':return 'tonight each person eats 1 more food';case 'nightWound':return 'everyone takes 1 wound tonight';
  case 'prod':return {nofood:'our camp gives no food today',nowood:'our camp gives no wood today',half:'our camp gives half today',plusWoodNoFood:'our camp gives 1 more wood but no food today',minusFood:'our camp gives 1 less food today',skip:'our camp gives nothing today'}[a]||'our camp gives less today';
  case 'noMix':return 'today two different people cannot work on the same job';case 'passFirst':return 'the next person goes first';
  case 'onlyActs':return `${whoN(a)} can only ${b.map(x=>VERB[x]).join(' or ')} today`;case 'pawnMinus':return `${whoN(a)} ${v('has','have')} only 1 pawn today`;case 'pawnMinusNext':return `${whoN(a)} ${v('has','have')} only 1 pawn tomorrow`;
  case 'noSkills':return `${whoN(a)} cannot use skills today`;case 'discardInv':return `${pl(a,'tool idea')} from the unused pile ${a===1?'is':'are'} thrown away`;case 'drawInv':return `${pl(a,'new tool idea')} can be made in the workshop`;
  case 'pickInv':return 'we pick a new tool idea for the workshop';case 'loseItem':return `we lose ${pl(a,'tool')} we made${b?'':' (if we have none, everyone takes 1 wound)'}`;case 'itemsAway':return 'our found items cannot be used today';
  case 'markItems':return '2 of our tools look worn (a later card may break them)';case 'loseMarked':return 'our worn tools break';case 'buildFree':return `we make ${a.map(x=>(INVENTIONS[x]||{}).n||x).join(' or ')} for free`;
  case 'mystery':{const p=[];for(const t of ['treasure','trap','creature'])if(a[t])p.push(pl(a[t],t));if(a.monOrTrap)p.push(`${a.monOrTrap} trap or creature`);return a.until?'we turn over mystery cards until we find a treasure':`we turn over ${a.draw?pl(a.draw,'mystery card'):'mystery cards'}${p.length?` (only ${p.join(', ')} can count)`:''}`}
  case 'disc':return `we find ${pl(a,'useful thing')}`;case 'startItem':return 'we find a new item';
  case 'fight':return `${b==='first'?whoN('first')+' fights':'we fight'} an animal of strength ${a.str}${a.wl?`, our weapon loses ${a.wl}`:''}${a.pal?`, our palisade loses ${a.pal}`:''}${a.food||a.fur?` (it gives ${[a.food?a.food+' food':'',a.fur?a.fur+' fur':''].filter(Boolean).join(' and ')})`:''}`;
  case 'huntDiscard':return `${pl(a,'animal')} ${a===1?'leaves':'leave'} our hunting grounds`;case 'huntTopBottom':return 'the next animal to hunt changes';case 'huntPeek':return 'we see which animal is next';
  case 'huntStrongest3':return 'a strong animal moves into our hunting grounds';case 'huntFightTop':return `${whoN('first')} fights the next animal`;case 'huntLootTop':return 'we get the food and fur of the next animal without a fight';
  case 'beastWaits':return 'an animal waits by the camp: we fight it tomorrow morning';case 'beastWaitToHunt':return 'the waiting animal goes back to the hunting grounds';
  case 'exhaustClosest':return `the ${{foodsrc:'food',fish:'fishing',parrot:'bird',wood:'wood'}[a]||a} spot nearest to camp is used up`;case 'unexhaust':return a==='any'?'one ruined spot on the island works again':`a used-up ${a==='foodsrc'?'food':a==='parrot'?'bird':a} spot works again`;
  case 'exhaustAdj':return `${pl(a,'food or wood spot')} next to camp ${a===1?'is':'are'} used up`;case 'exhaustTileAdj':return 'one whole place next to camp is used up';case 'unexhaustTile':return 'that place can be used again';
  case 'coverTerr':return `one ${TERRN(a)} place is spoiled: we cannot use it`;case 'uncoverTerr':return `the ${TERRN(a)} can be used again`;
  case 'inaccessAdj':return 'one place next to camp is cut off';case 'reaccess':return 'the cut-off place can be reached again';case 'moveCamp':return 'our camp must move to a place next door (we lose half our roof and palisade)';
  case 'restoreMove':return 'we get back roof and palisade lost in the move';case 'flushThreats':return 'every trouble card in camp strikes right now';case 'again':return 'the same thing happens once more';
  case 'book':return bookText()||'nothing extra happens here';case 'pick':return 'we choose one: '+a.map(x=>x.map(opText).join(' and ')||'nothing').join(', or ');
  case 'ifItem':return `if we have ${(INVENTIONS[a]||{}).n||a}: ${(b||[]).map(opText).join(' and ')||'nothing happens'}; if not: ${(c||[]).map(opText).join(' and ')||'nothing happens'}`;
  case 'ifWeapon':return `with weapon ${a} or more: ${(b||[]).map(opText).join(' and ')||'nothing happens'}; if not: ${(c||[]).map(opText).join(' and ')||'nothing happens'}`;
  case 'spWound':return `whoever does it gets a ${a} injury, which may hurt again later`;case 'spw':return `whoever has ${an(a)} injury: ${b.map(opText).join(' and ')}`;
  case 'tileTok':return {time:'work on that place takes 1 more pawn',beast:'that place is now dangerous',food:'that place gives 1 more food'}[a];case 'inaccessTok':return 'the place marked slow is cut off';case 'exhaustTok':return 'one place is picked clean';
  case 'exhaustHere':return 'that spot is used up';case 'exhaustHereAny':return 'one spot on that place is ruined';case 'coverTerrHere':return 'that place is spoiled for now';case 'exhaustCampFood':return 'the food at our camp is ruined';
  case 'gatherExtra':return 'we gather 1 more';case 'extraBuild':return 'we may build one more thing';case 'costTok':return `${a==='pal'?'the palisade':'the '+a} costs 1 more wood from now on`;
  case 'nightOut':return 'whoever does it sleeps away from camp';case 'keep':return `we keep this card to use (${ITEMLIKE[a]&&ITEMLIKE[a].uses>1?ITEMLIKE[a].uses+' times':'once'})`;case 'keepPawn':return `we get an extra pawn for ${a==='any'?'any job':'jobs: '+VERB[a]}${b&&b<99?' ('+b+' use)':''}`;
  case 'coverArrows':return 'we feel safer: morale drops hurt less';case 'peekTiles':return 'we see the next 3 places we could find';case 'campTok':return `our camp gives 1 more ${a}`;
  case 'charReroll':return 'the next good throw of whoever does it must be thrown again';case 'charRerollOff':return 'nobody has to throw again any more';case 'charRerollNext':return 'tomorrow whoever does it must throw a good die again';
  case 'strangeDisease':return 'a fever: 2 wounds for each person tonight';case 'loseDrawnTreasures':return 'treasures found now are lost';case 'reshuffleSelf':return 'this card goes back into the pile';
  case 'pileWood':return `${a} wood goes straight onto the signal pile`;case 'unfog':return `fog lifts from ${a} places`;
  default:return k}}
// what a kept treasure does as long as we have it (the rules live in engine.js and phases.js)
const KEEPX={m_backpack:'New land with a find: we look at 2 finds and keep the better one.',m_barrel:'Once a night: everyone gets 1 life back, and 2 food stays fresh.',m_blankets:'Keeps out 1 snow cloud, 3 times.',m_wine:'One night: 2 life back for one person.',m_boxes:'Food no longer spoils at night.',m_helmet:'In every fight: 1 life less lost.',m_clothes:'Every evening 1 snow cloud counts as rain.',m_rifle:'Weapon +3 for one fight.',e_surprise:'Weapon +3 for one fight.',m_saber:'Weapon +3 in any fight, but it costs 1 life each time.',ritualknife:'Weapon +3 in any fight, but it costs 1 life each time.',m_tmap:'Two pawns can follow it from the workshop: up to 2 treasures.',m_hammock:'Rest also gives 1 determination.',m_web:'Poison: the first castaway loses 1 life every night until we have Medicine.',sc_pistol:'Weapon +3 for one fight.',sc_powder:'The hungry animals throw is made again, once.',m_herbal:'A keepsake: it has no use in this version.',m_amulet:'A keepsake: it has no use in this version.'};
function opsText(list){if(!list||!list.length)return '';const t=list.map(opText).join('; ');return (t.charAt(0).toUpperCase()+t.slice(1)+'.').replace(/\beveryone (take|lose|gain|spend)\b/gi,'$&s')}
function reqText(r){if(!r)return '';const one=o=>[...(o.items||[]).map(x=>(INVENTIONS[x]||{}).n||x),o.weapon?`weapon ${o.weapon}`:'',...Object.entries(o.res||{}).map(([k,n])=>`${n} ${RNAME[k]}`)].filter(Boolean).join(' + ');return r.alt?r.alt.map(one).join(' or '):one(r)}
// full text of any card, for the card list and tooltips
function cardText(c){const o=[];
  if(c.th){o.push(`<b>Event:</b> ${opsText(c.ev)||'no immediate effect.'}`);const th=c.th;o.push(`<b>Threat action — ${th.n}</b> (${th.pw==='1-2'?'1 or 2 pawns':th.pw+' pawn'+(th.pw>1?'s':'')}${th.req&&reqText(th.req)?', needs '+reqText(th.req):''}): ${th.rw1?`1 pawn: ${opsText(th.rw1)} 2 pawns: ${opsText(th.rw2)}`:opsText(th.rw)||'discard the card.'}`);o.push(`<b>If ignored:</b> ${opsText(c.te)||'nothing happens.'}`);return o.join('<br>')}
  if(c.deck){if(c.decide)o.push(`<b>Choose:</b> ${opsText(c.decide[0])||'leave it'} <i>or</i> ${opsText(c.decide[1])||'keep it'} and shuffle the card into the event deck.`);else o.push(opsText(c.ops)||'No effect now.');if(c.shuffle&&!c.decide)o.push('Shuffle this card into the event deck.');if(c.ev)o.push(`<b>Later, as an event — ${c.ev.n}:</b> ${opsText(c.ev.ops)}`);return o.join('<br>')}
  if(c.type){o.push(opsText(c.ops)||KEEPX[c.k]||'No effect.');if(c.keep)o.push('Keep this card.');if(c.stop)o.push('Stop drawing mystery cards.');if(c.shuffle)o.push('Shuffle it into the event deck.');if(c.ev)o.push(`<b>Later, as an event — ${c.ev.n}:</b> ${opsText(c.ev.ops)}`);return o.join('<br>')}
  return ''}
