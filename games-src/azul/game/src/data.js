// ---------- Sunglaze: constants. Numbers follow the published game; names and art are original. ----------
// tile codes: 0..4 the five glazes, 5 = prism tile (joker promo), 6 = the Sun token on a breakage line
const NC=5,PRISM=5,SUN=6;
const TNAME=['Blue','Yellow','Red','Black','Snowflake','Prism'];
const TCSS=['#1f4fa8','#f0b429','#c2362f','#23252b','#bfe6ea','#f4f0ff'];
const TINK=['#fff5d8','#b5451b','#ffe3b0','#e2b24a','#1d6f84','#7b5bc4'];
const TICON=['◆','✹','✤','☾','❄','✧'];
const PER_COLOUR=20;
const FACTORIES={2:5,3:7,4:9};           // 2N+1 kilns
const PER_FACTORY=4;
const FLOOR=[-1,-1,-2,-2,-2,-3,-3];     // breakage line, 7 spaces
const BONUS={row:2,col:7,colour:10};
const FLOOR3=[-1,0,-1,-2,-1,-2,-3];      // expansion glass boards: breakage line
const BONUS3={row:3,col:10,colour:12};
// expansion glass boards, printed spaces of the doubling side and the bonus side (key row,column 0-based; value: tile code)
const PRINT={x2:{'0,3':3,'1,0':4,'2,2':1,'3,4':0,'4,1':2},bonus:{'1,1':0,'1,3':2,'2,2':4,'3,1':3,'3,3':1}};
// the printed mosaic: wall[r][c] holds glaze (c-r) mod 5, so Cobalt runs down the main diagonal
const WALLC=(r,c)=>((c-r)%5+5)%5;
const WALLCOL=(k,r)=>(k+r)%5;             // column of glaze k in row r
// prism promo: tiles removed per glaze and prisms added, by player count
const PRISMSET={2:{remove:1,add:5},3:{remove:2,add:10},4:{remove:2,add:10}};
// extra kiln boxes, one at a time; the key goes into G.ex.kilns ('' = none)
const KILNBOX={odd:'Odd pair',gold:'Gold kilns',mix:'Mixed kiln',big:'Big kiln'};
// glass board sides, one at a time; the key goes into G.ex.glass ('' = none). A glass side replaces the wall
const GLASSBOX={x2:'Doubling side',bonus:'Bonus side'};
const PNAMES=['Coral','Olive','Indigo','Plum'];
const PCOL=['#e0674a','#6f8f2e','#3d5bb8','#9a4a8c'];
