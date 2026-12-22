// The journey's tables (campaign.json): how well each rival plays, the table of a stop, and the stop's own rule. Pure, so campsim.js plays exactly the same games.
// No seat ever gets something the others do not get: an own rule holds for everybody.
(function(g){const TB=g.TB,LV=TB.AI.LV,J=g.TBJ={};
// how loosely a rival judges, 0 (careless) to 10 (as well as Normal); 11 = thinks ahead like Hard
J.SLACK=[40,24,15,10,7.5,6,5,4,3,1.8,0.6];
J.WAYS={supporters:{sup:4},councils:{gb:0.8,jb:-0.6},lore:{jb:0.8,gb:-0.6},bluff:{cunning:2},bids:{bidT:2}};
const at=lv=>Math.max(0,['easy','medium','hard'].indexOf(lv||'medium'));
J.skill=(def,lv)=>def.setup.skill[at(lv)];
// one level per rival seat; the first rival is the one the stop is about and plays in his own way
J.levels=(def,lv)=>{const k=J.skill(def,lv);return def.setup.rivals.map((r,i)=>{if(k>10)return 'hard';const n='camp'+(i+1),s=J.SLACK[k];
  LV[n]=Object.assign({},LV.normal,{noise:s,cunning:Math.max(0,1-s/6)},i?null:J.WAYS[def.setup.way]);return n})};
J.factions=(def,mine)=>{const s=def.setup,f=s.lead||(mine&&!s.rivals.some(r=>r[1]===mine)?mine:'clans');return [f].concat(s.rivals.map(r=>r[1]))};
J.options=def=>({length:def.setup.length,advanced:def.setup.rule==='advanced'});
J.apply=(G,def)=>{const r=def.setup.rule;for(const P of G.pl){
  if(r==='lore2')P.lore=2;
  if(r==='inf3')P.inf=3;
  if(r==='supp2'){P.supp.b=2;P.supp.l=3}}};
})(typeof globalThis!=='undefined'?globalThis:this);
