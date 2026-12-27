// All story text for the tutorial, the turn strip and the quick game lives here, so it can be edited in one place. (Story-mode scenes: ../../campaign.json.)
// Guide: Old Ysolde the Bog Chieftain (you lead the Reedfolk). Rival: Tamsin of the Gate (the Salt Crown). Names come from campaign.json `cast`.
// A function value gets helpers from the game (G, cinfo, ...) at the moment it is shown. Bubbles: at most 2 short lines.
var TBSTORY={
  guide:'ysolde', rival:'tamsin',
  quick:{intro:'The king is dead. The reed beds are yours to hold.',
    win:'The crown is yours, and the marshes sing your name.',lose:'{W} take the throne this time. Gather your people and ride again.',tie:'Neither banner falls. The Favour decides the crown.'},
  // chapters of the tutorial prologue: first step id, title, opening beat, payoff beat (shown after the last step of the chapter)
  // the tutorial's lines live in ui12.js (tutSteps): one sentence per step, no story pop-ups over the board
  chapters:[],
  tut:{},
  // the Goal card (first screen of Learn to play, start of every quick game, Goal button): one sentence, at most 3 bullets
  goalCard:{learn:'Learn to play',win:'Have the most Influence when the last round ends.',
    how:['Win a region\u2019s Clash to claim a location. It pays Influence.','Your Herald on that location adds +1 and steals from rivals.','Bid high to take a road card first. You keep its power.']},
  // coached first game (free play): one line the first time a rule matters; a function gets the live game. id = rule in TUTORIAL-COVERAGE.md
  coach:{
    welcome:'The king is dead. Three regions, six locations: hold them and you hold the Throne. Play any card you like; I will speak up when a rule matters.',
    goal:'Influence is your score. The most when the last round ends wears the crown.',
    bid:'Each round starts with a secret bid. Tap a card, then the glowing spot.',
    bids:()=>{const b=G.bstr||[],m=b[0],t=b[1];return m>t?'Your '+m+' beats Tamsin\'s '+t+': you choose first.':m<t?'Tamsin\'s '+t+' beats your '+m+': she chooses first.':'A tie goes to the higher on the Order Track.'},
    kc:'The top bid takes a Kingdom Card first. You keep its power.',
    herald:'Place your Herald on a location. It pays if you win that region.',
    place:'Hide one card at each region. Put big cards where you want to win.',
    supp:'Each Supporter adds +1 in a region\u2019s first fight. Tap a region, then Done.',
    order:'You pick which region fights first. Tap them in order.',
    clash:()=>{const ev=UI.card&&UI.card.ev;if(!ev||!ev.tot)return '';const t=ev.tot,me=t[0],o=Math.max(...Object.keys(t).filter(s=>+s!==0).map(s=>t[s]));return ev.winner===0?'Cards flip: your '+me+' beats '+o+'. The region is yours.':ev.winner<0?'Cards flip: '+me+' each. Nobody wins here.':'Cards flip: Tamsin\'s '+o+' beats your '+me+'. Hide bigger cards where you want to win.'},
    claim:'You won the region. Claim one of its two locations.',
    score:()=>'You have '+myInf()+' Influence now. Tamsin has '+rivInf()+'.',
    round:'Round over. Supporters on the map go to the Lost Pile and played cards are discarded.',
    later:['Day and Night commands (Ambush, Retreat, Flank, Deadly)','Autumn: Govern and Journey, Lore, your Site of Power','Councils, the Favour and Tactics','An empty deck: your hand gets one card smaller','Tied Clashes: the tied players may add a card and clash again; if nobody adds one, nobody scores']
  },
  // the always-visible line, by decision kind (<= 2 short lines)
  // what this move wins me and what the rival threatens: never the best move itself (the bulb gives advice when asked)
  ask:{bid:()=>'Pick a card to bid in secret.\nThe highest bid takes a road card first.',
    bidRes:'Take a road card, or keep your card.\nYour bid card stays under it.',
    edict:'Set every rival bid to 0 with Royal Audit?',
    herald:()=>'Place your Herald on a lit place.\n+1 if you win there. '+tbThreat(),
    place:()=>{const rs=[...new Set(TB.moves(G,vs()).filter(m=>m.r!=null).map(m=>m.r))];return 'Pick a card '+(rs.length===1?'for '+REG[rs[0]].replace(/^The /,'')+'.':'to hide in a region.')+'\n'+(tbThreat()||'One per region. The highest total wins.')},
    clashOrder:()=>'Tap the region that fights '+['first','second','last'][Math.min(2,(UI.ord||[]).length)]+'.\n'+tbThreat(),
    location:()=>'You won: claim a place.\n'+[0,1].map(i=>G.clash?G.clash.r*2+i:-1).filter(l=>l>=0).map(l=>LOCN[LK(l)]+' +'+tbPays(vs(),l)+' '+PLACE_WORDS[LK(l)]).join(', ')+'.',
    castle:'Put a card into a Council, or skip.\nGift of Bell Tower: a card with votes.',
    wilderness:'Send a card away for Lore, or skip.\nGift of Standing Stones.',
    shrine:'Put used cards under your deck, or skip.\nGift of Wishing Well.',
    ossuary:'Throw away hand cards, or skip.\nThey go to your used pile.',
    siteBuy:()=>'Buy a stronger card, or keep your Lore.\nYou have '+G.pl[vs()].lore+' Lore.',
    occupier:'Pick a weak card to give up.\nIt lies under your new road card.',
    applause:'Pick your turn slot.',
    discardPick:'Tap a card to discard.',
    tie:'Tap a card to break the tie, or Pass.\nBoth sides are level.',
    menu:'Use a power now, or go on.',
    menuSpring:()=>'Send Supporters to a region, or go on.\nEach adds +1, then is lost. '+tbThreat(),
    menuDay:()=>'Use a power, or count the Clash.\n'+TBSTORY.ask.dayScore(),
    dayScore:()=>{const P=preview(),m=vs();if(!P||P.tot[m]==null)return '';const mate=(P.pairs||[]).find(p=>p.includes(m))||[m],o=Math.max(0,...Object.keys(P.tot).filter(s=>!mate.includes(+s)).map(s=>P.tot[s])),w=tbBest(m,P.r);
      return (mate.length>1?'With your ally: ':'')+(P.tot[m]>o?'You lead '+P.tot[m]+' to '+o:P.tot[m]===o?'It is level at '+o:'You are behind '+P.tot[m]+' to '+o)+'. '+(tbChange(P,m)||'A win pays +'+w+'.')},
    menuAutumn:()=>taught('lore')||taught('govern')?'Tap a lit card, or end the round.\nJourney: Lore to buy cards. Council: a bonus.':visibleActs(TB.moves(G,vs())).some(m=>m.t==='act')?'Use a power, or end the round.':'Nothing to do yet.\nEnd the round.',
    menuAutumnCard:'Choose what this card does.'},
  // Kingdom Cards: what each one does, in one short line (the full text is one tap away)
  kc:{1:'Lore from played cards',2:'In a Council: +1',3:'Followers: 1-2 votes',4:'Saves hand size, once',5:'+5 to your bids',6:'Burn a Tactic: 3 Lore',7:'A free card of yours',8:'1-Lore cards: +1 Lore',9:'+3 to steal a card',10:'Votes from one region',11:'Claims there pay you +1',12:'Pathfinders pay +1',13:'No Lore: +1 Influence',14:'Take a used card',15:'Favour without disc',16:'Votes for hand size +1',17:'Hand size +1',18:'Council cards return',19:'New hands for anyone',20:'Take a laid card back',21:'Send equal cards home',22:'Move your Supporters',23:'Peek, then swap yours',24:'Push out Council cards',25:'Swap for a lost card',26:'Trade for 2 road cards',27:'You set the turn order',28:'Borrow a rival\u2019s Favour',29:'Copy any lost card',30:'Move any Heralds, once',31:'Lost cards come back',32:'Take a played card',33:'Removed cards return',34:'See 2 more cards',35:'Heirs remove cards',36:'A Follower comes back',37:'Engines stay on map',38:'Big card wins a place',39:'Your Heir can move',40:'Swap in a laid card',41:'Your Heir stays on',42:'2 Supporters return',43:'Halve rivals once',44:'Leave a lost Clash',45:'Add a hidden card',46:'+5 in one Clash, once',47:'One region: no powers',48:'A Tactic works again',49:'Rival cards lose powers',50:'One card removes all',51:'Survive one Clash'},
  wait:'Waiting for {n} to choose...'
};

