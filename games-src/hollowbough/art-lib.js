// Shared brush of the add-on boxes: small drawing helpers, the painted frame, and paint(pictures, prefix) into art/*.webp and art/manifest.json.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
let seed = 1; const R = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const INK = '#3b2618', pick = a => a[Math.floor(R(0, a.length))];
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${INK}" stroke-width="1.5" ${o}/>`;
const L = (d, w = 1.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#20130c"/><circle cx="${x + 1}" cy="${y - 1.2}" r="${r * .35}" fill="#fff"/>`;
const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gl)"/>`;
const lamp = (x, y, s = 1) => glow(x, y, 26 * s) + `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-7 -8L7 -8L9 8L-9 8Z', '#ffd873') + P('M-9 -8L0 -16L9 -8Z', '#8a4b2a') + P('M-10 8H10V12H-10Z', '#8a4b2a') + L('M0 -8V8', 1.1) + L('M0 -16V-21', 1.3) + '</g>';
function bg(river = true) {
  let s = '<rect width="256" height="256" fill="url(#sky)"/>';
  for (let i = 0; i < 9; i++) { const x = 8 + i * 30 + R(-8, 8), w = R(5, 12); s += `<path d="M${x} 0L${x - w} 135H${x + w * 1.8}L${x + w} 0Z" fill="${pick(['#8a6b46', '#9b7b52', '#77583a'])}" opacity="${R(.45, .8)}"/>`; }
  for (let i = 0; i < 150; i++) { const top = i % 3 === 0; s += `<ellipse cx="${R(-10, 266)}" cy="${top ? R(-8, 42) : R(92, 138)}" rx="${R(7, 21)}" ry="${R(5, 13)}" fill="${pick(['#c8812f', '#d9a441', '#8f9440', '#6f7f38', '#b5602c', '#e0b75a'])}" opacity="${R(.5, .9)}"/>`; }
  s += '<path d="M0 134Q70 120 128 133T256 130V256H0Z" fill="#8b8f45"/>';
  if (river) { s += `<path d="M104 128Q92 160 40 186Q-4 208 -4 256H232Q246 200 196 176Q150 154 146 128Z" fill="url(#wat)" stroke="#54705f" stroke-width="2"/>`; for (let i = 0; i < 16; i++) { const y = R(150, 250), x = R(60, 190); s += L(`M${x} ${y}q${R(8, 16)} ${R(-4, 4)} ${R(20, 34)} 0`, 1.5, 'rgba(250,246,220,.65)'); } }
  for (let i = 0; i < 60; i++) { const x = R(0, 256), y = R(138, 256); if (river && x > 34 && x < 214) continue; s += L(`M${x} ${y}q${R(-4, 4)} -7 ${R(-6, 6)} -${R(9, 16)}`, 1.5, pick(['#5d6b2c', '#a98a35', '#74803a'])); }
  return s;
}
const skiff = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-52 0Q0 13 52 0Q42 27 24 29H-24Q-42 27 -52 0Z', c) + L('M-45 9Q0 21 45 9', 1.3) + '</g>';
const post = (x, y, h) => P(`M${x - 4} ${y}V${y - h}H${x + 4}V${y}Z`, '#8a6238');
const dock = (y = 178) => P(`M58 ${y}H206L222 ${y + 24}H42Z`, '#b58550') + [0, 1, 2, 3, 4, 5].map(i => L(`M${72 + i * 24} ${y}L${60 + i * 29} ${y + 24}`)).join('') + post(56, y + 48, 28) + post(208, y + 48, 28);
const svg = (S, k, i) => { seed = 97 + i * 131; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3dc9c"/><stop offset=".55" stop-color="#dcb866"/></linearGradient><linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b9cfae"/><stop offset="1" stop-color="#5f8f8c"/></linearGradient><radialGradient id="gl"><stop stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd15a" stop-opacity="0"/></radialGradient><radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#2a1608" stop-opacity="0"/><stop offset="1" stop-color="#2a1608" stop-opacity=".45"/></radialGradient><filter id="wc" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="${i + 2}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .2  0 0 0 0 .1  .5 .3 0 0 -.2" result="g"/><feComposite in="g" in2="d" operator="in" result="g2"/><feMerge><feMergeNode in="d"/><feMergeNode in="g2"/></feMerge></filter></defs><g filter="url(#wc)"><g transform="translate(-6 -6) scale(1.05)">${S[k]()}</g></g><rect width="256" height="256" fill="url(#vg)"/></svg>`; };
async function paint(S, pre) {
  seed = 1;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1290, height: 1040 } }), keys = Object.keys(S);
  await p.setContent('<body style="margin:0;background:#222;font:14px sans-serif;color:#fff">' + keys.map((k, i) => `<div style="float:left;margin:1px">${svg(S, k, i).replace(/(id="|#)(sky|wat|gl|vg|wc)\b/g, `$1$2${i}`)}</div>`).join('') + '</body>');
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
  const out = await p.evaluate(async () => { const r = []; for (const s of document.querySelectorAll('svg')) { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s.outerHTML))); await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, 0, 0); r.push(c.toDataURL('image/webp', .8)); } return r; });
  const mf = path.join(__dirname, 'art', 'manifest.json'), m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  keys.forEach((k, i) => { fs.writeFileSync(path.join(__dirname, 'art', pre + k + '.webp'), Buffer.from(out[i].split(',')[1], 'base64')); m.items[k] = pre + k; });
  fs.writeFileSync(mf, JSON.stringify(m, null, 1) + '\n'); console.log(keys.length + ' pictures'); await b.close();
}
module.exports = { R, E, L, P, bg, pick, dock, eye, glow, lamp, post, skiff, INK, paint };
