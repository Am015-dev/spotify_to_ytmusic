// The bot plays the whole campaign, once per branch pair, levelling up between scenarios. node story-proof.js
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
['data', 'scen', 'foes', 'gear', 'cards', 'heroes2', 'pub', 'regions', 'tune', 'story', 'craft', 'pubrules', 'walls', 'engine', 'ai', 'camp', 'town', 'legacy'].forEach(f => require('./src/' + f + '.js'));
const D = WDD, E = WD, AI = WDAI, C = WDC, S = WDS;
let bad = 0;
for (const pick of [[0, 0], [1, 1], [0, 1], [1, 0]]) {   // [Hobb choice, bell choice]
  const c = C.newCamp(['warden', 'ringer'], 0), log = []; let seed = 1, guard = 0;
  while (!C.finished(c) && guard++ < 200) {
    const av = C.available(c); if (!av.length) { log.push('STUCK'); break; }
    const id = av.sort((a, b) => a - b)[0];
    c.party.forEach(h => { while (C.cardPending(h)) C.pickCard(h, C.levelChoices(h)[0]); while (C.perksLeft(h) > 0) { const i = D.HERO[h.cls].perks.findIndex((p, k) => h.perks.indexOf(k) < 0); if (i < 0) break; C.takePerk(h, i); } });
    const G = E.newScenario(id, C.partyFor(c, null), { seed: seed++ }); let n = 0;
    while (!G.done && n++ < 9000) E.apply(G, AI.choose(G));
    if (!G.done) { log.push(id + ' stuck'); bad++; break; }
    C.result(c, id, G.done);
    if (G.done.won) { log.push(id + (c.tries[id] > 1 ? '(x' + c.tries[id] + ')' : '')); const ch = S.choice(c, id); if (ch) { const o = pick[id === 3 ? 0 : 1]; S.choose(c, id, o); log.push('[' + ch.opts[o].flag + ']'); } }
    if (c.tries[id] > 12) { log.push(id + ' FAILED 12x'); bad++; break; }
  }
  const lv = c.party.map(h => C.lvl(h)).join('/');
  console.log((C.finished(c) ? 'DONE ' : 'FAIL ') + 'choices ' + pick + ' lv ' + lv + ' : ' + log.join(' '));
  if (!C.finished(c)) bad++;
}
process.exit(bad ? 1 : 0);
