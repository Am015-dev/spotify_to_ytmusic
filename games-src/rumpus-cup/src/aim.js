// aim.js: what the cup is about (RCAim): four pictures in a row, the window with them, and the short line "round, my fans, trophy" for the match.
window.RCAim = (function () { 'use strict';
var A = RCArt, two = function () { var S = RCGame.S; return !!S && S.G.p.length === 2; };
function strip() { var L = [['<span class="fs">' + ['goose', 'beginner', 'captain'].map(function (i) { return A.fig(i); }).join('') + '</span>', 'You pick the team'], ['<span class="vsf">' + A.fig('captain') + A.fig('beginner') + '</span>', RCMatch.HAND ? 'You turn its cards' : 'It fights by itself'], [A.fan(), 'A win brings fans'], ['<span class="fcs">' + A.face('you') + A.cup() + '</span>', two() ? 'Most fans win the cup' : 'The two with most fans play the final']];
  return '<ol class="aim">' + L.map(function (x, i) { return '<li><i>' + (i + 1) + '</i><span class="ap">' + x[0] + '</span><b>' + x[1] + '</b></li>'; }).join('') + '</ol>'; }
function now() { var f = RCGame.facts(); return f.fin ? window.RC_LAMP ? 'This is the final: who wins it takes the cup, fans no longer count. More cards last longer, but six seats are all there are, and a seventh name loses.' : 'The final: the winner takes the cup.' : 'Round ' + f.r + ' of 7. The winner takes a hidden trophy: ' + f.prize + ' fans.'; }
function short() { var f = RCGame.facts(); return f.fin ? 'The final' : 'Round ' + f.r + ' of 7'; }
function open() { RCTitle.win('The aim', strip() + '<p class="aimt">' + (two() ? 'Win matches and get their trophies: they bring fans. Eleven fans ahead wins at once.' : 'Win matches and get their trophies: they bring fans. After 7 rounds the two teams with the most fans play the final for the cup.') + '</p><p class="aimn">' + now() + '</p>'); }
return { strip: strip, now: now, short: short, open: open };
})();
