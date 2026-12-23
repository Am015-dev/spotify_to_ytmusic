// ===== The rules book (shell/gx-rules.js). The rule sentences are OD.TXT, the same words the guided game says; at most 90 words a page. =====
(function(){
const X=OD.TXT,gm=c=>()=>OART.gm(c),ic=id=>()=>OART.icon(id),jw=(l,c)=>()=>OART.jewel(l,c),dark=h=>`<span style="display:grid;place-items:center;width:100%;height:100%;color:#fbf1dc">${h}</span>`;
const icon=id=>()=>dark(OART.icon(id)).replace('<svg ','<svg style="width:70%;height:70%" ');
const gems=(list,extra)=>`<span style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap">${list.map(c=>OART.gm(c).replace('<svg ','<svg style="width:52px;height:52px" ')).join('')}${extra||''}</span>`;
const line=()=>`<div style="padding:14px">${gems(['r','u','g'])}</div>`;
const exBuy=()=>`<div class="exbuy" style="display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap;padding:12px;color:#fbf1dc;font-weight:700">${OA_PIC.card(12)}<div style="display:grid;gap:8px;text-align:center"><span>Your jewels</span>${gems(['g','r'])}<span>Your tokens</span>${gems(['g','r','o'])}</div></div>`;
const all=l=>()=>`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:10px">${OD.CARDS.filter(c=>c.lvl===l).map(c=>OA_PIC.card(c.id)).join('')}</div>`;
const pats=()=>`<div class="pats" style="padding:0 8px;color:#2a1c10">${[0,1,2,3].map(i=>OA_PIC.pat(i)).join('')}</div>`;
const works=l=>()=>`<div style="padding:10px;background:#f4e8cf;color:#2a1c10;border-radius:10px">${l.map(i=>OA_PIC.work(i)).join('')}</div>`;
const pats2=()=>`<div class="pats" style="padding:0 8px;color:#2a1c10">${[4,5,6,7,8,9,10,11].map(i=>OA_PIC.pat(i)).join('')}</div>`;
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line',X.win],
  ['row',jw(3,'u'),'20 points','From jewels and patrons together.'],
  ['row',icon('crown'),'10 crowns','Some jewels carry them.'],
  ['row',gm('r'),'10 points in one colour','Count the points on your jewels of that colour.'],
  ['line','The game ends the moment you reach a goal at the end of your own turn, so there are no ties.']]},
 {id:'turn',title:'Your turn',blocks:[
  ['line',X.order],
  ['step','If you like, spend [[fav|Favours]], then refill the board.'],
  ['step','Do one thing: <b>[[take|take gems]]</b>, <b>[[keep|keep a jewel]]</b> or <b>[[buy|buy a jewel]]</b>.'],
  ['step','Its [[powers|power]] works, and you may win a [[crowns|patron]].'],
  ['step','[[limit|Return tokens]] down to 10. Then check if you have won.']]},
 {id:'fav',title:'Favours and refills',blocks:[
  ['row',icon('scroll'),'Spend a Favour',X.fav+' It goes back to the supply.'],
  ['row',icon('bag'),'Refill the board',X.refill],
  ['line','A gained Favour comes from the supply. If none is left, it comes from your rival. With all 3 already, nothing happens.']]},
 {id:'take',title:'Take gems',blocks:[
  ['line',X.take],
  ['example',line,'Three in a row, a column or a diagonal.'],
  ['line',X.takeFav],
  ['line','Gold only comes from keeping a jewel.']]},
 {id:'keep',title:'Keep a jewel',blocks:[
  ['row',gm('o'),'Take 1 gold','And hold one jewel.'],
  ['row',jw(2,'g'),'Which jewel','One from the display, or blind from the top of a deck.'],
  ['line',X.keep],
  ['line','Only you may buy a jewel you keep.']]},
 {id:'buy',title:'Buy a jewel',blocks:[
  ['line','From the display, or one you have kept.'],
  ['line',X.buy],
  ['line',X.bonus],
  ['row',icon('bag'),'Paid tokens','They go back into the bag. You may pay a gold even if you hold the gem.'],
  ['row',jw(1,'w'),'The display','An empty place fills from its deck.']]},
 {id:'example',title:'One purchase',blocks:[
  ['example',exBuy,'This Ring costs 2 emeralds and 3 rubies.'],
  ['step','Your emerald jewel and ruby jewel cut the cost to <b>1 emerald and 2 rubies</b>.'],
  ['step','You pay your emerald and your ruby.'],
  ['step','Gold pays for the second ruby.'],
  ['step','The Ring is yours: <b>1 point</b>, and diamonds cost 1 less.']]},
 {id:'powers',title:'Jewel powers',blocks:[
  ['line',X.power],
  ['row',icon('ab-again'),'Encore','Take another turn.'],
  ['row',icon('ab-token'),'Polish','Take one more gem of its colour from the board.'],
  ['row',icon('ab-priv'),'Favour','Gain a Favour.'],
  ['row',icon('ab-steal'),'Pinch','Take a gem or pearl, never gold, from your rival.'],
  ['row',gm('x'),'Matching jewel','You need a coloured jewel to buy it. It joins one colour you own, for cost and points.']]},
 {id:'crowns',title:'Crowns and patrons',blocks:[
  ['line',X.crowns],
  ['example',pats,'A patron’s power works at once.']]},
 {id:'limit',title:'End of your turn',blocks:[
  ['line',X.limit],
  ['row',gm('p'),'Count them all','Gems, pearls and gold. Returned ones go into the bag.'],
  ['line','Then check the [[win|three goals]].']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','All 25 tokens go from the bag to the board, in a spiral from the middle.'],
  ['row',jw(1,'r'),'The display','5 Rings, 4 Brooches and 3 Tiaras face up.'],
  ['row',icon('scroll'),'Favours','3 in the supply. Who goes second starts with 1.'],
  ['line','4 patrons are on show. The first player is picked by chance. 2 people can share one device: choose it at the title.']]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Nothing you can do'],['line','You must refill the board first. If the bag is empty too, you pass.'],
  ['heading','No tokens to steal or polish'],['line','That power does nothing.'],
  ['heading','No Favours after a refill'],['line','Spend them first.']]},
 {id:'tokens',title:'The tokens',blocks:[
  ['row',gm('w'),'Diamond','4'],['row',gm('u'),'Sapphire','4'],['row',gm('g'),'Emerald','4'],['row',gm('r'),'Ruby','4'],['row',gm('k'),'Onyx','4'],['row',gm('p'),'Pearl','2'],['row',gm('o'),'Gold','3']],size:[52,52]},
 {id:'box',title:'Everything in the box',blocks:[
  ['table',[['Piece','How many'],['Board spaces','25'],['Tokens','25'],['Favours','3'],['Patrons','4'],['Rings','30'],['Brooches','24'],['Tiaras','13']]],
  ['line','The next three pages show all 67 jewels.']]},
 {id:'rings',title:'All the Rings',blocks:[['line','30 jewels of the first rank.'],['example',all(1),'Points at the top, cost at the bottom.']]},
 {id:'brooches',title:'All the Brooches',blocks:[['line','24 jewels of the second rank.'],['example',all(2),'Bigger costs, bigger rewards.']]},
 {id:'tiaras',title:'All the Tiaras',blocks:[['line','13 jewels of the third rank.'],['example',all(3),'The richest jewels.']]},
 {id:'glass',on:()=>OA_X2(),title:'The Glassworks',blocks:[
  ['line','An extra box. Switch it on or off at the title.'],
  ['row',gm('v'),'4 glass tokens','They lie with the gems. Take them the same way. 3 glass at once give your rival a Favour. Gold may stand for glass.'],
  ['row',icon('wk-back'),'17 workshop cards','3 are for sale. Buying one is a fourth thing you can do on your turn. Your jewels make it cheaper too. You cannot keep one with gold.'],
  ['line','4 tokens stay in the bag at the start. Glass counts for the 10 tokens.']]},
 {id:'glassuse',on:()=>OA_X2(),title:'Using your workshop',blocks:[
  ['line','Each card works once a turn. You may use several cards in one turn.'],
  ['step','<b>When you buy:</b> spend glass to lower the cost.'],
  ['step','<b>End of your turn:</b> use your other cards, even one you bought this turn.'],
  ['step','Then return tokens down to 10, and check if you have won.'],
  ['line','Spent glass goes into the bag.']]},
 {id:'glasscards',on:()=>OA_X2(),title:'Cards for buying',blocks:[['line','8 cards. The cost is under each.'],['example',works([0,1,2,3,4,5,6,7]),'They help with jewels and workshop cards.']]},
 {id:'glassmore',on:()=>OA_X2(),title:'The other cards',blocks:[['line','9 cards.'],['example',works([8,9,10,16,12,13,14,15,11]),'A gold in a cost must be a gold.']]},
 {id:'glasspats',on:()=>OA_X2(),title:'The new patrons',blocks:[['line','All 12 patrons are mixed and 4 are on show. A patron you win with crowns leaves an empty place. One taken with the Court mirror is replaced.'],['example',pats2,'The Painter and the Regent help only their owner.']]},
 {id:'glassours',on:()=>OA_X2(),title:'What the box leaves open',blocks:[
  ['heading','A deck runs out'],['line','The place stays empty.'],
  ['heading','A second jewel or token'],['line','“Up to” means you may stop earlier.'],
  ['heading','Two extra turns'],['line','You get one extra turn, never two at once.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Every rule and card of a published two-player gem game is in.'],
  ['line','Names, pictures and texts are ours. So are the Journey and the rules of its stops, which hold for both sides.'],
  ['line','We could not check which way the refill spiral first turns. We start upwards.'],
  ['line','Fonts: Cinzel and Alegreya Sans (SIL Open Font License). All art is drawn in code.']]}];
