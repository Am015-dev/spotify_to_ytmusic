// ===================== journey.js: "The Lesser Smudge" on the shared map and stage: old saves, the portrait that grows by hearsay, which end is told.
// Words: journey-story.json. Stops: gen-campaign.py. Set-up rules: journey-rules.js. Actors: stagebirds.js. Why and how hard: JOURNEY.md =====================
var PP_STORY = (function () {
  var KEY = 'gns-campaign-perch-and-plume', K = TK;
  // what people say about the Smudge: one line for every stop won
  var CLUES = { c1: 'As big as a house. With teeth. (Pip)', c2: 'Eats nine worms a day. (Pip, from the worms)', n1: 'Hatched in a teapot? (Me)', n2: 'Has a letter waiting. (Mags)', c3: 'Brown spots. Rolls downhill. (Corvin)',
    c4: 'Sad. Never gets any post. (Mags)', c5: 'Owns a bucket. (Tobias)', c6: 'Stands in something blue. (Tobias)', n3: 'Small and brown. Sharp for once. (Tobias)', c7: 'THIS long. (Delphine)',
    c8: 'Is not a teapot. (Corvin)', c9: 'He looks for it at night, with a lamp. (The Flock)', n4: 'Is still my friend. (Pip)', n5: 'Was painted, because blue was on sale. (Aunt Ottilie)', c10: 'It is me.' };
  function ids() { return CAMPAIGN.chapters.map(function (c) { return c.id; }); }
  function done(ch) { var r = GXC.progress().ch[ch]; return !!(r && r.beaten); }
  function won(ch) { var r = GXC.progress().ch[ch]; return !!(r && r.beaten && !r.passed); }
  function coat() { return done('n5') ? 2 : done('c6') ? 1 : 0; }
  // the ten chapters of the old story keep their place and feathers; new stops before the furthest one are open and can be played for their own feathers
  function migrate() {
    var p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!p || !p.ch || p.road) return;
    var L = ids(), far = L.reduce(function (m, k, i) { return p.ch[k] && p.ch[k].beaten ? i : m; }, -1);
    L.slice(0, far).forEach(function (k) { if (!p.ch[k] || !p.ch[k].beaten) p.ch[k] = Object.assign({ tries: 0, losses: 0, best: null }, p.ch[k], { beaten: true, passed: true, stars: 0 }); });
    p.road = 1; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { }
  }
  // the portrait: every stop won adds what was said. The last one is the real bird.
  function portrait() {
    var W = {}, d; ids().forEach(function (k) { W[k] = won(k); });
    if (W.c10) return '<img alt="The Lesser Smudge" src="' + PP_STAGE.onMap(2) + '">';
    d = toonSpec(playerBird('you')); delete d.arm; d.c1 = d.c4 = W.n3 ? '#c9a27a' : '#efe6d2'; d.c2 = W.n3 ? '#a67c55' : '#dccfb4'; d.c3 = '#fffdf5'; d.k = '#cfc4ac'; d.mood = W.c4 ? 'sad' : 'wide'; d.bs = W.c7 ? 1.7 : 1.1;
    d.bodyx = function (at) { return W.c3 ? [[-.5, .1], [-.2, .5], [.1, .2], [-.05, -.4], [.4, .3]].map(function (q) { var a = at(q[0], q[1]); return K.c(a[0], a[1], 5, '#a9794c', K.NS); }).join('') : ''; };
    var o = '';
    if (W.c1) o += K.p('M28 88 l6 11 l6 -11 l6 11 l6 -11 l5 9 l5 -10', '#ffffff');
    if (W.c2) o += K.ll('M22 90 Q8 104 20 118 T14 144', 5, '#ff9fae');
    if (W.n1) o += K.p('M56 46 Q82 24 108 46 Q82 54 56 46Z', '#d9694a') + K.c(82, 32, 6, '#ffcf3f');
    if (W.n2) o += K.p('M150 134 H192 V162 H150Z', '#fff8e6') + K.l('M150 134 L171 150 L192 134', 3);
    if (W.c5) o += K.p('M2 150 H36 L33 176 H5Z', '#c9c6d4') + K.l('M2 150 Q19 130 36 150', 3.4);
    if (W.c6) o = K.e(112, 178, 66, 8, '#7db8f2', 0, ' stroke="none"') + o;
    if (W.c8) o += K.l('M44 150 L60 166 M60 150 L44 166', 5, '#e8463c');
    if (W.c9) o += K.l('M150 20 V40', 4) + K.p('M140 40 H160 L166 66 H134Z', '#ffcf3f') + K.l('M130 74 l-8 8 M150 76 v11 M170 74 l8 8', 4, '#e0a03c');
    if (W.n4) o += K.p('M176 90 Q166 76 158 88 Q154 100 176 114 Q198 100 194 88 Q186 76 176 90Z', '#ff8fae');
    if (W.n5) o += K.p('M122 6 H198 V28 H122Z', '#e8463c') + K.l('M132 17 H188', 4, '#fff8e6');
    d.post = o; return '<img alt="The Smudge, as people tell it" src="data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 200"><g stroke="' + INKC + '" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">' + toonBird(d) + '</g></svg>') + '">';
  }
  function notebook() {
    var L = ids().filter(won), b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-go'; b.textContent = 'Close'; b.addEventListener('click', GXJ.shut);
    GXJ.sheet('Your notebook', '<h3>The Lesser Smudge</h3><div class="pp-smudge">' + portrait() + '<ol>' + (L.length ? L.map(function (k) { return '<li>' + esc(CLUES[k]) + '</li>'; }).join('') : '<li>Nobody knows what it looks like.</li>') + '</ol></div>', [b]);
  }
  function built(def) { return '<div class="pp-clue">' + portrait() + '<p><b>In your notebook</b>' + esc(CLUES[def.id]) + '</p></div>'; }
  function how() { var m = campMetrics(G).margin; return m >= 20 ? 'big' : m >= 0 && m <= 3 ? 'close' : ''; }
  return { migrate: migrate, coat: coat, notebook: notebook, built: built, how: how, CLUES: CLUES };
})();
