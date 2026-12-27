/* ---------- expansion switches and setup: cultists, tower, berserk, menace, costumes, curses ---------- */
/* c: what the start screen says next to the name; duo is only for two monsters */
const EXPS=[
 {k:'evo',n:'Secret powers',c:'72 cards',d:'Evolutions: each monster has its own 8 cards. Start with one; whenever you resolve three hearts, pick another. Keep them secret and play them when their text allows.'},
 {k:'cult',n:'Cultists',c:'tokens',d:'Resolve four of a kind to gain a cultist. Spend one at any time for a heart, an energy or an extra reroll.'},
 {k:'tower',n:'The Spire',c:'3 levels',d:'If you are already in the city, resolve four 1s to climb a level of the Tower. Levels 1 and 2 give hearts and energy each turn. Reaching the top wins at once.'},
 {k:'bers',n:'Rampage',c:'1 die',d:'Resolve four claws to go on a rampage and roll the rampage die too. Gaining hearts calms you down.'},
 {k:'wick',n:'Menace gauge',c:'10 tiles',d:'Each three 1s gives 2 menace and each three 2s gives 1 (up to 10). At 3, 6 and 10 take a menace tile.'},
 {k:'cost',n:'Costume Party',c:'12 cards',d:'Everyone starts in a costume with a power. Smash a monster with 3+ claws to buy its costume off its back.'},
 {k:'curse',n:'Curses',c:'24 cards',d:'A curse changes the rules for everyone. The Omen Die can swap it, punish you or bless you, and the Brass Beetle protects its holder from some curses.'},
 /* more: the later boxes, listed under Options; on the start card only while they are on */
 {k:'draft',n:'Secret power draft',c:'evolutions',more:1,d:'Mix the secret powers of all monsters in the game. Take one, pass the rest to the left, until everybody has eight. Needs Secret powers.'},
 {k:'m2',n:'Pangolash, Tidemaw, Gizmole',c:'3 monsters',more:1,d:'Three more monsters, each with its own 8 secret powers.'},
 {k:'gift',n:'Gift cards',c:'11 cards',more:1,d:'Eleven more power cards are shuffled into the deck.'},
 {k:'gift2',n:'Wild Mutation',c:'1 card',more:1,d:'One more power card that finds secret powers. Needs Secret powers.'},
 {k:'gift3',n:'Stray gifts',c:'7 cards',more:1,d:'Seven more power cards, each once given away as a gift.'},
 {k:'m3',n:'Wickerwraith, Nightnip',c:'2 monsters',more:1,d:'Two monsters of the night, with their orange dice. Some of their secret powers are gifts: hand them to a monster you wound.'},
 {k:'m4',n:'Dreadmurk',c:'1 monster',more:1,d:'The old dreamer hands out madness tokens. With Secret powers it brings the Cultists.'},
 {k:'m5',n:'Cragback',c:'1 monster',more:1,d:'The stone ape and its Darling, a card that changes hands with every hit.'},
 {k:'m6',n:'Sandhowl',c:'1 monster',more:1,d:'The desert hound: exactly one of a face is what it wants.'},
 {k:'m7',n:'Sabervolt',c:'1 monster',more:1,d:'The machine cat with two forms: upright it buys, on all fours it hunts. With Secret powers it brings the Rampage die.'},
 {k:'m8',n:'Emberling',c:'1 monster',more:1,d:'A small lava crab that is hard to hit.'},
 {k:'wick2',n:'Menace: second sides',c:'10 tiles',more:1,d:'The Menace gauge with the other side of its ten tiles.'},
 {k:'wmix',n:'Menace: mixed sides',c:'10 tiles',more:1,d:'The Menace gauge with one side of each tile, drawn at random.'},
 {k:'orig',n:'Origin cards',c:'14 cards',more:1,d:'Fourteen more power cards are shuffled into the deck.'},
 {k:'tour',n:'Later single cards',c:'4 cards',more:1,d:'Four more power cards, each given away on its own.'},
 {k:'mask',n:'Masks and challenges',c:'18 cards',more:1,d:'Everyone wears a mask. Challenge a monster that stays in the city and take its mask, worth 2 stars.'},
 {k:'m10',n:'Suplexor',c:'1 monster',more:1,d:'The four-armed star of the ring, with its own 8 secret powers.'},
 {k:'m11',n:'Sicklehop and three more',c:'4 monsters',more:1,d:'Four later monsters, each with its own 8 secret powers.'},
 {k:'duo',n:'Duel city',c:'energy, no ★',two:true,d:'Only with two monsters: moving into the city gives 1 energy instead of 1 star, and starting your turn there gives 1 energy instead of 2 stars.'}];
