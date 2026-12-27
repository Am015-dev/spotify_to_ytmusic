// ===================== words.js: what a bird, a bonus card or a goal says, in short plain sentences =====================
var FOODW = { seed: 'seed', fish: 'fish', berry: 'berry', grub: 'grub', rodent: 'rodent', nectar: 'nectar', any: 'any food' };
var NESTW = { cup: 'cup', bowl: 'bowl', cavity: 'cavity', ground: 'ground', platform: 'platform', star: 'any', wild: 'any', none: 'no' };
// the power as one short sentence: "When played: draw 1 card."
function shortPower(id) {
  var pw = PP.power(id), k = pw.k, x = pw.x || [];
  if (!k) return { col: 'none', when: '', txt: 'No power. Just points.' };
  var f = FOODW[x[0]] || x[0], hab = function (c) { return PP.HABS['FGW'.indexOf(c)] || 'row'; };
  var T = {
    gainF: 'take 1 ' + f + (x[1] ? ' or ' + x[1] : '') + ' from the feeder.', gainS: 'gain 1 ' + f + '.', cacheS: 'store 1 ' + f + ' here (1 point).',
    cacheF: 'take 1 ' + f + ' from the feeder, keep it or store it here (1 point).', tuckDraw: 'tuck a card here, then draw 1.', tuckEgg: 'tuck a card here, then lay 1 egg.',
    tuckFood: 'tuck a card here, then gain 1 ' + f + (x[1] ? ' or ' + x[1] : '') + '.', laySelf: 'lay 1 egg on this bird.',
    draw1: 'draw 1 card.', hunt: 'maybe tuck the top deck card (1 point).',
    huntDie: 'roll for ' + f + ', maybe store 1 here.', allFood: 'everyone gains 1 ' + f + '.', allDraw: 'everyone draws 1 card.', trade: 'pay 1 egg to draw 2 cards.',
    roam: 'if last in its row, it may move to another habitat.', echo: x[0] === 'hunt' ? 'one hunter in this row hunts again.' : 'use another brown power in this row again.',
    share: 'everyone takes 1 die. You pick who starts.', fewest: 'fewest birds in the ' + hab(x[0]) + (x[1] === 'card' ? ': draw 1 card.' : ': take 1 die.'), swap: 'swap 1 food for any other.',
    eggFood: 'pay 1 egg to gain any ' + x[0] + ' food.', payTuck: 'pay 1 ' + f + ' to tuck 2 cards here (2 points).', wFan: 'turn up 1 card per player plus 1. All pick 1, you get 2.', sift: 'draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + ', discard 1 when your turn ends.',
    layAll: 'everyone lays 1 egg on a ' + (NESTW[x[0]] || x[0]) + ' nest, you lay 2.', layAny: 'lay 1 egg on any bird.', pHunt: 'when a rival\'s hunt succeeds, take 1 die.',
    wDraw: 'draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + '.', wFood: 'gain ' + x[1] + ' ' + (FOODW[x[0]] || x[0]) + '.',
    wLayNest: 'lay 1 egg on each ' + (NESTW[x[0]] || x[0]) + '-nest bird.', wBonus: 'pick 1 of 2 bonus cards.', wFeeder: 'take every ' + f + ' in the feeder.',
    wPlay: 'play another bird in ' + (x[0] === '*' ? 'the same row.' : 'your ' + hab(x[0]) + '.'), pEgg: 'when a rival lays eggs, lay 1 on another ' + (NESTW[x[0]] || x[0]) + ' nest.', pPlay: 'when a rival plays in their ' + hab(x[0]) + ', gain 1 ' + x[1] + '.', pCache: 'when a rival gathers any ' + f + ', store 1 here (1 point).',
    pTuck: 'when a rival plays in their ' + hab(x[0]) + ', tuck a hand card here.'
  };
  if (PPX.K[k]) { var w0 = { white: 'When played', pink: "On a rival's turn", brown: 'When its row is used', teal: 'When a round ends', yellow: 'When the game ends' }[pw.col], t0 = pw.txt.charAt(0).toLowerCase() + pw.txt.slice(1); if (pw.col === 'pink' && typeof G !== 'undefined' && G && G.pl && G.pl.some(function (q) { return q.auto; })) w0 = 'Solo'; return { col: pw.col, when: w0, txt: w0 === 'Solo' ? t0.replace(/^when a rival [^,]*, /, 'when the Flock wakes your pink birds: ') : t0 }; }
  var when = pw.col === 'white' ? 'When played' : pw.col === 'pink' ? "On a rival's turn" : 'When its row is used';
  var solo = typeof G !== 'undefined' && G && G.pl && G.pl.some(function (q) { return q.auto; });
  if (solo && pw.col === 'pink') return { col: pw.col, when: 'Solo', txt: 'fires when the Rival Flock wakes your pink powers.' };   // solo: pinks fire only on the Flock's pink icon
  return { col: pw.col, when: when, txt: T[k] || pw.txt };
}
var HABW = { F: 'Forest', G: 'Grassland', W: 'Wetland' };
function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function cap1(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function bonusLine(p, id) {
  var bc = PP.BON[id], sc = PP.bonusScore(p, id), what = bc.txt.charAt(0).toLowerCase() + bc.txt.slice(1);
  if (typeof bc.sc === 'string') return sc.n + ' counted \u00b7 ' + sc.pts + ' pts now (' + bc.sc + ' each)';
  var nx = null; bc.sc.forEach(function (t) { if (!nx && sc.n < t[0]) nx = t; });
  return sc.n + (nx ? ' of ' + nx[0] : '') + ' counted \u00b7 ' + sc.pts + ' pts now' + (nx ? ', ' + nx[1] + ' pts at ' + nx[0] : ', top tier');
}
function bonusAdv(p, bid) { var out = null; p.bonus.forEach(function (id) { if (!out && PP.bonusHit(id, B[bid], null)) out = PP.BON[id].n; }); return out; }
// the star tells nothing when every bird in sight would carry it
function starOn(p, id) { return bonusAdv(p, id) && !p.hand.concat(G.tray.filter(Boolean)).every(function (x) { return bonusAdv(p, x); }); }
function bonusTiers(bc) { return bc.test && bc.test.t === 'nestCols' ? '' : typeof bc.sc === 'string' ? bc.sc + ' point' + (bc.sc === '1' ? '' : 's') + ' each' : bc.sc.map(function (t) { return t[0] + '+: ' + t[1] + ' pts'; }).join(', '); }
