/* node shelf/cover.js: the box cover, 960x540, made of the title scene with the five heroes moved into the middle (the shelf shows the middle of the picture on the box) */
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); await p.goto('file://' + path.join(__dirname, '..', 'hoardbreakers.html'));
  await p.evaluate(() => { const d = new DOMParser().parseFromString(HBART.title(2048, 1085), 'image/svg+xml'), r = d.documentElement; [...r.children].filter(e => /scale\(-?1\.42 /.test(e.getAttribute('transform') || '')).forEach(e => e.remove());
    r.setAttribute('viewBox', '304 176 1440 810'); r.setAttribute('width', 960); r.setAttribute('height', 540);
    [['wizard', 1392, 936, 1.3], ['paladin', 664, 936, 1.3], ['rogue', 1218, 950, 1.3], ['cleric', 838, 950, 1.3], ['fighter', 1028, 962, 1.5]].forEach(([id, x, y, z]) => { const h = new DOMParser().parseFromString(HBART.hero(id, 'stand'), 'image/svg+xml').documentElement;
      const g = d.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${x} ${y}) scale(${z}) translate(-100 -210)`); [...h.children].forEach(e => { if (e.tagName === 'defs') [...e.children].forEach(q => r.querySelector('defs').append(q)); else g.append(e); }); r.append(g); });
    const c = HBP.canvas(new XMLSerializer().serializeToString(r), 960, 540, 2); c.style.cssText = 'position:fixed;inset:0;width:960px;height:540px;z-index:99'; document.body.append(c); });
  await p.screenshot({ path: path.join(__dirname, 'cover.jpg'), type: 'jpeg', quality: 86 }); await b.close(); })();
