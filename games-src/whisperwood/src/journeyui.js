// journeyui.js: "A year in the wood" (WWJourney): the shared map (shell/gx-journey.js) and stage (shell/gx-story.js) over our own save. What is played at a stop stands in guide.js STOPS, the words in journey-story.json.
(function () { 'use strict';
var W = WWGuide, S = WWSigns, ST = window.WW_STORY, KEY = 'whisperwood-journey', GAME = 'whisperwood-journey-game', $ = function (s) { return document.querySelector(s); }, ov = null, cur = null;
var D = { level: 'medium', ch: {} }; try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } }
var rec = function (id) { return D.ch[id] = D.ch[id] || {}; };
var ACTS = ['Spring', 'Summer', 'Autumn', 'Winter'];
var TEXT = [   // title, one line, what is new, one line after a win
  ['The gate at first thaw', 'Every night one hollow is warm. Three keepers look for it.', 'Three keepers, plain wood, dreamy company.', 'The moss was warm. Something had slept there.'],
  ['Blossom lane', 'Oake writes everything down, but not always in time.', 'They forget fewer marks.', 'Empty again. Oake has begun a page for you.'],
  ['The fern bank', 'Wren has stopped talking and started counting.', 'They search sooner when they are nearly sure.', 'The ferns were still moving when you came.'],
  ['Mill pond', 'Linnet joins with the clover lantern.', 'Four keepers, so one more clue to read.', 'Linnet has never lost by ear before.'],
  ['The short night', 'Five hours of dark, and Oake has a table for it.', 'Four keepers who ask better questions.', 'The night was short. You were shorter.'],
  ['Thunder root', 'Rain drives everything below the big roots.', 'Four keepers who overlook little.', 'You found one long silver hair.'],
  ['The stubble field', 'Bram lights the paw lantern. All five are out.', 'Five keepers, plain wood.', 'Bram asked if it was still warm.'],
  ['Deer call', 'The deer are so loud that nobody can listen.', 'Five keepers with better notes.', 'Won by reading. Linnet is not pleased.'],
  ['First frost', 'Bram asks you all to stay at home. Nobody does.', 'Five keepers who overlook little.', 'Bram had asked about every hollow but the right one.'],
  ['Tracks in the snow', 'Three of you follow the tracks into the deep wood.', 'Deep wood: coal joins in, and a clue may say not.', 'The tracks go round the hollow twice.'],
  ['The longest night', 'Wren wants to be first for a new reason.', 'Deep wood with four keepers.', 'You did not raise your lantern.'],
  ['The last hollow', 'One hollow, five keepers, the last night of the year.', 'Deep wood with all five keepers.', 'Nobody has seen it. Everybody knows.']];
var CH = W.STOPS.map(function (s, i) { var t = TEXT[i], foe = ST.stops[s.id].foe; return { id: s.id, act: Math.floor(i / 3) + 1, title: t[0], boss: false, opponent: { cast: foe, name: ST.cast[foe], aiLevel: 'normal' }, goal: { text: 'Find the hollow before the other keepers.' }, stars: [{ text: 'Find it first' }, { text: 'No search of yours fails' }, { text: 'Find it by your ' + (s.seats === 3 ? 3 : 4) + (s.seats === 3 ? 'rd' : 'th') + ' turn' }], stop: { line: t[1], 'new': t[2], after: t[3] }, setup: { n: s.seats }, unlock: [], s: s }; });
var byId = function (id) { return CH.filter(function (c) { return c.id === id; })[0]; };
var mark = function (on) { return '<g transform="translate(1.500 -.500) scale(.86)"><path d="M9 5a3 3 0 0 1 6 0" fill="none" stroke="#3a2c1a" stroke-width="1.800"/><path d="M6.500 5.500h11l1.500 3H5zM5 19.500h14v2.500H5z" fill="' + (on ? '#3a2c1a' : '#8f8068') + '"/><rect x="6" y="8.500" width="12" height="11" rx="2" fill="' + (on ? '#ffb92e' : '#d9ccb0') + '" stroke="' + (on ? '#3a2c1a' : '#8f8068') + '" stroke-width="1.300"/></g>'; };
var KIND = { easy: 'dreamy', medium: 'awake', hard: 'sharp' };
var tell = function (id, ph) { return new Promise(function (ok) { GXStory.play(id, ph, ok); }); };
var OPT = { journey: { wide: WWPlace.wide, tall: WWPlace.tall, markName: 'lantern', mark: mark, done: 'The year is over. It sleeps, and you let it.', figure: function (id) { return WWPlace.figure(id); }, me: function () { return WWPlace.figure('you'); },
  whoLine: function (d) { var o = ['wren', 'oake', 'linnet', 'bram'].slice(0, d.s.seats - 1).filter(function (x) { return x !== d.opponent.cast; }).map(function (x) { return ST.cast[x]; }); return 'With ' + o.join(' and ').replace(/ and (?=.* and )/g, ', ') + '. ' + (d.s.deep ? 'Deep' : 'Plain') + ' wood.'; },
  lostLine: function (c) { return c.opponent.name + ' and the others were nearer this time. The hollow moves, so the next wood is a new one.'; },
  earned: function (r) { return r.words; },
  beforeStop: function (d) { var r = rec(d.id); if (r.heard) return null; r.heard = 1; save(); return tell(d.id, 'before'); }, afterStop: function (d, r) { return tell(d.id, r.won ? 'won' : 'lost'); },
  cardButtons: function (c) { var b = [], g = WWTable.saved(GAME), mk = function (t, f) { var x = document.createElement('button'); x.type = 'button'; x.className = 'gxj-sec'; x.textContent = t; x.onclick = f; b.push(x); }; if (g && g.guide && g.guide.id === c.id) mk('Go on with this wood', function () { goOn(); }); if (rec(c.id).heard) mk('Story again', function () { tell(c.id, 'before').then(function () { return rec(c.id).beaten && tell(c.id, 'won'); }).then(function () { GXJ.card(c); }); }); return b; } } };
