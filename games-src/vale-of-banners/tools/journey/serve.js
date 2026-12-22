// Opens a page of web/ in a headless browser with three.js and the CC0 model packs mounted. PACKS = folder of the two KayKit clones, THREE = the unpacked npm package three@0.160.0
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const P = process.env.PACKS || '/home/user/kaykit-game-assets', M = { '/three': process.env.THREE || '/tmp/three/package', '/kk': P + '/kaykit-medieval-hexagon-pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf', '/ch': P + '/kaykit-character-pack-adventures-1.0/addons/kaykit_character_pack_adventures' };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.gltf': 'application/json', '.png': 'image/png' };
exports.open = async page => {
  const srv = http.createServer((q, r) => { const u = path.posix.normalize(decodeURIComponent(q.url.split('?')[0])), k = Object.keys(M).find(m => u.startsWith(m + '/')), f = k ? M[k] + u.slice(k.length) : u === '/place.js' ? path.join(__dirname, '../../src/place.js') : path.join(__dirname, 'web', u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); }); });
  await new Promise(d => srv.listen(0, '127.0.0.1', d));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('LOG', m.text()));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/' + page); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  return { p, close: async () => { await b.close(); srv.close(); } };
};
exports.png = u => Buffer.from(u.split(',')[1], 'base64');
