/* Gloamwar drawers: cards, nations (political track), the Lantern and the Hunt, the log, region and character info. Menu and rules (gx-help). */
function openSheet(kind, html) { UI.sheet = kind; UI.sheetAt = Date.now(); var s = $('#sheet'); s.className = s.className.replace(/\s*k-\w+/g, '') + ' k-' + kind; s.innerHTML = '<h2>' + html.title + '<button class="ib x" type="button" aria-label="Close" onclick="closeSheet()">✕</button></h2>' + html.body; s.classList.add('on'); $('#scrim').classList.add('on'); var app = $('#app'); app.setAttribute('aria-hidden', 'true'); app.inert = true; if (html.wire) html.wire(s); }
function closeSheet(ev) { if (ev && ev.type === 'click' && Date.now() - (UI.sheetAt || 0) < 450) return; UI.sheet = null; $('#sheet').classList.remove('on'); $('#scrim').classList.remove('on'); var app = $('#app'); app.removeAttribute('aria-hidden'); app.inert = false; }
function refreshSheet() { var k = UI.sheet; if (k === 'cards') openCards(UI.discardMode); else if (k === 'nations') openNations(); else if (k === 'company') openCompany(); else if (k === 'log') openLog(); }
var TYPE_NAME = { C: 'Character', A: 'Army', M: 'Muster' };
var TYPE_ICON = { C: 'char', A: 'army', M: 'muster' };
function cardHtml(cid, extra, cls) {   // a real card face: deck band, art panel (the type stamp), event text, combat half with its initiative
  var c = CARD[cid], g = c.deck[0] === 'G', ink = g ? '#f6e3d3' : '#1f1812';
  var pic = window.CARDART && CARDART[cid] && CARDIMG[CARDART[cid]], art = pic ? ' style="background-image:url(' + pic + ')"' : '';
  return '<div class="card face' + (g ? ' g' : '') + (c.tab ? ' cstay' : '') + (cls ? ' ' + cls : '') + '" data-cid="' + cid + '"><div class="cband"><span class="ctype">' + TYPE_NAME[c.type] + ' card</span>' + (c.tab ? '<span class="cdeck">stays</span>' : '') + '</div>' +
    '<div class="ct">' + c.n + '</div><div class="cart' + (pic ? '' : ' noart') + '"' + art + ' aria-hidden="true"><span class="cglyph">' + ico(TYPE_ICON[c.type], g ? '#f6e3d3' : '#1f1812', pic ? 16 : 72) + '</span></div><div class="eff">' + c.text + '</div>' +
    '<div class="cb"><span class="ini" title="Initiative: lower goes first">' + c.cb.i + '</span><span><b>' + c.cb.t + '</b> ' + c.cb.text + '</span></div>' + (extra || '') + '</div>';
}
function ordinal(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
function openCards(discard) { try { if (window.TUT && TUT.on) TUT.act({ what: 'cards' }); } catch (e) { }
  UI.discardMode = !!discard; var me = UI.side, ms = human(sideToAct(G)) && !UI.hold ? validMoves(G) : [], body = '';
  if (discard) body += '<p>Your hand holds more than 6 cards. Tap one to discard it.</p>';
  else body += '<p>' + (UI.die != null ? 'Cards your ' + FACE_NAME[G.dice[me][UI.die]] + ' die can play glow red.' : 'Pick a die first to play a card. A Decree die plays any card; Envoy, March and Levy dice play their own type.') + '</p>';
  var order = G.hand[me].slice().sort(function (a, b) { var pa = ms.some(function (m) { return m.a === 'card' && m.c === a && (UI.die == null || m.i === UI.die); }) ? 0 : 1, pb = ms.some(function (m) { return m.a === 'card' && m.c === b && (UI.die == null || m.i === UI.die); }) ? 0 : 1; return pa - pb; });
  body += '<div class="cgrid" style="--cols:' + Math.max(1, Math.min(3, G.hand[me].length)) + '">';
  order.forEach(function (cid) {
    var play = ms.filter(function (m) { return m.a === 'card' && m.c === cid && (UI.die == null || m.i === UI.die); })[0], dm = ms.filter(function (m) { return m.t === 'discard' && m.c === cid; })[0];
    var btn = discard && dm ? '<button class="btn red play" type="button" data-d="' + cid + '">Discard</button>' : play && UI.die != null ? '<button class="btn pri play" type="button" data-p="' + cid + '">Play</button>' : '';
    body += cardHtml(cid, btn, play && UI.die != null ? 'can' : (!discard && !cardPre(G, me, CARD[cid]) ? 'no' : ''));
  });
  body += '</div>';
  if (!G.hand[me].length) body += '<p>No cards in hand.</p>';
  var tb = G.table.D.concat(G.table.G); if (tb.length) { body += '<h3 class="sub">In play</h3><div class="cgrid" style="--cols:' + Math.min(3, tb.length) + '">'; tb.forEach(function (c) { body += cardHtml(c); }); body += '</div>'; }
  body += '<p style="color:var(--ink2)">Decks left: your character ' + G.deck[me + 'C'].length + ', strategy ' + G.deck[me + 'S'].length + '. Rival holds ' + G.hand[other(me)].length + ' cards.</p>';
  openSheet('cards', { title: discard ? 'Discard a card' : 'Your cards', body: body, wire: function (s) {
    s.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { var cid = b.dataset.p, m = ms.filter(function (x) { return x.a === 'card' && x.c === cid && x.i === UI.die; })[0]; if (!m || !tutOk({ type: 'tap', what: 'card', c: cid })) return; closeSheet(); apply(m); }; });
    s.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { closeSheet(); apply({ t: 'discard', c: b.dataset.d }); }; });
  } });
}
function natTok(n) { var p = G.pol[n], g = natSide(n) === 'G'; return '<span class="ntok' + (g ? ' g' : '') + (p.a ? '' : ' sleep') + '"><i style="background:' + NATIONS[n].col + '"></i>' + NATIONS[n].short + (p.a ? '' : ' (asleep)') + '</span>'; }
function openNations() {
  var body = '<p>Each nation moves down to <b>At War</b>. Only nations at war can attack and muster with dice. Sleeping Empire nations stop one step short until something wakes them: an attack, an invasion, a hero or the Relic.</p><div class="pol">';
  ['3 steps', '2 steps', '1 step', 'At War'].forEach(function (l) { body += '<div class="lab">' + l + '</div>'; });
  [3, 2, 1, 0].forEach(function (s) { body += '<div class="box' + (s === 0 ? ' war' : '') + '">' + NAT_ORDER.filter(function (n) { return G.pol[n].s === s; }).map(natTok).join('') + '</div>'; });
  body += '</div><h2 style="font-size:1.1rem">Reserves</h2><p style="font-size:.95rem">' + NAT_ORDER.map(function (n) { var r = G.R[n]; return '<b>' + NATIONS[n].short + '</b> ' + r[0] + ' skutatos, ' + r[1] + ' cataphract' + (r[2] ? ', ' + r[2] + (n === 'pt' ? ' Lamp Wraith' : ' strategos') : ''); }).join(' · ') + '</p>';
  body += '<p style="font-size:.9rem;color:var(--ink2)">Empire losses are gone for good. Night Court losses return to its reserves.</p>';
  openSheet('nations', { title: 'Nations', body: body });
}
function tileHtml(t) { var cls = 'tile' + (t.r ? ' r' : '') + (t.sp ? (HUNT_SPECIAL[t.sp].side === 'D' ? ' d' : ' sp') : ''); var face = t.v === 'eye' ? ico('eye', '#9a2117', 20) : t.v === 'die' ? 'd6' : t.v; return '<span class="' + cls + '" title="' + tileName(t) + '">' + face + '</span>'; }
function openCompany() { try { if (window.TUT && TUT.on) TUT.act({ what: 'taint' }); } catch (e) { }
  var F = G.F, me = UI.side, g = guideOf(G), body = '';
  body += '<p>The Relic carries the Relic. Walk it to the Great Furnace: reach a gate (Mavropyle or Phasma Pass), then take 5 steps on the Furnace Road. <b>12 corruption</b> and the Night Court wins.</p>';
  body += '<div class="ctype" style="font-size:.9rem;text-transform:uppercase;letter-spacing:.06em">Corruption</div><div class="track">'; for (var i = 0; i <= 12; i++) body += '<span class="' + (i === F.taint ? 'on' : i === 12 ? 'end' : '') + '">' + i + '</span>'; body += '</div>';
  body += '<p>' + (F.road >= 0 ? 'On the Furnace Road: step <b>' + F.road + ' of 5</b>.' : 'Last seen at <b>' + rn(F.loc) + '</b>, ' + gateDist(F.loc) + ' regions from a gate. Moved <b>' + F.prog + '</b> unseen.') + ' The Relic is <b>' + (F.hid ? 'hidden' : 'revealed: hide it before it moves') + '</b>.</p>';
  body += '<div class="comp">'; COMPANIONS.concat(['wretch']).forEach(function (c) { var l = G.C[c]; if (c === 'wretch' && l !== 'F') return; body += '<div class="cmp' + (c === g ? ' guide' : '') + (l === 'dead' ? ' dead' : '') + '">' + ico(CHARS[c].icon, '#1f1812', 22) + '<div><b style="font-family:var(--fell);font-weight:400">' + CHARS[c].short + '</b><br><small>' + (l === 'F' ? (c === g ? 'guide · ' : '') + 'level ' + CHARS[c].lv : l === 'dead' ? 'fallen' : rn(l)) + '</small></div></div>'; }); body += '</div>';
  if (g && CHARS[g].guide) body += '<p><b>Guide ' + CHARS[g].short + ':</b> ' + CHARS[g].guide + '</p>';
  var counts = {}; G.pool.forEach(function (t) { var k = tileName(t); counts[k] = (counts[k] || 0) + 1; });
  body += '<h2 style="font-size:1.1rem">The Watch</h2><p>Dice in the watch box: <b>' + G.hb.g + '</b> Night Court' + (G.hb.d ? ' and ' + G.hb.d + ' Empire (each makes the next roll easier)' : '') + '. Each 6 finds the Relic; then a tile is drawn.</p><div class="tiles">' + G.pool.map(tileHtml).join('') + '</div>';
  if (G.specIn.length) body += '<p>Waiting for the Furnace Road: ' + G.specIn.map(function (k) { return HUNT_SPECIAL[k].n; }).join(', ') + '.</p>';
  body += '<p>Lamps of Empire left: <b>' + G.lamps.D + '</b>. Shuttered Lamps (Night Court): <b>' + G.lamps.G + '</b>.</p>';
  openSheet('company', { title: 'The Relic', body: body });
}
function openLog() { var body = '<div class="rdl">' + $('#rival').innerHTML.replace(/ id="[^"]*"/g, '') + '</div><div style="font-size:.95rem;line-height:1.4">' + G.log.slice(-60).reverse().map(function (l) { return '<div>' + (l.k === 'turn' ? '<b>' + l.x + '</b>' : '<span style="color:' + (l.s === 'G' ? 'var(--red)' : 'var(--ink)') + '">' + l.x + '</span>') + '</div>'; }).join('') + '</div>'; openSheet('log', { title: 'Chronicle', body: body }); }
function openVP(side) { try { if (window.TUT && TUT.on) TUT.act({ what: 'vp' }); } catch (e) { }
  var lst = REGIONS.filter(function (r) { return VP[r.set] && r.nat && natSide(r.nat) !== side; });
  var body = '<p>' + (side === 'D' ? 'The Empire wins at <b>4 points</b> of Night Court cities and strongholds.' : 'The Night Court wins at <b>10 points</b> of Empire cities and strongholds.') + ' Strongholds are 2, cities 1. Checked at the end of each turn.</p>';
  body += '<p>' + lst.map(function (r) { return (G.ctl[r.id] === side ? '<b style="color:var(--red)">✓ ' : '') + r.n + ' (' + VP[r.set] + ')' + (G.ctl[r.id] === side ? '</b>' : ''); }).join(' · ') + '</p>';
  openSheet('vp', { title: (side === 'D' ? 'Empire' : 'Night Court') + ' points to win', body: body });
}
function armyText(a) { if (!a) return ''; return natsIn(a).map(function (n) { var x = a[n]; return NATIONS[n].short + ': ' + [x[0] ? x[0] + ' skutatos' : '', x[1] ? x[1] + ' cataphract' : '', x[2] ? x[2] + (n === 'pt' ? ' Lamp Wraith' : ' strategos') : ''].filter(Boolean).join(', '); }).join('<br>'); }
var WHAT = {
  t: ['Army', 'The number on the shield is its troops, the gold disc how many of them ride in armour. A Legion or March die moves it.'],
  'in': ['Besieged garrison', 'Troops shut inside their stronghold walls. Attackers need a siege to get in.'],
  co: ['The Embassy', 'Carries the Relic. Walk it to the Furnace to win; the Watch adds corruption.'],
  s: ['Settlement', 'Its plate colour shows who holds it. Strongholds give 2 points, cities 1.'],
  r: ['Region', 'One space of the map. Armies move one region per step.'] };
function regionInfo(rid, kind, extra, hint) {
  var r = REG[rid]; if (!r) return; kind = kind === 't' && extra === 'in' ? 'in' : kind || 'r'; if (kind === 's') WHAT.s[0] = { strong: 'Stronghold', city: 'City', town: 'Town', fort: 'Fortification' }[r.set] || 'Settlement';
  var w = WHAT[kind] || WHAT.r, body = '<p class="what">' + w[0] + ': ' + w[1] + '</p>' + (hint ? '<p><b>' + hint + '</b></p>' : '') + '<p>' + (r.nat ? NATIONS[r.nat].n : 'No nation') + (r.set ? ' · ' + { strong: 'stronghold (2 VP)', city: 'city (1 VP)', town: 'town', fort: 'fortification' }[r.set] : '') + (r.set && controller(G, rid) !== ownerSide(rid) ? ' · held by the ' + (controller(G, rid) === 'G' ? 'Night Court' : 'Empire') : '') + '</p>';
  if (G.A[rid]) body += '<p>' + armyText(G.A[rid]) + '</p>'; if (G.IN[rid]) body += '<p><b>Behind the walls:</b><br>' + armyText(G.IN[rid]) + '</p>';
  var cs = Object.keys(G.C).filter(function (c) { return G.C[c] === rid; }); if (cs.length) body += '<p>' + cs.map(function (c) { return '<b>' + CHARS[c].n + '</b>: ' + CHARS[c].out; }).join('<br>') + '</p>';
  if (G.F.loc === rid && G.F.road < 0) body += '<p>The Relic was last seen here.</p>';
  if (!G.A[rid] && !G.IN[rid] && !cs.length) body += '<p>Empty land. Dotted outlines are its neighbours.</p>';
  regionCard(rid, r.n, body);
}
function charInfo(c) { var d = CHARS[c]; openSheet('char', { title: d.n, body: '<p class="what">' + (d.side === 'G' ? 'Minion (dark shield): a Night Court champion. Each one gives the Night Court +1 action die.' : 'Hero (light shield): an Empire champion. Leads armies and protects the Relic.') + '</p><p>Level ' + (d.lv > 50 ? 'flies' : d.lv) + ' · leadership ' + d.ld + '</p>' + (d.guide ? '<p><b>As guide:</b> ' + d.guide + '</p>' : '') + (d.out ? '<p><b>On the map:</b> ' + d.out + '</p>' : '') }); }
function glossary() {   // every nation with its emblem and one line, then the words the game uses (all from names.js)
  var N = NAMES, row = function (k) { var x = N.nations[k], c = NATIONS[k]; return '<li class="gl-n"><i class="gl-e" style="background:' + c.col + '">' + ico(x.emblem, '#fff', 22) + '</i><div><b>' + x.n + '</b> <small>' + (c.side === 'D' ? 'Empire' : 'Night Court') + '</small><p>' + x.line + '</p></div></li>'; };
  var u = N.units, d = N.dice;
  openSheet('glossary', { title: 'Glossary', body: '<h3>Empire nations</h3><ul class="gl">' + NAT_ORDER.filter(function (k) { return NATIONS[k].side === 'D'; }).map(row).join('') + '</ul><h3>Night Court nations</h3><ul class="gl">' + NAT_ORDER.filter(function (k) { return NATIONS[k].side === 'G'; }).map(row).join('') + '</ul>'
    + '<h3>Words</h3><ul class="gl gw"><li><b>' + u.regular + '</b> take 1 hit. <b>' + u.elite + '</b> take 2. A <b>' + u.leader + '</b> lets an army re-roll misses; the Throne\'s strategoi are <b>' + u.riders + '</b>.</li><li><b>' + u.char + '</b>: heroes and dark champions; each one brings one more die.</li>'
    + '<li><b>Dice</b>: ' + Object.keys(d).map(function (f) { return d[f]; }).join(', ') + '.</li><li><b>' + N.tracks.road + '</b>: the relic\'s walk to the Furnace. <b>' + N.tracks.taint + '</b>: 12 and the relic is lost.</li></ul>' });
}
// ---------------------------------------------------------------- menu + rules
function menuInit() {
  try {
    GX.init({ key: 'gw' });
    var b = function (label, f) { var x = mk('button', 'btn', label); x.type = 'button'; x.onclick = function () { GX.close(); f(); }; return x; };
    var go = function (f) { return function () { GX.close(); f(); }; };
    GX.settings({ id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', go(function () { GXH.rules(); })]].concat(window.GWLESSONS ? [['Lessons', go(function () { GWLESSONS.open(); })]] : [],
        [['New game', go(function () { if (G && G.scn && window.CAMP) CAMP.direct(G.scn.id); else startGame({ side: UI.side, level: UI.level }); }), !!(G && !G.over)], ['Leave', go(showTitle)]]); },
      game: function (S) { S.appendChild(GX.row('Look up', [b('Glossary', function () { glossary(); }), b('Chapters', function () { CAMP.open(); })])); },
      sound: function (S) { S.appendChild(GX.row('Sound effects', GX.onoff(SND.on, function (v) { SND.on = v; ls('gw-snd', v); }))); S.appendChild(GX.row('Speed', GX.seg([['calm', 'Calm'], ['fast', 'Fast'], ['tap', 'Wait for my tap']], PACE.mode(), function (v) { PACE.setMode(v); DICE.setQuick(v === 'fast'); }, 'Game speed'))); },
      help: function (S) { try { S.appendChild(GXH.settingsRow()); } catch (e) { } },
      about: { name: 'Basileia', version: '1.0', text: 'An original world for the Game Night Shelf. Font: IM Fell English (SIL OFL). Icons: game-icons.net by Lorc and Delapouite, CC BY 3.0. Map and tokens drawn in code.' } });
    if (GX.aiDelay && !UI.fast) AIDELAY = GX.aiDelay(700);
    GX.onPref && GX.onPref(function (k) { if (k === 'ai' && !UI.fast) AIDELAY = GX.aiDelay(700); });
  } catch (e) { console.warn(e); }
}
function rp(t) { return '<div class="rpic" style="display:flex;gap:6px;align-items:center;justify-content:center;font-family:var(--fell)">' + t + '</div>'; }
var RULES = [
  { phase: ['act', 'company', 'hunt'], title: 'How to win', text: 'Empire: unmake the Relic in the Furnace, or hold 4 points of Night Court cities and strongholds. The Night Court: 12 corruption on the Relic, or 10 points of Empire cities and strongholds.', pic: function () { return rp(ico('lantern', '#9a2117', 34) + ' → ' + ico('volcano', '#6e130d', 34)); } },
  { phase: 'act', title: 'A turn', text: 'Draw a card from each deck. The Empire may declare the Relic. The Night Court sends dice to the Watch. Both roll. Then you take turns using one die each, Empire first.', pic: function () { return rp(ico('char', '#1f1812', 30) + ico('army', '#1f1812', 30) + ico('muster', '#1f1812', 30) + ico('raven', '#1f1812', 30)); } },
  { phase: 'act', title: 'Action dice', text: 'Envoy: move the Relic, heroes, Lamp Wraiths, or an army with a strategos. March: move two armies or attack. Levy: stir a nation or raise troops. Legion: march or levy. Decree: draw or play any card. Any: any of these. Watch goes to the Watch.', pic: function () { return rp(ico('will', '#1f1812', 30) + ' = any · ' + ico('eye', '#9a2117', 30) + ' = hunt'); } },
  { phase: ['company', 'act'], title: 'The Relic', text: 'Each move is one step, unseen. Then the Night Court rolls its Watch dice: every 6 finds you (easier for each move this turn). A found Relic draws a watch tile: corruption, and maybe revealed.', pic: function () { return rp(ico('eye', '#9a2117', 30) + ' 6 = found'); } },
  { phase: 'damage', title: 'Watch damage', text: 'Take the corruption, or let the guide or a random companion fall: they cut it by their level. A reveal moves the Relic up to its steps and it must hide before moving again.', pic: function () { return rp(ico('hood', '#1f1812', 30) + ' level = corruption saved'); } },
  { phase: 'company', title: 'Declaring', text: 'In the Relic phase you may place the Relic anywhere within its unseen steps. In an Empire city or stronghold it rests: 1 corruption heals and that nation wakes.', pic: function () { return rp(ico('strong', '#1f1812', 30) + ' −1 corruption'); } },
  { phase: 'company', title: 'The Furnace Road', text: 'From Mavropyle or Phasma Pass the Relic enters the Furnace Road. No Watch rolls there: each move draws a tile, the Watch tile counts every Watch die. 5 steps reach the Furnace. Standing still costs 1 corruption a turn.', pic: function () { return rp('1 · 2 · 3 · 4 · 5 → ' + ico('volcano', '#6e130d', 30)); } },
  { phase: 'act', title: 'Nations and war', text: 'Nations step down the political track to At War. Only nations at war attack or muster with dice. Sleeping Empire nations stop one step short until woken by an attack, invasion, a hero or the Relic.', pic: function () { return rp('3 → 2 → 1 → war'); } },
  { phase: 'battle', title: 'Battle', text: 'Roll one die per unit, up to 5. Hits on 5 or 6. Strategoi and heroes re-roll misses, up to 5. Each hit kills a skutatos or turns a cataphract into a skutatos. Cities and forts: the attacker needs 6s in round 1.', pic: function () { return rp('<span class="cd6 hit">5</span><span class="cd6 hit">6</span><span class="cd6">3</span>'); } },
  { phase: 'battle', title: 'Sieges and cards', text: 'A stronghold\'s defenders may go behind the walls (5 units). Storming the walls needs 6s and lasts one round, unless the attacker spends a cataphract to press on. Each round both sides may play one card for its battle half.', pic: function () { return rp(ico('strong', '#1f1812', 30) + ' 6 to hit'); } },
  { phase: 'act', title: 'Heroes and minions', text: 'Companions can leave the Relic to wake their nations and lead armies. The Night Court brings in Hierax, the Wraith-Marshal and the Voice with muster dice; the Empire can call Zoe or Kosmas. Each adds an action die.', pic: function () { return rp(ico('crown', '#1f1812', 30) + ico('wraith', '#6e130d', 30)); } },
  { phase: 'act', title: 'Imperial Lamps', text: 'Three Lamps change one Empire die to any other face, once per turn. A used Lamp passes to the Night Court, who may use it once to turn a die into the Watch.', pic: function () { return rp(ico('candle', '#1f1812', 30) + ' ×3'); } }];
