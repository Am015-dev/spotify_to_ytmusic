  // Part of ui.js (same closure, put in by build.py behind tavern.js): "Boxes and cards" (shell/gx-boxes.js), every card of every box.
  // Every id comes from the game's tables, one id per printed card. book = the printed number of cards (coverage.json). The switches are the extras' own (ec-extras1).
  var BXP = window.BXP = (function () {
    var rep = function (id, n) { var a = []; while (n--) a.push(id); return a; }, flat = function (a) { return [].concat.apply([], a); };
    var cards = function (f) { return D.ORDER.filter(function (id) { return f(D.CARDS[id]); }); };
    var copies = function (ids) { return flat(ids.map(function (id) { return rep('c:' + id, D.CARDS[id].n); })); };
    var rel = function (f) { return Object.keys(D.RELICS).filter(function (k) { return f(D.RELICS[k]) && !D.RELICS[k].box; }).map(function (k) { return 'r:' + k; }); };
    var HEROES = { w: 'Warrior', s: 'Rogue', a: 'Automaton', m: 'Monk', o: 'Ooze King', g: 'Sentinel', f: 'Wraith', h: 'Gunner' };
    // a hero's cards: the starters as dealt, the reward deck with its copies; tokens = the Gilded Tokens of its reward deck
    function deck(k, box, tokens) {
      return D.H[k].start.map(function (id) { return 'c:' + id; }).concat(copies(cards(function (d) { return d.hero === k && d.box === box && d.rar !== 's'; })), rep('c:ticket', tokens));
    }
    // the boss deck: every boss, its second card if it has one, its harder faces; the two elites of the last act lie with them
    function bosses(ids, hard) {
      return flat(ids.map(function (id) {
        var d = D.ENEMIES[id], own = ['B:' + id + ':0'].concat(d.pair ? ['B:' + d.pair + ':0'] : [], (d.heal0 || {}).late ? ['B2:' + id + ':0'] : []);
        return own.concat(flat((d.A || []).filter(function (a) { return a.min >= hard; }).map(function (a) { return own.map(function (x) { return x.replace(/0$/, a.min); }); })));
      }));
    }
    var enc = function (k) { return D.ENC[k].map(function (c, i) { return 'n:' + k + ':' + i; }); }, three = [1, 2, 3];
    var summons = function () { return flat(Object.keys(EC.FOES.SUMMONS).map(function (a) { var S = EC.FOES.SUMMONS[a], n = 0; return flat(Object.keys(S).map(function (k) { if (k !== 'imps') return rep('f:' + k, S[k]); var out = []; for (n = 0; n < S[k]; n++) out.push('f:' + D.IMPS[n % D.IMPS.length]); return out; })); })); };
    var base = function () {
      return ['w', 's', 'a', 'm'].map(function (k) { return { k: k, l: HEROES[k], ids: deck(k, undefined, 2) }; }).concat(
        { k: 'n', l: 'Colourless cards', ids: copies(cards(function (d) { return d.hero === 'n' && !d.box; })) },
        { k: 'k', l: 'Curses', ids: copies(cards(function (d) { return d.rar === 'k' || d.rar === 'a'; })) },
        { k: 'z', l: 'Status and Daze', note: 'A status card has two sides: Burn on one, Slimed on the other.', ids: rep('s:two', D.CAPS.status).concat(rep('c:dazed', D.CAPS.daze)) },
        { k: 'v', l: 'Events', ids: flat(Object.keys(D.EVDECK).map(function (k) { return D.EVDECK[k].map(function (id) { return 'v:' + id.replace('!', ''); }); })) },
        { k: 'b', l: 'Blessings', ids: D.BLESS.map(function (b, i) { return 'b:' + i; }) },
        { k: 'r', l: 'Relics', ids: rel(function (r) { return r.rar === 'c'; }) },
        { k: 'rb', l: 'Boss relics', ids: rel(function (r) { return r.rar === 'b'; }) },
        { k: 'rx', l: 'Solo and shared relics', ids: rel(function (r) { return r.rar === 'solo'; }).concat(rep(rel(function (r) { return r.rar === 'x'; })[0], 4)) },
        { k: 'p', l: 'Potions', ids: flat(Object.keys(D.POTIONS).map(function (k) { return rep('p:' + k, D.POTIONS[k].n); })) },
        { k: 'e', l: 'Encounters', ids: flat(['first', 1, 2, 3, '1a', '2a', '3a'].map(enc)) },
        { k: 'su', l: 'Summoned foes', ids: summons() },
        { k: 'el', l: 'Elites', ids: flat(three.map(function (a) { return flat(D.ENC.e[a].map(function (id) { return ['B:' + id + ':0'].concat(D.ENEMIES[id].A.filter(function (x) { return x.min === 1 || x.min === 12; }).map(function (x) { return 'B:' + id + ':' + x.min; })); })); })) },
        { k: 'bo', l: 'Bosses', ids: bosses(flat(three.map(function (a) { return D.ENC.b[a]; })), 10).concat(bosses(D.ENC.b[4], 11), 'B:ember-shield:0', 'B:ember-spear:0') },
        { k: 'hr', l: 'Starting relics', extra: 1, note: 'Printed on the four hero boards, not on cards.', ids: rel(function (r) { return r.rar === 's'; }) });
    };
    var foil = function () { return Object.keys(XT.FOIL).map(function (id) { return 'F:' + id; }); };
    var newGroups = function () {
      return XT.HEROES.map(function (k) { return { k: k, l: HEROES[k], ids: deck(k, 'x2', 0) }; }).concat(
        { k: 'bo', l: 'Bosses', ids: flat([1, 2, 3, 4].map(function (a) { return XT.BOSS[a].map(function (id) { return 'B:' + id + ':0'; }); })) },
        { k: 'hr', l: 'Starting relics', extra: 1, note: 'One for each new hero.', ids: XT.HEROES.map(function (k) { return 'r:' + D.H[k].relic; }) });
    };
    // the words of a foe: its moves in order, then what is special about it
    function moves(id, def, i0) {
      var say = function (st) { return intentParts({ id: id, i: 0, st: {}, intent: Object.assign({ tg: 0 }, st, { die: 0 }) }).map(function (p) { return p.t; }).join(', ') + (st.g ? ' (only once)' : ''); };
      return (def.pat || []).map(function (s) { var L = s.die; return L ? L.map(function (x, i) { return 'die ' + (L.length === 3 ? ['1-2', '3-4', '5-6'][i] : L.length === 2 ? ['1-3', '4-6'][i] : i + 1) + ': ' + say(x); }).join('; ') : say(s); }).join(' \u2192 ');
    }
    var hpOf = function (d) { var h = d.hp; return (Array.isArray(h) ? h.join(' / ') + ' HP for 1 to 4 heroes' : h + (d.pp ? ' HP for each hero' : ' HP')); };
    var pic = function (stem) { return A(stem, '', { noph: 1, cls: 'bxa' }).outerHTML; };
    // an event without a painting shows the same things from the table as its room does
    var evPic = function (k) { var there = window.MEDIA_PRESENT || [], s = there.indexOf('event-' + k) < 0 && !D.EVENTS[k].img && still(k); return s ? s.outerHTML : pic('event-' + k); };
    var face = function (id, u) { return cardEl({ id: id, u: u ? 1 : 0 }).outerHTML; };
    var words = function (id, u) { return E.lines(E.eff({ id: id, u: u ? 1 : 0 }), 0).join(' '); };
    var KIND = { A: 'Attack', S: 'Skill', P: 'Power', X: 'Status', C: 'Curse' }, RAR = { s: 'Starter', c: 'Common', u: 'Uncommon', r: 'Rare' };
    // one foe of an encounter card: 'gnawer@f' = another printed version, 'spine-slug+' = drawn from the Summons deck, 'imps' = an imp of that deck
    function foeLine(s) {
      var k = s.replace(/[+@].*$/, ''), v = (s.split('@')[1] || '').replace('+', '');
      if (k === 'imps') return ['An imp', 'drawn from the Summons deck.'];
      var d = Object.assign({}, D.ENEMIES[k], v ? D.ENEMIES[k].vr[v] : null);
      return [d.name, /\+$/.test(s) ? 'drawn from the Summons deck, see "Summoned foes".' : hpOf(d) + '. Moves: ' + moves(k, d) + '.' + abil({ id: k, i: 0, st: {} }).map(function (a) { return ' ' + a; }).join('')];
    }
    function card(id) {
      var p = id.split(':'), t = p[0], k = p[1], v = +p[2] || 0, d;
      if (t === 'c' || t === 'F') {
        d = D.CARDS[k]; var up = d.up && Object.keys(d.up).length;
        return { n: d.name, ty: (RAR[d.rar] ? RAR[d.rar] + ' ' : '') + (KIND[d.type] || '') + (t === 'F' ? ', shiny' : ''), face: t === 'F' ? face(k).replace('class="card ', 'class="card foil ') : face(k), x: words(k) || 'No effect.', y: up ? [['Upgraded', words(k, 1)]] : [] };
      }
      if (t === 's') return { n: 'Burn and Slimed', ty: 'Status, two sides', face: face('burn'), y: [['Burn', words('burn')], ['Slimed', words('slimed')]] };
      if (t === 'r') { d = D.RELICS[k]; return { n: d.name, ty: d.rar === 'b' ? 'Boss relic' : d.rar === 's' ? 'Starting relic' : 'Relic' + (d.p ? ', ' + d.p + ' gold' : ''), pic: pic('relic-' + k), x: d.t }; }
      if (t === 'p') { d = D.POTIONS[k]; return { n: d.name, ty: 'Potion, ' + d.p + ' gold', pic: pic('pot-' + k), x: d.t }; }
      if (t === 'v') { d = D.EVENTS[k]; return { n: d.name, ty: 'Event, act ' + d.act, pic: evPic(k), x: d.q, y: d.o.map(function (o, i) { return ['Choice ' + (i + 1), o.t + '.']; }) }; }
      if (t === 'b') { d = D.BLESS[+k]; return { n: 'Blessing ' + (+k + 1), ty: 'Blessing', pic: pic('event-first-ember'), x: 'Every hero gets ' + d.red.t + '.', y: d.o.map(function (o, i) { return ['Or pick ' + (i + 1), o.t + '.']; }) }; }
      if (t === 'n') {
        var c = D.ENC[k][v], ids = c.f.map(function (s) { return s.replace(/[+@].*$/, ''); }), names = ids.map(function (i) { return i === 'imps' ? 'an imp' : D.ENEMIES[i].name; });
        return { n: names.join(', '), ty: k === 'first' ? 'First encounter' : 'Encounter, act ' + k.charAt(0) + (/a$/.test(k) ? ', harder climbs' : ''), pic: pic('enemy-' + ids[0]),
          x: 'You meet ' + names.join(', ') + '.', y: c.f.map(foeLine).filter(function (l, i, a) { return a.findIndex(function (m) { return m[0] === l[0] && m[1] === l[1]; }) === i; }).concat([['Reward', [c.g ? c.g + ' gold' : '', c.c ? 'a card' : '', c.p ? 'a potion' : ''].filter(Boolean).join(', ') + '.']]) };
      }
      // foes: f = a summoned foe, B = an elite or boss card (v = the climb level of its harder face), B2 = the second life
      d = D.ENEMIES[k]; var hard = v ? (d.A || []).filter(function (a) { return a.min === v; })[0] : null, def = Object.assign({}, d, hard || {}), second = t === 'B2';
      if (second) def = Object.assign({}, def, { hp: (hard && hard.h0) || d.heal0.hp, pat: def.pat2 || def.pat });
      return { n: d.name + (second ? ', second life' : ''), ty: (t === 'f' ? 'Foe' : d.boss ? 'Boss' : d.elite ? 'Elite' : 'Foe') + ', ' + (d.act > 3 ? 'last act' : 'act ' + d.act) + (v ? ', from ascension ' + v : ''), pic: pic('enemy-' + k), x: hpOf(def) + '. Moves: ' + moves(k, def) + '.', y: abil({ id: k, i: 0, st: {} }).map(function (a) { return ['Also', a]; }) };
    }
    var B = [
      { b: 'base', n: 'The base game', d: 'The four heroes, their cards, the foes of the three acts, relics, potions and events.', book: 799, groups: base,
        p: 'Also in the printed box: two act boards with four maps, 15 map tokens and the burning elite token, four hero boards and figures, the merchant board, the foe health board, the die, the boot marker and the ascension card. All are in the game. Block, Strength, Weak, Vulnerable, Poison, Shiv, Miracle, gold and key tokens are there; how the 113 printed tokens split over these kinds is not public. The 50 plastic cubes and the 489 sleeves and dividers are not built: the screen keeps count and order itself.' },
      { b: 'x1', n: 'Crowdfunding extras: the claw pack', d: '8 claw cards for the Automaton.', k: ['x1'], book: 18, groups: function () { return [{ k: 'cl', l: 'Claw cards', note: 'What they do is the printed rule (from a photo); name and words are ours.', ids: copies(cards(function (c) { return c.box === 'x1'; })) }]; },
        p: 'Not in the game yet: the special die (what it does could not be found). Also left out: the 10 printed blank cards, spares a screen does not need.' },
      { b: 'x1l', n: 'Crowdfunding extras: shiny pieces', d: 'Look only: foil cards, metal coins, clear keys, mats.', k: ['x1l'], book: 28, groups: function () { return [{ k: 'fo', l: 'Foil cards', note: 'Which cards shine is not public: ours are the first seven rares of each hero.', ids: foil() }]; },
        p: 'Also in this box: three clear keys, the merchant mat, four hero mats, the deck mat and merchant bag, and metal coins (how many is not public).' },
      { b: 'x2', n: 'The second box: fallen bosses', d: '4 more heroes, new bosses and one more climb.', k: ['x2'], book: 0, groups: newGroups,
        p: 'What these cards do is not public, so all of them are our own. New relics, potions, events, blessings, encounters, elites and maps are not public and are missing. The 92 clear tokens of the deluxe box are look only and not built.' }
    ];
    B[3].say = newGroups().reduce(function (n, g) { return n + (g.extra ? 0 : g.ids.length); }, 0) + ' cards of our own, printed number not public';
    var get = function (k) { return !!ext()[k]; };
    var box = GXBOX({ boxes: B, card: card, what: 'cards', get: get, put: function (k, v) { var o = {}; o[k] = v ? 1 : 0; store('ec-extras1', Object.assign(ext(), o)); }, save: function () { },
      title: function () { return UI.mode === 'title' || !G(); }, render: function () { render(); }, play: function () { UI.sub = 'quick'; render(); } });
    return box;
  })();
