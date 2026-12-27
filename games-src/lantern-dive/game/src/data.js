// ===================== Lantern Dive: data (suits, 96 job cards, 32 dives, names) =====================
// All wording is original. Numbers (difficulty per team size, counts, thresholds) follow the rules research (rules-notes.md).
// Suits 0..3 are the colour suits (cards 1-9); suit 4 is the trump suit, the Lanterns (cards 1-4).
// Job card kinds (see engine.js `jobStatus`): cmp trick pred with cards valn coln colx avoidc avoidv avoidsub allcol onecol
//   subx nolead skip none ntr pos run pred eqcol morecol.  d = [3 divers, 4 divers, 5 divers] difficulty, cap:0 = the Captain may not take it.
(function (g) {
'use strict';
const SUITS = [
  { id: 0, name: 'Coral', short: 'Co', c: '#e2607f', dk: '#8d2540', sym: 'branch' },
  { id: 1, name: 'Tide', short: 'Ti', c: '#3f82da', dk: '#1d4a93', sym: 'wave' },
  { id: 2, name: 'Kelp', short: 'Ke', c: '#3fa86d', dk: '#1a6a3e', sym: 'frond' },
  { id: 3, name: 'Sunstar', short: 'Su', c: '#f1b82e', dk: '#9a6a05', sym: 'star' },
  { id: 4, name: 'Lantern', short: 'La', c: '#ffe7a0', dk: '#b88410', sym: 'lantern' }
];
const sid = n => SUITS.findIndex(s => s.name.toLowerCase() === n);
// card id: 0..35 colour cards (suit*9 + value-1), 36..39 lanterns 1..4
const card = (suit, v) => suit === 4 ? 36 + v - 1 : suit * 9 + v - 1;
const CO = 0, TI = 1, KE = 2, SU = 3, LA = 4;
// helpers to write the table below
const J = (d, t, o) => Object.assign({ d, t, cap: 1 }, o);
const TASKS = [
  /* 0 */ J([2, 3, 3], 'Win more tricks than every other diver.', { k: 'cmp', op: 'more', vs: 'each' }),
  /* 1 */ J([3, 4, 5], 'Win more tricks than all other divers together.', { k: 'cmp', op: 'more', vs: 'all' }),
  /* 2 */ J([2, 2, 3], 'Win fewer tricks than every other diver.', { k: 'cmp', op: 'fewer', vs: 'each' }),
  /* 3 */ J([2, 2, 3], 'Win more tricks than the Captain does.', { k: 'cmp', op: 'more', vs: 'cap', cap: 0 }),
  /* 4 */ J([2, 2, 2], 'Win fewer tricks than the Captain does.', { k: 'cmp', op: 'fewer', vs: 'cap', cap: 0 }),
  /* 5 */ J([4, 3, 3], 'Win exactly as many tricks as the Captain does.', { k: 'cmp', op: 'eq', vs: 'cap', cap: 0 }),
  /* 6 */ J([2, 3, 3], 'Win a trick where every card is below 7. No Lanterns.', { k: 'trick', p: 'lt', v: 7 }),
  /* 7 */ J([2, 3, 4], 'Win a trick where every card is above 5.', { k: 'trick', p: 'gt', v: 5 }),
  /* 8 */ J([2, 3, 3], 'Win a trick by playing a 6.', { k: 'with', v: 6 }),
  /* 9 */ J([2, 3, 4], 'Win a trick by playing a 5.', { k: 'with', v: 5 }),
  /* 10 */ J([3, 4, 5], 'Win a trick by playing a 3.', { k: 'with', v: 3 }),
  /* 11 */ J([1, 2, 2], 'Win a 5 using your 7.', { k: 'with', v: 7, cp: 5 }),
  /* 12 */ J([3, 4, 5], 'Win an 8 using your 4.', { k: 'with', v: 4, cp: 8 }),
  /* 13 */ J([2, 3, 4], 'Win a 6 using your own 6.', { k: 'with', v: 6, cp: 6 }),
  /* 14 */ J([3, 4, 5], 'Win a trick by playing a 2.', { k: 'with', v: 2 }),
  /* 15 */ J([1, 1, 1], 'Win the Coral 3.', { k: 'cards', cs: [card(CO, 3)] }),
  /* 16 */ J([1, 1, 1], 'Win the Sunstar 1.', { k: 'cards', cs: [card(SU, 1)] }),
  /* 17 */ J([1, 1, 1], 'Win the Tide 4.', { k: 'cards', cs: [card(TI, 4)] }),
  /* 18 */ J([1, 1, 1], 'Win the Kelp 6.', { k: 'cards', cs: [card(KE, 6)] }),
  /* 19 */ J([3, 4, 5], 'Win all four 3s.', { k: 'valn', v: 3, n: 4, op: 'ex' }),
  /* 20 */ J([3, 4, 5], 'Win at least three 5s.', { k: 'valn', v: 5, n: 3, op: 'ge' }),
  /* 21 */ J([3, 4, 5], 'Win at least three 9s.', { k: 'valn', v: 9, n: 3, op: 'ge' }),
  /* 22 */ J([2, 2, 2], 'Win at least two 7s.', { k: 'valn', v: 7, n: 2, op: 'ge' }),
  /* 23 */ J([4, 5, 6], 'Win all four 9s.', { k: 'valn', v: 9, n: 4, op: 'ex' }),
  /* 24 */ J([3, 4, 4], 'Win exactly three 6s.', { k: 'valn', v: 6, n: 3, op: 'ex' }),
  /* 25 */ J([2, 3, 3], 'Win exactly two 9s.', { k: 'valn', v: 9, n: 2, op: 'ex' }),
  /* 26 */ J([2, 3, 3], 'Win the Tide 1, 2 and 3.', { k: 'cards', cs: [card(TI, 1), card(TI, 2), card(TI, 3)] }),
  /* 27 */ J([2, 2, 3], 'Win the Tide 6 and the Sunstar 7.', { k: 'cards', cs: [card(TI, 6), card(SU, 7)] }),
  /* 28 */ J([2, 2, 3], 'Win the Coral 5 and the Sunstar 6.', { k: 'cards', cs: [card(CO, 5), card(SU, 6)] }),
  /* 29 */ J([2, 2, 3], 'Win the Kelp 5 and the Tide 8.', { k: 'cards', cs: [card(KE, 5), card(TI, 8)] }),
  /* 30 */ J([2, 2, 3], 'Win the Tide 5 and the Coral 8.', { k: 'cards', cs: [card(TI, 5), card(CO, 8)] }),
  /* 31 */ J([2, 2, 3], 'Win the Coral 9 and the Sunstar 8.', { k: 'cards', cs: [card(CO, 9), card(SU, 8)] }),
  /* 32 */ J([2, 2, 2], 'Win the Coral 1 and the Kelp 7.', { k: 'cards', cs: [card(CO, 1), card(KE, 7)] }),
  /* 33 */ J([2, 3, 3], 'Win the Sunstar 9 and the Tide 7.', { k: 'cards', cs: [card(SU, 9), card(TI, 7)] }),
  /* 34 */ J([3, 4, 4], 'Win the Kelp 3, the Sunstar 4 and the Sunstar 5.', { k: 'cards', cs: [card(KE, 3), card(SU, 4), card(SU, 5)] }),
  /* 35 */ J([3, 4, 5], 'Win the Kelp 2 in the very last trick.', { k: 'cards', cs: [card(KE, 2)], last: 1 }),
  /* 36 */ J([4, 4, 4], 'Win exactly one Coral card and exactly one Kelp card.', { k: 'colx', parts: [{ c: CO, n: 1, op: 'ex' }, { c: KE, n: 1, op: 'ex' }] }),
  /* 37 */ J([3, 3, 3], 'Win at least seven Sunstar cards.', { k: 'coln', c: SU, n: 7, op: 'ge' }),
  /* 38 */ J([2, 3, 3], 'Win at least five Coral cards.', { k: 'coln', c: CO, n: 5, op: 'ge' }),
  /* 39 */ J([3, 4, 4], 'Win exactly two Kelp cards.', { k: 'coln', c: KE, n: 2, op: 'ex' }),
  /* 40 */ J([3, 4, 4], 'Win exactly two Tide cards.', { k: 'coln', c: TI, n: 2, op: 'ex' }),
  /* 41 */ J([3, 3, 4], 'Win exactly one Coral card.', { k: 'coln', c: CO, n: 1, op: 'ex' }),
  /* 42 */ J([2, 2, 2], 'Win no Coral cards.', { k: 'avoidc', cs: [CO] }),
  /* 43 */ J([2, 3, 4], 'Win a card of every colour. Lanterns do not count.', { k: 'allcol' }),
  /* 44 */ J([3, 4, 5], 'Win every card of at least one colour.', { k: 'onecol' }),
  /* 45 */ J([2, 5, 6], 'Win a trick with only even numbers (2, 4, 6, 8).', { k: 'trick', p: 'even' }),
  /* 46 */ J([2, 4, 5], 'Win a trick with only odd numbers (1, 3, 5, 7, 9).', { k: 'trick', p: 'odd' }),
  /* 47 */ J([3, 3, 4], 'Win a trick over 23 (3 divers), 28 (4) or 31 (5). No Lanterns.', { k: 'trick', p: 'sumgt', th: [23, 28, 31] }),
  /* 48 */ J([3, 3, 4], 'Win a trick under 8 (3 divers), 12 (4) or 16 (5). No Lanterns.', { k: 'trick', p: 'sumlt', th: [8, 12, 16] }),
  /* 49 */ J([3, 3, 4], 'Win a trick that adds up to 22 or 23. No Lanterns.', { k: 'trick', p: 'sumeq', vs: [22, 23] }),
  /* 50 */ J([3, 3, 3], 'Win exactly one Lantern.', { k: 'subx', n: 1, redeal: 'all4' }),
  /* 51 */ J([3, 3, 3], 'Win the Lantern 1 and no other Lantern.', { k: 'subx', n: 1, only: 1, redeal: 'l1' }),
  /* 52 */ J([3, 3, 3], 'Win the Lantern 2 and no other Lantern.', { k: 'subx', n: 1, only: 2, redeal: 'l2' }),
  /* 53 */ J([1, 1, 1], 'Win the Lantern 3.', { k: 'cards', cs: [card(LA, 3)] }),
  /* 54 */ J([3, 3, 4], 'Win exactly two Lanterns.', { k: 'subx', n: 2, redeal: 'l234' }),
  /* 55 */ J([3, 4, 4], 'Win exactly three Lanterns.', { k: 'subx', n: 3, redeal: 'all4' }),
  /* 56 */ J([1, 1, 1], 'Win no Lanterns.', { k: 'avoidsub' }),
  /* 57 */ J([3, 3, 3], 'Win the Coral 7 with a Lantern.', { k: 'wsub', c: card(CO, 7) }),
  /* 58 */ J([3, 3, 3], 'Win the Kelp 9 with a Lantern.', { k: 'wsub', c: card(KE, 9) }),
  /* 59 */ J([4, 3, 3], 'Never lead a trick with Coral, Sunstar or Tide.', { k: 'nolead', cs: [CO, SU, TI] }),
  /* 60 */ J([2, 1, 1], 'Never lead a trick with Coral or Kelp.', { k: 'nolead', cs: [CO, KE] }),
  /* 61 */ J([2, 2, 2], 'Win no Kelp cards.', { k: 'avoidc', cs: [KE] }),
  /* 62 */ J([2, 2, 2], 'Win no Sunstar cards.', { k: 'avoidc', cs: [SU] }),
  /* 63 */ J([3, 3, 3], 'Win no Coral and no Tide cards.', { k: 'avoidc', cs: [CO, TI] }),
  /* 64 */ J([3, 3, 3], 'Win no Sunstar and no Kelp cards.', { k: 'avoidc', cs: [SU, KE] }),
  /* 65 */ J([3, 3, 2], 'Win no 8s and no 9s.', { k: 'avoidv', vs: [8, 9] }),
  /* 66 */ J([1, 1, 1], 'Win no 9s.', { k: 'avoidv', vs: [9] }),
  /* 67 */ J([1, 2, 2], 'Win no 5s.', { k: 'avoidv', vs: [5] }),
  /* 68 */ J([2, 2, 2], 'Win no 1s.', { k: 'avoidv', vs: [1] }),
  /* 69 */ J([3, 3, 3], 'Win no 1s, 2s or 3s.', { k: 'avoidv', vs: [1, 2, 3] }),
  /* 70 */ J([1, 2, 3], 'Win none of the first four tricks.', { k: 'skip', n: 4 }),
  /* 71 */ J([1, 2, 2], 'Win none of the first three tricks.', { k: 'skip', n: 3 }),
  /* 72 */ J([2, 3, 3], 'Win none of the first five tricks.', { k: 'skip', n: 5 }),
  /* 73 */ J([4, 3, 3], 'Win no tricks at all.', { k: 'none' }),
  /* 74 */ J([3, 2, 2], 'Never win two tricks in a row.', { k: 'run', n: 2, m: 'no' }),
  /* 75 */ J([2, 3, 3], 'Win the very last trick.', { k: 'pos', last: 1 }),
  /* 76 */ J([2, 3, 4], 'Win the first three tricks.', { k: 'pos', first: 3 }),
  /* 77 */ J([1, 1, 2], 'Win the first two tricks.', { k: 'pos', first: 2 }),
  /* 78 */ J([1, 1, 1], 'Win the first trick.', { k: 'pos', first: 1 }),
  /* 79 */ J([3, 4, 4], 'Win both the first and the last trick.', { k: 'pos', first: 1, last: 1 }),
  /* 80 */ J([4, 4, 4], 'Win the last trick and no other trick.', { k: 'pos', last: 1, only: 1 }),
  /* 81 */ J([4, 3, 3], 'Win the first trick and no other trick.', { k: 'pos', first: 1, only: 1 }),
  /* 82 */ J([3, 2, 2], 'Win exactly one trick.', { k: 'ntr', n: 1 }),
  /* 83 */ J([2, 2, 2], 'Win exactly two tricks.', { k: 'ntr', n: 2 }),
  /* 84 */ J([1, 1, 1], 'Win two tricks in a row.', { k: 'run', n: 2, m: 'ge' }),
  /* 85 */ J([2, 3, 4], 'Win three tricks in a row.', { k: 'run', n: 3, m: 'ge' }),
  /* 86 */ J([2, 3, 5], 'Win exactly four tricks.', { k: 'ntr', n: 4 }),
  /* 87 */ J([3, 3, 4], 'Win exactly three tricks, one straight after the other.', { k: 'run', n: 3, m: 'ex' }),
  /* 88 */ J([3, 3, 3], 'Win exactly two tricks, in a row.', { k: 'run', n: 2, m: 'ex' }),
  /* 89 */ J([3, 2, 2], 'Say how many tricks you will win. Win exactly that many.', { k: 'pred', open: 1 }),
  /* 90 */ J([4, 3, 3], 'Pick a secret number of tricks. Win exactly that many.', { k: 'pred', open: 0 }),
  /* 91 */ J([4, 4, 4], 'Win equal Coral and Sunstar cards. At least one of each.', { k: 'eqcol', a: CO, b: SU }),
  /* 92 */ J([2, 3, 3], 'Win a trick with equal Kelp and Sunstar cards. At least one each.', { k: 'eqcol', a: KE, b: SU, tr: 1 }),
  /* 93 */ J([2, 3, 3], 'Win a trick with equal Coral and Tide cards. At least one each.', { k: 'eqcol', a: CO, b: TI, tr: 1 }),
  /* 94 */ J([1, 1, 1], 'Win more Sunstar than Tide cards.', { k: 'morecol', a: SU, b: TI }),
  /* 95 */ J([1, 1, 1], 'Win more Coral than Kelp cards.', { k: 'morecol', a: CO, b: KE })
];
const SHORT = ["Win the most tricks", "Out-win all others together", "Win the fewest tricks", "Out-trick the Captain", "Trail the Captain", "Tie the Captain's tricks", "Win a trick all under 7", "Win a trick all over 5", "Win with a 6", "Win with a 5", "Win with a 3", "Win a 5 with your 7", "Win an 8 with your 4", "Win a 6 with your 6", "Win with a 2", "Win the Coral 3", "Win the Sunstar 1", "Win the Tide 4", "Win the Kelp 6", "Win all four 3s", "Win three 5s or more", "Win three 9s or more", "Win two 7s or more", "Win all four 9s", "Win exactly three 6s", "Win exactly two 9s", "Win Tide 1, 2 and 3", "Win Tide 6, Sunstar 7", "Win Coral 5, Sunstar 6", "Win Kelp 5, Tide 8", "Win Tide 5, Coral 8", "Win Coral 9, Sunstar 8", "Win Coral 1, Kelp 7", "Win Sunstar 9, Tide 7", "Win Kelp 3, Sunstar 4, 5", "Win Kelp 2 in last trick", "Win one Coral, one Kelp", "Win 7 Sunstars or more", "Win 5 Corals or more", "Win exactly 2 Kelp", "Win exactly 2 Tide", "Win exactly 1 Coral", "Win no Coral", "Win every colour", "Win one whole colour", "Win an all-even trick", "Win an all-odd trick", "Win a trick over 23, 28 or 31", "Win a trick under 8, 12 or 16", "Win a trick of 22 or 23", "Win exactly 1 Lantern", "Win only Lantern 1", "Win only Lantern 2", "Win the Lantern 3", "Win exactly 2 Lanterns", "Win exactly 3 Lanterns", "Win no Lanterns", "Lantern takes Coral 7", "Lantern takes Kelp 9", "Never lead Coral, Sunstar, Tide", "Never lead Coral or Kelp", "Win no Kelp", "Win no Sunstar", "Win no Coral or Tide", "Win no Sunstar or Kelp", "Win no 8s or 9s", "Win no 9s", "Win no 5s", "Win no 1s", "Win no 1s, 2s or 3s", "Skip the first 4 tricks", "Skip the first 3 tricks", "Skip the first 5 tricks", "Win no tricks", "Never win two in a row", "Win the last trick", "Win the first 3 tricks", "Win the first 2 tricks", "Win the first trick", "Win first and last", "Win only the last trick", "Win only the first trick", "Win exactly 1 trick", "Win exactly 2 tricks", "Win 2 tricks in a row", "Win 3 tricks in a row", "Win exactly 4 tricks", "Win just 3, in a row", "Win just 2, in a row", "Call your tricks aloud", "Call tricks secretly", "As many Coral as Sunstar", "A trick: Kelp = Sunstar cards", "A trick: Coral = Tide cards", "Win more Sunstar than Tide", "Win more Coral than Kelp"];
TASKS.forEach((t, i) => { t.id = i; t.s = SHORT[i]; });

// ---- the 32 dives. d = overall difficulty (job cards are drawn until the 3/4/5-diver values add up to exactly d)
// cmt: normal | murky (show a card, no token) | narc (shared pool of players-2 tokens) | unknown (draw a colour card: 1-3 normal, 4-6 murky, 7-9 narc) | none
// sel: draft | free | vote | cmd | one | two | cmdnone | hard | fixed
// d 0 = the dive has no job cards, only its rule, which must hold until the last trick (dives 8, 12, 21, 23, 27; see rules-notes.md)
const M = (id, name, d, o) => Object.assign({ id, name, d, cmt: 'normal', sel: 'draft' }, o);
const MISSIONS = [
  M(1, 'Shallow Water', 1, { brief: 'Training day. One small job, then you are logged.' }),
  M(2, 'The First Tide', 2, { brief: 'Two stone tablets came up in a net. Find where they came from.' }),
  M(3, 'Air, Power, Light', 3, { brief: 'A base sits on the sea floor. Check its three life systems.' }),
  M(4, 'The Long Descent', 4, { brief: 'You pilot the submersible down yourselves.' }),
  M(5, 'Five Chambers', 5, { brief: 'Check all five chambers of the base.' }),
  M(6, 'One Diver Swims Alone', 5, { sel: 'vote', rule: 'Agree on one diver to take every job. Do not talk about cards.', brief: 'A porthole opened too early. Fix it fast.' }),
  M(7, 'Mapping the Slope', 6, { brief: 'Your first real trip. Map the ground around the base.' }),
  M(8, 'Share the Pearls', 0, { gap: { v: 9, gap: 2 }, rule: 'No diver may ever hold two more 9s than another diver. No job cards: the rule must hold to the last trick.', brief: 'The pearls are running out. Share them fairly.' }),
  M(9, 'The Old Wreck', 7, { cmt: 'murky', rule: 'Murky water: show a card, but put the signal token beside it, spent side up.', brief: 'An old ship lies close by. Strong currents blur your signals.' }),
  M(10, 'The Inscription', 4, { sel: 'cmd', rule: 'The Captain takes every job, or hands them all to a willing diver. If handed over, signal before the first trick.', brief: 'Inside the wreck is a carved tablet, broken at the bottom.' }),
  M(11, 'Whispers', 8, { cmt: 'narc', rule: 'Deep narcosis: signal tokens sit in the middle, two fewer than divers. Anyone may take one between tricks and signal at once. One diver may signal many times.', brief: 'The base answered. Only you are surprised. Switch to a private channel.' }),
  M(12, 'The Quiet Lead', 0, { m12: 1, rule: 'Never lead a trick with Coral or a Lantern. No job cards: the rule must hold to the last trick.', brief: 'The tablet is fragile. Work slowly and quietly.' }),
  M(13, 'Charting the Region', 5, { sel: 'cmd', rule: 'The Captain takes every job, or hands them all to a willing diver. If handed over, signal before the first trick.', brief: 'The carvings show a coast that is not here. Plan a survey.' }),
  M(14, 'Emergency Drill', 6, { sel: 'one', timer: { sec: 210, alt: 'murky' }, rule: 'One volunteer takes all jobs. Beat the 3:30 clock, or play with murky water and no clock.', brief: 'An alarm drill at a bad moment.' }),
  M(15, 'Jellyfish Bloom', 6, { sel: 'one', timer: { sec: 180, alt: 'narc' }, rule: 'One volunteer takes all jobs. Beat the 3:00 clock, or play with deep narcosis and no clock.', brief: 'Jellyfish drift into the base. One diver is stuck outside.' }),
  M(16, 'The Leak', 6, { sel: 'one', timer: { sec: 150, alt: 'none' }, rule: 'One volunteer takes all jobs. Beat the 2:30 clock, or play with no signals and no clock.', brief: 'An injured diver needs care. The infirmary is flooding.' }),
  M(17, 'The Singing Statues', 9, { sel: 'free', rule: 'Open briefing: talk about who takes which job. Never talk about cards. One diver may take all jobs.', brief: 'The statues are older than any record. Work as one team.' }),
  M(18, 'The Hollow', 9, { brief: 'The next chamber is close. Something feels wrong.' }),
  M(19, 'The Narrow Cave', 9, { sel: 'hard', rule: 'The Captain takes the hardest job first.', brief: 'A drone found a maze of tunnels. Some fit only one diver.' }),
  M(20, 'The Labyrinth', 10, { cmt: 'unknown', rule: 'Unknown waters: draw a colour card before dealing. 1-3 normal, 4-6 murky water, 7-9 deep narcosis.', brief: 'The tunnels keep forking. The radio keeps cutting out.' }),
  M(21, 'Echoes', 0, { cmt: 'unknown', gap: { v: 1, gap: 2 }, rule: 'Unknown waters: draw a colour card first. 1-3 normal, 4-6 murky, 7-9 deep narcosis. No diver may ever hold two more 1s than another diver. No job cards: the rule must hold to the last trick.', brief: 'The base computer finished its scan. It has named itself.' }),
  M(22, 'The Sunken Archive', 11, { cmt: 'unknown', rule: 'Unknown waters: draw a colour card first (1-3 normal, 4-6 murky, 7-9 deep narcosis).', brief: 'Rooms full of shelves. Nobody you know built them.' }),
  M(23, 'Single File', 0, { cmt: 'unknown', m23: 1, rule: 'Unknown waters: draw a colour card first. Signal just before trick 2. The first trick\'s winner must always have the most tricks. No job cards: the rule must hold to the last trick.', brief: 'A narrow, dangerous bend. Follow the leader.' }),
  M(24, 'Cold Rations', 12, { cmt: 'unknown', rule: 'Unknown waters: draw a colour card first (1-3 normal, 4-6 murky, 7-9 deep narcosis).', brief: 'Not deep now, but it feels deep. Dinner is paste in a tube.' }),
  M(25, 'The Lightbearer', 12, { cmt: 'unknown', sel: 'cmdnone', rule: 'Unknown waters: draw a colour card first. The Captain takes no job. Skip them each round.', brief: 'Creatures flee your lamps into the cracks.' }),
  M(26, 'The Giant in the Dark', 10, { cmt: 'unknown', sel: 'two', timer: { sec: 300, alt: null, altD: 12 }, rule: 'Unknown waters: draw a colour card first. Two volunteers take all jobs, one each at least. Beat the 5:00 clock at difficulty 10, or skip the clock at 12.', brief: 'A giant squid fills the tunnel behind you. Use everything you have!' }),
  M(27, 'The Glow Path', 0, { cmt: 'unknown', m27: 1, rule: 'Unknown waters: draw a colour card first. The Sunstar 5 must be the last card played in the final trick. With three divers, it may not be the card left over. No job cards: the rule must hold to the last trick.', brief: 'Lights mark a path through the weeds. A yellow glow waits at the end.' }),
  M(28, 'The Paved Road', 14, { sel: 'free', rule: 'Open briefing: talk freely about who takes which job, but never about your cards.', brief: 'The sea floor looks paved. Someone walked here long ago.' }),
  M(29, 'Reputation', 15, { sel: 'free', rule: 'Open briefing: talk freely about who takes which job, but never about your cards.', brief: 'Some things stay out of the official report.' }),
  M(30, 'The Shadow', 16, { sel: 'free', rule: 'Open briefing: talk freely about who takes which job, but never about your cards.', brief: 'Something terrible happened here long ago.' }),
  M(31, 'The Flood Carvings', 17, { sel: 'free', rule: 'Open briefing: talk freely about who takes which job, but never about your cards.', brief: 'Carvings of a great flood warn of danger.' }),
  M(32, 'The Last Corridor', 0, { sel: 'fixed', fixed: [73, 87, 84, 79], rule: 'The four jobs are fixed. Win no tricks. Win exactly three in a row. Win two in a row. Win the first and last trick. Take them clockwise.', brief: 'The light is fading. One mistake ends it.' })
];
// how a dive's size is said everywhere
const sizeText = m => m.size ? m.size : m.sel === 'fixed' ? 'Four fixed jobs' : !m.d ? 'No jobs, one rule' : 'Difficulty ' + m.d;
// ---- extra dives x1 (a switch, on by default): two dives that sit between 16 and 17. Stage two of 16a has its own entry (102).
// Their goal cards are looked up by name ('c2', 'b3'), so the 96 job cards of the box stay as they are.
TASKS.c2 = { id: 'c2', d: [0, 0, 0], cap: 1, k: 'clean', n: 2, vs: [7, 8, 9], t: 'Win exactly 2 tricks, with no 7, 8 or 9 in them.', s: 'Two tricks, no 7 to 9' };
TASKS.c3 = { id: 'c3', d: [0, 0, 0], cap: 1, k: 'clean', n: 3, vs: [7, 8, 9], t: 'Win exactly 3 tricks, with no 7, 8 or 9 in them.', s: 'Three tricks, no 7 to 9' };
for (let n = 1; n <= 8; n++) TASKS['b' + n] = { id: 'b' + n, d: [n, n, n], cap: 1, k: 'blind', t: 'Face-down job: ' + n + '. Win as many tricks as your numbers add up to.', s: n + (n === 1 ? ' trick' : ' tricks') + ', face down' };
const X1 = [
  M(101, 'The Stand-in', 1, { label: '16a', sel: 'fixed', fixed: ['c2'], l1: 1, size: 'One goal, stage 1 of 2', rule: 'The holder of Lantern 1 is the Captain. No job cards: the Captain wins exactly 2 tricks, and none of them holds a 7, 8 or 9.', brief: 'The Captain is down with a chill. Somebody stands in.' }),
  M(102, 'The Stand-in, again', 1, { label: '16a', sel: 'fixed', fixed: ['c3'], l1: 1, size: 'One goal, stage 2 of 2', rule: 'Once more, now exactly 3 tricks. The holder of Lantern 1 is the Captain, and no won trick holds a 7, 8 or 9.', brief: 'The stand-in did well. Now a little more.' }),
  M(103, 'Numbers Only', 1, { label: '16b', blind: 1, size: 'Difficulty = number of tricks', rule: 'Jobs stay face down: only their numbers count. Each diver wins exactly as many tricks as their numbers add up to. No job, no trick.', brief: 'The ink has washed off the cards. The numbers are still there.' })
];
const dive = id => id > 100 ? X1[id - 101] : MISSIONS[id - 1];
const DEEP = { start: 18, sel: 'free', note: 'After dive 32, start at difficulty 18. Raise it by one for each dive you win. Every dive is an open briefing. Attempts are not counted. Only the flare is logged.' };
const NAMES = ['Nerea', 'Bram', 'Sumi', 'Dag', 'Lio'];
const BLURBS = [
  { story: 'Nerea was a harbour pilot. She counts everything twice.', enjoy: 'Pick Nerea for a careful teammate who plans ahead.', lv: 'hard' },
  { story: 'Bram fixes pumps and trusts his hands. He plays and hopes for the best.', enjoy: 'Pick Bram for a steady teammate. He rarely panics.', lv: 'normal' },
  { story: 'Sumi studies deep-sea fish. She signals the moment she sees something useful.', enjoy: 'Pick Sumi for a teammate who signals a lot.', lv: 'normal' },
  { story: 'Dag is new to diving and takes every job he can. He is cheerful about it.', enjoy: 'Pick Dag for a relaxed first dive.', lv: 'easy' }
];
const HELPER = { name: 'Echo', story: 'Echo is the little drone that rides along on two-diver dives. Its cards lie face up in two rows. The Captain flies it.' };
const DATA = {
  // the first dive's fixed deal (ui12.js): you are the Captain. Jobs: you win Coral 3, Dag wins Tide 4, Sumi wins Kelp 6.
  first: { tasks: [15, 17, 18], hands: ['L4 L1 C2 C5 C8 C9 T2 T9 S2 S4 S6 S7 S9', 'L2 C3 C4 T4 K1 K3 K4 K6 K9 S1 S3 S5 S8', 'L3 C1 C6 C7 T1 T3 T5 T6 T7 T8 K2 K5 K7 K8'] },
  // the deal of the lesson "A short dive" (lessons.js): you "Win the Lantern 3", Nerea "Win the first trick"
  tutorial: { tasks: [53, 78], hands: ['L4 L3 C2 C6 C9 K3 K5 K8 S1 S2 S4 S7 S9', 'L2 C4 C5 C7 T2 T4 T6 T9 K4 K7 S3 S5 S6', 'L1 C1 C3 C8 T1 T3 T5 T7 T8 K1 K2 K6 K9 S8'] },
  v: 1, suits: SUITS, tasks: TASKS, missions: MISSIONS, x1: X1, dive, sizeText, deep: DEEP, names: NAMES, blurbs: BLURBS, helper: HELPER,
  ncards: 40, ntasks: TASKS.length,
  // card value limits: colour 1..9, lanterns 1..4
  card, suitOf: id => id < 36 ? Math.floor(id / 9) : 4, valOf: id => id < 36 ? id % 9 + 1 : id - 36 + 1,
  cardName: id => (id < 36 ? SUITS[Math.floor(id / 9)].name + ' ' + (id % 9 + 1) : 'Lantern ' + (id - 36 + 1))
};
g.LDDATA = DATA;
if (typeof module === 'object' && module.exports) module.exports = DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
