// Ochre Horizon art: resource cubes, tag discs, effect symbols, card faces, the red plain behind the table, the planet's tiles and the rivals' faces.
(function (root) {
  var RES = {
    mc: { name: 'credits', one: 'credit', col: '#f0b92f', dark: '#9a6a10', fg: '#3a2405' }, steel: { name: 'steel', one: 'steel', col: '#a8643a', dark: '#6b3818', fg: '#fff' },
    ti: { name: 'titanium', one: 'titanium', col: '#5d6b7c', dark: '#333e4b', fg: '#fff' }, plant: { name: 'plants', one: 'plant', col: '#4f9140', dark: '#2c5a24', fg: '#fff' },
    energy: { name: 'energy', one: 'energy', col: '#8a55c8', dark: '#52298a', fg: '#fff' }, heat: { name: 'heat', one: 'heat', col: '#d8452a', dark: '#8a2413', fg: '#fff' }
  };
  var TAG = { building: ['#8a5432', 'Building'], space: ['#1f2547', 'Space'], science: ['#e9e3cf', 'Science'], power: ['#8a55c8', 'Power'], earth: ['#2f78ad', 'Earth'], jovian: ['#c98438', 'Jovian'], plant: ['#4f9140', 'Plant'], microbe: ['#8aa83a', 'Microbe'], animal: ['#3f7a55', 'Animal'], city: ['#767f8c', 'City'], event: ['#c23a3a', 'Event'], wild: ['#f6e8c6', 'Wild (any)'], Zohra: ['#c9962f', 'Zohra'] };
  var KIND = { auto: 'Project', active: 'Lasting', event: 'Event', opener: 'Head start' };
  var PCOL = ['#e2562f', '#2a9d94', '#8462cf', '#d99a1c', '#3b7dd8'];
  // glyphs in a 24 x 24 box, painted with currentColor
  var g = {
    mc: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 9.4a4 4 0 1 0 0 5.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    steel: '<path d="M4 17l3-9h10l3 9z" fill="currentColor"/><path d="M7 8l2-3h6l2 3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    ti: '<path d="M12 3l2.3 6.3L21 9.6l-5.3 4.1 1.9 6.6L12 16.6l-5.6 3.7 1.9-6.6L3 9.6l6.7-.3z" fill="currentColor"/>',
    plant: '<path d="M12 21v-9M12 14C6 14 4 9.5 4 5.5c5 0 8 3 8 8.500zM12 16.500c5 0 8-3 8-8-5 0-8 3-8 8z" fill="currentColor" stroke="currentColor" stroke-width="1.2"/>',
    energy: '<path d="M14 2L5 14h6l-2 8 10-13h-6z" fill="currentColor"/>',
    heat: '<path d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 0 2 1 3 2 3 1-3 0-6 2-9z" fill="currentColor"/>',
    card: '<rect x="6" y="3" width="12" height="18" rx="2" fill="currentColor"/><path d="M9 8h6M9 12h6" stroke="#fff" stroke-width="1.8"/>',
    temp: '<path d="M9.500 5a2.500 2.500 0 0 1 5 0v8.500a4.500 4.500 0 1 1-5 0z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="17" r="2.6" fill="currentColor"/><path d="M12 15V8" stroke="currentColor" stroke-width="2.2"/>',
    oxy: '<circle cx="9" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.6"/><text x="19" y="19" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor">2</text>',
    tr: '<circle cx="12" cy="14" r="7" fill="currentColor"/><path d="M12 11V1.500M8.500 5L12 1.500 15.500 5" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    building: '<path d="M4 20v-7l5-3v3l5-3v3l6-3v10z" fill="currentColor"/><path d="M15 10V4h3v5" fill="currentColor"/>',
    space: '<path d="M12 3l1.500 7.500L21 12l-7.500 1.500L12 21l-1.500-7.500L3 12l7.500-1.500z" fill="currentColor"/>',
    science: '<g fill="none" stroke="currentColor" stroke-width="1.7"><ellipse cx="12" cy="12" rx="9.5" ry="3.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    earth: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 8q4-1 6 1t-1 5-4 1zM13 13q4-1 5 1l-3 5-3-3z" fill="currentColor"/>',
    jovian: '<circle cx="12" cy="12" r="6" fill="currentColor"/><ellipse cx="12" cy="12" rx="11" ry="3" fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(-18 12 12)"/>',
    microbe: '<circle cx="9" cy="10" r="5" fill="currentColor"/><circle cx="16.5" cy="15.5" r="3.6" fill="currentColor"/><circle cx="16.5" cy="6" r="2" fill="currentColor"/>',
    animal: '<ellipse cx="12" cy="16" rx="5" ry="4" fill="currentColor"/><circle cx="5.5" cy="11" r="2.2" fill="currentColor"/><circle cx="9.5" cy="7" r="2.3" fill="currentColor"/><circle cx="14.5" cy="7" r="2.3" fill="currentColor"/><circle cx="18.5" cy="11" r="2.2" fill="currentColor"/>',
    fighter: '<path d="M12 2l3 9 7 6-7-1-3 5-3-5-7 1 7-6z" fill="currentColor"/>',
    event: '<path d="M4 12h11M11 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.2"/>',
    city: '<path d="M4 20v-9h5V5h6v4h5v11z" fill="currentColor"/>', greenery: '<path d="M12 2l6 9h-3l5 7H4l5-7H6z" fill="currentColor"/><path d="M12 18v4" stroke="currentColor" stroke-width="2"/>',
    ocean: '<path d="M2 11q3-5 6.500 0t6.500 0 7 0M2 17q3-5 6.500 0t6.500 0 7 0" fill="none" stroke="currentColor" stroke-width="2.6"/>', special: '<path d="M12 4l7 5v8l-7 4-7-4V9z" fill="currentColor"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', any: '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21q0-9 8-9t8 9z" fill="currentColor"/>',
    undo: '<path d="M9 5L4 10l5 5M5 10h9a5.500 5.500 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1.500 2 1.500 3h5c0-1 .5-2 1.500-3A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    cup: '<path d="M6 3h12v5a6 6 0 0 1-12 0zM9 18h6v3H9zM11 13h2v5h-2z" fill="currentColor"/>'
  };
  g.disease = '<circle cx="12" cy="12" r="5.500" fill="currentColor"/><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.200"/>'; g.tower = '<path d="M12 1l4 7v14H8V8z" fill="currentColor"/><path d="M2 22h20" stroke="currentColor" stroke-width="2.400"/>';
  g.Zohra = '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.500 9q5-3 8 0t7 0M4.500 14.500q4-3 8 0t7 0" fill="none" stroke="currentColor" stroke-width="2"/>'; g.floater = '<path d="M12 2a7 7 0 0 1 7 7c0 4-4 5-4.500 8h-5C9 14 5 13 5 9a7 7 0 0 1 7-7z" fill="currentColor"/><path d="M9.500 18.500h5V22h-5z" fill="currentColor"/>'; g.camp = '<path d="M12 4L2 20h20zM12 11l-4 9h8z" fill="currentColor" fill-rule="evenodd"/>'; g.ship = '<path d="M12 2c4 4 5 8 5 13H7C7 10 8 6 12 2zM7 12l-4 6h4zM17 12l4 6h-4zM9 17h6l-3 5z" fill="currentColor"/>'; g.outpost = '<path d="M3 19a9 9 0 0 1 18 0z" fill="currentColor"/><path d="M12 10V3h6l-2 2 2 2h-6" fill="currentColor" stroke="currentColor"/>'; g.lock = '<path d="M5 11h14v10H5z" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/>'; g.council = '<path d="M3 9l9-6 9 6zM5 10h3v8H5zM10.500 10h3v8h-3zM16 10h3v8h-3zM3 19h18v3H3z" fill="currentColor"/>'; g.cube = '<path d="M12 2l9 5v10l-9 5-9-5V7z" fill="currentColor"/>'; g.asteroid = '<path d="M8 4l7-1 5 5 1 7-5 5-8 1-5-5V9z" fill="currentColor"/>';
  g.power = g.energy; g.wild = '<path d="M12 3v18M4 7.500l16 9M20 7.500l-16 9" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/>'; g.gift = '<path d="M4 10h16v11H4z" fill="currentColor"/><path d="M3 6.500h18V10H3zM12 6C9 1 5 3 7 6M12 6c3-5 7-3 5 0" fill="none" stroke="currentColor" stroke-width="2"/>';
  var ARW = function (d) { return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'; };
  g.look = '<path d="M2 12q10-11 20 0q-10 11-20 0z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>';
  g.swap = ARW('M4 8h14M14 4l4 4-4 4') + ARW('M20 16H6M10 12l-4 4 4 4'); g.cycle = ARW('M19 12a7 7 0 1 1-2.100-5M19 3v4.500h-4.500');
  g.claim = '<path d="M6 21V3" stroke="currentColor" stroke-width="2.6"/><path d="M6 4h13l-3.500 4 3.500 4H6z" fill="currentColor"/>'; g.protect = '<path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z" fill="currentColor"/>';
  function gl(k) { return '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true">' + (g[k] || '') + '</svg>'; }
  // one cube / coin: the same object in the stock, on cards, on the map and in the harvest
  function cube(r, n) { var R = RES[r]; return '<i class="cu ' + r + '" style="--c:' + R.col + ';--d:' + R.dark + ';color:' + R.fg + '">' + (r === 'mc' && n !== undefined ? '<b>' + n + '</b>' : gl(r)) + '</i>'; }
  function tag(t, any) { return '<i class="tg' + (any ? ' any' : '') + '" style="background:' + TAG[t][0] + ';color:' + (t === 'science' || t === 'wild' ? '#27323a' : '#fff') + '" title="' + TAG[t][1] + '">' + gl(t) + '</i>'; }
  function hx(t) { return '<i class="hx ' + t + '">' + gl(t) + '</i>'; }
  function gb(k) { return '<i class="gb cd">' + gl(k) + '</i>'; }
  function q(t) { return '<b class="q">' + t + '</b>'; }
  function kindIcon(k) { return '<i class="cu" style="--c:#efe2c0;--d:#a08a5c;color:' + ({ microbe: '#5f7a20', animal: '#2f6343', science: '#27507a', fighter: '#8a2f2f', floater: '#b06a1a', asteroid: '#5a4a44', camp: '#8a5432', cube: '#7a4a9a', disease: '#5a7a2a' }[k] || '#333') + '">' + gl(k) + '</i>'; }
  // ---------- effect symbols (the sentence comes on touch) ----------
  function many(n, f) { var a = Math.abs(n), s = ''; if (a > 3) return '<b class="q">' + a + '</b>' + f; for (var i = 0; i < a; i++) s += f; return s; }
  function amount(r, n) { return r === 'mc' ? cube('mc', Math.abs(n)) : many(n, cube(r)); }
  function per(o) { var k = o.per.split(':'), d = o.div || 1, t = o.per === 'kinds' ? tag('wild') + q('≠') : o.per === 'hand' ? gb('card') : o.per === 'shore' ? hx('city') + hx('special') + q(':') + hx('ocean') : o.per === 'here' ? kindIcon(o._res || 'floater') : o.per === 'plain' ? gb('card') + q('0') : k[0] === 'floaters' ? kindIcon('floater') : o.per === 'parties' ? gb('council') : o.per === 'bare' ? gb('claim') : k[0] === 'outposts' ? gb('outpost') : k[0] === 'outpostsAll' ? '<span class="anyt">' + gb('outpost') + '</span>' : k[0] === 'tagAll' ? tag(k[1], 1) : k[0] === 'tags' || k[0] === 'pair' ? k[1].split(',').map(function (x) { return tag(x); }).join('') : k[0] === 'tag' || k[0] === 'tagOthers' ? tag(k[1], k[0] === 'tagOthers') : k[0] === 'events' ? tag('event', 1) : '<span class="anyt">' + hx('city') + '</span>'; return '<b class="q">/</b>' + (d > 1 ? '<b class="q">' + d + '</b>' : '') + t; }
  function box(s, red) { return '<span class="pb' + (red ? ' red' : '') + '">' + s + '</span>'; }
  function opSym(o, card) {
    var n = o.n || 1; if (o.per === 'here') o = Object.assign({ _res: card.res }, o);
    switch (o.op) {
      case 'prod': return box((n < 0 ? '<b class="q">-</b>' : '') + amount(o.r, n));
      case 'prodper': return box(amount(o.r, n) + per(o));
      case 'gain': case 'lose': return amount(o.r, n) + (o.pay && o.op === 'lose' ? q('(') + cube(o.pay) + q(')') : '');
      case 'gainper': return amount(o.r, n) + per(o);
      case 'rprod': return box('<b class="q">-</b>' + amount(o.r, n), 1);
      case 'rres': return '<span class="red2"><b class="q">-' + n + '</b>' + cube(o.r) + '</span>';
      case 'temp': return many(n, '<i class="gb temp">' + gl('temp') + '</i>');
      case 'oxy': return many(n, '<i class="gb oxy">' + gl('oxy') + '</i>');
      case 'ocean': return many(n, hx('ocean')) + (o.where ? q('*') : '') + (o.flood ? ' <span class="red2">' + q('-') + cube('mc', o.flood) + '</span>' : '');
      case 'steal': return '<span class="red2">' + q('-') + amount(o.r, n) + '</span>' + q('➜') + amount(o.r, n);
      case 'rcard': return '<span class="red2">' + q('-' + n) + kindIcon(o.kind) + '</span>';
      case 'take': return '<span class="red2">' + kindIcon(o.kind) + '</span>' + q('➜') + kindIcon(o.kind);
      case 'trper': return opSym({ op: 'tr', n: n }, card) + per(o);
      case 'look': return gb('look') + (o.pay ? gb('card') + q(':') + cube('mc', o.pay) : q(n + '➜' + o.keep) + gb('card'));
      case 'choose': return o.opts.map(function (l) { return opsSym(l, card); }).join('<b class="or">or</b>');
      case 'copyprod': return box(tag('building') + q('x2'));
      case 'nothing': return q('0'); case 'tuck': return gb('card') + q('➜') + many(n, kindIcon('cube')); case 'tuckmore': return kindIcon('cube') + q('x2'); case 'wattlook': return q('X') + cube('energy') + q('➜') + gb('look') + q('X➜1'); case 'buywatt': return q('X') + cube('mc', n) + q('➜') + q('X') + cube('energy');
      case 'sue': return '<span class="red2">' + q('-') + cube('mc', n) + '</span>' + q('➜') + cube('mc', n); case 'gardencity': return hx('greenery') + q('➜') + hx('city'); case 'camp': return gb('camp'); case 'campstep': return gb('camp') + q('➜'); case 'showhand': return gb('card') + q(':') + cube('mc', 1); case 'backevents': return many(n, tag('event')) + q('➜') + gb('card');
      case 'cathedral': return gb('tower') + hx('city'); case 'merge': return gb('look') + q(n + '➜1') + gb('tower'); case 'echo': return gb('gift') + q('x2'); case 'twoacts': return '<b class="ar">➜➜</b>'; case 'twostd': return many(n, hx('special')); case 'heal': return q('-') + kindIcon('disease') + q('➜') + gb('tr'); case 'closedown': return q('shut'); case 'rivalprod': return box(q('-') + cube('mc', n), 1);
      case 'swap': return o.what === 'prod' ? box(q('X') + cube(o.r)) + q('➜') + box(q('X') + cube(o.to, 1)) : q('X') + cube(o.r) + q('➜') + q('X') + cube(o.to, 1);
      case 'iftags': return opsSym(o.other, card) + ' ' + q(o.n) + tag(o.tag) + q(':') + opsSym(o.then, card);
      case 'claim': return gb('claim');
      case 'next': return gb('card') + q(':') + (o.disc ? q('-') + cube('mc', o.disc) : slackSym(o.slack));
      case 'reveal': return gb('look') + tag(o.tag) + q(':') + opsSym(o.do, card);
      case 'find': return gb('look') + q(':') + many(n, gb('card')) + (o.tag ? tag(o.tag) : o.icon ? kindIcon(o.icon) : q('0'));
      case 'sister': return many(n, sis());
      case 'delegate': return many(n, gb('council')) + (o.same ? q('=') : ''); case 'oust': return q('-') + gb('council'); case 'swapdel': return gb('council') + q('⇄'); case 'chair': return gb('council') + q('1'); case 'sellprod': return box(q('-1')) + q('➜') + q(n); case 'fine': return q('-') + cube('mc', n);
      case 'anyres': return tag('wild') + (n > 1 ? q(n) : ''); case 'payany': return q('-') + tag('wild'); case 'board': return gb('gift') + q('?'); case 'allup': return gb('outpost') + q('+' + n); case 'cashany': return q('X') + kindIcon(card.res) + q('➜') + q('X') + tag('wild');
      case 'floorprod': return box(q('0➜1')); case 'recess': return '<span class="red2">' + q('-') + cube('mc', 5) + box(q('-') + cube('mc', 1), 1) + '</span>'; case 'govstep': return gb('council') + q(':') + q('+1'); case 'sellhand': return q('X') + gb('card') + q('➜') + q('X') + cube('mc', n); case 'passnow': return q('pass'); case 'spread': return many(n, gb('card') + q('+1')); case 'survey': return gb('look') + q(n) + tag('Zohra');
      case 'settle': return gb('outpost') + (o.any ? q('*') : ''); case 'fleet': return gb('ship'); case 'freetrade': return gb('ship') + q('➜'); case 'newtile': return q('+1') + gb('outpost'); case 'markers': return gb('outpost') + q('±1'); case 'bonuses': return gb('outpost') + q(':') + q('+');
      case 'drawper': return many(n, gb('card')) + per(o);
      case 'addper': return many(n, kindIcon(o.kind)) + per(o) + q('*');
      case 'drop': return q('-') + many(n, gb('card'));
      case 'rdraw': return '<span class="anyt">' + many(n, gb('card')) + '</span>';
      case 'spend': return q('-') + many(n, kindIcon(o.kind)) + q('*');
      case 'cashres': return q('X') + kindIcon(card.res) + q('➜') + q('X') + amount(o.r, n);
      case 'again': return '<b class="ar">➜</b>' + q('x2');
      case 'lowprod': return box(q('+' + n)) + q('*');
      case 'openers': return gb('look') + q(n + '➜1') + gb('gift');
      case 'freeprize': return gb('cup') + q(':') + cube('mc', 0);
      case 'playhand': return gb('card') + q(':') + (o.disc ? q('-') + cube('mc', o.disc) : gb('protect'));
      case 'cycle': return gb('cycle') + gb('card');
      case 'tr': return many(n, '<i class="gb tr">' + gl('tr') + '</i>');
      case 'tile': return hx(o.t) + (o.where && !/^(noctis|offmap)/.test(o.where) ? q('*') : '') + (o.again ? q('x3') : '') + (o.mine ? box(cube('steel') + q('/') + cube('ti')) : '');
      case 'draw': return many(n, gb('card'));
      case 'addres': return o.to === 'used' || o.to === 'played' ? q('+1') + gb('card') : (o.per ? kindIcon(card.res) + per(o) : o.mine && !o.kind ? q('+' + n) + gb('card') : many(n, kindIcon(o.kind || card.res))) + (o.to === 'self' ? '' : (o.tag ? tag(o.tag) : '') + q('*'));
      case 'useres': return many(n, kindIcon(card.res));
    }
    return '';
  }
  function sis() { return '<i class="gb sis">' + gl('Zohra') + '</i>'; }
  function slackSym(n) { return q('±' + n) + '<i class="gb temp">' + gl('temp') + '</i><i class="gb oxy">' + gl('oxy') + '</i>' + hx('ocean'); }
  function opsSym(l, card) { return (l || []).map(function (o) { return (o.op === 'lose' ? q('-') : '') + opSym(o, card); }).join(' '); }
  function effSym(e, card) {
    var to = '<b class="q">:</b>';
    if (e.e === 'disc') return (e.tag === 'req' ? gb('card') + q('needs') : e.tag ? tag(e.tag) : '<i class="gb cd">' + gl('card') + '</i>') + to + '<b class="q">-</b>' + cube('mc', e.n);
    if (e.e === 'onTag') return (e.any ? '<span class="anyt">' : '') + (e.event ? tag('event') : '') + [].concat(e.tag).map(function (t) { return tag(t); }).join(q('/')) + (e.any ? '</span>' : '') + to + opsSym(e.do, card);
    if (e.e === 'onTile') return '<span class="' + (e.any ? 'anyt' : '') + '">' + hx(e.t) + '</span>' + to + opsSym(e.do, card);
    if (e.e === 'steelVal' || e.e === 'tiVal') return cube(e.e === 'tiVal' ? 'ti' : 'steel') + to + '<b class="q">' + (e.n < 0 ? '-' : '+') + '</b>' + cube('mc', Math.abs(e.n));
    if (e.e === 'reqSlack') return slackSym(e.n);
    if (e.e === 'protectPlants') return gb('protect') + cube('plant'); if (e.e === 'onAdd') return kindIcon(e.kind) + q('+') + to + opsSym(e.do, card); if (e.e === 'onWarm') return '<i class="gb temp">' + gl('temp') + '</i>' + to + opsSym(e.do, card); if (e.e === 'keepWatt') return cube('energy') + q('?') + cube('heat'); if (e.e === 'plantPay') return tag('building') + to + cube('plant') + q('=') + cube('mc', e.n);
    if (e.e === 'vermin') return q(e.n) + kindIcon('animal') + to + '<span class="anyt">' + hx('city') + '</span>' + q('-1'); if (e.e === 'markPay') return gb('claim') + to + cube('mc', e.n); if (e.e === 'neighbour') return hx('special') + '<span class="anyt">' + hx('special') + '</span>' + to + tag('wild'); if (e.e === 'payVictim') return '<span class="anyt">' + q('hurt') + '</span>' + to + cube('mc', e.n);
    if (e.e === 'protect') return gb('protect') + cube('plant') + kindIcon('microbe') + kindIcon('animal');
    if (e.e === 'onStd') return hx('special') + to + opsSym(e.do, card);
    if (e.e === 'onBonus') return cube('steel') + q('/') + cube('ti') + to + opsSym(e.do, card);
    if (e.e === 'stdDisc') return hx('special') + tag(e.which) + to + '<b class="q">-</b>' + cube('mc', e.n);
    if (e.e === 'onLead') return gb('council') + q('1') + to + opsSym(e.do, card); if (e.e === 'onGive') return kindIcon(card.res) + to + opsSym(e.do, card); if (e.e === 'skipTR') return '<i class="gb tr">' + gl('tr') + '</i>' + q('1st') + to + q('0'); if (e.e === 'onAct') return box(q('+')) + to + opsSym(e.do, card); if (e.e === 'onTR') return '<i class="gb tr">' + gl('tr') + '</i>' + to + opsSym(e.do, card); if (e.e === 'onTrade') return gb('ship') + to + opsSym(e.do, card);
    if (e.e === 'freeGoals') return gb('cup') + to + cube('mc', 0); if (e.e === 'onPlain') return gb('card') + q('0') + to + cube('mc', 4) + ' ' + gb('card') + q('1') + to + cube('mc', 1); if (e.e === 'onTwo') return gb('card') + q('2+') + to + opsSym(e.do, card); if (e.e === 'paysStd') return hx('special') + to + kindIcon(card.res) + q('=') + cube('mc', e.n);
    if (e.e === 'influence') return gb('council') + q('+' + e.n); if (e.e === 'seaBonus') return hx('ocean') + to + cube('mc', e.n); if (e.e === 'calm') return q('no') + '<i class="gb tr">' + gl('tr') + '</i>' + to + kindIcon(card.res) + cube('mc', e.n);
    if (e.e === 'tradeDisc') return gb('ship') + to + q('-' + e.n); if (e.e === 'tradeStep') return gb('ship') + to + gb('outpost') + q('+' + e.n);
    if (e.e === 'newKind') return q('new') + tag('wild') + to + opsSym(e.do, card); if (e.e === 'cardPrice') return gb('card') + to + cube('mc', e.n); if (e.e === 'onSettle') return '<span class="anyt">' + gb('outpost') + '</span>' + to + opsSym(e.do, card); if (e.e === 'heatFrom') return kindIcon(card.res) + q('=') + many(e.n, cube('heat'));
    if (e.e === 'onStep') return '<span class="anyt">' + sis() + '</span>' + to + opsSym(e.do, card);
    if (e.e === 'prodGain') return box(q('+1')) + to + q('+1');
    if (e.e === 'sisterSlack') return q('±' + e.n) + sis();
    if (e.e === 'pays') return [].concat(e.tag).map(function (t) { return tag(t); }).join('') + to + kindIcon(card.res) + q('=') + cube('mc', e.n);
    if (e.e === 'onVP') return '<b class="vp w" style="position:static">0+</b>' + to + opsSym(e.do, card);
    if (e.e === 'greenCost') return '<b class="q">' + e.n + '</b>' + cube('plant') + to + hx('greenery');
    if (e.e === 'heatAsMc') return cube('heat') + '<b class="q">=</b>' + cube('mc', 1);
    if (e.e === 'onPay') return cube('mc', e.min + '+') + to + opsSym(e.do, card);
    return '';
  }
  function actSym(a, card) { return a.cost.map(function (o) { return opSym(o, card) + (o.pay ? q('(') + cube(o.pay) + q(')') : ''); }).join(' ') + (a.need === 'dark' ? q('0') + cube('energy') : a.need ? '<i class="gb tr">' + gl('tr') + '</i>' + q('?') : '') + '<b class="ar">➜</b>' + opsSym(a.do, card); }
  function reqSym(q) {
    if (!q) return '';
    var o = [];
    ['temp', 'oxy', 'ocean', 'sister'].forEach(function (k) { var v = q[k]; if (!v) return; o.push((v.max !== undefined ? 'max ' + v.max : v.min) + (k === 'temp' ? '°' : k === 'oxy' ? '% O₂' : k === 'sister' ? '%' + sis() : hx('ocean'))); });
    if (q.eaten) o.push('plants taken'); if (q.resKinds) o.push(q.resKinds + ' kinds'); if (q.shoreCity) o.push((q.shoreCity === 'any' ? '<span class="anyt">' + hx('city') + '</span>' : hx('city')) + hx('ocean'));
    if (q.floaters) o.push(q.floaters + kindIcon('floater')); if (q.party) o.push(gb('council') + ' ' + root.OH_MAP.PARTY[q.party].name); if (q.nopass) o.push('nobody passed'); if (q.chair || q.coup) o.push(gb('council') + (q.chair ? ' chairman' : ' leader')); if (q.outposts) o.push((q.outposts.max !== undefined ? 'max ' + q.outposts.max : q.outposts.min) + gb('outpost')); if (q.citiesMine) o.push((q.citiesMine > 1 ? q.citiesMine : '') + hx('city')); if (q.leads) o.push(q.leads + gb('council') + ' leader'); if (q.tr) o.push(q.tr + '<i class="gb tr">' + gl('tr') + '</i>');
    for (var t in q.tags || {}) o.push((q.tags[t] > 1 ? q.tags[t] : '') + tag(t));
    for (var r in q.prod || {}) o.push(box(cube(r)));
    if (q.citiesAll) o.push(q.citiesAll + '<span class="anyt">' + hx('city') + '</span>'); if (q.greeneries) o.push((q.greeneries > 1 ? q.greeneries : '') + hx('greenery'));
    return '<span class="rq' + (/max/.test(o.join()) ? ' mx' : '') + '">' + o.join(' ') + '</span>';
  }
  function vpSym(c) {
    var v = c.vp; if (!v) return '';
    if (typeof v === 'number') return '<b class="vp">' + v + '</b>';
    if (v.per === 'found') return '<b class="vp w">' + v.n + ':' + kindIcon(c.res) + '</b>';
    return '<b class="vp w">' + (v.n || 1) + '/' + ((v.every || 1) > 1 ? v.every : '') + (v.per === 'res' ? kindIcon(c.res) : v.per === 'tag' ? tag(v.tag) : (v.per === 'spires' ? gb('tower') : v.per === 'outpostsAll' ? '<span class="anyt">' + gb('outpost') + '</span>' : hx(v.per === 'adjOcean' ? 'ocean' : 'city'))) + '</b>';
  }
  function symbols(c) { return [opsSym(c.play || c.start, c) + (c.first ? ' <b class="q">1.</b>' + opsSym(c.first, c) : '')].concat((c.effect || []).map(function (e) { return '<span class="ef">' + effSym(e, c) + '</span>'; }), (c.action || []).length ? ['<span class="ac">' + c.action.map(function (a) { return actSym(a, c); }).join('<b class="or">or</b>') + '</span>'] : []).filter(Boolean).join(' '); }
  // o: {cls, attr, cost, n (resources lying on it)}
  function face(c, o) {
    o = o || {}; var corp = !c.type;
    var el = o.flat ? 'span' : 'button';   // flat: lies inside another button
    return '<' + el + ' class="card ' + (c.type || 'corp') + ' ' + (o.cls || '') + '" data-card="' + c.id + '" ' + (o.attr || '') + ' aria-label="' + c.name + '. ' + c.text + '">' +
      '<span class="ct"><b class="cost' + (c.type === 'opener' ? ' gift' : '') + (o.cost !== undefined && o.cost < c.cost ? ' low' : '') + '">' + (corp ? c.mc : c.type === 'opener' ? gl('gift') : o.cost !== undefined ? o.cost : c.cost) + '</b><span class="tgs">' + (c.tags || []).map(function (t) { return tag(t); }).join('') + (c.type === 'event' ? tag('event') : '') + '</span></span>' + reqSym(c.req) +
      '<span class="pw">' + root.OHPIC.pic(c.id) + vpSym(c) + '</span><span class="nm">' + c.name + '</span><span class="sy">' + symbols(c) + '</span>' + (o.n ? '<span class="on">' + o.n + kindIcon(o.kind || c.res) + '</span>' : '') + '</' + el + '>';
  }
  // ---------- rivals: four people with a face ----------
  function portrait(i) {
    var own = root.OHJ && root.OHJ.portrait(i); if (own) return own;
    var P = [['#2a9d94', '#c98a5c', '#2a1a22'], ['#8462cf', '#8a5432', '#e9e3cf'], ['#d99a1c', '#f0c49a', '#a8432a'], ['#3b7dd8', '#5d3a26', '#1b1320']][(i - 1) % 4], sk = P[1], hr = P[2], k = '#2a1a22';
    var hair = ['<path d="M13 24q-2-16 12-17t13 16l-4-7q-8 1-13-2-5 3-8 10z" fill="' + hr + '"/>', '<path d="M12 26q-3-20 13-20t13 20q-2-10-6-12-8 4-14 0-5 4-6 12z" fill="' + hr + '"/><circle cx="25" cy="5" r="5" fill="' + hr + '"/>', '<path d="M12 23q0-15 13-16 13 1 13 16l-3-5H15z" fill="' + hr + '"/><path d="M15 30q10 14 20 0l-1 9q-9 7-18 0z" fill="' + hr + '"/>', '<path d="M11 21q1-14 14-14t14 14z" fill="#d9a21b"/><path d="M8 21h34v3H8z" fill="#8a5f10"/>'][(i - 1) % 4];
    return '<svg class="por" viewBox="0 0 50 50" aria-hidden="true"><rect width="50" height="50" fill="' + P[0] + '"/><path d="M4 50q2-14 21-14t21 14z" fill="' + k + '"/><path d="M19 36l6 8 6-8z" fill="#fbe9c4"/><ellipse cx="25" cy="24" rx="11" ry="13" fill="' + sk + '"/>' + hair + '<g class="eyes"><circle cx="20.5" cy="24" r="1.6" fill="' + k + '"/><circle cx="29.5" cy="24" r="1.6" fill="' + k + '"/></g><path d="M21 31q4 2.500 8 0" fill="none" stroke="' + k + '" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }
  // ---------- the planet's tiles, drawn around 0,0 inside a pointy hex of radius 11 ----------
  var HEX = 'M0-11L9.53-5.500V5.500L0 11-9.53 5.500V-5.500z';
  function inner(id) { return root.OHPIC.pic(id || 'p050').replace(/^<svg[^>]*>|<\/svg>$/g, ''); }
  // each special tile has its own ground and its own thing on it: ground, motif, place, size
  var SPECIAL = { p002: ['#d98c4a', 'stall', '0 5', .27], hub: ['#6d7f8c', 'dish', '0 6', .27], p008: ['#7d6a9c', 'drill', '0 6', .27], p058: ['#c9b48a', 'obelisk', '0 6', .27], p062: ['#4a4d3c', 'smoke', '0 5', .24], p090: ['#b7cf7a', 'moth', '0 6', .27], p125: ['#8d97a3', 'factory', '0 5', .28], p171: ['#5a2f3a', 'volcano', '0 5', .25], p184: ['#a88a66', 'cart', '0 5', .29], p191: ['#1f5f86', 'vents', '0 5', .27], p198: ['#a3b7a0', 'cairn', '0 7', .38] };
  function tile(t, card) {
    if (card === 'p049' && t === 'city') return tile('city') + '<path d="M-7 7.200q1.750-2 3.500 0t3.500 0 3.500 0 3.500 0" fill="none" stroke="#7cc6e2" stroke-width="1.500"/>';   // the eleventh: a city on the shore
    var h = function (f) { return '<path d="' + HEX + '" fill="' + f + '" stroke="#2a1a22" stroke-width=".6"/>'; }, M = root.OHPIC.M;
    if (t === 'ocean') return h('#2f86b8') + '<path d="M0-11L9.53-5.500V-2Q5-5 0-2T-9.53-2V-5.500z" fill="#7cc6e2"/><path d="M-7 2q2-2.400 4 0t4 0 4 0M-5 6q2-2.400 4 0t4 0" fill="none" stroke="#e8f8fc" stroke-width="1" stroke-linecap="round"/>';
    if (t === 'greenery') return h('#7fae52') + '<path d="M-9.53 2Q0-3 9.53 2V5.500L0 11-9.53 5.500z" fill="#5d8f3c"/><g transform="translate(-3.6 4) scale(.24)">' + M.pine() + '</g><g transform="translate(3.6 5) scale(.27)">' + M.tree() + '</g>';
    if (t === 'city') return h('#3f4a63') + '<path d="M-9.53 3Q0 0 9.53 3V5.500L0 11-9.53 5.500z" fill="#252c40"/><g transform="translate(0 5) scale(.29)">' + M.skyline().replace(/#6f7f8c/g, '#c9d3dc').replace(/#9aa7b0/g, '#eef3f5').replace(/#b9764a/g, '#e8a86a') + '</g><path d="M-8 5A8 10 0 0 1 8 5z" fill="rgba(170,225,240,.25)" stroke="#d8f4fb" stroke-width=".9"/>';
    var sp = SPECIAL[card]; if (sp) return h(sp[0]) + '<path d="M-9.53 3Q0 0 9.53 3V5.500L0 11-9.53 5.500z" fill="rgba(42,26,34,.35)"/><g transform="translate(' + sp[2] + ') scale(' + sp[3] + ')">' + M[sp[1]]() + '</g><path d="' + HEX + '" fill="none" stroke="#f3d489" stroke-width="1.2"/>';
    return h('#e0b15c') + '<svg x="-9.5" y="-6" width="19" height="13.3" viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice">' + inner(card) + '</svg><path d="' + HEX + '" fill="none" stroke="#f3d489" stroke-width="1.2"/>';
  }
  // ---------- the sister planet (x3): its own small board, a globe with its track and four city places ----------
  // r 46 round 0,0; big: with the numbers. cities: colour of the owner per place or undefined
  function sister(v, cities, big, lim) {   // lim: the steps with a gift, and where the track ends
    var s = '<circle r="46" fill="#3a2412"/><circle r="38" fill="#d9a441"/><g stroke="none" opacity=".75"><path d="M-37-8Q-18-20 2-10T37-14V-2Q16 6-4-2T-37 4z" fill="#f2d48a"/><path d="M-34 14Q-14 6 4 14T35 12L28 26Q8 20-8 25T-29 24z" fill="#b9782c"/><path d="M-26-27Q-6-22 10-29L-2-38-20-33z" fill="#b9782c"/></g>', i;
    var mx = lim.sis > 30 ? 18 : 15; for (i = 0; i <= mx; i++) { var zv = i > 15 ? 15 + i : i * 2, a = (-210 + i * 240 / mx) * Math.PI / 180, x = (Math.cos(a) * 42).toFixed(1), y = (Math.sin(a) * 42).toFixed(1), at = v === zv, on = v >= zv, bonus = lim.z[zv]; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (at ? 4.4 : bonus ? 3 : 2.1) + '" fill="' + (at ? '#fff' : on ? '#ffd76a' : '#7a5a34') + '" stroke="' + (bonus ? '#fff3c4' : '#1d0f12') + '" stroke-width="' + (bonus ? 1 : .5) + '"/>'; if (at) s += '<circle cx="' + x + '" cy="' + y + '" r="2" fill="#b0701a"/>'; if (big && bonus) s += '<text x="' + (Math.cos(a) * 31).toFixed(1) + '" y="' + (Math.sin(a) * 31 + 2).toFixed(1) + '" text-anchor="middle" font-size="6" font-weight="700" fill="#2a1a22">' + zv + '%</text>'; }
    [[-15, -10], [14, -10], [-15, 14], [14, 14]].forEach(function (p, k) { var c = cities[k]; if (!c && !big) return; s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + (c ? .92 : .8) + ')">' + (c ? tile('city') + '<rect x="2.6" y="4" width="6.4" height="6.4" rx="1" fill="' + c + '" stroke="#fff"/>' : '<path d="' + HEX + '" fill="rgba(42,26,34,.18)" stroke="#fff3c4" stroke-width="1" stroke-dasharray="2 2"/>') + '</g>'; });
    return s;
  }
  // ---------- the plain: one picture behind everything, edge to edge ----------
  function scene(w, h, cx, cy, R) {
    var hz = Math.round(h * (w > h ? .60 : .52)), s = '', i, rnd = (function (a) { return function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; })(77);
    s += '<defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27304f"/><stop offset=".3" stop-color="#8a3f52"/><stop offset=".55" stop-color="#e2703c"/><stop offset=".62" stop-color="#f7b063"/></linearGradient><linearGradient id="sandA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9583a"/><stop offset=".5" stop-color="#8f3f30"/><stop offset="1" stop-color="#5e2828"/></linearGradient><linearGradient id="sunA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff7a3a"/></linearGradient></defs>';
    s += '<rect width="' + w + '" height="' + h + '" fill="url(#skyA)"/>';
    for (i = 0; i < 90; i++) s += '<circle cx="' + (rnd() * w).toFixed(0) + '" cy="' + (rnd() * hz * .6).toFixed(0) + '" r="' + (.5 + rnd() * 1.3).toFixed(1) + '" fill="#fbe9c4" opacity="' + (.3 + rnd() * .6).toFixed(2) + '"' + (i % 9 ? '' : ' class="tw"') + '/>';
    s += '<circle cx="' + cx + '" cy="' + (cy + R * .12) + '" r="' + R * 1.42 + '" fill="url(#sunA)"/>'; for (i = 0; i < 9; i++) s += '<rect x="' + (cx - R * 1.5) + '" y="' + (cy + R * (.35 + i * .12)).toFixed(0) + '" width="' + R * 3 + '" height="' + (R * (.012 + i * .008)).toFixed(1) + '" fill="#d9603c"/>';
    var u = Math.max(.55, Math.min(1.2, w / 1700)), mesa = function (x, a, b, f, f2) { return '<path d="M' + (x - a) + ' ' + (hz + 8) + 'l' + a * .28 + ' ' + -b + 'h' + a * .5 + 'l' + a * .1 + ' ' + b * .16 + 'h' + a * .42 + 'l' + a * .5 + ' ' + b * .84 + 'z" fill="' + f + '"/><path d="M' + (x - a * .22) + ' ' + (hz + 8 - b) + 'l' + a * .1 + ' ' + b * .16 + 'h' + a * .42 + 'l' + a * .5 + ' ' + b * .84 + 'h' + -a * .55 + 'z" fill="' + f2 + '"/>'; };
    s += mesa(w * .08, 190 * u, 120 * u, '#a34a42', '#7a3340') + mesa(w * .27, 130 * u, 70 * u, '#b5553f', '#8d3d3c') + mesa(w * .90, 230 * u, 150 * u, '#a34a42', '#7a3340') + mesa(w * .73, 120 * u, 64 * u, '#b5553f', '#8d3d3c');
    s += '<path d="M0 ' + hz + 'Q' + w * .2 + ' ' + (hz - 26 * u) + ' ' + w * .45 + ' ' + (hz + 4) + 'T' + w + ' ' + (hz - 8) + 'V' + h + 'H0z" fill="url(#sandA)"/>';
    var M = root.OHPIC.M, put = function (m, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + M[m]() + '</g>'; };
    s += put('domes', w * .17, hz + 6, 1.5 * u) + put('mills', w * .82, hz + 8, 1.3 * u) + put('dish', w * .93, hz + 14, 1.1 * u) + put('tower', w * .045, hz + 8, 1.2 * u);
    s += '<g class="drive">' + put('rover', 0, hz + 34 * u, .8 * u) + '</g>';
    for (i = 0; i < 70; i++) { var y = hz + 20 + rnd() * (h - hz), k = .5 + (y - hz) / (h - hz) * 2; s += '<ellipse cx="' + (rnd() * w).toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (3 * k + rnd() * 4).toFixed(1) + '" ry="' + (1.3 * k).toFixed(1) + '" fill="' + (i % 3 ? '#4e2024' : '#cf7a4c') + '" opacity=".55"/>'; }
    for (i = 0; i < 6; i++) s += '<path d="M' + (-50 + rnd() * w * .5).toFixed(0) + ' ' + (hz + 40 + i * (h - hz) / 6).toFixed(0) + 'q' + w * .25 + ' ' + (i % 2 ? 22 : -22) + ' ' + w * .6 + ' 0" fill="none" stroke="#d98a5a" stroke-width="' + (1 + i * .5) + '" opacity=".3"/>';
    return s;
  }
  // the sci-fi look: the planet seen from orbit. Night land with lit domes below, a thin air glow behind the planet, one ring road with a station on it
  function orbit(w, h, cx, cy, R) {
    var hz = Math.round(h * (w > h ? .74 : .62)), s = '', i, x, y, u = Math.max(.55, Math.min(1.2, w / 1700)), rnd = (function (a) { return function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; })(41), M = root.OHPIC.M;
    var put = function (m, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + M[m]() + '</g>'; };
    s += '<defs><linearGradient id="oA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a16"/><stop offset=".55" stop-color="#0c1c33"/><stop offset=".74" stop-color="#26354f"/></linearGradient><linearGradient id="oB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a30"/><stop offset=".35" stop-color="#22182a"/><stop offset="1" stop-color="#0a0d18"/></linearGradient><radialGradient id="oC"><stop offset=".66" stop-color="#ff8a45" stop-opacity=".75"/><stop offset=".74" stop-color="#f2673a" stop-opacity=".3"/><stop offset="1" stop-color="#7a3a6a" stop-opacity="0"/></radialGradient><radialGradient id="oD"><stop offset="0" stop-color="#2f6f9a" stop-opacity=".5"/><stop offset="1" stop-color="#2f6f9a" stop-opacity="0"/></radialGradient></defs><rect width="' + w + '" height="' + h + '" fill="url(#oA)"/>';
    s += '<ellipse cx="' + w * .82 + '" cy="' + h * .16 + '" rx="' + w * .4 + '" ry="' + h * .34 + '" fill="url(#oD)"/><ellipse cx="' + w * .1 + '" cy="' + h * .38 + '" rx="' + w * .3 + '" ry="' + h * .26 + '" fill="url(#oD)"/>';
    for (i = 0; i < 230; i++) s += '<circle cx="' + (rnd() * w).toFixed(0) + '" cy="' + (rnd() * hz).toFixed(0) + '" r="' + (.4 + rnd() * rnd() * 1.9).toFixed(1) + '" fill="' + ['#fff', '#bfe9ff', '#ffd9b0'][i % 3] + '" opacity="' + (.3 + rnd() * .7).toFixed(2) + '"' + (i % 11 ? '' : ' class="tw"') + '/>';
    // ridges with a lit edge, then the ground with its landing grid
    [[.045, 60, '#1b2740', 5], [0, 34, '#141b2e', 9]].forEach(function (r, n) { var d = 'M0 ' + (hz + 10), k = r[3]; for (i = 0; i <= k; i++) d += 'L' + (w * i / k).toFixed(0) + ' ' + (hz - r[0] * h - (rnd() * r[1] + (i % 2 ? r[1] : 0)) * u).toFixed(0); s += '<path d="' + d + 'V' + (hz + 40) + 'H0z" fill="' + r[2] + '" stroke="' + (n ? '#7a4a58' : '#3f5f86') + '" stroke-width="1.5"/>'; });
    s += '<rect y="' + hz + '" width="' + w + '" height="' + (h - hz) + '" fill="url(#oB)"/><g stroke="#4fb3cc" fill="none" opacity=".3">';
    for (i = -14; i <= 14; i++) s += '<path d="M' + (w / 2 + i * w * .05).toFixed(0) + ' ' + hz + 'L' + (w / 2 + i * w * .19).toFixed(0) + ' ' + h + '"/>'; for (i = 1; i < 8; i++) { y = hz + (h - hz) * Math.pow(i / 8, 1.9); s += '<path d="M0 ' + y.toFixed(0) + 'H' + w + '"/>'; } s += '</g><path d="M0 ' + hz + 'H' + w + '" stroke="#ff9a5a" stroke-width="2" opacity=".7"/>';
    s += put('domes', w * .17, hz + 6, 1.4 * u) + put('dish', w * .93, hz + 10, 1.1 * u) + put('tower', w * .045, hz + 8, 1.2 * u) + '<g class="drive">' + put('rover', 0, hz + 30 * u, .75 * u) + '</g>';
    // air glow and the ring road round the planet
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R * 1.5 + '" fill="url(#oC)"/><g transform="translate(' + cx + ' ' + cy + ') rotate(-16)" fill="none"><ellipse rx="' + R * 1.62 + '" ry="' + R * .42 + '" stroke="#7fe9f7" stroke-width="1.5" opacity=".55"/><ellipse rx="' + R * 1.72 + '" ry="' + R * .46 + '" stroke="#7fe9f7" stroke-width="6" stroke-dasharray="2 14" opacity=".35"/><g transform="translate(' + R * 1.5 + ' ' + -R * .16 + ')"><path d="M-26-7h18v14h-18zM8-7h18v14H8z" fill="#2f7fd0" stroke="#bfe9ff"/><path d="M-8-5H8V5H-8zM0-14V-5" fill="#e6f3fb" stroke="#e6f3fb"/></g></g>';
    return s;
  }
  root.OHART = { orbit: orbit, RES: RES, TAG: TAG, KIND: KIND, PCOL: PCOL, gl: gl, cube: cube, tag: tag, hx: hx, kindIcon: kindIcon, opsSym: opsSym, actSym: actSym, effSym: effSym, reqSym: reqSym, symbols: symbols, face: face, portrait: portrait, tile: tile, sister: sister, sis: sis, scene: scene, HEX: HEX, SPECIAL: SPECIAL, vpSym: vpSym };
  if (typeof module !== 'undefined') module.exports = root.OHART;
})(typeof window !== 'undefined' ? window : globalThis);
