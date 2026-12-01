// Wickdeep story: villain, cast, acts and towns, the two campaign choices, and the rules for locked and branching paths.
// No DOM. Scenario text lives in scen.js; this file ties it into one campaign. Flags live in camp.flags.
(function (g) {
  'use strict';
  var D = g.WDD, S = {};
  S.VILLAIN = 'Abbot Corvane';
  S.CAST = {
    wren: { n: 'Sister Wren', who: 'Candle-maker of Wickhaven. Brave, blunt, always first through the door.' },
    hobb: { n: 'Old Hobb', who: 'Salt smuggler. Talks like the sea. Owes the Abbey, and hates it.' },
    corvane: { n: 'Abbot Corvane', who: 'Sold the drowned abbey to the dark for one more life.' },
    ansel: { n: 'Brother Ansel', who: 'A drowned monk the bell woke up free.' },
    matron: { n: 'Mother Tallow', who: 'The Wax Matron. Makes soldiers from candle wax.' }
  };
  // acts: the town you rest in, and what is said there
  S.ACTS = [
    { a: 1, title: 'The Candles Fail', town: 'Wickhaven', say: 'Wren: No flame will stay lit in town. Find out why.' },
    { a: 2, title: 'The Abbot\'s Bell', town: 'Saltmere Locks', say: 'Wren: The Matron served the Abbot. I want to hear him say it.' },
    { a: 3, title: 'The Drowned Abbot', town: 'Lantern Hill', say: 'Wren: The bell is quiet. Now we go up the hill, to him.' },
    { a: 4, title: 'The Unlit', town: 'The Last Candle', say: 'Wren: Corvane is gone. What he fed is not. Light everything.' }
  ];
  // choices offered when a scenario is won; each sets a flag that opens a different later path
  S.CHOICE = {
    3: { q: 'Hobb is tied up on the stair. What now?',
      opts: [{ t: 'Let him go', flag: 'hobb', say: 'Hobb: I will not forget this, lamp-bearer.' },
             { t: 'Hand him to the Abbey', flag: 'abbey', gold: 10, say: 'The Abbey pays 10 gold each. Hobb spits at your boots.' }] },
    11: { q: 'The great bell hangs by one chain.',
      opts: [{ t: 'Ring it backwards', flag: 'free', say: 'A low, sad note. Under the water, the monks wake up free.' },
             { t: 'Smash it', flag: 'smash', say: 'The bell cracks and sinks into the ink. Corvane screams from the hill.' }] }
  };
  S.FINAL = 21;
  S.FLAG_TEXT = { hobb: 'needs Old Hobb as a friend', abbey: 'only if Hobb was handed over', free: 'needs the bell rung backwards', smash: 'needs the bell smashed' };

  S.flags = function (c) { return (c && c.flags) || {}; };
  S.choice = function (c, scId) { var ch = S.CHOICE[scId]; return ch && c.done[scId] && !S.picked(c, scId) ? ch : null; };
  S.picked = function (c, scId) { var ch = S.CHOICE[scId], f = S.flags(c); return !!(ch && ch.opts.some(function (o) { return f[o.flag]; })); };
  // open every unlockIf whose flag is set on a scenario already won; returns the ids newly opened
  S.openPaths = function (c) {
    var f = S.flags(c), out = [];
    D.SCEN_LIST.forEach(function (sc) {
      if (!c.done[sc.id] || !sc.unlockIf) return;
      Object.keys(sc.unlockIf).forEach(function (fl) { if (f[fl]) sc.unlockIf[fl].forEach(function (u) { if (c.unlocked.indexOf(u) < 0) { c.unlocked.push(u); out.push(u); } }); });
    });
    return out;
  };
  S.choose = function (c, scId, i) {
    var o = S.CHOICE[scId].opts[i]; c.flags = c.flags || {}; c.flags[o.flag] = 1;
    if (o.gold) c.party.forEach(function (h) { h.gold += o.gold; });
    return { say: o.say, unlocked: S.openPaths(c) };
  };
  // map state of a scenario: 'done', 'open', 'locked' (a path you cannot take: shows why) or 'hidden'
  S.state = function (c, sc) {
    if (c.done[sc.id]) return 'done';
    if (c.unlocked.indexOf(sc.id) >= 0) return 'open';
    if (sc.needs && !S.flags(c)[sc.needs]) {
      var parent = D.SCEN_LIST.filter(function (p) { return p.unlockIf && Object.keys(p.unlockIf).some(function (k) { return p.unlockIf[k].indexOf(sc.id) >= 0; }); })[0];
      if (parent && c.done[parent.id] && (!S.CHOICE[parent.id] || S.picked(c, parent.id))) return 'locked';
      var chooser = Object.keys(S.CHOICE).filter(function (k) { return S.CHOICE[k].opts.some(function (o) { return o.flag === sc.needs; }); })[0];
      if (chooser && S.picked(c, +chooser)) return 'locked';
    }
    return 'hidden';
  };
  S.lockText = function (sc) { return sc.needs ? 'Locked: ' + (S.FLAG_TEXT[sc.needs] || sc.needs) : 'Locked'; };
  // the next line to show when a door opens in this scenario (cast voices), or null
  S.doorLine = function (G) { var sc = D.SCEN[G.sc], L = (sc.lines && sc.lines.door) || []; var n = G.doorN = (G.doorN || 0) + 1; return L[n - 1] || null; };
  S.bossLine = function (G) { var sc = D.SCEN[G.sc]; return (sc.lines && sc.lines.boss) || null; };
  // briefing text: the scenario intro plus one line that remembers your choices
  S.REMEMBER = {
    16: { hobb: 'Hobb: I rowed him out once. I will row you in now.', abbey: 'Corvane: You handed me the smuggler. You are mine already.' },
    21: { free: 'Ansel: The freed monks sing behind you. It helps.', smash: 'The broken bell still hums in your bones.' },
    10: { hobb: 'Hobb: The Abbot pays in drowned coin. Now you know why.', abbey: 'Wren: The crew said Hobb died cursing the Abbot, not us.' }
  };
  S.intro = function (c, sc) {
    var out = sc.intro.slice(), R = S.REMEMBER[sc.id], f = S.flags(c);
    if (R) Object.keys(R).forEach(function (k) { if (f[k]) out.push(R[k]); });
    return out;
  };
  S.act = function (a) { return S.ACTS[a - 1]; };
  g.WDS = S;
})(typeof window !== 'undefined' ? window : globalThis);
