// ===== The rules book (shell/gx-rules.js). Content follows ../../RULES-CHECKLIST.md and engine.js; at most 90 words a page. =====
(function(){
const tl=(id,r)=>()=>hTile(id,r),pc=n=>()=>HP[n](),abbotPic=()=>'<svg viewBox="0 0 64 64">'+HP.meeple().replace('<svg ','<svg x="4" y="10" width="56" height="54" ')+MITRE.replace('<svg class="mitre" ','<svg x="16" y="10" width="32" height="32" overflow="visible" ')+'</svg>';
// a finished town of three tiles, one with a banner, and your follower in it
const townShot=()=>{const at=(id,r,y)=>`<g transform="translate(0 ${y}) rotate(${r*90} 50 50)">${tileSVG(TT.findIndex(t=>t.id===id))}</g>`;
  return `<svg viewBox="-60 0 220 300">${at('BA_C',2,0)}${at('BA_CFcp',1,100)}${at('BA_C',0,200)}${HP.meeple().replace('<svg ','<svg x="28" y="150" width="44" height="44" ')}</svg>`};
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Build a valley tile by tile. Have the <b>most points</b> when the tiles run out.'],
  ['row',tl('BA_RFr'),'Roads','Score when finished.'],
  ['row',tl('BA_Cc_1'),'Towns','Score when finished.'],
  ['row',tl('BA_L'),'Priories','Score when surrounded.'],
  ['row',pc('meeple'),'Followers','Claim these with them. Fields pay at the end.'],
  ['line','Tied top scores share the win.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','<b>Draw</b> a tile. It waits at the bottom.'],
  ['step','<b>Turn</b> it and tap a yellow square to lay it.'],
  ['step','<b>Claim</b> with a follower, or <b>Skip</b>.'],
  ['step','Finished roads and towns <b>score</b>. Followers go home.'],
  ['step','Your rival takes a turn.'],
  ['note','Who starts is drawn. Lessons and story chapters start with you.']]},
 {id:'place',title:'Laying a tile',blocks:[
  ['row',tl('BA_RFr'),'Edges must match','Road to road, town to town, field to field.'],
  ['row',tl('BA_RFr',1),'Turn it','Tap your tile. The yellow squares show where it fits.'],
  ['row',tl('BA_CccR'),'Touch a side','A corner is not enough. Every side that touches must match.'],
  ['line','A tile that fits nowhere is set aside, and you draw another.']]},
 {id:'follow',title:'Followers',blocks:[
  ['row',pc('meeple'),'One per turn','Put it on a road, town, priory or field of the tile you just laid.'],
  ['row',pc('lock'),'Taken','Not where any follower already stands along that road, town or field.'],
  ['row',pc('skip'),'Skip','Keep your follower for later.'],
  ['row',pc('home'),'Home again','When its road, town or priory scores, it returns. Farmers never do.'],
  ['note','You start with seven. With none left, you only lay the tile.']]},
 {id:'score',title:'Finished roads and towns',blocks:[
  ['row',tl('BA_RFr'),'Road','1 point per tile. It ends at a junction, a town or a priory, or closes on itself.'],
  ['row',tl('BA_Cc_1'),'Town','2 points per tile and 2 per banner. No side may stay open.'],
  ['heading','Who scores'],
  ['line','The most followers on it. Equal followers: each scores in full. The others get nothing, but their followers go home too.']]},
 {id:'priory',title:'Priory, garden and abbot',blocks:[
  ['row',tl('BA_L'),'Priory','9 points when eight tiles surround it.'],
  ['row',abbotPic,'Abbot','One each, with the Abbot switch. He stands only on a priory or a garden.'],
  ['row',tl('BA_CG'),'Garden','Scores like a priory. Only an abbot may stand there.'],
  ['line','On a turn without a new follower you may call him home. He scores 1 for his tile and 1 for each tile around it.']]},
 {id:'farm',title:'Farmers',blocks:[
  ['row',pc('meeple'),'Lies in a field','He stays until the end and never comes home.'],
  ['row',tl('BA_Cc_1'),'Pays at the end','3 points for each <b>finished</b> town beside the field. An open town pays nothing.'],
  ['row',tl('BA_RFr'),'Fields split','Roads and towns cut fields apart. A field runs on across matching tiles.'],
  ['line','Most farmers in a field take it. A tie pays both in full. One town can pay several fields.']]},
 {id:'example',title:'A finished town',blocks:[
  ['example',townShot,'Your follower stands in a town of 3 tiles, one with a banner. The last tile closes it.'],
  ['step','3 tiles at 2 points: 6.'],
  ['step','1 banner: 2 more.'],
  ['step','You score <b>8</b>, and your follower goes home.']]},
 {id:'end',title:'The end of the game',blocks:[
  ['line','After the last tile, what is unfinished still pays.'],
  ['row',tl('BA_RFr'),'Road','1 per tile.'],
  ['row',tl('BA_Cc_1'),'Town','1 per tile and 1 per banner.'],
  ['row',tl('BA_L'),'Priory or garden','1, and 1 per tile around it.'],
  ['row',pc('meeple'),'Farmers','3 per finished town.'],
  ['note','Nothing scores twice.']]},
 {id:'setup',title:'Setting up',blocks:[
   ['line','Pick 1 to 3 rivals, and Easy, Normal or Hard. Up to 6 players and more people: More players and boxes.'],
  ['row',pc('meeple'),'Seven followers','Each player, and 0 points.'],
  ['row',tl('BA_RCr'),'Start tile','A town side and a straight road. It lies in the middle. The base game has 72 tiles.'],
  ['table',[['Switch','Adds'],['Abbot','Your abbot and 8 gardens'],['River','12 tiles'],['Taverns','18 tiles'],['Merchants','24 tiles'],['Crown','5 tiles'],['Wyrm','30 tiles'],['Towers','18 tiles'],['Abbeys','12 tiles']]]]},
 {id:'river',title:'The River',blocks:[
  ['row',tl('RI_s'),'Spring','It takes the place of the start tile.'],
  ['row',tl('RI_1_II'),'River tiles first','Each one carries the river on from its open end. The lake comes last.'],
  ['row',tl('RI_1_II',1),'No double turns','The river may not bend the same way twice in a row.'],
  ['line','Then the normal tiles follow. Followers go on roads, towns, priories and fields as usual.'],
  ['line','The second river forks. Lay river tiles on either branch. The branches never meet.'],
  ['line','Whoever lays the lake below the fire hill takes another turn.'],
  ['line','A hog herd on a field pays its farmers 1 more per town.']]},
 {id:'taverns',title:'Taverns and Basilicas',blocks:[
  ['row',tl('IC_RRR_i'),'Tavern road','2 per tile when finished. Nothing if unfinished.'],
  ['row',tl('IC_Cccc_c'),'Basilica town','3 per tile and 3 per banner when finished. Nothing if unfinished.'],
  ['row',pc('champ'),'Large follower','Counts as two followers. One per player.'],
  ['line','A sixth player is possible with this set.']]},
 {id:'merchants',title:'Merchants and Masons',blocks:[
  ['row',tl('TB_Cc_w'),'Goods','Whoever finishes a town takes its wine, grain and cloth, even with no follower there. At the end, the most of each kind gets 10 points. Ties all score.'],
  ['row',pc('mason'),'Mason','On your own road or town. A tile that extends it gives one extra turn.'],
   ['row',pc('hog'),'Hog','In a field with your farmer: 4 per finished town, not 3.']]},
  {id:'crown',title:'Crown and Outlaw',blocks:[
   ['row',()=>xpSvg('crown'),'Crown','Who finishes the first town takes it. Whoever finishes a bigger town takes it over.'],
   ['row',()=>xpSvg('outlaw'),'Outlaw','The same for roads.'],
   ['line','At the end the crown pays 1 point for every finished town in the valley, the outlaw 1 for every finished road.'],
   ['note','Who finishes counts, not who stands there.']]},
  {id:'wyrm',title:'The Wyrm',blocks:[
   ['row',()=>xpSvg('wyrm'),'Fire hill','The wyrm flies to it. No figure on this tile now.'],
   ['row',()=>xpSvg('wyrm'),'Wyrm mark','After your figure the wyrm walks 6 steps. Players take turns, one step each. It never visits a tile twice.'],
   ['line','Every figure on its way goes home without points. Then the turn scores.'],
   ['note','Wyrm tiles drawn before the first fire hill wait aside.']]},
  {id:'lady',title:'Lady, gate and sprite',blocks:[
   ['row',()=>xpSvg('lady'),'Lady','A lady tile that joins a town may send one knight home. Then you place nothing.'],
   ['row',()=>xpSvg('gate'),'Gate','Your follower may go to any free, unfinished place in the valley.'],
   ['row',()=>xpSvg('sprite'),'Sprite','Instead of a figure, stand it beside your follower. 1 point at each start of your turn, 3 when that place scores. The wyrm cannot enter its tile.'],
   ['line','A mason or hog goes home when the last follower there leaves.']]},
   {id:'towers',title:'Watch towers',blocks:[
    ['line','18 more tiles with a stone base.'],
    ['row',tl('TW_CccR'),'Build','Instead of a figure, put a floor on any free base or tower.'],
    ['row',pc('meeple'),'Take','Then you may take one follower from the tower\'s tile or in a straight line, as many tiles away as the tower is high.'],
    ['row',pc('meeple'),'On top','A follower on a tower closes it until the end.'],
    ['line','Floors for each player: 10 with 2 players, 9 with 3, 7 with 4, 6 with 5, 5 with six.']]},
   {id:'prisoners',title:'Prisoners',blocks:[
    ['row',pc('meeple'),'Take','A rival\'s follower stays with you as a prisoner. Your own just comes home.'],
    ['line','If two players hold one of each other, both go home at once.'],
    ['row',pc('meeple'),'Buy back','On your turn, pay 3 points to the captor. Your follower is freed.'],
    ['note','Masons and hogs cannot be taken. The sprite does not help here.']]},
    {id:'abbey',title:'Abbey and reeve',blocks:[
     ['line','12 more tiles.'],
     ['row',()=>xpSvg('abbey'),'Abbey','Each player has one abbey tile. Instead of drawing, lay it into a hole with tiles on all four sides. It fits everything and closes those sides. It scores like a priory.'],
     ['line','After the last tile, abbeys left over may still be laid.'],
     ['row',()=>xpSvg('reeve'),'Reeve','Only in a town without followers. He counts as many as the town has banners. No banner: no points.']]},
    {id:'cart',title:'Cart',blocks:[
     ['row',()=>xpSvg('cart'),'Cart','Goes on a road, a town or a priory, never on a field. It counts as one follower.'],
     ['row',()=>xpSvg('cart'),'Drive on','When its place is finished, drive it on along the road or through the gate to a free, unfinished place beside it. Or take it home.']]},
    {id:'granary',title:'Granary',blocks:[
     ['row',()=>xpSvg('granary'),'Granary','Instead of a figure, lay it on a corner where four field corners meet. One of the tiles is new.'],
     ['line','Farmers in that field score at once, 3 per finished town, and go home.'],
     ['line','Farmers joined to it later score 1 per town.'],
     ['line','At the end it pays its owner 4 per finished town. It stays all game.'],
     ['note','No farmer may go on a field with a granary.']]},
    {id:'bridge',title:'Bridges',blocks:[
      ['line','With up to four players each has three bridges and three keeps. With more players, two of each.'],
      ['row',()=>xpSvg('bridge'),'Bridge','Once in your turn you may lay a bridge over a field, on your new tile or on a tile beside it. It carries a road across. Both ends must be field.'],
      ['row',()=>xpSvg('bridge'),'It helps a tile fit','A road may run into a field when your bridge carries it on.'],
      ['note','The field and the town under a bridge stay whole.']]},
     {id:'keep',title:'Keeps',blocks:[
      ['row',()=>xpSvg('keep'),'Keep','You finish a town of just two half-round tiles? Turn it into a keep instead of taking its points. Your follower stays inside.'],
      ['line','The keep watches six squares: its two tiles and the two squares on either side of each.'],
      ['line','The next finished road, town or priory that touches them pays you the same points, and your follower comes home.'],
      ['note','A keep that never gets paid is worth nothing.']]},
     {id:'bazaar',title:'Bazaars',blocks:[
      ['line','After the turn that lays a bazaar tile, as many tiles are turned up as there are players.'],
      ['line','The next player picks one and says a bid. The others may each bid higher once, or pass.'],
      ['line','Then the picker pays the highest bidder and keeps the tile, or sells it to them for that bid. If nobody bids, the picker keeps it at his own bid, paid to nobody.'],
       ['line','The last player without a tile gets the last one free. Then everyone lays their tile.'],
       ['line','You may also play without bidding: then everyone takes one tile in turn.'],

      ['note','Too few tiles left? Then there is no bazaar. A bought bazaar tile starts no new one.']]},
      {id:'shepherd',title:'Shepherd',blocks:[
       ['row',()=>xpSvg('sheep'),'Shepherd','Instead of a follower, put your shepherd on a field of your new tile. A farmer may be there, another shepherd may not. Draw one sheep token at once.'],
       ['line','When a later tile of yours makes his field bigger, choose: draw again, or drive the flock home.'],
       ['line','Driving home pays 1 point for each sheep in the field. Every shepherd there gets the full sum and goes home.'],
       ['row',()=>xpSvg('wolf'),'Wolf','You drew a wolf? All sheep of that field are lost, and all its shepherds go home.'],
       ['line','A field closed all round drives home by itself.'],
       ['note','Sheep still out at the end pay nothing. The bag holds 16 sheep tokens (1 to 4 sheep) and 2 wolves.']]},
      {id:'hills',title:'Hills and vineyards',blocks:[
       ['row',()=>xpSvg('hill'),'Hill','A tie for the most followers? A follower on a hill tile wins it, and scores alone. This works for towns, roads and fields.'],
       ['line','Each hill tile hides one more tile under it. That tile is out of the game.'],
       ['row',()=>xpSvg('vine'),'Vineyard','A finished priory pays 3 more points for each vineyard on the eight tiles round it.'],
        ['note','An unfinished priory gets nothing for vineyards.']]},
       {id:'circus',title:'Circus',blocks:[
        ['row',()=>xpSvg('tent'),'Circus','The first ring tile gets the tent, with a hidden animal under it.'],
        ['line','Someone lays the next ring tile? First finished towns, roads and priories score. Then the animal is shown.'],
        ['line','Every follower on the tent tile or the eight tiles round it brings its owner the value of the animal, 1 to 7 points. The followers stay.'],
        ['line','Then the tent moves to the new ring with a new animal.'],
        ['note','The last animal scores once more at the end of the game. A ring ends roads and parts fields.']]},
       {id:'acrobats',title:'Acrobats',blocks:[
        ['row',()=>xpSvg('acro'),'Acrobats','Lay an acrobat tile, or any tile beside one, corners too. Then you may put a follower up there. Two stand below, the third goes on top.'],
        ['line','Is a stack full? On a later turn anyone may score it instead of placing a follower. Each acrobat brings its owner 5 points and goes home.'],
        ['note','At the end every acrobat still out brings 5 points. Only plain followers can be acrobats.']]},
       {id:'showmaster',title:'Showmaster',blocks:[
        ['row',()=>xpSvg('showmaster'),'Showmaster','He works like any follower, but not as an acrobat.'],
        ['line','When his town, road, priory or field scores, you also get 2 points for each ring or acrobat tile on his tile and the eight round it. You get them even without the most followers.']]},
        {id:'small1',title:'Sieges, shrines, festival',blocks:[
         ['row',()=>xpSvg('camp'),'Besieged town','Pays 1 per tile and banner when finished, 0 at the end if open. For farmers it counts double.'],
         ['line','A priory beside a siege tile, corners too, lets one follower a turn slip out of the town.'],
         ['row',()=>xpSvg('shrine'),'Shrine','Works like a priory. No tile may put two shrines beside one priory, or two priories beside one shrine.'],
         ['line','Followers on a shrine and a priory side by side race. The first finished scores 9, the other gets nothing.'],
         ['line','With the sixth shrine box the priory may stand beside any tile of the besieged town.'],
         ['row',()=>xpSvg('firework'),'Festival','After a firework tile, place a follower as usual, or take any one figure of yours home, also from the capital or the wheel.']]},
         {id:'small2',title:'Signs, shadow, houses',blocks:[
          ['row',()=>xpSvg('meeple'),'Field signs','On a sign tile, all players add a follower beside one of their own, or all take one home.'],
          ['line','More field signs follow the same rule on six more tiles.'],
          ['row',()=>xpSvg('meeple'),'Shadow helper','A second follower on the same turn. It is half see-through.'],
           ['row',()=>xpSvg('tower'),'Little buildings','A house makes its tile worth 1 more. Tap a house in the tray to place it.']]},
          {id:'small4',title:'Mage, witch, wind roses',blocks:[
           ['row',()=>xpSvg('mage'),'Mage and witch','After a tile with the purple hat, put the mage or the witch on an open road or town. Never both on one.'],
           ['line','When it is finished, the mage adds 1 point per tile, the witch halves the points, rounded up. Then the figure leaves the map.'],
           ['row',()=>xpSvg('rose'),'Wind roses','The start tile shows a rose. It parts the map into four quarters.'],
           ['line','A quarter rose laid in its own quarter pays 3 points at once.'],
           ['line','The blue rose becomes the new middle when it is laid.']]},
          {id:'small5',title:'Robbers',blocks:[
           ['row',()=>xpSvg('robber'),'Robbers','After a money bag tile you may put your robber beside a rival on the score track. The next player with a robber may do the same.'],
           ['line','When that rival scores, you get half of it, rounded up, and your robber comes home. The rival loses nothing.'],
            ['line','Stolen points cannot be stolen again. A robber still out at the end pays 3.']]},
           {id:'small6',title:'Schoolhouse',blocks:[
            ['row',()=>xpSvg('teacher'),'Schoolhouse','The two school tiles lie beside the start tile. Six roads leave the school.'],
            ['line','Finish one of them and take the teacher.'],
            ['line','The next feature that pays anybody pays you the same points. Then the teacher goes back to school.'],
            ['line','When all six roads are finished, the teacher stays at school. Not with the river or the wind roses.']]},
           {id:'small7',title:'Ferries',blocks:[
            ['row',()=>xpSvg('ferry'),'Ferries','Roads end at the lake. After laying a lake tile, lay a ferry: it joins two of the roads.'],
            ['line','Make a road with a ferry longer, and you may turn the first ferry on it.'],
            ['line','A mason left alone by a ferry comes home. Moving a ferry gives no extra turn.']]},
           {id:'small8',title:'Royal messages',blocks:[
            ['line','You have two score markers. Points move one of them.'],
            ['line','On your turn, if a marker stops on a number that ends in 5 or 0, a royal message comes.'],
            ['line','Do what it says, or take 2 points instead. The points may bring one more message.'],
             ['line','For every gain you choose the marker. A space with a marker of somebody else brings no message.'],
             ['line','“One follower” pays without a majority. Computer rivals choose for themselves.']]},
            {id:'small9',title:'Orchards',blocks:[
             ['line','Four fruit tokens lie on each tree tile, worth 5, 4, 3 and 2.'],
             ['line','Put a follower on the tree tile or on a tile beside it, and you may pick one token or sell.'],
             ['line','Picking pays its value, and you keep the token. Selling 1, 2, 3 or 4 different kinds pays 3, 6, 10 or 15.'],
             ['line','A token you still hold at the end pays 1.']]},
            {id:'small10',title:'Peasant risings',blocks:[
             ['line','When a rising tile is drawn, the drawer looks at his followers on towns, roads or priories, as the sign shows.'],
             ['line','Unprotected ones go home without points. Protected ones bring 2 points each.'],
             ['line','If he loses nobody, the next player is hit, and so on.'],
             ['line','Protect a follower when you put it down for 4 points, or later for 2 points instead of putting one. Farmers are never hit.']]},
            {id:'small3',title:'Gold and gliders',blocks:[
           ['row',()=>xpSvg('gold'),'Gold','After a gold tile, one bar lies on it and you put one on a tile beside it.'],
           ['line','Finish a road, town or priory to take the bars on its tiles. A tie shares them, one bar each in turn.'],
           ['line','At the end 1 to 3 bars pay 1 each, 4 to 6 pay 2, 7 to 9 pay 3, 10 or more pay 4.'],
           ['row',()=>xpSvg('glider'),'Gliders','Instead of placing a follower, send it off the glider tile. A die says 1 to 3 tiles along the arrow.'],
            ['line','It lands on an open road, town or priory there, even beside others. No place? It comes back.']]},
            {id:'small11',title:'Way markers',blocks:[
             ['row',()=>xpSvg('signpost'),'Way markers','Each tile has two arrows at its road ends: left (blue), ahead (black), right (red).'],
             ['line','When your road is finished, look where it goes on the tile after a marker. If that is a way the sign shows, the sign counts.'],
             ['line','Signs of one kind pay 1 each, of two kinds 2 each, of all three kinds 3 each.'],
             ['line','The road must not end on that next tile. An open road pays 1 per sign at the end.']]},
            {id:'small13',title:'Lookout towers',blocks:[
             ['row',()=>xpSvg('lookout'),'Lookout towers','Put your follower on the road or town of a tower tile, never on the tower.'],
             ['line','When that road or town is finished, the tower scores first: count the nine squares round it.'],
             ['line','The shield shows what counts: 2 per follower, 2 per banner, 3 per priory, 1 per tile with a road, or 1 per tile with town.'],
             ['line','Farmers never score a tower.']]},
            {id:'small14',title:'Abbeys',blocks:[
             ['row',()=>xpSvg('abbey2'),'Abbeys','An abbey takes a monk or an abbot. You choose when you put him down.'],
             ['line','A monk scores as in a priory.'],
              ['line','An abbot stays to the end: 1 point for the abbey and 1 for each tile in the four straight lines from it, up to the first gap.']]},
             {id:'small12',title:'Tunnels',blocks:[
              ['line','A road that ends at a tunnel mouth is open.'],
              ['line','Once a turn you may lay one of your tokens on a free mouth.'],
              ['line','Your second token joins the two mouths: the roads are one road, for everybody.'],
              ['line','Only the tiles you see count. 2 players have 3 pairs of tokens, 3 have 2, more have 1.']]},
              {id:'small15',title:'Gifts',blocks:[
               ['line','Lay a tile that makes a rival’s road or town longer, and you draw a gift.'],
               ['line','Before you lay a tile you may open one gift.'],
               ['line','Synod: a follower onto any open priory.'],
               ['line','Road sweeper: score any open road now.'],
               ['line','Change of side: lie down or stand up on the same tile.'],
               ['line','Cash out: a follower comes home, 2 points for each one there.'],
               ['line','Take two: draw another tile and choose.'],
                ['line','An unopened gift pays 2 points at the end.']]},
              {id:'small16',title:'The fever',blocks:[
               ['line','After the first outbreak tile, everybody puts one flea a turn on a tile beside the fever.'],
               ['line','Figures on that tile go home without points.'],
               ['line','Before you lay a tile, one follower beside the fever may flee along its road, town or field.'],
                ['line','When regions meet, only the newest outbreak stays alive. When the 18 fleas are used up, the oldest outbreak ends.']]},
                {id:'wheel',title:'Wheel of luck',blocks:[
                ['line','The box has 72 tiles of its own in place of the base tiles. One with a wheel mark moves the hog 1, 2 or 3 sectors. The sector where it stops counts at once.'],
                ['line','Luck: 3 points for you. Tax: each follower in a town brings 1 for each of your followers and each banner there. Famine: each farmer brings 1 for each finished town of its field.'],
                ['line','Storm: 1 for each follower at home. Inquisition: 2 for each monk. Plague: everybody takes one follower home.'],
                ['line','Instead of a follower on the tile you may put one on a crown space. When the hog stops there it brings 3, or 6 when it is alone in a sector with two spaces.']]},
 {id:'fair',title:'The fair and the sling',blocks:[
                 ['line','After a turn with a fair tile the player picks a game. Everybody throws once.'],
                 ['line','Aim: the stone nearest to the tent brings 5.'],
                 ['line','Knock down: every figure hit goes home, your own too.'],
                 ['line','Swap: your follower may take the place of the nearest rival.'],
                 ['line','Catch: throw to the next player. A catch brings them 5, a miss brings you 5. Too short brings them 5.']]},
 {id:'festival',title:'City festival',blocks:[
  ['line','The town with the hall gives 3 more to whoever scores it. Ties all get them.'],
  ['line','The two churches with the lily score like a priory. The player with most followers on the church and the eight tiles round it gets 3 more. Ties all get them.'],
  ['line','Unfinished at the end of the game, they give the same 3.']]},
 {id:'toll',title:'Toll houses',blocks:[
  ['row',()=>xpSvg('toll'),'Toll house','Instead of placing a follower, put your toll house on a free crossroads or village where two or more roads end. Later you may move it the same way.'],
  ['line','When a road that ends there is finished, by anybody, you take toll: 1 for each farm, garden or rogue beside the road and 3 for each group of travellers, times the number on your house, 1 or 2.'],
  ['line','After a toll with travellers the house turns to its other number at the end of the turn.'],
  ['line','At the end of the game an open road there pays 1 for each picture and each group.']]},
 {id:'arcade',title:'The arcade',blocks:[
  ['row',()=>xpSvg('arcade'),'The arcade','Whoever lays it picks one of two uses at once.'],
  ['line','Swap: one of your followers on the map changes places with a rival’s. The rival may refuse, but then gives one follower out of the game.'],
  ['line','Town bonus: when the arcade’s town is finished, everybody with a follower in it counts open towns as finished at the end of the game.']]},
 {id:'wagers',title:'Wagers',blocks:[
  ['line','After a tile with a betting table everybody may lay one chip face down.'],
  ['line','When its road or town is finished, count the tiles. A chip with that number brings that many points. The single 4 brings 8.'],
  ['line','A plus means that number or more.'],
  ['line','All chips go back to their owners.']]},
 {id:'half',title:'Half tiles',blocks:[
  ['line','Everybody gets three triangles. Only you see yours.'],
  ['line','On your turn you may lay one instead of drawing a tile. It must continue the land like any tile.'],
  ['line','The long side never lies against a square tile. It fits the long side of another half tile when the land matches.'],
  ['line','Two halves may share a square, each with a follower of its own.'],
  ['line','In a road or town every half counts as a tile. Round a priory a square counts once, with one half or two.'],
  ['line','The last square tile ends the game. Halves in hand are lost.']]},
 {id:'fog',title:'Fog and ghosts',blocks:[
  ['line','A large tile with a ruin starts the map. Everybody has five followers and two guards.'],
  ['line','Fog lies on roads and fields. You may ignore it when you match a tile, but it parts fields as towns do.'],
  ['line','Your tile makes a fog bank longer: put a ghost beside a rival’s follower. A foggy side meets a side without fog: put one beside your own. When both happen, the rival’s comes first.'],
  ['line','The third ghost drives a follower off without points. Guards never get a ghost.'],
  ['line','Each ghost costs 2 points when its follower scores, and 1 at the end of the game. Nobody falls below 0.'],
  ['line','A follower on a graveyard comes home when eight tiles surround it and brings one more guard.'],
  ['line','An old castle, once surrounded, pays 2 for each of the nine tiles with fog. At the end of the game it pays 1, and 1 for each foggy tile round it.']]},
 {id:'sheet',title:'The country maps',blocks:[
  ['line','Choose a map on the Extras page. Coast to Coast is two sheets in one: 346 squares, four start villages, every tile twice in the bag. Tiles lie only on its squares. The start tile and one or two tiles from the bag lie on villages with a red edge. Everybody has nine followers.'],
  ['line','A tile touches a laid tile as always. A printed town counts as laid once a tile touches it: then everybody may build on beside it.'],
  ['line','Where a road or a town is printed over the border, your tile must match it. It counts as one more tile.'],
  ['line','Where nothing is printed, any side fits. A road or town that reaches the border, waves or a sight is finished there.'],
  ['line','Each banner pays 2, on roads too, and 1 at the end of the game.'],
  ['line','A priory at the border needs only the squares there are, and pays 1 for each.'],
  ['line','A ferry line joins two squares over the sea. Once a road reaches one end, everybody may go on at the other. The line counts as one more tile of the road, and its banners pay.']]},
 {id:'villages',title:'Village rules',blocks:[
  ['line','On a country map you may play with one of three rules for the villages, the squares with a small house.'],
  ['line','One more tile: whoever lays a tile on a village lays one more at once, once a turn.'],
  ['line','2 points: a tile on a village costs 2 points.'],
  ['line','Village roads: a finished road pays 2 more for each open village that touches one of its tiles side by side.']]},
 {id:'chips',title:'Map markers, maps 1 to 3',blocks:[
  ['line','Lay a tile on a marker: take it and score its 1 or 2 points at once.'],
  ['line','Seven Towns (and High Island): 4 points of markers make one of your followers on the map count as two until he comes home. Once in a turn, after the follower.'],
  ['line','Wine Country: 2 points of one colour are a wine. Sell one a turn: 9 for the colour of the village your tile covers, or 5 for any colour when your tile meets a road or town printed over the border.'],
  ['line','Two Lands: once a round, after your turn, you may send a follower to the isle and take one more turn.'],
  ['line','Three markers of one value, or of three colours, are spent at once: all your followers on the isle come back.'],
  ['line','Markers left at the end pay nothing.']]},
 {id:'chips2',title:'Map markers, maps 4 to 11',blocks:[
  ['line','Low Coast: before you draw, pay a marker of an island\u2019s colour and take the open tile of one of its two stacks instead. The game ends with the bag.'],
  ['line','Sunny Cape: a marker you take goes out again, face up, on a free square in the rows of its colour. Whoever covers it scores double, and it is gone. A square with banners pays 2 for each at once.'],
  ['line','Eastern Plains, Western Range and Coast to Coast (both joined): a marker lets you look at one hidden tile on a square of its colour. Then it is out of the game.'],
  ['line','A tile laid beside a hidden tile turns it over. If it fits there, it is laid: 2 points. If not, it is out of the game: 2 points lost. Your follower goes only on the tile you laid first.'],
  ['line','Northern Fjords: a tile beside a printed town takes the two markers there. A finished road pays 1 more for each tile and each marker colour you spend.'],
  ['line','A road that reaches a sight has the colour of that sight for free. At the end of the game nothing of this counts.'],
  ['line','Ox-Cart Steppe: a tile beside a cart square draws 2 secret markers if a road leads to it, else 1.'],
  ['line','In a turn without a follower you may trade: put 1 to 4 markers on matching spaces of one cart square for 1, 3, 6 or 10 points.'],
  ['line','Build on a cart square and score the numbers of the markers lying there.'],
  ['line','High Island plays the rule of Seven Towns. Its island squares with banners pay 2 for each banner at once.']]},
 {id:'together',title:'Together against the fog',blocks:[
  ['line','You all win or lose together. Reach the points of the level before the tiles or the ghosts run out.'],
  ['line','Lay a tile. As many ghosts come as it shows, one fewer when it continues a fog bank. When every foggy side of a bank meets fog, all its ghosts leave.'],
  ['line','Put a follower on a road, a town or an old castle. No farmers, nobody on a graveyard.'],
  ['line','A finished feature pays its points once for each colour in it. Or take none, and drive up to 3 ghosts off one tile.'],
  ['line','Three to five players have 5 followers each. Two play two colours of 3, one alone plays four colours of 3.']]},
 {id:'together2',title:'Graveyards and hounds',blocks:[
  ['line','Levels 2 to 4: tiles on all four sides close a graveyard. One follower from the map rests there for good and its ghosts leave. While it is open, one more ghost comes there with every fog.'],
  ['line','From level 3 the tiles lie in three piles of 20. Reach each target before its pile is empty.'],
  ['line','A target sends a hound to a follower: up to 3 ghosts leave each of two tiles beside him. When he scores, the hound scores 1 for each ghost on the map.'],
  ['line','Levels 5 and 6: eight tiles close a graveyard. A new one brings a ghost to each foggy tile round it. While one is open, every turn ends with a hidden tile beside it. Nothing next to that tile can be finished.'],
  ['line','Level 6: three colours have a marker each, and a target counts when all three reach it.']]},
 {id:'capital',title:'The walled capital',blocks:[
  ['line','When your tile gives points to others and none to you, put a follower in one of four quarters and move the overseer.'],
  ['line','Before a town is finished and paid, everybody may send followers from the castle there. The smithy serves roads, the minster priories.'],
  ['line','Nobody leaves the quarter where the overseer stands.'],
  ['line','At the end, and before a granary is paid, the market may send farmers to the fields.'],
  ['line','With the crown: the capital is one closed town at the end, but never the largest. No tower, wyrm, sprite or gate reaches inside.']]},
 {id:'market',title:'The market city',blocks:[
  ['line','Four roads leave the city. When a road that leads there is finished, over crossroads too, whoever scores it may send one follower from it to a trade. Without another follower on the road you give up its points.'],
  ['line','Wagons: 1 more for each tile of every road you finish. Mint: 3 for each banner of a finished town you stand in.'],
  ['line','Books: 4 for each finished priory, also of others. Tannery: at the end 2 for each farm building in your fields.'],
  ['line','The follower stays there to the end. One of yours in each trade.']]},





      {id:'special',title:'Special cases',blocks:[
   ['heading','Mason and hog'],['line','Neither counts as a follower for majority. The extra turn cannot chain, and counts even if that tile finishes the road or town.'],
   ['heading','Hog'],['line','It pays only if your farmers hold the field.'],
   ['heading','Abbot'],['line','He is not offered home when this tile completes his ring: it then scores 9 by itself. On a mason\'s extra turn you may call him home too.'],
   ['heading','No farmers'],['line','A choice for an easier first game: nobody lies in the fields.']]},
  {id:'about',title:'About this version',blocks:[
   ['line','The base game and more than forty added boxes are in, big and small. This book shows only the boxes that are switched on.'],
   ['line','Left out: the other country maps, toll houses and a few single tiles. Their rules or pictures are not public, or they need another board.'],
   ['line','Tile faces that nobody has published are our own: the edges of the start boards.'],
   ['line','In the royal messages the game moves the marker for you.'],
  ['line','Names, pictures, story and chapter twists are ours.'],
  ['line','The garden\'s place on its tile is our choice.'],
  ['note','Open <b>Diary</b> to read what happened in this game.']]}];
