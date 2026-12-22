// The words of the journey: node journey-words-test.js   every stop has its lines, everybody who speaks or acts stands on the stage, every thing and place is drawn, no line is too long
var S = require('./journey-story.json'), CH = require('./campaign.json').chapters, F = require('./src/figures.js'), fs = require('fs'), bad = 0, n = 0;
var back = fs.readFileSync(__dirname + '/src/backdrops.js', 'utf8');
function ok(c, m) { n++; if (!c) { bad++; console.log('FAIL ' + m); } }
function run(id, bg, cast, lines) {
  var on = {}; cast.split(/\s+/).forEach(function (t) { on[t.split('@')[0]] = 1; }); ok(new RegExp('^    ' + bg + ': function', 'm').test(back), id + ': no backdrop ' + bg);
  lines.forEach(function (l) {
    var m = /^(\w+)(?:\((oh|sad|cross|sly|flat)\))?: ([^|]*?)(?: \| (.*))?$/.exec(l); if (!m) return ok(false, id + ': not a line: ' + l);
    ok(m[3].length <= 100, id + ': ' + m[3].length + ' letters: ' + m[3]);
    var leaving = []; (m[4] || '').split(/\s+/).filter(Boolean).forEach(function (t) {
      var a = /^\+(\w+)@\d+$/.exec(t); if (a) { on[a[1]] = 1; ok(F.WHO[a[1]], id + ': no figure ' + a[1]); return; }
      if (a = /^-(\w+)[<>]?$/.exec(t)) { ok(on[a[1]], id + ': goes but is not there: ' + t); leaving.push(a[1]); return; }
      a = /^~?(\w+)(?:@\d+|!(\w+)|>(\w*)|<)?$/.exec(t); ok(a && on[a[1]], id + ': acts but is not there: ' + t); if (a && a[3]) ok(F.thing(a[3]), id + ': no thing ' + a[3]);
      if (a && a[2]) ok(/^(wave|point|cheer|shrug|jump|nod|shake|laugh|bow|stitch|sulk|hips|hide|fall|hug|flap)$/.test(a[2]), id + ': no move ' + a[2]);
    });
    ok(on[m[1]] && S.cast[m[1]], id + ': speaks but is not there: ' + m[1]); leaving.forEach(function (w) { delete on[w]; });
  });
}
Object.keys(S.scenes).forEach(function (k) { run(k, S.scenes[k].bg, S.scenes[k].cast, S.scenes[k].lines); });
CH.forEach(function (c) {
  var s = S.stops[c.id]; if (!s) return ok(false, 'no words for ' + c.id); var cast = s.cast || (s.foe === 'ione' ? 'you@24 ione@78' : 'you@22 ione@48 ' + s.foe + '@78');
  ok(s.foe === c.opponent.cast, c.id + ': the rival of the words is not the rival of the stop'); ok(s.before.length >= 2 && s.before.length <= 4 && s.won.length >= 1 && s.won.length <= 2 && s.close && s.big && s.lost, c.id + ': 2 to 4 lines before, 1 or 2 after, close, big, lost');
  run(c.id + ' before', s.bg, cast, s.before); run(c.id + ' won', s.bg, cast, s.won); ['close', 'big', 'lost'].forEach(function (k) { run(c.id + ' ' + k, s.bg, cast, [s[k]]); });
});
ok(Object.keys(S.stops).length === CH.length, 'as many stops as in campaign.json'); ok(fs.statSync(__dirname + '/journey-story.json').size < 60000, 'story under 60 KB');
console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n + ' story checks'); process.exit(bad ? 1 : 0);
