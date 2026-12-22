// ===================== the game's voice: every story line in one place (edit here). Cast and arc: STORY.md =====================
// The first game: Pip, a young birder, wants to fill his notebook first (its words stand in coach.js).
var STORY = {
  cast: { ottilie: { name: 'Aunt Ottilie', color: '#4f7a45', mark: 'O' }, pip: { name: 'Pip', color: '#c9a443', mark: 'P' } },
  tutResult: { win: 'Ottilie: "A fuller notebook than Pip\'s on your very first day. The Larchwood has a new naturalist!"', lose: 'Ottilie: "Pip wins this one, but you know every move now. Tomorrow the year begins."' },
  quickResult: { win: 'Your notebook is the talk of the county!', lose: 'Not this year. The birds will be back in spring.', tie: 'Two notebooks, one score. The birds call it a draw.' },
  // Story mode: the loss line for each chapter (the win outro lives in campaign.json), and bosses' last words
  lose: {
    c1: ['ottilie', 'Every naturalist starts somewhere. Try again: birds and eggs are all you need.'],
    c2: ['ottilie', 'The forest needs more birds before it can carry you. Plant three there next time.'],
    c3: ['corvin', 'My eggs stay my eggs. Come back when your nests are fuller.'],
    c4: ['mags', 'Patience, dear. The reeds reward a steady hand.'],
    c5: ['tobias', 'Three at the shore is a crowd. Watch the round goals.'],
    c6: ['ottilie', 'A lean season is hard on everyone. Spend your food on birds that pay back.'],
    c7: ['delphine', 'My fish run was faster. Build your engine early, or not at all.'],
    c8: ['corvin', 'The heath belongs to me. For now.'],
    c9: ['ottilie', 'The Flock never tires. Race them to the goals.'],
    c10: ['barnaby', 'Ten years running! The County Notebook stays with the Quill Collection.']
  },
  bossWin: { c3: ['corvin', 'Hmph. Fine nests. I\'ll see you on the heath.'], c7: ['delphine', 'You out-fished me. Well flown.'], c10: ['barnaby', 'Beaten... by a beginner\'s notebook. Take the County Notebook, you earned it.'] }
};
// the speaker's portrait: the picture when it exists (free art or real art), else a coloured disc with an initial
function faceHTML(who, c) { return '<span class="sayface" style="background:' + (c.color || '#4f7a45') + '">' + portraitHTML(who) + '</span>'; }
