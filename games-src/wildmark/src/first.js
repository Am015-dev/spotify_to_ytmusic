/* The first game: one whole real game of 20 turns against Bram, in four stages. The whole table is there from the first second and every move is free;
   a stage only decides what is explained (PLAYBOOK-MISTAKES 2.3). Each rule is said once, with its reason, in the strip over the one line, when it first matters.
   Stage 1 (turns 1 to 4): a turn, land and bears. Stage 2 (5 to 9): the five animals. Stage 3 (10 to 14): acorns and the market. Stage 4 (15 to 20): how it ends.
   The state lies in UI.cfg.fg = {st, told}, so a saved first game goes on where it was. */
var FG_SEED = 140, FG_FROM = [0, 4, 9, 14], FG_NAME = ['', 'A turn', 'Five animals', 'Acorns and the market', 'The end'];   // a deal as it falls: a second bear on turn 2, gold-rimmed tiles early, three alike later
var FG_AIM = ['', 'Aim: the same land side by side, and bears in twos.', 'Aim: the pair of tile and animal that adds the most.', 'Aim: animals on gold-rimmed tiles, for acorns.', 'Aim: finish pairs, lines and chains. Start nothing new.'];
var FG_NEW = ['', ['a turn: one column, a tile and its animal.', 'same land side by side, bears in twos.'], ['each of the five animals scores its own way.', 'take the pair that adds the most.'],
  ['acorns, and tricks with the market.', 'settle animals on gold-rimmed tiles.'], ['how the game ends, six turns from now.', 'finish pairs, lines and chains.']];
