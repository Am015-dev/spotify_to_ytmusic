// First expansion, the Night Map (EXPANSION-RULES.md): the six Locations in any order, Regions stay.
const {TB,I,T,ok,eq,game,games,same,run,pick,done}=require('./x-base.js'),D=TB.DATA;
T('N1 random map: all six once, two for each Region, the same seed gives the same map',()=>{const seen=new Set();for(let s=1;s<=20;s++){const a=game(2,{night:1},s),b=game(2,{night:1},s);eq(a.map.slice().sort(),[0,1,2,3,4,5]);eq(a.map,b.map);seen.add(a.map.join())}ok(seen.size>10)});
T('N2 chosen map; a wrong list is refused',()=>{eq(game(3,{night:[5,4,3,2,1,0]}).map,[5,4,3,2,1,0]);for(const w of [[0,1,2],[0,0,1,2,3,4]]){let e=0;try{game(2,{night:w})}catch(x){e=1}ok(e,'accepted '+w)}});
T('N3 off: move for move the same game',()=>same(6));
T('N4 the reward is that of the Location that stands there',()=>{const map=[5,4,3,2,1,0];for(let l=0;l<6;l++){const G=game(2,{night:map});const P=G.pl[0],b=P.inf;G.fav={h:-1,u:3};P.hand=[0,1,2,3,13];P.disc=[4,5,6];P.deck=[7,8,9,10,11,12];run(G,[['locReward',{seat:0,l,noInf:false}]]);
  eq(P.inf-b,D.LOCS[map[l]][2],'Influence at '+l);eq(G.q&&G.q.kind,['castle','wilderness','harvest',null,'shrine','ossuary'][map[l]],'question at '+l);eq(I.locName(l),D.LOCS[map[l]][1])}});
T('N5 Regions stay: the winner of the North chooses between the two places of the North',()=>{const G=game(2,{night:[3,5,0,1,2,4]});eq(I.regionName(0),D.REGIONS[0]);TB.test.put(G,3,'up',0);run(G,[]);I.setG(G);G.clash={r:0,parts:[0,1],cards:{0:[3],1:[]},added:[],used:{},bonus:{},winner:0,tot:{}};TB.test.run(G,[['preRewards',{tie:false}]]);eq(TB.moves(G,0).map(m=>m.loc),[0,1]);ok(/Broken Shield/.test(TB.moves(G,0)[0].label),TB.moves(G,0)[0].label)});
T('N6 the Bramble gets the reward of the kind',()=>{const G=game(1,{night:[1,0,2,3,4,5]});I.setG(G);G.q=null;G.ag=[];G.sim.cw=3;G.sim.cr=0;const P=G.pl[G.sim.s];P.site=[];const l=P.lore;TB.solo.loc(0);eq(P.lore-l,2,'Standing Stones on place 0')});
T('N7 WHOLE GAMES 40, invariants after every move',()=>{const S=games(10,{night:1},G=>ok(G.map));console.log('     best score by players '+JSON.stringify(S))});
done();
