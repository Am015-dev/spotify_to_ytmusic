// ===== The rules book (shell/gx-rules.js). Content follows engine.js and rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function(){
const tile=k=>'media/'+(k)+'.webp',T=(t,k,n)=>()=>tile(VB.tileStem({t,k,n})),crate=g=>'media/goods-'+g+'.webp';
const die=(v,c)=>h('div.die',{style:'--sc:'+(c||VB.SEATCOL[0])+';cursor:default;animation:none;width:52px;height:52px;font-size:30px;border-width:4px;border-radius:12px'},[h('span.dv',{text:v})]);
const D=(v,c)=>()=>die(v,c),silver=()=>{const c=coin();c.style.cssText+=';width:44px;height:44px;box-shadow:0 0 0 3px #6d7278';return c},meeple=()=>MEEPLE;
const hex=(t,x)=>{const e=hexEl(t,{size:84,col:x});return e};
/* one field of two Building spaces: a Beacon stands, the Mint is going on the 3 */
const exField=()=>{const space=h('span',{style:'position:relative;display:inline-block'},[hex(null,'bld'),h('b',{text:'3',style:'position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#1d140a'})]);
  return h('div',{style:'display:flex;align-items:center;justify-content:center;gap:4px;padding:16px 8px;--hex:84px'},[h('img',{src:tile(VB.tileStem({t:'bld',k:'tower'})),alt:'',style:'width:96px'}),space,h('span',{style:'width:24px'}),die(4),h('b',{text:'\u2192',style:'font-size:30px;padding:0 6px'}),die(3)]);};
const CR=n=>()=>crestEl(n,60),FR=(a,b)=>()=>pairEl({a,b},29),ST=()=>h('div.stone',{style:'position:static;transform:none;--z:44px'});
/* the add-on boxes: what each one changes, one page each */
const BOXPAGES=[
 {id:'boxes',title:'Add-ons',blocks:[
  ['line',m=>m.page?'Every add-on has its own switch, under Add-ons before a full game.':'These are in this game:'],
  ['step','[[box-x1|More estates]]',m=>m.x1||m.x3||m.x7||m.x12],['step','[[box-x4|Boundary stones]]',m=>m.x4],['step','[[box-x2|Odd tiles and halls]]',m=>m.x2||m.x5||m.x6],['step','[[box-x8|Pedlar\u2019s road]]',m=>m.x8],['step','[[box-x11|Crests]]',m=>m.x11],['step','[[box-x13|Orchard terraces]]',m=>m.x13],['step','[[box-x9|Two on one estate]]',m=>m.x9],['step','[[box-x10|Lone steward]]',m=>m.x10],['step','[[box-x14|Paper steward]]',m=>m.x14]]},
 {id:'box-x1',title:'More estates',blocks:[
  ['line','Eight more estates. Everybody is dealt one of them.',m=>m.x1],['line','A contest estate is chosen like the first ten.',m=>m.x3||m.x7],['line','Estates 21 and 22 are chosen like the first ten. Keeps stand as castles, the points have a figure for each player.',m=>m.x12],
  ['heading','Keep ties (a choice)',m=>m.x1],['line','A new tile must touch a keep, or reach one over built spaces of its own colour. A new keep goes anywhere next to your land.',m=>m.x1],
  ['row',T('castle'),'Fetch a keep','Both dice and 5 points bring a keep nobody took into your storage.',m=>m.x1]]},
 {id:'box-x4',title:'Boundary stones',blocks:[
  ['row',ST,'Three stones','They stand at three corners of your estate.'],
  ['line','Join two of them with built spaces: 10, 8, 6, 4 or 2 points, by season. Join the third: the same again.'],
  ['line','First to join all three: 5, 6 or 7 points more with 2, 3 or 4 players. Second: 2, 3 or 4.'],
  ['note','You are dealt one of eight estates made for the stones. Seven of those are our own drawings.']]},
 {id:'box-x2',size:[68,68],title:'Odd tiles and halls',blocks:[
  ['row',T('bld','hoist'),'Hoist','Use any building\u2019s effect at once. At the end it counts as any one building.',m=>m.x2],['row',T('pas','flock',2),'Swans','2 points and one other herd in the field. 2 again for every later pasture there.',m=>m.x2],
  ['row',T('know','k27'),'Front Bench','Level on the banner track, you go first.',m=>m.x2],['row',T('know','k28'),'Hiring Bell','1 silver buys 2 workers, any time in your turn.',m=>m.x2],
  ['row',T('bld','pale'),'Pale Hall','An action with the white die. Workers may change its number.',m=>m.x5],['row',T('way'),'Waystation','2 silver, beside the back lane. Fits any colour, one in a field. The field counts one larger.',m=>m.x6]]},
 {id:'box-x8',title:'Pedlar\u2019s road',blocks:[
  ['line','You get 5, 4 or 3 road tiles with 2, 3 or 4 players. Each has three spaces.'],
  ['step','Sell crates: they go on your road one by one, from the left.'],['step','A crate with the number of its space earns the reward at once.'],['step','Road full? The rest is sold as always.'],
  ['row',D(4,'#8a7f68'),'An example','The space says 4 and 4 workers. A crate of 4 brings them.'],['note','Lay it yourself: move your tiles before your first move.']]},
 {id:'box-x11',title:'Crests',blocks:[
  ['row',CR(12),'Doubles','Two equal dice may fetch a crest from that stall instead of two actions. Workers may help.'],
  ['row',T('castle'),'On a keep','Each crest needs a keep of yours. A new one may replace an old one.'],['row',silver,'The price','1 silver a crest at the end of every season, before the mines pay. Or it is gone.'],
  ['line','Crests are worth 12, 8 or 4 points at the end. The strongest rules are worth the least. Touch one to read it.']]},
 {id:'box-x13',title:'Orchard terraces',blocks:[
  ['row',FR(0,3),'Pairs of trees','A die takes the pair with its number. A pair fills two places in storage.'],['line','A die plants a pair on a space with its number. Start on the lowest layer, then touch your trees.'],
  ['line','You get both rewards of the space, in any order. Silver buys a pair from the store instead of a back-lane tile.'],['line','A full layer brings a bonus fruit of your choice. At the end each bonus fruit scores one area:'],
  ['table',[['Trees','1','2','3','4','5','6'],['Points','1','3','6','10','15','21']]]]},
 {id:'box-x9',title:'Two on one estate',blocks:[
  ['line','Four players. Partners sit across and build one estate of 73 spaces.'],['step','Shared: land, silver, workers, crates, lore and two storage places.'],['step','Your own: dice, points, banner and two storage places.'],
  ['line','Each team starts with 2 silver and 3 crates. The first team has 3 workers, the other 5.'],['line','Both partners\u2019 points count together. A tie goes to the team with more empty spaces.']]},
 {id:'box-x10',title:'Lone steward',blocks:[
  ['line','Fill all 37 spaces in 25 rounds. Only barge spaces lead across the river.'],['step','Each round one tile leaves the stall of the white die.'],['step','A barge loads one stall; all other crates are lost. Then 5 crates may buy a turned tile for any colour.'],
  ['step','A whole colour lets you build a back-lane tile at once.'],['step','Reach the target: back to 0, a free action, and the next target is 5 lower.'],['note','End lore scores when built. Silver may buy the last missing points.']]},
 {id:'box-x14',title:'Paper steward',blocks:[
  ['line','It has two cards. The white die picks one, its own die picks a stall. It takes the first tile that fits.'],['line','A full card scores. It also sells, buys in the back lane and wins colour bonuses. It hires nobody and reads no lore.'],
  ['line','At the end: 4 a lore tile, 1 a crate, silver and reserve tile, 2 a tile on open cards. You need more points than it has.'],['note','Not with waystations, one estate for two, or the lone steward.']]}];
