// compares the solo cards with content/solo-forge.json
const fs=require('fs'),path=require('path'),assert=require('assert');
const c=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/solo-forge.json'))),s=fs.readFileSync(path.join(__dirname,'src/solo-data.js'),'utf8');
const g={};for(const m of s.matchAll(/G2\((\d+),\['[^']*',(-?\d+),[\s\S]*?\],\['[^']*',(-?\d+),/g))g[m[1]]=[+m[2],+m[3]];
assert.deepStrictEqual(Object.keys(g).map(n=>g[n][0]),c.forge_easier_arrows.map(v=>0-v));
assert.deepStrictEqual(Object.keys(g).map(n=>g[n][1]),c.forge_harder_arrows);
assert.deepStrictEqual([...s.matchAll(/^T\((\d+),'[^']*',(\d+),/gm)].map(m=>+m[2]),c.threat_fog_marks);
console.log('PASS forge-test: 30 difficulty cards and 24 threat cards as printed');