// Influence seat s gets for claiming location l now: the place, +1 for his own Herald there, +1 from every rival Herald on it
function tbPays(s,l){const h=G.pl[s].herald===l;return DD.LOCS[LK(l)][2]+(h?1+G.pl.filter(p=>p.seat!==s&&p.herald===l&&p.inf>0).length:0)}
// what makes a total differ from the cards on the table, in a few words
function tbChange(P,m){const who=s=>s===m?'your ':sideName(s)+'\u2019s ';const d=P.dead.slice().sort((a,b)=>(((b.id/100)|0)===m)-(((a.id/100)|0)===m))[0];
  if(d){const n=who((d.id/100)|0)+TB.cardName(G,d.id);return n.charAt(0).toUpperCase()+n.slice(1)+' falls at Night: not counted.'}
  const x=[];for(const s in P.brk)for(const b of P.brk[s])if(b.k)x.push(who(+s)+(b.k==='sup'?b.l:b.l.replace(/:.*| \(.*/g,''))+(b.k==='half'?'':' +'+b.n));
  return x.length?'Counted: '+x.slice(0,2).join(', ')+'.':''}
function tbBest(s,r){return Math.max(tbPays(s,2*r),tbPays(s,2*r+1))}
// what the strongest rival is after: his Herald is public, and a win there pays him; a very short phone has no room for it
function tbThreat(){if(innerHeight<620)return '';const me=vs(),R=G.pl.filter(p=>p.seat!==me&&p.herald>=0&&!G.reg[p.herald>>1].done).sort((a,b)=>tbPays(b.seat,b.herald)-tbPays(a.seat,a.herald))[0];if(!R)return '';
  const n=sideName(R.seat);return n+' wants '+LOCN[R.herald]+': +'+tbPays(R.seat,R.herald)+'.'}
