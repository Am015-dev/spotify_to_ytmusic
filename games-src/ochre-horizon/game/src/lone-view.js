// The lone rival (x11) as you see it: its mat with eight tracks, its window, what its card did in words, its choices for a new game. Rules in lone.js.
var LVL = [['gentle', 'Gentle'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard'], ['brutal', 'Brutal']];
function loneOn(p) { return !!(OH.G && OH.G.lone && (p === undefined || p === 1)); }
function trackTag(t) { return A.tag(t.tags[0]); }
// a space of a track as a sign
function trackSign(x) {
  var c = x[0]; return x === '+' ? '<b class="q">+1</b>' : c === '>' ? '<b class="q">+1</b>' + A.tag(x.slice(1)) : c === 'R' ? '<i class="gb tr">' + A.gl('tr') + '</i>' + x.slice(1) : c === 'M' ? '<i class="gb cd">' + A.gl('cup') + '</i>' : c === 'A' ? '<i class="gb cd">' + A.gl('mc') + '</i>' : c === 'T' ? '<i class="gb temp">' + A.gl('temp') + '</i>' + (x.length > 1 ? '2' : '') : c === 'G' ? A.hx('greenery') : c === 'O' ? A.hx('ocean') : c === 'C' ? A.hx('city') : c === 'Z' ? A.sis() : c === 'F' ? A.kindIcon('floater') + x.slice(1) : '<i class="gb cd">' + A.gl('outpost') + '</i>';
}
function loneMat() {
  var G = OH.G, P = G.pl[1], T = OH.bot.tracks(), on = OH.sideToAct() === 1 && !G.over, n = G.lone.act.length;
  return '<button class="rm wood lone' + (on ? ' on' : '') + (UI.ring['p:1'] ? ' chg' : '') + '" data-riv="1" style="' + pc(1) + '" aria-label="The lone rival: its tracks">' + (L.wide ? '<span class="mp auto" style="--k:#d9a24a">' + OHPIC.pic(P.corp) + '</span>' : '') +
    '<span class="who"><b>' + (L.wide ? 'The lone rival' : 'Lone rival') + (P.passed ? ' <small>(done)</small>' : '') + '</b><span>' + n + ' card' + (n === 1 ? '' : 's') + ', ' + P.mc + ' ' + A.cube('mc') + '</span></span>' +
    '<span class="ltr">' + T.map(function (t, i) { var nx = t.on[t.at + 1]; return '<span class="lt1' + (UI.ring['t:' + i] ? ' chg' : '') + '">' + trackTag(t) + '<b>' + t.at + '</b>' + (L.wide ? '<span class="lnx">' + (nx ? trackSign(nx) : '') + '</span>' : '') + '</span>'; }).join('') + '</span></button>';
}
// its window: every track with all its spaces, what it is now, and what it does
function loneWin() {
  var G = OH.G, P = G.pl[1], S = G.lone, C = OH.CORPS[P.corp], T = OH.bot.tracks();
  openWin('The lone rival', '<p><b>' + S.act.length + ' cards left this generation, ' + P.mc + ' credits' + (S.fl ? ', ' + S.fl + ' floaters' : '') + '.</b> ' + (S.co ? 'Company: <b>' + esc(C.name) + '</b>. ' + esc(C.text) : '') + '</p><p>Each tag on its card moves that track one space. It does at once what lies there.</p><div class="ltw">' + T.map(function (t) {
    var s = ''; for (var i = 1; i <= t.top; i++) s += '<span class="ls' + (i <= t.at ? ' past' : '') + (i === t.at ? ' at' : '') + '">' + (t.on[i] ? trackSign(t.on[i]) : '<small>' + i + '</small>') + '</span>';
    return '<div class="lrow"><span class="lh">' + t.tags.map(function (x) { return A.tag(x); }).join('') + '<b>' + t.at + '</b></span><span class="lss">' + s + '</span></div>'; }).join('') + '</div>' +
    '<p>At the end ' + OH.bot.rateOf() + ' of its credits are 1 point. If generation ' + OH.bot.limit() + ' begins, it wins. You need more points than it has.</p>' + tagRowless(P), '', { w: 1240, k: 'lone' });
}
function tagRowless(P) { return P.played.length ? '<h4 style="margin:10px 0 6px">Its projects</h4><div class="kc">' + P.played.slice(-24).map(function (id) { return mini(1, id); }).join('') + '</div>' : ''; }
// what its card did: steps on its tracks first, the rest by tally()
function loneSay(ev) {
  var id = OH.G.lone.last, by = {}, T = OH.bot.tracks(), o = []; ev.forEach(function (e) { if (e.k === 'track' && !e.down) by[e.i] = (by[e.i] || 0) + 1; });
  for (var i in by) { UI.ring['t:' + i] = 1; o.push(by[i] + ' on ' + (OHART.TAG[T[i].tags[0]] || ['', T[i].tags[0]])[1].toLowerCase()); }
  return { id: id, say: (OH.card(id).bonus ? 'turns over <b>' : 'plays <b>') + esc(OH.card(id).name) + '</b>' + (o.length ? ' (' + o.join(', ') + ')' : '') };
}
function loneChoice(seg) {   // new game, alone: who it is against
  var aim = NG.x11 ? 'lone' : NG.goal63 ? 'tr' : 'planet';
  return '<h3 style="margin-top:16px">Your aim</h3><p>' + { planet: 'Finish the planet in time.', tr: 'Reach a rating of 63. A new project sells 1 rating for 16.', lone: 'Beat a rival made of cards. It has no hand and no plan, but it never stops.' }[aim] + '</p><div class="seg" role="group">' + [['planet', 'The planet'], ['tr', 'Rating 63'], ['lone', 'The lone rival']].map(function (x) { return '<button class="btn' + (aim === x[0] ? ' on' : '') + '" data-ng="aim,' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (aim === 'lone' ? '<h3 style="margin-top:16px">How strong?</h3><p>' + { gentle: 'Our own step: it gets one project less each generation.', easy: 'Its slowest published way.', normal: 'As printed. A good player wins some of these.', hard: 'It buys goals, and its projects score.', brutal: 'Hard, with one project more each generation.' }[NG.x11] + '</p>' + seg('x11', LVL) + '<h3 style="margin-top:16px">Its company</h3>' + seg('rival', [[false, 'None'], [true, 'One of 46']]) + '<h3 style="margin-top:16px">New cards each generation</h3>' + seg('draft', [[false, 'Deal four'], [true, 'Draft']]) : '');
}
