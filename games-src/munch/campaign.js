// ---------- the journey "Please Knock" (JOURNEY.md): the shared campaign kit wired to this game. Stops: campaign.json, words: journey-story.json, map: place.js, stage and hooks: journey.js ----------
// A stop is a normal game with its own table and at most one rule card that counts for everybody (stopRules in engine.js); rivals never get anything extra.
UI.cmp=null;UI.hintsUser=null;var CMP_FIN=null,CMP_OVER=0,CMP_GO=false;
function campMetrics(g){const me=g.pl[0],ca=g.camp||{};const riv=g.pl.slice(1).map(p=>p.lvl);const won=g.winner==='P1';
  let curses=0;for(const v in (g.rv||{})){const r=g.rv[v]&&g.rv[v][0];if(r)curses+=r.curse||0}
  const worn=me.eq.filter(e=>e.on).length;
  return {won,level:me.lvl,margin:me.lvl-Math.max.apply(null,riv),rounds:Math.ceil(g.turn/g.pl.length),kills:me.st.kills,deaths:me.st.deaths,helps:me.st.helps,runs:me.st.runs,
    cursesPlayed:curses,wornWin:won?worn:0,soldWin:won?(ca.sold||0):0,soldLevels:ca.sold||0,helpedKills:ca.helped||0}}
function campIsWon(g){return campMetrics(g).won}
// ---- tallies the metrics need (campaign games only) ----
{const _rw=resolveWin;resolveWin=function(){const cb=G.cb;const had=cb&&G.camp&&cb.who===0&&cb.help>=0&&(cb.mons.length||cb.killed.length);const r=_rw.apply(this,arguments);if(had)G.camp.helped++;return r};
 const _ds=doSell;doSell=function(p,ids){const b=p.lvl;const r=_ds.apply(this,arguments);if(G.camp&&p.i===0)G.camp.sold+=Math.max(0,p.lvl-b);return r}}
// ---- starting a chapter ----
function campStart(def){const s=def.setup||{};const n=Math.max(3,Math.min(6,s.n||(s.names&&s.names.length)||3));
  const names=s.names.slice();names[0]='Rookie';
  if(UI.hintsUser==null)UI.hintsUser=UI.hints;
  const kNames=UI.names,kLvl=UI.lvl;UI.names=names;LVMIX=null;CMP_GO=true;UI.pass=null;UI.lastSeat=-1;UI.mode='F';
  const kEx=DEFEX;DEFEX=Object.assign({},s.ex);
  try{newGame('F',n)}finally{DEFEX=kEx;UI.names=kNames;UI.lvl=kLvl;LVMIX=null;CMP_GO=false}
  G.campId=def.id;G.camp={sold:0,helped:0};G.learn=!!def.hints;UI.cmp=def;CMP_OVER=0;UI.hints=false;
  stopRules(s);render();clearInterval(CMP_FIN);CMP_FIN=setInterval(campWatch,400)}
// a normal game leaves story mode and gives the player their own hints setting back
{const _ng=newGame;newGame=function(){if(!CMP_GO){if(UI.cmp||UI.hintsUser!=null){UI.cmp=null;clearInterval(CMP_FIN);if(UI.hintsUser!=null)UI.hints=UI.hintsUser;UI.hintsUser=null}LVMIX=null}return _ng.apply(this,arguments)}}
// the chapter's result screen replaces the normal end dialog
{const _eh=endHTML;endHTML=function(){return UI.cmp?'':_eh.apply(this,arguments)}}
function campWatch(){if(!UI.cmp||!G)return;if(!G.winner){CMP_OVER=0;return}
  if(!CMP_OVER){CMP_OVER=Date.now();return}if(Date.now()-CMP_OVER<(window.CMP_WAIT!=null?window.CMP_WAIT:2200))return;
  clearInterval(CMP_FIN);const g=G;UI.cmp=null;if(UI.hintsUser!=null){UI.hints=UI.hintsUser;UI.hintsUser=null}
  if(GXC.active())GXC.finish(g)}
function campInit(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return;
  // saves from the ten-chapter story: a new stop counts as passed when the old one behind it was already won, so everybody keeps their place
  try{const k='gns-campaign-doorkick',p=JSON.parse(localStorage.getItem(k)||'null'),l=window.CAMPAIGN.chapters;
    if(p&&p.ch){let far=false;for(let i=l.length-1;i>=0;i--){const id=l[i].id,b=p.ch[id]&&p.ch[id].beaten;if(id[0]==='c')far=!!b;else if(far&&!b)p.ch[id]={beaten:true,passed:true,stars:0,best:null,tries:0,losses:0,easy:false}}localStorage.setItem(k,JSON.stringify(p))}}catch(e){}
  GXC.init({game:'doorkick',artBase:'media/',data:window.CAMPAIGN,journey:campHooks,startChapter:campStart,isWon:campIsWon,metrics:campMetrics,
    onExit(){clearInterval(CMP_FIN);UI.cmp=null;if(UI.hintsUser!=null){UI.hints=UI.hintsUser;UI.hintsUser=null}G=null;UI.info=true;render()},
    scores:g=>g.pl.map(p=>p.lvl),seats:g=>g.pl.map((p,i)=>({name:p.nm,me:i===0,ai:i?p.lv:undefined}))})}
function campOpen(){if(typeof GXC==='undefined')return;if(GX.open)GX.close();GXC.open()}
function campLine(){try{const p=GXC.progress();const ch=window.CAMPAIGN.chapters;const n=ch.filter(c=>p.ch[c.id]&&p.ch[c.id].beaten).length;
  if(!n)return '';const nx=ch.find(c=>!(p.ch[c.id]&&p.ch[c.id].beaten));return `<p class="small"><b>Journey: ${n} of ${ch.length} stops done${nx?`, next: “${esc(nx.title)}”`:''}.</b></p>`}catch(e){return ''}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a="story"]');if(t){e.preventDefault();campOpen()}});
campInit();
if(!G)render();