/* a page of the add-ons is in the book when one of these is in play; what an add-on changes on a base page is one line there with a link */
const NEED={boxes:'x1 x2 x3 x4 x5 x6 x7 x8 x9 x10 x11 x12 x13 x14','box-x1':'x1 x3 x7 x12','box-x2':'x2 x5 x6'},MORE={
 turn:[['x11','Two equal dice may fetch a [[box-x11|crest]] instead.'],['x13','A die may also take or plant a pair of trees in the [[box-x13|orchard]].']],
 sell:[['x8','Sold crates go on your [[box-x8|road]] and may bring rewards.']],
 lane:[['x6','A [[box-x2|waystation]] lies beside the back lane for the same price.'],['x13','Or buy a pair of trees from the [[box-x13|orchard]] store.']],
 fields:[['x4','Joining the [[box-x4|boundary stones]] scores too.']],
 seasons:[['x11','At the end of a season every [[box-x11|crest]] costs 1 silver.']],
 end:[['x11','[[box-x11|Crests]]: 12, 8 or 4 points each.'],['x13','Every bonus fruit scores its area in the [[box-x13|orchard]].']]};
function book(){const m=boxMix(),fit=p=>{const n=NEED[p.id]||(/^box-/.test(p.id)?p.id.slice(4):'');if(n&&!n.split(' ').some(x=>m[x]))return null;
 const B=p.blocks.filter(b=>{const f=b[b.length-1];return b[1]===f&&b.length===2||typeof f!=='function'||b[0]==='example'||b[0]==='row'&&b.length<5||f(m)}).map(b=>b[0]==='line'&&typeof b[1]==='function'?['line',b[1](m)]:b).concat((MORE[p.id]||[]).filter(x=>m[x[0]]).map(x=>['line',x[1]]));
 return Object.assign({},p,{blocks:B})};return PAGES.map(fit).filter(Boolean)}
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','You look after an estate of 37 spaces. Fill it with tiles. <b>Most points after five seasons wins.</b>'],
  ['example',()=>estateSvg(1,360),'Neighbouring spaces of one colour make a field. The colour says which tiles go there.'],
  ['line','A tie goes to the estate with more empty spaces, then to the player later in turn order.']]},
 {id:'turn',title:'Your turn',blocks:[
  ['line','You roll two dice. Each die does one thing. Tap a die and everything it can do lights up.'],
  ['step','<b>[[take|Take]]</b> a tile from the stall with its number.'],
  ['step','<b>[[build|Build]]</b> a stored tile on your estate.'],
  ['step','<b>[[sell|Sell]]</b> your crates of its number.'],
  ['step','<b>[[workers|Hire]]</b>: trade the die for 2 workers.'],
  ['line','Once a turn you may also [[lane|buy a tile]] with silver. Then end your turn.']]},
 {id:'take',size:[68,68],title:'Take a tile',blocks:[
  ['row',D(4),'Match the number','A die showing 4 takes a tile from stall 4.'],
  ['row',T('bld','carp'),'Into storage','The tile waits there until you build it.'],
  ['row',T('castle'),'Three places','When storage is full, throw an older tile away to make room.'],
  ['line','Every stall space has a fixed tile colour. An empty space shows what comes there next season.']]},
 {id:'build',title:'Build a tile',blocks:[
  ['line','A stored tile goes on an empty space that fits all three:'],
  ['step','The space has the <b>colour</b> of the tile.'],
  ['step','The space has the <b>number</b> of your die.'],
  ['step','The space <b>touches</b> land you have already built.'],
  ['row',T('bld','mint'),'Buildings','No two the same inside one field.'],
  ['line','Building can set off more: a free action, a second tile, animals or points. See [[kinds|the tiles]].']]},
 {id:'sell',title:'Sell crates',blocks:[
  ['row',crate(1),'Your die picks the kind','All your crates of that number are sold at once.'],
  ['table',[['Players','Points for each crate'],['1 or 2','2'],['3','3'],['4','4']]],
  ['row',silver,'And 1 silver','Once for the sale, however many crates.'],
  ['line','The kinds are Wool 1, Cheese 2, Honey 3, Cider 4, Linen 5 and Salt 6.']]},
 {id:'workers',title:'Workers',blocks:[
  ['row',meeple,'Hire','Trade any die for 2 workers.'],
  ['row',D(3),'Turn a die','Each worker changes a die by 1, up or down. Use the + and \u2212 beside it.'],
  ['row',D(6),'6 and 1 touch','One worker turns a 6 into a 1, or a 1 into a 6.'],
  ['note','Workers change the die for taking, building and selling.']]},
 {id:'lane',title:'The back lane',blocks:[
  ['row',silver,'2 silver, no die','Buy one tile from the back lane. Once a turn.'],
  ['row','media/tile-back.webp','Its own tiles','Some tiles are only ever sold here.'],
  ['line','The tile goes into storage, like any other.'],
  ['line','The back lane holds 4, 6 or 8 tiles with 2, 3 or 4 players.']]},
 {id:'kinds',size:[68,68],title:'The six kinds of tile',blocks:[
  ['row',T('castle'),'Keep','A free action at once, as if you had a die of any number.'],
  ['row',T('mine'),'Mine','1 silver after every season.'],
  ['row',T('ship'),'Barge','Load all crates of one stall. Move up in turn order.'],
  ['row',T('pas','sheep',3),'Pasture','Score its animals, and all of that kind already in the field again.'],
  ['row',T('know','k3'),'Lore','Changes one rule for you, or scores at the end. All 26 differ. Tap one to read it.'],
  ['row',T('bld','hall'),'[[blds|Buildings]]','Eight kinds. Each does something when built.']]},
 {id:'blds',size:[68,68],title:'Buildings',blocks:[
  ['row',T('bld','hall'),VB.BLD.hall.name,'Build one more stored tile at once, any number.'],
  ['row',T('bld','carp'),VB.BLD.carp.name,'Take a Building from a stall.'],
  ['row',T('bld','chapel'),VB.BLD.chapel.name,'Take a Keep, Mine or Lore from a stall.'],
  ['row',T('bld','mkt'),VB.BLD.mkt.name,'Take a Barge or Pasture from a stall.'],
  ['row',T('bld','inn'),VB.BLD.inn.name,'4 workers.'],
  ['row',T('bld','mint'),VB.BLD.mint.name,'2 silver.'],
  ['row',T('bld','tower'),VB.BLD.tower.name,'4 points.'],
  ['row',T('bld','store'),VB.BLD.store.name,'Sell one kind of your crates, whatever your dice show.']]},
 {id:'fields',title:'Closing a field',blocks:[
  ['line','Fill every space of an outline. You score for its size, plus a bonus for the season.'],
  ['table',[['Spaces','1','2','3','4'],['Points','1','3','6','10']]],
  ['table',[['Spaces','5','6','7','8'],['Points','15','21','28','36']]],
  ['table',[['Spring','Summer','Harvest','Autumn','Frost'],['+10','+8','+6','+4','+2']]],
  ['heading','A whole colour'],
  ['line','Fill every space of one colour first: 5, 6 or 7 points with 2, 3 or 4 players. Second: 2, 3 or 4.']]},
 {id:'example',title:'One turn',blocks:[
  ['line','It is Spring. You hold a Mint. A die shows 4, and you have 1 worker.'],
  ['example',exField,'A field of two Building spaces: a Beacon stands, the 3 is empty.'],
  ['step','Your worker turns the 4 into a <b>3</b>.'],
  ['step','You build the Mint there. It gives <b>2 silver</b>.'],
  ['step','The field is closed: 3 points for 2 spaces, plus 10 for Spring, is <b>13 points</b>.']]},
 {id:'seasons',title:'Seasons and rounds',blocks:[
  ['line','5 seasons of 5 rounds: Spring, Summer, Harvest, Autumn, Frost.'],
  ['row',die.bind(null,5,'#8a7f68'),'The white die','Each round it brings one crate to its stall.'],
  ['row',crate(2),'Three kinds at most','You hold up to 3 kinds of crate. A fourth kind stays on the stall.'],
  ['row',T('ship'),'Turn order','Barges move you up. Further up goes first. When level, the last to arrive goes first.'],
  ['line','Each season brings new tiles. Crates stay.']]},
 {id:'end',title:'The last count',blocks:[
  ['line','After Frost, add to your score:'],
  ['row',silver,'Silver','1 point each.'],
  ['row',crate(3),'Unsold crates','1 point each.'],
  ['row',meeple,'Workers','1 point for every 2.'],
  ['row',T('know','k17'),'Lore tiles','The ones that score at the end.'],
  ['note','Then the most points wins.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','Everyone starts with 1 silver, 3 random crates and a Keep on their start space. The first in turn order gets 1 worker, the next 2, and so on.'],
  ['heading','Ten estates'],
  ['line','Number 1 is the first-game estate: everybody plays it and starts in the middle. Or choose another and your start keep; the computer players draw theirs.'],
  ['heading','Stalls'],
  ['line','With 2, 3 or 4 players each stall holds 2, 3 or 4 tiles.']]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Three players'],['line','Stall 6 has a Keep space in seasons 1, 3 and 5, and a Mine space in 2 and 4.'],
  ['heading','Twin barges and more'],['line','Some Lore tiles change the rules on these pages. The tile wins.'],
  ['heading','A free action'],['line','A Keep, or a building, can set off another. Finish each before you go on.'],
  ['heading','Skipping'],['line','An extra action that a tile gives you may be passed up.']]},
 {id:'modes',title:'Ways to play',blocks:[
  ['heading','Against the computer'],['line','Gentle, Easy, Normal or Hard. Friends can share the screen.'],
  ['heading','Solo'],['line','25 rounds. You start with 2 workers and may hold any number of crate kinds. Win by filling all 37 spaces.'],
  ['heading','Teams'],['line','With 4 players, 2 against 2. Partners share silver, workers and crates.'],['heading','More',m=>Object.keys(m).length],['line','See the [[boxes|add-ons]].',m=>Object.keys(m).length],
  ['heading','Learning'],['line','Play the First game on the title: it teaches in four stages. Single rules: Practise one rule in the menu.']]},
 ...BOXPAGES,
 {id:'about',title:'About this version',blocks:[
  ['line','The rules follow the first edition of a published dice and tiles game.'],
  ['line','All names, words and pictures are ours. So are these choices: which 6 of the 26 Lore tiles are sold only in the back lane, and how many animals each pasture tile shows (2, 3 or 4).'],
  ['line','Ours are also seven stone estates.',m=>m.x4],['line','Ours are also 3 of the 12 road tiles.',m=>m.x8],['line','Ours are also the harder river land and most cards of the paper steward.',m=>m.x10||m.x14],
  ['line','Pictures: Kenney, Quaternius, Poly Haven (CC0).']]}];
GXR.init({key:'vale-of-banners',title:'Rules',pages:book,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fbf6ea',ink:'#2a2014',soft:'#5a4c37',line:'#ddd0b0',head:'#2f5d3a',go:'#e0a92a',goInk:'#1d140a'}});
})();
