// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and src/engine.js; at most 90 words a page. =====
(function(){
const art=k=>()=>SF_ART[k],H=(k,a,b)=>()=>HP[k](a,b),I=k=>()=>ico(k).replace('width="20" height="20"','width="44" height="44"');
// one real moment: Pike's stand under, yours below, told with the table's own wire tile
const example=()=>{const T=HP.wt,coin=(x,n)=>`<circle cx="${x}" cy="42" r="15" fill="#fff" stroke="#1f5fc4" stroke-width="4"/><text x="${x}" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1d1712">${n}</text>`;
  const name=(y,t)=>`<text x="8" y="${y}" font-size="16" font-weight="800" fill="#1d1712">${t}</text>`;
  return `<svg viewBox="0 0 260 250">${name(18,"Pike's stand")}${coin(49,4)}${coin(149,6)}${T(30,62,38,48,4,'b')}${T(80,62,38,48,'?','')}${T(130,62,38,48,6,'b')}${T(180,62,38,48,'','')}<rect x="76" y="58" width="46" height="56" rx="8" fill="none" stroke="#e8681c" stroke-width="5"/><path d="M99 176V120M99 120l-8 11M99 120l8 11" fill="none" stroke="#e8681c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${T(30,180,38,48,2,'b')}${T(80,180,38,48,5,'b')}${T(130,180,38,48,9,'b')}${T(180,180,38,48,11,'b')}<rect x="20" y="230" width="208" height="9" rx="3" fill="#8a5a2b"/>${name(170,'Your stand').replace('x="8"','x="140"')}</svg>`};
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Your crew of 2 to 5 defuses one bomb <b>together</b>.'],
  ['row',H('cut'),'Cut every wire','You win when every wire on every stand is cut or revealed.'],
  ['row',H('fuse',3),'The fuse','If it burns down, the bomb goes off.'],
  ['row',H('tile','R','r'),'A red wire','Point at one and it explodes.'],
  ['line','A job may add its own way to lose. After a loss you replay it with a new deal.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['line','The foreman goes first, then clockwise. Do exactly <b>one</b> action.'],
  ['step','<b>Point</b> at a crewmate\'s wire.'],
  ['step','<b>Say</b> a number you hold: tap one of yours.'],
  ['step','<b>Hit:</b> both wires are cut. <b>Miss:</b> the fuse burns one step.'],
  ['step','The next player goes. The computer crew plays step by step.'],
  ['line','Or take a [[solo|solo cut]], or reveal your reds. A player with no wires left is skipped.']]},
 {id:'wires',title:'The wires',blocks:[
  ['row',H('tile',7,'b'),'Blue: 1 to 12','Four of each, 48 wires. These you match.'],
  ['row',H('tile','Y','y'),'Yellow: up to 11','Every yellow is just "yellow". Match it with your own yellow. A 3.1 sorts between the 3s and 4s.'],
  ['row',H('tile','R','r'),'Red: up to 11','Never match them. A 6.5 sorts between the 6s and 7s.'],
  ['line','Track markers show which red and yellow values are in the job. "2 out of 3": three are marked, only two are really there.']]},
 {id:'dual',title:'Dual cut',blocks:[
  ['row',H('tap'),'Point and say','One uncut wire of a crewmate. Say a number you hold, or "yellow" if you hold one. Never "red".'],
  ['row',H('cut'),'Hit','Their wire is turned up and cut. You cut one of yours of that value.'],
  ['row',H('token',5),'Miss','The fuse burns a step. Their wire gets an info token with its true value. Your wire stays hidden.'],
  ['row',H('boom'),'Red','If you pointed at a red wire: boom.']]},
 {id:'solo',title:'Solo cut and reds',blocks:[
  ['row',H('check'),'Solo cut','Every uncut wire of a value is in your hand: all four, or the last two. Cut them all. It never fails.'],
  ['line','You can never solo cut three. Yellows work the same way.'],
  ['row',H('tile','R','r'),'Reveal reds','If every wire you hold is red, you show them at the start of your turn. The page does it for you.']]},
 {id:'fuse',title:'The fuse',blocks:[
  ['row',H('fuse',4),'One step per player','That is where it starts. Some jobs start lower.'],
  ['row',H('fuse',3),'A miss','Burns one step.'],
  ['row',H('boom'),'No steps left','The bomb explodes.'],
  ['line','It can never go above 6.'],
  ['note','Four full rounds with no wire cut also end the job. This is our house rule, so a game cannot stall.']]},
 {id:'clues',title:'Clues',blocks:[
  ['row',H('order'),'Sort order','Every stand runs low to high. Between a 4 and a 6 is a 4, 5 or 6, or a red or yellow.'],
  ['row',H('token',5),'Info tokens','Show a wire\'s value. Some jobs show only even or odd, a count, or "not this".'],
  ['row',H('check'),'Validation token','All four wires of a value are cut.'],
  ['line','Gear can make the crew answer out loud, like "yes, I hold a 7". No other talk about your wires.']]},
 {id:'example',title:'One dual cut',blocks:[
  ['example',example,'Pike\'s wires show 4 and 6 with one between. You hold a 5.'],
  ['step','Point at the middle wire and say <b>5</b>.'],
  ['step','It is a 5. Pike\'s wire and your 5 are cut.'],
  ['step','Two 5s are now cut. A Full Scan in play unlocks.'],
  ['line','Had it been a 4, the fuse would drop, say from 4 steps to 3.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',H('stand'),'Stands','One each, sorted low to high. With 2 players each has two. With 3 the foreman has two. Both count as one hand.'],
  ['row',H('token',3),'Opening tokens','From the foreman on, everyone tags one of their own blue wires with its value. Not yellow.'],
  ['row',H('gear'),'Gear','From job 3, one locked card per player.'],
  ['note','Only you see the faces of your wires.']]},
 {id:'gear',title:'Equipment',blocks:[
  ['row',H('lock'),'Unlock','When two wires of the card\'s number are cut. Double cards need all four. Each works once.'],
  ['row',art('eq6'),'Rewind','Turns the fuse back one step.'],
  ['row',art('eq4'),'Sticky Note','Tags one of your own blue wires.'],
  ['row',art('eq9'),'Damper','Use before your dual cut: a miss or a red then does no harm.'],
  ['note','"Any time" cards work off your turn, but never in the middle of a question. "Your turn" cards are part of your action.']],size:[72,72]},
 {id:'gear2',title:'More gear',blocks:[
  ['row',art('eq8'),'Sweep','Call a number. Everyone says if they hold it, blue only.'],
  ['row',art('eq2'),'Handsets','Trade one uncut wire with a crewmate, face down.'],
  ['row',art('eq3'),'Triple Probe','Name a number, point at three wires on one stand.'],
  ['row',art('eq11'),'Coffee Break','Skip your turn and pick who goes next.'],
  ['line','Open <b>Gear</b> to read every card in play.']]},
 {id:'tools',title:'Crew cards and tools',blocks:[
  ['row',art('ch_captain'),'Your crew card','Has one personal tool, once per job.'],
  ['row',art('dd'),'Twin Probe','Point at two wires on one stand and say a number. It works if either matches.'],
  ['line','Both miss: the fuse burns, one wire gets a token. One red plus one other: no explosion, the token goes on the other. Both red: boom.'],
  ['row',art('ch_new1'),'New crew, from job 31','Bring other tools.']]},
 {id:'jobs',title:'Special jobs',blocks:[
  ['line','From job 9, most jobs add a twist. The <b>Job</b> button shows each rule as a picture and a line.'],
  ['row',I('clock'),'Against the clock','At zero the bomb goes off.'],
  ['row',I('ban'),'Restrictions','Only some values may be cut.'],
  ['row',I('bubble'),'Oxygen','Cuts cost oxygen.'],
  ['row',I('robot'),'Robots','A robot walks the track, or is the fuse.'],
  ['note','A hand with no legal cut skips. Only jobs 9, 16 and 36 then blow the bomb.']]},
 {id:'x1',on:()=>xBook('x1'),title:'Extra: marked reds',blocks:[
  ['line','Job 67. All 48 blue wires, no yellow, and <b>two reds on every stand</b>.'],
  ['row',H('tile','R','r'),'Red coins','Beside each stand lie the numbers of its two reds. A 2 means red 2.5, between the 2s and 3s.'],
  ['line','There are no red markers on the track.'],
  ['row',H('token',7),'Fewer tokens','Those numbers come out of the token supply. Your opening token comes from what is left.'],
  ['line','No token left after a miss? The number is said out loud: a dotted coin.']]},
 {id:'x2',on:()=>xBook('x2'),title:'Extra: pencil sheets',blocks:[
  ['line','Jobs 68, 69 and 70. The crew shares one sheet. A cut pair ticks one box of its number, all four at once tick two.'],
  ['row',I('fuse'),'68, Tug of War','A full pair burns a step or turns the fuse back. Past its start is a boom too.'],
  ['row',I('order'),'69, Left to Right','Cut only the first open number of a row. A full row opens a break cup.'],
  ['row',I('map'),'70, Loose Ends','Cut only numbers linked to the start. A full pair gives one more link. One cup stands alone: link it to open it.'],
  ['line','<b>Break cup:</b> pass your turn and name who goes next. Nothing fits and no cup? A step burns.']]},
 {id:'x3',on:()=>xBook('x3'),title:'Extra: two hearts',blocks:[
  ['line','Job 71, for exactly two players. 48 blue, one red, and one yellow dealt to every stand.'],
  ['row',H('tap'),'Your heart','It lies beside one of your two stands. Your partner may only point there.'],
  ['row',H('cut'),'Your own wire','It may come from either of your stands.'],
  ['row',H('turn'),'After your turn','You may move your own heart. No talking about it.'],
  ['row',H('gear'),'Gear','One random card. A couple uses its years together: 5 years is card 5, 12 years is cards 1 and 2. A zero or a double digit: the second card is your choice.']]},
 {id:'x4',on:()=>xBook('x4'),title:'Extra: big crowd',blocks:[
  ['line','Job 72, 12 to 30 people at 3 to 6 tables. Every table has its own 48 blue wires and one red. You sit at one, computers play the rest. After a turn at your table every other table plays one.'],
  ['row',I('fuse'),'Shared dial','A wrong guess at any table moves it on 1. Four steps on or two steps back from the start is an end mark: one explosion. The dial stays there, and every step that would go past it is one more.'],
  ['row',H('token',7),'Fuses','Twelve fuse cards lie at the tables. The table with fuse 7 cuts all four 7s: the fuse is safe, the dial goes back 1. A table that finishes its 7s before that moves the dial on 1. After it: nothing happens.'],
  ['row',I('cards'),'Two-number cards','With more than 12 people. A cut pair of both numbers opens one. Once, at any time: dial 1 on or back.'],
  ['row',H('tile','R','r'),'Red wire','One explosion. Nobody stops.'],
  ['row',I('trophy'),'The end','All tables clear. 0 to 4 explosions: best. 5 to 10: good. 11 to 15: fair. 16 or more: poor. The job counts as done with 4 or less.'],
  ['row',I('order'),'Levels','First time: fuses are dealt before the opening tokens. Practised: after them. Expert: after them, and two yellow wires more at each table.'],
  ['line','Gear cards 6 and 9 are not used.']]},
 {id:'x5',on:()=>xBook('x5'),title:'Extra: upright kit',blocks:[
  ['line','The wires stand in rows on the table. A row is a stand. All cards and jobs stay the same.'],
  ['row',H('tile','E',''),'Two end wires','One sorts as 0, far left, one as 13, far right. They match only each other and go together.'],
  ['row',H('token','E'),'End wires','A wrong number there is a miss. It gets no token, its owner says what it is.'],
  ['row',H('boom'),'Live ends','A wrong number there explodes. The Damper stops it.'],
  ['line','Probes may look for an end wire. A Sweep and a Sticky Note never touch one.'],
  ['note','Jobs whose own rule picks the number play without them. The page says so.']]},
 {id:'words',title:'Words used here',blocks:[
  ['table',[['Word','Means'],['Stand','Your rack of wires'],['Foreman ★','Takes the first turn'],['Tag','Put an info token before a wire'],['Gear','Equipment cards'],['Personal tool','The tool on your crew card'],['Validation token','That value is finished']]]]},
 {id:'page',title:'On this page',blocks:[
  ['row',H('tap'),'Cut','Tap a glowing wire, then the value, then the big button.'],
  ['row',H('turn'),'The dock','Beside or under the table. It says what the game waits for, with a button for every choice.'],
  ['line','<b>Hot seat:</b> the dock asks you to pass the device. Only wire backs show until they confirm.'],
  ['line','<b>Timed jobs:</b> Pause stops the clock and the crew.'],
  ['line','Keys: Esc closes, F9 shows speed.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','All 66 jobs and every card of the box are in. Names, pictures and story are ours. Extra boxes: Boxes and cards, on the start page.'],
  ['line','House rule: four full rounds without progress end the job.'],
  ['line','<b>Journey:</b> at most stops everyone shows extra wires before the start, and the fuse may be longer. The stop card says so. At stop 10 you are never the stranger.'],
  ['line','Quick jobs use the printed rule: one wire each.']]}];
GXR.init({key:'short-fuse',title:'How to play',pages:PAGES,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fff8ea',ink:'#1d1712',soft:'#4a4038',line:'#e2d3b4',head:'#14163a',headInk:'#fff6dc',go:'#ff9d2e',goInk:'#1d1712',tile:'#d5e6e2'}});
})();
