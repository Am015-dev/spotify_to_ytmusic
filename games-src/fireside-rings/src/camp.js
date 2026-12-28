// Fireside Rings: the journey "The Twelfth Disc": ten evenings (campaign.json, JOURNEY.md) on the shared map (gx-journey.js), told on the shared stage (gx-story.js).
// An evening is a printed way to play, or shot puzzles: the last disc of a round that everybody else has finished. The engine counts; how steady the rival's hand is = the only difficulty.
const FRJ = (() => {
  const E = FireEngine, W = FRW, $ = s => document.querySelector(s), FIG = id => ({ src: 'media/fig-' + id + '.webp', ar: .75 });
  let def = null, going = false, Z = null, res = null;
  const candle = on => `<path d="M8 9h8v10H8z" fill="${on ? '#fff0cf' : '#8f8578'}"/><path d="M5 18h14v2H5z" fill="${on ? '#c98a2e' : '#6f675d'}"/>` + (on ? '<path d="M12 0q5 5 0 9q-5-4 0-9z" fill="#ffb52e"/><path d="M12 4q2 3 0 5q-2-2 0-5z" fill="#fff3c0"/>' : '');
  const twist = c => c.setup.puzzle ? 'Three shots, ' + c.setup.tries[c.level || 'medium'] + ' tries in all' : { easy: 'An unsteady hand', medium: 'A fair hand', hard: 'A steady hand' }[c.level || 'medium'] + (c.id === 'c5' ? '. Vroni is your partner' : '');
  const THINGS = { letter: { box: [40, 40], svg: '<path d="M3 9h34v24H3z" fill="#fff3d6"/><path d="M3 9l17 14L37 9" fill="none" stroke="#c9a36a" stroke-width="2.200"/><circle cx="20" cy="23" r="5" fill="#b3301c"/>' }, disc: { box: [40, 40], svg: '<circle cx="20" cy="21" r="17" fill="#7d1c0e"/><circle cx="20" cy="19" r="17" fill="#d23a20"/><circle cx="20" cy="19" r="12.500" fill="none" stroke="#ffd08a" stroke-width="1.800"/><circle cx="20" cy="19" r="6.500" fill="none" stroke="#ffd08a" stroke-width="1.800"/><circle cx="20" cy="19" r="2.200" fill="#ffd08a"/>' } };
  const cfgOf = d => { const s = d.setup; return { players: s.players, rules: s.rules, change: s.change, who: s.who.concat(Object.keys(W.PEOPLE).filter(p => !s.who.includes(p))).slice(0, 3), level: s.s[d.level || 'medium'], slot: 'journey', done: 'FRJdone', stop: d.id, easy: !!d.easy }; };

  function begin(d) {
    def = d; const go = going; going = false; if (go) return FRO.go(() => FRP.resume('journey')); if (d.setup.puzzle) return FRO.go(() => puzzle(d)); FRO.go(() => FRP.start(cfgOf(d)));
  }
  window.FRJdone = (G, rounds) => { // an evening is over
    const t = rounds.reduce((n, o) => n + o.t[0], 0); res = { won: G.winner === 0, twenties: t, margin: G.score[0] - G.score[1], lostRounds: rounds.filter(o => o.won[1] > o.won[0]).length, firsts: 0, turns: G.shots }; FRS.play(res.won ? 'win' : 'lose'); finish();
  };
  const finish = () => { const r = res; setTimeout(() => { FRP.leave(); GXC.finish(r); }, GX.animMs(600)); };

  // ---- shot puzzles ----
  const table = p => { const G = E.newGame({ rules: 'tour', seed: 1, lead: 0 }); G.left = [1, 0]; G.turn = 0; G.twenties = p.t.slice(); G.discs = p.d.map(([x, y, side], i) => ({ id: i + 1, side, x, y })); G.nextId = p.d.length + 1; return G; };
  const standing = G => { const c = E.count(G.discs, G.twenties); return `They have ${c[1]}, you have ${c[0]}. Your last disc.`; };
  function strip() { $('#practice').hidden = false; $('#practice').className = 'shots'; $('#prn').innerHTML = `Shot ${Z.i + 1} of 3<br>${Z.left} ${Z.left === 1 ? 'try' : 'tries'} left`; $('#practice .sets').innerHTML = ''; }
  function lay(said) { const G = table(Z.P[Z.i]); FRP.table(G, said || standing(G)); strip(); FRP.go(); }
  function puzzle(d) {
    const foe = d.setup.who[0]; Z = { P: d.setup.puzzle, i: 0, left: d.setup.tries[d.level || 'medium'], fresh: true, firsts: 0 }; const G = table(Z.P[0]);
    FRP.scene({ G, cfg: { players: 2, rules: 'tour', change: {}, level: 1, slot: 'journey', who: [foe, 'resi', 'tilo'] }, plain: true, said: standing(G), ask: () => Z.P[Z.i].line, over: () => true, after }); strip(); FRP.go();
  }
  async function after(e) {
    const rd = e.events.find(v => v.type === 'round'), c = rd.count; Z.left--;
    if (rd.side === 0) { if (Z.fresh) Z.firsts++; Z.i++; Z.fresh = true; if (Z.i === 3) { res = { won: true, firsts: Z.firsts, twenties: 0, margin: 0, lostRounds: 0, turns: 0 }; FRS.play('win'); finish(); return 'stop'; } if (!Z.left) return out(); await FRT.wait(500); lay('Solved, ' + c[0] + ' to ' + c[1] + '. ' + standing(table(Z.P[Z.i]))); return 'stop'; }
    Z.fresh = false; if (!Z.left) return out(); await FRT.wait(500); lay(`${c[0]} to ${c[1]}: not enough. The discs go back.`); return 'stop';
  }
  function out() { res = { won: false, firsts: Z.firsts, twenties: 0, margin: 0, lostRounds: 0, turns: 0 }; FRS.play('lose'); finish(); return 'stop'; }

  const told = (() => { GXStory.init({ story: JSTORY, cast: s => 'you@24 ' + s.foe + '@74', figures: id => ({ src: 'media/fig-' + id + '.webp', box: [90, 120], hand: [70, 92], size: 1 }), things: n => THINGS[n] || null, backdrops: n => ({ box: [200, 100], src: 'media/bg-' + n + '.webp' }), colours: { you: '#3f5b86', tilo: '#31558f', korbin: '#4d6e42', vroni: '#3f7370', resi: '#a83a3e', jost: '#7d543a' } });
    return GXStory.hooks({ how: (d, r) => !res ? '' : d.setup.puzzle ? (r.stars === 3 ? 'big' : '') : res.margin <= (d.setup.rules === 'home' ? 12 : 2) ? 'close' : r.stars === 3 ? 'big' : '' }); })();
  const kept = () => { const s = FRP.saved('journey'); return s && s.cfg && s.cfg.stop ? s : null; };
  GXC.init({
    game: 'fireside-rings', data: CAMPAIGN, startChapter: begin, isWon: r => r.won, metrics: r => r, onExit: () => { document.body.classList.remove('road'); FRO.title(); }, scores: null,
    journey: Object.assign({}, FR_PLACE, { markName: 'candle', mark: candle, figure: FIG, me: () => ({ src: FRA.pipURL(0), ar: 1 }), extra: 'rival', whoLine: twist, done: 'The whole road is lit.', lostLine: c => c.setup.puzzle ? 'Out of tries. The discs go back for you.' : c.id === 'c5' ? 'Two and two, and tonight the other two.' : c.opponent.name + ' is in no hurry. Come back to the table.', showReward: () => false,
      beforeStop: d => going ? null : told.beforeStop(d), afterStop: told.afterStop,
      cardButtons: c => { const s = kept(); if (!s || s.cfg.stop !== c.id) return []; const b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-sec'; b.textContent = 'Go on: round ' + s.G.round; b.onclick = () => { going = true; GXJ.play(c.id, { easy: s.cfg.easy }); }; return [b]; } })
  });
  function open() { FRP.leave(); GXC.open(); }
  function line() { const p = GXC.progress().ch, L = CAMPAIGN.chapters, i = L.findIndex(c => !(p[c.id] && p[c.id].beaten)); return i < 0 ? 'All 10 evenings, the road is lit' : i ? 'Evening ' + (i + 1) + ' of 10' : '10 evenings at the inn'; }
  return { open, line, table };
})();
