// box-play.js: plays one Quick game of Sunglaze to its end by real taps in Chromium and checks the page against the engine.
// usage: node box-play.js '<ex json>' <width>x<height> [shots dir] [np]
// Phone sizes (width < 900) use touch taps; wide sizes use mouse clicks. The page is served from sunglaze.html next to this file.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { turbo, budget } = require('../../scripts/turbo.js');

const [exArg = '{}', sizeArg = '402x724', shotsDir = '', npArg = '4'] = process.argv.slice(2);
const ex = JSON.parse(exArg);
const np = +npArg || 4;
const [W, H] = sizeArg.split('x').map(Number);
const phone = W < 900;
const GAME = path.join(__dirname, 'sunglaze.html');
const ASSETS = path.resolve(__dirname, '../../../games/sunglaze');
const MIME = {
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.json': 'application/json',
};

const fails = [];
const errors = [];
let moves0 = 0;
let helped = 0;
let rounds = 0;
let shotN = 0;
const seenAsk = new Set();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name) {
  if (!shotsDir) return;
  fs.mkdirSync(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, name + '.png') });
}

async function state(page) {
  return page.evaluate(() => ({
    over: !!G.over,
    cur: sideToAct(),
    busy: !!BF.busy,
    q: BF.q.length,
    logN: G.logN,
    round: G.round,
  }));
}

// poll the page every 30 ms (real time) until it is seat 0's turn and idle, or the game is over
async function settled(page, timeoutMs = 60000) {
  const t0 = Date.now();
  for (;;) {
    const s = await state(page);
    const idle = !s.busy && s.q === 0;
    if (idle && (s.over || s.cur === 0)) return s;
    if (Date.now() - t0 > timeoutMs) return null;
    await sleep(30);
  }
}

async function waitLog(page, before, ms = 8000) {
  const t0 = Date.now();
  for (;;) {
    const n = await page.evaluate(() => G.logN);
    if (n !== before) return true;
    if (Date.now() - t0 > ms) return false;
    await sleep(30);
  }
}

async function geo(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const t = document.elementFromPoint(x, y);
    return { x, y, ok: !!t && (el.contains(t) || !!t.closest('#bf')), pressed: el.getAttribute('aria-pressed') };
  }, sel);
}

