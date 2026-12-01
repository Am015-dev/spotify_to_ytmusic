// Wickdeep story (original writing): one campaign with a villain, a recurring cast and two choices that change later scenarios.
// Scenario lines live in scen.js as 'Speaker: words' (intro, outro, lines.door, lines.boss); this file turns them into the beats the
// story layer (ui10.js) shows, and holds the cast, intro and ending panels, act lines, the choices and the branch rules.
// Flags live in camp.flags. WD_STORY = what ui10 draws; WDS = campaign logic (no DOM).
(function (g) {
  'use strict';
  var D = g.WDD, S = {};
  // ---------- cast (art = painted portrait key in WD_DK) ----------
  S.CAST = {
    wren: { n: 'Sister Wren', art: 'amazon', role: 'Candle-maker of Wickdeep. Blunt, brave, first through the door.' },
    hobb: { n: 'Old Hobb', art: 'stubby', role: 'Salt smuggler. Talks like the sea. Owes the Abbey and hates it.' },
    corvane: { n: 'Abbot Corvane', art: 'tentacles', role: 'Sold the drowned abbey to the dark for one more life.' },
    ansel: { n: 'Brother Ansel', art: 'wizard', role: 'A drowned monk the bell woke up free.' },
    matron: { n: 'Mother Tallow', art: 'pharaoh', role: 'The Wax Matron. Makes soldiers from candle wax.' },
    unlit: { n: 'The Unlit', art: 'dread', role: 'The dark under the abbey. It eats flame.' },
    acolyte: { n: 'Ash Acolyte', art: 'wizard', role: 'Corvane\'s choir.' },
    saltknife: { n: 'Saltknife', art: 'heist', role: 'Hobb\'s old crew.' },
    tale: { n: 'The Wickdeep', art: '', role: '' }
  };
  var SPEAK = { Wren: 'wren', Hobb: 'hobb', Corvane: 'corvane', Ansel: 'ansel', Matron: 'matron', Unlit: 'unlit', Acolyte: 'acolyte', Saltknife: 'saltknife' };
  S.VILLAIN = 'corvane';
  // ---------- acts: the town you rest in ----------
  S.ACTS = [
    { a: 1, title: 'The Candles Fail', town: 'Wickdeep', say: 'Wren: No flame will stay lit in town. Find out why.' },
    { a: 2, title: 'The Abbot\'s Bell', town: 'Saltmere Locks', say: 'Wren: The Matron served the Abbot. Find him.' },
    { a: 3, title: 'The Drowned Abbot', town: 'Lantern Hill', say: 'Wren: The bell is quiet. Now we climb to him.' },
    { a: 4, title: 'The Unlit', town: 'The Last Candle', say: 'Wren: Corvane is gone. What he fed is not.' }
  ];
  // ---------- choices: each sets a flag that opens a different later path ----------
  S.CHOICE = {
    3: { q: 'Hobb is tied up on the stair. What now?',
      opts: [{ t: 'Let Hobb go', flag: 'hobb', say: 'Hobb: I will not forget this, lamp-bearer.' },
             { t: 'Hand him to the Abbey', flag: 'abbey', gold: 10, say: 'The Abbey pays well. Hobb spits at your boots.' }] },
    11: { q: 'The great bell hangs by one chain.',
      opts: [{ t: 'Ring it backwards', flag: 'free', say: 'A low, sad note. Under the water, the monks wake up free.' },
             { t: 'Smash it', flag: 'smash', say: 'The bell cracks and sinks into the ink. Corvane screams from the hill.' }] }
  };
  S.FINAL = 21;
  S.FLAG_TEXT = { hobb: 'Hobb spared', abbey: 'Hobb handed over', free: 'bell rung back', smash: 'bell smashed' };
  // a line the briefing adds when it remembers one of your choices
  S.REMEMBER = {
    10: { hobb: 'Hobb: The Abbot pays in drowned coin. Now you know why.', abbey: 'Wren: The crew say Hobb died cursing the Abbot, not us.' },
    16: { hobb: 'Hobb: I rowed him out once. I will row you in now.', abbey: 'Corvane: You handed me the smuggler. You are mine already.' },
    21: { free: 'Ansel: The freed monks sing behind you. It helps.', smash: 'Wren: The broken bell still hums in my bones. Good.' }
  };

  S.flags = function (c) { return (c && c.flags) || {}; };
  S.picked = function (c, scId) { var ch = S.CHOICE[scId], f = S.flags(c); return !!(ch && ch.opts.some(function (o) { return f[o.flag]; })); };
  S.choice = function (c, scId) { var ch = S.CHOICE[scId]; return ch && c.done[scId] && !S.picked(c, scId) ? ch : null; };
  // open every unlockIf whose flag is set on a scenario already won; returns the ids newly opened
  S.openPaths = function (c) {
    var f = S.flags(c), out = [];
    D.SCEN_LIST.forEach(function (sc) {
      if (!c.done[sc.id] || !sc.unlockIf) return;
      Object.keys(sc.unlockIf).forEach(function (fl) { if (f[fl]) sc.unlockIf[fl].forEach(function (u) { if (c.unlocked.indexOf(u) < 0) { c.unlocked.push(u); out.push(u); } }); });
    });
    return out;
  };
  S.setFlag = function (c, flag) { c.flags = c.flags || {}; c.flags[flag] = 1; return S.openPaths(c); };
  S.choose = function (c, scId, i) {
    var o = S.CHOICE[scId].opts[i];
    if (o.gold) c.party.forEach(function (h) { h.gold += o.gold; });
    return { say: o.say, unlocked: S.setFlag(c, o.flag) };
  };
  // map state of a scenario: 'done', 'open', 'locked' (a path your choice closed: shows why) or 'hidden'
  S.state = function (c, sc) {
    if (c.done[sc.id]) return 'done';
    if (c.unlocked.indexOf(sc.id) >= 0) return 'open';
    if (sc.needs && !S.flags(c)[sc.needs]) {
      var chooser = Object.keys(S.CHOICE).filter(function (k) { return S.CHOICE[k].opts.some(function (o) { return o.flag === sc.needs; }); })[0];
      if (chooser && S.picked(c, +chooser)) return 'locked';
    }
    return 'hidden';
  };
  S.lockText = function (sc) { return sc.needs ? 'only if ' + (S.FLAG_TEXT[sc.needs] || sc.needs) : 'locked'; };
  S.intro = function (c, sc) {
    var out = sc.intro.slice(), R = S.REMEMBER[sc.id], f = S.flags(c);
    if (R) Object.keys(R).forEach(function (k) { if (f[k]) out.push(R[k]); });
    return out;
  };
  S.act = function (a) { return S.ACTS[a - 1]; };

  // ---------- beats for the story layer ----------
  function parse(line) { var m = /^([A-Z][a-z]+): (.*)$/.exec(line); return m && SPEAK[m[1]] ? { s: SPEAK[m[1]], t: m[2] } : { s: 'tale', t: line }; }
  // lines -> beats, one beat per run of the same speaker (max 3 lines each)
  function beats(lines) {
    var out = [];
    [].concat(lines).forEach(function (l) { var p = parse(l), last = out[out.length - 1]; if (last && last.s === p.s && last.l.length < 3) last.l.push(p.t); else out.push({ s: p.s, l: [p.t] }); });
    return out;
  }
  var camp = function () { return typeof CAMP !== 'undefined' ? CAMP : null; };
  var W = {
    cast: S.CAST,
    intro: [
      { art: 'title', bg: '--wd-title', l: ['Wickdeep lived by candlelight, under an abbey drowned a hundred years ago.', 'One night every flame in town went out at once.'] },
      { art: 'tentacles', bg: '--table-vault-stone', l: ['Up on the hill, Abbot Corvane still rings his bell.', 'He should have died with the abbey. He did not.'] },
      { art: 'amazon', bg: '--table-tavern', l: ['Sister Wren, the candle-maker, found four strangers with lanterns.', '"Something is down in the cellar. Will you look?"'] }
    ],
    acts: {},
    ending: [
      { art: 'end-win', bg: '--wd-end-win', l: ['The Unlit is ash. The tide sleeps.', 'Wickdeep\'s candles burn without a flicker.'] },
      { art: 'amazon', bg: '--table-tavern', l: ['Wren lights the first candle in the new abbey.', '"Lanterns are for carrying. Keep yours lit."'] }
    ],
    defaults: { brief: { s: 'wren', l: ['Keep your lanterns close.'] }, door: 'A door opens. The dark goes on.', outro: { s: 'tale', l: ['Another room won back from the dark.'] } }
  };
  S.ACTS.forEach(function (A) { W.acts[A.a] = { place: A.town, l: A.town + ': ' + parse(A.say).t }; });
  W.get = function (id) {
    var sc = D.SCEN[id]; if (!sc) return null;
    var L = sc.lines || {}, ch = S.CHOICE[id];
    return {
      brief: beats(S.intro(camp(), sc)),
      door: (L.door || [])[0], doors: L.door || [],
      boss: L.boss ? parse(L.boss) && { s: parse(L.boss).s, l: parse(L.boss).t } : null,
      outro: beats(sc.outro),
      choice: ch ? ch.opts.map(function (o) { return { t: o.t, fx: { flag: o.flag, gold: o.gold || 0 }, after: o.say }; }) : null
    };
  };
  g.WD_STORY = W;
  g.WDS = S;
})(typeof window !== 'undefined' ? window : globalThis);
