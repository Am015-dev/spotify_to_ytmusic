// Story mode ("The Crown Rift Run"): wires the shared campaign kit (gx-campaign.js) to this game. Data: campaign.json.
// A chapter sets squads, expansions, the computer's skill and an optional boss twist; the rules never change.
function campOn(){return !!(UI.camp&&typeof GXC!=='undefined'&&GXC.active())}
function campTwistShip(def){const t=def&&def.twist;return t&&t.pilot?G.ships.find(s=>s.pilot===t.pilot):null}
function campIsWon(g,def){if(!g||g.winner!=='P1')return false;const t=def&&def.twist;if(t&&t.id==='protect-lead'){const l=g.ships.find(s=>s.side===0&&s.pilot===t.pilot);if(l&&!l.alive)return false}return true}
function campMetrics(g){const me=g.ships.filter(s=>s.side===0);const def=UI.camp;
  return {won:campIsWon(g,def),rounds:g.round,lost:me.filter(s=>!s.alive).length,dmgTaken:me.reduce((a,s)=>a+hullDmg(s)+Math.max(0,s.shMax-s.sh),0),rockHits:g.campRock||0,
    score:g.pts?g.pts[0]:0,margin:0}}
function campStart(def){
  try{boot3D()}catch(e){}
  if(typeof NET!=='undefined'&&NET.on)netLeave(true);
  const s=def.setup||{};UI.camp=def;UI.mode='solo';UI.hints=!!def.hints;UI.info=false;UI.stats=false;UI.draft={};UI.pass=null;UI.sel=null;UI.sugCache=null;UI.autoSetup=false;UI.advOpen=false;
  newGame({fac:(s.fac||[0,1]).slice(),mission:s.mission,big:s.big,players:[{human:true},{human:false,lvl:def.opponent.lvl||def.opponent.aiLevel||'normal',style:def.opponent.aiStyle}],sizeK:s.sizeK,squads:s.squads?s.squads.map(q=>q.map(e=>({p:e.p,u:e.u.slice()}))):null,ex:Object.assign({},s.ex),seed:s.seed});
  G.camp=def.id;G.campRock=0;
  resetGuide();camView('tilt');try{const hb=document.getElementById('hintbtn');if(hb)hb.textContent=UI.hints?'💡 On':'💡 Off'}catch(e){}render();
  try{banner('<b>Goal</b> '+esc(def.goal.text),4200)}catch(e){}}
// called by render() once a battle is decided; true = the story result screen takes over from the debrief
function campDone(){if(!campOn()||!G||G.camp!==UI.camp.id)return false;try{GXC.finish(G)}catch(e){console.error(e);return false}return true}
{const _fx=fx;fx=function(k,o){if(k==='rock'&&G&&G.camp&&o){const s=G.ships.find(x=>x.id===o.id);if(s&&s.side===0)G.campRock=(G.campRock||0)+1}return _fx.apply(this,arguments)}}
{const _sg=startGame;startGame=function(){UI.camp=null;return _sg.apply(this,arguments)}}
function campLine(){try{if(typeof GXC==='undefined'||!window.CAMPAIGN)return '';const p=GXC.progress(),ch=window.CAMPAIGN.chapters,n=ch.filter(c=>p.ch[c.id]&&p.ch[c.id].beaten).length;return n?n+' of '+ch.length+' stops done':'20 stops, four bosses, one humming crate'}catch(e){return ''}}
function campInit(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return;
  GXC.init({game:window.CAMPAIGN.game,headButtons:()=>{const b=document.createElement('button');b.type='button';b.className='gxc-ib';b.textContent='Tutorial';b.setAttribute('aria-label','Replay the tutorial');b.addEventListener('click',()=>{GXC.close();tutStart()});return [b]},data:window.CAMPAIGN,artBase:'media/',endArt:{win:'media/end-win.webp',lose:'media/end-lose.webp'},startChapter:campStart,isWon:campIsWon,metrics:campMetrics,
    journey:Object.assign({},window.NA_PLACE,window.NA_JOURNEY),
    onExit:()=>{UI.camp=null;UI.info=true;render()},
    scores:g=>g.pts||[0,0],seats:g=>[{name:'You',me:true},{name:sideName(1),ai:(g.players[1]&&g.players[1].lvl)||'normal'}]})}
campInit();