// with The Glassworks on, these sentences of the base pages change: [page, from, to]
const X2=[
 ['turn','buy a jewel]]</b>.','buy a jewel]]</b> or <b>[[glass|buy a workshop card]]</b>.'],
 ['turn',X.order,'Each turn: Favours and a refill if you like, then exactly one action.'],
 ['turn','[[limit|Return tokens]] down','Use your [[glassuse|workshop]] cards. Then [[limit|return tokens]] down'],
 ['take',X.take,'Take 1 to 3 gems, pearls or glass in one straight line: touching, no gaps, never gold.'],
 ['take',X.takeFav,'Taking 3 gems of one colour, 3 glass or 2 pearls gives your rival a Favour.'],
 ['fav',X.fav,'Before your move, spend a Favour to take any one gem, pearl or glass from the board, never gold.'],
 ['keep',X.keep,X.keep+' A workshop card can raise this to 5.'],
 ['powers','Take a gem or pearl, never gold','Take a gem, pearl or glass, never gold'],
 ['limit',X.limit,'End your turn with at most 10 tokens (gems, pearls, glass and gold together). Return the extra.'],
 ['limit','Gems, pearls and gold.','Gems, pearls, glass and gold.'],
 ['setup','All 25 tokens go from the bag to the board','29 tokens are in the bag. 25 go to the board'],
 ['setup','4 patrons are on show.','4 of 12 patrons are on show, and 3 workshop cards.'],
 ['box','The next three pages show all 67 jewels.','The next pages show all 67 jewels, then the workshop cards.']],
 ROWS={tokens:[['row',gm('v'),'Glass','4']],box:[['Workshop cards','17']]},NUM={'Tokens':'29','Patrons':'12'};
const mixed=p=>{const L=X2.filter(r=>r[0]===p.id);if(!L.length&&!ROWS[p.id])return p;
 const B=p.blocks.map(b=>b[0]==='table'?['table',b[1].map(r=>NUM[r[0]]?[r[0],NUM[r[0]]]:r).concat(ROWS[p.id])]:b.map(t=>typeof t==='string'?L.reduce((a,r)=>a.split(r[1]).join(r[2]),t):t));
 return Object.assign({},p,{blocks:p.id==='tokens'?B.concat(ROWS.tokens):B})};
GXR.init({key:'onyx-atelier',title:'How to play',pages:()=>OA_X2()?PAGES.map(mixed):PAGES,
  colors:{paper:'#f4e8cf',ink:'#2a1c10',soft:'#5b4630',line:'#cfb88a',head:'#21433a',headInk:'#fbf1dc',go:'#ffd45e',goInk:'#2a1c10',tile:'#21433a'}});
})();
