// Balance tuner: per chapter, extra Court (+) or Empire (-) figures until the balanced bot wins inside the band; writes PE.BAL into src/pe-rules.js
var fs = require('fs'), P = __dirname + '/src/pe-rules.js', PE = require(P), G = +process.argv[2] || 120;
function rate(n) { var w = 0; for (var g = 0; g < G; g++) if (PE.playOut(n, { seed: 7000 * n + g }).win === 'E') w++; return w / G; }
var bal = [];
var A = +process.argv[3] || 1, Z = +process.argv[4] || PE.NCH; bal = PE.BAL.slice();
for (var n = A; n <= Z; n++) {
  var lo = n <= 3 ? 0.7 : 0.5, hi = n <= 3 ? 0.84 : 0.78, b = PE.BAL[n - 1] || 0, r;
  for (var it = 0; it < 8; it++) { PE.BAL[n - 1] = b; r = rate(n); if (r > hi && b < 9) b++; else if (r < lo && b > -3) b--; else break; }
  PE.BAL[n - 1] = b; bal[n - 1] = b; console.log(n, PE.chapter(n).twist, b, Math.round(r * 100));
}
var src = fs.readFileSync(P, 'utf8').replace(/PE\.BAL = \[[^\]]*\];/, 'PE.BAL = [' + bal.join(',') + '];');
fs.writeFileSync(P, src);
