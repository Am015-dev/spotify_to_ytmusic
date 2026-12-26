// "Boxes and cards" (shell/gx-boxes.js) for this game: every card, company, goal and prize, box by box. book = the published number (coverage.json).
// The switches are those of a new game (NG, boxes.js); cards wear the game's own face (art.js).
var BXP = (function () {
  var BOOK = { base: 231, x1: 95, x2: 20, x3: 56, x4: 47, x5: 65, x6: 63, x7: 54, x8: 20, x9: 20, x10: 70, x11: 78 }, IDX = {}, sets = null;
  // the goals and prizes of the maps: lay each map out once, then put back the one on the table
  function mapSets() {
    if (sets) return sets; sets = {}; var L = [['base', '', 'the first map']]; BOX.forEach(function (b) { (b.maps || []).forEach(function (m) { L.push([b.k, m[0], m[1]]); }); });
    L.forEach(function (l) { var x = { x3: !!l[1], x5: !!l[1], x6: !!l[1] }, own = function (a) { return l[1] ? a.slice(0, -1) : a.slice(); }; if (l[1]) x[l[0]] = l[1]; OH.MAP.use(x); (sets[l[0]] = sets[l[0]] || []).push({ n: l[2], g: own(OH.MAP.MILESTONES), p: own(OH.MAP.AWARDS) }); });
    OH.MAP.use({ x3: true }); sets.x3 = [{ n: '', g: OH.MAP.MILESTONES.slice(-1), p: OH.MAP.AWARDS.slice(-1) }]; OH.MAP.use(OH.G ? OH.G.x : {}); return sets;
  }
  function ids(t, l, from) { return l.map(function (c, i) { var id = t + ':' + (c.id || from + '.' + i); IDX[id] = c; return id; }); }
  function signs(k) { return (mapSets()[k] || []).reduce(function (r, m, i) { var w = m.n ? ' of ' + m.n : ' for every map'; return r.concat([{ k: 'g' + i, l: 'Goals' + w, ids: ids('g', m.g, k + i) }, { k: 'p' + i, l: 'Prizes' + w, ids: ids('z', m.p, k + i) }]); }, []); }
  function vals(o) { return Object.keys(o).map(function (k) { return o[k]; }); }
  function groups(k) {
    var X = k === 'base' ? { cards: OH_DATA.cards, corps: OH_DATA.corps, openers: [] } : OH.EXT[k], g = [], is = function (t) { return X.cards.filter(function (c) { return c.type === t; }); };
    if (X) g.push({ k: 'op', l: 'Head starts', ids: ids('c', X.openers) }, { k: 'co', l: 'Companies', ids: ids('c', X.corps.filter(function (c) { return !/x$/.test(c.id); })) }, { k: 'auto', l: 'One-time projects', ids: ids('c', is('auto')) }, { k: 'act', l: 'Lasting projects', ids: ids('c', is('active')) }, { k: 'ev', l: 'Event projects', ids: ids('c', is('event')) });   // a company with a closed side is one card
    if (k === 'x6') g.push({ k: 'ce', l: 'Council events', ids: ids('v', X.events) }, { k: 'pa', l: 'Parties', ids: ids('y', vals(OH.MAP.PARTY), 'pa') });
    if (k === 'x5') g.push({ k: 'ou', l: 'Outposts', ids: ids('o', vals(OH.MAP.OUT), 'ou') });
    if (k === 'x10') g.push({ k: 'g', l: 'Goals', ids: ids('g', OH.MAP.MORE.BOX.g.map(function (i) { return OH.MAP.MORE.GOALS[i]; }), k) }, { k: 'p', l: 'Prizes', ids: ids('z', OH.MAP.MORE.BOX.p.map(function (i) { return OH.MAP.MORE.PRIZES[i]; }), k) });
    if (k === 'x11') { var L = OH_LONE, b = []; Object.keys(L.BONUS).forEach(function (i) { var one = ids('b', [Object.assign({ id: i }, L.BONUS[i])])[0]; for (var n = i === 'lb08' ? 7 : 1; n--;) b.push(one); }); g.push({ k: 'bo', l: 'Bonus cards', note: 'The contest card is printed 7 times, for different maps. Here one card knows them all.', ids: b }, { k: 'rc', l: 'Rival companies', ids: ids('r', Object.keys(L.CORP).map(function (i) { return Object.assign({ id: i }, L.CORP[i]); })) }); }
    return g.concat(signs(k));
  }
  var TY = { auto: 'One-time project', active: 'Lasting project', event: 'Event project', opener: 'Head start' }, NEED = { x3: 'the sister planet', x5: 'the outposts', x6: 'the council', x4: 'the head starts' };
  function sign(i) { var s = ''; try { s = A.kindIcon(i) || A.gl(i); } catch (e) { } return '<span class="bpsign">' + (s || A.gl('cup')) + '</span>'; }
  function card(id) {
    var c = IDX[id], t = id[0], need = [].concat(c.need && t !== 'g' ? c.need : [], c.need_box || []).filter(function (k) { return NEED[k]; }), foot = need.length ? ['Stays out unless ' + need.map(function (k) { return NEED[k]; }).join(' and ') + (need.length > 1 ? ' are' : ' is') + ' in the game.'] : [];
    if (t === 'c') return { n: c.name, ty: c.type ? TY[c.type] + (c.type === 'opener' ? ', free' : ', costs ' + c.cost + ' credits') : 'Company, starts with ' + c.mc + ' credits', face: A.face(c, { flat: 1 }), x: (c.req ? reqSay(c.req) : '') + c.text, foot: (c.flavor ? [c.flavor] : []).concat(foot) };
    if (t === 'v') return { n: c.name, ty: 'Council event', x: c.text, y: [['Brings a delegate to', OH.MAP.PARTY[c.up].name + ', later to ' + OH.MAP.PARTY[c.now].name]], foot: foot };
    if (t === 'y') return { n: c.name, ty: 'Party', x: c.policy, y: [['When it takes power', c.bonus]] };
    if (t === 'o') return { n: c.name, ty: 'Outpost, 7 steps', pic: sign(c.i), x: 'Its marker climbs each generation. Trade with it, or settle it.', y: [['Steps', c.steps.map(function (s) { return { mc: 'credit production', energy: 'energy production', plant: 'plant production' }[s] || s; }).join(', ')]] };
    if (t === 'b' || t === 'r') return { n: c.name, ty: t === 'b' ? 'Bonus card of the lone rival' : 'Company of the lone rival', pic: root_pic(c.id), x: c.text, foot: foot };
    return { n: c.name, ty: t === 'g' ? 'Goal, 5 points for the first' : 'Prize, 5 and 2 points at the end', pic: sign(c.i), x: c.text + '.', foot: foot };
  }
  function root_pic(id) { try { return OHPIC.pic(id); } catch (e) { return ''; } }
  function box(k, n, d) { var tiles = /^x(2|8|9|10)$/.test(k); return { b: k, n: n, d: d, k: k === 'base' || k === 'x11' ? null : [k], book: BOOK[k], what: tiles ? 'goals and prizes' : /^(base|x3|x5|x6)$/.test(k) ? 'cards and tiles' : 'cards', groups: function () { return groups(k); } }; }
  var L = [box('base', 'Base box', '208 projects, 13 companies, 5 goals and 5 prizes.')].concat(BOX.slice().sort(function (a, b) { return +a.k.slice(1) - +b.k.slice(1); }).map(function (b) { return box(b.k, b.name, b.line || 'Play alone against a rival made of cards.'); }));
  L.forEach(function (b) { if (b.b === 'x11') { b.inL = 'play alone'; b.inT = 'choose it under Play, Alone'; } var m = (BOX.filter(function (x) { return x.k === b.b; })[0] || {}).maps; if (m) b.p = 'The maps ' + m.map(function (x) { return x[1]; }).join(' and ') + '. Choose the map under Play.'; });
  return GXBOX({ boxes: L, card: card, get: function (k) { return !!NG[k]; }, title: function () { return !UI.on; }, play: function () { newWin(); }, render: function () { if (UI.on) { if (OH.sideToAct() === 0 && !UI.busy) mine(); } else title(); },
    put: function (k, v) { if (!v) NG[k] = false; else if (!NG[k]) NG[k] = true; if (k === 'x7' && v && !NG.x4) NG.x4 = true; if (k === 'x4' && !v) NG.x7 = false; },
    save: function () { if (NG.map && NG.map !== 'any' && !maps(NG).some(function (m) { return m[0] === NG.map; }) || !maps(NG).length) NG.map = ''; LS.set('oh3_ng2', NG); } });
})();
