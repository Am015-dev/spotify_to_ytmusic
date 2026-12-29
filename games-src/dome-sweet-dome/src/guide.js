// guide.js: the first game in four stages (DSDGuide). A whole real game; only the deal is a kept one. One bubble when something is met for the first time.
window.DSDGuide = (function () { 'use strict';
var H = DSDShow, W = DSDWords, SEED = 205238, RULES = ['present', 'whipround'], $ = function (s) { return document.querySelector(s); }, kept = {}, press = null, AIM = { 1: 42, 3: 38 };
var ST = { 1: ['Fill the dome', 'You have three turns. Get 42 people under your dome.', 'Everybody starts with 30. Most people at the end wins.'], 2: ['Dinner is served', 'Lose nobody at Dinner Time.', 'Dinner costs one meal for every building you have.'], 3: ['Help arrives', 'Still have 38 people after the first helper.', 'Helpers mean well. Everybody loses people. Nobody knows which one comes.'], 4: ['To the end', 'Have the most people when the first dome is empty.', 'More bad cards join every round. Tap the dark board to see them.'] };
function start() { DSDGame.start({ seats: 4, level: 'easy', seed: SEED, rules: RULES, first: { stage: 1, seen: {}, ate: 0 } }); }
function sheet(html, ok) { return new Promise(function (go) { DSDTitle.win(html, 'stagew'); press = function (v) { press = null; DSDTitle.shut(1); go(v); }; if (H.isFast) press(ok); }); }
function intro(n) { return sheet('<p>Stage ' + n + ' of 4</p><h2>' + ST[n][0] + '</h2><p class="aim">' + ST[n][1] + '</p><p>' + ST[n][2] + '</p><button type="button" class="go main" data-guide="go"><b>' + (n === 1 ? 'Open the dome' : 'Go on') + '</b></button>', 'go'); }
function begin(S) { return S.first ? sheet('<h2>Dome Sweet Dome</h2><p class="aim">Have the most people when the first dome runs empty.</p><p>On your turn, build, and more people move in. Or do a job for coins and food.</p><p><b>First goal: 42 people in three turns.</b></p><button type="button" class="go main" data-guide="go"><b>Open the dome</b></button>', 'go') : Promise.resolve(); }
async function end(S, n, good, text) { DSDSound.play(good ? 'win' : 'bad'); var v = await sheet('<h2>' + (good ? 'Done' : 'Not quite') + '</h2><p>' + text + '</p>' + (good || !kept[n] ? '' : '<button type="button" class="go" data-guide="retry"><b>Try again</b></button>') + '<hr><p>Stage ' + (n + 1) + ': ' + ST[n + 1][0] + '</p><p class="aim">' + ST[n + 1][1] + '</p><p>' + ST[n + 1][2] + '</p><button type="button" class="go main" data-guide="go"><b>Go on</b></button>', 'go');
  if (v === 'retry') { DSDGame.back(kept[n]); return; } S.first.stage = n + 1; H.aim(); }
// what ends a stage, asked before the next card is turned over
function hook(S) {
  var F = S.first, due = function (e) { return e.e !== 'flip' ? 0 : F.stage === 1 && F.shifts === 3 ? 1 : F.stage === 2 && F.ate === 1 ? 2 : F.stage === 3 && F.help === 1 ? 3 : 0; };
  var f = async function (e) { var n = due(e), me = H.total(H.shown.p[0]);
    if (n === 1) await end(S, 1, me >= AIM[1], me + ' people live under your dome.' + (me >= AIM[1] ? ' It was 30.' : ' Buildings with a high number at the upper right bring more.'));
    if (n === 2) { var l = S.tale.lost.dinner || 0; await end(S, 2, !l, l ? W.n(l, 'people') + ' left hungry. One meal for every building next time.' : 'All fed. Two more moved in for the food.'); }
    if (n === 3) await end(S, 3, me >= AIM[3], me + ' people are left.' + (me >= AIM[3] ? ' ' + F.who + ' cost everybody people. Nothing stops a helper: have enough of them.' : ' ' + F.who + ' cost everybody people. Nothing stops a helper, only more buildings before it comes.'));
    if (e.e === 'flip' && S === DSDGame.S) { if (e.id === 'shift') F.shifts = (F.shifts || 0) + 1; if (e.id === 'dinner' && !F.ate) F.ate = 1; if (DSDEngine.K[e.id].kind === 'helper' && F.stage >= 3 && !F.help) { F.help = 1; F.who = DSDEngine.K[e.id].name; } } };
  f.stops = function (e) { return due(e) > 0; }; f.mine = function (e) { if (e.e === 'crate') F.crate = 1; }; return f;
}
function topic(S, q) { // the first thing on the table that was not met yet
  var F = S.first, s = F.seen, p = S.G.p[0], one = function (k, sel, t) { return s[k] || !$(sel) ? null : [k, sel, t]; };
  if (/^(work|may)$/.test(q.k) && Object.keys(S.tale.lost).length) { var l = one('loss', '#dome', 'People without a house leave first.') || (p.people < 14 && p.b.length ? one('beds', '#dome', 'Nobody left outside? Then a building closes.') : null); if (l) return l; }
  switch (q.k) {
    case 'mix': return one('mix', '#btns .go', 'Turnip Field: meals pay for missing coins.');
    case 'work': return one('plans', '.topplans', 'Buildings bring people. Coins pay for them.') || one('buttons', '.topjobs', 'Too dear? A job brings coins.') || (S.G.mishap || F.stage > 1 ? one('meals', '[data-g=meals]', 'Dinner: one meal for every building.') : null) || (S.G.deck.length > 4 && S.G.mishap > 1 ? one('pile', '#pile', 'All cards come again. Tap to look.') : null) || (p.b.length > 3 ? one('rival', '.riv', 'Tap a rival to look inside.') : null);
    case 'place': return one('crate', '#plates .lit', $('#plates em') ? 'Marked ones can use a crate.' : 'Any will do. Some cards pay for crates.'); case 'raze': return one('raze', '#plates .lit', 'Its people come out. Then some leave.'); case 'favour': return one('favour', '#btns .go', 'It comes back every round, for you.');
    case 'may': return one('may', '#btns .go', 'You may. You do not have to.'); case 'discard': return one('discard', '#plates .lit', 'Thrown away plans may come back.');
  } return null;
}
function page(S, name) { var F = S.first; quiet(); if (H.isFast || name !== 'plans' || F.seen.price || !$('#plates .lit')) return; F.seen.price = 1; bubble($('#plates .lit'), 'Left: its price. Right: people who come.'); }
function ask(S, q) { var F = S.first; if (!kept[F.stage] || F.fresh !== F.stage) { F.fresh = F.stage; kept[F.stage] = JSON.parse(JSON.stringify({ G: S.G, level: S.level, tale: S.tale, met: S.met, first: F })); } if (H.isFast) return; var t = topic(S, q); if (!t) return; var el = $(t[1]); if (!el) return; F.seen[t[0]] = 1; bubble(el, t[2]); }
function bubble(el, text) { var b = $('#bubble'), L = H.L, r = el.getBoundingClientRect(), low = r.top > L.goods.y - 4 && L.tall, w; b.textContent = text; b.hidden = false; b.className = ''; if (L.tall) { b.className = 'calmb'; b.style.left = L.globe.cx + 'px'; b.style.top = L.globe.cy + 2.35 * L.globe.px + 'px'; return; } w = b.offsetWidth; var h = b.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y; if (!L.tall && r.left >= L.panel.x - 4) { x = L.panel.x - w - 16; y = r.top + Math.min(r.height, 90) / 2 - h / 2; b.className = 'side'; } else if (low) { y = L.goods.y - h - 12; x = 8; } else if (r.bottom + h + 14 < innerHeight) { y = r.bottom + 12; b.className = 'up'; } else y = r.top - h - 12; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ax', Math.max(16, Math.min(w - 16, r.left + r.width / 2 - x)) + 'px'); }
function quiet() { $('#bubble').hidden = true; }
document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-guide]'); if (g && press) { DSDSound.play('tap'); press(g.dataset.guide); } });
return { start: start, begin: begin, hook: hook, ask: ask, page: page, quiet: quiet, aim: function (S) { return ['', 'Aim: 42 people', 'Aim: feed all', 'Aim: keep 38', ''][S.first.stage]; }, done: function () { kept = {}; }, SEED: SEED };
})();