var FG_ANI = { bear: 'Bears score in twos: exactly two side by side, never three.', elk: 'Elk score in a straight line. The longer the line, the more.', salmon: 'Salmon score in a chain. None may touch more than two others.', hawk: 'Hawks want to be alone: no other hawk beside them.', fox: 'A fox scores 1 for each different animal around it.' };
function fg() { return G && UI.mode === 'quick' && UI.cfg && UI.cfg.fg || null; }
function fgStart() {
  UI.sv = 'title'; UI.mode = 'quick'; UI.prefs.played = 1; UI.prefs.hints = 1; savePrefs(); clearTimeout(UI.aiT);
  newGame({ np: 2, humans: 1, ai: 'gentle', cards: 'a', seed: FG_SEED, turns: 20, fg: { st: 1, told: {} } });
}
function fgFresh(F, T) {
  var a = F.st > 1 && myTurn() && G.stage === 'pick' && G.market.toks.filter(function (x) { return x && !T['a-' + x]; })[0];
  return a ? [true, 'a-' + a, FG_ANI[a], '#mk .mk[aria-label$=": ' + WM.ANI_NAME[a] + '"]'] : null;
}
// the one thing worth saying now: [name, words, what to light]
function fgPick(F) {
  var s = G.seats[0], n = s.done + 1, h = G.hold, T = F.told, split = h && h.tile.t.length > 1, my = myTurn(), all = F.know ? [] : [
    [!my && G.seats[G.cur].ai, 'bram', 'Bram plays the same way in his own valley. He cannot touch yours.', '#rivp'],
    [my && G.stage === 'pick' && n === 1, 'pair', 'Each turn you take one column: a tile and the animal under it.', '#mk'],
    [G.stage === 'tile' && !UI.ghost, 'spot', 'Your biggest group of each land scores 1 point a tile. Build on it.', '#map .spot'],
    [G.stage === 'tile' && UI.ghost && split, 'turn', 'Two lands on it? Turn it until the same lands touch.', '#rotB'],
    [G.stage === 'tok', 'home', 'An animal lives only on a tile that shows it: one on each, for good.', '#map .tgt'],
    [G.stage === 'tok' && T.home !== n, 'a-' + (h && h.tok), h && FG_ANI[h.tok], '#map .tgt'],
    [my && G.stage === 'pick' && n === 2, 'num', 'The numbers show what each pair can score for you right now.', '#mk'],
    fgFresh(F, T),
    [my && G.stage === 'pick' && n > 2 && G.market.tiles.some(function (t) { return t && t.key; }), 'gold', 'Gold rim: settle its animal there and you earn an acorn.', '#mk'],
    [my && G.stage === 'pick' && s.acorns > 0 && n > 2, 'acorn', 'An acorn buys any tile with any animal. Kept: 1 point.', '#acornB'],
    [my && G.stage === 'pick' && !G.used3 && WM.triple(G) && n > 2, 'sweep', 'Three alike in the market: you may sweep them away, free, once a turn.', '#w3B'],
    [my && G.stage === 'pick' && n > 3, 'card', 'Tap an animal above to see how it scores and what you have.', '#cards'],
    [my && G.stage === 'pick' && n >= 15, 'big', 'The bigger group of each land also brings 2 points. Look who leads.', '#terr'],
    [my && G.stage === 'pick' && n >= 18, 'last', 'Only ' + (21 - n) + ' turns left. Take what scores at once.', '#mk']];
  for (var i = 0; i < all.length; i++) if (all[i] && all[i][0] && !T[all[i][1]]) return all[i];
  return null;
}
function fgRender() {
  var F = fg(), e = $('#fgt'); document.documentElement.classList.toggle('wm-first', !!F && !G.over); $$('.tsug').forEach(function (x) { x.classList.remove('tsug'); });
  if (!F || G.over) { if (e) e.hidden = true; return; }
  if (!e) { e = document.createElement('div'); e.id = 'fgt'; e.setAttribute('role', 'status'); $('#dock').insertBefore(e, $('#dock').firstChild); }
  var at = G.seats[0].done + ':' + G.cur + G.stage + (UI.ghost ? 'g' : '');   // one word for one moment: it stays until I act
  if (F.card && !($('#goal') && !$('#goal').hidden)) fgCardShow(F);   // closed and came back: the card is there again
  if (F.skip === F.st) F.now = null; else if (F.at !== at) { F.at = at; F.now = fgPick(F); if (F.now) F.told[F.now[1]] = G.seats[0].done + 1; }
  e.hidden = false; e.innerHTML = '<span class="fgx"><small class="fgn">Stage ' + F.st + ' of 4: ' + FG_NAME[F.st] + '</small><b>' + esc(F.now ? F.now[2] : FG_AIM[F.st]) + '</b></span>';
  if (F.now && myTurn()) $$(F.now[3]).forEach(function (x) { x.classList.add('tsug'); });
}
// the cards: each stage opens with one (what is new, my goal) and ends with one (what happened, with my numbers). F.card says which lies on the table, so it is saved
function fgCardShow(F) {
  var e = $('#goal'); if (!e) { e = document.createElement('div'); e.id = 'goal'; $('#board').appendChild(e); }
  var k = F.card === 'done' ? F.st - 1 : F.st, body;
  if (F.card === 'done') {
    var a = WM.final(G), me = a[0], land = 0, lead = 0; WM.TER.forEach(function (t) { land += me.hab[t]; lead += me.bonus[t] || 0; });
    body = '<h2>Stage ' + k + ' of 4 done</h2><p class="g1">You ' + me.total + ', Bram ' + a[1].total + '.</p><p>Animals <b>' + me.aniT + '</b>, land <b>' + land + '</b>, land lead <b>' + lead + '</b>, acorns <b>' + me.acorns + '</b>.</p><p>Next: ' + FG_NAME[F.st] + '.</p><button type="button" class="big" id="fgNext">Next stage</button>';
  } else body = '<h2>Stage ' + k + ' of 4: ' + FG_NAME[k] + '</h2><p class="g1">New: ' + FG_NEW[k][0] + '</p><p>Goal: ' + FG_NEW[k][1] + '</p><div class="fgb"><button type="button" class="ab" id="fgKnow">I know this</button><button type="button" class="big" id="goalGo">Start</button></div>';
  e.innerHTML = '<div class="gcard drawn fgc" role="dialog" aria-label="Stage ' + k + ' of 4">' + body + '</div>';
  e.hidden = false; document.documentElement.classList.add('wm-goal', 'wm-fgcard'); try { GXH.phase(null); } catch (x) { } var tt = $('#toast'); if (tt) tt.classList.remove('on');
}
function fgOpen(F, card) { F.card = card; F.at = ''; save(); fgCardShow(F); }
// between two stages. True while a card lies on the table
function fgStage() {
  var F = fg(); if (!F || G.over || G.cur !== 0 || G.stage !== 'pick' || F.st > 3 || G.seats[0].done < FG_FROM[F.st]) return false;
  F.st++; fgOpen(F, 'done'); fgRender(); return true;
}
function fgShut() { var F = fg(); if (F) { F.card = ''; save(); } $('#goal').hidden = true; document.documentElement.classList.remove('wm-goal', 'wm-fgcard'); render(); }
document.addEventListener('click', function (ev) {
  var t = ev.target.closest && ev.target.closest('#firstB,#fgNext,#fgKnow,#fgFull'); if (!t) return;
  if (t.id === 'firstB') { sfx('tap'); fgStart(); }
  if (t.id === 'fgNext') { sfx('tap'); var F = fg(); if (F) fgOpen(F, 'new'); }
  if (t.id === 'fgKnow') { var K = fg(); if (K) K.skip = K.st; sfx('tap'); fgShut(); }
  if (t.id === 'fgFull') { $('#rs').hidden = true; UI.sv = 'title'; showTitle(); $('#playB').click(); }
});
function fgEnd() {   // the end of a first game: the full game is the next step
  var F = fg(), a = $('#againB'); if (!F || !a) return; UI.prefs.first = 1; savePrefs();
  var box = $('#rs .rbox'), r = G.res, sum = function (o) { var n = 0; WM.TER.forEach(function (t) { n += o[t] || 0; }); return n; };
  var rows = [['Animals, by their cards', r[0].aniT, r[1].aniT], ['Land, biggest groups', sum(r[0].hab), sum(r[1].hab)], ['Land lead', sum(r[0].bonus), sum(r[1].bonus)], ['Acorns left', r[0].acorns, r[1].acorns]];
  if (box) box.querySelector('.rbig').insertAdjacentHTML('afterend', '<p class="fgk">Stage 4 of 4 done. You and Bram, by way of scoring:</p><p class="fgr">' + rows.map(function (x) { return x[0] + ': <b>' + x[1] + '</b> and ' + x[2]; }).join('<br>') + '</p>');
  a.id = 'fgFull'; a.textContent = 'Play the full game, ' + xWord(Object.assign({}, UI.setup || {}, { cards: 'mix' }));
}
