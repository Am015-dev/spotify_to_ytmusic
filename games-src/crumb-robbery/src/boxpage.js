/* "Boxes and cards" (shell/gx-boxes.js): the base box and every box with a raccoon the game runs, with its eight cards. One such raccoon at a time. Cards come from CREngine.BOX. */
const BOXES = (() => {
  const E = CREngine, ids = Object.keys(E.BOX).filter(id => E.BOX[id].npc && !E.BOX[id].soon).sort((a, b) => a.slice(1) - b.slice(1)), P = () => GAME.prefs;
  const base = () => E.T.actions.map(a => 'base:' + a.id);
  const page = GXBOX({
    boxes: [{ b: 'base', n: 'The base box', d: 'The train, the loot and six raccoons.', book: E.T.actions.length, what: 'kinds of plan card', groups: () => [{ k: 'p', l: 'Plan cards', ids: base() }] },
      ...ids.map(id => { const B = E.BOX[id]; return { b: id, n: B.name, d: B.about, k: [id], off: ids.filter(x => x !== id), say: B.says, groups: () => [{ k: 'p', l: 'Its eight plan cards', ids: B.cards.flatMap(([own, n]) => Array(n).fill(id + ':' + own)) }], p: B.rules }; }),
      { b: 'x6', n: 'Riffle, the gambler', d: 'Runs itself, deals cards and wants your respect.', say: 'Not playable yet', inL: 'Off', inT: 'not in the game', groups: () => [], print: 'Two things are printed nowhere in public: the worth of its six stakes and the trick of its sixth cork. We make nothing up, so it waits.' }],
    card: key => { const [id, own] = key.split(':'); if (id === 'base') { const a = E.T.actions.find(a => a.id === own); return { n: a.name, ty: 'Plan card', x: a.text, face: ART.face('quickpaw', own) }; } const B = E.BOX[id], c = B.cards.find(c => c[0] === own); return { n: B.text[own][0], ty: B.name + '\u2019s plan card', x: B.text[own][1], face: ART.face('quickpaw', c[2]) }; },
    get: k => P().box === k, put: (k, v) => { if (v) P().box = k; else if (P().box === k) P().box = ''; }, save: () => GAME.keep(), render: () => { }, title: () => document.body.dataset.mode === 'title', play: () => { document.querySelector('#win').close(); GAME.start(); }
  });
  return { ids, open: page.open, missing: page.missing };
})();
