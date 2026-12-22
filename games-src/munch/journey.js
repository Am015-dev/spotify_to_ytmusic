// ===================== the journey's stage and map hooks (shell/gx-story.js, shell/gx-journey.js). Words: campaign.json and journey-story.json · house: place.js · people: jcast.js =====================
GXStory.init({story:window.JSTORY,theme:'dk-stage',
  colours:{you:'#1b5f60',hobb:'#5a5724',pip:'#98571c',tansy:'#2f5b30',bodkin:'#56677a',grub:'#50691f',morwen:'#533173',wrenna:'#3c3347',norbert:'#3f6a86',dot:'#8c321a'},
  figures:id=>{const two=JC.at(id).map(q=>[q[0],q[1]+20]);return {box:[130,218],size:id==='norbert'?1.16:1.09,moods:['oh','sad','cross','sly','flat'],svg:m=>JC.pen(`<g transform="translate(0 20)">${JC.person(id,m)}</g>`),arms:{box:[30,66],pivot:[15,12],hand:[15,58],at:two,svg:JC.pen(`<g transform="translate(15 12)">${JC.arm(id)}</g>`)}}},
  things:id=>({svg:JC.pen(JC.thing(id),3.4),size:id==='chair'||id==='broom'||id==='boot'||id==='card'||id==='list'?1.25:1}),
  backdrops:DKP.back});
const campStage=GXStory.hooks({how:()=>{const m=campMetrics(G).margin;return m<=1?'close':m>=4?'big':''}});
const campHooks={wide:DKP.wide,tall:DKP.tall,beforeStop:campStage.beforeStop,afterStop:campStage.afterStop,markName:'key',extra:'rival',done:'Everybody knocks now. Except Pip.',
  figure:id=>JC.figure(id),me:()=>JC.figure('you'),
  // the cards keep the painted portraits
  face:id=>{const c=window.CAMPAIGN.cast[id];return c&&c.portrait?{src:'media/'+c.portrait,ar:1}:JC.figure(id)},
  mark:on=>`<circle cx="7" cy="10" r="5" fill="none" stroke="${on?'#8a5a00':'#a39a88'}" stroke-width="4.600"/><path d="M12 10H22M18 10v5M21.500 10v4" stroke="${on?'#8a5a00':'#a39a88'}" stroke-width="4.200" stroke-linecap="round" fill="none"/><circle cx="7" cy="10" r="5" fill="none" stroke="${on?'#f0b429':'#e6dfd0'}" stroke-width="2.400"/><path d="M12 10H22M18 10v5M21.500 10v4" stroke="${on?'#f0b429':'#e6dfd0'}" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  // how well the rivals of this stop play on this level (measured: JOURNEY.md); the easier game after two losses goes far below it
  levelSetup:(d,l)=>{const s=d.setup;s.skill=Math.max(-20,s.skills[l]-(d.easy?30:0));d.opponent.aiLevel=s.skill<14?'easy':s.skill<33?'normal':'hard'},
  startLine:d=>`Everybody starts with ${d.setup.treat} more treasures.`,
  lostLine:c=>c.boss?`${c.opponent.name} keeps the stairs for now.`:'The door is closed again, and freshly painted.',
  showReward:u=>['relic','cardback','table'].includes(u.type),
  buttons:()=>[['Lessons',()=>{GXC.close();if(window.GXST)GXST.picker()}]].map(([t,f])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label','Open the lessons');b.addEventListener('click',f);return b})};
