// The second tile look: one pattern for blue and for red, swapped in and out; nothing else changes.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},document:{querySelector:()=>null},PRISM:5};vm.createContext(sb);
vm.runInContext(fs.readFileSync(__dirname+'/../src/art.js','utf8'),sb);
const r=s=>vm.runInContext(s,sb),snap=()=>r('MOTIF.map(m=>JSON.stringify(m))');
const a=snap();r('sgSetLook(true)');const b=snap();
assert.strictEqual(String([0,1,2,3,4,5].filter(k=>a[k]!==b[k])),'0,2');
assert.strictEqual(String(r('Object.keys(LOOK2)')),'0,2');
r('sgSetLook(false)');assert.strictEqual(String(snap()),String(a));
assert.strictEqual(require('../../content/x6.json').seen.length,2);
console.log('look ok');
