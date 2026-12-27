// The arranged first game (src/first-game.js): legal in every state, a neighbour tile to take in round 2, the end nearly always in round 4.
'use strict';
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
test('first game: 60 games, invariants hold, round 2 has its tile, short',()=>{
  const code=['data.js','engine.js','ai.js','first-game.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n')+'\n;return {get G(){return G},UI,FGAME,newGame,performMove,aiMove,sideToAct,checkInvariants}';
  const e=new Function(code)();e.UI.sim=1;let short=0;
  for(let i=0;i<60;i++){e.newGame(e.FGAME.setup('Tamsin'));let r2=0;assert.equal(e.G.cur,0);
    for(let n=0;!e.G.over;n++){assert.ok(n<300);assert.deepEqual(e.checkInvariants(),[]);const s=e.sideToAct();if(s===0&&e.G.round===2&&e.G.fg.keep===0){r2=1;assert.ok(e.G.fac[0].length)}
      assert.ok(e.performMove(e.aiMove(s),s).success);assert.equal(e.G.fg.stage,Math.min(4,e.G.round))}
    assert.ok(r2);if(e.G.round<=5)short++}
  assert.ok(short>=57,short+' of 60 end by round 5')});
