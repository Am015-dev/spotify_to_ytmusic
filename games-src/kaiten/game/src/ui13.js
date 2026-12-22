// ===================== part 13: the story of the journey (words: ../../journey-story.json, stage: shell/gx-story.js, people: figures.js, backdrops: scenes.js) =====================
function storyInit() {
  if (typeof GXStory === 'undefined' || !window.JSTORY) return {};
  const figures = { you: KK_FIG.stage('mina') }; ['suzu', 'pip', 'kofi', 'odile', 'taro', 'ume'].forEach(k => { figures[k] = KK_FIG.stage(k); });
  GXStory.init({ story: window.JSTORY, theme: 'kk-story', figures, things: KK_FIG.things,
    backdrops: name => ({ box: [1000, 600], svg: () => KK_BG(name, name === 'mine' ? KK_PLACE.gifts() : 0, KK_PLACE.colour()) }),
    colours: { you: '#a8482a', suzu: '#33456f', pip: '#3f7d3f', kofi: '#6b5a2e', odile: '#a3284a', taro: '#1f6b72', ume: '#7d5a86' } });
  const how = (def, r) => { const m = campMetrics(G); return m.margin <= 3 ? 'close' : m.margin >= 20 ? 'big' : ''; }, h = GXStory.hooks({ how });
  // the very end has two places: the Counter, then my own restaurant
  return { beforeStop: h.beforeStop, afterStop: (def, r) => h.afterStop(def, r).then(() => def.id === 'c20' && r.won ? new Promise(ok => GXStory.play('after', '', ok)) : null) };
}
