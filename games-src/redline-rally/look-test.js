// Which look the browser tests play in: the flat table (default, no 3D file is asked for) or LOOK=3d node <test>.js = the race from behind the car. Both must pass. LOOK=film = the same at night in the rain.
// Both: table-test, full-table-test, exp-table-test, lessons-test. journey-test and extras-check-ui need the flat table (rules, sheets and boxes only; they switch WebGL off or serve no 3D file).
const fs = require('fs'), path = require('path'), FILM = process.env.LOOK === 'film', L3 = FILM || process.env.LOOK === '3d', FILE = path.join(process.env.RR_MODELS || path.join(__dirname, '..', '..', 'games', 'redline-rally', 'models'), 'race3d.js');
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
exports.L3 = L3; exports.slow = L3 ? 12 : 1;   // without a graphics chip a picture takes long: patience, not another result
exports.query = 'look=' + (FILM ? 'film' : L3 ? '3d' : 'flat');
exports.url = q => 'file://' + path.join(__dirname, 'redline-rally.html') + '?' + exports.query + (q ? '&' + q : '');
exports.launch = chromium => chromium.launch(Object.assign(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}, L3 ? { args: GL } : {}));
exports.body = () => fs.readFileSync(FILE, 'utf8');
exports.ready = p => p.waitForFunction(() => typeof LOOK3 !== 'undefined' && /ready|flat/.test(LOOK3.state), null, { timeout: 120000 }).then(() => p.evaluate(() => on3())).then(on => { if (on !== L3) throw new Error('wrong look: 3D is ' + on); });
exports.open = async (p, url) => { if (FILM) await p.route('**/models/film3d.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(path.dirname(FILE), 'film3d.js'), 'utf8') })); if (L3) await p.route('**/models/race3d.js', r => r.fulfill({ contentType: 'text/javascript', body: exports.body() })); await p.goto(url); await exports.ready(p); };
exports.all = async jobs => { if (!L3) return Promise.all(jobs.map(f => f())); const out = []; for (const f of jobs) out.push(await f()); return out; };   // 3D: one page after the other
