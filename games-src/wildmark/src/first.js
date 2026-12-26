/* The first game: one whole real game of 20 turns against Bram, in four stages. The whole table is there from the first second and every move is free;
   a stage only decides what is explained (PLAYBOOK-MISTAKES 2.3). Each rule is said once, with its reason, in the strip over the one line, when it first matters.
   Stage 1 (turns 1 to 4): a turn, land and bears. Stage 2 (5 to 9): the five animals. Stage 3 (10 to 14): acorns and the market. Stage 4 (15 to 20): how it ends.
   The state lies in UI.cfg.fg = {st, told}, so a saved first game goes on where it was. */
var FG_SEED = 140, FG_FROM = [0, 4, 9, 14], FG_NAME = ['', 'A turn', 'Five animals', 'Acorns and the market', 'The end'];   // a deal as it falls: a second bear on turn 2, gold-rimmed tiles early, three alike later
var FG_AIM = ['', 'Aim: the same land side by side, and bears in twos.', 'Aim: the pair of tile and animal that adds the most.', 'Aim: animals on gold-rimmed tiles, for acorns.', 'Aim: finish pairs, lines and chains. Start nothing new.'];
var FG_ANI = { bear: 'Bears score in twos: exactly two side by side. A third one spoils it.', elk: 'Elk score in a straight line. The longer the line, the more.', salmon: 'Salmon score in a chain. None may touch more than two others.', hawk: 'Hawks want to be alone: no other hawk beside them.', fox: 'A fox scores 1 for each different animal around it.' };
function fg() { return G && UI.mode === 'quick' && UI.cfg && UI.cfg.fg || null; }
function fgStart() {
  UI.sv = 'title'; UI.mode = 'quick'; UI.prefs.played = 1; UI.prefs.hints = 1; savePrefs(); clearTimeout(UI.aiT);
  newGame({ np: 2, humans: 1, ai: 'gentle', cards: 'a', seed: FG_SEED, turns: 20, fg: { st: 1, told: {} } });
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
    [my && G.stage === 'pick' && n > 2 && G.market.tiles.some(function (t) { return t && t.key; }), 'gold', 'Gold rim: settle its animal there and you earn an acorn.', '#mk'],
    [my && G.stage === 'pick' && s.acorns > 0 && n > 2, 'acorn', 'You have an acorn: it buys any tile with any animal. Kept, it is 1 point.', '#acornB'],
    [my && G.stage === 'pick' && !G.used3 && WM.triple(G) && n > 2, 'sweep', 'Three alike in the market: you may sweep them away, free, once a turn.', '#w3B'],
    [my && G.stage === 'pick' && n > 3, 'card', 'Tap an animal above to see how it scores and what you have.', '#cards'],
    [my && G.stage === 'pick' && n >= 15, 'big', 'The bigger group of each land also brings 2 points. Look who leads.', '#terr'],
    [my && G.stage === 'pick' && n >= 18, 'last', 'Only ' + (21 - n) + ' turns left. Take what scores at once.', '#mk']];
  for (var i = 0; i < all.length; i++) if (all[i][0] && !T[all[i][1]]) return all[i];
  return null;
}
function fgRender() {
  var F = fg(), e = $('#fgt'); document.documentElement.classList.toggle('wm-first', !!F && !G.over); $$('.tsug').forEach(function (x) { x.classList.remove('tsug'); });
  if (!F || G.over) { if (e) e.hidden = true; return; }
  if (!e) { e = document.createElement('div'); e.id = 'fgt'; e.setAttribute('role', 'status'); $('#dock').insertBefore(e, $('#dock').firstChild); }
  var at = G.seats[0].done + ':' + G.cur + G.stage + (UI.ghost ? 'g' : '');   // one word for one moment: it stays until I act
  if (F.at !== at) { F.at = at; F.now = fgPick(F); if (F.now) F.told[F.now[1]] = G.seats[0].done + 1; }
  e.hidden = false; e.innerHTML = '<span class="fgs" aria-label="Stage ' + F.st + ' of 4: ' + FG_NAME[F.st] + '">' + [1, 2, 3, 4].map(function (k) { return '<i class="' + (k <= F.st ? 'on' : '') + '"></i>'; }).join('') + '</span><b>' + esc(F.now ? F.now[2] : FG_AIM[F.st]) + '</b>';
  if (F.now && myTurn()) $$(F.now[3]).forEach(function (x) { x.classList.add('tsug'); });
}
// between two stages: where I stand, and what comes now. True while the card lies on the table
function fgStage() {
  var F = fg(); if (!F || G.over || G.cur !== 0 || G.stage !== 'pick' || F.st > 3 || G.seats[0].done < FG_FROM[F.st]) return false;
  F.st++; F.at = ''; save(); fgRender(); if (F.know) return false;
  var a = WM.final(G), me = a[0], b = a[1], li = function (pic, t, r) { return '<li>' + pic + '<span>' + (t ? '<b>' + t + '</b> ' : '') + r + '</span></li>'; }, land = 0, bon = 0, lead = 0; WM.TER.forEach(function (t) { land += me.hab[t]; bon += me.bonus[t] || 0; if (me.hab[t] > b.hab[t]) lead++; });
  var sum = 'Yours: animals <b>' + me.aniT + '</b>, land <b>' + land + '</b>, land lead <b>' + bon + '</b>, acorns <b>' + me.acorns + '</b>.';
  var body = F.st === 2 ? ['You know a turn now', sum, 'Now: the five animals. Each scores in its own way.', WM.ANI.map(function (x) { return li(patSvg(x), '', FG_ANI[x]); }).join('')]
    : F.st === 3 ? ['Your valley has a shape', sum, 'Now: getting what you need from the market.', li(mkTok('acorn'), 'Gold rim:', 'an animal settled on such a tile earns an acorn.') + li(mkTok('acorn'), 'An acorn', 'buys any tile with any animal, or new animals for the market.') + li(mkTok('elk'), 'Three alike:', 'sweep them away, free, once a turn. Four alike go by themselves.')]
    : ['Six turns to go', sum + ' You lead in <b>' + lead + '</b> of 5 lands.', 'Now: how the game ends.', li(mkTok('bear'), 'Animals', 'score by their cards, as you see above the board.') + li('<svg viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="' + poly(0, 0, 11, [0, 1, 2, 3, 4, 5]) + '" fill="' + TER_FLAT.forest + '" stroke="' + TER_BAND.forest + '" stroke-width="2"/></svg>', 'Land:', '1 point for each tile of your biggest group, and 2 more if it beats Bram\u2019s.') + li(mkTok('acorn'), 'Acorns', 'left over are 1 point each.')];
  var e = $('#goal'); if (!e) { e = document.createElement('div'); e.id = 'goal'; $('#board').appendChild(e); }
  e.innerHTML = '<div class="gcard drawn fgc" role="dialog" aria-label="Stage ' + F.st + ' of 4"><p class="fgk">Stage ' + F.st + ' of 4: ' + FG_NAME[F.st] + '</p><h2>' + body[0] + '</h2><p class="g1">You ' + me.total + ', Bram ' + b.total + '. <span>' + body[1] + '</span></p><p>' + body[2] + '</p><ul>' + body[3] + '</ul><div class="fgb"><button type="button" class="ab" id="fgKnow">I know the rest</button><button type="button" class="big" id="goalGo">Go on</button></div></div>';
  e.hidden = false; document.documentElement.classList.add('wm-goal'); return true;
}
document.addEventListener('click', function (ev) {
  var t = ev.target.closest && ev.target.closest('#firstB,#fgKnow,#fgFull'); if (!t) return;
  if (t.id === 'firstB') { sfx('tap'); fgStart(); }
  if (t.id === 'fgKnow') { var F = fg(); if (F) { F.know = 1; F.st = 4; F.at = ''; save(); } $('#goal').hidden = true; document.documentElement.classList.remove('wm-goal'); render(); }
  if (t.id === 'fgFull') { $('#rs').hidden = true; UI.sv = 'title'; showTitle(); $('#playB').click(); }
});
function fgEnd() {   // the end of a first game: the full game is the next step
  var F = fg(), a = $('#againB'); if (!F || !a) return; UI.prefs.first = 1; savePrefs();
  a.id = 'fgFull'; a.textContent = 'Play the full game, ' + xWord(Object.assign({}, UI.setup || {}, { cards: 'mix' }));
}
