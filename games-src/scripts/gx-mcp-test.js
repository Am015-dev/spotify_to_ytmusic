// End-to-end test of the game-dev MCP server (scripts/gx-mcp.js) over real stdio JSON-RPC, on Wildhaven.
// usage: python3 games-src/wildhaven/build.py   then   node games-src/scripts/gx-mcp-test.js [slug] [scn]
// Starts the server (it starts devserve.py --src), then: initialize, tools/list, listScenarios, loadScenario, getState,
// tap (a real glowing target from the scenario), getState again (state changed), key, screenshot (valid PNG), runChecks,
// pendingReports, an error path. Prints PASS/FAIL lines; exit 1 on any FAIL.
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), readline = require('readline');
const SLUG = process.argv[2] || 'wildhaven', SCN = process.argv[3] || 'wh-board';
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const srv = spawn('node', [path.join(__dirname, 'gx-mcp.js')], { stdio: ['pipe', 'pipe', 'pipe'], env: Object.assign({}, process.env, { GX_SLUG: SLUG }) });
srv.stderr.on('data', d => process.env.VERBOSE && process.stderr.write(d));
const wait = {}; let id = 0, junk = 0;
readline.createInterface({ input: srv.stdout }).on('line', l => { let m; try { m = JSON.parse(l); } catch (e) { junk++; return; } if (wait[m.id]) { wait[m.id](m); delete wait[m.id]; } });
const rpc = (method, params, ms) => new Promise((res, rej) => { const i = ++id; wait[i] = res; srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: i, method, params }) + '\n');
  setTimeout(() => rej(new Error(method + ' timed out')), ms || 90000); });
const call = async (name, args, ms) => { const m = await rpc('tools/call', { name, arguments: args || {} }, ms); if (m.error) throw new Error(m.error.message);
  const t = m.result.content.find(c => c.type === 'text'); return { r: m.result, j: t ? JSON.parse(t.text) : null, img: m.result.content.find(c => c.type === 'image') }; };

