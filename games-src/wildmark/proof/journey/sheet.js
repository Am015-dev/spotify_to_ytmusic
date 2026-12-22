// Pictures of the journey at the owner's two sizes on one sheet: node proof/journey/sheet.js  -> proof/journey/sheet.jpg (needs python3 with Pillow)
const { chromium } = require('playwright'), path = require('path'), os = require('os'), fs = require('fs'), { EXE } = require('../../smoke.js'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'wmj-'));
const VIEW = [['map', 0], ['map', 12], ['map', 20], ['card', 9], ['open', 3], ['c2:before', 0], ['c4:before', 0], ['r3', 3], ['c9:before', 2], ['j17:won', 0], ['j18:before', 0], ['end', 8]];
(async () => {
  const b = await chromium.launch(EXE); await Promise.all([[2048, 1146], [402, 724]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: w < 600 ? 2 : 1 })).newPage(); await p.goto('file://' + path.join(__dirname, '../../wildmark.html')); await p.waitForFunction(() => window.GXStory && window.GXC); await p.waitForTimeout(400);
    let i = 0; for (const [v, n] of VIEW) { await p.evaluate(([v, n]) => { GXStory.close(); if (v !== 'map' && v !== 'card') { const a = v.split(':'); GXStory.play(a[0], a[1] || '', null); return; } const ch = {}; CAMPAIGN.chapters.slice(0, n).forEach((c, i) => ch[c.id] = { beaten: true, stars: 1 + i * 7 % 3 }); localStorage.setItem('gns-campaign-wildmark', JSON.stringify({ v: 1, ch, unlocked: [] })); GXC.open(); if (v === 'card') GXJ.card(CAMPAIGN.chapters[n]); }, [v, n]); await p.waitForTimeout(150); if (v !== 'map' && v !== 'card') for (let k = 0; k < n; k++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); await p.screenshot({ path: path.join(T, `${w}-${i++}.png`) }); }
  })); await b.close();
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image
import sys
T,out=sys.argv[1:];s=Image.new('RGB',(3*930+10,4*524+2*560+20),'#fffaf0')
for i in range(12):
    s.paste(Image.open(f'{T}/2048-{i}.png').convert('RGB').resize((920,515)),(10+i%3*930,10+i//3*524))
    m=Image.open(f'{T}/402-{i}.png').convert('RGB').resize((305,549));s.paste(m,(10+i%9*310,10+4*524+i//9*558)) if i<9 else s.paste(m,(10+(i-9)*310,10+4*524+558))
s.save(out,quality=84)`, T, path.join(__dirname, 'sheet.jpg')]);
})();
