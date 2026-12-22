// ===================== Tidewake: our own texts =====================
const COACH=[
 {id:'start',t:'Welcome aboard',x:'You sail one junk; the last junk afloat wins. After this card, tap an edge square, then Start here, to put your junk on the board.'},
 {id:'cur',t:'Your move',x:'Each turn you lay one tile on the square in front of your junk, and it sails along that tile\'s line. A tick means safe, a cross means you would sink. Press Turn to change the route.'},
 {id:'edge',t:'The edge',x:'Sailing off the edge of the board sinks you. Early on, pick routes that point back inward.'},
 {id:'coll',t:'Collisions',x:'Two junks that end on the same line heading the same way both sink. A junk already waiting on your square sails too.'},
 {id:'lev',t:'Leviathans',x:'The sea serpents sink any junk that sails into them, or that they swim onto. Keep a square of space between you and them.'},
 {id:'roll',t:'The roll',x:'Every turn starts with two dice added together. 6, 7 or 8 wakes the leviathans and each one moves; any other total is calm.'},
 {id:'move',t:'How leviathans move',x:'Each leviathan rolls its own die and follows the arrow with that number on its tile. On a 6 it stays and a new one rises. Tap a leviathan to read its arrows.'},
 {id:'sunk',t:'A junk goes down',x:'A sunk captain is out of the game. The card says exactly why it sank. Fewer rivals means fewer wakes to dodge.'},
 {id:'min3',t:'Leviathans refill',x:'There are always at least three leviathans. When fewer are left, the next captain skips the roll and new ones rise.'},
 {id:'end',t:'Nicely sailed',x:'That is the whole game: lay a tile, sail its line, dodge the edge, other junks and leviathans. Start a bigger game from the Menu.'}];
const GLOSS_HTML='';
function dirName(a){return ['north','east','south','west'][a]}
const ARR_TXT={N:'north',E:'east',S:'south',W:'west'};
function levArrowRows(L){return L.arr.map((a,i)=>`<tr><td>${i+1}</td><td>${a==='R'?(L.rd>0?'turn clockwise':'turn anticlockwise'):'swim '+ARR_TXT[a]}</td></tr>`).join('')+'<tr><td>6</td><td>stay; another leviathan rises</td></tr>'}
// ---- Tutorial prologue: "The Lantern Race". Guide = Grandmother Osk (lantern keeper, same cast as Story mode), rival = Cobalt (the cocky newcomer who claims the Lantern Reach).
// Every line: a story reason, then what to do (the glow shows where). All tutorial words live here (title <= 4 words, say <= 26 words).
// A step's ch = the chapter it opens (1 Your first turn, 2 Rivals and leaving others' wake, 3 Leviathans and the wave, 4 The last junk afloat).
// The coached first game ("The Lantern Race", ui10.js): what Grandmother Osk says the first time each rule matters. [title, line]; max 2 short lines each.
// {me} {riv} {n} {why} are filled in from the real game. The ids are the rule ids in TUTORIAL-COVERAGE.md.
const OSK_TEXT={
 goal:['The Lantern Race','Cobalt swears the Reach is his. Last junk afloat keeps the lantern. Pick a gold mark.'],
 reloc:['Your berth','A leviathan blocks your start? Move to another free mark there.'],
 roll:['Dice at dawn','Each turn starts with two dice. {n}: {wake}'],
 lay:['Lay a current','Pick a tile, Turn it, Place it at your bow. SAFE floats; SINKS means off the chart.'],
 sail:['Well sailed!','Your junk rode the current to its end. Now draw back to three.'],
 chain:['Cobalt moves','{riv} laid a current. His tiles join yours. You can ride them.'],
 collide:['Mind his wake','Never stop on another junk\'s line. Two junks on one wake both sink.'],
 levmove:['The deep stirs','A leviathan swims one square along an arrow, or turns.'],
 levsink:['Leviathans bite','A leviathan entering your square sinks you. Stay clear of its arrows.'],
 cannon:['A Deck Cannon!','Keep it. If a leviathan would sink you, fire. It is gone.'],
 wave:['Rogue Wave!','Junks in its row roll a die. Roll low and you capsize.'],
 gate:['A Rift Gate','The violet tile is a Rift Gate. Keep it to escape a sinking.'],
 mael:['The Maelstrom','It moves on calm rolls. It swallows whatever it enters.'],
 swap:['Sink him, gain tiles','Sink Cobalt with your tile, and you may swap hands.'],
 good:['Good move!','{why}'],
 poor:['Careful','{why}'],
 end:['The lantern','{why}'],
 tie:['A shared fate','If the last junks sink together, it is a draw.'],
 more:['Teams and solo','Bigger games add more captains, teams, and a solo race.']
};
// rival comments (Osk on Cobalt's moves), picked in turn; {riv} {n}
const OSK_RIVAL=['{riv} sailed {n} square(s). Watch where his line ends: never end on it.','{riv} hugs the middle: leviathans have fewer arrows to reach him there.','{riv} is getting bold. A tile that sinks him wins you the lantern.','{riv} turned his tile to dodge the edge. Turn yours too when you see SINKS.'];

