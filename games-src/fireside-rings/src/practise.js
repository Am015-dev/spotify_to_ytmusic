// Fireside Rings: "Practise one rule": one position for each rule. d: [x, y, mine?], ok(r): did this shot show the rule? r = FireEngine.resolve(). play.js (practise) runs it, title.js lists it.
const FRR = (() => {
  const E = FireEngine, off = r => !r.foul && r.gone.some(g => g.side === 1), mine = r => r.discs.find(d => d.id === r.id);
  const hidden = (r, G) => { const m = mine(r); return !r.foul && !!m && FireAI.open(G, m, r.discs) <= .4; };
  const SETS = [
    { n: 'The inner circle', rule: 'No blue disc on the board: end in the inner circle, on its line, or in the hole.', line: 'Reach the inner circle.', d: [], ok: r => !r.foul, yes: 'That stays.' },
    { n: 'You must hit', rule: 'A blue disc lies on the board: hit one, or your disc goes out.', line: 'Hit the blue disc.', d: [[-40, -160]], ok: r => !r.foul, yes: 'So your disc may stay anywhere.' },
    { n: 'Off a peg', rule: 'A hit off a peg counts like a straight one.', line: 'Hit the blue disc behind the peg.', d: [[38, -52]], ok: r => !r.foul, yes: 'Any way to it is fine.' },
    { n: 'With your own disc', rule: 'Push a red disc of yours into a blue one: that is a hit too.', line: 'Push your red disc into the blue one.', d: [[0, -190, 1], [0, -90]], ok: r => !r.foul && !r.events.some(e => e.type === 'knock' && [e.a, e.b].includes(r.id) && [e.a, e.b].includes(2) && e === r.events.find(x => x.type === 'knock')) && r.events.some(e => e.type === 'knock' && [e.a, e.b].includes(1) && [e.a, e.b].includes(2)), yes: 'Your red disc did it.', no: 'That was a straight hit. Go through your red disc.' },
    { n: 'The hole', rule: 'A disc flat in the hole is a 20 and goes into the bowl.', line: 'Shoot for the hole.', d: [], ok: r => r.twenties[0] > 0, yes: 'Nobody can take it back.', no: 'Fair, but not in the hole.' },
    { n: 'Push your own disc in', rule: 'Your own disc knocked into the hole is a 20 for you.', line: 'Push your red disc into the hole.', d: [[0, -40, 1]], ok: r => r.twenties[0] > 0, yes: 'It counts, whichever red disc it is.', no: 'Softer, and straight.' },
    { n: 'Knock it off', rule: 'A disc over the edge is out for the rest of the round.', line: 'Knock a blue disc off the board.', d: [[0, 200], [150, 100]], ok: off, yes: 'No points for them.', no: 'It stayed on. Pull further back.' },
    { n: 'Hide behind a peg', rule: 'A disc behind a peg is hard to hit.', line: 'Hit the blue disc softly, stay near a peg.', d: [[39, 10]], ok: hidden, yes: 'Hardly anybody can hit you there.', no: 'They can still see your disc.' },
    { n: 'Two at once', rule: 'One shot may knock off as many as it can.', line: 'Hit two blue discs.', d: [[-20, 60], [16, 78], [-120, -20]], ok: r => !r.foul && [1, 2, 3].filter(id => r.events.some(e => e.type === 'knock' && (e.a === id || e.b === id))).length > 1, yes: 'Two with one shot.', no: 'Only one of them.' }
  ];
  return { SETS };
})();
