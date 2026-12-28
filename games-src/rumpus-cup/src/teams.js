// teams.js: the seven rivals, the stand-in and the colours of the sets (RCTeams). pick() is the rivals' choice: RCAi.choose, and between two cards of about the same worth the one of their favourite sets.
(function (root) { 'use strict';
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.RCEngine, A = node ? require('../ai.js') : root.RCAi;
  const SETS = { shore: ['Shore', '#2fc3a4', '#0f5e4d'], kitchen: ['Kitchen', '#d8321f', '#a01f10'], orchestra: ['Orchestra', '#7a4527', '#7a4527'], toybox: ['Toy Box', '#f7a90f', '#7f5200'], attic: ['Attic', '#b9a9e6', '#5b4696'], weather: ['Weather', '#39404f', '#39404f'], garden: ['Garden', '#b9d532', '#55680a'], driftwood: ['Driftwood', '#c9ae7c', '#705327'] }; // name, clay, ink on cream
  const YOU = { id: 'you', name: 'You', short: 'You', coach: 'You', line: '', fav: [] };
  const ALL = [
    { id: 'kettle', name: 'Boiling Point', coach: 'Bertha Scald', line: 'Shouts first, thinks later.', fav: ['kitchen', 'orchestra'] },
    { id: 'late', name: 'The Late Shift', coach: 'Mister Yawn', line: 'Wins while you blink.', fav: ['attic', 'weather'] },
    { id: 'mud', name: 'The Mudlarks', coach: 'Clod Barley', line: 'Muddy boots, clean tricks.', fav: ['garden', 'kitchen'] },
    { id: 'brass', name: 'Brass & Sons', coach: 'Colonel Toot', line: 'Everything a little louder.', fav: ['orchestra', 'toybox'] },
    { id: 'wind', name: 'The Wind-Ups', coach: 'Sprocket Nine', line: 'Has never once sat still.', fav: ['toybox', 'weather'] },
    { id: 'cloud', name: 'Partly Cloudy', coach: 'Dora Mizzle', line: 'Cries at every win.', fav: ['weather', 'garden'] },
    { id: 'web', name: 'The Cobwebs', coach: 'Great-Aunt Hush', line: 'Says little, writes it all down.', fav: ['attic', 'orchestra'] }
  ];
  const DRIFT = { id: 'drift', name: 'Driftwood', coach: 'The stand-in', line: 'Chooses no cards and never decides.', fav: [] };
  // the seats of a cup: seat 0 is me, then rivals by lot, the stand-in where the engine puts it
  function seats(G, seed) { const L = ALL.map((_, i) => i); let s = (seed * 48271 + 11) >>> 0; for (let i = L.length; i > 1;) { s = Math.imul(s, 1103515245) + 12345 >>> 0; const j = s % i--;[L[i], L[j]] = [L[j], L[i]]; } return G.p.map((p, i) => i === 0 ? 'you' : p.bot ? 'drift' : ALL[L[i - 1]].id); }
  const get = id => id === 'you' ? YOU : id === 'drift' ? DRIFT : ALL.find(t => t.id === id);
  function pick(V, level, seed, fav) {
    const a = A.choose(V, level, seed); if (V.match || V.d.step !== 'pick' || a.a !== 'pick' || !fav.length || fav.includes(E.K[V.k[a.c]].set)) return a;
    const D = V.deck.map(c => V.k[c]), seen = new Set(), W = c => A.worth(V, [...D, V.k[c]], 60, seed), L = V.legal.filter(x => x.a === 'pick' && fav.includes(E.K[V.k[x.c]].set) && !seen.has(V.k[x.c]) && seen.add(V.k[x.c])); if (!L.length) return a;
    const best = L.map(x => [x, W(x.c)]).sort((x, y) => y[1] - x[1])[0]; return best[1] >= W(a.c) - .02 ? best[0] : a;
  }
  // all rivals choose their cards; step by step: one choice per call. Gives [seat, action] or null when nobody is left to choose
  function next(G, ids, level, skip) { const s = G.p.findIndex((p, i) => i !== skip && p.d && p.d.step !== 'ready'); if (s < 0) return null; const p = G.p[s]; return [s, pick(E.view(G, s), level, G.round * 1000 + s * 100 + p.deck.length + (p.d.out || []).length * 17, get(ids[s]).fav)]; }
  const API = { SETS, ALL, get, seats, pick, next }; if (node) module.exports = API; else root.RCTeams = API;
})(this);
