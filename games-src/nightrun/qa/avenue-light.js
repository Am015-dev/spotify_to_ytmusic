#!/usr/bin/env node
// Do hulls stand off the ground by light alone? The same moment is drawn with and without everything that flies; where the two pictures differ is the hull. L* of the hull (median) against L* of what lies behind it. Goal: 25 steps at least.
// GAME_DIR=build [SIZE=phone,pc] node qa/avenue-light.js [step ...]
const L = require('./lib.js'), { SETUP, SKIP } = require('./avenue-row.js'), cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const PY = `
import sys,json
import numpy as np
from PIL import Image
def lab(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)/255;l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)@np.array([.2126,.7152,.0722]);return a,np.where(l>.008856,116*np.cbrt(l)-16,903.3*l)
A,La=lab(sys.argv[1]);B,Lb=lab(sys.argv[2]);h,w=La.shape;y,x=np.mgrid[0:h,0:w];o=[]
for k,cx,cy,r in json.loads(sys.argv[3]):
    if not(0<=cx<w and 0<=cy<h):continue
    m=((x-cx)**2+(y-cy)**2<(r*1.05)**2)&(np.abs(A-B).max(2)>.06)
    if m.sum()<60:continue
    o.append((k,round(float(np.median(La[m]))),round(float(np.median(Lb[m]))),round(float(np.median(La[m])-np.median(Lb[m]))),round(2*r)))
print(json.dumps(o))`;
(async () => { const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), at = process.argv.slice(2).map(Number), steps = at.length ? at : [600, 1980, 3540, 6000, 6720, 8706], D = fs.mkdtempSync(path.join(os.tmpdir(), 'light-')); let bad = 0;
  await Promise.all([['phone', 402, 670, true], ['pc', 1366, 768, false]].filter(d => !process.env.SIZE || process.env.SIZE.split(',').includes(d[0])).map(async ([n, w, h, touch]) => { const p = await L.open(b.br, b.base, w, h, '?nomusic=1&sim=1&film=0&sky=avenue' + (process.env.Q || ''), null, touch, SKIP); await p.evaluate(SETUP);
    for (const i of steps) { const f = k => `${D}/${n}-${i}-${k}.png`, shot = async (k, bare) => { const u = await p.evaluate(b => { AVENUE.bare = b; __mnr.render(__mnr.G.t, 0); const c = document.getElementById('film'), u = c.toDataURL('image/png'); AVENUE.bare = 0; return [u, AVENUE.stat.at]; }, bare); fs.writeFileSync(f(k), Buffer.from(u[0].split(',')[1], 'base64')); return u[1]; };
      await p.evaluate(i => pic(i), i); const at = await shot('a', 0); await shot('b', 1); const r = JSON.parse(cp.execFileSync('python3', ['-c', PY, f('a'), f('b'), JSON.stringify(at)], { encoding: 'utf8' })); for (const q of r) if (q[3] < 25) bad++; console.log(n, i, r.map(q => `${q[0]} ${q[1]}-${q[2]}=${q[3]}${q[3] < 25 ? ' LOW' : ''} (${q[4]}px)`).join(' | '), p.errs.join()); } }));
  fs.rmSync(D, { recursive: true }); await b.close(); console.log(bad ? 'FAIL ' + bad + ' hulls under 25 steps' : 'PASS every hull 25 steps or more off its ground'); process.exit(bad ? 1 : 0); })().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
