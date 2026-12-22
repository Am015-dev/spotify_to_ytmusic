// ---------- Learn: one real game with the whole table visible. A helper explains each thing the first time it matters and proposes a move with its reason. ----------
function learnStart(){beginGame({seats:['human','ai'],lv:['normal','easy'],ex:{},learn:true})}
const LEARN={
  bid1:()=>'Most points win, and coins are points. Take a free place.',
  bid2:()=>'You have two markers, so you play twice each round. Bid again.',
  look:()=>{const r=ideas()[0];return r?`Flags are ideas. I would take +${r.pts}, the most points now. Touch that tile.`:'Touch a tile: you see where its people can go.'},
  walk:()=>'People drop one by one. The last joins its own colour, and you take them all.',
  hand:()=>'Touch the next tile to drop one. The last must join its own colour.',
  vizier:()=>`Advisors stay with you: 1 point each, 10 more if you have more than ${P(1).nm}.`,
  elder:()=>'Sages stay with you: 2 points each, or spend them on djinns.',
  merchant:()=>'Traders bring goods from the front of the market. Collect different kinds.',
  builder:()=>'Masons earn 1 coin each for every blue tile around them.',
  assassin:()=>'Shadows remove one person. Empty a tile that way and it is yours too.',
  oasis:()=>'A palm grows here: 3 points for whoever holds this tile.',
  village:()=>'A palace is built here: 5 points for whoever holds this tile.',
  sacred:()=>'At a Shrine 2 Sages buy a djinn: points, and often a power.',
  small:()=>'A Stall sells one of the first 3 goods for 3 coins.',
  large:()=>'A Grand Bazaar sells two of the first 6 goods for 6 coins.',
  sell:()=>'Keep goods for a bigger set: 5 kinds are worth 21. Now end your turn.',
  second:()=>{const r=ideas()[0];return `Your second turn, and the table has changed.${r?` My idea now: +${r.pts}.`:''}`},
  last:()=>'A last camel is down: after this round the game ends.'};
function learnKey(p){if(G.phase==='bid')return G.bidQueue.filter(m=>m.p===p.i).length===2?'bid1':'bid2';if(G.endTrig&&!G.learn.seen.last)return 'last';
  if(G.step==='move'){if(G.move)return UI.plan?null:'hand';if(UI.from!=null)return 'walk';return G.learn.seen.look&&G.learn.seen.look!==G.turn?'second':'look'}
  if(G.step==='tribe')return G.act.color;if(G.step==='tile')return G.board[G.act.tile].k;if(G.step==='sell')return p.res.length?'sell':null;return null}
// a text belongs to the turn in which it was first needed; after that the table speaks for itself, and the helper only proposes
function learnLine(t,p){if(!G.learn||UI.replaying)return null;const k=learnKey(p),s=G.learn.seen;if(!k||!LEARN[k])return null;if(G.q||UI.pend||UI.sell||UI.mk.length||UI.shot)return null;
  // the first way I look at gets the rule, every other one its own result
  if(k==='walk'){if(!UI.pick2)return null;const id=UI.pick2.s+'>'+UI.pick2.e;if(s.walk&&s.walk!==id)return null;s.walk=id;return LEARN.walk()}
  if(s[k]&&s[k]!==G.turn)return k==='look'||k==='second'?proposal():null;s[k]=G.turn;
  if(autoMove()&&s.ok!==k+G.turn)UI.holdLine=k+G.turn;return LEARN[k]()}
function proposal(){const r=ideas()[0];return r?`I would start at ${the(G.board[r.s])} with the flag: ${tellWalk(r)}`:null}
