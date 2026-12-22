// The words of the journey: node journey-words-test.js   every stop has its lines, everybody who speaks or acts stands on the stage, every thing and place is drawn, no line is too long
const S = require('./journey-story.json'), CH = require('./campaign.json').chapters, F = require('./game/src/figures.js'), fs = require('fs'), back = fs.readFileSync(__dirname + '/game/src/backdrops.js', 'utf8'); let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
function run(id, bg, cast, lines) {
  const on = {}; cast.split(/\s+/).forEach(t => on[t.split('@')[0]] = 1); ok(new RegExp('^    ' + bg + ': function', 'm').test(back), id + ': no backdrop ' + bg);
  lines.forEach(l => {
    const m = /^(\w+)(?:\((oh|sad|cross|sly|flat)\))?: ([^|]*?)(?: \| (.*))?$/.exec(l); if (!m) return ok(false, id + ': not a line: ' + l);
    ok(m[3].length <= 100, id + ': ' + m[3].length + ' letters: ' + m[3]); const leaving = [];
    (m[4] || '').split(/\s+/).filter(Boolean).forEach(t => {
      let a; if (a = /^\*([a-z]+?)\d*$/.exec(t)) return ok(F.thing(a[1]), id + ': no thing ' + a[1]);
      if (a = /^\+(\w+)@\d+$/.exec(t)) { on[a[1]] = 1; return ok(F.WHO[a[1]], id + ': no figure ' + a[1]); }
      if (a = /^-(\w+)[<>]?$/.exec(t)) { ok(on[a[1]], id + ': goes but is not there: ' + t); return leaving.push(a[1]); }
      a = /^~?(\w+)(?:@\d+|!(\w+)|>(\w*)|<)?$/.exec(t); ok(a && on[a[1]], id + ': acts but is not there: ' + t); if (a && a[3]) ok(F.thing(a[3]), id + ': no thing ' + a[3]);
      if (a && a[2]) ok(/^(wave|point|cheer|shrug|jump|nod|shake|laugh|bow|stitch|sulk|hips|hide|fall|hug|flap)$/.test(a[2]), id + ': no move ' + a[2]);
    });
    leaving.forEach(w => { if (w !== m[1]) delete on[w]; }); ok(on[m[1]] && S.cast[m[1]], id + ': speaks but is not there: ' + m[1]); leaving.forEach(w => delete on[w]);
  });
}
for (const k in S.scenes) run(k, S.scenes[k].bg, S.scenes[k].cast, S.scenes[k].lines);
CH.forEach(c => {
  const s = S.stops[c.id]; if (!s) return ok(false, 'no words for ' + c.id); const cast = s.cast || (s.foe === 'dag' || s.foe === 'sumi' ? 'dag@20 you@50 sumi@80' : 'dag@14 you@37 sumi@59 ' + s.foe + '@84');
  ok(s.foe === c.opponent.cast || s.foe === 'radio' && c.opponent.cast === 'brack', c.id + ': another person on the card than on the stage'); ok(s.before.length >= 2 && s.before.length <= 4 && s.won.length >= 1 && s.won.length <= 2 && s.close && s.big && s.lost, c.id + ': 2 to 4 lines before, 1 or 2 after, close, big, lost');
  run(c.id + ' before', s.bg, cast, s.before); run(c.id + ' won', s.bg, cast, s.won); for (const k of ['close', 'big']) run(c.id + ' ' + k, s.bg, cast, [s[k]].concat(s.won.slice(1))); run(c.id + ' lost', s.bg, cast, [s.lost]);
});
ok(Object.keys(S.stops).join() === CH.map(c => c.id).join(), 'the same stops in the same order as campaign.json'); ok(CH.every((c, i) => c.setup.mission === i + 1), 'stop n is dive n'); ok(fs.statSync(__dirname + '/journey-story.json').size < 60000, 'story under 60 KB');
console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n + ' story checks'); process.exit(bad ? 1 : 0);
