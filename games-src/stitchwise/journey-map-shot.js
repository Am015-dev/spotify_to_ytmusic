// journey-map-shot.js <outdir> [name]: renders the quilt of thirty blocks in chromium and saves quilt-new.jpg, quilt-12.jpg and quilt-all.jpg (900 px wide).
// name, when given, is put in front of each file name. Fails on any page error.
var path = require('path'), fs = require('fs');

function loadPlaywright() {
  try { return require('playwright'); } catch (e) {
    process.env.NODE_PATH = [process.env.NODE_PATH, require('child_process').execSync('npm root -g').toString().trim()].filter(Boolean).join(path.delimiter);
    require('module').Module._initPaths();
    return require('playwright');
  }
}

function states(kind) {
  var done = {};
  if (kind === 'new') return done;
  if (kind === '12') { // 12 stops walked, three of them lost, some with all stars
    for (var i = 0; i < 12; i++) {
      if (i === 2 || i === 5 || i === 8) done[i] = { s: 0, n: 1, l: 1, w: -1 };
      else done[i] = { s: i % 3 === 0 ? 7 : (i % 2 ? 3 : 1), n: 1, l: 0, w: i % 4 === 0 ? 2 : 1 };
    }
    return done;
  }
  for (var j = 0; j < 30; j++) done[j] = { s: j % 2 ? 3 : 7, n: 1, l: 0, w: j % 3 === 0 ? 2 : 1 }; // all won
  return done;
}

(async function () {
  var chromium = loadPlaywright().chromium;
  var outdir = process.argv[2] || '/tmp/jmap', prefix = process.argv[3] ? process.argv[3] + '-' : '';
  var SRC = path.join(__dirname, 'src'), journey = fs.readFileSync(path.join(__dirname, 'journey.json'), 'utf8');
  fs.mkdirSync(outdir, { recursive: true });
  var browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  var errors = [];
  try {
    var pg = await (await browser.newContext({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 1 })).newPage();
    pg.on('pageerror', function (e) { errors.push(e.message); });
    pg.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
    await pg.setContent('<!doctype html><html><body style="margin:0;background:#f7eedb"><div id="q"></div></body></html>');
    for (var f of ['data.js', 'engine.js', 'cloth.js']) await pg.addScriptTag({ path: path.join(SRC, f) });
    await pg.addScriptTag({ content: 'window.JOURNEY = ' + journey + ';' });
    for (var f2 of ['journey-core.js', 'journey-scene.js', 'journey-map.js']) await pg.addScriptTag({ path: path.join(SRC, f2) });
    var shots = [['new', 'quilt-new.jpg'], ['12', 'quilt-12.jpg'], ['all', 'quilt-all.jpg']];
    for (var n of (process.env.MAPS || '0,7,18,30').split(',').map(Number)) {
      for (var wide of [false, true]) {
        var done = {};
        for (var j = 0; j < n; j++) done[j] = { s: [7, 3, 1, 5][j % 4], n: 1, l: 0, w: j % 7 === 4 ? -1 : 1 };
        await pg.evaluate(function (args) {
          var box = document.getElementById('q'), c = document.createElement('canvas');
          c.id = 'mc'; box.innerHTML = ''; box.appendChild(c); JYMAP.draw(c, args.wide, { done: args.done }, { w: args.w, dpr: 1 });
        }, { wide: wide, done: done, w: wide ? 1980 : 402 });
        await pg.locator('#mc').screenshot({ path: path.join(outdir, prefix + (wide ? 'map-pc-' : 'map-phone-') + n + '.jpg'), type: 'jpeg', quality: 90 });
      }
    }
    for (var s of shots) {
      var st = { done: states(s[0]) };
      await pg.evaluate(function (args) {
        var box = document.getElementById('q'), c = document.createElement('canvas');
        c.id = 'qc'; box.innerHTML = ''; box.appendChild(c); JYMAP.quilt(c, args.st, args.w);
      }, { st: st, w: 900 });
      await pg.locator('#qc').screenshot({ path: path.join(outdir, prefix + s[1]), type: 'jpeg', quality: 90 });
    }
  } finally { await browser.close(); }
  if (errors.length) { console.error('page errors:\n' + errors.join('\n')); process.exit(1); }
  console.log('saved to ' + outdir);
})().catch(function (e) { console.error(e); process.exit(1); });
