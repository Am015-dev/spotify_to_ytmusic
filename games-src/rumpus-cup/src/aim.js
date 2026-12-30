// aim.js: what the cup is about (RCAim): one sentence with one picture, and the words of the bar that stands on every screen of a cup.
window.RCAim = (function () { 'use strict';
var A = RCArt, two = function () { var S = RCGame.S; return !!S && S.G.p.length === 2; };
function say(duel) { return duel || duel == null && two() ? 'Win fans. Eleven fans ahead, or most after 7 rounds, wins the cup.' : 'Win fans. After 7 rounds the two teams with most fans fight for the cup.'; }
// the sentence as a picture: I turn a card, it knocks somebody off, that brings fans, fans bring the cup
function strip() { var L = [['<span class="cb"></span>', 'Turn your cards'], ['<span class="vsf">' + A.fig('captain') + A.fig('beginner') + '</span>', 'Knock them off'], [A.fan(), 'Win fans'], [A.cup(), 'Win the cup']];
  return '<ol class="aim">' + L.map(function (x) { return '<li><span class="ap">' + x[0] + '</span><b>' + x[1] + '</b></li>'; }).join('') + '</ol>'; }
// f: see aimBar in game.js -> [what this match is worth, what that does to my place]
function bar(f) {
  if (f.scr === 'champ') return [f.champ ? 'The cup is yours!' : 'The cup is over', 'You: ' + f.now + ' of ' + f.n + ' in fans'];
  if (f.fin) return f.inFinal ? ['Win: the cup is yours!', 'The final. Fans no longer count'] : ['You missed the final', f.now + ' of ' + f.n + '. The top 2 play it'];
  if (f.two) return f.scr === 'after' ? [f.won ? '+' + f.won + ' fans for you' : 'No trophy this time', 'You ' + f.my + ', they ' + f.they + '. 11 ahead wins'] : ['Prize: ' + f.prize + ' fans', 'You ' + f.my + ', they ' + f.they + '. 11 ahead wins'];
  if (f.scr === 'after') return [f.won ? '+' + f.won + ' fans for you' : 'No trophy this time', 'You are ' + f.now + ' of ' + f.n + '. The top 2 get the final'];
  return ['Prize: ' + f.prize + ' fans', f.start ? 'Top 2 after 7 rounds play for the cup' : f.now === f.then ? (f.now === '1st' ? 'A win keeps you 1st of ' + f.n + '. Top 2: final' : 'Even a win leaves you ' + f.now + ' of ' + f.n + '. Top 2: final') : 'A win lifts you from ' + f.now + ' to ' + f.then + ' of ' + f.n + '. Top 2: final']; }
function open() { RCTitle.win('The aim', strip() + '<p class="aimt">' + say() + '</p>'); }
return { say: say, strip: strip, bar: bar, open: open };
})();
