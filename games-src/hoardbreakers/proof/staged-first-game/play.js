// The three stages by real taps at 402x724 (normal and flat look) and 1366x768, then: title button, "I know this", Go on after closing. node play.js
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const D = path.resolve(__dirname, '../..'), CHROME = '/opt/pw-browsers/chromium'; let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
for (const [name, size, look, w, h] of [['phone', 'phone', '', 402, 724], ['flat', 'phone', '&look=flat', 402, 724], ['laptop', 'laptop', '', 1366, 768]]) {
  const S = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-' + name + '-'));
  let out = ''; try { out = execFileSync('node', ['play-test.js', size, 'first', '11', '14'], { cwd: D, env: Object.assign({}, process.env, { STAGES: S, LOOK: look, CHROME, H: String(h), W: String(w) }), timeout: 420000 }).toString(); } catch (e) { out = String(e.stdout) + e.message; fail(name); }
  console.log(name, out.trim().slice(0, 1500));
  for (const s of [1, 2, 3]) if (!out.includes('Stage ' + s + ' of 3')) fail(name + ' no card for stage ' + s);
  const f = fs.readdirSync(S).sort().map(x => path.join(S, x));
  execFileSync('python3', ['-c', `
import sys,os
from PIL import Image
ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
n=5 if ims[0].height>ims[0].width else 3
w=300 if n==5 else 460; h=int(ims[0].height*w/ims[0].width)
c=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)),'black')
for i,m in enumerate(ims): c.paste(m.resize((w,h)),((i%n)*w,(i//n)*h))
q=80
while True:
    c.save(sys.argv[1],quality=q)
    if os.path.getsize(sys.argv[1])<300000: break
    if q>30: q-=10
    else: c=c.resize((c.width*4//5,c.height*4//5))
`, path.join(__dirname, name + '.jpg'), ...f]);
}
(async () => {
  const b = await chromium.launch({ executablePath: CHROME }), p = await b.newPage({ viewport: { width: 402, height: 724 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(D, 'hoardbreakers.html')); await p.waitForTimeout(900);
  if (!/learn in 3 stages/.test(await p.textContent('[data-a=first]'))) fail('title button');
  await p.click('[data-a=first]'); await p.click('#stgSkip'); if (!/Stage 2 of 3/.test(await p.textContent('.hbstg .nm'))) fail('skip');
  await p.reload(); await p.waitForTimeout(900); await p.click('[data-a=resume]'); if (!/Stage 2 of 3/.test(await p.textContent('.hbstg .nm'))) fail('card not back after closing');
  await p.click('#stgGo'); if (await p.locator('.hbstg').count() || !/Stage 2 of 3/.test(await p.textContent('.stgl'))) fail('stage line after start');
  if (errs.length) fail(errs.join(' | ')); await b.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
})();