function suggest() {
  if (!G || !human(sideToAct(G)) || UI.hold) return null; var m = AI.move(G, 'hard'); if (!m) return null;
  var why = 'A strong move here.', target = null;
  if (m.t === 'die') { target = function () { return document.querySelector('#mydice .die[data-is~="' + m.i + '"]'); }; why = { cmove: 'The Watch is weak now: move the Relic.', chide: 'Hide the Relic so it can move again.', dip: 'Bring a nation closer to war.', recruit: 'Raise troops where the fight is.', amove: 'March armies toward the front.', attack: 'This attack has good odds.', card: 'Play ' + (CARD[m.c] ? CARD[m.c].n : 'a card') + '.', draw: 'Draw a card for later.', nzmove: 'Fly Lamp Wraiths to the Relic to help the Watch.' }[m.a] || why; }
  else if (m.t === 'cdone') { target = function () { return document.querySelector('#acts .act'); }; why = 'Keep the Relic hidden and move on.'; }
  else if (m.to && REG[m.to]) { why = 'Choose ' + rn(m.to) + '.'; MV.focus(m.to); target = function () { return document.getElementById('rg-' + m.to); }; }
  return target ? { target: target, why: why } : null;
}
function helpInit() {
  try {
    GXH.init({ game: 'gloamwar', defaultOn: true, avoid: '.act,.die.can,#battle .btn',
      steps: { company: { target: function () { return $('#company'); }, title: 'The Relic', text: 'Declare it on a glowing region, or keep moving.' },
        act: { target: function () { return $('#mydice'); }, title: 'Your dice', text: 'Tap a die, then pick what it does.' },
        battle: { target: function () { return $('#battle'); }, title: 'Battle', text: 'Play a combat card, then fight on or stop.' } },
      rules: RULES });
    GXH.bulb({ el: '#bulbbtn', suggest: suggest, rulesFor: function () { return phaseId() || 'act'; } });
  } catch (e) { console.warn(e); }
}

