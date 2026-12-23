/* Vale of Banners, box x12: look only. A standing castle figure on every built keep (4 shapes, by space) and a bust beside each player's points (4 heads, by seat). */
var FIG12 = {
  castle: [
    '<path d="M6 44V16H15V26H25V16H34V44Z"/><path d="M5 16V10H8V13H10V10H13V13H16V16ZM24 16V13H27V10H30V13H32V10H35V16Z"/><path class="d" d="M16 44V35Q20 30 24 35V44Z"/><path class="l" d="M9 20V31M31 20V31"/>',
    '<path d="M8 44V28H32V44Z"/><path d="M15 28V16H25V28Z"/><path d="M13 16L20 2L27 16Z"/><path d="M6 28L11 20L16 28ZM24 28L29 20L34 28Z"/><path class="d" d="M17 44V36Q20 32 23 36V44Z"/><path class="l" d="M20 19V25"/>',
    '<path d="M4 44V24H36V44Z"/><path d="M4 24V18H9V21H13V18H18V21H22V18H27V21H31V18H36V24Z"/><path d="M15 21V11H25V21Z"/><path d="M15 11V7H18V9H22V7H25V11Z"/><path class="d" d="M15 44V35Q20 29 25 35V44Z"/><path class="l" d="M8 28V38M32 28V38"/>',
    '<path d="M9 44Q6 28 10 16H30Q34 28 31 44Z"/><path d="M8 16V9H12V12H16V9H24V12H28V9H32V16Z"/><path d="M19 9V2L27 5L21 7V9Z"/><path class="d" d="M16 44V36Q20 31 24 36V44Z"/><path class="l" d="M14 20V32M26 20V32"/>'],
  bust: [
    '<path d="M7 38Q8 27 20 27T33 38Z"/><circle class="s" cx="20" cy="19" r="8"/><path d="M10 17Q8 5 20 4T30 17Q20 11 10 17Z"/><path class="l" d="M12 14Q20 6 28 12"/>',
    '<path d="M7 38Q8 27 20 27T33 38Z"/><circle class="s" cx="20" cy="18" r="8"/><path d="M11 20Q8 7 20 7T29 20Q28 13 20 13T11 20Z"/><path class="l" d="M14 33H26"/>',
    '<path d="M7 38Q8 27 20 27T33 38Z"/><circle class="s" cx="20" cy="20" r="7.5"/><path d="M12 17L19 1L28 17Q20 13 12 17Z"/><path class="l" d="M19 4Q30 9 31 24"/>',
    '<path d="M7 38Q8 27 20 27T33 38Z"/><circle class="s" cx="20" cy="18" r="8"/><path d="M11 18Q9 6 20 6T29 18Q20 9 11 18Z"/><path d="M9 17Q6 27 10 33L13 31Q11 25 12 18ZM31 17Q34 27 30 33L27 31Q29 25 28 18Z"/>'] };
function castleFig(i) { return '<svg viewBox="0 0 40 46" aria-hidden="true"><ellipse class="b" cx="20" cy="43" rx="19" ry="3"/>' + FIG12.castle[i % 4] + '</svg>'; }
function bustFig(s) { return '<svg viewBox="0 0 40 46" aria-hidden="true">' + FIG12.bust[s % 4] + '<path d="M15 38H25L29 45H11Z"/></svg>'; }
/* the colour mark of a player: the banner, or the bust with the box on */
function seatMark(s) { return bx('x12') ? h('span.ban.fig', { style: '--fig:' + VB.SEATCOL[s], html: bustFig(s) }) : h('span.ban', { style: 'background:' + VB.SEATCOL[s] }); }
