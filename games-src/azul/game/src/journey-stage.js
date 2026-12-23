// The story of the journey on the shared stage (shell/gx-story.js). Words: ../../journey-story.json. Figures and backdrops: ../../stage/*.webp, cut out of the owner's
// portraits and paintings (media/camp-*, title, end-win, end-lose, table-prism-light). They stand behind a tiled workbench, which is the frame of the stage.
var SGTALE=(function(){'use strict';
const A=window.SGPIC||{},KEY='sgz_story',N=JOURNEY.stops.length,off=()=>!window.GXStory||/[?&]scn=/.test(location.search)||/[?&]story=none/.test(location.search);
const INK='#2b1710',P=(d,f,w)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w||4}" stroke-linejoin="round" stroke-linecap="round"/>`,L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c||INK}" stroke-width="${w||4}" stroke-linecap="round" stroke-linejoin="round"/>`;
const things={
  box:{size:1.3,box:[120,90],svg:P('M10 34H110V82H10Z','#8a5a30')+P('M6 24H114V40H6Z','#a8713f')+P('M22 24L30 6L46 14L50 24Z','#2f6fb0')+P('M52 24L58 4L78 10L74 24Z','#e8b52e')+P('M80 24L88 10L102 16L98 24Z','#c2362f')+L('M50 60H70','#e2c793',7)},
  cup:{svg:P('M20 34H74V66C74 84 62 90 47 90S20 84 20 66Z','#2f7f92')+L('M74 44C96 40 96 72 72 70',INK,10)+L('M74 44C96 40 96 72 72 70','#2f7f92',4)+P('M20 34C20 28 74 28 74 34S20 40 20 34Z','#8a4a1c')+L('M36 24C30 16 42 12 36 4M56 24C50 16 62 12 56 4','#fff6de',5)+L('M27 56L35 48L43 56L51 48L59 56L67 48','#f4d98a',4)},
  letter:{svg:P('M10 22H90V80H10Z','#fbf0d2')+L('M12 24L50 56L88 24')+P('M42 50C42 42 58 42 58 50S42 60 42 50Z','#b5301f',3)},
  broom:{size:1.5,svg:L('M50 4V62',INK,10)+L('M50 4V62','#b98a52',5)+P('M36 60H64L74 96H26Z','#e2b552')+L('M40 70L36 92M50 70V92M60 70L64 92','#a87a24',3)},
  sun:{svg:[0,1,2,3,4,5,6,7].map(k=>`<g transform="rotate(${k*45} 50 50)">${P('M42 26L50 4L58 26Z','#e8902a',3)}</g>`).join('')+P('M50 22A28 28 0 1 1 49.900 22Z','#f6c84c')+L('M39 46q4-5 8 0M53 46q4-5 8 0M40 58q10 9 20 0','#7a3d14',3.500)},
  tongs:{size:1.2,svg:L('M30 8C34 44 44 56 62 92M70 8C66 44 56 56 38 92',INK,12)+L('M30 8C34 44 44 56 62 92M70 8C66 44 56 56 38 92','#a9b0b8',6)+P('M50 44A7 7 0 1 1 49.900 44Z','#d8a53a',3)},
  scarf:{size:1.2,svg:P('M14 14C40 2 66 8 86 22C78 34 60 36 48 34L56 88L30 92L28 34C18 30 12 24 14 14Z','#2f7f5a')+L('M30 78L55 74M29 64L53 60M28 50L51 46','#f4d98a',5)},
  plan:{size:1.3,svg:P('M12 18H88V82H12Z','#efe0b4')+L('M50 34A16 16 0 1 1 49.900 34M50 28V22M50 72V78M28 50H22M72 50H78M34 34L30 30M66 34L70 30M34 66L30 70M66 66L70 70','#6a4a2a',3)},
  gold:{size:.7,svg:P('M12 16H88V88H12Z','#f2b92c',6)+L('M24 28H76V76H24Z','#b87a10',4)+P('M50 34L56 46L68 52L56 58L50 70L44 58L32 52L44 46Z','#fff0b0',3)},
  orange:{size:.8,svg:P('M50 18A36 36 0 1 1 49.900 18Z','#f0861e',5)+P('M50 20C54 4 74 4 80 12C72 24 58 26 50 20Z','#5a9a48')+L('M34 46C36 38 42 34 48 33','#ffd08a',5)}
};
const GLZ=['#2f63b0','#efb42c','#c2362f','#23252b','#e9f0f2'],GLI=['#a9c8f0','#c2570f','#f6dfc8','#e8b52e','#3a86b8'];
function bench(g,w,h){   // a tiled workbench along the front; the figures stand behind it
  const t=9,y0=84;g.fillStyle='#4a2512';g.fillRect(0,y0-3.500,w,h);g.fillStyle='#b5532d';g.fillRect(0,y0-3.500,w,3);g.fillStyle='#dd8a5c';g.fillRect(0,y0-3.500,w,.8);
  const n=Math.ceil(w/t),s=w/n;for(let r=0;r<2;r++)for(let c=0;c<n;c++){const k=(c*2+r*3)%5,x=c*s,y=y0+r*s+.4;g.fillStyle=GLZ[k];g.fillRect(x+.35,y+.35,s-.7,s-.7);g.fillStyle=GLI[k];g.save();g.translate(x+s/2,y+s/2);g.beginPath();for(let a=0;a<8;a++){const q=a*Math.PI/4,R=a%2?s*.14:s*.36;g.lineTo(Math.cos(q)*R,Math.sin(q)*R)}g.closePath();g.fill();g.restore();g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+.35,y+.35,s-.7,s*.16)}
  g.fillStyle='rgba(20,8,4,.25)';g.fillRect(0,y0-.5,w,1)}
const fig=(k,size,hand,more)=>Object.assign({src:A[k],box:[100,100],size,hand:hand||[76,62]},more||{});
if(window.GXStory)GXStory.init({story:window.JSTORY,things,frame:{box:[200,100],canvas:bench,edge:1},theme:'sgstage',
  figures:{you:fig('you',.98,[62,60]),ochre:fig('ochre',1),tamsin:fig('tamsin',1.06),saffra:fig('saffra',1.02),garnet:fig('garnet',1.04,[24,60]),umbra:fig('umbra',1.08)},
  backdrops:{shop:{src:A['bg-shop']},court:{src:A['bg-court']},kiln:{src:A['bg-kiln']},garden:{src:A['bg-garden']},black:{src:A['bg-black']},hall:{src:A['bg-hall']}},
  colours:{you:'#3a6f7c',ochre:'#a5622a',tamsin:'#5f7a28',saffra:'#1f6b4f',garnet:'#a32c26',umbra:'#5a3f86'}});
let seen={};try{seen=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const keep=k=>{seen[k]=1;try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}};
function tell(list,done){const q=off()?[]:list.slice(),sk=e=>{if(e.type==='keydown'?e.key==='Escape':e.target.closest&&e.target.closest('.gxs-skip'))q.length=0},T=['click','keydown'];T.forEach(t=>document.addEventListener(t,sk,true));   // one Skip leaves all scenes of this list
  (function step(){const a=q.shift();if(!a){T.forEach(t=>document.removeEventListener(t,sk,true));return done&&done()}GXStory.play(a[0],a[1],step,a[2])})()}
function before(i,done){const k='c'+(i+1),l=[];if(!seen.open&&i){keep('open');l.push(['open'])}if(!seen[k]){if(!off()){keep(k);keep('open')}l.push([k,'before'])}tell(l,done)}   // each scene once; the Story button on the card tells it again
function after(i,won,how,done){tell([['c'+(i+1),won?'won':'lost',how]],done)}
function end(e,done){tell([[e.won?'ewon':'elost'],[e.whole?'ewhole':'emended']],done)}
function again(i,d,e){const l=[['c'+(i+1),'before']];if(d)l.push(['c'+(i+1),d.w>=0?'won':'lost']);if(i===N-1&&e)l.push([e.won?'ewon':'elost'],[e.whole?'ewhole':'emended']);tell(l)}
return {before,after,end,again,off}})();
