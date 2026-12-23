// runs one box's test body with the helpers of cards-test.js: require('./box-kit.js')('x14',{x14:1,...},function(){ T('name',()=>[[expected,got],...]) })
const fs=require('fs'),path=require('path'),kit=fs.readFileSync(path.join(__dirname,'cards-test.js'),'utf8').match(/  let Q=\[\];[\s\S]*?(?=  \/\/ -+ pilots)/)[0];
const more=function(){
  const nums=(ex,ps,us)=>{const P=Object.values(PILOTS).filter(p=>p.ex===ex&&!SHIPS[p.ship].huge).map(p=>[p.ship,p.ps,p.pts,p.uniq?1:0,p.u.filter(s=>s!=='Mo'&&s!=='Ti').length].join('/')).sort(),U=Object.values(UPGRADES).filter(u=>u.ex===ex&&!u.huge).map(u=>[u.slot,u.pts].join('/')).sort();return [[ps.slice().sort(),P],[us.slice().sort(),U]]};
  // a dial written as in EXPANSION-RULES.md, both sides at once: 1wB = white banks 1; L loops, H half rolls, V reverse
  const dialStr=k=>SHIPS[k].dial.map(m=>m.s+m.c+m.t+(m.d||'')).sort().join(' '),DH=t=>t.split(' ').flatMap(x=>'TBLHR'.includes(x[2])&&x.length===3?[x+'-1',x+'1']:[x]).sort().join(' ');
  const cls=(k)=>[SHIPS[k].atk,SHIPS[k].agi,SHIPS[k].hull,SHIPS[k].sh,SHIPS[k].base||'S',SHIPS[k].acts.slice().sort().join()];
  const start=()=>{G.inCombat=true;exStartCombat(k)};const fly=(s,m)=>{G.order=G.ships.filter(o=>o.alive).map(o=>o.id);G.oi=G.order.indexOf(s.id);G.cur=s.id;G.ships.forEach(o=>{if(o.dial==null)o.dial=0});G.phase='activate';s.rev=m;executeMove(s,m,()=>afterMove(s,m))};
  const dg=x=>x.dmg.map(c=>c.up);
}.toString().replace(/^function\(\)\{|\}$/g,'');
module.exports=(box,ex,body)=>{const r=require('./headless.js')(),src='(function(){'+kit+more+';Object.assign(W,'+JSON.stringify(ex)+');('+body+')();'+"bad.forEach(b=>console.log('FAIL '+b));console.log('box-"+box+"-test: '+pass+' pass, '+bad.length+' fail');return bad.length})()";process.exit(r(src)?1:0)};
