#!/usr/bin/env node
/* forms.js: in every formation no hull covers another, as the camera of the phone (5 foes) and of the laptop (4 foes) sees it, whatever side my ship is on; all places lie inside the field and before the front edge my ship can reach (330).
   node games-src/nightrun/qa/forms-test.js   (no browser, under a second). Room 1 = two ellipses touch, .75 = 14 % of the hull covered, the limit of play-judge is 15 */
const s=require('fs').readFileSync(__dirname+'/../parts/enemies/forms.js','utf8'),g=require('fs').readFileSync(__dirname+'/../film/avenue-game.js','utf8'),F=eval('('+s.slice(s.indexOf('F:[{')+2,s.indexOf('}],\n',s.indexOf("n:'stair'"))+2)+')');
const c=g.match(/innerWidth<innerHeight\?(\.\d+):(\.\d+):0,EV=/);if(!c)throw Error('climb of the field not found in avenue-game.js');
const cams={phone:[21.2,13.9,+c[1],5.2,4.6,5],laptop:[18.9,3.0,+c[2],4.5,4.0,4]};const PUSH=+s.match(/PUSH:(\.\d+)/)[1];let bad=0;   // metres behind and above my ship, climb, half width and half height of a small foe, foes at once
for(const f of F)for(const k in cams){const[e,H,C,w,h,m0]=cams[k],n=Math.min(m0,f.max||9);if(k==='laptop'&&f.tall)continue;let least=9,out=0,N=0;for(let t=0;t<14;t+=.1)for(const flip of[-1,1])for(const ex of[-4,0,4]){N++;const p=[...Array(n).keys()].map(i=>{let[x,y]=f.at(i,t,flip,k==='laptop');if(x<640&&!f.tall)x+=(640-x)*PUSH;if(!(x>=470&&x<=800&&y>=30&&y<=510)){bad++;console.log('FAIL place outside',f.n,i,x|0,y|0);}const D=(x-170)*.13,d=D+e;return[((y-270)*.04815-ex)/d,(C*D-H)/d,1/d];});
  let m=9;for(let i=0;i<n;i++)for(let j=0;j<i;j++)m=Math.min(m,Math.hypot((p[i][0]-p[j][0])/(w*(p[i][2]+p[j][2])),(p[i][1]-p[j][1])/(h*(p[i][2]+p[j][2]))));least=Math.min(least,m);if(m<.75)out++;}
 const red=out/N>.05;if(red)bad++;console.log(`${red?'FAIL':'ok  '} ${f.n.padEnd(7)}${k.padEnd(7)} least room ${least.toFixed(2)}, below .75 in ${(out/N*100).toFixed(0)} % of the time`);}
console.log(bad?'FAIL '+bad:'all ok');process.exit(bad?1:0);