const BFACES=['C2','E2','O','C','C','E'];   /* rampage die: double claw, double energy, ouch (lose 1 heart), claw, claw, energy */
const FFACES=['FE','FW','FS','FA'];        /* Omen Die: eye, water, snake, ankh */
function faceOf(d){return d.t==='b'?BFACES[rnd(6)]:d.t==='f'?FFACES[rnd(4)]:FACES[rnd(6)]}
/* which second side is printed on the back of which first side */
const WPAIR={w_dev:'w_last',w_eter:'w_under',w_skul:'w_spit',w_tire:'w_barb',w_cyb:'w_flux',w_lair:'w_sonic',w_regen:'w_all',w_panic:'w_defend',w_anti:'w_final',w_sky:'w_burst'};
function exSetup(done){
  G.tower=[-1,-1,-1];G.pl.forEach(p=>{p.cult=0;p.wk=0;p.stats={dmg:0,stars:0,cards:0,city:0,kos:0}});
  /* ten tiles with two sides each: first sides, second sides, or one side of each by chance; never turned over in the game */
  const A=Object.keys(WTILES),B=Object.keys(WTILES2),T=exOn('wmix')?A.map(k=>rnd(2)?WPAIR[k]:k):exOn('wick2')?B:A;G.wtiles={3:T.slice(0,4),6:T.slice(4,8),10:T.slice(8)};
  if(exOn('curse')){G.curseDeck=shuffle(Object.keys(CURSES));G.curseDisc=[];G.curse=G.curseDeck.pop();G.scarab=G.pl.length-1;
    if(G.curse==='k_ra')G.pl.forEach(q=>{if(q.hp>8)q.hp=8});
    lg(-1,`Curse in play: ${CURSES[G.curse].n}: ${CURSES[G.curse].x} ${mname(P(G.scarab))} starts with the Brass Beetle.`)}
  if(!exOn('cost')){done();return}
  const pool=shuffle(Object.keys(COSTUMES));
  seq(G.pl.slice(),(p,next)=>{const two=[pool.pop(),pool.pop()];
    ask(p.i,'Pick your costume',`${mname(p)}, choose the costume you start the game in. The other goes into the power card deck.`,two.map(k=>({k,l:COSTUMES[k].n,d:COSTUMES[k].x})),
      ()=>two.slice().sort((a,b)=>COSTUMES[b].v-COSTUMES[a].v)[0],k=>{p.cards.push(k);G.deck.push(two.find(x=>x!==k));lg(p.i,`${mname(p)} dresses up in the ${COSTUMES[k].n}.`);next()},{nocancel:true})},
    ()=>{G.deck.push(...pool);shuffle(G.deck);done()})}
function exDice(p){const x=[];if(exOn('bers')&&p.tok.berserk)x.push({f:BFACES[rnd(6)],k:false,x:true,t:'b'});if((exOn('curse')&&!G.tf.nofate)||G.evoOn&&(hasE(p,213)||others(p).some(q=>hasE(q,217))))x.push({f:FFACES[rnd(4)],k:false,x:true,t:'f'});return x}
