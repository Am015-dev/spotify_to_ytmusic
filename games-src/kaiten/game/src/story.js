// Kaiten Kitchen: ALL story text in one data file (edit here; nothing else holds story wording). Cast and arc: ../STORY.md.
// Voice: warm, punchy, two short lines at most per bubble. No "click here" wording: the glow shows where.
// The first game's lines of help are rules, not story: they live in first.js.
KK.STORY = {
  guide: { name: 'Auntie Suzu', emoji: '', color: '#b5452a', portrait: 'camp-suzu.webp' },
  rivalId: 'odile',
  // one line in the game's own voice when a Quick game starts and ends
  quickIntro: 'Welcome to the Turning Plate. The belt rolls!',
  quickResult: { win: 'You cleared the belt. Auntie Suzu is proud.', lose: '%R takes the Golden Plate. Same belt tomorrow?', tie: 'A dead heat. The belt keeps turning.' },
  // Help opens with these five lines
  turn: ['1. Everyone looks at their own hand of plates.', '2. Pick ONE plate. Everybody picks at the same time.', '3. The covers lift together, and each plate lands on its owner\'s counter.', '4. Your points pop up with the reason.', '5. Your leftover hand slides to the next diner, theirs comes to you. Repeat until the hands are empty.'],
  // the live-turn instruction line (banner | text, 8 words at most together: gate rule 5); %N = next diner, %R = a rival
  say: {
    mine: 'Your turn|Tap a dish to take it.',
    mineTwin: 'Your turn|Tap Sticks, or take a dish.',
    twin: 'Your turn|Now tap two dishes.',
    twin2: 'Your turn|Now tap a second dish.',
    tap2: 'Your turn|Tap it again.',
    wait: '%R\'s turn|Waiting for %R.',
    cover: 'Picks are in|Everyone has chosen.',
    land: 'Scoring|Dishes land on counters.',
    pass: 'Hands pass|Leftovers go to %N.',
    roundEnd: 'Round over|Now each tray is counted.'
  },
  result: { win: 'The Turning Plate cheers for you.', lose: 'The belt turns on. There is always the next meal.' }
};
