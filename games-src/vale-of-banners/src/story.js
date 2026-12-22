/* Vale of Banners: every line of narrative for the quick game lives here (edit freely). The journey: journey-story.json. */
window.VSTORY = {
  guide: { name: 'Old Odo', title: 'the reeve', color: '#7a5c3e', initial: 'O' },
  rival: { name: 'Tobin Reed', title: 'the neighbour', color: '#2e6fb8', initial: 'T' },
  /* result lines by margin (N = 'X points'): close <= 8, clear <= 25, big beyond */
  quickWin: { close: 'Won by just N. Well played.', clear: 'Won by N. Well played.', big: 'A big win, by N.' },
  quickLose: { close: 'Close one: just N short. Try again?', clear: 'Lost by N. Close small fields earlier next time.', big: 'A clear loss, N behind. A gentler rival is in the setup.' },
  soloWin: 'Every space built. Well played.',
  soloLose: 'A few gaps left. Try again?'
};
