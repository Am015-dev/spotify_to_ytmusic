// Phone Edition bot sims: win rate per chapter for the 3 Empire strategies vs the chapter's Court AI. node pe-sim.js [games] [from] [to]
var PE = require('./src/pe-rules.js');
var N = +process.argv[2] || 200, A = +process.argv[3] || 1, B = +process.argv[4] || 20, out = [];
if (!process.env.Q) console.log('adj', JSON.stringify(PE.BOARD.adj));
for (var n = A; n <= B; n++) {
  var row = { n: n, tw: PE.chapter(n).twist };
  (process.env.ST ? process.env.ST.split(',') : ['balanced', 'relic', 'war']).forEach(function (st) {
    var w = 0, r = 0, why = {};
    for (var g = 0; g < N; g++) { var s = PE.playOut(n, { seed: 1000 * n + g, strat: st }); if (s.win === 'E') w++; r += s.round; why[s.why] = (why[s.why] || 0) + 1; }
    row[st] = Math.round(100 * w / N); if (st === 'balanced') { row.rounds = +(r / N).toFixed(1); row.why = why; }
  });
  out.push(row); console.log(JSON.stringify(row));
}
module.exports = out;
