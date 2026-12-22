// Pictures of the journey at the owner's two sizes on one sheet: node proof/journey/sheet.js [folder for the single pictures]  -> proof/journey/sheet.jpg (needs python3 with Pillow)
const { chromium } = require('playwright'), http = require('http'), path = require('path'), os = require('os'), fs = require('fs'), T = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'hbj-'));
const LIVE = path.join(__dirname, '../../../../games/hollowbough'), FILE = path.join(__dirname, '../../game/hollowbough.html'), MT = { '.webp': 'image/webp', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const VIEW = [['title', 0], ['map', 0], ['map', 7], ['map', 11], ['map', 16], ['card', 3], ['open', 2], ['c1:before', 0], ['c4:before', 1], ['r2', 0], ['c6:before', 0], ['r3', 2], ['n2:before', 0], ['r4', 4], ['r5', 3], ['n5:before', 2], ['n6:before', 0], ['end', 8]];
srv.listen(0, async () => {
  const b = await chromium.launch(); await Promise.all([[2048, 1146], [402, 724]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: w < 600 ? 2 : 1 })).newPage(); p.on('pageerror', e => console.log(w, e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.GXStory && window.GXC && document.querySelector('.scard')); await p.waitForTimeout(900);
    let i = 0; for (const [v, n] of VIEW) {
      const flat = ['title', 'map', 'card'].includes(v);
      await p.evaluate(([v, n, flat]) => { GXStory.close(); if (v === 'title') return; if (!flat) { const a = v.split(':'); GXStory.play(a[0], a[1] || '', null); return; } const ch = {}; CAMPAIGN.chapters.slice(0, n).forEach((c, i) => ch[c.id] = { beaten: true, stars: 1 + i * 7 % 3 }); localStorage.setItem('gns-campaign-hollowbough', JSON.stringify({ v: 1, j: 1, ch, unlocked: [] })); localStorage.setItem('hb_tree', JSON.stringify(n > 12 ? { c4: 'swing', c7: 'lamps', n3: 'mill', n6: 'star' } : n > 7 ? { c4: 'bell', c7: 'flags' } : n > 3 ? { c4: 'bell' } : {})); GXC.load(); GXC.open(); if (v === 'card') GXJ.card(CAMPAIGN.chapters[n]); }, [v, n, flat]);
      await p.waitForTimeout(200); if (!flat) for (let k = 0; k < n; k++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); await p.screenshot({ path: path.join(T, `${w}-${i++}.png`) });
    }
  })); await b.close(); srv.close();
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image
import sys
T,out=sys.argv[1:];s=Image.new('RGB',(3*930+10,6*524+2*560+20),'#fbf4e2')
for i in range(18):
    s.paste(Image.open(f'{T}/2048-{i}.png').convert('RGB').resize((920,515)),(10+i%3*930,10+i//3*524))
    s.paste(Image.open(f'{T}/402-{i}.png').convert('RGB').resize((305,549)),(10+i%9*310,10+6*524+i//9*558))
s.save(out,quality=84)`, T, path.join(__dirname, 'sheet.jpg')]);
});
