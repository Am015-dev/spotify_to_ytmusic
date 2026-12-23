/* Box "siege" on the screen: engines and despair markers on the map, words for its moves, the brave deed, its page. Rules: siege.js. Called only in a war with this box. */
var SUI = {};
SUI.svg = function (G) {   // beside the besieged walls: a tower, a catapult, how many; the markers of despair on a black plaque
  return Object.keys(G.sg.at).map(function (r) {
    var x = G.sg.at[r], p = REG[r], L = [['t', 'sg-tower', x.t], ['c', 'sg-cat', x.c]].filter(function (q) { return q[2]; }), s = '';
    L.forEach(function (q, i) { s += '<g transform="translate(' + (i * 40) + ',0) scale(.66)">' + TB.base('#5b3a1c') + '<g class="fig f-lead"><g class="up"><g class="br">' + (window.PC && PC.figure ? '<use href="#fg-' + q[1] + '"/>' : icoPath(q[0] === 't' ? 'tower' : 'fist', 0, -20, 40, '#fff')) + '</g></g></g>' + TB.plq('G', TB.num(q[2])) + '</g>'; });
    if (x.d) s += '<g transform="translate(' + (L.length * 40 - 8) + ',4)"><rect x="-13" y="-13" width="26" height="26" rx="6" fill="#17120f" stroke="#e8b63c" stroke-width="2"/>' + icoPath('skull', -5, 0, 11, '#e8b63c') + '<g class="plq" transform="translate(6,0) scale(.8)">' + TB.num(x.d) + '</g></g>';
    return '<g class="tok ch sgn tbf" data-rid="' + r + '" data-tap="r:' + r + '" transform="translate(' + (p.x + 76) + ',' + (p.y + 4) + ')"><circle class="hit" cy="-14" r="24"/><g class="tc"><g class="figs">' + s + '</g></g></g>'; }).join('');
};
SUI.label = function (m) {
  if (m.t === 'rec' && m.k === 't') return ['A siege tower', 'One more roll again in each storm', m.rid]; if (m.t === 'rec' && m.k === 'c') return ['A catapult', 'Leaves a despair marker after each storm', m.rid];
  if (m.a === 'bomb') { var x = sgHere(G, m.from); return ['A catapult throws at ' + rn(m.from), Math.min(5, x.d) + (x.d > 1 ? ' dice' : ' die') + ', only a 6 hits. It is gone then', m.from]; }
  if (m.t === 'deed') return SUI.deed(m); return null;
};
SUI.deed = function (m) { var n = Math.min(3, sgLead(G, G.pend.d, m)), w = (m.l ? [m.l + (m.l > 1 ? ' strategoi' : ' strategos')] : []).concat(m.cs.map(function (c) { return CHARS[c].short; })); return [w.join(', ').replace(/, ([^,]*)$/, ' and $1'), n + (n > 1 ? ' deed dice' : ' deed die')]; };
SUI.deedWin = function (ms) { KUI.win('Who dares the deed?', 'They leave the army and no longer lead it. Each point of leadership is a deed die, 3 at most: 2 faces strike, 2 shield, 1 asks for a sacrifice, 1 does nothing. It lasts as long as this storm and takes the place of your card now.', ms, SUI.deed); };
SUI.battle = function (B) {   // the line above a storm: what the engines and the deed do in it
  var x = sgHere(G, B.to), o = []; if (x && B.siege) { if (x.t) o.push(x.t + (x.t > 1 ? ' towers: ' + x.t + ' misses' : ' tower: 1 miss') + ' rolled again'); if (x.d) o.push(x.d + (x.d > 1 ? ' despair markers turn 1s' : ' despair marker turns a 1') + ' into ' + (x.d > 1 ? '6s' : 'a 6')); }
  if (B.deed) { var d = B.deed.r; o.push('Brave deed: ' + (d && d.length ? d.map(function (f) { return { hit: 'strike', save: 'shield', fall: 'sacrifice', '': 'nothing' }[f]; }).join(', ') : Math.min(3, sgLead(G, B, B.deed)) + ' dice')); }
  return o.length ? '<p><b>' + o.join('</b></p><p><b>') + '</b></p>' : '';
};
XBOX.siege.pages = [{ id: 'box-siege', title: 'Box: Towers and catapults', blocks: [
  ['heading', 'Engines of the Court'], ['line', 'A Levy die builds one where the Court besieges a stronghold: alone, or together with a skutatos or a Wraith. Six of each. They are no troops and leave with the siege.'],
  ['line', '<b>Siege tower</b>: in each storm one more miss is rolled again, also without strategoi. Or give it up for one more round, and no cataphract steps down.'],
  ['line', '<b>Catapult</b>: after each storm it leaves a despair marker, 5 at a place at most. In a later storm or sortie a marker turns a 1 of the Court into a 6.'],
  ['line', 'A die that attacks may launch a catapult: one battle die for each marker, only a 6 hits, nobody answers. The catapult is gone, the markers stay.'],
  ['heading', 'Brave deeds of the Empire'], ['line', 'Behind the walls, in place of a battle card: strategoi and heroes leave the army for up to 3 deed dice, one for each leadership. They lead nobody meanwhile. The deed lasts to the end of this storm, and from the next round you play cards beside it.'],
  ['line', 'Strike: 1 hit. Shield: 1 hit less. Sacrifice: one of them may fall for 2 hits less.'], ['line', 'The faces of the deed die, the catapult\'s need for a 6 and its markers staying are our own: the printed ones could not be found.']] }];
XBOX.siege.notes = [
  ['stower', 'G', function () { return FG.lift() === 'M' && sgSpots(G).length > 0; }, 'This Levy can build a tower or a catapult where you besiege.', ''],
  ['sbomb', 'G', function () { return FG.idle() && validMoves(G).some(function (m) { return m.a === 'bomb'; }); }, 'A March die can launch a catapult: one die for each marker.', ''],
  ['seng', 'D', function () { return FG.idle() && Object.keys(G.sg.at).some(function (r) { return G.sg.at[r].t; }); }, function () { return 'A siege tower at ' + rn(Object.keys(G.sg.at).filter(function (r) { return G.sg.at[r].t; })[0]) + ': he rolls more misses again. Break the siege.'; }, ''],
  ['scat', 'D', function () { return FG.idle() && Object.keys(G.sg.at).some(function (r) { return G.sg.at[r].c; }); }, function () { return 'A catapult at ' + rn(Object.keys(G.sg.at).filter(function (r) { return G.sg.at[r].c; })[0]) + ': each storm makes the next one worse.'; }, '']];
