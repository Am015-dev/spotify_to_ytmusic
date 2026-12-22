// ===================== the game's voice: every story line in one place (edit here). Cast and arc: STORY.md =====================
// The first game: Pip, a young birder, wants to fill his notebook first (its words stand in coach.js).
var STORY = {
  cast: { ottilie: { name: 'Aunt Ottilie', color: '#4f7a45', mark: 'O' }, pip: { name: 'Pip', color: '#c9a443', mark: 'P' } },
  tutResult: { win: 'Ottilie: "A fuller notebook than Pip\'s on your very first day. The Larchwood has a new naturalist!"', lose: 'Ottilie: "Pip wins this one, but you know every move now. Tomorrow the year begins."' },
  quickResult: { win: 'Your notebook is the talk of the county!', lose: 'Not this year. The birds will be back in spring.', tie: 'Two notebooks, one score. The birds call it a draw.' },
  lose: {}, bossWin: {}   // the journey tells its own story on a stage: journey-story.json
};
// the speaker's portrait: the picture when it exists (free art or real art), else a coloured disc with an initial
function faceHTML(who, c) { return '<span class="sayface" style="background:' + (c.color || '#4f7a45') + '">' + portraitHTML(who) + '</span>'; }