async function tapAt(page, x, y) {
  if (phone) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

// the key of the first tile of colour m.c on that kiln (or the middle when src < 0)
function tileSelector(m) {
  const arr = m.src < 0 ? G.ctr : G.fac[m.src];
  const k = arr ? arr.indexOf(m.c) : -1;
  if (k < 0) return null;
  return '[data-k="' + (m.src < 0 ? 'c' : 'f' + m.src) + '_' + k + '"]';
}

// play m by taps; returns the list of problems found while tapping (empty if all targets were there)
async function tapMove(page, m, before) {
  const problems = [];
  const tap = async (sel, what) => {
    const g = await geo(page, sel);
    if (!g) {
      problems.push(what + ' not drawn (' + sel + ')');
      return false;
    }
    if (!g.ok) problems.push(what + ' centre is covered by something else');
    await tapAt(page, g.x, g.y);
    return true;
  };
  if (m.act === 'take') {
    const sel = await page.evaluate(tileSelector, m);
    if (!sel || !(await tap(sel, 'tile'))) {
      problems.push('no tile of colour ' + m.c + ' on kiln ' + m.src);
      return problems;
    }
    const pz = await geo(page, '[data-bf="prism"]');
    if (pz && pz.pressed !== String(!!m.j)) await tapAt(page, pz.x, pz.y);
    const now = await page.evaluate(() => G.logN);
    if (now === before) {
      await tap(m.line < 5 ? '[data-bfrow="' + m.line + '"] .bf-rack' : '[data-bfrow="5"]', 'rack ' + m.line);
    }
  } else if (m.act === 'share') {
    await tap('[data-bfsrc="' + m.to + '"]', 'kiln ' + m.to);
  } else if (m.act === 'wall') {
    if (m.x2) {
      const ok = await tap('[data-bf="dbl"]', 'x2 control');
      if (!ok) problems.push('x2 asked but the page has no [data-bf="dbl"] control');
    }
    await tap('[data-bfcell="' + m.r + ',' + m.c + '"]', 'wall cell ' + m.r + ',' + m.c);
  } else {
    problems.push('unknown act ' + m.act);
  }
  return problems;
}

function describe(m) {
  if (m.act === 'take') return `take ${m.c} from ${m.src < 0 ? 'middle' : 'kiln ' + m.src} to line ${m.line + 1}${m.j ? ' +prism' : ''}`;
  if (m.act === 'share') return `share to kiln ${m.to}`;
  if (m.act === 'wall') return `wall row ${m.r + 1} col ${m.c + 1}${m.x2 ? ' x2' : ''}`;
  return JSON.stringify(m);
}

async function checks(page, tag) {
  const c = await page.evaluate(() => {
    const inv = checkInvariants().slice();
    const kil = G.fac.map((a, i) => ({
      i,
      want: a.length,
      got: document.querySelectorAll('.bf-k[data-bfsrc="' + i + '"] .bf-t').length,
    })).filter((x) => x.want !== x.got);
    const sc = document.querySelector('[data-bfsc="0"]');
    return { inv, kil, score: sc ? Number(sc.textContent) : null, want: G.pl[0].score };
  });
  for (const e of c.inv) fails.push(`${tag} invariant: ${e}`);
  for (const k of c.kil) fails.push(`${tag} kiln ${k.i}: ${k.got} tiles drawn, engine has ${k.want}`);
  if (c.score === null) fails.push(`${tag} score chip [data-bfsc="0"] not found`);
  else if (c.score !== c.want) fails.push(`${tag} score shown ${c.score}, engine ${c.want}`);
}

(async () => {
  if (!fs.existsSync(GAME)) {
    console.log(`FAIL ex=${exArg} size=${sizeArg} build missing: ${GAME}`);
    process.exit(1);
  }
  const HTML = fs.readFileSync(GAME);
  const stopBudget = budget(110000, 'box-play');
  const browser = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  let status = 'FAIL';
  try {
    const ctx = await browser.newContext({
      viewport: { width: W, height: H },
      deviceScaleFactor: 1,
      isMobile: phone,
      hasTouch: phone,
    });
    await turbo(ctx);
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem('sgz_offer', '1');
        localStorage.setItem('sgz_guided', '1');
      } catch (e) {}
    });
    await ctx.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.hostname !== 'gns.test') return route.abort();
      if (u.pathname === '/') {
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
      }
      if (/^\/(media|models|music)\//.test(u.pathname)) {
        const f = path.join(ASSETS, decodeURIComponent(u.pathname));
        if (f.startsWith(ASSETS + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()) {
          return route.fulfill({
            status: 200,
            contentType: MIME[path.extname(f).toLowerCase()] || 'application/octet-stream',
            body: fs.readFileSync(f),
          });
        }
      }
      return route.abort();
    });

    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('pageerror: ' + ((e && e.message) || e)));
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const t = msg.text();
      if (/net::|Failed to load|favicon/.test(t)) return;
      errors.push('console: ' + t.slice(0, 200));
    });

    await page.goto('https://gns.test/', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof beginGame === 'function', null, { polling: 30, timeout: 20000 });
    await page.evaluate(
      (a) => {
        GXH.setEnabled(false);
        UI.coach = false;
        UI.setup.np = a.np;
        UI.setup.seats = ['human', 'ai', 'ai', 'ai'];
        UI.setup.lv = UI.setup.lv.map(() => 'easy');
        Object.assign(UI.setup.ex, a.ex);
        UI.modal = null;
        setSeed(5);
        beginGame();
        UI.modal = null;
        refresh();
      },
      { ex, np }
    );

    let s = await settled(page);
    if (!s) {
      fails.push('timed out before the first turn');
    } else {
      await shot(page, 'start');
      let midShot = false;
      let guard = 0;
      while (s && !s.over) {
        if (++guard > 400) {
          fails.push('more than 400 moves: stopped');
          break;
        }
        await checks(page, `round ${s.round}`);
        if (!midShot && s.round >= 2) {
          midShot = true;
          await shot(page, 'middle');
        }
        const m = await page.evaluate(() => aiMove(0));
        if (!m) {
          fails.push(`no move for seat 0 in round ${s.round}`);
          break;
        }
        const askKey = m.act === 'wall' && m.x2 ? 'x2' : m.act;
        if (!seenAsk.has(askKey)) {
          seenAsk.add(askKey);
          await shot(page, 'ask-' + askKey);
        }
        const before = s.logN;
        const chipWanted = m.act === 'wall' && m.x2;
        const problems = await tapMove(page, m, before);
        for (const p of problems) fails.push(`${describe(m)}: ${p}`);
        let registered = await waitLog(page, before);
        if (!registered) {
          const name = 'fail-' + ++shotN;
          await shot(page, name);
          fails.push(`${describe(m)} did not register by taps (screenshot ${name}); played with performMove`);
          const r = await page.evaluate((mv) => performMove(mv, 0), m);
          helped++;
          if (!r || !r.success) fails.push(`performMove refused ${describe(m)}: ${JSON.stringify(r)}`);
        } else if (chipWanted) {
          const chip = await page.evaluate(() => G.pl[0].chip);
          if (chip == null) fails.push(`${describe(m)}: x2 was not applied`);
        }
        moves0++;
        s = await settled(page);
        if (!s) {
          fails.push(`timed out waiting for the next turn after ${describe(m)}`);
          break;
        }
      }
      if (s && s.over) {
        rounds = s.round;
        await checks(page, 'end');
        await shot(page, 'end');
      } else if (s) {
        fails.push('game did not reach the end');
      }
    }
    if (!rounds) rounds = await page.evaluate(() => G.round).catch(() => 0);
    stopBudget();
    const all = fails.concat(errors);
    for (const line of all.slice(0, 12)) console.log('FAIL: ' + line);
    status = all.length ? 'FAIL' : 'PASS';
    console.log(
      `${status} ex=${exArg} size=${sizeArg} rounds=${rounds} moves0=${moves0} help=${helped} errors=${errors.length}`
    );
  } catch (e) {
    console.log('FAIL: ' + ((e && e.message) || e));
    console.log(`FAIL ex=${exArg} size=${sizeArg} rounds=${rounds} moves0=${moves0} help=${helped} errors=${errors.length}`);
    status = 'FAIL';
  } finally {
    await browser.close();
  }
  process.exit(status === 'PASS' ? 0 : 1);
})();
