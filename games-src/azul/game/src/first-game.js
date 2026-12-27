// ---------- the first game, the pure part (page: first-stages.js): one real game against an easy rival; a stage is a round, stage 4 runs to the end ----------
// G.fg = {stage, told:{}, keep}: it lies in the saved game, so closing and coming back goes on at the same stage. The rules are the engine's own.
// Only the start is arranged: both walls begin with one red tile (a shorter game), the first kilns are fixed, and round 2 holds one good neighbour tile.
var FGAME=(function(){
  const STAGES=4,RED=[0,2],FIRST=[[0,0,1,3],[2,2,2,4],[3,3,1,4],[1,1,0,4],[4,4,2,3]];let arm=false;
  const pullT=c=>{const k=G.bag.indexOf(c);if(k<0)return false;G.bag.splice(k,1);return true};
  // the best rack to fill now: most points on the wall, then the shortest rack. n = tiles still missing
  function target(p,most){let b=null;for(let r=0;r<5;r++)for(let c=0;c<NC;c++){if(!lineOk(G,p,r,c))continue;const n=cap(r)-p.lines[r].length;if(n>most)continue;const v=adjPts(p.wall,r,WALLCOL(c,r));if(!b||v>b.v||v===b.v&&n<b.n)b={r,c,n,v}}return b}
  const _new=newRound;newRound=function(){
    if(arm){arm=false;G.fg={stage:1,told:{},keep:-1};G.first=0;G.log=[];for(const p of G.pl)if(pullT(2))p.wall[RED[0]][RED[1]]=2}
    else if(G.fg&&G.fg.stage<STAGES)G.fg.stage++;
    _new.apply(this,arguments);if(!G.fg||G.over)return;G.fg.keep=-1;
    if(G.round===1){for(const a of G.fac)G.bag.push(...a);G.fac=FIRST.map(a=>a.slice());for(const a of G.fac)a.forEach(pullT);shuffle(G.bag)}
    else if(G.fg.stage===2){   // kiln 1 holds the colour that lands beside my tiles; its tiles change places with others that are in play
      const t=target(P(0),3),a=G.fac[0];if(!t||t.v<2)return;const from=[G.bag,...G.fac.slice(1)];
      while(a.filter(x=>x===t.c).length<t.n){const i=a.findIndex(x=>x!==t.c),s=from.find(q=>q.includes(t.c));if(i<0||!s)return;const k=s.indexOf(t.c);[a[i],s[k]]=[s[k],a[i]]}
      while(a.filter(x=>x===t.c).length>t.n){const i=a.indexOf(t.c),k=G.bag.findIndex(x=>x!==t.c);if(k<0)return;[a[i],G.bag[k]]=[G.bag[k],a[i]]}
      G.fg.keep=0}};
  // the easy rival leaves me what I am about to be shown: the neighbour tile, and the first take from the middle in stage 3
  const _ai=aiMove;aiMove=function(seat){const m=_ai.apply(this,arguments),f=G&&G.fg;if(!f||!m||m.act!=='take')return m;
    const no=x=>x.src===f.keep||x.src<0&&f.stage===3&&G.markerIn==='ctr'&&!f.told.sun;if(!no(m))return m;const o=candidates(G,seat===undefined?sideToAct():seat,endNear(G)).find(x=>!no(x));return o?strip(o):m};
  const _take=doTake;doTake=function(m,seat){if(G.fg&&seat===0)G.fg.keep=-1;return _take.apply(this,arguments)};
  const setup=rival=>{arm=true;return {np:2,seats:['human','ai'],names:['Coral',rival],lv:['normal','easy'],slip:[null,.45],ex:{},mode:'x'}};
  // my fullest wall row: [row, tiles]
  const row=p=>p.wall.map((w,r)=>[r,w.filter(v=>v>=0).length]).sort((a,b)=>b[1]-a[1])[0];
  return {STAGES,setup,target,row}})();
