// Scenes for scripts/overlap-check.js: every phase of a battle, the 7 lessons, the first game, 2, 4 and 6 ships, every panel. The 3D picture is not drawn (DRAW=1 draws it, for pictures), so a scene takes about half a minute.
const AT = `(()=>{const l=GXST.state(),les=l&&l.open?'lesson '+l.phase+(l.hint?' hint':''):'',W=BF.wave;if(typeof G==='undefined'||!G)return les||'title';if(G.winner&&!W&&!les)return window.OVend=(window.OVend||0)+1,OVend>3?'end!':'end';
 const k=W?(W.R?'hit':W.path?'move':'step'):UI.hold?'hit':BF.sel?'dial':G.phase+(document.querySelector('#bfagain:not([hidden])')?' again':'');return [les,k].filter(Boolean).join(' ')})()`;
// the next step of a battle: whatever waits is touched
const ACT = `(()=>{const l=GXST.state();if(l&&l.open&&l.phase!=='play'){return null}
 if(BF.wave){BF.skip&&BF.skip();return null}
 return OVLact('#bfl .bfring.need,#bfdial:not([hidden]) .ditem:not(.no),#bfdial:not([hidden]) [data-bf=dlock],#bfl .bfact,#bfl .bftgt,#bfl .bfm,#bfl .bfspot,#bfbtns button,#bfban button,#bftap .bfgo,#bfdice .die.pick,#notice button','^(debrief|play again|auto|show again|back|cancel|hold)')})()`;
const start = n => `(()=>{GXH.setEnabled(false);const S=[['kael','tamsin','ironsq'],['slate','kira','primew']].map(a=>a.slice(0,${n}).map(p=>({p,u:[]})));Object.assign(UI,{mode:'solo',camp:null,info:false,stats:false,build:null,draft:{},pass:null,sel:null,sugCache:null,autoSetup:false,advOpen:false,hints:false,hold:null,holdK:[],paused:false});newGame({fac:[0,1],players:[{human:true},{human:false,lvl:'normal'}],squads:S,ex:{noRocks:true},seed:20261124});resetGuide();flowReset();render()})()`;
const shut = `(()=>{try{GX.close()}catch(e){}document.documentElement.classList.remove('camopen');try{GXR.close&&GXR.close()}catch(e){}try{PHN.pop&&PHN.closePop&&PHN.closePop()}catch(e){}document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))})()`;
const tap = s => `(()=>{const e=document.querySelector(${JSON.stringify(s)});if(e)e.click()})()`;
module.exports = {
  async boot(p, scene) {
    await p.waitForFunction(() => window.GXST && GXST.state() && typeof G !== 'undefined' && typeof V3 !== 'undefined' && window.GXH, null, { timeout: 30000 });
    await p.waitForFunction(() => V3.on && V3.r, null, { timeout: 15000 }).catch(() => { });
    if (!process.env.DRAW) await p.evaluate(() => { if (V3.r) V3.r.render = () => { }; }); await p.waitForTimeout(500);
  },
  scenes: [
    ...['aim', 'range', 'focus', 'evade', 'stress', 'lock', 'edge'].map(id => ({ name: 'lesson-' + id, query: '?look=film&lesson=' + id, start: '0', at: AT, act: ACT, steps: 24, ms: 26000, each: 1,
      panels: [['hint', "GXST.retry(),GXST.hint(),GXST.hint(),0", '0'], ['lessons', 'GXST.picker(),0', '0']] })),
    { name: 'first', query: '?look=film', start: tap('.na-play[data-first]'), at: AT, act: ACT, steps: 30, ms: 30000 },
    ...[1, 2, 3].map(n => ({ name: 'ships-' + 2 * n, query: '?look=film', start: start(n), at: AT, act: ACT, steps: 45, ms: 34000,
      panels: n < 3 ? [] : [['Ships', tap('.gx-bar [data-gx="d-squads"]'), shut], ['Rules', tap('.gx-bar [data-a=rules]'), shut], ['View', tap('#phcam'), shut], ['Hint', tap('#bulbbtn'), shut], ['Menu', tap('.gx-gear'), shut], ['ship card', "PHN.openPop('info',alive()[0].id),0", shut]] }))
  ]
};
