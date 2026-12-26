// ===================== "Boxes and cards" (shell/gx-boxes.js): every card of the base box and of the extra, counted from KK.DATA =====================
// book = the published number of cards (coverage.json). The switch is the title's own (kk_x1v2, soyWanted).
const BXP = (() => {
  const DT = KK.DATA, T = DT.types.concat(DT.x1), by = id => T.find(t => t.id === id);
  const ids = L => [].concat(...L.map(t => Array(t.copies).fill(t.id)));
  const grp = (k, l, g) => ({ k, l, ids: ids(DT.types.filter(t => g.includes(t.group))) });
  const KIND = { set: 'Collecting dish', maki: 'Seaweed Roll', nigiri: 'Nigiri', wasabi: 'Sauce', chop: 'Tool', pudding: 'Dessert', soy: 'Extra set' };
  function card(id) {
    const t = by(id);
    return { n: t.name + (t.icons ? ', ' + t.icons + (t.icons > 1 ? ' icons' : ' icon') : ''), ty: KIND[t.group] + ', ' + t.copies + ' in the box', face: KIT.cardEl(id, { w: 300 }).outerHTML, x: t.text };
  }
  return GXBOX({
    boxes: [
      { b: 'base', n: 'The base game', d: '108 plates: dishes, rolls, nigiri, paste, sticks and cups.', k: null, book: 108, p: 'The rule sheet of the box is here as our own rules page and lessons.',
        groups: () => [grp('s', 'Collecting dishes', ['set']), grp('m', 'Seaweed Rolls', ['maki']), grp('n', 'Nigiri and Fire Paste', ['nigiri', 'wasabi']), grp('e', 'Sticks and dessert', ['chop', 'pudding'])] },
      { b: 'x1', n: 'Dipping Bowls', d: 'Four bowls that score for the most colours.', k: ['x1'], book: 4, groups: () => [{ k: 'b', l: 'Dipping Bowls', ids: ids([DT.x1]) }] }
    ],
    card, open: '[data-bx-open]', get: () => soyWanted(), put: (k, v) => lsSet('kk_x1v2', v ? '1' : '0'), save: () => {},
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { UI.sv = 'setup'; renderStart(); }
  });
})();
