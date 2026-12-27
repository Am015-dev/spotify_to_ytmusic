// ?look=3d: every thing look.js can draw has a solid body in props3d.js, every figure of the game has its cut line in crew3d.js, and without ?look=3d nothing is fetched. node test/dungeon3d.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), S = __dirname + '/../src/', rd = f => fs.readFileSync(S + f, 'utf8');
const keys = (src, from) => { const i = src.indexOf(from), j = src.indexOf('\n  };', i) + 1 || src.length; return [...src.slice(i, j).matchAll(/^ {2,4}(\w+): function|\}, (\w+): function \((?:x|k)/gm)].map(m => m[1] || m[2]); };
const look = rd('look.js'), props = rd('props3d.js'), bodies = new Set([...props.slice(props.indexOf('var MODEL')).matchAll(/(?:^|, )\s*(\w+): function \(k/gm)].map(m => m[1]));
const things = keys(look, '  var T = {').filter(t => !['plank', 'fan'].includes(t)); assert(things.length > 30, 'things found: ' + things.length);
assert.deepStrictEqual(things.filter(t => !bodies.has(t)), [], 'things without a body');
const cuts = rd('crew3d.js').match(/CUTN = '([^']+)'/)[1].split(' '), tiles = new Set(['data.js', 'foes.js', 'heroes2.js'].flatMap(f => [...rd(f).matchAll(/tile: 'dk:([\w-]+)'/g)].map(m => m[1])));
assert.deepStrictEqual([...tiles].filter(t => !cuts.includes(t)), [], 'figures without a cut line');
let asked = 0; const box = q => ({ location: { search: q }, URLSearchParams, document: { createElement: () => { asked++; return { getContext: () => null }; }, head: { appendChild: () => { asked += 100; } } } });
vm.runInNewContext(rd('stage3d.js'), box('')); assert.strictEqual(asked, 0, 'without ?look=3d the page touches nothing'); vm.runInNewContext(rd('stage3d.js'), box('?look=3d')); assert(asked < 100, 'without WebGL nothing is fetched');
console.log('dungeon3d ok:', things.length, 'things,', tiles.size, 'figures');