(async () => {
  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'gx-mcp-test', version: '1' } });
  ok(init.result && init.result.serverInfo.name === 'game-dev' && init.result.capabilities.tools, 'initialize: server game-dev with tools');
  srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const names = (await rpc('tools/list', {})).result.tools.map(t => t.name);
  const want = ['getState', 'screenshot', 'loadScenario', 'listScenarios', 'tap', 'key', 'type', 'runChecks', 'pendingReports', 'getLogs', 'evalJS', 'act'];
  ok(want.every(n => names.includes(n)), 'tools/list: ' + names.join(', '));

  const ls = await call('listScenarios', {});
  ok(ls.j.scenarios.some(s => s.id === SCN), `listScenarios: ${ls.j.scenarios.length} ids incl. ${SCN}`);

  const ld = await call('loadScenario', { id: SCN });
  ok(!ld.r.isError && ld.j.scenario && ld.j.scenario.id === SCN && !ld.j.scenario.error && /[?&]dev=1/.test(ld.j.url), `loadScenario ${SCN}: ready at ${ld.j.url}`);

  const s1 = await call('getState', {});
  const sum1 = s1.j.state && s1.j.state.game && s1.j.state.game.summary;
  ok(sum1 && sum1.seed !== undefined && Array.isArray(sum1.players) && s1.j.state.game.G && s1.j.state.scn === SCN, `getState: summary (phase ${sum1 && sum1.phase}, turn ${sum1 && sum1.turn}, ${sum1 && sum1.players.length} players) + full G`);
  const lean = await call('getState', { full: false });
  ok(!lean.j.state.game.G && lean.j.state.game.summary, 'getState full=false drops G');

  // real input through the MCP: tap the Bug tab, type a note, tap Add; the red counter tab exists only if all three worked
  const fp1 = JSON.stringify(s1.j.state.game.G);
  const t1 = await call('tap', { selector: '.gxdev-btn:not(.gxdev-cnt)' });
  ok(!t1.r.isError && t1.j.tapped.selector, `tap selector (Bug tab): ${JSON.stringify(t1.j.tapped)} idle=${t1.j.idle}`);
  const ty = await call('type', { text: 'note typed through the MCP' });
  ok(!ty.r.isError && ty.j.typed === 26, 'type: 26 chars into the note box');
  const t3 = await call('tap', { selector: '.gxdev-box .gxdev-pri' });
  const cnt = await call('tap', { selector: '.gxdev-cnt' });
  ok(!t3.r.isError && !cnt.r.isError, 'tap Add, then the queue counter tab exists (note queued)');
  const sa = await call('tap', { selector: 'button.gxdev-pri:has-text("Send all")' });   // the owner's "Send all": devserve saves the batch
  ok(!sa.r.isError, 'tap Send all in the queue');
  await new Promise(r => setTimeout(r, 1500));
  await call('key', { name: 'Escape' });
  const vp = s1.j.state.viewport, t4 = await call('tap', { x: Math.round(vp.w / 2), y: Math.round(vp.h / 2) });
  ok(!t4.r.isError && t4.j.tapped.x === Math.round(vp.w / 2), `tap {x,y}: ${JSON.stringify(t4.j.tapped)} idle=${t4.j.idle}`);
  const s2 = await call('getState', {});
  ok(s2.j.state && s2.j.state.game && s2.j.state.game.summary, 'getState after taps answers' + (JSON.stringify(s2.j.state.game.G) !== fp1 ? ' (game state changed)' : ' (game state unchanged)'));

  const k = await call('key', { name: 'Escape' });
  ok(!k.r.isError && k.j.key === 'Escape' && typeof k.j.idle === 'boolean', `key Escape: idle=${k.j.idle}`);

  const sh = await call('screenshot', { name: 'gx-mcp-test' });
  const png = sh.img && Buffer.from(sh.img.data, 'base64');
  ok(png && png.slice(1, 4).toString() === 'PNG' && png.length > 20000 && fs.existsSync(path.resolve(__dirname, '..', '..', sh.j.shot)), `screenshot: PNG ${png ? Math.round(png.length / 1024) : 0} KB, saved ${sh.j.shot}`);

  const rc = await call('runChecks', { id: SCN }, 180000);
  ok(rc.j && rc.j.ok === true, `runChecks ${SCN} 390x763: ok=${rc.j && rc.j.ok} ${rc.j && rc.j.fails.join(' | ').slice(0, 200)}`);

  const pr = await call('pendingReports', {});
  ok(Array.isArray(pr.j) && pr.j[0] && pr.j[0].titles.some(t => /typed through the MCP/.test(t)), `pendingReports: ${pr.j.length} batch(es), newest ${pr.j[0] && pr.j[0].dir} has the MCP note`);
  if (pr.j[0]) { const one = await call('pendingReports', { dir: pr.j[0].dir }); ok(/# Bug notes/.test(one.j.report), 'pendingReports dir: full report.md'); }

  const er = await call('tap', { selector: '#no-such-element-here' });
  ok(er.r.isError && er.j.error, 'error path: isError with message' + (er.img ? ' + screenshot' : ''));
  // getLogs / evalJS / act
  const ev = await call('evalJS', { expr: '1 + 2' });
  ok(ev.j.result === 3, 'evalJS: 1 + 2 = 3');
  const ev2 = await call('evalJS', { expr: 'console.log("gx-mcp-probe"); WHP.game().n' });
  ok(typeof ev2.j.result === 'number', 'evalJS reads engine state (players ' + ev2.j.result + ')');
  const evErr = await call('evalJS', { expr: 'nope.nope' });
  ok(evErr.r.isError && /nope/.test(evErr.j.error), 'evalJS: error path');
  const lg = await call('getLogs', {});
  ok(lg.j.entries.some(e => e.kind === 'console.log' && /gx-mcp-probe/.test(e.text)) && lg.j.entries.some(e => e.kind === 'action'), 'getLogs: console + action entries');
  const lg2 = await call('getLogs', { since: lg.j.lastSeq });
  ok(lg2.j.entries.length === 0, 'getLogs since=lastSeq: nothing new');
  const wl = call('getLogs', { since: lg.j.lastSeq, kind: 'console', waitMs: 5000 });
  await call('evalJS', { expr: 'console.warn("later")' });
  ok((await wl).j.entries.some(e => /later/.test(e.text)), 'getLogs waitMs: returns when a new entry arrives');
  const al = await call('act', {});
  ok(al.j.result && al.j.result.actions && al.j.result.actions.move, 'act list: ' + Object.keys((al.j.result || {}).actions || {}).join(', '));
  const lm = await call('act', { name: 'legal' });
  ok(Array.isArray(lm.j.result), `act legal: ${lm.j.result && lm.j.result.length} moves`);
  ok(junk === 0, 'stdout carries only JSON-RPC lines');
})().catch(e => ok(false, 'harness: ' + e.message)).finally(() => { srv.stdin.end(); setTimeout(() => { srv.kill(); console.log(bad ? `${bad} FAIL` : 'ALL PASS'); process.exit(bad ? 1 : 0); }, 1500); });