window.RV_PAGES=PAGES.map(p=>({id:p.id,blocks:p.blocks}));   // the Boxes and cards page shows the same rule text
// a page of an added box shows only when its box is in play (on the start screen: when it is switched on)
const PAGE_ON={river:'river r2 r3',taverns:'ic',merchants:'tb',crown:'kr',wyrm:'wy',lady:'wy',towers:'tw',prisoners:'tw',abbey:'ab',cart:'ab',granary:'ab',bridge:'sp',keep:'sp',bazaar:'sp',shepherd:'hi',hills:'hi',circus:'ci',acrobats:'ci',showmaster:'ci',
  small1:'sg sk sh cz fe',toll:'tl',arcade:'px',villages:'mp',small2:'cs c2 ph lb',small3:'go fl',small4:'mg wr',small5:'rb',small6:'sc',small7:'fr',small8:'ms',small9:'tr',small10:'ri',small11:'si',small12:'tu',small13:'lo',small14:'mo m2',small15:'gi',small16:'pl',wheel:'wf',fair:'sl',festival:'da',wagers:'be',capital:'cp',market:'fm',half:'hf',fog:'gh',sheet:'mp',chips:'mk',chips2:'mk',together:'co',together2:'co'};
// pages that share several small boxes: [switches, name, number of blocks]; only the parts in play are shown
const PAGE_PARTS={small1:[['sg sk','sieges',2],['sh cz','shrines',2],['cz','',1],['fe','festival',1]],small2:[['cs c2','field signs',1],['c2','',1],['ph','shadow helper',1],['lb','little buildings',1]],small4:[['mg','mage and witch',2],['wr','wind roses',3]],small3:[['go','gold',3],['fl','gliders',2]]};
for(const p of PAGES){const ks=PAGE_ON[p.id],parts=PAGE_PARTS[p.id],all=p.blocks;if(ks)p.on=()=>{const e=G&&G.ex&&!G.over&&G.order.length?G.ex:UI.setup||{},has=q=>q.split(' ').some(k=>e[k]);
  if(parts){const on=parts.filter(q=>has(q[0])),t=on.map(q=>q[1]).filter(Boolean).join(', ');let i=0;p.blocks=[];for(const q of parts){if(has(q[0]))p.blocks.push(...all.slice(i,i+q[2]));i+=q[2]}if(t)p.title=t[0].toUpperCase()+t.slice(1)}
  if(p.id==='villages')p.blocks=(e.mp?[['line','<b>This game: '+VILS[e.vil||0][0]+'.</b>']]:[]).concat(all);   // which of the three rules is on
  return has(ks)}}
GXR.init({key:'rampart-and-vine',title:'How to play',pages:PAGES,onClose:()=>schedAI(),
  colors:{paper:'#fbf3e0',ink:'#2d2016',soft:'#554332',line:'#e0cda6',head:'#6b1c2c',headInk:'#fdf1d8',go:'#a94a29',goInk:'#ffffff',tile:'#e7dcbb'}});
})();
