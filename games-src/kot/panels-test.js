// The reading pages (panels.js): every log line of whole games becomes clean rows, rules pages follow the expansions in play, the menu has seven entries, every setting works.
// usage: node panels-test.js [kot2.html]
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.resolve(process.argv[2] || path.join(__dirname, 'kot2.html')), 'utf8');
const w = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/' }).window, E = s => w.eval(s);
let fail = 0; const T = (n, ok, i) => { if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + String(JSON.stringify(i)).slice(0, 400))); };
E(`ANIM=0;AIDELAY=0;UI.paused=true;UI.info=false`);
const row = (t, s, a) => E(`(()=>{const r=logRows({t:${JSON.stringify(t)},s:${s}},${a});return JSON.stringify(r.map(x=>x.ic+'|'+x.num+'|'+x.t))})()`);
E(`setSeed(3);UI.n=4;newGame('ai')`); const N = JSON.parse(E('JSON.stringify(G.pl.map(mname))'));
T('dice line: one row per gain, the hit is not told twice', row(`${N[0]} resolves: 3★ from 3×3, 2⚡, healed 1♥, smashes ${N[1]} −1.`, 0, 0) === '["star|+3|Three 3s","E|+2|Energy","H|+1|Healed"]', row(`${N[0]} resolves: 3★ from 3×3, 2⚡, healed 1♥, smashes ${N[1]} −1.`, 0, 0));
T('dice line that hits two: nothing told twice', row(`${N[0]} resolves: smashes ${N[1]} −1, ${N[2]} −1.`, 0, 0) === '[]');
T('hit', row(`${N[0]} smashes ${N[1]} (−2), ${N[2]} (−2).`, 0, 0) === `["C|−2|Hits ${N[1]} and ${N[2]}"]`);
T('into the city', row(`${N[0]} storms into Downtown (+1 star).`, 0, 0) === '["crown|+1 ★|Moves into Downtown"]');
T('somebody else in my turn keeps the name', row(`${N[1]} yields and flees the city.`, 1, 0) === `["out||${N[1]} yields and leaves the city"]`);
// whole computer games on the bare engine, every expansion: no empty, broken or shouting row, and every turn has its round and its monster
const vm = require('vm'), Q = [], pre = `var ANIM=0,AIDELAY=0,DEFN=4,DEFX='base',DEFEVO=false,YA=3,YB=0,MBT=8,DEFLV='normal',LVMIX=null,DEFEX=null,Y_=false;const SAVE='x';
const FACES=['1','2','3','E','C','H'];const MONS=[0,1,2,3,4,5,6,7,8].map(i=>({n:'M'+i}));function render(){};function sfx(){};function snd(){};function meSeat(){return -1};`;
const ctx = vm.createContext({ console, setTimeout: f => { Q.push(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, localStorage: { setItem() {}, getItem: () => null }, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null } }); vm.runInContext('var window=this;', ctx);
vm.runInContext(pre + ['data.js', 'box-data.js', 'engine.js', 'exp.js', 'boxes.js', 'late.js', 'ai.js', 'panels.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\nfunction schedule(){};aiWait=()=>false;', ctx);
let rows = 0, bad = [], turns = 0, ended = 0; const X = s => vm.runInContext(s, ctx);
for (let g = 0; g < 24; g++) { Q.length = 0; X(`UI.n=${2 + g % 5};UI.xp='${['base', 'trial', 'exp'][g % 3]}';UI.evo=${g % 2 === 1};UI.ex={};EXPS.forEach(x=>{if(x.k!=='evo')UI.ex[x.k]=${g > 5}});setSeed(${40 + g});newGame('ai')`);
  for (let k = 0; k < 9000 && !X('!!G.winner'); k++) { if (Q.length) { Q.shift()(); continue; } X(`if(UI.choice){const c=UI.choice;UI.choice=null;let k=c.ai?c.ai():c.options[0].k;if(!c.options.some(x=>x.k===k))k=c.options[0].k;c.cb(k)}else{UI.busy=false;UI.pending=false;aiStep()}`); }
  if (X('!!G.winner')) ended++;
  for (const t of JSON.parse(X('JSON.stringify(logTurns())'))) { turns++; if (t.a >= 0 && !t.r) bad.push('no round'); for (const r of t.rows) { rows++; if (!r.t || /undefined|null|NaN|“”/.test(r.t) || r.t === r.t.toUpperCase() && r.t.length > 3 || /★ from|^\s| resolves/.test(r.t)) bad.push(r); if (process.env.V) console.log(r.ic, r.num, r.t); } } }
T(`${ended}/24 games: ${rows} rows in ${turns} turns are clean`, rows > 2000 && !bad.length, bad.slice(0, 6));
// a shared screen: only the monster on turn shows its secret cards
E(`UI.n=3;UI.evo=true;newGame('hot');G.active=0;G.pl.forEach((p,i)=>{p.hand=[[11],[21],[31]][i]})`);
T('hot seat: the hand of the others stays hidden', E('monDetail(G.pl[0]).includes(evoName(11))&&!monDetail(G.pl[1]).includes(evoName(21))&&!monDetail(G.pl[2]).includes(evoName(31))'));
// rules
const pages = () => JSON.parse(E('JSON.stringify(GXR.pages().map(p=>p.id))'));
E(`UI.xp='base';UI.evo=false;UI.ex={};newGame('ai')`); T('classic game: no expansion page', pages().join() === 'win,turn,dice,example,city,harbor,cards,cases,online,keys,about', pages());
E(`UI.xp='trial';UI.evo=true;UI.ex={curse:true};newGame('ai')`); T('only the expansions in play have a page', pages().join() === 'win,turn,dice,example,city,harbor,cards,xp,xpk,evo,curse,cases,online,keys,about', pages());
T('every page opens and has text', JSON.parse(E(`JSON.stringify(GXR.pages().map(p=>{GXR.open(p.id);return document.querySelector('#gxr article').textContent.length}))`)).every(n => n > 80)); E('GXR.close()');
// menu and settings
T('seven menu entries', w.document.querySelectorAll('#menuwrap button').length === 7, w.document.querySelectorAll('#menuwrap button').length);
E(`GX.show('dr-settings')`); const tap = s => w.document.querySelector(`[data-set="${s}"]`).dispatchEvent(new w.MouseEvent('click', { bubbles: true })), on = s => w.document.querySelector(`[data-set="${s}"]`).getAttribute('aria-pressed') === 'true';
for (const [a, b, js] of [['speed:2', 'speed:1', 'UI.speed===2'], ['pause:0', 'pause:1', '!UI.paused'], ['order:ask', 'order:auto', "UI.order==='ask'"], ['hints:1', 'hints:0', 'UI.hints===true&&PPH.on'], ['snd:0', 'snd:1', 'SND.on===false'], ['mus:0', 'mus:1', 'SND.music===false'], ['gfx:low', 'gfx:auto', "gfxPref()==='low'"]]) { tap(a); const y = E(js) && on(a) && !on(b); tap(b); T('setting ' + a, y && !E(js) && on(b), { y, now: E(js), b: on(b) }); }
// new game asks once
E(`GX.show('dr-menu');window._g=G.gid`); const ng = w.document.querySelector('[data-restart]'), click = () => ng.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
click(); T('New game: the first tap only asks', E('G.gid===_g') && /again/.test(ng.textContent)); click(); T('... the second starts one', E('G.gid!==_g&&!UI.info&&!GX.open'));
console.log(fail ? 'FAIL ' + fail : 'PASS panels-test'); process.exit(fail ? 1 : 0);