GXJ.attach({ screen: function () { if (!ov) { ov = document.createElement('div'); document.body.appendChild(ov); ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var x = ov.querySelector('[data-gxc-esc]'); if (x) { e.stopPropagation(); x.click(); } } }); } ov.className = 'gxc gxj-on'; ov.hidden = false; ov.innerHTML = '<div class="gxc-screen"></div>'; return ov.firstChild; },
  close: shut, exit: function () { shut(); WWTitle.open(); }, opts: function () { return OPT; }, data: function () { return { title: 'A year in the wood', acts: ACTS.map(function (t, i) { return { act: i + 1, title: t }; }) }; }, progress: function () { return D; }, save: save, chapters: function () { return CH; }, rec: rec, byId: byId,
  isOpen: function (c) { var i = CH.indexOf(c); return !i || !!(D.ch[CH[i - 1].id] || {}).beaten; }, resolve: function (c, easy) { var d = Object.assign(JSON.parse(JSON.stringify(c)), { easy: !!easy }); return d; }, start: play });
function shut() { if (ov) { ov.hidden = true; ov.innerHTML = ''; } }
GXStory.init({ story: ST, figures: WWPlace.figures, things: WWPlace.things, backdrops: WWPlace.backdrops, colours: WWPlace.colours, theme: 'ww-stage', frame: 'none' });
function open() { $('#title').hidden = true; WWTable.stop(); GXJ.map(); }
function play(d) { var s = byId(d.id).s, r = rec(d.id), g = { id: d.id, lv: D.level, easy: d.easy ? 1 : 0 }; shut(); WWTable.clear(GAME); WWTable.start({ seats: s.seats, deep: s.deep, seed: W.seedOf(s, (r.tries || 1) - 1), level: W.strength(s, D.level, d.easy), key: GAME, guide: guide(g) }); }
function goOn() { var s = WWTable.saved(GAME); if (!s) return; shut(); $('#title').hidden = true; WWTable.resume(GAME, guide(s.guide)); }
function guide(g) { var c = byId(g.id), i = CH.indexOf(c); cur = g; return { kind: 'journey', keep: function () { return g; }, strip: function () { return '<b>' + ACTS[c.act - 1] + ', stop ' + (i + 1) + ':</b> ' + c.title; },
  over: function (G) { if (g.done) return; g.done = 1; var won = G.winner === 0, r = rec(c.id), miss = G.log.filter(function (e) { return e.e === 'missed' && e.seat === 0; }).length, turns = Math.ceil(G.turn / G.seats), got = [won, won && !miss, won && turns <= (c.s.seats === 3 ? 3 : 4)], first = won && !(r.beaten && !r.passed), n = got.filter(Boolean).length;
    if (won) { r.beaten = true; r.passed = false; r.stars = Math.max(r.stars || 0, n); var L = ['easy', 'medium', 'hard']; if (!r.lv || L.indexOf(g.lv) > L.indexOf(r.lv)) r.lv = g.lv; } else r.losses = (r.losses || 0) + 1; save();
    g.res = { def: GXJ.prepare(c, g.easy), won: won, first: first, stars: n, got: got, unlocks: [], losses: r.losses || 0, words: won ? 'Found on your ' + turns + (['', 'st', 'nd', 'rd'][turns] || 'th') + ' turn, ' + (miss ? miss + ' failed search' + (miss > 1 ? 'es' : '') : 'no failed search') + '.' : S.name(G.winner) + ' found it on turn ' + G.turn + '.' }; },
  end: function (G) { return { text: WWStages.met(G), btns: [['Back to the journey', result]] }; } }; }
function result() { var r = cur.res, c = byId(cur.id), i = CH.indexOf(c); WWTable.stop(); GXJ.result(r).then(function (v) { if (v === 'retry' || v === 'easier') return GXJ.play(c.id, { easy: v === 'easier' || !!cur.easy }); GXJ.map(); if (v === 'next' && CH[i + 1]) GXJ.card(CH[i + 1]); }); }
window.WWJourney = { open: open, goOn: goOn, data: D, chapters: CH, stop: function () { for (var i = 0; i < CH.length; i++) if (!(D.ch[CH[i].id] || {}).beaten) return i + 1; return 13; } };
})();
