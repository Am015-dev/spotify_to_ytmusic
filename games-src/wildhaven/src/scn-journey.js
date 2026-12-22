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
    for (var i = 0; upto && i < list.length; i++) { ch[list[i].id] = { beaten: true, stars: st, best: null, tries: 1, losses: 0, easy: false }; if (list[i].id === upto) break; }
    for (var k in extra || {}) ch[k] = extra[k];
    localStorage.setItem('gns-campaign-wildhaven', JSON.stringify({ v: 1, ch: ch, unlocked: [], last: upto }));
    localStorage.setItem('wh-journey', JSON.stringify(js || { flags: {}, perks: {}, spent: 0, jend: false }));
    GXC.load(); WHJ.load();
    var T = document.querySelector('#wh-title'); if (T) T.hidden = true;
  }
  var byText = function (sel, re) { return function () { return [].filter.call(document.querySelectorAll(sel), function (e) { return re.test(e.textContent); })[0] || null; }; };
  var inGame = function (id) { return function () { return !!(window.G && G.scn && G.scn.id === id && !document.querySelector('#gxse:not([hidden])') && !document.querySelector('.gxc:not([hidden])')); }; };
  // play every human decision by tapping: keep cards, then Build the first lit chip on the first lit hex, then Continue/Done
  function c(id) { return WHJ.data().chapters.filter(function (x) { return x.id === id; })[0]; }

  GXS.add({ id: 'wh-jmap', name: 'Journey map: open the next stop', ask: 'Is it a place, and is the next stop clear?', ls: LS, when: when,
    setup: function () { seed(null, 3); GXC.open(); },
    checks: [{ kind: 'visible', sel: '.gxj-stop.next', name: 'next stop' }, { kind: 'visible', sel: '#wh-charter', name: 'Charter button' },
      { kind: 'fn', name: '6 regions, 45 stops, the rest shut except the next', fn: function () { var n = document.querySelectorAll('.gxj-stop').length, a = document.querySelectorAll('.gxj-sign').length, l = document.querySelectorAll('.gxj-stop.locked').length; return (n === 45 && a === 6 && l === 44) || [n, a, l].join('/'); } },
      { kind: 'fn', name: 'my warden, Juniper and the red flags are drawn', fn: function () { var b = [].map.call(document.querySelectorAll('.gxj-bossfig image'), function (x) { return x.getAttribute('href'); }); return (document.querySelector('.gxj-me image') && b.length === 6 && b[0] !== b[1] && b[1] === b[5]) || b.length + ' figures'; } },
      { kind: 'play', name: 'Play on the map -> the stop card with story and goal -> the game', snap: function () { return { t: (GXC.progress().ch.s01 || {}).tries || 0 }; },
        steps: [{ sel: '.gxj-call .gxj-go', after: 150 }, { sel: '.gxj-row .gxj-go', skip: function () { var c = document.querySelector('.gxj-card'); if (c) window.__jc = c.textContent; return false; }, after: 300 }],
        idle: inGame('s01'),
        verify: function (b) { var r = GXC.progress().ch.s01 || {}; return (r.tries === b.t + 1 && /director/i.test(window.__jc) && /Fill 2 enclosures/.test(window.__jc) && /Lesson first/.test(window.__jc)) || 'tries ' + r.tries + ' card ' + String(window.__jc).slice(0, 80); } }],
    mut: [{ name: 'Play does nothing', js: 'GXJ.play=function(){}' }] });

  GXS.add({ id: 'wh-jstart', name: 'Scenario start: twist, goal, rubble', ask: 'Do you see the twist and the goal?', ls: LS, when: when,
    setup: function () { seed('s10', 2, null, { flags: { loan: 'a' }, perks: {}, spent: 0, jend: false }); GXC.open(); },
    checks: [{ kind: 'play', name: 'stop card (story, new, goal) -> board with goal box', snap: function () { return {}; },
      steps: [{ sel: '.gxj-call .gxj-go', after: 200 }, { sel: '.gxj-row .gxj-go', after: 300 }],
      idle: inGame('s11'),
      verify: function () {
        var p = G.pl[0], rub = p.bld.filter(function (b) { return b.blocked; }).length, gb = document.querySelector('#wh-goal');
        var drawn = [].filter.call(document.querySelectorAll('#wh-map polygon'), function (x) { return x.getAttribute('fill') === '#6f665c'; }).length;
        return (rub === 6 && drawn >= 6 && !gb.hidden && /Welcome 5 animals/.test(gb.textContent) && /Twist/.test(gb.textContent) && p.money === 38) || 'rubble ' + rub + '/' + drawn + ' money ' + p.money + ' box ' + gb.textContent; } }],
    mut: [{ name: 'no goal from the scenario', js: 'WH_SCEN.goal=function(){return null}' }, { name: 'twist off', js: 'WH_SCEN.start=(function(s){return function(i,p,f,o){var g=s(i,p,f,o);g.pl[0].bld=g.pl[0].bld.filter(function(b){return !b.blocked});return g}})(WH_SCEN.start)' }] });

  function won() {   // waits for the result card on the map
    return new Promise(function (res) { var t0 = Date.now(); (function p() { var h = document.querySelector('.gxj-card h3'); if (h && /done$/.test(h.textContent)) return res(true); if (Date.now() - t0 > 10000) return res(false); setTimeout(p, 100); })(); });
  }
  GXS.add({ id: 'wh-jgoal', name: 'Scenario card: goal pips = engine', ask: 'Does the scenario card track each goal and the rounds?', ls: LS, when: when,
    setup: function () { seed(null, 3); var s0 = WH_SCEN.start; WH_SCEN.start = function (i, p, f, o) { var g = s0(i, p, f, o); WH_SCEN.start = s0; g.pl[0].appeal = 3; return g; }; WHJ.start(GXC.resolve(c('s01'), false)); },
    checks: [{ kind: 'play', name: 'Keep token, build once on the table, card = engine', snap: function () { return { b: WH_SCEN.metrics(G).builds }; },
      steps: [{ sel: '#gxse:not([hidden]) .gxse-go', skip: function () { return !document.querySelector('#gxse:not([hidden])'); }, after: 300 },
        { sel: '#wht .wht-tok.wht-prim', skip: function () { return top().k !== 'keep'; }, after: 200 }, { sel: '#wht [data-act="build"]', after: 200 },
        { sel: '#wht .wht-tile.wht-lit', after: 200 }, { sel: '#wht .wh-hex.wh-legal .wh-hit', after: 300 }, { sel: '#wht .wht-tok.wht-prim', skip: function () { return !document.querySelector('#wht .wht-tok.wht-prim'); }, after: 300 }],
      assist: function () { return document.querySelector('#wht .wht-skipme'); },   // the rival's move waits for a tap
      idle: function () { return WHP.idle() && top().seat === 0 && top().k === 'turn'; },
      verify: function (b) { var it = WH_SCEN.goalItems(G), r = WH_SCEN.goal(G, 's01'), rows = document.querySelectorAll('#wht .wht-scard .wht-grow:not(.wht-rounds)');
        var ok = r.m.builds > b.b && rows.length === it.length && it.every(function (x, k) { var n = Math.min(14, x.need); return rows[k].querySelectorAll('.wht-gon').length === Math.round(Math.min(x.have, x.need) * n / x.need); })
          && document.querySelectorAll('#wht .wht-scard .wht-rp i').length === r.lim;
        return ok || 'items ' + JSON.stringify(it) + ' rows ' + rows.length; } }],
    mut: [{ name: 'card frozen at zero', js: 'WH_SCEN.goalItems=(function(g){return function(G){return g(G).map(function(x){x.have=0;return x})}})(WH_SCEN.goalItems)' }] });
  GXS.add({ id: 'wh-jstage', name: 'Stage end: 2 homes filled, stars, Next scenario', ask: 'Is there ONE big Next scenario button?', ls: LS, when: when,
    setup: function () {
      seed(null, 3);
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
      return won().then(function () { });
    },
    checks: [{ kind: 'fn', name: 'save: s01 beaten with a star and its level, one way on, 3 stars drawn', fn: function () { var r = GXC.progress().ch.s01 || {}, g = document.querySelectorAll('.gxj-row .gxj-go');
        return (r.beaten && r.stars >= 1 && r.lv === 'medium' && g.length === 1 && /On to stop 2/.test(g[0].textContent) && document.querySelectorAll('.gxj-who .gxj-marks svg').length === 3) || 'save ' + JSON.stringify(r) + ' btn ' + (g[0] && g[0].textContent); } },
      { kind: 'play', name: 'On to stop 2 -> my warden walks, the next stop card opens', snap: function () { return { me: document.querySelector('.gxj-me').getAttribute('transform') }; },
        steps: [{ sel: '.gxj-row .gxj-go', after: 1600 }],
        idle: function () { var h = document.querySelector('.gxj-card h3'); return !!h && h.textContent === c('s02').title; },
        verify: function (b) { var x = document.querySelector('.gxj-stop.done image'); return (document.querySelector('.gxj-me').getAttribute('transform') !== b.me && !!x) || 'nobody moved'; } }],
    mut: [{ name: 'save loses the result', js: 'GXC.progress=function(){return {ch:{}}}' },
      { name: 'the way on does nothing', js: "addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.gxj-row .gxj-go');if(b){e.stopImmediatePropagation();e.preventDefault();}},true)" }] });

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
    setup: function () { seed('s08', 2); GXC.open(); GXJ.play('s09'); },
    checks: [{ kind: 'play', name: 'choose Refuse, the scenario goes on', snap: function () { return {}; },
      steps: [{ sel: '.wh-jopt[data-opt="b"]', after: 200 }],
      idle: function () { return !document.querySelector('.wh-jov') && inGame('s09')(); },
      verify: function () { var f = JSON.parse(localStorage.getItem('wh-journey')).flags, P = WH_SCEN.setup('s09', {}, f).params, P0 = WH_SCEN.setup('s09', {}, {}).params;
        return (f.loan === 'b' && (P.rep || 0) === (P0.rep || 0) + 1) || 'flags ' + JSON.stringify(f) + ' rep ' + P.rep; } }],
    mut: [{ name: 'choice not saved', js: 'localStorage.setItem=function(){}' }] });

  GXS.add({ id: 'wh-jeasy', name: 'Easier offer after 2 losses', ask: 'Is "Make it a bit easier" offered?', ls: LS, when: when,
    setup: function () { seed(null, 3, { s01: { beaten: false, stars: 0, best: null, tries: 2, losses: 2, easy: false } }); GXC.open(); GXJ.card(c('s01')); },
    checks: [{ kind: 'play', name: 'Make it a bit easier -> gentler rival, 4 more rounds', snap: function () { return {}; },
      steps: [{ sel: byText('.gxj-row .gxj-sec', /easier/i), after: 300 }],
      idle: inGame('s01'),
      verify: function () { return (G.scn.lim === 14 && G.seats[1].ai === 'easy' && GXC.active() && GXC.active().easy === true && GXC.active().maxStars === 2) || 'lim ' + G.scn.lim + ' ai ' + G.seats[1].ai; } }],
    mut: [{ name: 'easier ignored', js: 'WHJ.start=(function(s){return function(d){d.easy=false;s(d)}})(WHJ.start)' }] });

  GXS.add({ id: 'wh-jjend', name: 'Journey end card after the final boss', ask: 'Does the journey end with a clear finish card?', ls: LS, when: when,
    setup: function () { seed('s45', 2, null, { flags: {}, perks: {}, spent: 0, jend: true }); WHJ.open(); },
    checks: [{ kind: 'play', name: 'journey-end card, Journey map goes back to the map', snap: function () { var c = document.querySelector('#gxse:not([hidden])'); return { t: c ? c.textContent : '' }; },
      steps: [{ sel: '#gxse:not([hidden]) [data-se="map"]', after: 300 }],
      idle: function () { return !!document.querySelector('.gxj-map'); },
      verify: function (b) { var s = JSON.parse(localStorage.getItem('wh-journey'));
        return (/Journey complete/.test(b.t) && b.t.indexOf('Stars: ' + WHJ.earned() + ' of 135') >= 0 && WHJ.earned() === 90 && s.jend === false && document.querySelectorAll('.gxj-stop.done').length === 45) || b.t.slice(0, 120); } }],
    mut: [{ name: 'map never comes back', js: 'WHJ.mapBack=function(){}' }] });
})();
