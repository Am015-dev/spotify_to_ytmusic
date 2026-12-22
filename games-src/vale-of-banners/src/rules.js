// ===== The rules book (shell/gx-rules.js). Content follows engine.js and rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function(){
const tile=k=>'media/'+(k)+'.webp',T=(t,k,n)=>()=>tile(VB.tileStem({t,k,n})),crate=g=>'media/goods-'+g+'.webp';
const die=(v,c)=>h('div.die',{style:'--sc:'+(c||VB.SEATCOL[0])+';cursor:default;animation:none;width:52px;height:52px;font-size:30px;border-width:4px;border-radius:12px'},[h('span.dv',{text:v})]);
const D=(v,c)=>()=>die(v,c),silver=()=>{const c=coin();c.style.cssText+=';width:44px;height:44px;box-shadow:0 0 0 3px #6d7278';return c},meeple=()=>MEEPLE;
const hex=(t,x)=>{const e=hexEl(t,{size:84,col:x});return e};
/* one field of two Building spaces: a Beacon stands, the Mint is going on the 3 */
const exField=()=>{const space=h('span',{style:'position:relative;display:inline-block'},[hex(null,'bld'),h('b',{text:'3',style:'position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#1d140a'})]);
  return h('div',{style:'display:flex;align-items:center;justify-content:center;gap:4px;padding:16px 8px;--hex:84px'},[h('img',{src:tile(VB.tileStem({t:'bld',k:'tower'})),alt:'',style:'width:96px'}),space,h('span',{style:'width:24px'}),die(4),h('b',{text:'\u2192',style:'font-size:30px;padding:0 6px'}),die(3)]);};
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
  ['heading','Nine estates'],
  ['line','Number 1 is the first-game estate: everybody plays it and starts in the middle. Or choose another before the game, and which dark green space you start on.'],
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
  ['heading','Teams'],['line','With 4 players, 2 against 2. Partners share silver, workers and crates.'],
  ['heading','Learning'],['line','Try the First game on the title, or Lessons in the menu.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','The rules follow the first edition of a published dice and tiles game.'],
  ['line','All names, words and pictures are ours. So are these choices: which 6 of the 26 Lore tiles are sold only in the back lane, and how many animals each pasture tile shows (2, 3 or 4).'],
  ['line','Solo play is our own. The later edition\u2019s add-on tiles and extra estates are left out.'],
  ['line','Pictures: Kenney, Quaternius, Poly Haven (CC0).']]}];
GXR.init({key:'vale-of-banners',title:'Rules',pages:PAGES,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fbf6ea',ink:'#2a2014',soft:'#5a4c37',line:'#ddd0b0',head:'#2f5d3a',go:'#e0a92a',goInk:'#1d140a'}});
})();
