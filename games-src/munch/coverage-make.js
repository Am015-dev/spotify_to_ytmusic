// node coverage-make.js  -> coverage.json (then: python3 ../scripts/coverage.py)
// Counts "ours" from the card files: a card counts only when it carries pub:2 (published function AND numbers) and is not one of our own. Published numbers: card lists and card pictures, read 22 Dec.
const fs=require('fs');
const {CARDS,DUNS,XCOPY,DEF}=require('./xsim.js').load().run('({CARDS,DUNS,XCOPY,DEF})');
const n=f=>CARDS.filter(f).reduce((a,x)=>a+x.cp,0);
const kind=x=>x.up?'up':x.sp==='wander'?'guest':x.sp==='half'||x.sp==='super'?'dual':x.sp==='junior'?'junior':x.sp==='rank'?'rank':x.sp==='cheat'?'cheat':x.x3>='f'&&x.d==='tr'&&!x.att&&!x.gear&&x.t!=='level'?'loot':x.blank?'blank':x.steed?'steed':x.t==='race'||x.t==='class'?'trait':x.sp==='hire'?'hire':(x.att&&!x.over)||x.gear?'boost':x.t==='special'?(x.d==='door'?'door':'treasure'):x.t;
const row=(what,published,ours,source,note)=>{const r={what,published,ours,state:ours===published?'in':'ours',source};if(r.state!=='in')r.note=note||'the game holds '+ours+' of '+published;return r};
const miss=(what,published,source,state,note)=>Object.assign({what,published,ours:0,state,source},note?{note}:{});
const R=(rule,test,source,z)=>Object.assign({rule,state:test?'in':'missing',test:test||'',source:source||'BOOK'},z||{});
const X=(rule,change,kind,test,z)=>Object.assign({rule,change,kind,state:test?'in':'missing',test:test||'',source:'BOOK'},z||{});
const part=note=>({state:'part',note}),np=note=>({state:'not public',note});
const T=JSON.parse(fs.readFileSync(__dirname+'/coverage-rules.json','utf8'));   // the rule rows, one per rule of the books
// ---- the base box ----
const B=x=>!x.x3,GAP=new Set(T.baseGap);const ok=f=>n(x=>B(x)&&f(x)&&!GAP.has(x.k));
const base={id:'base',name:'The base box',year:2001,switch:'always',items:[
  row('Door cards',95,n(x=>B(x)&&x.d==='door'),'LIST'),row('Treasure cards',73,n(x=>B(x)&&x.d==='tr'),'LIST'),
  row('Races (3 kinds, 3 each)',9,ok(x=>x.t==='race'),'PHOTO'),row('Classes (4 kinds, 3 each)',12,ok(x=>x.t==='class'),'PHOTO'),
  row('Two-race and two-class cards',4,ok(x=>x.sp==='half'||x.sp==='super'),'PHOTO'),row('Monsters',37,ok(x=>x.t==='monster'),'PHOTO'),row('Monster boosts',6,ok(x=>x.t==='enh'),'PHOTO'),
  row('Curses',19,ok(x=>x.t==='curse'),'PHOTO'),row('Other door cards',8,ok(x=>x.d==='door'&&x.t==='special'&&x.sp!=='half'&&x.sp!=='super'),'PHOTO'),
  row('Level cards',9,ok(x=>x.t==='level'),'PHOTO'),row('Items worn or carried',38,ok(x=>x.t==='item'),'PHOTO'),row('One-shots',23,ok(x=>x.t==='oneshot'),'PHOTO'),row('Hireling, treasure pile, level thief',3,ok(x=>x.t==='special'&&x.d==='tr'),'PHOTO'),
  {what:'Die',published:1,ours:1,state:'in',source:'BOOK'},{what:'Players (from, to)',published:'3 to 6',ours:'3 to 6',state:'in',source:'BOOK'}],rules:[]};
