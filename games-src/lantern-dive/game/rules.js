// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and the engine; at most 90 words a page. =====
(function () {
  const CO = 0, TI = 1, KE = 2, SU = 3, LA = 4, H = KIT.H(100);
  // ---- pictures: the game's own cards, tokens and job chips (kit.js) ----
  const c = (s, v) => () => KIT.cardSVG(D.card(s, v), { w: 100 });
  // cards side by side; win = the place of the winning card
  const hand = (list, win) => () => `<svg viewBox="-4 -4 ${list.length * 108} ${H + 8}">` + list.map((x, i) =>
    KIT.cardSVG(D.card(x[0], x[1]), { w: 100 }).replace('<svg ', `<svg x="${i * 108}" y="0" `) +
    (i === win ? `<rect x="${i * 108 - 2}" y="-2" width="104" height="${H + 4}" rx="11" fill="none" stroke="#2f9d5c" stroke-width="7"/>` : '')).join('') + '</svg>';
  // a job card as the table draws it (class jcard); st 1 = done, -1 = broken
  const job = (id, st) => () => `<div class="jcard" style="width:118px;min-width:0;min-height:0;margin:0;padding:6px 6px 6px 13px;cursor:default;box-sizing:border-box${st ? ';background:' + (st > 0 ? '#dff3e4' : '#f6d9d4') + ';border-color:' + (st > 0 ? '#2fb36d' : '#d8453b') : ''}"><b style="font-size:14px">${TASKS[id].s}${st ? (st > 0 ? ' \u2713' : ' \u2717') : ''}</b><span class="dd">${'<i></i>'.repeat(TASKS[id].d[1])}</span></div>`;
  const ping = (k, spent) => () => KIT.pingSVG({ size: 64, k, spent });
  const diver = i => () => KIT.avatarSVG(i, { size: 72 });
  const flare = () => KIT.flareSVG({ size: 64, on: true }), cap = () => KIT.cmdSVG({ size: 64 }), drone = () => KIT.droneSVG({ size: 72 });
  const WIDE = [124, 84], HAND = [136, 56];
  const PAGES = [
    { id: 'win', title: 'How you win', size: WIDE, blocks: [
      ['line', 'You are a crew of divers, and you win or lose <b>together</b>.'],
      ['row', () => HP.tick(), 'Win', 'Every [[jobs|job card]] is done.'],
      ['row', () => HP.cross(), 'Lose', 'One job can no longer be done. The attempt is over at once. Deal again.'],
      ['line', 'If nobody could have avoided it, the try is not counted.'],
      ['row', ping('high'), 'No talk', 'Never talk about your cards. Use [[signal|signals]].'],
      ['line', 'A job belongs to one diver. It is about the tricks that diver wins.']] },
    { id: 'steps', title: 'A dive in steps', blocks: [
      ['step', 'Everyone gets a hand. The diver with <b>Lantern 4</b> is the Captain.'],
      ['step', 'Job cards are drawn until they add up to the dive\'s difficulty.'],
      ['step', '[[take|Take the jobs]]. The Captain goes first.'],
      ['step', 'You may light the [[flare|distress flare]].'],
      ['step', 'Each diver may [[signal|signal]] once.'],
      ['step', 'Play [[trick|tricks]]. The Captain leads first. The winner of each trick leads next.'],
      ['row', cap, 'Captain badge', 'Shows who picks and leads first.']] },
    { id: 'turn', title: 'Your turn', blocks: [
      ['step', 'Read the line at the top. It says what to do now.'],
      ['step', 'Glowing cards can be played. Dim cards are blocked.'],
      ['step', 'Tap a glowing card. It slides to the table. On a phone, tap it again or press <b>Play</b>.'],
      ['step', 'Each diver plays one card.'],
      ['line', '<b>Last trick</b> shows the trick before, and only that one.'],
      ['note', 'The Hint button suggests a card and says why.']] },
    { id: 'cards', title: 'The 40 cards', size: HAND, blocks: [
      ['row', hand([[CO, 9], [TI, 9]]), 'Coral and Tide', '1 to 9 each.'],
      ['row', hand([[KE, 9], [SU, 9]]), 'Kelp and Sunstar', '1 to 9 each.'],
      ['row', hand([[LA, 1], [LA, 4]]), 'Lanterns', '1 to 4. They beat every colour.'],
      ['table', [['Divers', '3', '4', '5'], ['Tricks', '13', '10', '8']]],
      ['line', 'All cards are dealt. With 3 divers, one has 14 cards and one card is never played.'],
      ['note', 'Each colour also has its own shape at the foot of the card.']] },
    { id: 'trick', title: 'Winning a trick', size: HAND, blocks: [
      ['line', 'The leader plays any card. Everyone <b>follows its colour</b> if they can. Lanterns count as a colour. If you cannot follow, play anything.'],
      ['row', hand([[TI, 4], [TI, 8]], 1), 'Highest wins', 'The highest card of the led colour.'],
      ['row', hand([[TI, 8], [SU, 9]], 0), 'Other colours', 'They never win.'],
      ['row', hand([[TI, 9], [LA, 1]], 1), 'Lanterns', 'Any Lantern beats every colour. The highest Lantern wins.'],
      ['note', 'You never have to try to win.']] },
    { id: 'example', title: 'One trick, worked out', blocks: [
      ['example', job(15), '4 divers, dive 3. Your job: win the Coral 3.'],
      ['example', hand([[CO, 2], [CO, 8], [CO, 5], [KE, 9]], 1), 'Bram leads Coral 2. You play Coral 8, Sumi Coral 5. Dag has no Coral and plays Kelp 9.'],
      ['line', 'The Coral 3 is not out yet, so keep reading.'],
      ['example', hand([[CO, 3], [CO, 7], [CO, 1], [KE, 2]], 1), 'Next, you lead Coral 3. Sumi must follow and plays Coral 7: Sumi wins the 3.'],
      ['line', 'Your job can no longer be done. The dive is lost.'],
      ['note', 'Better: wait, and win the 3 with a high card when someone else leads it.']] },
    { id: 'jobs', title: 'Job cards', size: WIDE, blocks: [
      ['line', 'There are 96 job cards. Each has a difficulty for 3, 4 and 5 divers. Only your team size counts.'],
      ['row', job(0), 'Compare', 'Most or fewest tricks, or compare with the Captain.'],
      ['row', job(15), 'Cards', 'Win certain cards, values or colours.'],
      ['row', job(42), 'Avoid', 'Win none of a colour or a value.'],
      ['line', 'Jobs are drawn until they add up exactly. A card that would go over is skipped.']] },
    { id: 'jobs2', title: 'More kinds of jobs', blocks: [
      ['line', 'Win a trick of all low, high, even or odd cards, or with a set total. Totals, even and odd allow no Lantern.'],
      ['line', 'Win with a certain number, or win one number with another.'],
      ['line', 'Win all of a colour, one of each, or certain Lanterns.'],
      ['line', 'Win first or last tricks, none of the first ones, an exact number, or several in a row.'],
      ['line', 'Never lead some colours. Say in advance how many you win.'],
      ['line', 'Compare how many you win of two colours.']] },
    { id: 'take', title: 'Taking the jobs', blocks: [
      ['step', 'The Captain picks first, then clockwise, one job a turn.'],
      ['step', 'Tap a glowing job card, then <b>Take this job</b>.'],
      ['step', 'With fewer jobs than divers you may pass. All jobs must be taken within one round.'],
      ['row', cap, 'Captain', 'Three jobs compare with the Captain. The Captain cannot take them.'],
      ['line', 'Two jobs that no two divers could both do are never kept: one is swapped for a job of the same value. Hard pairs stay.']] },
    { id: 'done', title: 'Done or broken', size: WIDE, blocks: [
      ['row', job(15, 1), 'Done', 'The job is met and cannot fail any more.'],
      ['row', job(15, -1), 'Broken', 'It can no longer be met. The dive stops at once.'],
      ['line', 'The dive is won as soon as every job is done.'],
      ['line', 'A failed attempt: everyone gets a new hand. Keep the same jobs or draw new ones.'],
      ['line', 'A deal that makes a Lantern job impossible is dealt again, and does not count.']] },
    { id: 'signal', title: 'Signals', blocks: [
      ['line', 'Once an attempt, show one <b>colour</b> card. It stays in your hand. Never a Lantern.'],
      ['row', ping('high'), 'Top: highest', 'Your highest card of that colour.'],
      ['row', ping('only'), 'Middle: only', 'Your only card of that colour.'],
      ['row', ping('low'), 'Bottom: lowest', 'Your lowest card of that colour.'],
      ['line', 'Signal after the jobs, only between tricks. The mark stays, even if it stops being true.'],
      ['note', 'One card alone in its colour is always "only".']] },
    { id: 'waters', title: 'Hard waters', blocks: [
      ['row', ping('', true), 'Murky water', 'Show the card. The token lies beside it, red side up, with no mark.'],
      ['row', ping(''), 'Deep narcosis', 'Tokens sit in the middle, two fewer than divers. Anyone may take one between tricks. One diver may take several.'],
      ['row', c(SU, 4), 'Unknown waters', 'A colour card is drawn first: 1 to 3 normal, 4 to 6 murky, 7 to 9 narcosis.'],
      ['line', 'Green token: ready. Red: used.']] },
    { id: 'flare', title: 'The distress flare', blocks: [
      ['row', flare, 'Light it', 'Before any signal. Everyone passes one colour card, all left or all right.'],
      ['line', 'All pass or nobody does. No Lanterns.'],
      ['line', 'The flare stays lit until the dive is won. At each new attempt you may pass again.'],
      ['line', 'The logbook counts one extra attempt.'],
      ['note', 'With two divers you swap a card with each other.']] },
    { id: 'special', title: 'Who takes the jobs', blocks: [
      ['row', cap, 'Captain\'s call', 'Dives 10 and 13: the Captain takes every job, or hands them all to a willing diver. Then signals end after the first trick.'],
      ['row', diver(1), 'One diver', 'Dive 6: the team votes. Dives 14 to 16: divers volunteer in turn, yes or no. The Captain is last.'],
      ['row', diver(2), 'Two divers', 'Dive 26: two volunteers share them, at least one each.'],
      ['line', 'Dive 19: the Captain takes the hardest job first. Dive 25: the Captain takes none.']] },
    { id: 'briefing', title: 'Open briefing', blocks: [
      ['line', 'Dives 17, 28 to 31 and the Deep dive: talk about who takes which job. <b>Never about cards.</b>'],
      ['step', 'The computer divers say what they would like and what not.'],
      ['step', 'People choose first. Tap a job to say you would like it, or to ask a partner.'],
      ['step', 'In turn, take any number of jobs, then end your turn.'],
      ['line', 'Talk binds nobody. After a full round of passes, the next diver must take one.']] },
    { id: 'rule', title: 'Dives with one rule', size: WIDE, blocks: [
      ['line', 'These have no job cards. The rule must hold to the last trick.'],
      ['row', hand([[SU, 9], [TI, 9]]), 'Dive 8', 'Nobody ever has two more 9s than another diver.'],
      ['row', c(CO, 4), 'Dive 12', 'Never lead Coral or a Lantern.'],
      ['row', hand([[KE, 1], [CO, 1]]), 'Dive 21', 'The same as dive 8, with 1s.'],
      ['row', diver(3), 'Dive 23', 'The first winner always has the most tricks. Signal just before trick 2.'],
      ['row', c(SU, 5), 'Dive 27', 'Sunstar 5 is the very last card played.']] },
    { id: 'clock', title: 'Clock dives', blocks: [
      ['line', 'Turn the clock on in the setup to race it. It starts when the jobs are taken. Or play without a clock and use the other rule.'],
      ['table', [['Dive', 'Clock', 'Without it'], ['14', '3:30', 'Murky water'], ['15', '3:00', 'Deep narcosis'], ['16', '2:30', 'No signals'], ['26', '5:00', 'Difficulty 12']]],
      ['line', 'Dive 32 uses four fixed jobs, taken clockwise.']] },
    { id: 'extra', on: () => x1Wanted() || !!(G && G.mission && G.mission.kind === 'log' && G.mission.id > 100), title: 'Extra dives 16a and 16b', blocks: [
      ['line', 'A switch at set-up. The two dives sit after dive 16, or are played alone. Only these rules change.'],
      ['heading', '16a, two stages'],
      ['step', 'The holder of <b>Lantern 1</b> is the Captain. If they hold all four Lanterns, the cards are dealt again.'],
      ['step', 'No job cards. The Captain wins exactly <b>2</b> tricks, with no 7, 8 or 9 in them. Then once more, exactly <b>3</b>.'],
      ['heading', '16b, numbers only'],
      ['step', 'The difficulty is the number of tricks: 13, 10 or 8. Jobs are handed out face down, passing as usual.'],
      ['step', 'Each diver wins exactly as many tricks as their numbers add up to. No job, no trick.'],
      ['note', 'Two divers: the 3-diver numbers, and the drone never gets Lantern 1. Our reading.']] },
    { id: 'drone', title: 'Two divers and the drone', blocks: [
      ['row', drone, 'Echo', 'A third crew member. Jobs use the 3-diver numbers.'],
      ['line', 'Echo has 14 cards: 7 face down with 7 face up on top. Each diver gets 13. Lantern 4 always goes to a diver.'],
      ['line', 'The Captain takes Echo\'s jobs and plays its face-up cards, without discussion.'],
      ['line', 'A face-down card turns up after the trick, once the card on top is gone.'],
      ['line', 'You choose where Echo sits, on your left or your right: set it beside Team size before the dive.'],
      ['note', 'Echo follows colour with its face-up cards only.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['step', 'Tap <b>Play</b> on the title for your next logbook dive.'],
      ['step', 'Or choose a kind: Logbook, Free dive, Job practice or Deep dive.'],
      ['step', 'Invite your crew and set each diver to easy, normal or hard.'],
      ['row', diver(0), 'Crew', '2 to 5 divers. People and computer divers can mix.'],
      ['note', 'Lessons on the title teach one rule at a time.']] },
    { id: 'logbook', title: 'The logbook', blocks: [
      ['line', '<b>32 dives</b>, each harder. Jobs are drawn up to the dive\'s difficulty. The logbook counts your attempts.'],
      ['line', '<b>Deep dive:</b> after dive 32. Start at difficulty 18, one more for each win. Always an open briefing. Only the flare is logged.'],
      ['line', '<b>Free dive:</b> pick the difficulty, crew and signal rule.'],
      ['line', '<b>Job practice:</b> try each of the 96 jobs, one at a time.']] },
    { id: 'descent', title: 'The Descent', blocks: [
      ['line', 'Our own addition. You and 3 computer divers, through 4 zones: 3 dives and a boss dive each.'],
      ['line', '<b>3 oxygen tanks</b> a zone. A failed dive costs one and is played again with new jobs. No tanks left: start the zone again.'],
      ['line', 'Win without a failure to earn a star. Beating a boss refills the tanks and opens the next zone.'],
      ['table', [['Zone', 'Difficulty'], ['Sunlit Reef', '3 to 5'], ['Kelp Forest', '5 to 6'], ['Twilight Trench', '6 to 7'], ['The Abyss', '8 to 9']]]] },
    { id: 'curses', title: 'Boss curses', size: HAND, blocks: [
      ['line', 'A boss curses some tricks. The schedule is shown. Every done job hits the boss.'],
      ['row', hand([[TI, 2], [TI, 8]], 0), 'Undertow', 'The lowest card of the led colour wins. Lanterns still win.'],
      ['row', hand([[TI, 2], [LA, 3]], 0), 'Lantern Sleep', 'A Lantern on a colour lead wins nothing.'],
      ['row', hand([[TI, 2], [SU, 9]], 1), 'Riptide', 'The highest number of any colour wins. Lanterns still win. Ties: first played.'],
      ['note', 'The last boss curses every trick from trick 2. Others, every second one.']] },
    { id: 'story', title: 'Story', blocks: [
      ['line', '<b>The Drowned Road</b> is a story of 10 real logbook dives, each with its own crew. Some add one twist.'],
      ['table', [['Twist', 'To count as won'], ['Air limit', 'Win within the attempts given'], ['No flare', 'Never light the flare'], ['Rookie mates', 'Your partners play at a lower level'], ['Big team', 'A larger crew joins'], ['Clock', 'Play the real-time rule']]],
      ['note', 'The normal rules never change.']] },
    { id: 'screen', title: 'Phone and friends', blocks: [
      ['line', 'On a phone, tap a card to lift it, then tap again to play. Tap a diver or job for details.'],
      ['line', 'The bottom panel says what to do now.'],
      ['line', '<b>Hot-seat:</b> a screen hides the hands between turns.'],
      ['line', '<b>Online:</b> you see only your own cards. There is no chat, only signals and emotes.'],
      ['line', 'Computer partners talk in a few set phrases.']] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'The rules, the 40 cards, the 96 jobs and the 32 dives follow the published game.'],
      ['line', '<b>Ours:</b> names, texts, pictures, the story, and the Descent with its bosses.'],
      ['line', 'Dive 3 differs between our two sources. We use difficulty 3; one says 4.'],
      ['line', 'The job cards were not checked against printed cards.'],
      ['line', 'A diver\'s only card of a colour must be shown as "only": our reading.']] }
  ];
  GXR.init({ key: 'lantern-dive', title: 'Rules', pages: PAGES, drawer: 'rulesd', onClose: () => schedule(),
    colors: { paper: '#f4f8fc', ink: '#0b1f3a', soft: '#3a4c66', line: '#c5d5ea', head: '#0a2347', headInk: '#ffd873', go: '#ffd873', goInk: '#0b1f3a' } });
})();
