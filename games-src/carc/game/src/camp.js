// ---------- story mode: the shared campaign kit (GXC) with this game's chapters (../campaign.json) ----------
// Loads in a bare node vm too (no window, no DOM, no GXC): every window / document use is guarded or inside a function.
const CAMP_W={garnet:299,tamsin:318,hob:321,isolde:276,baron:333,wren:302,mabry:336,quill:352,ferro:346,dulcie:291,ostrand:324,corvin:318};
function campFig(id){const w=CAMP_W[id];return w?{src:'media/fig-'+id+'.webp',ar:w/400}:null}
function campSetFresh(v){if(typeof window!=='undefined')window.VM_FRESH=v}
function campLaid(i){try{const c=window.CAMPAIGN.chapters[i],P=GXC.progress();return !!(c&&P.ch[c.id]&&P.ch[c.id].beaten)}catch(e){return false}}
if(typeof window!=='undefined'){window.VM_LAID=campLaid;window.VM_FRESH=-1}

function campMetrics(g){const h=g.pl.findIndex(p=>p.human),me=g.pl[h],oth=g.pl.filter(p=>p!==me),sum=(p,k)=>p.sc[k]+p.end[k];
  const won=!!g.over&&g.over.win.length===1&&g.over.win[0]===h;
  return {won,score:me.score,margin:me.score-Math.max(...oth.map(p=>p.score)),road:sum(me,'road'),town:sum(me,'town'),priory:sum(me,'priory'),field:sum(me,'field'),goods:sum(me,'goods')}}
function campIsWon(g,def){const m=campMetrics(g);if(!m.won)return false;const t=def.stars&&def.stars[0]&&def.stars[0].test;return t?GXC.testStar(t,m):true}

// the kit's level of the whole journey: skill is per chapter and per level; an easier offer takes 40 off (not below 0)
function campLevel(d,l){const sk=d.opponent.skill||[40,60,80],i=['easy','medium','hard'].indexOf(l);
  let v=sk[i<0?1:i];if(d.easy)v=Math.max(0,v-40);
  d.sk=v;d.opponent.aiLevel=v<70?'easy':v<150?'normal':'hard';return d}

// the options for newGame for one chapter. Pure: no DOM, no globals beyond the cast list
function campOpts(def){const s=def.setup||{},op=def.opponent||{},np=s.np||2,with_=s.with||[],cast=(typeof window!=='undefined'&&window.CAMPAIGN&&window.CAMPAIGN.cast)||{};
  const seats=['human'];for(let i=1;i<np;i++)seats.push('ai');
  const names=[undefined,op.name];for(let i=2;i<np;i++){const c=cast[with_[i-2]];names.push(c?String(c.name).split(' ')[0]:undefined)}
  const sk=[null];for(let i=1;i<np;i++)sk.push(def.sk);
  const style=[null,op.style];for(let i=2;i<np;i++)style.push(null);
  const rules={};['tiles','nofield','nochamp','nomason','peek','noturn'].forEach(k=>{if(s[k]!==undefined)rules[k]=s[k]});
  return {camp:def,np,seats,names,ex:s.ex||{},draw:true,rules,sk,style}}

function campStart(def){const o=campOpts(def);campSetFresh(-1);UI.camp=def;UI.lastOpts=o;
  beginGame(o);if(def.hints&&typeof GXH!=='undefined'){GXH.setEnabled(true);GXH.reset()}refresh();UI.stepKey='';render()}
function campFinish(){try{const c=UI.camp;const idx=c?window.CAMPAIGN.chapters.findIndex(x=>x.id===c.id):-1;
  if(c&&idx>=0&&campIsWon(G,c)&&!(GXC.progress().ch[c.id]||{}).beaten)campSetFresh(idx);
  const p=GXC.finish(G);UI.camp=null;return p}catch(e){console.error(e);UI.camp=null}}
function campOpen(){if(typeof storyOpen==='function')storyOpen();else if(typeof GXC!=='undefined'&&window.CAMPAIGN)GXC.open()}

