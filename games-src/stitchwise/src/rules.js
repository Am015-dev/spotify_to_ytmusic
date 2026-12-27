// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and engine.js; at most 90 words a page. =====
(function(){
// the cloth canvas has a wide empty margin: keep only the patch
const trimmed=cv=>{const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,c=0,e=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>60){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);e=Math.max(e,y)}
  if(c<=a)return cv;const o=document.createElement('canvas');o.width=c-a+1;o.height=e-b+1;o.getContext('2d').drawImage(cv,a,b,o.width,o.height,0,0,o.width,o.height);return o};
// a patch as the game draws it; `px` is the room its longer side gets
const shot=(id,px)=>()=>{const c=PATCHES[id].cells,n=1+Math.max.apply(null,c.map(q=>Math.max(q[0],q[1])));const el=patchShape(id,'',Math.floor((px||52)/Math.max(n,3))),cv=el.querySelector('canvas');   // the cloth look draws a canvas
  if(cv)return trimmed(cv);el.style.display='grid';return el};
const money=()=>btnIc(),clock=()=>SVG_TIME,leather=()=>leaIc(),prize=()=>bonusIc();
const gaps=()=>{let s='';for(let y=0;y<5;y++)for(let x=0;x<5;x++){const hole=(x===3&&y===1)||(x===1&&y===3)||(x===4&&y===4);s+=`<rect x="${x*18+3}" y="${y*18+3}" width="16" height="16" rx="3" fill="${hole?'#fff':'#2a8a80'}" stroke="${hole?'#a8432f':'none'}" stroke-width="2.5"/>`}return `<svg viewBox="0 0 94 94">${s}</svg>`};
const quilt=()=>{let s='';for(let y=0;y<9;y++)for(let x=0;x<9;x++){const c=x<2&&y<3?'#a8432f':x>1&&x<6&&y<2?'#e0a82e':'#fffaf0';s+=`<rect x="${x*10+2}" y="${y*10+2}" width="9" height="9" rx="1.5" fill="${c}" stroke="#8a6a40" stroke-width=".8"/>`}return `<svg viewBox="0 0 94 94">${s}</svg>`};
const block=()=>{let s='';for(let y=0;y<9;y++)for(let x=0;x<9;x++)s+=`<rect x="${x*10+2}" y="${y*10+2}" width="9" height="9" rx="1.5" fill="${x<7&&y<7?'#2a8a80':'#e6d5b0'}"/>`;return `<svg viewBox="0 0 94 94">${s}</svg>`};
// one turn on the time track: from space 3 to 6, past the button spot at 5; your rival waits on 8
const turnShot=()=>{let s='';[3,4,5,6,7,8,9].forEach((v,i)=>{const x=6+i*44;s+=`<rect x="${x}" y="46" width="40" height="40" rx="7" fill="${v===5?'#f2c94c':'#fffaf0'}" stroke="#7a5a30" stroke-width="2"/><text x="${x+20}" y="73" text-anchor="middle" font-size="19" font-weight="700" fill="#2f2013">${v}</text>`});
  const tok=(i,fill,t)=>`<circle cx="${26+i*44}" cy="24" r="17" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="${26+i*44}" y="29" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${t}</text>`;
  return `<svg viewBox="0 0 316 132">${tok(0,'#1f6f66','You')}${tok(5,'#a8432f','Rival')}${s}<path d="M26 94C50 124 134 124 158 94" fill="none" stroke="#1f6f66" stroke-width="5" stroke-linecap="round"/><path d="M158 94l-14 5M158 94l-2 15" stroke="#1f6f66" stroke-width="5" stroke-linecap="round"/></svg>`};
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Finish with the <b>most points</b>.'],
  ['row',money,'Buttons','Your money. Each is a point at the end.'],
  ['row',prize,'7×7 bonus','7 points for the first full 7×7 square.'],
  ['row',gaps,'Empty squares','Minus 2 points each.'],
  ['line','On a tie, whoever reached the end first wins.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['line','Choose one: [[sew|sew a patch]] or [[advance|Advance]].'],
  ['step','Tap a glowing patch.'],
  ['step','Drag it onto your quilt. Turn or flip it.'],
  ['step','Tap <b>Sew it on</b>.'],
  ['step','Pay its buttons. Your token moves its time.'],
  ['note','Or tap <b>Advance</b> instead. The player further back on the track plays next.']]},
 {id:'sew',title:'Sew a patch',blocks:[
  ['line','Three patches, just past the neutral marker, are for sale.'],
  ['row',money,'Cost','The buttons you pay.'],
  ['row',clock,'Time','How far your token moves.'],
  ['row',money,'Income','×1, ×2 or ×3: buttons it earns at each gold spot.'],
  ['row',quilt,'Your quilt','9×9 squares. No overlaps. Turn and flip freely.'],
  ['line','If you cannot pay for a patch or fit it, you cannot take it.']]},
 {id:'advance',title:'Advance',blocks:[
  ['row',clock,'Jump ahead','Move to the space just in front of your rival.'],
  ['row',money,'Get paid','1 button for every space you moved.'],
  ['line','Use it when you are short of buttons, or to get the next turn. Nobody moves past the last space.']]},
 {id:'next',title:'Who goes next',blocks:[
  ['line','The token <b>further back</b> on the track plays.'],
  ['line','On the same space, the token on top plays: the one that arrived last.'],
  ['line','So a slow, big patch can give your rival several turns in a row.'],
  ['row',clock,'Time is money','A cheap, quick patch is often better than a big one.']]},
 {id:'income',title:'Gold button spots',blocks:[
  ['row',money,'Pay day','Each time your token passes or lands on a gold spot, you get one button for every button sewn on your patches.'],
  ['line','There are 9 gold spots. A patch you just bought counts at once.'],
  ['line','Patches with buttons, bought early, pay you again and again.']]},
 {id:'leather',title:'Leather patches',blocks:[
  ['row',leather,'One square','Five brown spaces on the track hold one each.'],
  ['line','The first player to pass or land on it sews it on at once, on any empty square. It costs nothing and earns nothing.'],
  ['note','With a full quilt it is lost.']]},
 {id:'bonus',title:'The 7×7 bonus',blocks:[
  ['row',block,'A full 7×7 square','Anywhere on your quilt, filled with any patches.'],
  ['row',prize,'7 points','For the first player only.'],
  ['line','A square of 6×7, or with one gap, does not count.']]},
 {id:'example',title:'One turn',blocks:[
  ['example',turnShot,'You are on space 3 with 5 buttons. Your rival is on 8.'],
  ['step','Sew the Long Strip: pay 3 buttons, 2 left. Move 3 spaces, to 6.'],
  ['step','You passed the gold spot on 5. With 4 buttons on your patches, you get 4: now 6.'],
  ['step','You are still behind, so you play again.']]},
 {id:'end',title:'The end',blocks:[
  ['line','The game ends when both tokens reach space 53. Who gets there first waits.'],
  ['table',[['Points','How'],['+1','each button you hold'],['+7','the 7×7 bonus'],['−2','each empty square']]],
  ['line','Most points wins. On a tie, whoever reached the end first.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',money,'5 buttons','Each player.'],
  ['row',shot(16),'33 patches','In a ring, in a new order each game. The neutral marker sits just after the smallest.'],
  ['row',leather,'5 leather patches','On the track.'],
  ['line','In Play the first player is random. In the tutorial you start. On the journey you start odd stops, the rival even ones.'],
  ['note','Tap <b>All patches</b> to see them in sale order.']]},
 {id:'tips',title:'Tips',blocks:[
  ['row',gaps,'Keep edges tidy','Gaps of 1 or 2 squares are hard to fill later.'],
  ['row',clock,'Watch the time','It is your real money.'],
  ['row',money,'Short of buttons?','Advance to earn some.']]},
 {id:'ribbon',title:'Extra: small ribbon',on:()=>XT.shown('five'),blocks:[
  ['row',()=>XT.ribbon(),'A full 5×5 square','The first player who fills one takes the small ribbon. More filled squares around it are fine.'],
  ['line','From then on its holder chooses from the next <b>four</b> patches, not three, until the end.'],
  ['line','It gives no points. The 7×7 bonus stays as it is: one player can hold both.'],
  ['note','The switch is under Play.']]},
 {id:'paper',title:'Extra: paper rival',on:()=>XT.shown('solo'),blocks:[
  ['row',()=>XT.back(),'A deck of 12 cards','You start. On its turn the rival shows a card. It says what it can pay.'],
  ['step','It can pay for no patch: it advances, without buttons for the way.'],
  ['step','For one: it takes it.'],
  ['step','For more: the three rules of the card, from the top, leave one. A rule that leaves none is skipped.'],
  ['line','It never spends buttons and has no quilt. A gold spot pays it the income on the card.'],
  ['line','Leather it passes is gone.']]},
 {id:'paper2',title:'Paper rival: points',on:()=>XT.shown('solo'),blocks:[
  ['row',prize,'The 7×7 bonus','It takes it when its token reaches the 7 on the track, unless you filled 7×7 first.'],
  ['table',[['Level','7 on space, and it scores'],['1','52: the bonus only'],['2','44: also its buttons'],['3','41: also 1 for each patch with buttons'],['4','38: buttons, 1 for each button on patches'],['5','35: all of these']]],
  ['line','Hidden cards surprise you. Open cards show what it can pay next.'],
  ['note','Not in the game yet: the first two rules of card 12. It can pay 0, so they never matter.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Everything of the box is in: 33 patches, 5 leather patches and the 7×7 bonus. Two extras wait under Play.'],
  ['line','Shapes, costs, times and buttons follow public lists of the real patches. Names, pictures and story are ours.'],
  ['line','Stops on the journey may add rules of their own. The stop says so.']]}];
GXR.init({key:'stitchwise',title:'How to play',pages:PAGES,drawer:'rulesd',onClose:()=>{if(G&&!G.over)schedule()},
  colors:{paper:'#fbf3e0',ink:'#2f2013',soft:'#554330',line:'#e2cfa8',head:'#4a2a12',headInk:'#fff3da',go:'#1f6f66',goInk:'#ffffff',tile:'#f1e2bd'}});
})();
