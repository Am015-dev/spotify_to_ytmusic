// ===================== Tidewake data =====================
// Board: 7x7 squares. The printed numbers sit on columns 2,3,4,4,5,6 (die 1-6) and on rows likewise, counted from the bottom (content/base.json):
// the outer ring carries no number, so leviathans can never be rolled onto it; ships sail everywhere. Ports on a square run clockwise from the
// top-left: 0,1 top (left to right), 2,3 right (top to bottom), 4,5 bottom (right to left), 6,7 left (bottom to top).
// Direction of port p = p>>1 (0 N, 1 E, 2 S, 3 W). Rotating a current 90 degrees clockwise adds 2 to every port.
var BW=7,BC=(BW-1)/2;   // BC: board centre, for square -> world coordinates
var SHIP_NAMES=['Crimson','Azure','Jade','Amber','Violet','Teal','Ivory','Onyx'];
var SHIP_HEX=['#c0392b','#2f6fb5','#2e9c6a','#d9a21b','#7b4fb5','#1fa3a3','#e8e1cf','#2a2f3a'];
// the 35 distinct currents = every perfect matching of the 8 ports (CONFIRMED set, same as the original tile set)
var BASE_PATHS=[[[0,4],[1,5],[2,7],[3,6]],[[0,4],[1,5],[2,6],[3,7]],[[0,5],[1,4],[2,7],[3,6]],[[0,4],[1,3],[2,6],[5,7]],[[0,7],[1,2],[3,4],[5,6]],[[0,4],[1,2],[3,7],[5,6]],[[0,4],[1,2],[3,6],[5,7]],[[0,3],[1,6],[2,5],[4,7]],[[0,3],[1,5],[2,6],[4,7]],[[0,3],[1,4],[2,7],[5,6]],[[0,3],[1,4],[2,6],[5,7]],[[0,3],[1,2],[4,7],[5,6]],[[0,2],[1,7],[3,5],[4,6]],[[0,2],[1,7],[3,4],[5,6]],[[0,2],[1,6],[3,5],[4,7]],[[0,2],[1,6],[3,4],[5,7]],[[0,2],[1,5],[3,7],[4,6]],[[0,2],[1,5],[3,6],[4,7]],[[0,2],[1,4],[3,7],[5,6]],[[0,2],[1,4],[3,6],[5,7]],[[0,2],[1,3],[4,7],[5,6]],[[0,2],[1,3],[4,6],[5,7]],[[0,1],[2,7],[3,6],[4,5]],[[0,1],[2,7],[3,5],[4,6]],[[0,1],[2,7],[3,4],[5,6]],[[0,1],[2,6],[3,7],[4,5]],[[0,1],[2,6],[3,5],[4,7]],[[0,1],[2,6],[3,4],[5,7]],[[0,1],[2,5],[3,7],[4,6]],[[0,1],[2,5],[3,6],[4,7]],[[0,1],[2,4],[3,7],[5,6]],[[0,1],[2,4],[3,6],[5,7]],[[0,1],[2,3],[4,7],[5,6]],[[0,1],[2,3],[4,6],[5,7]],[[0,1],[2,3],[4,5],[6,7]]];
// The doubled currents as printed (content/base.json, read from 54 of the 56 tiles). Type 11 was not among them: its two copies are the two unread tiles (our reading).
var EXTRA_TYPES=[0,3,3,5,5,6,8,9,11,12,14,15,17,18,20,21,22,23,28,28,30];
var NCUR=56,GATE_ID=56,CANNON_IDS=[57,58,59,60,61];
var CUR_TYPE=[];for(let i=0;i<35;i++)CUR_TYPE.push(i);for(const t of EXTRA_TYPES)CUR_TYPE.push(t);
var PAIR=BASE_PATHS.map(ps=>{const a=new Array(8);for(const [x,y] of ps){a[x]=y;a[y]=x}return a});
// ROTP[type][r][port] = exit port when entering at that port with the tile turned r quarter-turns clockwise
var ROTP=PAIR.map(a=>[0,1,2,3].map(r=>{const o=new Array(8);for(let p=0;p<8;p++)o[(p+2*r)%8]=(a[p]+2*r)%8;return o}));
// leviathans as printed: five layouts, each once with blue and once with gold arrows. arr = what die faces 1..5 do (N/E/S/W = step, R = a quarter turn
// counterclockwise, rd=-1), 6 = a new one rises. The face that turns equals the order number. order = activation number; gold moves before blue of the same number.
// Facing (rot 0-3) is random on placement and turns the arrows with it. Names are ours.
var LEV=[
 {id:0,nm:'Brinemaw',order:1,gold:0,arr:['R','N','W','S','E'],rd:-1},
 {id:1,nm:'Krakenreach',order:2,gold:0,arr:['E','R','N','W','S'],rd:-1},
 {id:2,nm:'Tidegrave',order:3,gold:0,arr:['S','E','R','N','W'],rd:-1},
 {id:3,nm:'Reefwyrm',order:4,gold:0,arr:['W','S','E','R','N'],rd:-1},
 {id:4,nm:'Gloomfin',order:5,gold:0,arr:['N','W','S','E','R'],rd:-1},
 {id:5,nm:'Stormcoil',order:1,gold:1,arr:['R','N','W','S','E'],rd:-1},
 {id:6,nm:'Hollowmaw',order:2,gold:1,arr:['E','R','N','W','S'],rd:-1},
 {id:7,nm:'Dredgeback',order:3,gold:1,arr:['S','E','R','N','W'],rd:-1},
 {id:8,nm:'Saltshade',order:4,gold:1,arr:['W','S','E','R','N'],rd:-1},
 {id:9,nm:'Abyssal Crown',order:5,gold:1,arr:['N','W','S','E','R'],rd:-1}];
// the square a die names: column = SQ[gold-1], row (0 = top) = SQY[blue-1]. SQW: how many die faces name each column (or row)
var SQ=[1,2,3,3,4,5],SQY=[5,4,3,3,2,1],SQW=[0,1,1,2,1,1,0];
// only printed content can be started: the expansion box, Calm sea and Short solo are off (named on the Boxes page); the Journey's stops use printed pieces
var PRINTED_ONLY=1;
var PERILS=1;                        // the Deepwater Perils box, every piece as on the publisher's rule sheet; 0 takes it off offer
function printedOnly(s){if(PRINTED_ONLY){if(!PERILS)s.exp={rift:0,wave:0,maelstrom:0,cannon:0};s.calmV=false;if(s.variant==='easysolo')s.variant=null}return s}
var WAVE_ID=10,MAEL_ID=11;            // Rogue Wave and Maelstrom ride in the leviathan deck
var MAEL_ARR=['N','E','S','W',null,null]; // maelstrom: die 1-6, the arrows as printed on its tile before it is turned (5 and 6 = no move)
var DIRN={N:0,E:1,S:2,W:3};
var GATE_NAME='Rift Gate',CANNON_NAME='Deck Cannon',WAVE_NAME='Rogue Wave',MAEL_NAME='Maelstrom';
var LEV_AT_START={1:6,2:6,3:6,4:6,5:5,6:5,7:4,8:4};
