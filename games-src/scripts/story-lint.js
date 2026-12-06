// Story lint (STORY-BIBLE-STANDARD.md, the starred checklist points). node scripts/story-lint.js <game-dir> [--warn]
// Reads <game-dir>/campaign.json: chapter intro/outro/brief/echo lines and story.opening/acts/ending. Exit 1 on any error.
const fs = require('fs'), path = require('path');
const dir = process.argv[2]; if (!dir) { console.log('usage: node scripts/story-lint.js <game-dir>'); process.exit(2); }
const d = JSON.parse(fs.readFileSync(path.join(dir, 'campaign.json'), 'utf8'));
const BAN = [/\bancient\b/i, /\bwhisper/i, /\becho(es|ing)?\b/i, /shadows? stir/i, /darkness (rises|falls)/i, /\bdestiny\b/i, /\bfate\b/i, /chosen one/i,
  /\bprophec/i, /\brealm\b/i, /\btapestry\b/i, /\btestament\b/i, /beacon of hope/i, /\ba (hundred|thousand) years\b/i, /since time began/i, /little did/i,
  /\bfor now\b/i, /and so it begins/i, /\bevil\b/i, /\bstirs\b/i, /\bwell (held|played|flown|done)\b/i, /\btextbook\b/i];
const NOTBUT = [/\bnot (a |an |the )?\w+,? but\b/i, /\bisn't \w+[,.;] it's\b/i];
const TRIPLET = /\b(\w+), (\w+),? and (\w+)\b/;    // flagged only when all three are abstract nouns from this list
const ABSTRACT = new Set(['blood', 'fire', 'steel', 'hope', 'fear', 'glory', 'honour', 'honor', 'death', 'light', 'darkness', 'shadow', 'doom', 'power', 'magic', 'sorrow', 'faith']);
const RULEW = /\b(dice|cards?|points|VP|tiles?|tokens?|turn \d+)\b/i;
const words = t => t.trim().split(/\s+/).length;
let err = [], warn = [];
const ALLOW = (d.storyAllow || []).concat(['Whisperwood']);   // map names that contain a banned word
function line(at, t, opt) {
  opt = opt || {}; ALLOW.forEach(a => { t = t.split(a).join('Placename'); });
  BAN.forEach(r => { if (r.test(t)) err.push(at + ' banned "' + t.match(r)[0] + '": ' + t); });
  NOTBUT.forEach(r => { if (r.test(t)) err.push(at + ' not-X-but-Y: ' + t); });
  const m = t.match(TRIPLET); if (m && [m[1], m[2], m[3]].every(w => ABSTRACT.has(w.toLowerCase()))) err.push(at + ' abstract triplet: ' + m[0]);
  if (!opt.long && words(t) > 25) err.push(at + ' over 25 words (' + words(t) + '): ' + t);
  if (!opt.long && t.length > 110) err.push(at + ' over 110 chars: ' + t);
  if (!opt.rules && RULEW.test(t)) err.push(at + ' rules word "' + t.match(RULEW)[0] + '" in a story line: ' + t);
}
const ch = d.chapters || [];
ch.forEach(c => {
  const at = c.id;
  (c.intro || []).forEach(l => line(at + ' intro', l.text));
  (c.outro || []).forEach(l => line(at + ' outro', l.text));
  (c.echo || []).forEach(l => { line(at + ' echo', l.text); if (!l.tag || !/^Because /.test(l.tag)) err.push(at + ' echo needs a "Because ..." tag'); if (!ch.some(x => x.choice && x.choice.f === l.f)) err.push(at + ' echo flag ' + l.f + ' has no choice'); });
  if (c.brief == null) err.push(at + ' no brief'); else {
    const goal = c.goal && c.goal.text ? c.goal.text.replace(/\.$/, '') : '\u0000';
    const body = c.brief.split(goal).join('').replace(/\b(by|until) the end of turn \d+/gi, '');
    line(at + ' brief', body, { long: true }); const n = words(c.brief); if (n < 40 || n > 60) err.push(at + ' brief ' + n + ' words (40-60)');
  }
  const ow = (c.outro || []).reduce((s, l) => s + words(l.text), 0); if (ow < 40 || ow > 60) err.push(at + ' outro ' + ow + ' words (40-60)');
  if (!c.sum) err.push(at + ' no sum (journal line)');
  const praise = (c.outro || []).length === 1 && words(c.outro[0].text) < 8; if (praise) err.push(at + ' outro is a one-line pat on the back');
});
const st = d.story || {}; if (!st.hook) err.push('no story.hook'); else if (words(st.hook) > 20) err.push('hook over 20 words');
[].concat(st.opening || [], ...Object.values(st.acts || {}), st.ending || []).forEach((l, i) => line('story scene ' + i, l.text));
if ((st.opening || []).length !== 6) warn.push('opening has ' + (st.opening || []).length + ' beats (target 6)');
const choices = ch.filter(c => c.choice).length;
const speakers = {}; ch.forEach(c => (c.intro || []).concat(c.outro || []).forEach(l => speakers[l.who] = (speakers[l.who] || 0) + 1));
warn.forEach(w => console.log('warn ' + w)); err.forEach(e => console.log('ERR  ' + e));
console.log((err.length ? 'story-lint FAIL ' + err.length : 'story-lint OK') + ': ' + ch.length + ' chapters, ' + choices + ' choices, speakers ' + JSON.stringify(speakers));
process.exit(err.length ? 1 : 0);
