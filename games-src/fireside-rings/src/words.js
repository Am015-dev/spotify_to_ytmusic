// Fireside Rings: who sits at the table and every sentence the table says. No rules here.
const FRW = (() => {
  // look: colours of the carved figure (folk3d.js draws it; the small portraits in media/ are pictures of the same figure)
  const PEOPLE = {
    korbin: { n: 'Korbin', job: 'the woodcutter', hand: { sleeve: '#4d6e42' }, say: { start: ['Mind the pegs. They bite.', 'I carved half of these discs.'], good: ['Straight as a spruce.', 'Ha! Timber!'], bad: ['The saw arm is stiff tonight.', 'Pff. Snow in my sleeve.'], praise: ['Clean cut, that one.', 'You have done this before.'] } },
    resi: { n: 'Resi', job: 'keeps the inn', hand: { sleeve: '#b8433f' }, say: { start: ['Soup is on. Then I beat you.', 'Loser wipes the tables.'], good: ['On the house!', 'That one goes on your bill.'], bad: ['Somebody oiled this board.', 'I was watching the soup.'], praise: ['Fine. One free bowl.', 'Not bad for a guest.'] } },
    tilo: { n: 'Tilo', job: 'brings the post', hand: { sleeve: '#31558f' }, say: { start: ['Six villages today. My finger is warm.', 'Quick, before the snow shuts the pass.'], good: ['Delivered.', 'Signed and sealed!'], bad: ['Wrong address.', 'Return to sender.'], praise: ['Express, that was.', 'I will tell all six villages.'] } },
    vroni: { n: 'Vroni', job: 'herds the goats', hand: { sleeve: '#5b8d8a' }, say: { start: ['My goats aim better than Tilo.', 'Quiet now. I count the pegs.'], good: ['In the pen with you!', 'Even the old goat saw that.'], bad: ['Runs off like a kid in spring.', 'Hm. Bent disc.'], praise: ['Lovely. Do not do it again.', 'The goats would clap.'] } },
    jost: { n: 'Old Jost', job: 'knows every peg', hand: { sleeve: '#7d543a' }, say: { start: ['Sixty winters on this board.', 'Slow finger, quick disc.'], good: ['As in the winter of the long snow.', 'Peg to peg, my girl used to say.'], bad: ['My glasses are in the soup.', 'The board remembers. I forget.'], praise: ['I have seen that shot twice in my life.', 'Good. Very good.'] } }
  };
  const LEVEL = { easy: 'Easy', fair: 'Fair', normal: 'Normal', hard: 'Hard' };
  const GAME = { tour: ['Match', '4 rounds, 8 discs each. 2 points a round.'], home: ['To 100', '12 discs each. The better side scores the difference.'], race: ['Race to 9', 'Like the match, first to 9 points.'], youth: ['Short', '4 rounds with 6 discs each.'] };
  const col = ['red', 'blue'], n1 = (n, a, b) => n === 1 ? a : n + ' ' + b;
  // What I have to do now. One line, a verb and the thing.
  function todo(G) {
    if (G.discs.some(d => d.side === 1)) return 'Hit a blue disc.';
    return G.rules.hide === 'off' ? 'Shoot for the hole.' : G.rules.hide === 'inside' ? 'Stop inside the inner circle.' : 'Reach the inner circle.';
  }
  const HOW = 'Pull your red disc back, then let go.';
  function plan(name, m, G) {
    const t = m.target && G.discs.find(d => d.id === m.target), whose = t && t.side === 0 ? 'a red disc' : 'a blue disc';
    return name + ({ hole: ' tries for the hole.', 'push-on': ' pushes ' + whose + ' on.', 'take-out': ' aims at ' + whose + '.', 'off-a-peg': ' plays off a peg at ' + whose + '.', hide: ' hits ' + whose + ' and wants to hide.', hope: ' flicks and hopes.' }[m.plan] || ' aims.');
  }
  // Why a disc is taken away: said at the disc.
  const WHY = { 'no-rival-hit': s => 'No ' + col[1 - s] + ' disc hit: out', 'not-in-the-middle': () => 'Not at the inner circle: out', 'on-the-start-line': () => 'Touches the start line: out', 'over-the-edge': () => 'Over the edge', 'came-back-from-the-ditch': () => 'Was in the ditch: out' };
  // One sentence about a shot: who did what. r = FireEngine.resolve(), who = 'You' or a name, side = whose shot.
  function tell(who, r, pts) {
    const you = who === 'You', side = r.side, lies = you ? ' lie on ' : ' lies on ', o = 1 - side;
    const lost = r.gone.filter(g => g.side === o).length, own = r.gone.filter(g => g.side === side && g.id !== r.id).length;
    if (r.foul === 'no-rival-hit') return who + ' hit no ' + col[o] + ' disc: the shot is lost' + (own ? ', and ' + n1(own, 'one more disc', 'more discs') : '') + '.';
    if (r.foul) return who + ' did not reach the inner circle: the disc goes out.';
    const inn = r.facts.filter(f => f.type === 'twenty'), mine = inn.find(f => f.disc === r.id), gift = inn.filter(f => f.side === o).length;
    if (mine) return who + (lost ? ' knocked ' + n1(lost, 'a ' + col[o] + ' disc', col[o] + ' discs') + ' off and made a 20!' : ' made a 20!') + (gift ? ' A ' + col[o] + ' disc fell in too.' : '');
    if (gift) return who + ' knocked a ' + col[o] + ' disc into the hole: 20 for ' + (you ? 'the others.' : 'you.');
    if (inn.length) return who + ' pushed ' + (you ? 'your' : 'a ' + col[side]) + ' disc into the hole: 20!';
    if (lost) return who + ' knocked ' + n1(lost, 'a ' + col[o] + ' disc', col[o] + ' discs') + ' off' + (pts ? ' and' + lies + pts : r.gone.some(g => g.id === r.id) ? ', but the shot went off too' : '') + '.';
    const self = r.gone.find(g => g.id === r.id); if (self) return who + ' shot over the edge.';
    return who + (r.rivals && r.rivals.length !== 0 ? ' hit a ' + col[o] + ' disc and' + lies : ' stopped on ') + pts + '.';
  }
  return { PEOPLE, LEVEL, GAME, col, todo, HOW, plan, WHY, tell };
})();