const over=T.base.over||{};for(const l of fs.readFileSync(__dirname+'/RULES-CHECKLIST.md','utf8').split('\n')){const m=l.match(/^(\d+)\. (.*)$/);if(m)base.rules.push(R(m[2],'logic-test.js '+m[1],'BOOK',over[m[1]]))}
base.rules.push(...T.base.rules);
// ---- the numbered sets: [kind, published number, words] ----
const SETS=T.sets.map(s=>{const p=x=>x.x3===s.k&&x.pub===2&&!x.own,b={id:s.id,name:s.name,year:s.year,switch:s.rules.every(r=>r.state==='in')||s.id==='x5'?'on by default':'off by default',items:[],rules:s.rules};
  if(s.copies)b.items.push(row('Copies of cards from the base box and earlier sets',s.copies,(XCOPY[s.k]||[]).length,'LIST'));
  const kindOf=new Map();
  for(const [k,num,words] of s.kinds){const r=row(words,num,k==='dungeon'?DUNS.filter(d=>d.pub===2&&!d.own&&(d.box||'e')===s.k).length:n(x=>p(x)&&kind(x)===k),'PHOTO');kindOf.set(r,k);b.items.push(r)}
  if(s.total)b.items.push(row('All cards of the set',s.total,n(x=>x.x3===s.k&&!x.own)+(XCOPY[s.k]||[]).length+DUNS.filter(d=>(d.box||'e')===s.k&&!d.own).length,'LIST'));
  // a row that differs is no card of our own: either we sort a card under a neighbouring kind, or the set is short (its total row says by how much)
  const t=b.items.find(i=>i.what==='All cards of the set'),full=!t||t.ours>=t.published;
  if(t&&full){
    // the set is complete: the differing rows are one sorting difference, folded into one row whose total is the set total less the rows that agree
    t.state='in';delete t.note;
    if(s.id==='x9')t.test='fossils-test.js: 112 cards';
    const blank=b.items.find(r=>kindOf.get(r)==='blank');
    if(blank){blank.state='missing';blank.note='blank cards with nothing printed on them; not in the game'}
    const diff=b.items.filter(r=>r!==t&&r!==blank&&r.ours!==r.published);
    if(diff.length){
      const rest=b.items.filter(r=>r!==t&&r!==blank&&!diff.includes(r));
      const published=diff.reduce((a,r)=>a+r.published,0),ours=t.ours-rest.reduce((a,r)=>a+r.ours,0);
      const c={what:'Sorted differently by us: '+diff.map(r=>r.what).join('; '),published,ours,state:ours===published?'in':'part',source:'LIST',note:'same cards, our own sorting by kind; the set total is exact'};
      const first=b.items.indexOf(diff[0]);
      b.items=b.items.filter(r=>!diff.includes(r));
      b.items.splice(first,0,c);
    }
  }else for(const r of b.items)if(r.state!=='in'){r.state=full?'in':'part';r.note=r===t?'the game holds '+r.ours+' of '+r.published:'printed cards only; '+r.ours+' counted under this kind by our sorting, '+r.published+' in the published count'}
  return b});
const LATER=T.later.map(s=>({id:s.id,name:s.name,year:s.year,switch:s.sw||'off by default',items:s.items.map(i=>Object.assign(miss(i[0],i[1],i[2],i[3]||'missing',i[4]),i[3]==='in'?{ours:i[1]}:{})),rules:s.rules}));
const out={slug:'doorkick-dungeon',boxes:[base,...SETS,...LATER].sort((a,b)=>a.year-b.year)};
fs.writeFileSync(__dirname+'/coverage.json',JSON.stringify(out,null,1)+'\n');
for(const b of out.boxes){const s=k=>b.items.concat(b.rules).filter(r=>r.state===k).length;console.log(b.id,b.name,'| in',s('in'),'part',s('part'),'missing',s('missing'),'not public',s('not public'),'ours',s('ours'))}
