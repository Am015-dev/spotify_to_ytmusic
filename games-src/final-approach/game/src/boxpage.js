// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every flight card, strip, ability card and extra rule, box by box =====================
// Every id comes from the game's own tables; book = the number of different printed pieces with a rule or a face (coverage.json). The switches are the old "More boxes" ones (UI.prefs.boxes2).
const BXP = (() => {
  const uniq = a => [...new Set(a)];
  const flightsOf = b => b === 'base' ? D.scenarios : FA.BOXES.find(x => x.id === b).scenarios;
  const ownMods = b => Object.keys(D.mods).filter(k => (D.mods[k].box || 'base') === b);
  // altitude strips are double-sided: the tracks a box brings, two to a strip
  const altSides = b => { if (b === 'base') return uniq(D.scenarios.map(s => s.alt)); if (b !== 'x3') return []; return uniq(flightsOf(b).map(s => s.alt)).filter(k => !D.scenarios.some(s => s.alt === k)).sort(); };
  const GR = b => {
    const f = flightsOf(b), g = [{ k: 'f', l: 'Flight cards', ids: f.map(s => 'f:' + s.id) }];
    if (b === 'base' || b === 'x1' || b === 'x3') g.push({ k: 's', l: 'Approach strips', ids: uniq(f.map(s => s.ap)).map(a => 's:' + b + ':' + a) });
    const al = altSides(b); g.push({ k: 't', l: 'Altitude strips', ids: al.filter((x, i) => !(i % 2)).map((x, i) => 't:' + al.slice(i * 2, i * 2 + 2).join('+')) });
    if (b === 'base') g.push({ k: 'a', l: 'Special ability cards', ids: Object.keys(D.abilities).map(k => 'a:' + k) }, { k: 'm', l: 'Extra rules', ids: ownMods(b).map(k => 'm:' + k) });
    if (b === 'x3') g.push({ k: 'l', l: 'Alarm tokens', ids: FA.ALARMS.map((a, i) => 'l:' + i) }, { k: 'm', l: 'Extra rules', ids: uniq(ownMods(b).concat(...f.map(s => s.mods.filter(m => D.mods[m].box)))).map(k => 'm:' + k) });
    return g.filter(x => x.ids.length);
  };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const svg = (inner, cls) => `<svg class="cpic ${cls || ''}" viewBox="0 0 360 220">${inner}</svg>`;
  const img = (k, y, h) => ART[k] ? `<image href="${ART[k]}" x="0" y="${y}" width="360" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : '';
  const txt = (x, y, t, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s || 16}" font-weight="800" fill="${c || '#fff4dc'}" font-family="Arial,sans-serif">${t}</text>`;
  const scene = sc => { const ap = D.airports[sc.ap]; return svg(img('sky-' + ap.tod, 0, 220) + img('ter-' + ap.ter, 130, 90) + img('planefront', 40, 90) + `<rect x="110" y="6" width="140" height="34" rx="9" fill="#14202c"/>` + txt(180, 30, ap.code, 22) + `<rect x="0" y="198" width="360" height="22" fill="${D.diffs[sc.col].c}" stroke="#14202c" stroke-width="2"/>`, 'wide'); };
  const planeAt = (x, y, peng) => peng ? `<g transform="translate(${x - 9} ${y - 9}) scale(.75)">${SIGN.penguin}</g>` : `<g transform="translate(${x - 9} ${y - 9}) scale(.75)">${PLANE_SVG.replace(/<\/?svg[^>]*>/g, '')}</g>`;
  // one side of an approach strip: space 1 on the left, the airport on the right; planes as tokens, dice for traffic, the corridor tab on top
  function side(k, y, h) {
    const sp = D.tracks[k].sp, w = 352 / sp.length;
    return sp.map((s, i) => { const x = 4 + i * w, c = x + w / 2; let o = `<rect x="${x}" y="${y}" width="${w - 2}" height="${h}" rx="5" fill="${i === sp.length - 1 ? '#44525e' : '#2c3e4c'}" stroke="#14202c" stroke-width="2"/>`;
      if (s[2]) o += txt(c, y + 17, tabText(s[2]), s[2].length > 2 ? 11 : 13, '#f2b92c');
      for (let n = 0; n < s[0]; n++) o += planeAt(c, y + h / 2 + (n - (s[0] - 1) / 2) * 15);
      if (s[1]) o += txt(c, y + h - 7, '⚄' + (s[1] > 1 ? '×' + s[1] : ''), 14);
      return o; }).join('');
  }
  const stripTracks = (b, a) => uniq(flightsOf(b).filter(s => s.ap === a).map(s => s.trk));
  const COLN = { g: 'green', y: 'yellow', r: 'red', b: 'black' }, sideName = k => { const s = D.scenarios.concat(...FA.BOXES.map(x => x.scenarios)).find(x => x.trk === k); return (s ? s.col : COLN[k.slice(-1)]) + ' side'; };
  const sideText = k => { const sp = D.tracks[k].sp, at = f => sp.map((s, i) => f(s) ? (i + 1) + ' (' + f(s) + ')' : '').filter(Boolean).join(', ');
    return [plural(sp.length, 'space') + ', ' + plural(sp.reduce((a, s) => a + s[0], 0), 'plane'), at(s => s[0] || '') && 'planes on space ' + at(s => s[0] || ''), at(s => s[1] || '') && 'traffic die on space ' + at(s => s[1] || ''), at(s => s[2] ? tabText(s[2]) : '') && 'corridor on space ' + at(s => s[2] ? tabText(s[2]) : ''),
      at(s => (s[3] || '').includes('a') ? 'bell' : '') && 'alarm bell on space ' + at(s => (s[3] || '').includes('aa') ? '2 bells' : (s[3] || '').includes('a') ? 'bell' : ''), at(s => (s[3] || '').includes('t') ? 'silence' : '') && 'total trust on space ' + at(s => (s[3] || '').includes('t') ? 'silence' : '')].filter(Boolean).join('; ') + '.'; };
  const altName = k => ({ gy: 'Green and yellow side', rb: 'Red and black side' }[k] || 'Track ' + k);
  const altText = k => D.alt[k].map(r => r[0] + ' ft: ' + (r[1] ? 'co-pilot' : 'pilot') + ' first' + (r[2] ? ', reroll token' : '') + (r[3] ? ', ' + WXWORD[r[3]].toLowerCase() : '')).join('; ') + '.';
  const altPic = keys => svg(keys.map((k, i) => D.alt[k].map((r, j) => { const x = keys.length > 1 ? 8 + i * 176 : 94, y = 6 + j * 30; return `<rect x="${x}" y="${y}" width="168" height="27" rx="6" fill="${r[1] ? hO : hB}" stroke="#14202c" stroke-width="2"/>` + txt(x + 70, y + 19, r[0] + ' ft', 17, '#fff') + (r[2] ? `<circle cx="${x + 146}" cy="${y + 13}" r="8" fill="#8a4fd8" stroke="#fff" stroke-width="2"/>` : '') + (r[3] ? txt(x + 20, y + 19, r[3] === 'tv' ? '≋∅' : r[3] === 't' ? '≋' : '∅', 17, '#fff') : ''); }).join('')).join(''), 'wide');
  const icon = k => '<svg viewBox="0 0 24 24" fill="none" stroke="#14202c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + k + '</svg>';
  const ABPIC = { antic: () => HP.reroll(), adapt: () => HP.die(6), mastery: () => HP.prop(), control: () => HP.cup(), sync: () => HP.token(), together: () => HP.swap() };
  const MPIC = { traffic: () => HP.token(), turns: () => HP.axis(14), kero: () => icon(ICO.kero), leak: () => icon(ICO.kero + '<path d="M17 17l4 4M21 17l-4 4"/>'), wind: () => HP.gauge(), intern: () => icon(ICO.intern), ice: () => icon(ICO.ice), real: () => HP.stop(),
    head: () => HP.gauge(), glide: () => HP.prop(), belly: () => HP.gear(), alarm: () => icon(SIGN.bell), turb: () => icon(SIGN.waves), vis: () => icon(SIGN.fog), trust: () => icon(SIGN.mute) };
  function card(id) {
    const [t, k, a] = id.split(':');
    if (t === 'f') { const s = FA.scen(k), ap = D.airports[s.ap], ex = flightMods(s), tr = D.tracks[s.trk].sp;
      const mods = ex.concat(tr.some(x => x[1]) ? ['traffic'] : [], tr.some(x => x[2]) ? ['turns'] : []).map(m => D.mods[m]);
      return { n: ap.name + ': ' + s.title, ty: 'Flight card, ' + D.diffs[s.col].name.toLowerCase(), pic: scene(s), x: s.text,
        y: [['Extra rules', mods.length ? mods.map(m => m.name).join(', ') + '.' : 'none.'], ['Ability cards', s.ab ? s.ab + '.' : 'none.']].concat(setupNote(s) ? [['Set-up', setupNote(s)]] : []),
        foot: [ap.blurb].concat(mods.map(m => m.name + ': ' + m.text)) }; }
    if (t === 's') { const tr = stripTracks(k, a), h = tr.length > 2 ? 68 : 102;
      return { n: D.airports[a].name + ' approach', ty: 'Approach strip, ' + plural(tr.length, 'side') + ' in use', pic: svg(tr.map((x, i) => side(x, (tr.length > 1 ? 4 : 59) + i * (h + 4), h)).join(''), 'wide'), y: tr.map(x => [cap(sideName(x)), sideText(x)]) }; }
    if (t === 't') { const keys = k.split('+'); return { n: k === 'gy+rb' ? 'Altitude track' : 'Altitude strip ' + keys.join(' and '), ty: 'Altitude strip, two sides', pic: altPic(keys), y: keys.map(x => [altName(x), altText(x)]) }; }
    if (t === 'a') { const b = D.abilities[k]; return { n: b.name, ty: 'Special ability card', pic: ABPIC[k](), x: b.text }; }
    if (t === 'l') { const al = FA.ALARMS[+k], sys = { conc: 'coffee', brakes: 'brakes', gear: 'landing gear', flaps: 'flaps', radio0: 'pilot’s radio', radio1: 'co-pilot’s radio' }[al.sys];
      return { n: 'Alarm: ' + sys, ty: 'Alarm token', pic: HP.die(al.v, al.s ? 'o' : undefined), x: 'While it is open, the ' + sys + (/s$/.test(sys) && sys !== 'flaps' && sys !== 'brakes' ? ' is' : sys === 'flaps' || sys === 'brakes' ? ' are' : ' is') + ' stopped. ' + (al.s === null ? 'A ' + al.v + ' of either colour' : (al.s ? 'An orange ' : 'A blue ') + al.v) + ' on the alarm resets it at once.' }; }
    return { n: D.mods[k].name, ty: 'Extra rule', pic: MPIC[k](), x: D.mods[k].text };
  }
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const box = (b, n, d, k, book, p) => ({ b, n, d, k, book, p, what: 'pieces', groups: () => GR(b) });
  const xbox = (id, book, p) => { const x = FA.BOXES.find(v => v.id === id); return box(id, x.name, x.line, [id], book, p); };
  const B = [
    box('base', 'Base box', 'The cockpit, 21 flights, 11 approach strips and the special ability cards.', null, 47,
      `Also in the box: the control panel, the axis disc, 4 blue and 4 orange dice, 2 screens, ${D.planeSupply} plane tokens, ${D.gear.length + D.flaps.length + D.brakes.length} switches, ${D.coffeeMax} coffee and ${D.rerollTotal} reroll tokens, the traffic die, the boards and markers of the extra rules and 6 trainee tokens. Not copied: the two printed rule booklets. Our rules book and help cards teach the same rules in our own words, so 206 of the 207 listed things are here. All 21 strip sides are checked space by space against pictures of the printed ones.`),
    xbox('x1', 21, '12 of the 14 strip sides are checked against pictures; the 2 sides of Nunatak Strip are read from the printable sheet.'),
    xbox('x2', 4, 'Four flight cards flown on strips of the base box; this box has no strips of its own.'),
    xbox('x3', 45, 'Also in this box: the alarm board, 6 penguin tokens and 2 spare switches. Penguins, a start at 5000 ft, and turbulence with bad visibility together are printed on the flights that use them.')];
  return GXBOX({ boxes: B, card, get: k => boxOn(k), put: (k, v) => { UI.prefs.boxes2 = Object.assign({}, UI.prefs.boxes2, { [k]: v }); const o = optObj(); if (!flightList().some(s => s.id === o.scenario)) { o.scenario = 'g1'; o.abil = []; } }, save: savePrefs,
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); else if (GX.open === 'setd') renderMenu(); }, play: () => { const b = $('#start .tbtn.go') || $('#start [data-a="start"]'); if (b) b.click(); } });
})();
