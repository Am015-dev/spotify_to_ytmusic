/* Wildhaven M3 ?scn= scenarios for the journey (gx-scenario.js): map, scenario start (goal + twist), live goal progress, stage-end card,
   zoo charter, story choice, easier offer, journey-end card. Each acts with REAL taps and checks the outcome in the engine / the save. */
(function () {
  var sc = function (q) { return function () { var e = document.querySelector(q); if (e && e.closest('.wh-chips')) try { e.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) { } return e; }; };
  if (!window.GXS) return;
  var LS = { 'wh-speed': 'tap', 'wh-mute': '1', 'wh-words-seen': '{"all":1}' };
  var when = function () { return window.WHP && window.WHJ && WHJ.data() && window.GXC; };
  var top = function () { return G.pend[G.pend.length - 1]; };
  // the save after beating every chapter up to `upto` (journey order), `st` stars each; extra: {id: record}
  function seed(upto, st, extra, js) {
    var ch = {}, list = WHJ.data().chapters;
    for (var i = 0; i < list.length; i++) { ch[list[i].id] = { beaten: true, stars: st, best: null, tries: 1, losses: 0, easy: false }; if (list[i].id === upto) break; }
    for (var k in extra || {}) ch[k] = extra[k];
    localStorage.setItem('gns-campaign-wildhaven', JSON.stringify({ v: 1, ch: ch, unlocked: [], last: upto }));
    localStorage.setItem('wh-journey', JSON.stringify(js || { flags: {}, perks: {}, spent: 0, jend: false }));
    GXC.load(); WHJ.load();
    var T = document.querySelector('#wh-title'); if (T) T.hidden = true;
  }
  var byText = function (sel, re) { return function () { return [].filter.call(document.querySelectorAll(sel), function (e) { return re.test(e.textContent); })[0] || null; }; };
  var sceneGo = { sel: '.gxc:not([hidden]) .gxc-scene .gxc-btn.go', skip: function () { return !document.querySelector('.gxc:not([hidden]) .gxc-scene'); }, until: function () { return !document.querySelector('.gxc:not([hidden]) .gxc-scene'); }, max: 5, after: 120 };
  var inGame = function (id) { return function () { return !!(window.G && G.scn && G.scn.id === id && !document.querySelector('#gxse:not([hidden])') && !document.querySelector('.gxc:not([hidden])')); }; };
  // play every human decision by tapping: keep cards, then Build the first lit chip on the first lit hex, then Continue/Done
  function c(id) { return WHJ.data().chapters.filter(function (x) { return x.id === id; })[0]; }

  GXS.add({ id: 'wh-jmap', name: 'Journey map: open the next scenario', ask: 'Is the next scenario ringed, the rest locked?', ls: LS, when: when,
    setup: function () { seed('c3', 3); GXC.open(); },
    checks: [{ kind: 'visible', sel: '.gxc-node.next', name: 'next node' }, { kind: 'visible', sel: '#wh-charter', name: 'Charter button' },
      { kind: 'fn', name: '6 acts, 55 nodes, 3 beaten, rest locked except next', fn: function () { var n = document.querySelectorAll('.gxc-node').length, a = document.querySelectorAll('.gxc-act').length, w = document.querySelectorAll('.gxc-node.won').length, l = document.querySelectorAll('.gxc-node.locked').length; return (n === 55 && a === 6 && w === 3 && l === 51) || [n, a, w, l].join('/'); } },
      { kind: 'fn', name: 'no emoji padlock', fn: function () { return !/🔒/.test(document.querySelector('.gxc').textContent) || 'emoji lock'; } },
      { kind: 'play', name: 'tap the next scenario, Play -> its start card with the story lines', snap: function () { return { t: (GXC.progress().ch.s01 || {}).tries || 0 }; },
        steps: [{ sel: '.gxc-node.next', after: 150 }, { sel: '.gxc-sheet .gxc-btn.go', after: 200 }],
        idle: function () { return !!document.querySelector('#gxse:not([hidden]) .gxse-go'); },
        verify: function (b) { var r = GXC.progress().ch.s01 || {}, c = document.querySelector('#gxse:not([hidden])'); return (r.tries === b.t + 1 && /director/i.test(c.textContent) && !document.querySelector('.gxc-scene') && /Play scenario 1/.test(c.querySelector('.gxse-go').textContent)) || 'tries ' + r.tries + ' card ' + c.textContent.slice(0, 80); } }],
    mut: [{ name: 'Play does nothing', js: 'GXC.play=function(){}' }] });

  GXS.add({ id: 'wh-jstart', name: 'Scenario start: twist, goal, rubble', ask: 'Do you see the twist and the goal?', ls: LS, when: when,
    setup: function () { seed('s10', 2, null, { flags: { loan: 'a' }, perks: {}, spent: 0, jend: false }); GXC.play('s11'); },
    checks: [{ kind: 'play', name: 'start card (story notes, twist, goal) -> board with goal box', snap: function () { return {}; },
      steps: [{ sel: '#gxse:not([hidden]) .gxse-go', after: 300 }],
      idle: inGame('s11'),
      verify: function () {
        var p = G.pl[0], rub = p.bld.filter(function (b) { return b.blocked; }).length, gb = document.querySelector('#wh-goal');
        var drawn = [].filter.call(document.querySelectorAll('#wh-map polygon'), function (x) { return x.getAttribute('fill') === '#6f665c'; }).length;
        return (rub === 6 && drawn >= 6 && !gb.hidden && /Welcome 5 animals/.test(gb.textContent) && /Twist/.test(gb.textContent) && p.money === 38) || 'rubble ' + rub + '/' + drawn + ' money ' + p.money + ' box ' + gb.textContent; } }],
    mut: [{ name: 'no goal from the scenario', js: 'WH_SCEN.goal=function(){return null}' }, { name: 'twist off', js: 'WH_SCEN.start=(function(s){return function(i,p,f,o){var g=s(i,p,f,o);g.pl[0].bld=g.pl[0].bld.filter(function(b){return !b.blocked});return g}})(WH_SCEN.start)' }] });

  GXS.add({ id: 'wh-jgoal', name: 'Goal strip: pips and bars = engine', ask: 'Does the goal strip show each goal and the rounds left?', ls: LS, when: when,
    setup: function () { seed('c3', 3); var s0 = WH_SCEN.start; WH_SCEN.start = function (i, p, f, o) { var g = s0(i, p, f, o); WH_SCEN.start = s0; g.pl[0].appeal = 3; return g; }; WHJ.start(GXC.resolve(c('s01'), false)); },
    checks: [{ kind: 'play', name: 'start with the suggested 4, build once, strip = engine', snap: function () { return { b: WH_SCEN.metrics(G).builds }; },
      steps: [{ sel: '#wh-go', skip: function () { return top().k !== 'keep'; }, after: 150 }, { sel: '[data-act="build"]', after: 150 },
        { sel: sc('.wh-chip.wh-ok'), after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 200 },
        { sel: '#wh-go', skip: function () { return WHP.idle() && top().k === 'turn' && top().seat === 0; }, until: function () { return WHP.idle() && top().k === 'turn' && top().seat === 0; }, max: 14, after: 150 }],
      idle: function () { return WHP.idle() && top().seat === 0 && top().k === 'turn'; },
      verify: function (b) { var it = WH_SCEN.goalItems(G), gi = document.querySelectorAll('#wh-gstrip .wh-gi'), r = WH_SCEN.goal(G, 's01'), cd = document.querySelector('#wh-gstrip .wh-gcd');
        var ok = r.m.builds > b.b && gi.length === it.length && it.every(function (x, k) { var e = gi[k]; return x.need <= 6 ? e.querySelectorAll('.wh-pips i.on').length === Math.min(x.have, x.need) : e.querySelector('em').textContent === Math.min(x.have, x.need) + '/' + x.need; })
          && cd && cd.textContent.indexOf(String(r.lim - r.m.rounds)) === 0;
        return ok || 'items ' + JSON.stringify(it) + ' strip ' + [].map.call(gi, function (e) { return e.textContent; }).join('|') + ' cd ' + (cd && cd.textContent); } }],
    mut: [{ name: 'strip frozen at zero', js: 'WH_SCEN.goalItems=(function(g){return function(G){return g(G).map(function(x){x.have=0;return x})}})(WH_SCEN.goalItems)' }] });

  // taps through the intro (story scene, twist/rival card, start card) until the stage-end card with a Next button is up; resolves anyway after 10 s
  function tapIntro() {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function p() {
        var next = document.querySelector('#gxse:not([hidden]) .gxse-go');
        if (next && /Next/.test(next.textContent)) return res(true);
        if (Date.now() - t0 > 10000) return res(false);
        var b = document.querySelector('.gxc:not([hidden]) .gxc-scene .gxc-btn.go') || document.querySelector('.gxc-boss .gxc-btn.go') || document.querySelector('#gxse:not([hidden]) .gxse-go');
        if (b) b.click();
        setTimeout(p, 100);
      })();
    });
  }

  GXS.add({ id: 'wh-jstage', name: 'Stage end: 2 homes filled, stars, Next scenario', ask: 'Is there ONE big Next scenario button?', ls: LS, when: when,
    setup: function () {
      seed('c3', 3);
      var s0 = WH_SCEN.start;
      WH_SCEN.start = function (i, p, f, o) { var g = s0(i, p, f, o); WH_SCEN.start = s0; var pl = g.pl[0];
        ['a450', 'a404'].forEach(function (aid) { var ls = WH.API.legalPlacements(g, 0, 'enc2'); if (ls.length) pl.bld.push({ type: 'enc2', cells: ls[0].slice(), occ: true, tok: 0, an: [aid] }); pl.zoo.push(aid); });
        pl.appeal = Math.max(pl.appeal, 10);   // the goal is 2 homes with animals AND 9 appeal
        // resolve the opening 'keep' decisions through the engine, so the first decision is seat 0's turn and the goal (7 buildings) is met at once
        for (var n = 0; n < 40 && g.pend.length; n++) {
          var e = g.pend[g.pend.length - 1]; if (e.k === 'turn' && e.seat === 0) break;
          var km = WH.legal(g).filter(function (m) { return m.t === 'keep'; })[0]; if (!km) break; WH.apply(g, km);
        }
        return g; };
      GXC.play('s01');
      return tapIntro().then(function () { });
    },
    checks: [{ kind: 'fn', name: 'save: s01 beaten with a star, one Next button, 3 stars', fn: function () { var r = GXC.progress().ch.s01 || {}, g = document.querySelector('#gxse .gxse-go');
        return (r.beaten && r.stars >= 1 && /Next/.test(g.textContent) && document.querySelectorAll('#gxse .gxse-go').length === 1 && document.querySelectorAll('#gxse .gxse-stars li').length === 3) || 'save ' + JSON.stringify(r) + ' btn ' + (g && g.textContent); } },
      { kind: 'play', name: 'tap Next scenario -> the next chapter opens', snap: function () { return {}; },
        steps: [{ sel: '#gxse:not([hidden]) .gxse-go', after: 300 }],
        idle: function () { var g = document.querySelector('#gxse:not([hidden]) .gxse-go'); return !!document.querySelector('.gxc:not([hidden]) .gxc-scene') || (!!g && /Play scenario/.test(g.textContent)); },   // non-boss chapters open on their start card, bosses on a scene
        verify: function () { var list = WHJ.data().chapters, i = -1, nx; list.forEach(function (x, k) { if (x.id === 's01') i = k; }); nx = list[i + 1];
          var r = nx ? (GXC.progress().ch[nx.id] || {}) : {}, sc = document.querySelector('.gxc:not([hidden]) .gxc-scene'), se = document.querySelector('#gxse:not([hidden])');
          return (!!nx && r.tries >= 1 && ((sc && GXS.vis(sc)) || (se && se.textContent.indexOf(nx.title) >= 0))) || 'next ' + (nx && nx.id) + ' tries ' + r.tries; } }],
    mut: [{ name: 'save loses the result', js: 'GXC.progress=function(){return {ch:{}}}' },
      { name: 'Next button does nothing', js: "addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#gxse [data-se=\"next\"]');if(b){e.stopImmediatePropagation();e.preventDefault();}},true)" }] });

  GXS.add({ id: 'wh-jshop', name: 'Zoo charter: buy a perk with stars', ask: 'Can you buy Small loan and see what it changes?', ls: LS, when: when,
    setup: function () { seed('s03', 3); GXC.open(); WHJ.shop(); },
    checks: [{ kind: 'play', name: 'charter open, buy Small loan', snap: function () { return { left: WHJ.earned() - WHJ.state().spent }; },
      steps: [{ sel: '.wh-jbuy[data-perk="purse"]', after: 150 }],
      idle: function () { return !!document.querySelector('.wh-jshop .wh-jbank'); },
      verify: function (b) { var s = JSON.parse(localStorage.getItem('wh-journey')), e = WH_SCEN.perkEffects(s.perks), g = WH_SCEN.start('s02', s.perks, s.flags, { seed: 3 }), g0 = WH_SCEN.start('s02', {}, s.flags, { seed: 3 });
        return (s.perks.purse === 1 && s.spent === 3 && e.money === 5 && g.pl[0].money === g0.pl[0].money + 5 && document.querySelector('.wh-jbank').textContent.indexOf('Stars to spend: ' + (b.left - 3)) === 0) || JSON.stringify(s) + ' money ' + g.pl[0].money + '/' + g0.pl[0].money; } },
      { kind: 'visible', sel: '.wh-jshop .wh-jx', name: 'close X' },
      { kind: 'fn', name: 'X is 44px and shows a preview', fn: function () { var r = document.querySelector('.wh-jx').getBoundingClientRect(); return (r.width >= 44 && r.height >= 44 && /After: \+10 money/.test(document.querySelector('.wh-jshop').textContent)) || r.width + 'x' + r.height; } }],
    mut: [{ name: 'perks do nothing', js: 'WH_SCEN.perkEffects=function(){return {money:0,appeal:0,rep:0,x:0,helpers:0,keep:0,up:[],slotAnimals:0}}' }] });

  GXS.add({ id: 'wh-jchoice', name: 'Story choice: refuse the loan', ask: 'Are both choices clear, with what they change?', ls: LS, when: when,
    setup: function () { seed('s08', 2); GXC.open(); GXC.play(document.querySelector('.gxc-node.next') ? WHJ.data().chapters.filter(function (x) { return GXC.progress().ch[x.id] == null; })[0].id : 's09'); },
    checks: [{ kind: 'play', name: 'choose Refuse, the scenario goes on', snap: function () { return {}; },
      steps: [{ sel: '.wh-jopt[data-opt="b"]', after: 200 }],
      idle: function () { return !document.querySelector('.wh-jov') && (!!document.querySelector('.gxc-scene') || !!document.querySelector('#gxse:not([hidden]) .gxse-go')); },
      verify: function () { var f = JSON.parse(localStorage.getItem('wh-journey')).flags, P = WH_SCEN.setup('s09', {}, f).params, P0 = WH_SCEN.setup('s09', {}, {}).params;
        return (f.loan === 'b' && (P.rep || 0) === (P0.rep || 0) + 1) || 'flags ' + JSON.stringify(f) + ' rep ' + P.rep; } }],
    mut: [{ name: 'choice not saved', js: 'localStorage.setItem=function(){}' }] });

  GXS.add({ id: 'wh-jeasy', name: 'Easier offer after 2 losses', ask: 'Is "Make it a bit easier" offered?', ls: LS, when: when,
    setup: function () { seed('c3', 3, { s01: { beaten: false, stars: 0, best: null, tries: 2, losses: 2, easy: false } }); GXC.open(); document.querySelector('.gxc-node.next').click(); },
    checks: [{ kind: 'play', name: 'Make it a bit easier -> gentler rival, 4 more rounds', snap: function () { return {}; },
      steps: [{ sel: byText('.gxc-sheet .gxc-btn', /easier/i), after: 200 }, sceneGo, { sel: '#gxse:not([hidden]) .gxse-go', after: 300 }],
      idle: inGame('s01'),
      verify: function () { return (G.scn.lim === 14 && G.seats[1].ai === 'easy' && GXC.active() && GXC.active().easy === true && GXC.active().maxStars === 2) || 'lim ' + G.scn.lim + ' ai ' + G.seats[1].ai; } }],
    mut: [{ name: 'easier ignored', js: 'WHJ.start=(function(s){return function(d){d.easy=false;s(d)}})(WHJ.start)' }] });

  GXS.add({ id: 'wh-jjend', name: 'Journey end card after the final boss', ask: 'Does the journey end with a clear finish card?', ls: LS, when: when,
    setup: function () { seed('s45', 2, null, { flags: {}, perks: {}, spent: 0, jend: true }); WHJ.open(); },
    checks: [{ kind: 'play', name: 'journey-end card, Journey map goes back to the map', snap: function () { var c = document.querySelector('#gxse:not([hidden])'); return { t: c ? c.textContent : '' }; },
      steps: [{ sel: '#gxse:not([hidden]) [data-se="map"]', after: 300 }],
      idle: function () { return !!document.querySelector('.gxc-map-on:not([hidden])'); },
      verify: function (b) { var s = JSON.parse(localStorage.getItem('wh-journey'));
        return (/Journey complete/.test(b.t) && b.t.indexOf('Stars: ' + WHJ.earned() + ' of 165') >= 0 && WHJ.earned() === 110 && s.jend === false && document.querySelectorAll('.gxc-node.won').length === 55) || b.t.slice(0, 120); } }],
    mut: [{ name: 'map never comes back', js: 'WHJ.mapBack=function(){}' }] });
})();
