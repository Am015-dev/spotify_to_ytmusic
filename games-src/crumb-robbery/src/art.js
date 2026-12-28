/* Pictures and small signs (global ART). Figures are the path traced photographs from film/art/cards; signs are drawn here. */
const ART = (() => {
  const LOOK = { hush: 'pip', ledger: 'sackville', dimple: 'dumpling', quickpaw: 'hattie', upshot: 'toots', kickback: 'lank', insp: 'cat' }, COL = { hush: '#c9703a', ledger: '#2a7fd4', dimple: '#f06fa8', quickpaw: '#d62f26', upshot: '#e9ab12', kickback: '#38963c' }, DARK = { dimple: 1, upshot: 1 };
  const POSE = { dash: 'run', climb: 'climb', pop: 'cork', grab: 'grab', shove: 'bonk', whistle: 'cat' };
  const src = (who, pose) => `media/${LOOK[who]}_${pose}.webp`, svg = (b, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
  const S = {
    bag: svg('<path d="M5 8l2-3 2 2 3-3 3 3 2-2 2 3v13H5z" fill="#d79a52" stroke="#5b3413" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="14.500" r="3.600" fill="#8a4a1c"/><circle cx="11" cy="13.600" r=".8" fill="#ffe0b0"/><circle cx="13.300" cy="15.400" r=".8" fill="#ffe0b0"/>'),
    cherry: svg('<path d="M12 11c0-4 2-6 5-8" fill="none" stroke="#4c6b1f" stroke-width="1.800" stroke-linecap="round"/><path d="M13 7c-4-3-7-2-8-1 2 2 5 3 8 1z" fill="#7fb23c"/><circle cx="12" cy="16" r="6" fill="#d8203c" stroke="#7a0d20" stroke-width="1.300"/><circle cx="10" cy="14" r="1.500" fill="#ffd9dc"/>'),
    tin: svg('<path d="M4 10h16v9c0 1.500-3.500 2.500-8 2.500S4 20.500 4 19z" fill="#2f95b5" stroke="#123f50" stroke-width="1.300"/><rect x="3" y="6.500" width="18" height="4.500" rx="1.500" fill="#ffd24a" stroke="#7a5610" stroke-width="1.300"/><circle cx="12" cy="5" r="1.700" fill="#c8402f"/>'),
    cork: svg('<path d="M7 5h10l-1.200 14.500H8.200z" fill="#d9a566" stroke="#6b4320" stroke-width="1.500" stroke-linejoin="round"/><path d="M10 9l1 1M14 8l.5 1M12 13l1 .5M10 16h1M14 15l.5 1" stroke="#8a5a2c" stroke-width="1.400" stroke-linecap="round"/>'),
    ticket: svg('<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3z" fill="#26407e" stroke="#101c3c" stroke-width="1.300"/><path d="M12 9v3.500M12 14.500v.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
    O: svg('<rect x="5" y="3" width="14" height="18" rx="2" fill="#fff3d6" stroke="currentColor" stroke-width="1.600"/><path d="M7.500 12s1.800-3 4.500-3 4.500 3 4.500 3-1.800 3-4.500 3-4.500-3-4.500-3z" fill="none" stroke="#2a2030" stroke-width="1.500"/><circle cx="12" cy="12" r="1.500" fill="#2a2030"/>'),
    T: svg('<path d="M2.500 21V12a9.500 9.500 0 0 1 19 0v9z" fill="#b9aa92" stroke="currentColor" stroke-width="1.600"/><path d="M7 21v-8a5 5 0 0 1 10 0v8z" fill="#17131f"/>'),
    D: svg('<rect x="2.500" y="6" width="11" height="14.500" rx="1.800" fill="#fff3d6" stroke="currentColor" stroke-width="1.600"/><rect x="9" y="3.500" width="12" height="15.500" rx="1.800" fill="#fff3d6" stroke="currentColor" stroke-width="1.600"/><path d="M12.200 9.200a2.600 2.600 0 1 1 4.700 1.700L12.500 15h5" fill="none" stroke="#a8324a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    R: svg('<circle cx="12" cy="12" r="10" fill="#fff3d6" stroke="currentColor" stroke-width="1.600"/><path d="M17 14.500a5.500 5.500 0 1 1-.7-6M16.800 5v4h-4" fill="none" stroke="#a8324a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>')
  };
  const INK = { // wine red ink on the tickets, 140 wide
    climb: '<path d="M20 60V22M8 36L20 20L32 36M8 90L20 106L32 90M20 70V104"/>', dash: '<path d="M44 122H12M22 112L10 122L22 132M96 122H128M118 112L130 122L118 132"/>', shove: '<path d="M10 122h30M30 112l12 10-12 10"/>',
    pop: '<path d="M88 62h8M88 76h10M90 48l7-4"/><path d="M106 52h22v26h-22z" fill="#d9a566" stroke="#6b4320" stroke-width="4"/>', grab: '<path d="M14 18v16M6 26h16M124 108v16M116 116h16"/>', whistle: '<path d="M34 122H10M20 112L8 122L20 132M106 122H130M120 112L132 122L120 132"/>' };
  const GLYPH = { climb: '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>', dash: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18"/>', pop: '<rect x="13" y="8" width="8" height="8" rx="1"/><path d="M3 8h5M2 12h7M3 16h5"/>', grab: '<path d="M7 12V6M10.500 11V4M14 11V5M17 12V7M7 12c-3-2-4 0-2 3l3 5h8l2-5v-3"/>', shove: '<path d="M3 12h11M10 7l5 5-5 5M20 4v16"/>', whistle: '<circle cx="9" cy="14" r="6"/><path d="M9 8h12v4h-6M9 14h.1M4 3l1 2M9 2v2M14 3l-1 2"/>' };
  const glyph = k => `<svg class="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[k]}</svg>`;
  function photo(who, k) { const p = POSE[k]; if (k === 'whistle') return `<img alt="" src="${src('insp', 'stand')}">`; if (k === 'pop') return `<img alt="" class="${LOOK[who] === 'toots' ? '' : 'left'}" src="${src(who, LOOK[who] === 'toots' ? 'cork' : 'stand')}">`; return `<img alt="" src="${src(who, p)}">`; }
  const face = (who, k) => photo(who, k) + (k === 'pop' && LOOK[who] === 'toots' ? '' : `<svg class="ink" viewBox="0 0 140 140" aria-hidden="true">${INK[k]}</svg>`);
  const loot = k => `<img class="loot" alt="" src="media/loot_${k}.webp">`;
  return { LOOK, COL, DARK, S, loot, src, face, glyph, svg };
})();
