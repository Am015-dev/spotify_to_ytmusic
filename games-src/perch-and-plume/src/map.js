// ===================== map.js: the pair map (box x3, 2 players). It lies on the goal board; on the phone it is small there and comes up large when I put
// a token down or touch it. Everything is drawn from the picture of the table (snap): s.map = who has which space, s.kept = tokens kept beside it. =====================
var MAPC = { F: '#bfe0b0', G: '#ffe09a', W: '#b9e2f5' };
function tokenSVG(seat) { var c = CUBEC[seat % CUBEC.length]; return cSVG(CK.c(20, 20, 17, c[0], ' stroke-width="3.4"') + CK.p('M9 24 Q12 12 21 12 L31 17 L23 20 Q22 28 9 24Z', c[1], ' stroke-width="2.2"') + CK.c(21.500, 16.500, 1.5, '#2b2135', ' stroke="none"')); }   // a disc with a small bird on it
function headSVG(d) { return cSVG('<g transform="' + (d === 'R' ? 'translate(40 0) scale(-1 1)' : '') + '">' + CK.p('M14 36 Q15 28 12 24 L2 20 L12 15 Q15 5 25 6 Q36 8 35 22 Q34 29 36 36Z', '#fff3d6') + CK.c(20, 15, 2.6, '#2b2135', ' stroke="none"') + '</g>'); }
function markHTML(k) { return k === 'big' || k === 'small' ? '<b class="mw">' + (k === 'big' ? '50+' : '<50') + '</b>' : k === 'L' || k === 'R' ? headSVG(k) : PP.FOODS.indexOf(k) >= 0 ? foodIcon(k) : nestPic(k, 0); }
var MARKW = { bowl: 'bowl nest', cavity: 'cavity nest', ground: 'ground nest', platform: 'platform nest', big: 'wings from 50 cm', small: 'wings under 50 cm', L: 'looks left', R: 'looks right' }, GIFTW = { die: ', gives a food', egg: ', gives an egg', card: ', gives a card' };
var MAPKEY = '<div class="mkey">50+ or &lt;50: wings in cm. Bird head: looks left or right.</div>';
function mapHTML(s, opts) {
  var bg = '', ln = '', at = function (i) { var y = Math.floor(i / 6); return [(i % 6) * 10 + 5 + (y % 2) * 5, y * 10 + 5]; }, mine = PP.mapGroup({ pair: { m: s.map } }, UI.view);
  PP.PMAP.forEach(function (p, i) { var a = at(i); bg += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="7.4" fill="' + MAPC[p[0]] + '"/>'; PP.mapNear(i).forEach(function (j) { if (j > i) { var b = at(j); ln += 'M' + a + ' L' + b + ' '; } }); });
  var pic = window.gxExp && gxExp('pair_map');   // a painted map when there is one, else the drawn one
  return '<div class="pmap"' + (pic ? ' style="background:url(' + pic + ') center/100% 100%"' : '') + '><svg viewBox="0 0 65 60" preserveAspectRatio="none" aria-hidden="true">' + (pic ? '' : bg) + '<path d="' + ln + '" stroke="#2b2135" stroke-opacity=".34" stroke-width=".5" stroke-dasharray="1 .9"/></svg>' + PP.PMAP.map(function (p, i) {
    var a = at(i), o = s.map[i], on = opts && opts.indexOf(i) >= 0;
    return '<button type="button" class="ms' + (o != null ? ' has' + (o === UI.view && mine.indexOf(i) >= 0 && mine.length > 1 ? ' grp' : '') : '') + '" data-a="mark" data-i="' + i + '"' + (on ? ' data-legal' : '') + ' style="left:' + a[0] / .65 + '%;top:' + a[1] / .6 + '%" aria-label="' + HABN['FGW'.indexOf(p[0])] + ', ' + (MARKW[p[1]] || p[1]) + (GIFTW[p[2]] || '') + (o != null ? ', token of ' + esc(whoIs(o)) : '') + '">' +
      (o != null ? tokenSVG(o) : '<span class="mk' + (nestLike(p[1]) ? ' nst2' : '') + '">' + markHTML(p[1]) + '</span>' + (p[2] ? '<i class="mb">' + (p[2] === 'die' ? foodIcon('any') : p[2] === 'egg' ? eggIcon() : '<i class="cardback"></i>') + '</i>' : '')) + '</button>'; }).join('') + '</div>';
}
function nestLike(k) { return k in { bowl: 1, cavity: 1, ground: 1, platform: 1 }; }
function markOpts() { return myTurn() && G.q && G.q.h === 'mark' ? G.q.d.opts : null; }
// the goal board of the pair map: the map, then one line for each round
function drawPairGoals(s) {
  setH($('#goals'), '<div class="gh"><b>Round ' + Math.min(s.round + 1, G.rounds) + ' of ' + G.rounds + '</b><span>Only the leader scores</span></div>' + (isPhone() ? '<div class="mapsm" data-a="mark" data-i="0" role="button" tabindex="0" aria-label="Show the map">' + mapHTML(s) + '</div>' : mapHTML(s, markOpts())) + '<div class="pg">' + (isPhone() ? '<div class="mkey">Only the leader scores.</div>' : '') + G.goals.map(function (gid, r) {
    var res = s.gres[r], now = r === s.round && s.phase !== 'over', cnt = res ? res.cnt : s.pl.map(function (p) { return p.gc[r]; }), o = [UI.view, 1 - UI.view];
    return '<div class="gr' + (now ? ' now' : '') + (res ? ' done' : '') + '" data-r="' + r + '" data-gx="goalsd" role="button" tabindex="0"><i>' + (r + 1) + '</i><div class="gtx"><b>' + esc(PP.GOL[gid].n) + '</b></div><div class="gp">' + (res ? o.map(function (i) { return res.pts[i] ? '<span class="pt">' + cube(i) + '<b>+' + res.pts[i] + '</b></span>' : ''; }).join('') : '<small>+' + (r + 2) + '</small><u>' + o.map(function (i) { return cnt[i]; }).join(':') + '</u>') + '</div></div>'; }).join('') +
    (isPhone() ? '' : MAPKEY) + '<div class="kept">' + [UI.view, 1 - UI.view].map(function (i) { return '<span>' + esc(whoIs(i)) + ': largest group <b>' + (s.pl[i].score.map || 0) + '</b>' + (s.kept[i] ? ', kept ' + new Array(s.kept[i] + 1).join('<i class="tk">' + tokenSVG(i) + '</i>') : '') + '</span>'; }).join('') + '</div></div>');
}
// the phone: the map comes up over my cards while a token is put down, or when I touch the small one
function mapSheet() {
  var o = markOpts(), el = $('#mapbig'), on = G && G.pair && isPhone() && (o || UI.mapUp) && G.phase === 'play'; el.hidden = !on; if (!on) { UI.mapUp = false; return; }
  setH(el, '<div class="mt"><b>' + (o ? markLine() : 'The map: ' + pl(PP.mapGroup(G, UI.view).length, 'token') + ' in your largest group') + '</b>' + (o ? mvBtn({ t: 'mark', i: -1 }, 'Keep it', 'sm') : aBtn('mapup', 'Close', 'sm')) + '</div>' + mapHTML(S(), o) + MAPKEY);
}
function markLine() { return (G.q.d.n > 1 ? 'Two tokens: put one' : 'Put your token') + ' on a lit space.'; }
