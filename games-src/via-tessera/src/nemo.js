// nemo: the lone rival on the table. Owns his levels and the campaign in "Maps and options", what he will do and what he did in words, the veto, his page and the last line of the result.
function lone() { return G && G.lone; }
function soloNow() { return UI.opt && UI.opt.lone; }
function levelNow() { var l = UI.opt.lvl; return l == null ? 0 : l; }
function campPts() { var c = +LS.get('camp'); return c > 0 ? c : 20; }
function loneOpt(np) {   // what startGame hands to the engine
  if (UI.opt.third) return { lone: 'third', lvl: levelNow() };
  if (!UI.opt.lone) return {};
  var o = { lone: np === 1 ? 'solo' : 'coop', lvl: levelNow() }; if (UI.opt.camp && np === 1) { o.lvl = 1; o.start = campPts(); } return o;
}
function loneLine() { return soloNow() || UI.opt.third ? (UI.opt.camp && UI.np === 1 && soloNow() ? 'Campaign: you start with ' + campPts() + ' points.' : D.LONE.LEVELS[levelNow()].n + ' level.') : ''; }
function levelHTML() {
  if (!soloNow() && !UI.opt.third) return '';
  return '<h3 class="ph">How strong is Nemo?</h3><div class="bxs" role="radiogroup" aria-label="Level">' + D.LONE.LEVELS.map(function (l, i) {
    return '<button type="button" class="bx" role="radio" data-lv="' + i + '" aria-checked="' + (i === levelNow()) + '"><b>' + l.n + '</b><span>You start with ' + l.start + ' points' + (l.adv ? '. He starts with ' + word(l.adv, 'house', 'houses') : l.track ? '. A free house for him every ' + l.track + ' points, 5 times' : '') + '</span></button>'; }).join('') + '</div>';
}
var DIE_NAME = { L: 'a new cart', S: 'a new ship', best: 'his best Maker’s good', 1: 'the first card' };
// his answer to a card, before you play it
function answerText(c) {
  if (!lone() || (G.lone.mode === 'third' && G.cur === G.lone.fst)) return '';
  var a = c.act, two = c.pm && G.lone.mode !== 'third' ? 2 : 1;
  return 'Nemo then: ' + ({ pref: '1 point per house there, at least ' + two + '. Taxes: 2 points', arch: 'takes a card', merc: 'builds, and that region produces', trib: 'builds, then a cart, a ship or a card', colo: 'a cart, a ship or a card. Coins: 2 points', spec: '3 points', dipl: 'answers the card you use', legat: 'answers your partner’s card', dual: 'answers the role you choose' }[a] || (c.two ? '2 points' : 'builds a house')) + '.';
}
// what he just did: said once, his towns ringed, and kept under the next prompt
function nemoSays() {
  var n = G && G.nemo; if (!lone() || !n || !n.txt.length || UI._nemo === G.seed + ':' + n.turn) return;
  UI._nemo = G.seed + ':' + n.turn; UI.lastRecap = 'Nemo ' + n.txt.join(', then ') + '.';
  setTimeout(function () { if (G && G.nemo === n) { mark(n.at.map(function (c) { return VT.CITY[c]; })); if (!still()) fitPoints(n.at.map(function (c) { return VT.CITY[c]; })); banner(UI.lastRecap); } }, still() ? 0 : 900);
}
function vetoPrompt(pi, me) {
  var pd = G.pend; if (!pd || pd.h !== 'veto') return false;
  say(me + 'Nemo rolls ' + (pd.die === 'card' && pd.v > 1 ? 'card ' + pd.v : DIE_NAME[pd.v] || D.GOOD_NAME[pd.v]) + '. Veto it?'); $('#prompt').insertAdjacentHTML('beforeend', '<small>Once a game: he rolls again.</small>');
  acts([{ t: 'Let it be', glow: true, f: function () { move({ t: 'keep' }); } }, { t: 'Veto', alt: true, f: function () { move({ t: 'veto' }); } }]); return true;
}
function nemoPage() {
  var p = G.pl[G.np], s = VT.score(G, G.np);
  drawer('Nemo', '<div class="pfacts"><span><b>' + s.total + '</b> points now</span><span><b>' + p.pts + '</b> scored so far</span><span><b>' + p.houses.length + '/15</b> houses</span><span><b>' + VT.onBoard(p) + '</b> carts and ships on the map</span></div>' + (p.track.length ? '<p class="small">He builds a free house at ' + p.track.join(', ') + ' points.</p>' : '') +
    '<h3 class="ph">His cards</h3>' + (G.lone.mode === 'third' ? '' : '<p class="small">Your Envoy may use each of them once.</p>') + '<div class="mrow">' + p.disc.map(function (id, j) { return '<div class="mc">' + cardHTML(id, '', 'tabindex="-1" disabled') + (p.down.indexOf(j) >= 0 ? '<div class="note">Used</div>' : '') + '</div>'; }).join('') + '</div>' + (p.tiles && p.tiles.length ? '<h3 class="ph">His tiles: 3 points a blue, 2 a green</h3><div class="fts">' + p.tiles.map(function (id) { return tileHTML(id); }).join('') + '</div>' : ''));
}
function loneRows(sc) { return ['start', 'extra'].map(function (k) { return lone() && sc.some(function (s) { return s.by[k]; }) ? '<tr><td><span class="gi">' + icon('laurel') + (k === 'start' ? 'Start, and scored in the game' : 'Tiles and fish') + '</span></td>' + sc.map(function (s) { return '<td>' + (s.by[k] ? s.by[k].pts : '–') + '</td>'; }).join('') + '</tr>' : ''; }).join(''); }
// after the game: who won, and the next start of a campaign
function loneEnd(w) {
  if (!lone()) return null; var t = G.pl.map(function (p, i) { return VT.score(G, i).total; }), his = t[G.np], coop = G.lone.mode === 'coop', you = coop ? (t[0] + t[1]) / 2 : t[0], win = w < G.np;
  if (G.lone.mode === 'third') return { h: null, p: null };
  var o = { h: win ? (coop ? 'You win together!' : 'You win!') : 'Nemo wins', p: (coop ? 'Your team counts the mean of you both: ' + you + ' to ' + his + '. ' : '') + (you === his ? 'A tie goes to the laurel.' : 'Each patron scores once per card showing it.') };
  if (UI.opt.camp && !coop && G.lone.start === campPts() && UI._camp !== G.seed + ':' + G.turn) {
    UI._camp = G.seed + ':' + G.turn; var next = G.lone.start - (win ? Math.floor((you - his) / 5) : 0);
    if (next <= 0) { LS.set('camp', ''); o.p += ' <b>You have won the campaign.</b> Try the Veteran level.'; } else { LS.set('camp', '' + next); o.p += ' <b>Campaign:</b> next time you start with ' + next + ' points.'; }
  }
  return o;
}
