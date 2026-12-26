// ===================== "Boxes and cards" (shell/gx-boxes.js): the base box and the extra dives, every card and piece =====================
// book = the number of different cards in the published box (../coverage.json). Ids come from the game's own tables (data.js). The x1 switch is the setup screen's (ld_x1v2).
const BXP = (() => {
  // job cards in groups of the same kind, as coverage.json lists them; a job no group takes makes the count fall short
  const JOBS = [['Compare tricks', ['cmp']], ['One trick by its values or total', ['trick']], ['Win with a value', ['with']], ['Win named cards', ['cards']], ['A number of one value', ['valn']], ['A number of one colour', ['coln', 'colx']], ['No card of a colour', ['avoidc']], ['Every colour, or a whole one', ['allcol', 'onecol']],
    ['Certain Lanterns or a count', ['subx']], ['No Lantern', ['avoidsub']], ['Win with a Lantern', ['wsub']], ['Never lead a colour', ['nolead']], ['None of a value', ['avoidv']], ['None of the first tricks', ['skip']], ['No trick at all', ['none']], ['Tricks in a row', ['run']], ['First or last tricks', ['pos']], ['An exact number of tricks', ['ntr']], ['Predict your tricks', ['pred']], ['Equal numbers of two colours', ['eqcol']], ['More of one colour', ['morecol']]];
  const cardIds = () => Array.from({ length: D.ncards }, (_, i) => 'c:' + i);
  const perDiver = id => D.names.map(() => id);   // one for each of the five seats
  const x1Dives = () => D.x1.filter((m, i, a) => a.findIndex(x => x.label === m.label) === i);
  const GR = {
    base: () => D.suits.map(s => ({ k: 's' + s.id, l: s.name + ' cards', ids: cardIds().filter(x => D.suitOf(+x.slice(2)) === s.id) }))
      .concat(JOBS.map(([l, k], n) => ({ k: 'j' + n, l: 'Jobs: ' + l.toLowerCase(), ids: D.tasks.filter(t => k.includes(t.k)).map(t => 'j:' + t.id) })))
      .concat({ k: 'd', l: 'Dives', ids: D.missions.map(m => 'd:' + m.id) }, { k: 't', l: 'Tokens and reminder cards', ids: [].concat(perDiver('t:rem'), perDiver('t:ping'), 't:flare', 't:cmd') }),
    x1: () => [{ k: 'd', l: 'Extra dives', ids: x1Dives().map(m => 'd:' + m.id) }]
  };
  const COMM = { normal: 'normal signals', murky: 'murky water', narc: 'deep narcosis', unknown: 'unknown waters', none: 'no signals' };
  const TOK = {
    rem: ['Reminder card', 'Card, one per diver', () => KIT.reminderSVG({ w: 80 }), 'Sits in your hand while your signalled card is on the table.'],
    ping: ['Signal token', 'Token, one per diver', () => KIT.pingSVG({ size: 96 }), 'Placed on a shown card. Top is highest, middle is only, bottom is lowest. Green is ready, red is spent.'],
    flare: ['Distress flare', 'Token', () => KIT.flareSVG({ size: 96, on: true }), 'Light it before a dive. Everyone passes a card. It adds one attempt.'],
    cmd: ['Captain badge', 'Token', () => KIT.cmdSVG({ size: 96 }), 'Goes to the diver with Lantern 4. They pick jobs first and lead first.']
  };
  function card(id) {
    const [t, k] = id.split(':');
    if (t === 'c') { const c = +k, lan = D.suitOf(c) === 4; return { n: D.cardName(c), ty: lan ? 'Lantern card, the trump suit' : D.suits[D.suitOf(c)].name + ' card', face: KIT.cardSVG(c, { w: 100, standalone: 1 }), x: lan ? 'Any Lantern beats every colour. The highest Lantern wins. A Lantern lead must be followed. Lanterns are never signalled or passed.' : 'Follow the colour that is led if you can. The highest card of that colour wins, unless a Lantern is played.' }; }
    if (t === 'j') { const j = D.tasks[+k]; return { n: j.s, ty: 'Job card ' + (j.id + 1) + ', difficulty ' + j.d.join(' / ') + ' for 3, 4, 5 divers', x: j.t, foot: j.cap ? [] : ['The Captain cannot take this job.'],
      face: `<div class="jcard" style="width:150px;margin:0;cursor:default;box-sizing:border-box"><b>${j.s}</b><span class="dd">${'<i></i>'.repeat(j.d[1])}</span></div>` }; }
    if (t === 'd') { const m = D.dive(+k), all = m.label ? D.x1.filter(x => x.label === m.label) : [m], name = m.name; return { n: name, ty: 'Dive ' + (m.label || m.id) + ', ' + D.sizeText(m).toLowerCase() + (m.cmt !== 'normal' ? ', ' + COMM[m.cmt] : ''), big: String(m.label || m.id), x: m.brief, y: all.map((x, i) => [all.length > 1 ? 'Stage ' + (i + 1) : 'Dive rule', x.rule || 'Normal rules: finish every job card.']) }; }
    const [n, ty, pic, x] = TOK[k]; return { n, ty, pic: pic(), x };
  }
  const box = (b, n, d, k, book, what, o) => Object.assign({ b, n, d, k, book, what, groups: () => GR[b]() }, o || {});
  const B = [box('base', 'Base box', 'The 40 cards, 96 job cards, 32 dives and the tokens.', null, 180, 'cards and pieces', { p: 'The logbook and the rule book: the logbook is on the title under Play, the rules are in the menu. With two divers, the drone holds 14 of the 40 cards.' }),
    box('x1', 'Stand-in Captain dives', 'Two more dives after dive 16, or played alone.', ['x1'], 2, 'dives', { p: 'One printed sheet holds both dives.' })];
  return GXBOX({ boxes: B, card, open: '[data-bx-open]', get: () => x1Wanted(), put: (k, v) => { lsSet('ld_x1v2', v ? '1' : '0'); const o = optObj(); if (!v && o.mission > 100) o.mission = startDive(); }, save: () => { }, title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => { const b = $('#start [data-a="start"]') || $('#start [data-a="play"]'); if (b) b.click(); } });
})();
