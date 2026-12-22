// ---------- expansion boxes from 2014 on, each behind its own switch (EXPS key x4, x7 ...), off by default. Numbers and functions follow the published cards; names, characters, words and looks are ours. ----------
// the powers are built where the rule lives: engine.js and exp.js ask pilotHas / up for the keys below
EXPS.push({k:'x4',n:'Razor aces',d:'Five Razor pilots, a bare airframe that takes two modifications, a target scanner and a stronger hull.'});
function addBox(ex,pilots,ups){for(const k in pilots){const P=pilots[k];P.ex=ex;P.u.push('Mo');if(SHIPS[P.ship].title)P.u.push('Ti');PILOTS[k]=P}for(const k in ups){ups[k].ex=ex;UPGRADES[k]=ups[k]}}
// a class that gets its first title card from a box: its older pilots gain the slot too (it stays empty while the box is off)
function titleSlot(ship){SHIPS[ship].title=1;for(const k in PILOTS)if(PILOTS[k].ship===ship&&!PILOTS[k].u.includes('Ti'))PILOTS[k].u.push('Ti')}
titleSlot('razor');
addBox('x4',{
  lira:{n:'Lira Quent',ship:'razor',ps:5,pts:23,u:[],uniq:1,ab:'lira',t:'You may barrel roll along a bank instead of a straight. If you do, take 1 stress token.'},
  cinder:{n:'Cinder Flight Veteran',ship:'razor',ps:6,pts:22,u:['T']},
  dace:{n:'Dace Murrow',ship:'razor',ps:7,pts:24,u:['T'],uniq:1,ab:'dace',t:'When you reveal a K-turn, you may fly it at speed 1, 3 or 5.'},
  vika:{n:'Vika Strand',ship:'razor',ps:6,pts:24,u:[],uniq:1,ab:'vika',t:'When attacking at range 2-3, you may spend 1 evade token to add 1 hit.'},
  corvane:{n:'Major Corvane',ship:'razor',ps:8,pts:26,u:['T'],uniq:1,ab:'corvane',t:'Enemies at range 1 cannot take focus or evade actions, and cannot spend focus or evade tokens.'}},{
  u_prey:{n:'Easy Prey',slot:'T',pts:4,t:'When you attack a ship with no focus and no evade token, you may take 1 stress to roll 1 more attack die. Not while stressed.'},
  t_bare:{n:'Bare Airframe',slot:'Ti',pts:0,ship:'razor',minPs:5,addSlot:'Mo',t:'You may carry a second, different modification. Pilot skill 5 or higher only.'},
  m_scan:{n:'Target Scanner',slot:'Mo',pts:2,addAct:'TL',t:'Your action bar gains target lock.'},
  m_hull:{n:'Hull Bracing',slot:'Mo',pts:3,onAdd:s=>{s.hull++},t:'+1 hull value.'}});
