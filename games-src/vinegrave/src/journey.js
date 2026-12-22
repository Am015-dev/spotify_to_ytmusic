// ===================== the journey, loaded before ui.js (shell/gx-journey.js): 15 stops across the island. Words campaign.json and journey-story.json, picture place.js, people cast.js =====================
function campFinds() { try { return GXC.unlocked().filter(u => u.type === 'relic').map(u => u.id); } catch (e) { return []; } }
// the stage (shell/gx-story.js): our people, things and backdrops from cast.js
GXStory.init({
  story: window.JSTORY, colours: id => ({ you: '#1c7f76', pell: '#37643a', tamsin: '#8a5a10', okoro: '#5d3f86', mira: '#a03c5e', quell: '#1d3f6b', sal: '#5b6824', lowe: '#48602c', vane: '#6e1f2e', clerk: '#5b6370', juno: '#a93a2c', eater: '#7a5a28', warden: '#56605a', cat: '#8a5f22' })[id],
  figures: id => { const pen = x => `<g stroke="#4b3626" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${x}</g>`, f = { box: [130, 200], size: id === 'cat' ? .8 : id === 'warden' ? 1.15 : 1, moods: ['oh', 'sad', 'cross', 'sly', 'flat'], svg: m => pen(`<g transform="translate(5 14)">${CAST.person(id, m)}</g>`) }, a = CAST.arm(id);
    if (a) f.arms = { box: [30, 66], pivot: [15, 10], hand: [15, 56], at: [[34, 124], [96, 124]], svg: pen(`<g transform="translate(15 10)">${a}</g>`) }; else f.hand = [65, 140]; return f; },
  things: id => ({ box: [100, 100], svg: `<g stroke="#4b3626" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${CAST.thing(id)}</g>` }),
  backdrops: id => CAST.backs(id)
});
const campStage = GXStory.hooks({ how: () => { const m = campMetrics(G).margin; return m <= 3 ? 'close' : m >= 14 ? 'big' : ''; } });
const campHooks = {
  beforeStop: campStage.beforeStop, afterStop: campStage.afterStop,
  markName: 'flag', extra: 'rival', done: 'The lamp is lit. Supper is at seven.',
  figure: id => CAST.figure(id), me: () => CAST.figure('you'),
  mark: on => `<path d="M6 19V2" stroke="#4b3626" stroke-width="2.6" stroke-linecap="round"/><path d="M6 2H21L17 7L21 12H6Z" fill="${on ? '#dc5844' : '#e6dcc6'}" stroke="${on ? '#8d2f24' : '#a99c80'}" stroke-width="1.6" stroke-linejoin="round"/>`,
  // the rivals' skill of this stop and level (measured, JOURNEY.md); the easier game after two losses goes well below it
  levelSetup: (d, l) => { const s = d.setup; s.skill = d.easy ? 'j' + Math.max(0, +s.skills[l].slice(1) - 20) : s.skills[l]; const n = +s.skill.slice(1); d.opponent.aiLevel = n < 25 ? 'easy' : n < 50 ? 'normal' : 'hard'; },
  showReward: u => u.type === 'relic',
  buttons: () => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Finds ' + campFinds().length; b.setAttribute('aria-label', 'What you found along the road'); b.addEventListener('click', campShelf); return [b]; }
};
function campShelf() {
  const have = campFinds(), all = window.CAMPAIGN.chapters.map(c => c.unlock[0]);
  GXJ.sheet('Finds', `<h3>Finds</h3><p class="gxj-line">${have.length ? `${have.length} of ${all.length}. Dr Bell says three thousand years old.` : 'Every stop hides one thing. Nobody knows yet what they are for.'}</p><div class="cfinds">${all.map(u => `<span class="${have.includes(u.id) ? 'on' : ''}">${have.includes(u.id) ? CAST.box('-4 -4 108 104', CAST.thing(u.id)) : ''}<b>${have.includes(u.id) ? esc(u.name) : 'Not yet'}</b></span>`).join('')}</div>`, [], GXJ.shut);
}
// the stop's own aim beside "have the most points": counted beside the round, and its note on the table has a gold rim
const CAMP_AIM = { found: ['ruin', 'ruin'], guards: ['guard', 'guardian'], bought: ['card', 'card'], helpers: ['', 'helper'] };
function campAim() { const t = UI.camp && UI.camp.goal.test; return t ? { k: CAMP_AIM[t.k][0], word: CAMP_AIM[t.k][1], have: Math.min(t.v, campMetrics(G)[t.k]), need: t.v } : null; }
function campToday() { const a = campAim(); return a ? `<span class="td${a.have >= a.need ? ' done' : ''}" aria-label="Aim of this stop: ${a.have} of ${a.need} ${a.word}${a.need > 1 ? 's' : ''}"><svg viewBox="0 0 24 20" aria-hidden="true">${campHooks.mark(1)}</svg>${phone() ? '' : cap1(a.word) + ' '}${a.have}/${a.need}</span>` : ''; }
