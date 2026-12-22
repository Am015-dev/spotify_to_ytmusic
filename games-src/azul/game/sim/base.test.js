// The normal game must stay exactly as it is: 24 seeded matches (no journey rule, tool, order or style) against a stored fingerprint.
'use strict';
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),crypto=require('crypto');
const {eng}=require('./harness');
test('normal game unchanged: same seed, same match, move by move',()=>{const e=eng(),fp=[];
  for(const np of [2,3,4])for(const lv of ['easy','normal','hard'])for(const ex of [{},{gray:true},{prism:true}]){if(lv==='hard'&&np===4)continue;
    const s=np*100+lv.length*10+(ex.gray?1:ex.prism?2:0);e.rng.s=s;e.setSeed(s*31);e.newGame({np,ex,seats:Array(np).fill('ai'),lv:Array(np).fill(lv)});
    const h=crypto.createHash('md5');let n=0;while(!e.G.over&&n++<900){const m=e.aiMove();h.update(JSON.stringify(m));assert.ok(e.performMove(m).success);assert.deepEqual(e.checkInvariants(),[])}
    fp.push([np,lv,JSON.stringify(ex),n,e.G.pl.map(p=>p.score).join('-'),h.digest('hex').slice(0,10)].join(' '))}
  const f=__dirname+'/base-golden.json';if(!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(fp,null,1)+'\n');assert.deepEqual(fp,JSON.parse(fs.readFileSync(f,'utf8')))});
