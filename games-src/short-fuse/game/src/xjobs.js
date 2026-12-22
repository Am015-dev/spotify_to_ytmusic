// ===================== Short Fuse: the add-on boxes (extra jobs 67-71, end wires) =====================
// Data and rule handlers only; the engine calls them like any other job rule. With every switch off nothing here is reachable:
// the start screen offers these jobs only when their box is on (xui.js), and jobs 1-66 never read this file.
// Rules and sources: ../EXPANSION-RULES.md. All grids and names are our own.
const XBOX=[{id:'x1',nm:'Marked reds',jobs:[67]}];
function xJob(n,o,i){MISSIONS[n]=Object.assign({n,pl:[2,3,4,5],blue:12,red:null,yel:null,two:{},dial:'players',eq:{},chars:'standard',chEx:[],timer:null,rules:[],info:'std',tok:'num',audio:false},o,i)}
// ---------- 67: every stand holds two reds, and their numbers lie beside it ----------
xJob(67,{red:{m:'exact',n:'two_per_stand',deal:'per_stand'}},{nm:'Marked Reds',rules:[{k:'markedReds'}],
  text:'No yellows. Two reds sit on every stand. Their owner lays the numbers beside the stand: a 2 stands for red 2.5. No red markers on the track. Those tokens are gone from the supply.'});
RH.markedReds={setup(){G.ms.redm={moved:0};G.markers.red=[];
    for(const s of G.st)for(const x of s.w)if(isRed(x.id)){const t=mkTok('n',Math.floor(sv(x.id)));t.mean='red';s.side.push(t)}
    lg('Two reds sit on every stand. Their numbers lie beside it.')},
  pub(){return G.ms.redm}};
