// ?look=3d: every thing look.js can draw has a solid body in props3d.js, every figure of the game has its cut line in crew3d.js, and without ?look=3d nothing is fetched. node test/dungeon3d.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), S = __dirname + '/../src/', rd = f => fs.readFileSync(S + f, 'utf8');
const keys = (src, from) => { const i = src.indexOf(from), j = src.indexOf('\n  };', i) + 1 || src.length; return [...src.slice(i, j).matchAll(/^ {2,4}(\w+): function|\}, (\w+): function \((?:x|k)/gm)].map(m => m[1] || m[2]); };
const look = rd('look.js'), props = rd('props3d.js'), bodies = new Set([...props.slice(props.indexOf('var MODEL')).matchAll(/(?:^|, )\s*(\w+): function \(k/gm)].map(m => m[1]));
const things = keys(look, '  var T = {').filter(t => !['plank', 'fan'].includes(t)); assert(things.length > 30, 'things found: ' + things.length);
assert.deepStrictEqual(things.filter(t => !bodies.has(t)), [], 'things without a body');
const cuts = rd('crew3d.js').match(/CUTN = '([^']+)'/)[1].split(' '), tiles = new Set(['data.js', 'foes.js', 'heroes2.js'].flatMap(f => [...rd(f).matchAll(/tile: 'dk:([\w-]+)'/g)].map(m => m[1])));
assert.deepStrictEqual([...tiles].filter(t => !cuts.includes(t)), [], 'figures without a cut line');
let asked = 0; const shell = fs.readFileSync(__dirname + '/../../shell/gx-look3d.js', 'utf8');
const box = q => ({ location: { search: q }, URLSearchParams, localStorage: { getItem: () => null, setItem: () => { } }, innerWidth: 1366, innerHeight: 724, addEventListener: () => { }, Date, performance, setTimeout: () => 0, document: { readyState: 'loading', addEventListener: () => { }, createElement: () => { asked++; return { getContext: () => null }; }, head: { appendChild: () => { asked += 100; } } } });
const sb = box('?look=flat'); sb.window = sb; vm.runInNewContext(shell + '\n' + rd('stage3d.js'), sb); assert.strictEqual(sb.GXL3.state, 'flat', '?look=flat is flat'); assert.strictEqual(asked, 0, '?look=flat fetches nothing');
console.log('dungeon3d ok:', things.length, 'things,', tiles.size, 'figures');
