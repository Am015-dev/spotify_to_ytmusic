/* Vale of Banners: every line of narrative for the quick game and Story losses lives here (edit freely).
   Story chapter intros, win outros and boss taunt/praise live in campaign.json (the shared campaign kit reads them). STORY.md = cast + arc. */
window.VSTORY = {
  guide: { name: 'Old Odo', title: 'the reeve', color: '#7a5c3e', initial: 'O' },
  rival: { name: 'Tobin Reed', title: 'the neighbour', color: '#2e6fb8', initial: 'T' },
  /* result lines by margin (N = 'X points'): close <= 8, clear <= 25, big beyond */
  quickWin: { close: 'Won by just N. Well played.', clear: 'Won by N. Well played.', big: 'A big win, by N.' },
  quickLose: { close: 'Close one: just N short. Try again?', clear: 'Lost by N. Close small fields earlier next time.', big: 'A clear loss, N behind. A gentler rival is in the setup.' },
  soloWin: 'Every space built. Well played.',
  soloLose: 'A few gaps left. Try again?',
  /* Story: a loss outro per chapter (wins use campaign.json outro) */
  storyLose: {
    c1: { who: 'odo', text: 'Tobin got there first. Try again, and build from your edges.' },
    c2: { who: 'odo', text: 'Crates rot in barns. Sell when the die says so, and try again.' },
    c3: { who: 'cass', text: 'The river is mine, little steward. Come back when you can fill a region.' },
    c4: { who: 'odo', text: 'Keeps and halls want chaining. One build should pull the next.' },
    c5: { who: 'marla', text: 'Grass and patience, steward. You had neither today.' },
    c6: { who: 'hask', text: 'Stone first, steward. You built straw. Try me again.' },
    c7: { who: 'marla', text: 'The wool price beat you. Sell more often next time.' },
    c8: { who: 'hask', text: 'My workers bent every die. Finish your regions first.' },
    c9: { who: 'odo', text: 'Without the back lane every tile must count. Plan, then take.' },
    c10: { who: 'ivo', text: 'Everything has a price, steward. Today it was your estate.' }
  }
};
