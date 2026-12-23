// boxes: "Boxes and maps", the page behind the title button: which map, which optional rules, which expansions. Every switch is off in the first game;
// the choice is remembered. A new option = one line in OPTS (its key goes straight into VT.newGame).
var OPTS = [
  { k: 'salt', n: 'Salt', t: 'Salt cities. Salt stands for any other good.' },
  { k: 'forum', n: 'Forum tiles', t: 'Start with a blue tile. Each Herald takes one more.' },
  { k: 'auction', n: 'Tile auction', t: 'Bid points for your first forum tile.' },
  { k: 'forum8', n: 'Eight more tiles', t: 'The small forum box, alone or mixed in.' },
  { k: 'fish', n: 'Fish market', t: 'Regions give fish. Pay fish at the harbour stalls before your card.' },
  { k: 'hill', n: 'Hillside market', t: 'The other side of the fish market: one step per turn, two stalls each.' },
  { k: 'venus', n: 'Partners box, solo cards', t: 'The Scholar, two-in-one cards and the seventh patron.' },
  { k: 'team', n: 'Play in teams', t: 'Two against two, or three teams. Your partner sits opposite.' },
  { k: 'lone', n: 'Nemo, the lone rival', t: 'Play alone, or two as a team, against a rival who answers every card.' },
  { k: 'camp', n: 'Campaign against Nemo', t: 'Alone: each win lowers your points at the start, until you begin at 0.' },
  { k: 'third', n: 'Nemo as third player', t: 'Two players, and Nemo fills the third seat.' },
  { k: 'early', n: 'Early scoring', t: 'Your first Herald counts your points. Best gets 2 coins, second 1.' },
  { k: 'rich', n: 'Coins instead of goods', t: 'Start with an empty storehouse and 25 coins or more.' }];
function loadOpts() { try { UI.opt = JSON.parse(LS.get('opt')) || {}; } catch (e) { UI.opt = {}; } UI.map = LS.get('map') || null; }
function optsOn() { return OPTS.filter(function (o) { return UI.opt[o.k]; }); }
function seatChoices() { return UI.opt && UI.opt.lone ? [1, 2] : UI.opt && UI.opt.third ? [2] : UI.opt && UI.opt.team ? [4, 6] : [2, 3, 4, 5]; }
function mapList() { return D.mapsFor(UI.np).filter(function (m) { return !D.MAPS[m].SEAS || !(UI.opt.lone || UI.opt.third); }); }   // Nemo has no rules for the Open Sea
function mapNow() { var m = mapList(); return m.indexOf(UI.map) >= 0 ? UI.map : m[0]; }
function boxLine() { var on = optsOn(); return on.length ? 'With: ' + on.map(function (o) { return o.n.toLowerCase(); }).join(', ') + '.' : ''; }
function showBoxes() {
  var maps = mapList(), now = mapNow();
  drawer('Boxes and maps', '<h3 class="ph">Map for ' + UI.np + ' players</h3><div class="bxs" role="radiogroup" aria-label="Map">' + maps.map(function (m) {
    return '<button type="button" class="bx" role="radio" data-map="' + m + '" aria-checked="' + (m === now) + '"><b>' + D.mapName(m) + '</b><span>' + D.MAPS[m].PROVS.length + ' regions, ' + D.MAPS[m].CITIES.filter(function (c) { return c.L; }).length + ' cities' + (D.MAPS[m].t ? '. ' + D.MAPS[m].t : '') + '</span></button>'; }).join('') + '</div>' +
    '<h3 class="ph">Boxes and extra rules</h3><div class="bxs">' + OPTS.map(function (o) {
      return '<button type="button" class="bx" role="switch" data-opt="' + o.k + '" aria-checked="' + !!UI.opt[o.k] + '"><b>' + o.n + ': ' + (UI.opt[o.k] ? 'on' : 'off') + '</b><span>' + o.t + '</span></button>'; }).join('') + '</div>' + levelHTML());
  $('#drawer').querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { UI.opt.lvl = +b.getAttribute('data-lv'); LS.set('opt', JSON.stringify(UI.opt)); again('[data-lv="' + UI.opt.lvl + '"]'); }; });
  function again(sel) { showTitle(); showBoxes(); var b = $('#drawer ' + sel); if (b) b.focus(); }
  $('#drawer').querySelectorAll('[data-map]').forEach(function (b) { b.onclick = function () { UI.map = b.getAttribute('data-map'); LS.set('map', UI.map); again('[data-map="' + UI.map + '"]'); }; });
  $('#drawer').querySelectorAll('[data-opt]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-opt'); UI.opt[k] = UI.opt[k] ? 0 : 1; if (UI.opt[k] && k === 'team') UI.opt.venus = 0; if (UI.opt[k] && k === 'venus') UI.opt.team = 0; if (UI.opt[k]) ({ lone: ['third', 'team', 'venus'], third: ['lone', 'camp', 'team', 'venus'], team: ['lone', 'third', 'camp'], venus: ['lone', 'third', 'camp'], camp: ['third', 'team', 'venus'] }[k] || []).forEach(function (x) { UI.opt[x] = 0; }); if (k === 'camp' && UI.opt.camp) UI.opt.lone = 1; if (k === 'lone' && !UI.opt.lone) UI.opt.camp = 0; if (UI.opt[k] && k === 'fish') UI.opt.hill = 0; if (UI.opt[k] && k === 'hill') UI.opt.fish = 0; if (seatChoices().indexOf(UI.np) < 0) { UI.np = seatChoices()[0]; LS.set('np', UI.np); } LS.set('opt', JSON.stringify(UI.opt)); again('[data-opt="' + k + '"]'); }; });
}
