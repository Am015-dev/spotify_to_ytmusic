// ===================== journey.js: the hooks of the journey map (shell/gx-journey.js) for this game. The city is place.js, the words journey-story.json =====================
// How hard the journey is: teammates always play the same; Easy and an easier try show more wires before the start and lengthen the fuse, Hard does the opposite.
function levelSetup(d,l){const s=d.setup,more=()=>{s.clues=Math.min(3,(s.clues||0)+1);s.fuse=Math.min(2,(s.fuse||0)+1)};
  if(l==='easy')more();else if(l==='hard'){if(s.clues)s.clues--;else s.fuse=(s.fuse||0)-1;if((s.fuse||0)>0)s.fuse--}
  if(l==='hard'&&s.mission===18)s.fuse=(s.fuse||0)-1;   // this job has no opening tags to take away
  if(d.easy)more()}
if(typeof module!=='undefined')module.exports={levelSetup};
const NUMW=['no','one','two','three','four'];
function campStartLine(d){const s=d.setup,M=MISSIONS[s.mission],f=s.fuse||0,out=[];if(s.clues&&M.info!=='none')out.push('Everyone shows '+NUMW[s.clues+(NOSTART.includes(s.mission)?0:1)]+' wires first.');
  if(f)out.push('The fuse is '+NUMW[Math.abs(f)]+(Math.abs(f)>1?' steps ':' step ')+(f>0?'longer.':'shorter.'));return out.join(' ')}
const NOSTART=[18];   // jobs that have no opening token of their own
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
// at the table everybody keeps the face of the story, whatever crew card the job deals
const CAMP_FACE={You:'ch_base3',Brix:'ch_captain',Wren:'ch_base1',Pike:'ch_base2',Tally:'ch_base4'};
function campFace(q){if(!UI.camp||LOWGFX)return '';const f=CAMP_FACE[q.nm];return f?` style="--ai:var(--a-${f})"`:q.nm==='Quill'?' style="--ai:url(media/camp-quill.webp)"':''}
const campCrew=d=>['You'].concat(d.setup.crew||[]);
const svgURI=s=>'data:image/svg+xml,'+encodeURIComponent(s);
const FIGMEMO={};
function campFig(who){if(!SFFIG[who])return null;const b=SFFIG.box(who);return FIGMEMO[who]||(FIGMEMO[who]={src:svgURI(SFFIG.svg(who)),ar:b[0]/b[1]})}
const campHooks={...(typeof GXStory!=='undefined'?GXStory.hooks({how:(d,r)=>G&&G.dial!=null&&G.dial<=1?'close':r.stars===3?'big':''}):{}),markName:'key',done:'One minute past seven.',figure:campFig,me:()=>campFig('you'),startLine:campStartLine,levelSetup,
  mark:on=>`<g fill="none" stroke="${on?'#8a5a00':'#8f8a86'}" stroke-width="5" stroke-linecap="round"><circle cx="7" cy="10" r="4.4"/><path d="M12 10h9M17 10v4.5M21 10v3.4"/></g><g fill="none" stroke="${on?'#ffc93c':'#d8d2c4'}" stroke-width="2.4" stroke-linecap="round"><circle cx="7" cy="10" r="4.4"/><path d="M12 10h9M17 10v4.5M21 10v3.4"/></g>`,
  whoLine:d=>'Job '+d.setup.mission+'. At the table: '+andList(campCrew(d)),lostLine:()=>'The fuse was faster. Nobody is hurt, everybody is dirty.',
  showReward:u=>u.type==='table'||u.type==='cardback',
  buttons:()=>[['All 66 jobs',()=>{GXC.close();UI.moreOpen=true;showStart();const j=document.querySelector('#start .jobs');if(j)j.scrollIntoView({block:'center'})}],['Lessons',()=>{GXC.close();tutStart()}]].map(([t,f])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',f);return b})};
// Old saves (ten chapters): what was won stays won, and the new stops before the furthest old chapter count as done, so nobody is sent back.
function campMigrate(){try{const k='gns-campaign-short-fuse',s=JSON.parse(localStorage.getItem(k)||'null');if(!s||!s.ch||s.jr)return;const ch=window.CAMPAIGN.chapters;let far=-1;ch.forEach((c,i)=>{if(s.ch[c.id]&&s.ch[c.id].beaten)far=i});
  for(let i=0;i<far;i++)if(!(s.ch[ch[i].id]&&s.ch[ch[i].id].beaten))s.ch[ch[i].id]=Object.assign({tries:0,losses:0},s.ch[ch[i].id],{beaten:true,stars:1});s.jr=1;localStorage.setItem(k,JSON.stringify(s))}catch(e){}}
