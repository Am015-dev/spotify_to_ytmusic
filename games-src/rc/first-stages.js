// the first game shown as 4 stages: the bar line, one opening and one closing card a stage, and the few things said once
const STAGES=['',['Explore','New: pawns do jobs, and two on a job make it sure. Goal: find land, then gather food and wood.'],
 ['Rain and camp','New: rain, the camp page and morale. Goal: keep food and wood coming, and keep spirits up.'],
 ['Shelter','New: building. Goal: a shelter against cold nights, or save the wood for the signal pile.'],
 ['Finish the island','No more daily tips. Goal: fire and 15 wood on the signal pile, and alive on day 10.']];
const stageNo=()=>Math.min(4,Math.max(G.stg||1,G.round));
const stageName=()=>`Stage ${stageNo()} of 4: ${STAGES[stageNo()][0]}`;
// which day's tips run: a skipped stage takes its tips along; after day 4 there are none
function stageLesson(){const s=stageNo();if(s<4||G.round<=4)G.lesson=s;else delete G.lesson}
// said once, when it first matters, on the day it first shows: [key, from stage, when, words, what is lit]
const STIPS=[['end',1,()=>!freeN(),'The day ends when you press Start. Give every pawn work first.','#go .start,#say .start'],
 ['camp',2,()=>freeN()>0,'Camp is where we build: two pawns on Shelter make it sure.','#tabs [data-page=camp],[data-id=b_shelter]'],
 ['morale',2,()=>!freeN(),'Morale below 0 costs our first castaway every morning.','.camphd .mor,#tabs [data-page=camp]'],
 ['dice',4,()=>(wxTab()[G.round]||[]).length>0,'Weather dice start today: clouds past our roof spoil supplies.','#story .tn']];
function stageTip(){UI.tipLit=null;if(!G.first3||!planning()||T.busy||T.ask||UI.hold||UI.idea||!placedIds().size)return '';const s=stageNo(),told=G.told||(G.told={});
  const t=STIPS.find(([k,from,on])=>s>=from&&(!told[k]||told[k]===G.round)&&on());if(!t)return '';told[t[0]]=G.round;UI.tipLit=t[4];return `<p class="news tip">${t[3]}</p>`}
function stageLight(){document.querySelectorAll('.tiplit').forEach(e=>e.classList.remove('tiplit'));if(UI.tipLit)document.querySelectorAll(UI.tipLit).forEach(e=>e.classList.add('tiplit'))}
// ---------- the cards ----------
const stageNums=()=>`Wood ${G.res.wood}, food ${G.res.food}, roof ${G.camp.roof}, morale ${G.morale}, ${hasShelter()?'shelter built':'no shelter yet'}, signal pile ${G.sc.pile} of ${pileAll()}.`;
function stageCheck(){if(!G||!G.first3||G.over||UI.modal||UI.sheet||T.busy||!planning()||stageNo()<=(G.seen||0))return;G.card=G.seen?'close':'open';UI.modal='stage';renderModal()}
function stageHtml(){const s=stageNo();if(G.card==='close')return `<div class="box stagebox"><h2>Stage ${G.seen} of 4 done</h2><p>${G.round-1===1?'One day':(G.round-1)+' days'} played. ${stageNums()}</p><p>Next: stage ${s}, ${STAGES[s][0]}.</p><button class="b1" data-a="stagenext">Next stage</button></div>`;
  return `<div class="box stagebox"><h2>${stageName()}</h2><p>${s===3&&hasShelter()?'Our shelter stands. Goal: find mountains for fire, or save wood for the signal pile.':STAGES[s][1]}</p><button class="b1" data-a="stagego">Start stage ${s}</button>${s<4?'<button class="b2" data-a="stageknow">I know this</button>':''}</div>`}
function stageTap(a){if(a==='stagenext'){G.card='open';renderModal();return}
  if(a==='stageknow'){G.stg=stageNo()+1;G.card='open';stageLesson();renderModal();refresh();return}
  G.seen=stageNo();UI.modal=null;renderModal();refresh();playDay()}
const stageOver=()=>`<p>Stage 4 of 4 done, day ${G.round}. ${stageNums()}</p>`;