// ---------------------------------------------------------------- bubbles: a card with an arrow touching its target (UI-BAR rule 10)
function bubble(html, tr, o) {
  o = o || {}; var el = document.createElement('div'); el.className = 'gwb' + (o.cls ? ' ' + o.cls : ''); el.innerHTML = html + '<i class="gwa"></i>'; el.style.visibility = 'hidden'; document.body.appendChild(el);
  var br = document.getElementById('board').getBoundingClientRect(), V = { l: 6, t: Math.max(6, br.top + 4), r: innerWidth - 6, b: Math.min(innerHeight - 6, br.bottom - 4) };
  var w = el.offsetWidth, h = el.offsetHeight, A = 12, G2 = 6, cx = (tr.left + tr.right) / 2, cy = (tr.top + tr.bottom) / 2, clampX = function (x) { return Math.max(V.l, Math.min(V.r - w, x)); }, clampY = function (y) { return Math.max(V.t, Math.min(V.b - h, y)); };
  var cand = [
    { side: 'below', room: V.b - tr.bottom, x: clampX(cx - w / 2), y: tr.bottom + A + G2 }, { side: 'above', room: tr.top - V.t, x: clampX(cx - w / 2), y: tr.top - A - G2 - h },
    { side: 'right', room: V.r - tr.right, x: tr.right + A + G2, y: clampY(cy - h / 2) }, { side: 'left', room: tr.left - V.l, x: tr.left - A - G2 - w, y: clampY(cy - h / 2) }];
  var fits = function (c) { return c.x >= V.l - 0.5 && c.y >= V.t - 0.5 && c.x + w <= V.r + 0.5 && c.y + h <= V.b + 0.5; };
  var pick = cand.filter(fits).sort(function (a, b) { return b.room - a.room; })[0] || cand.slice().sort(function (a, b) { return b.room - a.room; })[0];
  var x = Math.max(V.l, Math.min(V.r - w, pick.x)), y = Math.max(V.t, Math.min(V.b - h, pick.y)), ar = el.querySelector('.gwa');
  el.className += ' s-' + pick.side; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.visibility = '';
  if (pick.side === 'below' || pick.side === 'above') { ar.style.left = Math.max(14, Math.min(w - 14, cx - x)) - 8 + 'px'; } else { ar.style.top = Math.max(14, Math.min(h - 14, cy - y)) - 8 + 'px'; }
  el.dataset.side = pick.side; el._tr = tr; return el;
}
function closeBubble(b) { if (b && b.parentNode) b.parentNode.removeChild(b); }
function tip(text, tr) { closeBubble(UI.tipEl); UI.tipEl = bubble('<span>' + text + '</span>', tr, { cls: 'tip' }); var e = UI.tipEl; clearTimeout(UI.tipT); UI.tipT = setTimeout(function () { closeBubble(e); }, 7000); if (e) e.onclick = function () { closeBubble(e); }; }
function closeRCard() { if (UI.rcard) { closeBubble(UI.rcard); UI.rcard = null; try { MV.setSel(null); } catch (e) { } document.removeEventListener('pointerdown', UI.rcardOff, true); } }
function regionCard(rid, title, body) {
  closeRCard(); MV.setSel(rid);
  var el = bubble('<h3>' + title + '<button class="x" type="button" aria-label="Close">✕</button></h3>' + body, MV.rectOf(rid), { cls: 'rcard' });
  el.querySelector('.x').onclick = closeRCard; UI.rcard = el;
  UI.rcardOff = function (e) { if (!el.contains(e.target)) closeRCard(); };
  setTimeout(function () { document.addEventListener('pointerdown', UI.rcardOff, true); }, 0);
}