// the journey map (shell/gx-journey.js) draws the valley from place.js; these hooks give the figures and the words
function campGrape(on){const f=on?'#6c3a6e':'#d8c49a',o='#2e1a10';
  const b=[[7,6.5],[12,5.5],[17,6.5],[9.5,10.5],[14.5,10.5],[12,15]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.9" fill="${f}" stroke="${o}" stroke-width="0.9"/>`).join('');
  return `<path d="M12 5.5C12.5 2.5 15 1 19 1.2C18.6 4 16.2 5.6 12 5.5Z" fill="${f}" stroke="${o}" stroke-width="0.9" stroke-linejoin="round"/>`+b}
const campHooks={markName:'grape',extra:'rival',done:'The lamp stays on.',
  figure:campFig,me:()=>campFig('garnet'),mark:campGrape,
  startLine:d=>d.setup&&d.setup.tiles!=null?d.setup.tiles+' tiles in the whole game.':'',
  levelSetup:campLevel,
  showReward:u=>u.type==='table'||u.type==='cardback',
  buttons:()=>{if(typeof window==='undefined'||(window.innerWidth||0)<900)return [];const b=document.createElement('button');b.type='button';b.textContent='Learn to play';
    b.addEventListener('click',()=>{GXC.close();tutStart()});return [b]}};

// old saves (before the journey): chapters standing before the last beaten one count as beaten, once
function campMigrate(){try{const K='gns-campaign-rampart',raw=localStorage.getItem(K);if(!raw)return;const s=JSON.parse(raw);if(s.j===1)return;
  const ch=window.CAMPAIGN.chapters,P=s.ch||{};let last=-1;ch.forEach((c,i)=>{if(P[c.id]&&P[c.id].beaten)last=i});
  for(let i=0;i<last;i++){const c=ch[i];if(!(P[c.id]&&P[c.id].beaten))P[c.id]={beaten:true,stars:1,tries:0,losses:0,best:null,easy:false}}
  s.ch=P;s.j=1;localStorage.setItem(K,JSON.stringify(s))}catch(e){}}

function campInit(){if(typeof GXC==='undefined'||typeof window==='undefined'||!window.CAMPAIGN)return;
  campMigrate();
  // the story stage (shell/gx-story.js, CAMPAIGN.md 6): only when the kit and the words are there
  let storyHooks={};
  if(typeof GXStory!=='undefined'&&window.JSTORY){
    GXStory.init({story:window.JSTORY,theme:'vm-stage',
      figures:name=>{const id=name==='you'?'garnet':name;return CAMP_W[id]?{src:'media/fig-'+id+'.webp',box:[CAMP_W[id],400],hand:[CAMP_W[id]*.84,215],size:window.innerWidth<600?.88:1.12}:undefined},
      things:name=>RV_STAGE.prop[name]?{svg:RV_STAGE.prop[name]}:undefined,
      backdrops:name=>{if(!RV_STAGE.back[name])return undefined;const W=Math.round(600*Math.max(.62,Math.min(2.6,innerWidth/(innerHeight*.74))));return {box:[W,600],svg:RV_STAGE.back[name](W)}},
      colours:{you:'#8e2f22',tamsin:'#4f6a34',hob:'#8a5f1f',isolde:'#7a4672',baron:'#33303c',wren:'#7a5230',mabry:'#5d6b2a',quill:'#665079',ferro:'#2f5570',dulcie:'#8a4a2a',ostrand:'#24468a',corvin:'#2e2a30'}});
    const story=GXStory.hooks({how:()=>{const m=campMetrics(G).margin;return m<=5?'close':m>=25?'big':''}});
    storyHooks={beforeStop:story.beforeStop,afterStop:story.afterStop};
  }
  GXC.init({game:'rampart',artBase:'media/',headButtons:()=>{const b=document.createElement('button');b.type='button';b.className='gxc-ib';b.textContent='Tutorial';b.setAttribute('aria-label','Replay the tutorial');b.addEventListener('click',()=>{GXC.close();tutStart()});return [b]},data:window.CAMPAIGN,startChapter:campStart,isWon:campIsWon,metrics:campMetrics,
    journey:Object.assign({},window.VM_PLACE,campHooks,storyHooks),
    onExit:()=>{UI.camp=null;campSetFresh(-1);showStart()},scores:g=>g.pl.map(p=>p.score),
    seats:g=>g.pl.map((p,i)=>({name:p.human?'You':p.nm,me:p.human,ai:p.human?undefined:p.lv}))})}
campInit();
