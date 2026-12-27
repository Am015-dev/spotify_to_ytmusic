// Newcomer report rows 1, 2, 7: the lesson coach names the next real touch, speaks after "Next lesson", and gives the true reason.
//   node games-src/wildhaven/tests/newcomer-lessons.js
const { both, check, done } = require('./newcomer-kit.js');
const say = p => p.evaluate(() => WHL.say());
async function tapRinged(p) { const at = await p.evaluate(() => { const e = WHL.el(); if (!e) return null; const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); if (at) await p.mouse.click(at[0], at[1]); await p.waitForTimeout(700); return !!at; }
const start = (p, id) => p.evaluate(id => { document.querySelector('#wh-title').hidden = true; WHL.play(id); }, id);
both(async (p, v) => {
  // row 1: follow the coach literally; the wombat must move in without going round in circles
  await p.evaluate(() => { window.WH_TURBO = 1; }); await start(p, 'l1'); await p.waitForTimeout(600);
  const heard = []; let n = 0;
  for (; n < 16; n++) {
    if (await p.evaluate(() => !WHL.cur() || WHP.game().pl[0].zoo.length > 0)) break;
    heard.push(await say(p));
    if (!(await tapRinged(p))) await p.waitForTimeout(600);
  }
  check(v + ' lesson 1: the wombat moves in by following the words', await p.evaluate(() => WHP.game().pl[0].zoo.length > 0), heard.slice(-4).join(' | '));
  // row 2: leave a lesson while the rival is about to start, then the next lesson must speak at once
  await p.evaluate(() => { window.WH_TURBO = 0; }); await start(p, 'l2'); await p.waitForTimeout(500);
  await p.evaluate(() => { const G = WHP.game(); WHP.act(WH.legal(G).filter(m => m.t === 'act' && m.a === 'build')[0]); WHP.act(WH.legal(G).filter(m => m.t === 'build' && m.b === 'enc3')[0] || WH.legal(G)[0]); });
  const pre = await p.evaluate(() => WHP.state().aiPre);
  await start(p, 'l4'); await p.waitForTimeout(900);
  const st = await p.evaluate(() => ({ pre: WHP.state().aiPre, say: WHL.say() }));
  check(v + ' next lesson: the coach speaks', pre && !st.pre && !!st.say, JSON.stringify({ was: pre, now: st }));
  // row 7: lesson 3 opens with the true reason
  await p.evaluate(() => { window.WH_TURBO = 1; }); await start(p, 'l3'); await p.waitForTimeout(600);
  const s3 = await say(p);
  check(v + ' lesson 3: says Animals is too weak', /strength 1/i.test(s3) && !/Nothing to house/i.test(s3), s3);
}).then(done);
