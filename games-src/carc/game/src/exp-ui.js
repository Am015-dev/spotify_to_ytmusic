// ---------- page code of the expansion boxes: the wyrm, the sprite, the lady, the magic gate, the crowns and outlaws ----------
// Everything here does nothing when the expansion state is missing (G.wyr for the wyrm, sprite, lady and gate; G.kr for the crown and outlaw).

// painted pictures, 64x64: dark #3a1a10 outline, warm fills, soft shadow under each
// the cream disc and brown rim under each orchard token (switch tr)
const FRD='<circle cx="32" cy="32" r="29" fill="#fbf1d6" stroke="#7a4a22" stroke-width="3.5"/>';
function xpSvg(n){
  const sh='<ellipse cx="32" cy="59" rx="18" ry="3.5" fill="#3a1a10" opacity=".25"/>';
  const S={
    wheel:'<circle cx="32" cy="32" r="28" fill="#8a5a2b" stroke="#5a3a1a" stroke-width="3"/><circle cx="32" cy="32" r="22" fill="none" stroke="#9aa3ab" stroke-width="3"/>'+
      '<path d="M32 32 L32 10 A22 22 0 0 1 51 21 Z" fill="#f2c94c"/><path d="M32 32 L51 21 A22 22 0 0 1 51 43 Z" fill="#3b78c2"/><path d="M32 32 L51 43 A22 22 0 0 1 32 54 Z" fill="#d49a2a"/>'+
      '<path d="M32 32 L32 54 A22 22 0 0 1 13 43 Z" fill="#6f8aa0"/><path d="M32 32 L13 43 A22 22 0 0 1 13 21 Z" fill="#8c2a22"/><path d="M32 32 L13 21 A22 22 0 0 1 32 10 Z" fill="#3b8a45"/>'+
      '<circle cx="32" cy="32" r="4" fill="#3a1a10"/>',
    wyrm:'<path d="M4 34 Q2 20 16 18 L26 30 Z" fill="#7a1c1c" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M22 32 C20 12 38 6 48 18 L40 34 Z" fill="#9b2a22" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M44 44 C52 52 58 48 60 56" fill="none" stroke="#3a1a10" stroke-width="6" stroke-linecap="round"/>'+
      '<path d="M44 44 C52 52 58 48 60 56" fill="none" stroke="#b8382b" stroke-width="2.6" stroke-linecap="round"/>'+
      '<path d="M16 36 C12 30 10 26 4 24 C8 28 12 32 14 36 Z" fill="#c9482f" stroke="#3a1a10" stroke-width="1.6" stroke-linejoin="round"/>'+
      '<path d="M18 38 C14 30 22 26 34 30 C44 34 50 34 56 40 C58 46 50 50 44 46 C36 42 26 48 20 46 Z" fill="#b8382b" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M26 44 L24 54 M36 44 L36 54" stroke="#3a1a10" stroke-width="3" stroke-linecap="round"/>'+
      '<circle cx="12" cy="27" r="2.6" fill="#ffd54a" stroke="#3a1a10" stroke-width="1.1"/><circle cx="12.6" cy="27" r="1" fill="#3a1a10"/>',
    sprite:'<circle cx="32" cy="30" r="22" fill="#fff6b0" opacity=".55"/>'+
      '<ellipse cx="18" cy="24" rx="9" ry="13" transform="rotate(-25 18 24)" fill="#f4fbff" stroke="#3a1a10" stroke-width="1.6" opacity=".9"/>'+
      '<ellipse cx="46" cy="24" rx="9" ry="13" transform="rotate(25 46 24)" fill="#f4fbff" stroke="#3a1a10" stroke-width="1.6" opacity=".9"/>'+
      '<path d="M32 28 L23 50 L41 50 Z" fill="#3b6fc4" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="20" r="6.5" fill="#f7d6b0" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M25 18 Q27 10 34 11 Q38 14 38 19 Q33 15 25 18 Z" fill="#f0c040" stroke="#3a1a10" stroke-width="1.2"/>',
    lady:'<path d="M14 34 C10 16 20 6 32 6 C44 6 54 16 50 34 L46 40 L18 40 Z" fill="#e2ae22" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<ellipse cx="32" cy="32" rx="13" ry="15" fill="#f3c9a0" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M19 26 C22 18 42 18 45 26 C40 22 24 22 19 26 Z" fill="#c4861c" stroke="#3a1a10" stroke-width="1.2"/>'+
      '<circle cx="26" cy="32" r="1.6" fill="#3a1a10"/><circle cx="38" cy="32" r="1.6" fill="#3a1a10"/>'+
      '<path d="M27 40 Q32 44 37 40" fill="none" stroke="#a8322a" stroke-width="2" stroke-linecap="round"/>',
    reeve:'<path d="M14 58 V40 Q14 30 24 28 L40 28 Q50 30 50 40 V58 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="21" r="7" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.8"/>'+
      '<ellipse cx="32" cy="15" rx="18" ry="4" fill="#5a3a20" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M24 15 Q32 6 40 15 Z" fill="#5a3a20" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M20 32 Q32 46 44 32" fill="none" stroke="#3a1a10" stroke-width="4.4"/>'+
      '<path d="M20 32 Q32 46 44 32" fill="none" stroke="#f0c040" stroke-width="2"/>'+
      '<circle cx="32" cy="42" r="3.2" fill="#f0c040" stroke="#3a1a10" stroke-width="1"/>',
    robber:'<path d="M10 22 Q10 6 32 6 Q54 6 54 22 L54 32 Q54 36 50 36 L46 36 L46 58 L39 48 L32 58 L25 48 L18 58 L18 36 L14 36 Q10 36 10 32 Z" style="fill:var(--c,#1e1a18)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<ellipse cx="23" cy="26" rx="5.5" ry="3.4" fill="#f7e6c0"/><ellipse cx="41" cy="26" rx="5.5" ry="3.4" fill="#f7e6c0"/>',
    letter:'<rect x="10" y="14" width="44" height="30" rx="14" fill="#f6ead2" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M10 20 Q32 26 54 20 M10 38 Q32 32 54 38" fill="none" stroke="#9a6a3a" stroke-width="1.4"/>'+
      '<circle cx="32" cy="32" r="7" fill="#c8372d" stroke="#3a1a10" stroke-width="1.6"/><path d="M29 32 H35" stroke="#ffd0c8" stroke-width="1.4"/>',
    cart:'<path d="M6 32 Q6 14 24 14 L40 14 Q56 14 56 32 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<rect x="6" y="32" width="50" height="10" rx="1.5" fill="#9a6a3a" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M56 38 L62 46" stroke="#3a1a10" stroke-width="3" stroke-linecap="round"/>'+
      '<circle cx="18" cy="48" r="9" fill="#5a3a20" stroke="#3a1a10" stroke-width="2"/><circle cx="18" cy="48" r="2.5" fill="#d9b070" stroke="#3a1a10" stroke-width="1"/>'+
      '<circle cx="46" cy="48" r="9" fill="#5a3a20" stroke="#3a1a10" stroke-width="2"/><circle cx="46" cy="48" r="2.5" fill="#d9b070" stroke="#3a1a10" stroke-width="1"/>',
    granary:'<rect x="11" y="32" width="42" height="24" fill="#e8d9b0" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M6 34 L32 10 L58 34 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<rect x="22" y="38" width="20" height="18" fill="#7a4a25" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M32 38 V56" stroke="#3a1a10" stroke-width="1.4"/>',
    signpost:sh+'<path d="M29 58 V14 H35 V58 Z" fill="#a9743f" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M10 18 H42 L50 25 L42 32 H10 Z" fill="#e8cf9a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M54 36 H22 L14 43 L22 50 H54 Z" fill="#e8cf9a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M16 22 H36 M16 26 H30 M18 40 H46" stroke="#3a1a10" stroke-width="1.6"/>',
    lookout:sh+'<path d="M16 58 L24 26 H40 L48 58" fill="none" stroke="#3a1a10" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="M18 26 H46 L42 16 H22 Z" fill="#a9743f" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<rect x="22" y="30" width="20" height="12" fill="#d8bd86" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M32 16 V4 M32 5 L44 8 L32 12 Z" fill="#c8372d" stroke="#3a1a10" stroke-width="1.6"/>',
    abbey2:sh+'<rect x="10" y="34" width="44" height="22" fill="#e9dcc0" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M6 36 L20 22 L34 36 Z M30 36 L44 22 L58 36 Z" fill="#3b6fc4" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M20 56 V44 Q20 40 26 40 Q32 40 32 44 V56" fill="#7a4a25" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M32 14 L38 20 L32 26 L26 20 Z" fill="#3b6fc4" stroke="#3a1a10" stroke-width="1.4"/>',
    abbey:'<ellipse cx="32" cy="52" rx="29" ry="9" fill="#9cc476" stroke="#3a1a10" stroke-width="2.2"/>'+
      '<rect x="16" y="32" width="26" height="20" fill="#ece4d2" stroke="#3a1a10" stroke-width="2"/>'+
      '<rect x="38" y="14" width="14" height="38" fill="#d8cfbb" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M37 14 L45 4 L53 14 Z" fill="#5f6670" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<rect x="43" y="22" width="4" height="6" fill="#3a1a10"/>'+
      '<path d="M26 52 V42 Q29 37 32 42 V52" fill="#7a4a25" stroke="#3a1a10" stroke-width="1.6"/>',
    crown:'<path d="M10 46 L12 22 L22 34 L32 16 L42 34 L52 22 L54 46 Z" fill="#f0c040" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<rect x="10" y="44" width="44" height="7" rx="2" fill="#d99a22" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<circle cx="12" cy="22" r="3" fill="#c8372d" stroke="#3a1a10" stroke-width="1"/><circle cx="32" cy="16" r="3" fill="#2d62b8" stroke="#3a1a10" stroke-width="1"/><circle cx="52" cy="22" r="3" fill="#3b8a45" stroke="#3a1a10" stroke-width="1"/>',
    outlaw:'<path d="M12 40 C8 18 18 6 32 6 C46 6 56 18 52 40 L50 56 L14 56 Z" fill="#7a4a25" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M18 30 C24 26 40 26 46 30 L44 38 C36 36 28 36 20 38 Z" fill="#2a1a10" stroke="#3a1a10" stroke-width="1.2"/>'+
      '<ellipse cx="25" cy="33" rx="2.6" ry="1.8" fill="#f7e6c0"/><ellipse cx="39" cy="33" rx="2.6" ry="1.8" fill="#f7e6c0"/>',
    gate:'<path d="M12 58 V30 Q12 10 32 10 Q52 10 52 30 V58 Z" fill="#9aa0a8" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M22 58 V32 Q22 20 32 20 Q42 20 42 32 V58 Z" fill="#3a2050" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<ellipse cx="32" cy="50" rx="24" ry="7" fill="#b48cff" opacity=".5"/>'+
      '<path d="M12 30 H16 M48 30 H52 M12 44 H16 M48 44 H52" stroke="#5f6670" stroke-width="2"/>',
    tower:'<rect x="8" y="30" width="48" height="24" rx="2" fill="#9a958e" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M8 40 H56 M8 48 H56 M24 30 V40 M40 40 V48" stroke="#3a1a10" stroke-width="1.4" fill="none"/>'+
      '<rect x="6" y="25" width="52" height="7" rx="1.5" fill="#b8b2aa" stroke="#3a1a10" stroke-width="1.8"/>',
    bridge:'<path d="M4 30 H60 V40 H4 Z" fill="#9a6a3a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M4 36 Q32 16 60 36" fill="none" stroke="#3a1a10" stroke-width="5" stroke-linecap="round"/>'+
      '<path d="M4 36 Q32 16 60 36" fill="none" stroke="#c9a060" stroke-width="2.2" stroke-linecap="round"/>'+
      '<path d="M16 34 V42 M32 30 V40 M48 34 V42" stroke="#3a1a10" stroke-width="2"/>',
    sign:'<circle cx="32" cy="32" r="22" fill="#e8cf74" stroke="#3a1a10" stroke-width="2"/><path d="M32 46 V20 M23 20 V28 Q23 33 32 33 Q41 33 41 28 V20" fill="none" stroke="#3a1a10" stroke-width="3" stroke-linecap="round"/>',
    fork:'<path d="M24 8 V30 M18 8 V20 Q18 26 24 26 Q30 26 30 20 V8 M24 30 V56" fill="none" stroke="#5a4a3a" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M44 6 Q52 14 50 24 L44 30 L40 24 Q38 16 44 6 Z" fill="#e8892c" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M46 14 V56" stroke="#3a1a10" stroke-width="4" stroke-linecap="round"/>',
    ferry:'<rect x="6" y="30" width="52" height="16" rx="3" fill="#a06a36" stroke="#3a1a10" stroke-width="2"/><path d="M14 31 V45 M24 31 V45 M34 31 V45 M44 31 V45" stroke="#6b4324" stroke-width="1.6"/><path d="M52 38 Q58 26 48 16" fill="none" stroke="#c9a36a" stroke-width="2.4" stroke-linecap="round"/>',
    mage:'<path d="M32 4 L44 26 H20 Z" fill="#6a3d9a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="30" r="7" fill="#e9c9a0" stroke="#3a1a10" stroke-width="1.6"/><path d="M18 60 Q18 34 32 34 Q46 34 46 60 Z" fill="#7d4fb8" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>',
    teacher:'<circle cx="32" cy="16" r="7" fill="#e9c9a0" stroke="#3a1a10" stroke-width="1.6"/><path d="M24 14 Q32 6 40 14 Z" fill="#3a2a1a" stroke="#3a1a10" stroke-width="1.2"/><path d="M18 60 Q18 30 32 28 Q46 30 46 60 Z" fill="#2e5e3a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/><rect x="24" y="38" width="16" height="12" rx="1.5" fill="#f4ecd8" stroke="#3a1a10" stroke-width="1.4"/><path d="M32 38 V50" stroke="#3a1a10" stroke-width="1"/>',
    witch:'<path d="M32 4 L44 26 H20 Z" fill="#d9822b" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="30" r="7" fill="#e9c9a0" stroke="#3a1a10" stroke-width="1.6"/><path d="M18 60 Q18 34 32 34 Q46 34 46 60 Z" fill="#e88b35" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>',
    rose:'<circle cx="32" cy="32" r="26" fill="#f4ecd2" stroke="#3a1a10" stroke-width="2"/><path d="M32 6 L37 32 L32 58 L27 32 Z M6 32 L32 27 L58 32 L32 37 Z" fill="#c8372d" stroke="#3a1a10" stroke-width="1.4" stroke-linejoin="round"/><circle cx="32" cy="32" r="4" fill="#3a1a10"/>',
    keep:'<rect x="14" y="26" width="36" height="30" fill="#b9b4ac" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M10 26 H54 V20 H48 V14 H42 V20 H36 V14 H28 V20 H22 V14 H16 V20 H10 Z" fill="#cfcac2" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<path d="M26 56 V44 Q32 38 38 44 V56" fill="#5a3a20" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M18 34 H22 M42 34 H46" stroke="#3a1a10" stroke-width="1.4"/>',
    // the hills box (ex.hi): the shepherd with his crook, a sheep and the wolf (round tokens), a hill and a vineyard
    shepherd:'<path d="M16 58 V40 Q16 30 26 28 L38 28 Q48 30 48 40 V58 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="20" r="7" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.8"/>'+
      '<path d="M25 18 Q32 9 39 18 Z" fill="#6b4a2a" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<path d="M50 58 V24 Q50 14 58 14 Q62 14 62 20" fill="none" stroke="#3a1a10" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M50 58 V24 Q50 14 58 14 Q62 14 62 20" fill="none" stroke="#d9b070" stroke-width="1.4" stroke-linecap="round"/>',
    // the circus box (ex.ci): the showmaster with his top hat in the seat's colour, the tent (also for the setup row as 'circus'), the acrobats
    esc:'<path d="M8 58 V26 Q8 8 32 8 Q56 8 56 26 V58" fill="none" stroke="#3a1a10" stroke-width="5" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="34" r="6" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M26 42 L38 42 L40 58 L24 58 Z" fill="#2f6fb0" stroke="#3a1a10" stroke-width="1.6" stroke-linejoin="round"/>',
    rat:sh+'<path d="M11 42 C2 46 4 30 12 31" fill="none" stroke="#3a1a10" stroke-width="2.6" stroke-linecap="round"/>'+
      '<ellipse cx="29" cy="41" rx="19" ry="12" fill="#9a9aa2" stroke="#3a1a10" stroke-width="2"/>'+
      '<circle cx="47" cy="34" r="9" fill="#a9a9b1" stroke="#3a1a10" stroke-width="2"/>'+
      '<circle cx="45" cy="25" r="4.4" fill="#d9b3b3" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<circle cx="52" cy="32" r="1.8" fill="#3a1a10"/><path d="M55 35 L58 36" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M22 50 V55 M34 50 V55" stroke="#3a1a10" stroke-width="2.4" stroke-linecap="round"/>',
    sling:'<path d="M6 46 L58 46" stroke="#5a3a1a" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="46" r="9" fill="#a0692e" stroke="#3a1a10" stroke-width="2.5"/><circle cx="48" cy="46" r="9" fill="#a0692e" stroke="#3a1a10" stroke-width="2.5"/><circle cx="16" cy="46" r="3" fill="#5a3a1a"/><circle cx="48" cy="46" r="3" fill="#5a3a1a"/>'+'<path d="M20 26 Q32 6 44 26" fill="none" stroke="#3a1a10" stroke-width="2.5" stroke-linecap="round"/><path d="M22 26 Q32 14 42 26 Q32 36 22 26 Z" fill="#c9a66b" stroke="#3a1a10" stroke-width="2"/><circle cx="32" cy="24" r="5" fill="#8f8f8f" stroke="#3a1a10" stroke-width="2"/>',
    flea:'<circle cx="32" cy="32" r="29" fill="#7a1c1c" stroke="#3a1a10" stroke-width="3.5"/>'+
      '<ellipse cx="32" cy="36" rx="9" ry="12" fill="#3a1a10"/><circle cx="32" cy="22" r="4.5" fill="#3a1a10"/>'+
      '<path d="M23 30 L14 26 M41 30 L50 26 M23 38 L14 42 M41 38 L50 42 M24 46 L17 52 M40 46 L47 52" stroke="#3a1a10" stroke-width="2" stroke-linecap="round"/>',
    runner:sh+'<path d="M8 22 H18 M6 32 H16 M10 42 H18" fill="none" stroke="#3a1a10" stroke-width="2" stroke-linecap="round"/>'+
      '<circle cx="38" cy="13" r="6.5" fill="#f7d6b0" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M36 22 L30 38 L40 44 L34 56 M30 38 L20 34 M38 30 L50 26" fill="none" stroke="#3a1a10" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M36 22 L30 38 L40 44 L34 56 M30 38 L20 34 M38 30 L50 26" fill="none" stroke="#3b6fc4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    giftbox:sh+'<rect x="14" y="26" width="36" height="30" rx="2" fill="#2f8f4e" stroke="#3a1a10" stroke-width="2"/>'+
      '<rect x="14" y="20" width="36" height="8" rx="2" fill="#3fa862" stroke="#3a1a10" stroke-width="2"/>'+
      '<rect x="29" y="20" width="6" height="36" fill="#e0412f"/><path d="M32 20 C24 8 16 14 26 20 M32 20 C40 8 48 14 38 20" fill="none" stroke="#e0412f" stroke-width="3" stroke-linecap="round"/>',
    firework:'<g stroke="#e0412f" stroke-width="3" stroke-linecap="round"><path d="M32 30 V10 M32 30 V50 M32 30 L14 20 M32 30 L50 20 M32 30 L14 40 M32 30 L50 40"/></g>'+
      '<circle cx="32" cy="30" r="4.5" fill="#ffd54a" stroke="#3a1a10" stroke-width="1.2"/>',
    camp:'<path d="M8 58 L32 14 L56 58 Z" fill="#c9a26a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M32 58 V36 M32 36 L24 58 M32 36 L40 58" fill="none" stroke="#3a1a10" stroke-width="1.6"/>',
    shrine:'<path d="M12 58 V30 L32 14 L52 30 V58 Z" fill="#e8dcc0" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<rect x="26" y="38" width="12" height="20" fill="#7a4a2a" stroke="#3a1a10" stroke-width="1.4"/>',
    showmaster:'<path d="M16 58 V40 Q16 30 26 28 L38 28 Q48 30 48 40 V58 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="20" r="7" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.8"/>'+
      '<rect x="22" y="14" width="20" height="4" rx="1" fill="#2a1a10" stroke="#3a1a10" stroke-width="1.2"/>'+
      '<rect x="25" y="3" width="14" height="11" fill="#2a1a10" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<path d="M25 9 H39" stroke="var(--c,#c8372d)" stroke-width="2.4"/>',
    tent:'<path d="M32 8 L6 54 H32 Z" fill="#c8372d" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M32 8 L58 54 H32 Z" fill="#fbf4e2" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M26 54 V42 Q32 36 38 42 V54" fill="#5a3a20" stroke="#3a1a10" stroke-width="1.4"/>',
    acro:'<path d="M4 58 V40 Q4 32 13 32 Q22 32 22 40 V58 Z M42 58 V40 Q42 32 51 32 Q60 32 60 40 V58 Z M24 38 V28 Q24 22 32 22 Q40 22 40 28 V38 Z" style="fill:var(--c,#c8372d)" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<circle cx="13" cy="25" r="6" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.5"/><circle cx="51" cy="25" r="6" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.5"/><circle cx="32" cy="15" r="6" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.5"/>',
    shadow:'<path d="M16 58 V40 Q16 30 26 28 L38 28 Q48 30 48 40 V58 Z" style="fill:var(--c,#c8372d);opacity:.5" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="20" r="7" fill="#f3c9a0" opacity=".5" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/>',
    house:'<path d="M12 30 L32 14 L52 30 V56 H12 Z" fill="#e8cfa2" stroke="#3a1a10" stroke-width="2.4" stroke-linejoin="round"/>'+
      '<path d="M8 31 L32 12 L56 31 L52 34 L32 18 L12 34 Z" fill="#b24a2c" stroke="#3a1a10" stroke-width="1.6" stroke-linejoin="round"/>'+
      '<rect x="27" y="40" width="10" height="16" fill="#7a4a2a" stroke="#3a1a10" stroke-width="1.6"/>',
    minitower:'<rect x="20" y="16" width="24" height="42" fill="#d9cdb4" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M18 16 L32 4 L46 16 Z" fill="#b24a2c" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<rect x="29" y="40" width="6" height="10" fill="#7a4a2a"/>',
    shed:'<rect x="12" y="32" width="40" height="26" fill="#c9a26a" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M8 34 L32 22 L56 34 Z" fill="#7a4a2a" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<rect x="26" y="42" width="12" height="16" fill="#5a3a20" stroke="#3a1a10" stroke-width="1.4"/>',
    sheep:'<circle cx="32" cy="32" r="24" fill="#fbf4e2" stroke="#3a1a10" stroke-width="2"/>'+
      '<ellipse cx="32" cy="34" rx="12" ry="9" fill="#fff" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<circle cx="24" cy="26" r="5" fill="#5a4334" stroke="#3a1a10" stroke-width="1.2"/>'+
      '<circle cx="23" cy="25" r="1" fill="#fff"/>',
    wolf:'<circle cx="32" cy="32" r="24" fill="#7d8590" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M16 20 L22 10 L28 20 Z M36 20 L42 10 L48 20 Z" fill="#5a6068" stroke="#3a1a10" stroke-width="1.4" stroke-linejoin="round"/>'+
      '<ellipse cx="32" cy="36" rx="13" ry="10" fill="#9aa2ab" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<circle cx="26" cy="30" r="2" fill="#ffd54a" stroke="#3a1a10" stroke-width=".8"/><circle cx="38" cy="30" r="2" fill="#ffd54a" stroke="#3a1a10" stroke-width=".8"/>'+
      '<path d="M29 42 L32 45 L35 42" fill="none" stroke="#3a1a10" stroke-width="1.4"/>',
    hill:'<path d="M6 54 Q18 22 32 22 Q46 22 58 54 Z" fill="#6f9c4a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M20 44 Q28 34 36 36" fill="none" stroke="#9cc476" stroke-width="2" stroke-linecap="round"/>',
    vine:'<path d="M8 46 H56" stroke="#7a5233" stroke-width="2.6" stroke-linecap="round"/>'+
      '<path d="M16 46 V36 M32 46 V36 M48 46 V36" stroke="#6a4427" stroke-width="2.4"/>'+
      '<circle cx="16" cy="32" r="6" fill="#7f9c42" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<circle cx="32" cy="32" r="6" fill="#8aa54c" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<circle cx="48" cy="32" r="6" fill="#7f9c42" stroke="#3a1a10" stroke-width="1.4"/>',
    chain:'<ellipse cx="22" cy="30" rx="10" ry="6" fill="none" stroke="#3a1a10" stroke-width="6"/><ellipse cx="42" cy="30" rx="10" ry="6" fill="none" stroke="#3a1a10" stroke-width="6"/>'+
      '<ellipse cx="22" cy="30" rx="10" ry="6" fill="none" stroke="#8a919a" stroke-width="3"/><ellipse cx="42" cy="30" rx="10" ry="6" fill="none" stroke="#8a919a" stroke-width="3"/>'+
      '<path d="M26 33 L38 27" stroke="#3a1a10" stroke-width="5"/><path d="M26 33 L38 27" stroke="#8a919a" stroke-width="2"/>',
    // the gold box (ex.go): a gold bar; the glider box (ex.fl): a yellow kite
    coins:'<ellipse cx="22" cy="46" rx="13" ry="5" fill="#e0a830" stroke="#3a1a10" stroke-width="2"/><ellipse cx="22" cy="41" rx="13" ry="5" fill="#f0c040" stroke="#3a1a10" stroke-width="2"/><ellipse cx="40" cy="44" rx="13" ry="5" fill="#e0a830" stroke="#3a1a10" stroke-width="2"/><ellipse cx="40" cy="39" rx="13" ry="5" fill="#f0c040" stroke="#3a1a10" stroke-width="2"/><ellipse cx="31" cy="30" rx="13" ry="5" fill="#f0c040" stroke="#3a1a10" stroke-width="2"/>',
    gold:'<path d="M8 42 L16 24 H48 L56 42 Z" fill="#f0c040" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M16 24 L22 14 H54 L48 24 Z" fill="#ffe27a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M22 33 H42" stroke="#d99a22" stroke-width="2"/>',
    glider:'<path d="M32 6 L56 30 L32 54 L8 30 Z" fill="#ffd23f" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M32 6 V54 M8 30 H56" stroke="#3a1a10" stroke-width="1.4"/>'+
      '<path d="M32 54 V62" stroke="#3a1a10" stroke-width="2" stroke-linecap="round"/>',
    // the orchard tokens (switch tr): one round token, cream disc with a brown rim, and its fruit
    fruit1:FRD+'<path d="M32 22 C22 14 12 20 14 34 C16 48 26 50 32 46 C38 50 48 48 50 34 C52 20 42 14 32 22Z" fill="#c8372d" stroke="#3a1a10" stroke-width="1.8"/><path d="M32 22 C32 16 34 12 38 10" fill="none" stroke="#5a3a20" stroke-width="2"/><path d="M36 14 C42 8 48 10 48 10 C46 16 40 18 36 14Z" fill="#4a8a3a" stroke="#3a1a10" stroke-width="1.2"/>',
    fruit2:FRD+'<path d="M32 20 V12" stroke="#5a3a20" stroke-width="2"/><circle cx="24" cy="26" r="6" fill="#4b2a5c" stroke="#3a1a10" stroke-width="1.4"/><circle cx="40" cy="26" r="6" fill="#4b2a5c" stroke="#3a1a10" stroke-width="1.4"/><circle cx="32" cy="38" r="6" fill="#4b2a5c" stroke="#3a1a10" stroke-width="1.4"/><circle cx="22" cy="45" r="5" fill="#4b2a5c" stroke="#3a1a10" stroke-width="1.2"/><circle cx="42" cy="45" r="5" fill="#4b2a5c" stroke="#3a1a10" stroke-width="1.2"/>',
    fruit3:FRD+'<path d="M22 28 Q30 14 34 12 M42 36 Q40 26 34 12" fill="none" stroke="#3a6a2a" stroke-width="2"/><circle cx="22" cy="40" r="9" fill="#b8202a" stroke="#3a1a10" stroke-width="1.6"/><circle cx="42" cy="38" r="9" fill="#b8202a" stroke="#3a1a10" stroke-width="1.6"/>',
    fruit4:FRD+'<ellipse cx="32" cy="34" rx="16" ry="18" fill="#5b5fb8" stroke="#3a1a10" stroke-width="1.8"/><path d="M32 16 Q34 10 40 10" fill="none" stroke="#5a3a20" stroke-width="2"/>',
    fruit5:FRD+'<ellipse cx="32" cy="34" rx="16" ry="16" fill="#f0902e" stroke="#3a1a10" stroke-width="1.8"/><path d="M32 18 V50" stroke="#b0561a" stroke-width="1.6"/>',
    fruit6:FRD+'<path d="M32 18 C20 18 16 30 18 38 C20 50 46 50 46 38 C48 30 44 18 32 18Z" fill="#e8c930" stroke="#3a1a10" stroke-width="1.8"/><path d="M32 18 V12" stroke="#5a3a20" stroke-width="2"/>',
    // the tunnel (switch tu): a round stone arch with a dark hole
    tunnel:'<path d="M8 58 V34 C8 14 56 14 56 34 V58 Z" fill="#8a8478" stroke="#3a1a10" stroke-width="2.2" stroke-linejoin="round"/>'+
      '<path d="M16 58 V36 C16 22 48 22 48 36 V58 Z" fill="#2a2420" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M10 34 C12 18 52 18 54 34" fill="none" stroke="#b5ae9f" stroke-width="2.4" stroke-linecap="round"/>'+
      '<path d="M22 30 V58 M32 26 V58 M42 30 V58" stroke="#6a655a" stroke-width="1.2"/>',
    // the second river (switch r2): a blue river that forks in two on green
    river2:'<rect x="0" y="0" width="64" height="64" rx="8" fill="#6fae4f" stroke="#3a1a10" stroke-width="1.6"/>'+
      '<path d="M32 60 C32 46 32 40 32 34 C32 26 16 22 12 8" fill="none" stroke="#3a1a10" stroke-width="10" stroke-linecap="round"/>'+
      '<path d="M32 60 C32 46 32 40 32 34 C32 26 16 22 12 8" fill="none" stroke="#4aa3e0" stroke-width="6" stroke-linecap="round"/>'+
      '<path d="M32 34 C36 26 46 24 52 8" fill="none" stroke="#3a1a10" stroke-width="10" stroke-linecap="round"/>'+
      '<path d="M32 34 C36 26 46 24 52 8" fill="none" stroke="#4aa3e0" stroke-width="6" stroke-linecap="round"/>',
    overseer:'<ellipse cx="32" cy="50" rx="16" ry="6" fill="#5a4a3a" stroke="#3a1a10" stroke-width="2"/>'+
      '<path d="M22 50 L22 30 Q22 26 32 26 Q42 26 42 30 L42 50 Z" fill="#2f3a6a" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/>'+
      '<circle cx="32" cy="20" r="6" fill="#f3c9a0" stroke="#3a1a10" stroke-width="1.8"/>'+
      '<path d="M22 16 L42 16 L40 2 L24 2 Z" fill="#141414" stroke="#3a1a10" stroke-width="1.8" stroke-linejoin="round"/>'+
      '<rect x="20" y="15" width="24" height="3" fill="#141414"/>'
  };
  // the city festival: a white-grey hall with a blue lily; the wager chip: cream cloth, two red stripes, a 4
  S.hall='<rect x="12" y="30" width="40" height="22" fill="#b9b6b2" stroke="#3a1a10" stroke-width="2"/><path d="M8 31 L32 12 L56 31 Z" fill="#9a9793" stroke="#3a1a10" stroke-width="2" stroke-linejoin="round"/><rect x="27" y="40" width="10" height="12" fill="#6f6b68"/><path d="M32 22 Q27 17 32 13 Q37 17 32 22 Z" fill="#2d62b8" stroke="#1d3f7a" stroke-width="1"/>';
  S.chip='<rect x="10" y="16" width="44" height="32" rx="6" fill="#f6ead2" stroke="#3a1a10" stroke-width="2.2"/><rect x="10" y="24" width="44" height="4" fill="#c8372d"/><rect x="10" y="36" width="44" height="4" fill="#c8372d"/><text x="32" y="34" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#3a1a10">4</text>';
  const body=(n==='circus'?S.tent:S[n])||'';
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+(n==='crown'||n==='outlaw'||n==='gate'?'':sh)+body+'</svg>';
}

// place a neutral piece on the overlay; it slides from its old place when the place changed
function xpPlace(el,wx,wy,o){
  const old=el._o,fresh=!el.isConnected;
  if(fresh)addOv(el,wx,wy,o);
  else el._o={wx,wy,dx:o.dx||0,dy:o.dy||0};
  if(!fresh&&old&&(old.wx!==wx||old.wy!==wy)&&showOn()&&!UI.reduce&&el.animate){
    const s=UI.view.s,ox=(old.wx+old.dx-wx-(o.dx||0))*s,oy=(old.wy+old.dy-wy-(o.dy||0))*s;
    el.animate([{translate:`${ox}px ${oy}px`},{translate:'0 0'}],{duration:pace(520),easing:'ease-in-out'});
  }
}

// the wyrm and the sprite on the map
function renderNeutrals(){
  if(!G)return;
  if(G.wyr)renderWyrm();
  renderTowers();
  if(G.ex&&G.ex.hi)renderFlocks();   // the hills box: the sheep badge by each shepherd (the old badges go away when a flock is gone)
  if(G.keeps&&G.keeps.length)renderKeeps();
  else if(G.ex&&G.ex.sp)renderKeeps();   // no keeps left (a new game): the old keep elements go away
  if(G.ex&&G.ex.ci)renderCircus();
  if(G.bl)renderHouses();
  if(G.mag)renderMage();
  if(G.fer)renderFerries();
  if(G.bets)renderBets();
  if(G.cap)renderCapital();
  if(G.whl)renderWheel();
  if(G.fv)renderFever();
  if(G.tun)renderTunnels();
  if(G.ex&&G.ex.tr)renderFruit();
  if(G.ex&&G.ex.go)renderGold();
  if(G.ex&&G.ex.sc)renderTeacher();
}
// the teacher in the schoolhouse (switch sc): an npc figure between the two school tiles while he is at school; no pointer events
function renderTeacher(){
  if(!G||!G.tea)return;
  $('#ov').querySelectorAll('.school-fig').forEach(e=>e.remove());
  if(G.tea.at!=='school')return;
  const e=document.createElement('div');e.className='npc school-fig';e.style.pointerEvents='none';e.innerHTML=xpSvg('teacher');addOv(e,200,50)}
// the gold on the tiles (switch go): a small gold bar in the lower left of each tile, the number beside it when more than one
function renderGold(){
  const ov=$('#ov');if(!ov||!G)return;
  const have={};for(const e of ov.querySelectorAll('.npc.gold'))have[e._id]=e;
  for(const k in (G.gold||{})){
    const n=G.gold[k];if(!n)continue;
    const [x,y]=unkey(k),id=k+'|'+n;
    let el=have[id];
    if(!el){el=document.createElement('div');el.className='npc gold';el.setAttribute('role','img');el.setAttribute('aria-label',n>1?n+' gold bars':'Gold bar');el.innerHTML=xpSvg('gold')+(n>1?'<b>'+n+'</b>':'');el._id=id}
    xpPlace(el,x*100+16,y*100+84,{});delete have[id];
  }
  for(const id in have)have[id].remove();
  placeOverlay()}
// little buildings (switch lb): the houses, towers and sheds on each tile, in its lower right corner, one beside the next
const HOUSE_KIND={h:['house','House'],t:['minitower','Tower'],s:['shed','Shed']};
function renderHouses(){
  const ov=$('#ov');if(!ov||!G)return;
  const have={};for(const e of ov.querySelectorAll('.npc.bldg'))have[e._id]=e;
  for(const k in G.bl){
    const [x,y]=unkey(k);
    (G.bl[k]||[]).slice(0,3).forEach((b,i)=>{
      const id=k+'|'+i+'|'+b;let el=have[id];
      if(!el){el=document.createElement('div');el.className='npc bldg';el.setAttribute('role','img');el.setAttribute('aria-label',HOUSE_KIND[b][1]);el.innerHTML=xpSvg(HOUSE_KIND[b][0]);el._id=id}
      xpPlace(el,x*100+91-i*19,y*100+91,{});delete have[id];
    });
  }
  for(const id in have)have[id].remove();
  placeOverlay()}
// the circus box (ex.ci): the tent on the middle of its tile (no value shown), and the acrobats of each stack
function renderCircus(){
  const ov=$('#ov');if(!ov||!G)return;
  const at=G.cir&&G.cir.at;
  let tent=ov.querySelector('.npc.tent');
  if(at!=null){
    const [x,y]=unkey(at);
    if(!tent){tent=document.createElement('div');tent.className='npc tent';tent.setAttribute('role','img');tent.setAttribute('aria-label','The circus tent');tent.innerHTML=xpSvg('tent')}
    xpPlace(tent,x*100+50,y*100+50,{});
  }else if(tent)tent.remove();
  const acr=G.acr||{},have={};
  for(const e of ov.querySelectorAll('.npc.acro'))have[e._id]=e;
  for(const k in acr){
    const [x,y]=unkey(k);
    (acr[k]||[]).slice(0,3).forEach((seat,i)=>{
      const id=k+'|'+i+'|'+seat,[sx,sy]=i===0?[38,50]:i===1?[62,50]:[50,31];
      let el=have[id];
      if(!el){el=document.createElement('div');el.className='npc acro';el.setAttribute('role','img');el.setAttribute('aria-label','Acrobat');el.style.setProperty('--c',PCOL[seat]);el.innerHTML=pcHtml('meeple',seat);el._id=id}
      xpPlace(el,x*100+sx,y*100+sy,{});delete have[id];
    });
  }
  for(const id in have)have[id].remove();
  placeOverlay()}
function renderWyrm(){
  const ov=$('#ov');if(!ov)return;
  const wyrEl=ov.querySelector('.npc.wyrm'),sprEl=ov.querySelector('.npc.sprite');
  if(!Object.keys(UI.tl||{}).length){if(wyrEl)wyrEl.remove();if(sprEl)sprEl.remove();return}
  if(G.wyr.at!=null){
    const [x,y]=unkey(G.wyr.at);
    let el=wyrEl;
    if(!el){el=document.createElement('div');el.className='npc wyrm';el.setAttribute('role','img');el.setAttribute('aria-label','The wyrm');el.innerHTML=xpSvg('wyrm')}
    xpPlace(el,x*100+50,y*100+50,{});
  }else if(wyrEl)wyrEl.remove();
  if(G.spr){
    let wx,wy,o={};
    const acro=!!(G.spr.id&&String(G.spr.id).startsWith('acro:'));   // a sprite on an acrobat stack: beside the middle of its tile, no figure
    const f=!acro&&G.spr.id&&G.figs.find(q=>q.s+q.k+q.p===G.spr.id);
    if(f){[wx,wy]=spotWorld(G.sk[f.s],G.sl[f.s]);o={dx:24,dy:-26}}
    else{const [x,y]=unkey(G.spr.k);wx=x*100+78;wy=y*100+22}
    let el=sprEl;
    if(!el){el=document.createElement('div');el.className='npc sprite';el.setAttribute('role','img');el.setAttribute('aria-label','The sprite');el.innerHTML=xpSvg('sprite')}
    xpPlace(el,wx,wy,o);
  }else if(sprEl)sprEl.remove();
  placeOverlay();
}

// the tower box: the base of a tower on its tile (the mark turned with the tile)
function towBase(q){const T=G.tiles[q];if(!T)return null;const m=buildGeo(T.t).marks.find(z=>z.k==='base');if(!m)return null;
  const [x,y]=unkey(q),[px,py]=rotP([m.x,m.y],T.r);return [x*100+px,y*100+py]}
// the stack of floors (at most 5 drawn), the round badge with the number, and the top figure standing on it
function towHtml(W){const n=Math.min(W.h,5);let blk='';
  for(let i=0;i<n;i++)blk+=`<rect x="7" y="${106-9*(i+1)}" width="34" height="9" fill="#a8a195" stroke="#3a1a10" stroke-width="1.4"/>`;
  const svg=`<svg viewBox="0 0 48 110" aria-hidden="true"><ellipse cx="24" cy="108" rx="22" ry="3" fill="#3a1a10" opacity=".25"/>${blk}<circle cx="39" cy="${100-9*n}" r="8.5" fill="#fff6e0" stroke="#3a1a10" stroke-width="1.6"/><text x="39" y="${104-9*n}" text-anchor="middle" font-size="11" font-weight="700" fill="#3a1a10" font-family="sans-serif">${W.h}</text></svg>`;
  const top=W.f?`<div class="tw-top" style="bottom:${4+9*n}px">${pcHtml(FIGICON[W.f.k],W.f.p)}</div>`:'';
  return svg+top}
// one tower element per tower with floors; the picture is rebuilt only when the floors or the top figure change
function renderTowers(){
  const ov=$('#ov');if(!ov||!G)return;
  const have={};for(const e of ov.querySelectorAll('.npc.tower'))have[e._q]=e;
  for(const q in (G.tow||{})){const W=G.tow[q];if(!W||!(W.h>0))continue;const base=towBase(q);if(!base)continue;
    let el=have[q];if(!el){el=document.createElement('div');el.className='npc tower';el.setAttribute('role','img');el._q=q}
    const sig=W.h+'|'+(W.f?W.f.p+':'+W.f.k:'-');
    if(el._sig!==sig){el._sig=sig;el.innerHTML=towHtml(W);el.setAttribute('aria-label',`Tower, ${W.h} floor${W.h===1?'':'s'}`)}
    xpPlace(el,base[0],base[1],{dy:-55});delete have[q]}
  for(const q in have)have[q].remove();
  placeOverlay()}
// the key of the tile a expansion move stands on (a tower move names its tile by q)
const xpKey=m=>m.s!=null?G.sk[m.s]:m.q!=null?m.q:m.ac!=null?m.ac:m.k;
// a prisoner or a tower top to take: a glowing ring with the figure, 'Take' (own ones 'Take back') or the label on the tower
function capGlow(m,wx,wy,owner,k,dy){const me=sideToAct(),own=owner===me;
  const b=document.createElement('button');b.className='fglow xp';b._m=m;b.style.setProperty('--c',PCOL[owner]);
  b.setAttribute('aria-label',own?'Take back':'Take');b.innerHTML=pcHtml(FIGICON[k],owner);
  const a=document.createElement('span');a.className='flab';a.textContent=own?'Take back':'Take';b.appendChild(a);
  b.addEventListener('click',()=>onCap(m));addOv(b,wx,wy,{dy:dy||0});return b}
// the taking step: a ring on each figure or tower top that the new floors reach
function capSpots(){
  for(const e of [...$('#ov').children])if(e.classList.contains('fglow')&&e.classList.contains('xp'))e.remove();
  if(!G||!myTurn('cap'))return;
  for(const m of validMoves(sideToAct())){
    if(m.act==='cap'){const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p);if(!f)continue;const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);capGlow(m,wx,wy,f.p,f.k,0)}
    else if(m.act==='capacro'){const seats=(G.acr||{})[m.k]||[],n=seats.length||1,i=Math.max(0,seats.indexOf(m.p));const [ax,ay]=unkey(m.k);capGlow(m,ax*100+50+(i-(n-1)/2)*26,ay*100+50,m.p,'f',0)}
    else if(m.act==='captop'){const W=G.tow[m.q],[wx,wy]=towBase(m.q)||[0,0];if(!W||!W.f)continue;capGlow(m,wx,wy,W.f.p,W.f.k,-(9*Math.min(W.h,5)+36))}
  }
  placeOverlay()}
// the camera frames the figures and tower tops that the new floor reaches
function capCam(){
  if(!G||!myTurn('cap'))return;
  const keys=new Set([G.cur.cap]);
  for(const m of validMoves(sideToAct()))if(m.act==='cap'||m.act==='captop'||m.act==='capacro')keys.add(xpKey(m));
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
function onCap(m){if(UI.moved||!myTurn('cap'))return;buzz(10);performMove(m,sideToAct());markSeen()}

// ---------- the abbey box: the abbey tile, the reeve, the cart and the granaries ----------
// a figure's piece in its player's colour (the reeve's coat, the cart's cover, the granary roof)
function xpPiece(k,seat){return '<span class="pc xpp" style="--c:'+PCOL[seat]+'">'+xpSvg({may:'reeve',car:'cart',brn:'granary',shp:'shepherd',shw:'showmaster',ph:'shadow',shadow:'shadow'}[k])+'</span>'}
function xpClearSpots(){for(const e of [...$('#ov').children])if(e.classList.contains('fglow')&&e.classList.contains('xp'))e.remove()}
function xpGlowBtn(m,s,wx,wy,html,label,aria,onClick){
  const b=document.createElement('button');b.className='fglow xp';b._m=m;b.style.setProperty('--c',PCOL[s]);
  b.setAttribute('aria-label',aria);b.innerHTML=html;
  const a=document.createElement('span');a.className='flab';a.textContent=label;b.appendChild(a);
  b.addEventListener('click',onClick);addOv(b,wx,wy);return b}

// the draw step: a button on every hole where the abbey can go
function preSpots(){
  xpClearSpots();
  if(!G||!myTurn('pre'))return;
  const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.act!=='abbey')continue;
    xpGlowBtn(m,s,m.x*100+50,m.y*100+50,xpSvg('abbey'),'Abbey','Lay the abbey here',()=>{if(!UI.moved)performMove(m,sideToAct())});
  }
  placeOverlay()}
// the big button under the map: draw a tile, or keep the abbey when only pass is offered
function preHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!myTurn('pre'))return;
  const ms=validMoves(sideToAct()),draw=ms.find(m=>m.act==='draw'),pass=ms.find(m=>m.act==='pass');
  const m=draw||pass;if(!m)return;
  const b=document.createElement('button');b.id='hskip';b.type='button';b.className='btn big';
  b.textContent=draw?'Draw a tile':'No abbey';
  b.addEventListener('click',()=>{if(!UI.moved)performMove(m,sideToAct())});
  h.appendChild(b)}
// the camera frames the holes of the abbey and the newest tile
function preCam(){
  if(!G||!myTurn('pre'))return;
  const keys=new Set([G.order[G.order.length-1]]);
  for(const m of validMoves(sideToAct()))if(m.act==='abbey')keys.add(key(m.x,m.y));
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}

// the cart step: a glowing cart on each feature the cart can drive to
function cartSpots(){
  xpClearSpots();
  if(!G||!myTurn('cart'))return;
  const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.act!=='cart'||m.s<0)continue;
    const k=G.sk[m.s],T=G.tiles[k],[wx,wy]=spotWorld(k,G.sl[m.s]);
    const label=FEATW[TSEG[T.t][G.sl[m.s]].ty]||'';
    xpGlowBtn(m,s,wx,wy,xpPiece('car',s),label,'Drive the cart here',()=>onCart(m));
  }
  placeOverlay()}
// the big button: the cart goes home (s -1)
function cartHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!myTurn('cart'))return;
  const m=validMoves(sideToAct()).find(q=>q.act==='cart'&&q.s===-1);if(!m)return;
  const b=document.createElement('button');b.id='hskip';b.type='button';b.className='btn big';
  b.textContent='Take the cart home';
  b.addEventListener('click',()=>{if(!UI.moved)performMove(m,sideToAct())});
  h.appendChild(b)}
// the camera frames the features the cart can reach and the newest tile
function cartCam(){
  if(!G||!myTurn('cart'))return;
  const keys=new Set([G.cur.k]);
  for(const m of validMoves(sideToAct()))if(m.act==='cart'&&m.s>=0)keys.add(G.sk[m.s]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
function onCart(m){if(UI.moved||!myTurn('cart'))return;buzz(10);performMove(m,sideToAct());markSeen()}

// ---------- the bridge box (switch ex.sp): bridges while placing, keeps on a small town ----------
// the bridge placements as glow entries: one per x,y,r, the bridge on the new tile first
function bridgeLegal(){const seen={},out=[],L=bridgePlacements(G.cur.t,G.cur.p,!!G.cur.bridged);
  const rank=q=>q.b[0]===key(q.x,q.y)?0:1;L.sort((a,b)=>rank(a)-rank(b));
  for(const q of L){const id=q.x+','+q.y+','+q.r;if(seen[id])continue;seen[id]=1;out.push({x:q.x,y:q.y,r:q.r,b:q.b})}
  return out}
// the move for a tapped or dropped spot: a bridge placement keeps its b
function placeMove(x,y,r){const e=UI.legal.find(q=>q.x===x&&q.y===y&&q.r===r&&q.b);return e?{act:'place',x,y,r,b:e.b}:{act:'place',x,y,r}}
// the bridge button in the tray (step fig): a glowing bridge on each tile it can go on; two axes on one tile sit 28 px apart
function bridgeSpots(p){
  if(!G||!myTurn('fig'))return;
  for(const m of figMoves(p)){
    if(m.act!=='bridge')continue;
    const [x,y]=unkey(m.k),both=figMoves(p).some(q=>q.act==='bridge'&&q.k===m.k&&q.a!==m.a);
    const wx=x*100+50+(both?(m.a===0?-28:28):0);
    xpGlowBtn(m,p,wx,y*100+50,xpSvg('bridge'),'Bridge',`Lay a bridge ${m.a===0?'north and south':'east and west'} here`,()=>onExtra(m));
  }
  placeOverlay()}
// the siege and festival buttons in the tray (step fig): a glow on each follower that may slip out, or on each own figure to take home
function escSpots(p){
  if(!G||!myTurn('fig'))return;
  for(const m of figMoves(p)){
    if(m.act!=='esc')continue;
    const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,p,wx,wy,xpSvg('esc'),'Escape','Slip this follower out of the town',()=>onExtra(m));
  }
  placeOverlay()}
function backSpots(p){
  if(!G||!myTurn('fig'))return;
  for(const m of figMoves(p)){
    if(m.act!=='back')continue;
    const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,p,wx,wy,xpSvg('firework'),'Take home','Take this figure home',()=>onExtra(m));
  }
  placeOverlay()}
// the camera frames the siege or festival spots and the newest tile
function festCam(){
  if(!G||!myTurn('fig'))return;
  const keys=new Set([G.cur.k]);
  for(const m of figMoves(sideToAct()))if((m.act==='esc'||m.act==='back')&&m.s!=null)keys.add(G.sk[m.s]);
  if(keys.size<2)return;
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the keep step: a glowing keep on each town tile; a tap builds the keep
function keepAns(yes){if(UI.moved||!myTurn('keep'))return;buzz(10);performMove({act:'keep',yes},sideToAct());markSeen()}
function keepSpots(){
  if(!G||!myTurn('keep'))return;
  const s=sideToAct(),F=G.fd[G.cur.keepQ[0].r];
  for(const k of (F&&F.tiles)||[]){
    const [x,y]=unkey(k);
    xpGlowBtn({act:'keep',yes:1},s,x*100+50,y*100+50,xpSvg('keep'),'Keep','Build a keep here',()=>keepAns(1));
  }
  placeOverlay()}
// the big buttons: build the keep, or score the town as it is
function keepHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!myTurn('keep'))return;
  const mk=(id,txt,yes)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='btn big';b.textContent=txt;b.addEventListener('click',()=>keepAns(yes));return b};
  h.appendChild(mk('hkeep','Build a keep',1));h.appendChild(mk('hscore','Score the town',0))}
// the camera frames the two town tiles
function keepCam(){
  if(!G||!myTurn('keep'))return;
  const F=G.fd[G.cur.keepQ[0].r];
  tweenView(frameCells(((F&&F.tiles)||[G.cur.k]).map(unkey),GLOWMIN(),CAMMAX()),400)}

// ---------- peasant risings (switch ri): protect a follower, in the tray (data-k 'prot') ----------
function protTap(){if(!G||!myTurn('fig'))return;UI.prot=!UI.prot;sfx('click');renderFigSpots();renderHand();renderStatus();
  // the camera shows the new tile and the followers that can be protected (the 9 nearest)
  if(UI.prot){const [cx,cy]=unkey(G.cur.k),near=[...new Set(figMoves(G.cur.p).filter(m=>m.act==='prot').map(m=>G.sk[m.s]))].map(unkey).sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy)).slice(0,9);
    tweenView(frameCells([[cx,cy],...near],GLOWMIN(),CAMMAX()),400)}}
function protAns(m){if(UI.moved||!myTurn('fig'))return;buzz(10);performMove(m,sideToAct());markSeen()}
// the protect mode: 'pr' moves on the new tile (label -4), and a glow on each figure named by a 'prot' move (label -2)
function protSpots(p,FM){
  for(const m of FM){
    if(m.act==='prot'){const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===p);if(!f)continue;const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);xpGlowBtn(m,p,wx,wy,pcHtml(FIGICON[m.k]||'meeple',p),'−2','Protect this follower for 2 points',()=>protAns(m))}
  }
  placeOverlay()}
// ---------- tunnels (switch tu): a token on a tunnel mouth, in the tray (data-k 'tun') ----------
// the mouth of road segment l: 26 units in from the road's side, towards the middle of the tile
function tunPos(k,l){const T=G.tiles[k],[x,y]=unkey(k),E=TSEG[T.t][l].e.map(i=>rotP(MID[i],T.r));const ex=E.reduce((a,p)=>a+p[0],0)/E.length,ey=E.reduce((a,p)=>a+p[1],0)/E.length,dx=ex-50,dy=ey-50,d=Math.hypot(dx,dy)||1;return [x*100+ex-dx/d*26,y*100+ey-dy/d*26]}
function tunTap(){if(!G||!myTurn('fig'))return;UI.tun=!UI.tun;sfx('click');renderFigSpots();renderHand();renderStatus();
  // the camera shows the new tile and the mouths that can take a token (the 9 nearest)
  if(UI.tun){const [cx,cy]=unkey(G.cur.k),near=figMoves(G.cur.p).filter(m=>m.act==='tun').sort((a,b)=>Math.hypot(unkey(a.k)[0]-cx,unkey(a.k)[1]-cy)-Math.hypot(unkey(b.k)[0]-cx,unkey(b.k)[1]-cy)).slice(0,9).map(m=>unkey(m.k));
    tweenView(frameCells([[cx,cy],...near],GLOWMIN(),CAMMAX()),400)}}
function tunAns(m){if(UI.moved||!myTurn('fig'))return;buzz(10);UI.tun=false;performMove(m,sideToAct());markSeen()}
// the tunnel mode: a glow on each mouth named by a 'tun' move (label 'Tunnel')
function tunSpots(p){
  for(const m of figMoves(p)){if(m.act!=='tun')continue;const [wx,wy]=tunPos(m.k,m.l);xpGlowBtn(m,p,wx,wy,xpSvg('tunnel'),'Tunnel','Put a tunnel token on this mouth',()=>tunAns(m))}
  placeOverlay()}
// the claimed mouths on the map: a disc in the seat's colour on the arch; a joined pair shows a white dot (no pointer events)
function renderTunnels(){
  for(const e of [...$('#ov').children])if(e.classList.contains('tun-disc'))e.remove();
  if(!G||!G.tun)return;
  for(const mk in G.tun){const a=mk.split(','),k=a[0]+','+a[1],l=+a[2],joined=(G.tunJ||[]).some(([p,q])=>p===mk||q===mk);
    const [wx,wy]=tunPos(k,l),e=document.createElement('div');e.className='tun-disc';e.setAttribute('aria-hidden','true');e.style.setProperty('--c',PCOL[G.tun[mk]]);e.innerHTML=joined?'<i></i>':'';addOv(e,wx,wy)}
  placeOverlay()}
// ---------- field signs (switches cs and c2): a sign calls on the followers of its kind ----------
function signAns(m){if(UI.moved||!myTurn('sign'))return;buzz(10);performMove(m,sideToAct());markSeen()}
// the sign step: a glow on each spot where a follower may be added, or taken home (the big buttons are in the hand)
function signSpots(){
  if(!G||!G.sq||G.sq.add==null||!myTurn('sign'))return;
  const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.act==='sadd'){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);xpGlowBtn(m,s,wx,wy,xpSvg('meeple'),'Add one','Add a follower beside one of yours here',()=>signAns(m))}
    else if(m.act==='stake'){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);xpGlowBtn(m,s,wx,wy,xpSvg('firework'),'Take home','Take this follower home',()=>signAns(m))}
  }
  placeOverlay()}
// the big buttons: first the choice for all players, then 'No, thanks' while a seat may still add one
function signHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!G.sq||!myTurn('sign'))return;
  const mk=(id,txt,m)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='btn big';b.textContent=txt;b.addEventListener('click',()=>signAns(m));return b};
  if(G.sq.add==null){h.appendChild(mk('hsign1','All may add one',{act:'sign',add:1}));h.appendChild(mk('hsign0','All take one home',{act:'sign',add:0}));return}
  if(validMoves(sideToAct()).some(m=>m.act==='spass'))h.appendChild(mk('hspass','No, thanks',{act:'spass'}))}
// the camera frames the sign tile and the tiles of the spots
function signCam(){
  if(!G||!G.sq||!myTurn('sign'))return;
  const keys=new Set([G.cur.k]);
  if(G.sq.add!=null)for(const m of validMoves(sideToAct()))if((m.act==='sadd'||m.act==='stake')&&m.s!=null&&G.sk[m.s]!=null)keys.add(G.sk[m.s]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}

// ---------- mage and witch (switch mg): after a purple-hat tile, one figure goes on a road or town ----------
// UI.magW is the figure chosen now: 'm' or 'w' (the first one that has a move)
function magMoves(){return G&&G.cur?validMoves(sideToAct()).filter(m=>m.act==='mage'):[]}
function magPick(){const ms=magMoves();if(!ms.length)return 'm';if(!UI.magW||!ms.some(m=>m.w===UI.magW))UI.magW=ms.some(m=>m.w==='m')?'m':'w';return UI.magW}
function magAns(m){if(UI.moved||!myTurn('mage'))return;buzz(10);performMove(m,sideToAct());markSeen()}
// the spots for the chosen figure: a glow on each road or town it may stand on
function mageSpots(){
  if(!G||!G.cur||!myTurn('mage'))return;
  const s=sideToAct(),w=magPick();
  xpClearSpots();
  for(const m of magMoves()){
    if(m.w!==w||m.s==null||m.s<0)continue;
    const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]),T=G.tiles[G.sk[m.s]],lab=TSEG[T.t][G.sl[m.s]].ty==='C'?'Town':'Road';
    xpGlowBtn(m,s,wx,wy,xpSvg(w==='m'?'mage':'witch'),lab,'Put the '+(w==='m'?'mage':'witch')+' on this '+lab.toLowerCase(),()=>magAns(m));
  }
  placeOverlay()}
// the big buttons: 'Mage' and 'Witch' (the chosen one pressed; one without a move is disabled), then 'Take it off the map'
function mageHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!G.cur||!myTurn('mage'))return;
  const ms=magMoves(),w=magPick(),hasW=k=>ms.some(m=>m.w===k);
  const mk=(id,txt,k,pic)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='btn big';b.textContent=txt;b.setAttribute('aria-pressed',String(w===k));b.disabled=!hasW(k);b.addEventListener('click',()=>{UI.magW=k;mageSpots();mageHand()});return b};
  h.appendChild(mk('hmage','Mage','m'));h.appendChild(mk('hwitch','Witch','w'));
  const off=ms.find(m=>m.w===w&&m.s===-1);
  if(off){const b=document.createElement('button');b.id='hoff';b.type='button';b.className='btn big';b.textContent='Take it off the map';b.addEventListener('click',()=>magAns(off));h.appendChild(b)}}
// the camera frames the new tile and at most the 9 nearest places for the figure
function mageCam(){
  if(!G||!G.cur||!myTurn('mage'))return;
  const [cx,cy]=unkey(G.cur.k),w=magPick();
  const near=magMoves().filter(m=>m.w===w&&m.s>=0&&G.sk[m.s]!=null).map(m=>{const [x,y]=unkey(G.sk[m.s]);return {k:G.sk[m.s],d:Math.abs(x-cx)+Math.abs(y-cy)}}).sort((a,b)=>a.d-b.d).slice(0,9);
  const keys=new Set([G.cur.k,...near.map(n=>n.k)]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the royal message steps (switch ms): step 'msg1' puts a glow on each own follower the moves name; the label is the points it would pay
function msgSpots(){
  if(!G||!G.cur||!G.ex||!G.ex.ms||!myTurn('msg1'))return;
  const s=sideToAct();
  xpClearSpots();
  for(const m of validMoves(s).filter(q=>q.act==='msg1')){
    if(m.s==null||m.s<0||G.sk[m.s]==null)continue;
    const r=find(m.s),pts=majority(figsIn(r)).includes(s)?featPoints(G.fd[r],false):0;
    const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,s,wx,wy,xpSvg('letter'),pts+(pts===1?' pt':' pts'),'Score this follower alone: '+pts+(pts===1?' point':' points'),()=>performMove(m,s));
  }
  placeOverlay()}
// the camera frames the cells of the follower spots (at most 9)
function msgCam(){
  if(!G||!G.cur||!myTurn('msg1'))return;
  const keys=[...new Set(validMoves(sideToAct()).filter(q=>q.act==='msg1'&&q.s!=null&&G.sk[q.s]!=null).map(q=>G.sk[q.s]))].slice(0,9);
  if(!keys.length)return;
  tweenView(frameCells(keys.map(unkey),GLOWMIN(),CAMMAX()),400)}
// the figures on the map (switch mg): the mage or the witch on its spot, 24 of 100 right of the middle, no pointer events
function renderMage(){
  if(!G||!G.mag)return;
  $('#ov').querySelectorAll('.mage-fig').forEach(e=>e.remove());
  for(const w of ['m','w']){const s=G.mag[w];if(s==null||G.sk[s]==null)continue;const [wx,wy]=spotWorld(G.sk[s],G.sl[s]),e=document.createElement('div');e.className='npc mage-fig mage-'+w;e.style.pointerEvents='none';e.innerHTML=xpSvg(w==='m'?'mage':'witch');addOv(e,wx+24,wy)}
  placeOverlay()}

// ---------- ferries (switch fr): the steps 'ferry' and 'fmove', the model is the mage ----------
// the lake tile of the step: the tile of the first ferry move
function ferryKey(){const ms=validMoves(sideToAct()).filter(m=>(m.act==='ferry'||m.act==='fmove')&&m.k!=null);return ms.length?ms[0].k:G.cur.k}
// a road's end on its tile: the middle of its edge points, turned with the tile
// the quay of a road: the point 14 units from the tile's middle (50,50) towards the road's side
function ferryEnd(T,seg){const pts=TSEG[T.t][seg].e.map(i=>rotP(MID[i],T.r));const x=pts.reduce((a,p)=>a+p[0],0)/pts.length-50,y=pts.reduce((a,p)=>a+p[1],0)/pts.length-50,d=Math.hypot(x,y)||1;return [50+x*14/d,50+y*14/d]}
function ferrySide(T,seg){return SIDE[(TSEG[T.t][seg].e[0]+T.r)%4]}
// a small svg layer over one tile on the map (world units, no pointer events)
function ferryLayer(k,inner,cls){const [x,y]=unkey(k),s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 100 100');s.setAttribute('class',cls);s.style.cssText=`position:absolute;left:${x*100}px;top:${y*100}px;width:100px;height:100px;overflow:visible;pointer-events:none;z-index:2`;
  s.innerHTML=inner;$('#world').appendChild(s);return s}
// the lake tile as a 100 by 100 picture for one move: green ground, lake, road stubs, the raft and the two roads it joins (yellow)
function ferryPic(m){const T=G.tiles[m.k],SV='http://www.w3.org/2000/svg';
  const edge=i=>rotP(MID[i],T.r);
  let g=`<rect width="100" height="100" fill="#7fb35a"/>`;
  for(const q of TSEG[T.t].map((s,i)=>({s,i})).filter(q=>q.s.ty==='R'))for(const i of q.s.e){const E=edge(i);g+=`<line x1="${E[0]}" y1="${E[1]}" x2="50" y2="50" stroke="#e3c58a" stroke-width="12"/>`}
  for(const j of [m.a,m.b])for(const i of TSEG[T.t][j].e){const E=edge(i);g+=`<line x1="${E[0]}" y1="${E[1]}" x2="50" y2="50" stroke="#f6c945" stroke-width="12"/>`}
  g+=`<circle cx="50" cy="50" r="17" fill="#4d93c2" stroke="#2f6f99" stroke-width="1.6"/>`;
  const A=ferryEnd(T,m.a),B=ferryEnd(T,m.b),d=`M${A[0]} ${A[1]} Q50 50 ${B[0]} ${B[1]}`;
  g+=`<path d="${d}" fill="none" stroke="#e9c79a" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6b3f1e" stroke-width="13" stroke-linecap="round"/>`;
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('width','100');s.setAttribute('height','100');s.innerHTML=g;return s}
// the moves of the step as picture buttons in the hand (52 by 52 px); 'fmove' adds 'Leave it' after them
function ferryHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!G.cur||!(myTurn('ferry')||myTurn('fmove')))return;
  const row=document.createElement('div');row.className='ferryrow';
  const ms=validMoves(sideToAct()).filter(m=>(m.act==='ferry'||m.act==='fmove')&&m.k!=null);
  for(const m of ms){const T=G.tiles[m.k];const b=document.createElement('button');b.type='button';b.className='ferry-btn';
    b.setAttribute('aria-label',`Ferry from ${ferrySide(T,m.a)} to ${ferrySide(T,m.b)}`);b.appendChild(ferryPic(m));
    b.addEventListener('click',()=>ferryAns(m));row.appendChild(b)}
  h.appendChild(row);
  if(myTurn('fmove')){const b=document.createElement('button');b.id='hleave';b.type='button';b.className='btn big';b.textContent='Leave it';
    b.addEventListener('click',()=>{if(UI.moved||!myTurn('fmove'))return;buzz(10);performMove({act:'fkeep'},sideToAct());markSeen()});h.appendChild(b)}}
function ferryAns(m){if(UI.moved||!(myTurn('ferry')||myTurn('fmove')))return;buzz(10);performMove(m,sideToAct());markSeen()}
// step 'fmove': a ring in the seat's colour on the lake tile whose ferry may move (no pointer events)
function ferryRing(){
  for(const e of document.querySelectorAll('.ferry-ring'))e.remove();
  if(!G||!G.cur||!myTurn('fmove'))return;
  const [x,y]=unkey(ferryKey()),r=document.createElement('div');r.className='spotring ferry-ring';r.style.pointerEvents='none';r.style.setProperty('--c',PCOL[sideToAct()]);addOv(r,x*100+50,y*100+50);placeOverlay()}
// the camera frames the lake tile large
function ferryCam(){if(!G||!G.cur||!(myTurn('ferry')||myTurn('fmove')))return;const [x,y]=unkey(ferryKey());tweenView(frameCells([[x,y]],GLOWMIN(),CAMMAX()),400)}
// the ferries on the map (switch fr): a brown wooden raft between the two road ends, no pointer events, under the figures
function renderFerries(){
  if(!G||!G.fer)return;
  document.querySelectorAll('.ferry-line').forEach(e=>e.remove());
  for(const k in G.fer){const T=G.tiles[k];if(!T)continue;const [a,b]=G.fer[k],A=ferryEnd(T,a),B=ferryEnd(T,b);
    // quay to quay on the lake: a straight raft for opposite sides, a quarter bend for neighbours (control point 50,50)
    const d=`M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q50 50 ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    ferryLayer(k,`<path d="${d}" fill="none" stroke="#6b3f1e" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9915a" stroke-width="1.4" stroke-dasharray="4 3"/>`,'ferry-line')}}

// ---------- the walled capital (switch cp): a stone ring, four quarters with their buildings, the figures and the overseer; no pointer events ----------
const CAPMID={minster:[120,95],castle:[280,95],smithy:[120,205],market:[280,205]};   // the middle of each quarter (world units)
const CAPNM={castle:'Castle',minster:'Minster',smithy:'Smithy',market:'Market'};
const CAPBOX={castle:[200,40,160,110,'#d9a53a'],minster:[40,40,160,110,'#6a9a3a'],smithy:[40,150,160,110,'#7a7a7a'],market:[200,150,160,110,'#c0392b']};   // x, y, width, height, quarter tint (opacity .16)
// the walled town: an outline with cut corners and uneven sides, the wall towers, and the house spots tested against the middle, the figures, the name and the streets
const CAPPOLY=[[76,40],[200,42],[326,40],[360,74],[358,150],[360,226],[326,260],[200,258],[74,260],[40,226],[42,150],[40,74]];
const CAPTOW=[[58,57],[342,57],[342,243],[58,243],[200,41],[200,259]];
const capIn=(x,y)=>{let c=false;for(let i=0,j=CAPPOLY.length-1;i<CAPPOLY.length;j=i++){const [xi,yi]=CAPPOLY[i],[xj,yj]=CAPPOLY[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const capOver=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// the name baseline per quarter: just above the building's top
const CAPNMY={castle:57,minster:50,smithy:156,market:192};
function capHouses(q){const [mx,my]=CAPMID[q],[x0,y0,w,h]=CAPBOX[q],ny=CAPNMY[q],out=[];
  for(let gx=x0+14;gx<=x0+w-14;gx+=26)for(let gy=y0+14;gy<=y0+h-14;gy+=22){
    if(Math.abs(gx-200)<14||Math.abs(gy-150)<14)continue;
    if(!capIn(gx-8,gy-8)||!capIn(gx+8,gy-8)||!capIn(gx-8,gy+8)||!capIn(gx+8,gy+8))continue;
    if(Math.hypot(gx-mx,gy-my)<34)continue;
    const hb=[gx-6,gy-4,gx+6,gy+4];
    if(capOver(hb,[mx-64,my+22,mx+66,my+58])||capOver(hb,[mx-40,ny-12,mx+40,ny+4])||capOver(hb,[mx-36,my+CAPBOFF[q]-24,mx+36,my+CAPBOFF[q]+24]))continue;
    out.push([gx,gy])}
  const n=Math.min(out.length,6);return Array.from({length:n},(_,i)=>out[n<2?0:Math.round(i*(out.length-1)/(n-1))])}
const CAPBOFF={castle:-8,minster:-8,smithy:4,market:4};   // the building's offset from the middle (y)
// the buildings, painted from above, centred on (0,0)
const BS='#43200f',SHD=(x,y,w,h)=>`<rect x="${x+2.5}" y="${y+3}" width="${w}" height="${h}" fill="#22150a" opacity=".3"/>`;
const CAPBLD={
  castle:SHD(-33,-20,66,40)+`<rect x="-33" y="-20" width="66" height="40" fill="#cdbf98" stroke="${BS}" stroke-width="1.2"/><rect x="-33" y="-20" width="66" height="8" fill="#e6dab8"/>`+
    SHD(-13,-12,26,24)+`<rect x="-13" y="-12" width="26" height="24" fill="#e2d4ad" stroke="${BS}" stroke-width="1.2"/>`+
    [-13,-7,-1,5].map(x=>`<rect x="${x}" y="-16" width="6" height="4" fill="#e2d4ad" stroke="${BS}" stroke-width="1"/>`).join('')+
    `<rect x="-9" y="-8" width="18" height="16" fill="#d8c9a3"/><rect x="-3" y="4" width="6" height="8" fill="#6b4a2a"/>`+
    [[-33,-20],[33,-20],[-33,20],[33,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#c9b48a" stroke="${BS}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#b9502c" stroke="${BS}" stroke-width=".9"/><path d="M${x-4.5} ${y}A4.5 4.5 0 0 1 ${x+4.5} ${y}Z" fill="#dc7a4c"/>`).join('')+
    `<path d="M33 -20 L42 -18.5 L33 -16Z" fill="#c9482f" stroke="${BS}" stroke-width=".8"/>`,
  minster:SHD(-33,-12,66,24)+`<rect x="-33" y="-6" width="66" height="14" fill="#e9e0cc" stroke="${BS}" stroke-width="1.2"/>`+
    `<rect x="-33" y="-14" width="66" height="8" fill="#d9cfb8" stroke="${BS}" stroke-width="1"/>`+
    roof(0,-2,64,11,0,['#7f9fc2','#5b7ea6'])+
    `<rect x="22" y="-18" width="12" height="36" fill="#ddd3bd" stroke="${BS}" stroke-width="1.2"/><path d="M21 -18 L28 -34 L35 -18Z" fill="#5b7ea6" stroke="${BS}" stroke-width="1"/><path d="M28 -40 V-34 M25 -38 H31" stroke="${BS}" stroke-width="1.6"/>`+
    [-24,-12,0,12].map(x=>`<path d="M${x} -11 v-3 a2 2 0 0 1 4 0 v3z" fill="#43200f"/>`).join('')+
    `<rect x="-33" y="6" width="50" height="4" fill="#7a5a3a" opacity=".5"/>`,
  smithy:SHD(-30,-16,60,32)+`<rect x="-30" y="-16" width="60" height="30" fill="#b8a58a" stroke="${BS}" stroke-width="1.2"/><rect x="-30" y="-16" width="60" height="7" fill="#d2c6ac"/>`+
    roof(0,-4,58,12,0,['#a8583a','#7a3e26'])+
    `<rect x="-22" y="4" width="20" height="10" fill="#f08a2a" stroke="${BS}" stroke-width="1"/><circle cx="-12" cy="9" r="6" fill="#ffb347" opacity=".55"/><rect x="-24" y="2" width="24" height="3" fill="#5a4a3a"/>`+
    `<rect x="4" y="2" width="14" height="6" fill="#4a4540" stroke="${BS}" stroke-width="1"/><rect x="5" y="-1" width="10" height="3" fill="#3a3530"/>`+
    `<rect x="14" y="-30" width="7" height="16" fill="#6b4a3a" stroke="${BS}" stroke-width="1"/><circle cx="17" cy="-35" r="3.5" fill="#ddd9d0" opacity=".9"/><circle cx="21" cy="-41" r="4.5" fill="#ddd9d0" opacity=".75"/><circle cx="25" cy="-47" r="3.5" fill="#ddd9d0" opacity=".55"/>`+
    `<rect x="-12" y="16" width="10" height="5" fill="#3a3530" stroke="${BS}" stroke-width=".8"/>`,
  market:[0,1,2].map(i=>{const x=-30+i*21,col=['#c9482f','#3a6fb0','#e8c23a'][i],cr=i===1?'#fff8e0':'#fff8e0';return SHD(x,-12,18,22)+`<rect x="${x}" y="-12" width="18" height="22" fill="#f4efe2" stroke="${BS}" stroke-width="1.2"/><rect x="${x-2}" y="-14" width="22" height="6" fill="${col}" stroke="${BS}" stroke-width="1"/><path d="M${x+2} -14 l3 6 M${x+8} -14 l3 6 M${x+14} -14 l3 6" stroke="${cr}" stroke-width="1.6"/><rect x="${x+3}" y="0" width="12" height="4" fill="#8a5a33" opacity=".7"/>`}).join('')+
    `<rect x="-30" y="12" width="12" height="8" fill="#a06a3a" stroke="${BS}" stroke-width="1"/><circle cx="-24" cy="10" r="3" fill="#e0603a"/><circle cx="-20" cy="9" r="2.6" fill="#e8c23a"/>`+
    `<rect x="-14" y="12" width="12" height="8" fill="#a06a3a" stroke="${BS}" stroke-width="1"/><circle cx="-8" cy="10" r="3" fill="#7a4aa0"/><circle cx="-4" cy="9" r="2.6" fill="#c9482f"/>`+
    `<circle cx="18" cy="16" r="5" fill="#c9a86a" stroke="${BS}" stroke-width="1"/><circle cx="26" cy="16" r="4.5" fill="#e0603a" stroke="${BS}" stroke-width="1"/>`
};
// the ring, the quarters, their names, buildings, the overseer and the figure row (a '+n' label from the 5th on); the figures are overlays
function renderCapital(){
  if(!G||!G.cap)return;
  const SV='http://www.w3.org/2000/svg',C=G.cap;
  document.querySelectorAll('.cap-svg,.cap-fig').forEach(e=>e.remove());
  TXR=0;const poly=polyD(CAPPOLY);
  let g=`<clipPath id="capclip"><path d="${poly}"/></clipPath>`;
  g+=`<path d="${poly}" fill="${TX('town',PAL.town)}"/><path d="${poly}" fill="#f3d9a6" opacity=".42"/>`;
  for(const q in CAPBOX){const [x,y,w,h,c]=CAPBOX[q];g+=`<rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="${c}" opacity=".16" clip-path="url(#capclip)"/>`}
  // two streets crossing, the paved square and the well
  g+=`<path d="M200 42 V258 M42 150 H358" stroke="${PAL.roadEdge}" stroke-width="13.5" fill="none"/><path d="M200 42 V258 M42 150 H358" stroke="${TX('road',PAL.road)}" stroke-width="10" fill="none"/>`;
  g+=`<circle cx="200" cy="150" r="15" fill="${TX('road',PAL.road)}" stroke="${PAL.roadEdge}" stroke-width="1.5"/><circle cx="200" cy="150" r="5" fill="#2a1c10" stroke="#8a7a5c" stroke-width="1.5"/>`;
  // the wall: a dark line on both sides of the wall texture, round towers at the corners and the middle of the long sides
  g+=`<path d="${poly}" fill="none" stroke="${BS}" stroke-width="11.4" stroke-linejoin="round"/><path d="${poly}" fill="none" stroke="${TX('wall','#8a7f70')}" stroke-width="9" stroke-linejoin="round"/>`;
  for(const [x,y] of CAPTOW)g+=`<circle cx="${x}" cy="${y}" r="9" fill="#a8a39a" stroke="${BS}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="6" fill="#b9502c" stroke="${BS}" stroke-width=".9"/><path d="M${x-6} ${y}A6 6 0 0 1 ${x+6} ${y}Z" fill="#dc7a4c"/>`;
  for(const q in CAPMID){const [mx,my]=CAPMID[q],L=C.q[q]||[];
    capHouses(q).forEach(([hx,hy],i)=>{g+=roof(hx,hy,11,8,(hx+hy)%2?0:90,ROOFS[i%3])});
    g+=`<text x="${mx}" y="${CAPNMY[q]}" text-anchor="middle" font-size="13" font-weight="700" fill="${BS}" stroke="#fbf1d6" stroke-width="3" paint-order="stroke">${CAPNM[q]}</text>`;
    g+=`<g transform="translate(${mx} ${my+CAPBOFF[q]})">${CAPBLD[q]}</g>`;
    if(C.ov===q){const ox=mx<200?mx-74:mx+30;g+=xpSvg('overseer').replace('<svg viewBox="0 0 64 64"',`<svg x="${ox}" y="${my-26}" width="44" height="44" viewBox="0 0 64 64"`)}
    if(L.length>4)g+=`<text x="${mx+62}" y="${my+24}" text-anchor="middle" font-size="13" font-weight="700" fill="${BS}">+${L.length-4}</text>`}
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','40 40 320 220');s.setAttribute('class','cap-svg');
  s.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:220px;pointer-events:none;z-index:2';
  s.innerHTML=g;$('#world').appendChild(s);
  // the figures in each quarter: the first four, in a row under the building
  for(const q in CAPMID){const [mx,my]=CAPMID[q],L=C.q[q]||[];
    L.slice(0,4).forEach((f,i)=>{const el=document.createElement('div');el.className='cap-fig';el.style.cssText='width:34px;height:34px;pointer-events:none';el.innerHTML=pcHtml(FIGICON[f.k]||'meeple',f.p);addOv(el,mx+(i-2)*30,my+40)})}
  placeOverlay()}
// the camera for the capital's own steps: the whole town (capin, capov), the feature's tiles (capout), the farmers' fields (capend)
function capBoardCam(){boardCam(4,3,150)}
function capStepCam(){
  if(!G||!G.cur)return;
  if(G.step==='capout'&&G.cur.coq&&G.cur.coq.length){const F=G.fd[find(G.cur.coq[0].r)];if(!F)return;const cells=F.tiles?F.tiles.map(unkey):[[F.x,F.y]];tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400);return}
  if(G.step==='capend'&&G.cap&&G.cap.eq){const cells=validMoves(sideToAct()).filter(m=>m.act==='capend').map(m=>unkey(G.sk[m.s]));if(cells.length)tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400);return}
  capBoardCam()}
// step capout: the panel of the seat asked, one button per figure kind (Send) and Stay; the same css as the robber panel
function capoutPanel(){
  let p=$('#capp');
  if(!G||!G.cur||!G.cur.coq||G.step!=='capout'||G.over||UI.show||!myTurn('capout')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='capp';p.setAttribute('role','group');p.setAttribute('aria-label','The capital');document.body.appendChild(p)}
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='capout');
  const btns=ms.map(m=>`<button type="button" class="rbb" data-k="${m.k}">${fi(FIGICON[m.k]||'meeple',s)}<span>Send</span></button>`).join('');
  p.innerHTML=`<h3 class="bzh">The capital</h3><p class="bzl">Send a follower to the finished town (road, priory) before it scores?</p><div class="bzbtns">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Stay</button></div>`;
  p.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>performMove({act:'capout',k:b.dataset.k},s));
  p.querySelector('[data-no]').onclick=()=>performMove({act:'capstay'},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}

// ---------- the wheel of luck (switch wf): a wooden wheel over the middle tiles, the hog on its sector, no pointer events ----------
// the crown spaces sit on the rim (radius 140 from the centre 200,200): one space at the middle of a sector, two at 20 and 40 degrees into it
function crownPos(i,j){const n=WHEEL_SPACES[i],a=(i*60+(n===2?[20,40][j]:30))*Math.PI/180;return [200+140*Math.sin(a),200-140*Math.cos(a)]}
// the wheel as one svg of 320 by 320 world units at 40,40: the sectors, the names, the crown spaces, the hog
function renderWheel(){
  if(!G||!G.whl)return;
  const SV='http://www.w3.org/2000/svg',W=G.whl;
  document.querySelectorAll('.wheel-svg').forEach(e=>e.remove());
  const cols=['#f2c94c','#3b78c2','#d49a2a','#6f8aa0','#8c2a22','#3b8a45'];
  // the six sector pictures, drawn about 10 units from their centre (the group scales them by 2)
  const RAT=xpSvg('rat').replace('<svg viewBox="0 0 64 64"','<svg x="-10" y="-10" width="20" height="20" viewBox="0 0 64 64"');
  const pics=['<circle cx="-5" cy="-5" r="4.5" fill="#2f8f3a"/><circle cx="5" cy="-5" r="4.5" fill="#2f8f3a"/><circle cx="-5" cy="5" r="4.5" fill="#2f8f3a"/><circle cx="5" cy="5" r="4.5" fill="#2f8f3a"/><path d="M0 8 L0 14" stroke="#2f6f2f" stroke-width="2"/>','<circle cx="-4" cy="2" r="6" fill="#e8b93a" stroke="#7a5a10" stroke-width="1.2"/><circle cx="5" cy="-2" r="6" fill="#e8b93a" stroke="#7a5a10" stroke-width="1.2"/>','<ellipse cx="0" cy="-2" rx="10" ry="2.5" fill="#7a5a3a"/><path d="M-10 -2 Q-8 10 0 10 Q8 10 10 -2 Z" fill="#5a3a1a"/>','<circle cx="-5" cy="-2" r="5" fill="#e0e4ea"/><circle cx="4" cy="-3" r="6" fill="#e0e4ea"/><ellipse cx="0" cy="1" rx="11" ry="5" fill="#e0e4ea"/><path d="M1 3 L-2 8 L2 7 L-1 13" fill="none" stroke="#f6d03a" stroke-width="2"/>','<rect x="-3" y="-8" width="6" height="18" fill="#f4efe2"/><path d="M0 -8 Q2 -12 0 -14" stroke="#e0a030" stroke-width="2" fill="none"/>',RAT];
  const names=['Luck','Tax','Famine','Storm','Inquisition','Plague'];
  let g=`<circle cx="200" cy="200" r="160" fill="#7b4f24" stroke="#4a2c12" stroke-width="6"/><circle cx="200" cy="200" r="158" fill="none" stroke="#9aa3ab" stroke-width="5"/>`;
  for(let i=0;i<6;i++){const a0=(i*60-90)*Math.PI/180,a1=((i+1)*60-90)*Math.PI/180;
    const x0=200+150*Math.cos(a0),y0=200+150*Math.sin(a0),x1=200+150*Math.cos(a1),y1=200+150*Math.sin(a1);
    g+=`<path d="M200 200 L${x0.toFixed(1)} ${y0.toFixed(1)} A150 150 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${cols[i]}" stroke="#4a2c12" stroke-width="3"/>`;
    const mid=(i*60+30)*Math.PI/180,px=200+95*Math.sin(mid),py=200-95*Math.cos(mid);
    g+=`<g transform="translate(${px.toFixed(1)} ${(py-12).toFixed(1)}) scale(2)">${pics[i]}</g>`;
    const dark=i===0||i===2;   // dark text on the light sectors, cream on the dark ones
    g+=`<text x="${px.toFixed(1)}" y="${(py+22).toFixed(1)}" text-anchor="middle" font-size="${names[i]==='Inquisition'?12:15}" font-weight="bold" fill="${dark?'#2a1a0a':'#fbf1d6'}">${names[i]}</text>`}
  for(let i=0;i<6;i++)for(let j=0;j<WHEEL_SPACES[i];j++){const [cx,cy]=crownPos(i,j);
    g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="18" fill="#f7f1df" stroke="#6b4a22" stroke-width="1.5"/>`}
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','40 40 320 320');s.setAttribute('class','wheel-svg');
  s.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:320px;pointer-events:none;z-index:2';
  s.innerHTML=g;$('#world').appendChild(s);
  // the crown figures: the real follower pictures over their crown spaces (overlay, so they lie over the wheel and its glows)
  document.querySelectorAll('.wheel-fig').forEach(e=>e.remove());
  for(let i=0;i<6;i++)(W.cr[i]||[]).forEach((q,j)=>{const [fx2,fy2]=crownPos(i,j),el=document.createElement('div');el.className='wheel-fig';el.style.cssText='width:36px;height:36px;pointer-events:none';el.innerHTML=pcHtml(FIGICON[q.k]||'meeple',q.p);addOv(el,fx2,fy2)});
  placeOverlay();
  // the hog: one element for the whole game, moved by hogWalk (not made again at each render)
  if(!document.querySelector('.wheel-hog-svg')){const hs=document.createElementNS(SV,'svg');hs.setAttribute('viewBox','40 40 320 320');hs.setAttribute('class','wheel-hog-svg');
    hs.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:320px;pointer-events:none;z-index:3';
    hs.innerHTML='<g class="wheel-hog" style="transition:'+(UI.reduce?'none':'transform .35s linear')+'"><ellipse cx="0" cy="2" rx="20" ry="13" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="2"/><ellipse cx="-21" cy="3" rx="6" ry="5" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="1.6"/><circle cx="-23" cy="2" r="1" fill="#7a2a4a"/><path d="M-9 -9 L-5 -21 L1 -10 Z" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="1.6"/><circle cx="-12" cy="-3" r="1.8" fill="#7a2a4a"/><path d="M-13 12 V21 M-6 12 V21 M6 12 V21 M13 12 V21" stroke="#7a2a4a" stroke-width="4" stroke-linecap="round"/><path d="M20 0 q7 -5 9 1 q2 5 -3 6 q-4 1 -3 -3" fill="none" stroke="#7a2a4a" stroke-width="2" stroke-linecap="round"/></g>';
    document.getElementById('world').appendChild(hs)}
  hogWalk(W.at)}
// the hog's place on its sector: the middle of the sector at radius 62 from the hub
function hogPos(i){const m=(i*60+30)*Math.PI/180;return [200+62*Math.sin(m),200-62*Math.cos(m)]}
function hogSet(i){const h=document.querySelector('.wheel-hog');if(!h)return;const [x,y]=hogPos(i);h.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
// the hog walks clockwise one sector at a time, 350 ms each; it returns the time the walk takes (0 when there is nothing to walk)
function hogWalk(to){
  if(UI.hogGoal===to&&UI.hogT)return UI.hogLeft||0;
  clearTimeout(UI.hogT);UI.hogGoal=to;
  if(UI.hogAt==null)UI.hogAt=to;
  const n=(to-UI.hogAt+6)%6;
  if(UI.reduce||!n){UI.hogAt=to;UI.hogT=0;UI.hogLeft=0;hogSet(to);return 0}
  UI.hogLeft=n*350;
  const step=()=>{UI.hogAt=(UI.hogAt+1)%6;hogSet(UI.hogAt);UI.hogLeft-=350;UI.hogT=UI.hogAt===to?0:setTimeout(step,350)};
  UI.hogT=setTimeout(step,350);return n*350}
// the tray button data-k 'crown': a toggle like the tunnel; on = the whole wheel, off = back to the new tile
function crownTap(){if(!G||!myTurn('fig'))return;UI.camDue=null;UI.crown=!UI.crown;sfx('click');renderFigSpots();renderHand();renderStatus();
  if(UI.crown){wheelCam();return}
  const [cx,cy]=unkey(G.cur.k);tweenView(frameCells([[cx,cy],[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]],GLOWMIN(),CAMMAX()),400)}
// the glow buttons for a crown move: one per sector, on its first free space; the label is 3, or 6 for a lone figure in a two-space sector
function crownSpots(p){
  if(!G||!G.whl||!G.cur||!myTurn('fig'))return;
  const s=sideToAct(),seen=new Set();
  for(const m of validMoves(s)){
    if(m.act!=='crown'||m.i==null||seen.has(m.i))continue;seen.add(m.i);
    const C=G.whl.cr[m.i]||[],[cx,cy]=crownPos(m.i,C.length),pts=C.length===0&&WHEEL_SPACES[m.i]===2?6:3;
    xpGlowBtn(m,s,cx,cy,xpSvg('wheel'),String(pts),'Put the '+FIGN[m.k]+' on a crown space of this sector',()=>performMove(m,s));
  }
  placeOverlay()}
// step 'wplag': a glow on each follower the moves name, at most the 9 nearest to the board's middle; label 'Home'
function wplagSpots(){
  if(!G||!G.wq||!myTurn('wplag'))return;
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='wplag'&&m.s!=null&&G.sk[m.s]!=null)
    .map(m=>{const [x,y]=unkey(G.sk[m.s]);return {m,d:Math.hypot(x-1.5,y-1.5)}}).sort((a,b)=>a.d-b.d).slice(0,9);
  for(const {m} of ms){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,s,wx,wy,xpSvg('meeple'),'Home','Take this follower home',()=>performMove(m,s))}
  placeOverlay()}
function plagueCam(){if(!myTurn('wplag'))return;const s=sideToAct();tweenView(frameCells(validMoves(s).map(m=>unkey(G.sk[m.s])),GLOWMIN(),CAMMAX()),400)}
// step 'swapw' (switch sl): a glow on each own follower that may take the rival's place; label 'This one'
function swapSpots(){document.querySelectorAll('.swap-ring').forEach(e=>e.remove());   // a ring on the rival whose place is at stake
  if(!G||!G.fair||G.step!=='swapw'||!myTurn('swapw'))return;
  const s=sideToAct(),T=G.fair.tgt,[rx,ry]=spotWorld(G.sk[T.s],G.sl[T.s]),ring=document.createElement('div');ring.className='spotring swap-ring';ring.style.pointerEvents='none';ring.style.setProperty('--c',PCOL[T.p]);addOv(ring,rx,ry);
  for(const m of validMoves(s).filter(m=>m.act==='swapw'&&m.from==='map'&&m.s!=null&&G.sk[m.s]!=null)){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,s,wx,wy,pcHtml(FIGICON[m.k]||'meeple',s),'This one','Put this follower in the rival’s place',()=>performMove(m,s))}
  placeOverlay()}
// the camera frames the rival's tile and the tiles of the own followers that may swap
function swapCam(){if(!G||!G.fair||!myTurn('swapw'))return;const s=sideToAct(),cells=[unkey(G.sk[G.fair.tgt.s])];
  for(const m of validMoves(s))if(m.act==='swapw'&&m.from==='map'&&m.s!=null&&G.sk[m.s]!=null)cells.push(unkey(G.sk[m.s]));
  tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}
// the swap hand: a picture button per follower in the supply that may swap, and 'No swap'
function swapHand(h){
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='swapw'&&m.from==='sup');
  const btns=ms.map(m=>`<button type="button" class="swapk" data-k="${m.k}" aria-label="Swap in ${FIGN[m.k]}">${fi(FIGICON[m.k]||'meeple',s)}</button>`).join('');
  h.innerHTML=`<div class="supply" aria-label="Swap a follower in">${btns}</div><button id="hskip" type="button">No swap</button>`;
  h.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>performMove({act:'swapw',from:'sup',k:b.dataset.k},s));
  h.querySelector('#hskip').onclick=()=>performMove({act:'swapw',no:1},s)}
// the camera shows the whole wheel, the board tiles it sits on, then goes back (called by the tray button data-k 'crown')
function wheelCam(){boardCam(4,4,150)}
// the camera shows a whole start board of w by h tiles, on a PC larger than the map if need be (cmax: the largest cell)
function boardCam(w,h,cmax){const m=measure(),top=topSafe(),bot=botSafe(),ah=m.H-top-bot-12,s=Math.min((m.W-24)/w,ah/h,cmax)/100;tweenView({s,x:m.W/2-w*50*s,y:top+ah/2-h*50*s},400)}

// ---------- gold and gliders (switches go and fl) ----------
// the gold step: a glowing gold bar on each tile that may take a second bar (no button in the hand)
function goldAns(m){if(UI.moved||!myTurn('gold'))return;buzz(10);performMove(m,sideToAct());markSeen()}
function goldSpots(){
  if(!G||!G.cur||!myTurn('gold'))return;
  const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.act!=='gold'||m.k==null)continue;
    const [x,y]=unkey(m.k);
    xpGlowBtn(m,s,x*100+50,y*100+50,xpSvg('gold'),'Gold here','Put a gold bar on this tile',()=>goldAns(m));
  }
  placeOverlay()}
// the camera frames the gold tile and the tiles that can take the second bar
function goldCam(){
  if(!G||!G.cur||!myTurn('gold'))return;
  const keys=new Set([G.cur.k]);
  for(const m of validMoves(sideToAct()))if(m.act==='gold'&&m.k!=null)keys.add(m.k);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the glider's landing step: a glowing spot on each open road, town or priory it may land on
function landAns(m){if(UI.moved||!myTurn('land'))return;buzz(10);performMove(m,sideToAct());markSeen()}
function landSpots(){
  if(!G||!G.cur||!G.cur.fly||!myTurn('land'))return;
  const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.act!=='land'||m.s==null)continue;
    const k=G.sk[m.s],[wx,wy]=spotWorld(k,G.sl[m.s]);
    const lab=FEATW[TSEG[G.tiles[k].t][G.sl[m.s]].ty]||'',L=lab.charAt(0).toUpperCase()+lab.slice(1);
    xpGlowBtn(m,s,wx,wy,pcHtml(FIGICON[G.cur.fly.k],s),L,'Land the glider here',()=>landAns(m));
  }
  placeOverlay()}
// the camera frames the glider's tile and the places it may land on
function landCam(){
  if(!G||!G.cur||!myTurn('land'))return;
  const keys=new Set([G.cur.k]);
  for(const m of validMoves(sideToAct()))if(m.act==='land'&&m.s!=null&&G.sk[m.s]!=null)keys.add(G.sk[m.s]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the glider button in the tray: it flies at once (the first fly move of kind f, else the first one)
function flyTap(){
  if(UI.moved||!myTurn('fig'))return;
  const fm=figMoves(sideToAct()).filter(m=>m.act==='fly');
  const m=fm.find(q=>q.kind==='f')||fm[0];if(!m)return;
  buzz(10);performMove(m,sideToAct());markSeen()}

// ---------- the hills box (switch ex.hi): the shepherd's flock ----------
// the sheep his field has brought in so far (f.sh holds one token per sheep; the wolf is 0)
function flockSum(p){if(!G||!G.figs)return 0;let n=0;for(const f of G.figs)if(f.k==='shp'&&f.p===p)n+=(f.sh||[]).reduce((a,t)=>a+t,0);return n}
// the flock step: two big buttons, draw again or drive the flock home for its sum
function flockAns(go){if(UI.moved||!myTurn('flock'))return;buzz(10);performMove({act:'flock',go},sideToAct());markSeen()}
function flockHand(h){
  h=h||$('#hand');if(!h)return;h.innerHTML='';
  if(!G||!myTurn('flock'))return;
  const mk=(id,txt,go)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='btn big';b.textContent=txt;b.addEventListener('click',()=>flockAns(go));return b};
  h.appendChild(mk('hflock','Draw again',1));h.appendChild(mk('hhome','Drive home: '+flockSum(sideToAct())+' points',0))}
// the camera frames his field tile and the new tile
function flockCam(){
  if(!G||!myTurn('flock'))return;
  const keys=new Set([G.cur.k]);const f=G.figs.find(q=>q.k==='shp'&&q.p===G.cur.p);
  if(f)keys.add(G.sk[f.s]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the sum of his sheep on the map: a small round badge with a sheep and the number beside his shepherd
function renderFlocks(){
  const ov=$('#ov');if(!ov||!G||!G.figs)return;
  const have={};for(const e of ov.querySelectorAll('.npc.flock'))have[e._id]=e;
  for(const f of G.figs){
    if(f.k!=='shp')continue;
    const n=flockSum(f.p),id=f.s+'|'+f.p+'|'+n;
    let el=have[id];
    if(!el){
      el=document.createElement('div');el.className='npc flock';el.setAttribute('role','img');el.setAttribute('aria-label',`${P(f.p).nm}'s flock: ${n} sheep`);
      el.style.setProperty('--c',PCOL[f.p]);el.innerHTML=xpSvg('sheep')+'<b>'+n+'</b>';el._id=id}
    const [wx,wy]=spotWorld(G.sk[f.s],G.sl[f.s]);
    xpPlace(el,wx,wy,{dx:26,dy:-20});delete have[id];
  }
  for(const id in have)have[id].remove();
  placeOverlay()}
// the keeps on the map: one stone keep across its two tiles, in the seat colour; paler once paid
function renderKeeps(){
  const ov=$('#ov');if(!ov||!G||!G.keeps)return;
  const have={};for(const e of ov.querySelectorAll('.npc.keep'))have[e._id]=e;
  for(const K of G.keeps){
    const id=K.ks.join('|')+'|'+K.p+'|'+(K.k||'')+'|'+(K.paid?1:0);
    let el=have[id];
    if(!el){
      el=document.createElement('div');el.className='npc keep'+(K.paid?' paid':'');el.setAttribute('role','img');el.setAttribute('aria-label',K.paid?'Keep, paid':'Keep');
      el.style.setProperty('--c',PCOL[K.p]);el.innerHTML=xpSvg('keep')+(K.k?'<i class="kfol">'+pcHtml(FIGICON[K.k],K.p)+'</i>':'');el._id=id}
    const [ax,ay]=unkey(K.ks[0]),[bx,by]=unkey(K.ks[1]);
    xpPlace(el,(ax+bx+1)/2*100,(ay+by+1)/2*100,{});delete have[id];
  }
  for(const id in have)have[id].remove();
  placeOverlay()}

// the granary step: a glowing granary on each grid corner where one can be built
function barnSpots(p){
  xpClearSpots();
  if(!G||!myTurn('fig'))return;
  for(const m of figMoves(p)){
    if(m.act!=='barn')continue;
    xpGlowBtn(m,p,m.x*100,m.y*100,xpPiece('brn',p),'Granary','Build a granary here',()=>onExtra(m));
  }
  placeOverlay()}
// the circus tray buttons (ex.ci): acrobat spots on the middle of each tile, and score spots on each full stack
function acroSpots(p){
  if(!G||!myTurn('fig'))return;
  for(const m of figMoves(p)){
    if(m.act!=='acro'&&m.act!=='pyr')continue;
    const [x,y]=unkey(m.k);
    if(m.act==='acro')xpGlowBtn(m,p,x*100+50,y*100+50,xpSvg('acro'),'Acrobat','Put an acrobat up on this tile',()=>onExtra(m));
    else xpGlowBtn(m,p,x*100+50,y*100+50,xpSvg('showmaster'),'Score 15','Score this full stack',()=>onExtra(m));
  }
  placeOverlay()}
// the granaries on the map (the abbey tiles are on the grid already)
function barnPlace(f){return [f.x*100,f.y*100]}
function renderAbbey(){
  const ov=$('#ov');if(!ov||!G)return;
  const have={};for(const e of ov.querySelectorAll('.npc.barn'))have[e._id]=e;
  for(const f of G.figs||[]){
    if(f.k!=='brn')continue;
    const id=f.x+','+f.y+'|'+f.p;
    let el=have[id];
    if(!el){el=document.createElement('div');el.className='npc barn';el.setAttribute('role','img');el.setAttribute('aria-label','Granary');el.style.setProperty('--c',PCOL[f.p]);el.innerHTML=xpSvg('granary');el._id=id}
    const [wx,wy]=barnPlace(f);xpPlace(el,wx,wy,{});delete have[id];
  }
  for(const id in have)have[id].remove();
  placeOverlay()}

// the moves of the chosen expansion piece (UI.figK): lady, spr, tower, top, or gate with that piece
function xpMoves(p){
  const all=figMoves(p);
  if(UI.figK==='lady')return all.filter(m=>m.act==='lady');
  if(UI.figK==='spr')return all.filter(m=>m.act==='spr');
  if(UI.figK==='tower')return all.filter(m=>m.act==='tower');
  if(UI.figK==='top')return all.filter(m=>m.act==='top');
  return all.filter(m=>m.act==='gate'&&m.k===UI.figK);
}

// buttons for the expansion moves
function xpSpots(p){
  if(!G||(!G.wyr&&!G.tow&&!(G.ex&&G.ex.ci))||!UI.figK)return;
  for(const e of [...$('#ov').children])if(e.classList.contains('fglow')&&e.classList.contains('xp'))e.remove();
  UI.figs=UI.figs||[];
  const moves0=xpMoves(p),moves=moves0.filter(m=>m.ac==null),cur=G.cur.k,[cx,cy]=unkey(cur);
  const dist=m=>{const [x,y]=unkey(G.sk[m.s]);return Math.abs(x-cx)+Math.abs(y-cy)};
  const mk=(m,wx,wy,html,label,aria,onClick)=>{
    const b=document.createElement('button');b.className='fglow xp';b._m=m;b.style.setProperty('--c',PCOL[p]);
    b.setAttribute('aria-label',aria);b.innerHTML=html;
    if(label){const a=document.createElement('span');a.className='flab';a.textContent=label;b.appendChild(a)}
    b.addEventListener('click',onClick);
    addOv(b,wx,wy);UI.figs.push(b);return b};
  // the moves onto an acrobat tile (gate, spr with ac): a spot on the middle of that tile
  for(const m of moves0.filter(m=>m.ac!=null)){const [ax,ay]=unkey(m.ac);
    if(m.act==='spr')mk(m,ax*100+50,ay*100+50,xpSvg('sprite'),'Acrobat','Call the sprite to this acrobat',()=>onExtra(m));
    else mk(m,ax*100+50,ay*100+50,pcHtml(FIGICON[m.k]||'meeple',p),'Acrobat','Send a follower through the gate to this acrobat',()=>onExtra(m));
  }
  if(UI.figK==='lady'||UI.figK==='spr'){
    for(const m of moves){
      const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
      if(UI.figK==='lady')mk(m,wx,wy,pcHtml(FIGICON[m.k]||'meeple',m.p),'Send home','Send this knight home',()=>onExtra(m));
      else mk(m,wx,wy,xpSvg('sprite'),'Sprite','Call the sprite to this follower',()=>onExtra(m));
    }
  }else if(UI.figK==='tower'){
    for(const m of moves){
      const b=towBase(m.q);if(!b)continue;
      mk(m,b[0],b[1],xpSvg('tower'),'Floor '+(G.tow[m.q].h+1),'Build a floor here',()=>onExtra(m));
    }
  }else if(UI.figK==='top'){
    // one button per tower: a follower (k 'f') when there is one, else the big figure
    const byQ={};
    for(const m of moves)if(!byQ[m.q]||m.k==='f')byQ[m.q]=m;
    for(const q in byQ){
      const m=byQ[q],b=towBase(q);if(!b)continue;
      mk(m,b[0],b[1],pcHtml(FIGICON[m.k],p),'Top','Put a follower on this tower',()=>onExtra(m));
    }
  }else{
    const roots={};
    for(const m of moves)(roots[find(m.s)]=roots[find(m.s)]||[]).push(m);
    for(const r in roots){
      const ms=roots[r].slice().sort((a,b)=>dist(a)-dist(b)),tiles=new Set(ms.map(m=>G.sk[m.s]));
      const label=FEATW[G.fd[r].ty]||'';
      if(tiles.size>1&&UI.gateR==r){
        for(const m of ms){
          const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
          mk(m,wx,wy,pcHtml(FIGICON[m.k],p),label,`Place ${FIGN[m.k]} on the ${label} here`,()=>onExtra(m));
        }
      }else if(tiles.size>1){
        const m=ms[0],[wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
        mk(m,wx,wy,pcHtml(FIGICON[m.k],p),label,`Choose which ${label} to place on`,()=>{UI.gateR=r;renderFigSpots()});
      }else{
        const m=ms[0],[wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
        mk(m,wx,wy,pcHtml(FIGICON[m.k],p),label,`Place ${FIGN[m.k]} on the ${label}`,()=>onExtra(m));
      }
    }
  }
  placeOverlay();
}

// tilt the camera to the expansion targets when they lie on other tiles
function xpCam(){
  if(!G||(!G.wyr&&!G.tow&&!(G.ex&&G.ex.ci))||!UI.figK||!myTurn('fig'))return;
  const keys=new Set([G.cur.k]);
  for(const m of xpMoves(sideToAct()))keys.add(xpKey(m));
  if(keys.size<2)return;
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400);
}

// the player picks an expansion move
function onExtra(m){
  if(UI.moved||!myTurn('fig'))return;
  UI.gateR=null;ratingFig(null);buzz(10);
  const k=G.cur.k;performMove(m,sideToAct());ratingEnd();markSeen();camArea(k);
}

// the wyrm's steps: one button per free direction while it is the player's move
function wyrmSpots(){
  for(const e of document.querySelectorAll('#ov .wstep'))e.remove();
  if(!G||!G.wyr||!myTurn('wyrm'))return;
  const [x,y]=unkey(G.wyr.at);
  for(const d of wyrmDirs()){
    const [tx,ty]=[x+DX[d],y+DY[d]];
    const b=document.createElement('button');b.className='wstep';b.type='button';
    b.setAttribute('aria-label',`Move the wyrm ${SIDE[d]}`);
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${d*90}deg)"><path d="M12 4 L19 13 L14 13 L14 20 L10 20 L10 13 L5 13 Z" fill="#fff4d8" stroke="#3a1a10" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
    b.addEventListener('click',()=>{if(!UI.moved)performMove({act:'wyrm',d},sideToAct())});
    addOv(b,tx*100+50,ty*100+50);
  }
  placeOverlay();
}

// the computer's expansion moves: caption, a ring on the target, then the beat
function xpAI(m,s,end){
  const txt={
    wyrm:`${who(s)} moves the wyrm.`,
    flea:`${who(s)} spreads the fever.`,
    flee:`${who(s)} flees from the fever.`,
    msg:`${who(s)} reads a royal message.`,
    msg1:`${who(s)} reads a royal message.`,
    lady:`${who(s)} lets the lady call a knight home.`,
    gate:`${who(s)} steps through the magic gate.`,
    spr:`${who(s)} calls the sprite.`,
    acro:`${who(s)} puts an acrobat up.`,
    capin:`${who(s)} puts a follower in the capital.`,
    capov:`${who(s)} moves the overseer.`,
    capout:`${who(s)} sends a follower from the capital.`,
    capend:`${who(s)} sends a follower from the capital.`,
    crown:`${who(s)} puts a follower on the wheel.`,
    wplag:`${who(s)} takes a follower home.`,
    bet:m.no?`${who(s)} lays no chip.`:`${who(s)} lays a chip.`,
    betw:`${who(s)} picks what counts.`,
    fairk:`${who(s)} picks a fair game.`,
    throw:`${who(s)} throws a stone.`,
    swapw:m.no?`${who(s)} does not swap.`:`${who(s)} swaps a follower.`,
    toss:`${who(s)} throws.`,
    grab:`${who(s)} tries to catch.`,
    pyr:`${who(s)} scores an acrobat stack.`,
    tower:`${who(s)} builds a tower floor.`,
    top:`${who(s)} puts a follower on the tower.`,
    cap:`${who(s)} takes a prisoner.`,
    captop:`${who(s)} takes a prisoner.`,
    nocap:`${who(s)} takes nobody.`,
    buy:`${who(s)} buys a follower back.`,
    draw:`${who(s)} draws a tile.`,
    abbey:`${who(s)} lays an abbey.`,
    pass:`${who(s)} keeps the abbey.`,
    barn:`${who(s)} builds a granary.`,
    bridge:`${who(s)} lays a bridge.`,
    esc:`${who(s)} slips a follower out of the town.`,
    back:`${who(s)} takes a figure home.`,
    keep:`${who(s)} ${m.yes?'builds a keep.':'scores the small town.'}`,
    flock:`${who(s)} ${m.go?'draws for the flock.':'drives the flock home.'}`,
    prot:`${who(s)} protects a follower.`,
    tun:`${who(s)} marks a tunnel.`,
    cart:`${who(s)} ${m.s===-1?'takes the cart home.':'drives the cart on.'}`,
    pick:`${who(s)} picks a tile and bids ${m.b}.`,
    bid:`${who(s)} bids ${m.b}.`,
    nobid:`${who(s)} passes.`,
    take:`${who(s)} keeps the tile for ${G&&G.baz?G.baz.bid:0}.`,
    sell:G&&G.step==='fruit'?`${who(s)} sells fruit.`:`${who(s)} sells the tile for ${G&&G.baz?G.baz.bid:0}.`,
    fruit:`${who(s)} picks fruit.`,
    nofruit:`${who(s)} leaves the fruit.`,
    capacro:`${who(s)} takes a prisoner.`,
    sign:`${who(s)} ${m.add?'lets everyone add a follower.':'sends one follower of each player home.'}`,
    sadd:`${who(s)} adds a follower.`,
    ferry:`${who(s)} lays a ferry.`,
    fmove:`${who(s)} moves a ferry.`,
    fkeep:`${who(s)} leaves the ferry.`,
    mage:`${who(s)} ${m.w==='w'?'moves the witch.':'moves the mage.'}`,
    stake:`${who(s)} takes a follower home.`,
    house:`${who(s)} puts up a house.`,
    gold:`${who(s)} lays a gold bar.`,
    fly:`${who(s)} takes off with a glider.`,
    land:`${who(s)} lands.`,
    rob:`${who(s)} ${m.v!=null?'sends out the robber.':'keeps the robber.'}`,
    gift:`${who(s)} opens a gift.`,gcash:`${who(s)} opens a gift.`,gsyn:`${who(s)} opens a gift.`,gswp:`${who(s)} opens a gift.`,glie:`${who(s)} opens a gift.`,gtwo:`${who(s)} opens a gift.`
  }[m.act]||`${who(s)} moves.`;
  showCap(s,txt);
  if(m.act==='gold'&&G&&m.k){const [gx,gy]=unkey(m.k),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,gx*100+50,gy*100+50);placeOverlay()}
  else if(m.act==='mage'&&G&&m.s>=0&&G.sk[m.s]!=null){const [mx,my]=unkey(G.sk[m.s]),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,mx*100+50,my*100+50);placeOverlay()}
  else if(m.act==='bridge'&&G&&m.k){const [bx,by]=unkey(m.k),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,bx*100+50,by*100+50);placeOverlay()}
  else if(m.act==='keep'&&G&&m.yes&&G.cur&&G.cur.keepQ&&G.cur.keepQ[0]){const F=G.fd[G.cur.keepQ[0].r],k0=F&&F.tiles&&F.tiles[0];if(k0){const [kx,ky]=unkey(k0),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,kx*100+50,ky*100+50);placeOverlay()}}
  else if((m.ac!=null||m.act==='capacro')&&G){const [ax,ay]=unkey(m.ac!=null?m.ac:m.k),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,ax*100+50,ay*100+50);placeOverlay()}
  else if((m.act==='acro'||m.act==='pyr')&&G){const [ax,ay]=unkey(m.k),r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,ax*100+50,ay*100+50);placeOverlay()}
  else if(m.act==='barn'&&G){const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,m.x*100,m.y*100);placeOverlay()}
  else if(m.act==='abbey'&&G){const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,m.x*100+50,m.y*100+50);placeOverlay()}
  else if(m.act==='cart'&&m.s>=0&&G){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,wx,wy);placeOverlay()}
  else if(['tower','top','captop'].includes(m.act)&&G){
    const b=towBase(m.q);
    if(b){const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,b[0],b[1]);placeOverlay()}
  }else if(!['wyrm','nocap','buy'].includes(m.act)&&G&&m.s>=0){
    const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,wx,wy);placeOverlay();
  }
  beat(900,end);
}

// small crown / outlaw icons for the seat that holds them
function xpHeld(i){
  if(!G||(!G.kr&&!G.tow&&!(G.ex&&G.ex.ab)&&!(G.ex&&G.ex.sp)&&!(G.ex&&G.ex.go)))return '';
  let h='';
  if(G.ex&&G.ex.go&&P(i)&&P(i).bars!=null)h+=`<span class="xpheld" title="Gold bars" data-w="1">${xpSvg('gold')}<em>${P(i).bars}</em></span>`;
  if(G.ex&&G.ex.sp&&P(i)){const p=P(i);h+=`<span class="xpheld" title="Bridges left" data-w="1">${xpSvg('bridge')}<em>${p.brg}</em></span><span class="xpheld" title="Keeps left" data-w="1">${xpSvg('keep')}<em>${p.kee}</em></span>`}
  if(G.kr){
    if(G.kr.crown===i)h+=`<span class="xpheld" title="Holds the crown">${xpSvg('crown')}</span>`;
    if(G.kr.outlaw===i)h+=`<span class="xpheld" title="Holds the outlaw">${xpSvg('outlaw')}</span>`;
  }
  if(G.tow){
    const p=P(i);
    h+=`<span class="xpheld" title="Tower floors left">${xpSvg('tower')}<em>${p.fl}</em></span>`;
    for(const q of p.pris||[])h+=`<span class="xpheld pr" title="Prisoner">${fi('meeple',q.p)}</span>`;
  }
  if(G.ex&&G.ex.ab&&P(i).abbey)h+=`<span class="xpheld" title="Abbey tile left">${xpSvg('abbey')}</span>`;
  return h;
}

// the button that buys a follower back (3 points), shown at the end of the tray during the place step
function buyChip(){
  const h=$('#hand');if(!h)return;
  const old=$('#xpbuy');
  if(!G||!G.tow||!myTurn('place')||!buyMoves().length){if(old)old.remove();return}
  let b=old;
  if(!b){
    b=document.createElement('button');b.id='xpbuy';b.type='button';b.className='btn';
    b.textContent='Free your follower: 3 points';
    b.addEventListener('click',()=>{const m=buyMoves()[0];if(m&&!UI.moved)performMove(m,sideToAct())});
  }
  h.appendChild(b);
}

// ---------- the "More players and boxes" page (opened from the start card) ----------
function setupSave(){try{localStorage.setItem('rv_setup2',JSON.stringify(UI.setup))}catch(e){}}
function showMore(keep){setupClamp();const o=UI.setup,cap=o.ic?6:5;
  const old=$('#modal .xpcard'),top=keep!=null?keep:(old?old.scrollTop:0);
  const chips=(k,vals)=>vals.map(v=>`<button class="opt" data-k="${k}" data-v="${v[0]}" aria-pressed="${o[k]===v[0]}">${v[1]}</button>`).join('');
  const peopleVals=[[1,'1 person'],[2,'2 people'],[3,'3 people'],[4,'4 people'],[5,'5 people'],...(o.ic?[[6,'6 people']]:[])];
  const rivalVals=[...(o.people>1?[[0,'No rivals']]:[]),[1,'1 rival'],[2,'2 rivals'],[3,'3 rivals'],[4,'4 rivals'],[5,'5 rivals']].filter(v=>v[0]<=cap-o.people);
  const rows=[{k:'river',pic:'meeple',n:'River',t:'12 tiles. A river starts the valley.'},{k:'ic',pic:'meeple',n:'Taverns and basilicas',t:'18 tiles. Taverns, basilicas and a champion.'},{k:'tb',pic:'meeple',n:'Merchants and masons',t:'24 tiles. Goods, a mason and a hog.'},...XPBOX.filter(b=>!b.h)].map(b=>{const on=!!o[b.k];return `<button type="button" class="xprow" data-x="${b.k}" aria-pressed="${on}"><span class="xppic">${b.pic==='meeple'?pcHtml('meeple',0):xpSvg(b.pic)}</span><span class="xptx"><b>${esc(b.n)}</b><span>${XNOTYET.includes(b.k)?'Not finished yet. ':''}${esc(b.t)}${XSTART.includes(b.k)?' Has its own start: the river stays home.':''}</span></span><span class="xpmark">${on?'On':'Off'}</span></button>`}).join('');
  $('#modal').innerHTML=`<div class="scrim"><div class="card drawer xpcard" role="dialog" aria-label="More players and boxes"><h1>Extras</h1>
    <p class="sub xpl xline">${xLine(o)}</p><div class="opts"><button type="button" class="opt" data-xs="0" aria-pressed="${!xOn(o).length}">Base box only</button><button type="button" class="opt" data-xs="1" aria-pressed="${XDONE.every(k=>o[k])}">All extras</button></div>
    <p class="sub xpl">People at this screen</p><div class="opts">${chips('people',peopleVals)}</div>
    <p class="sub xpl">Computer rivals</p><div class="opts">${chips('rivals',rivalVals)}</div>
    <h2 class="xph">Added boxes</h2><div class="xplist">${rows}</div>
    <button class="btn big" data-a="done">Done</button></div></div>`;
  const m=$('#modal');const card=m.querySelector('.xpcard');if(card)card.scrollTop=top;
  m.querySelectorAll('[data-xs]').forEach(b=>b.onclick=()=>{setExtras(b.dataset.xs==='1');showMore(card?card.scrollTop:top)});
  m.querySelectorAll('.opt[data-k]').forEach(b=>b.onclick=()=>{o[b.dataset.k]=+b.dataset.v;setupSave();showMore(card?card.scrollTop:top)});
  m.querySelectorAll('.xprow').forEach(b=>b.onclick=()=>{const k=b.dataset.x;o[k]=!o[k];startPick(o,k);setupSave();showMore(card?card.scrollTop:top)});
  m.querySelector('[data-a=done]').onclick=()=>showStart()}

// ---------- the robbers, table side (switch ex.rb): the robber panel on step 'rob', and the masks in the seat strip ----------
function robMasks(q){return G.pl.filter(o=>o.i!==q.i&&o.rob!=null&&o.rob===q.score).map(o=>`<span class="rbm" title="${esc(who(o.i))}'s robber" style="--c:${PCOL[o.i]}">${xpSvg('robber')}</span>`).join('')}
// the teacher in a seat's score plate (switch sc): a small picture beside the robber masks
function teachMark(q){return G.tea&&G.tea.at===q.i?`<span class="tchm" title="${esc(who(q.i))} has the teacher">${xpSvg('teacher')}</span>`:''}
// ---------- royal messages, table side (switch ex.ms): the message panel on step 'msg' ----------
const MSG_SHORT={road:'smallest road',town:'smallest town',priory:'smallest priory',pen:'banners',kn:'knights',fa:'farmers',tile:'one more tile',one:'one follower'};
const MSG_SAY={road:'Points of your smallest open road.',town:'Points of your smallest open town.',priory:'Points of your smallest open priory.',pen:'2 points for each banner in your towns.',kn:'2 points for each of your followers in towns.',fa:'2 points for each of your farmers.',tile:'Lay one more tile now.',one:'Score one follower alone. It comes home.'};
function msgPanel(){
  let p=$('#msgp');
  if(!G||!G.ex||!G.ex.ms||G.step!=='msg'||!G.msgUp||G.over||UI.show||!myTurn('msg')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='msgp';p.setAttribute('role','group');p.setAttribute('aria-label','A royal message');document.body.appendChild(p)}
  const s=sideToAct(),w=G.msgUp,pts=msgPts(w,s);
  const take=w==='tile'?'Lay one more tile':w==='one'?'Choose a follower':`Take it: ${pts} point${pts===1?'':'s'}`;
  p.innerHTML=`<h3 class="bzh">A royal message</h3><p class="bzl">${esc(MSG_SAY[w]||'')}</p><div class="bzbtns"><button type="button" class="bzb" data-do="1">${esc(take)}</button></div><div class="bzbtns"><button type="button" class="bzb" data-do="0">Take 2 points</button></div>`;
  p.querySelector('[data-do="1"]').onclick=()=>performMove({act:'msg',do:1},s);
  p.querySelector('[data-do="0"]').onclick=()=>performMove({act:'msg',do:0},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}
function robPanel(){
  let p=$('#robp');
  if(!G||!G.ex||!G.ex.rb||G.step!=='rob'||G.over||UI.show||!myTurn('rob')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='robp';p.setAttribute('role','group');p.setAttribute('aria-label','Robber');document.body.appendChild(p)}
  const s=sideToAct(),vs=[...new Set(G.pl.filter(q=>q.i!==s).map(q=>q.score))].sort((a,b)=>a-b);
  const btns=vs.map(v=>`<button type="button" class="rbb" data-v="${v}">${G.pl.filter(q=>q.i!==s&&q.score===v).map(q=>fi('meeple',q.i)).join('')}<span>at ${v} points</span></button>`).join('');
  p.innerHTML=`<h3 class="bzh">Robber</h3><p class="bzl">Put your robber beside a rival. He takes half of their next points.</p><div class="bzbtns">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Not now</button></div>`;
  p.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>performMove({act:'rob',v:+b.dataset.v},s));
  p.querySelector('[data-no]').onclick=()=>performMove({act:'rob',v:null,no:1},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}
// step 'fairk' (switch sl): the player picks the game of the fair; one button per kind the engine offers
const FAIR_KIND_TXT={aim:'Aim: nearest to the tent gets 5',knock:'Knock down: hit figures go home',swap:'Swap: take a rival’s place',catch:'Catch: throw to the next player'};
function fairPanel(){
  let p=$('#fairp');
  if(!G||!G.fair||G.step!=='fairk'||G.over||UI.show||!myTurn('fairk')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='fairp';p.setAttribute('role','group');p.setAttribute('aria-label','The fair');document.body.appendChild(p)}
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='fairk');
  const btns=ms.map(m=>`<button type="button" class="rbb" data-kind="${m.kind}"><span>${esc(FAIR_KIND_TXT[m.kind]||m.kind)}</span></button>`).join('');
  p.innerHTML=`<h3 class="bzh">The fair</h3><p class="bzl">Which game do we play?</p><div class="bzbtns">${btns}</div>`;
  p.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>performMove({act:'fairk',kind:b.dataset.kind},s));
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}

// ---------- wagers, table side (switch be): the panel on step 'bet', the spots on step 'betw', the piles on the tiles, the settle pop-up ----------
// the label of a chip on its button: '2/6', '4 for 8', '4/7+'
function chipLabel(c){const ch=CHIPS[c];return ch.x2?ch.n[0]+' for 8':ch.n.join('/')+(ch.plus?'+':'')}
// the chip panel of one seat (robPanel's copy). With more than one person at this screen the seat first sees only 'choose in secret'
function betPanel(){
  let p=$('#betp');
  if(!G||!G.bets||G.step!=='bet'||G.over||UI.show||!myTurn('bet')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='betp';p.setAttribute('role','group');p.setAttribute('aria-label','Wagers');document.body.appendChild(p)}
  const s=sideToAct(),key=G.turn+':'+s,hidden=G.pl.filter(q=>q.human).length>1&&UI.betOpen!==key;
  if(hidden){
    p.innerHTML=`<h3 class="bzh">Wagers</h3><p class="bzl">${esc(shortName(s))}, choose in secret.</p><div class="bzbtns"><button type="button" class="bzb" data-show="1">Show my chips</button></div>`;
    p.querySelector('[data-show]').onclick=()=>{UI.betOpen=key;betPanel()};
  }else{
    const btns=P(s).chips.map(c=>`<button type="button" class="betc" data-c="${c}" style="--c:${PCOL[s]}" aria-label="Chip ${chipLabel(c)}"><i class="bst"></i><b>${chipLabel(c)}</b><i class="bst"></i></button>`).join('');
    p.innerHTML=`<h3 class="bzh">Wagers</h3><p class="bzl">How many tiles will this road or town have in the end?</p><div class="bzbtns">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Not now</button></div>`;
    p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>performMove({act:'bet',c:+b.dataset.c},s));
    p.querySelector('[data-no]').onclick=()=>performMove({act:'bet',no:1},s);
  }
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}
// step 'betw': a glow on each road or town the wager may count for; label 'Town' or 'Road'
function betSpots(){
  if(!G||!G.cur||!myTurn('betw'))return;
  const s=sideToAct();
  for(const m of validMoves(s).filter(m=>m.act==='betw'&&m.s!=null&&G.sk[m.s]!=null)){
    const k=G.sk[m.s],l=G.sl[m.s],[wx,wy]=spotWorld(k,l),town=TSEG[G.tiles[k].t][l].ty==='C';
    xpGlowBtn(m,s,wx,wy,xpSvg('chip'),town?'Town':'Road',(town?'Town':'Road')+': the wager counts for it',()=>performMove(m,s))}
  placeOverlay()}
// the camera: step 'bet' shows the bet tile and the largest open feature of it; step 'betw' frames the spots
function betCam(){
  if(!G||!G.cur)return;
  if(G.step==='betw'){const ks=validMoves(sideToAct()).filter(m=>m.act==='betw'&&m.s!=null&&G.sk[m.s]!=null).map(m=>unkey(G.sk[m.s]));if(ks.length)tweenView(frameCells(ks,GLOWMIN(),CAMMAX()),400);return}
  if(G.step!=='bet'||!G.bets||!G.bets[G.cur.k])return;
  let F=null;for(const g of G.bets[G.cur.k].open){const f=G.fd[find(g)];if(f&&(!F||(f.tiles||[]).length>(F.tiles||[]).length))F=f}
  const cells=(F&&F.tiles?F.tiles.map(unkey):[]).concat([unkey(G.cur.k)]);tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}
// where a pile lies on its tile (tile units): the betting place, turned with the tile as spotWorld does
function betPos(k){const T=G.tiles[k],g=buildGeo(T.t).bet;if(!g)return null;const p=rotP([g.x,g.y],T.r);return p}
// the piles on the map: one chip per chip laid, in the seat's colour, blank side up, 3 units higher each; a count from 4 on; no pointer events
function renderBets(){
  for(const e of document.querySelectorAll('.bet-pile'))e.remove();
  if(!G||!G.bets)return;
  for(const k in G.bets){const B=G.bets[k],p=G.tiles[k]&&betPos(k);if(!p||!B.l.length)continue;
    const [px,py]=p,n=B.l.length;let inner='';
    B.l.forEach((e,i)=>{inner+=`<rect x="${(px-10).toFixed(1)}" y="${(py-6-3*i).toFixed(1)}" width="20" height="8" rx="2.5" fill="${PCOL[e.p]}" stroke="#3a1a10" stroke-width="1"/>`});
    if(n>=4)inner+=`<text x="${px.toFixed(1)}" y="${(py-12-3*(n-1)).toFixed(1)}" text-anchor="middle" font-size="7" font-weight="700" fill="#3a1a10">${n}</text>`;
    ferryLayer(k,inner,'bet-pile')}}
// fx 'bet': a settled pile shows its chips with the numbers and the points ('+4') on its tile for 1.6 s; no movement
function betShow(x){
  if(!G||!x||x.k==null||!G.tiles[x.k])return;
  const [tx,ty]=unkey(x.k),p=betPos(x.k)||[50,50];let inner='';
  x.l.forEach((e,i)=>{inner+=`<rect x="${(p[0]-10).toFixed(1)}" y="${(p[1]-6-3*i).toFixed(1)}" width="20" height="8" rx="2.5" fill="${PCOL[e.p]}" stroke="#3a1a10" stroke-width="1"/><text x="${p[0].toFixed(1)}" y="${(p[1]-0.5-3*i).toFixed(1)}" text-anchor="middle" font-size="5.5" font-weight="700" fill="#fff8e0">${chipLabel(e.c)}</text>`});
  const lay=ferryLayer(x.k,inner,'bet-pile bet-show'),pops=[];
  x.l.filter(e=>e.pts>0).forEach((e,j)=>{const el=document.createElement('div');el.className='pop still';el.style.setProperty('--c',PCOL[e.p]);el.textContent='+'+e.pts;addOv(el,tx*100+50,ty*100+50,{dy:-30-j*46});pops.push(el)});
  placeOverlay();
  setTimeout(()=>{lay.remove();pops.forEach(el=>el.remove())},1600)}
// ---------- the fever (switch pl): outbreak and flea tokens on the map, the flea step, the flee tray button ----------
// an outbreak tile: a cream token with the rat and its number (over: green-grey, no number); a flea tile: a flea at its upper right, red when its region is active
function renderFever(){
  document.querySelectorAll('.fever-layer').forEach(e=>e.remove());
  if(!G||!G.fv)return;
  const F=G.fv,act=new Set(feverMap().flatMap(c=>c.tiles));
  for(const k in F.src){if(!G.tiles[k])continue;const n=F.src[k];
    if(F.off.includes(k)){ferryLayer(k,'<circle cx="50" cy="50" r="15" fill="#8fa892" stroke="#4d5e4d" stroke-width="2"/>','fever-layer');continue}
    const rat=xpSvg('rat').replace('<svg viewBox="0 0 64 64"','<svg x="41" y="33" width="18" height="18" viewBox="0 0 64 64"');
    ferryLayer(k,`<circle cx="50" cy="50" r="15" fill="#fbf1d6" stroke="#b3261e" stroke-width="3"/>${rat}<text x="50" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#3a1a10">${n}</text>`,'fever-layer')}
  for(const k in F.flea){if(!G.tiles[k])continue;
    const fl=xpSvg('flea').replace('<svg viewBox="0 0 64 64"','<svg x="77" y="9" width="14" height="14" viewBox="0 0 64 64"');
    ferryLayer(k,`<circle cx="84" cy="16" r="10" fill="${act.has(k)?'#e0262b':'#f4c7cc'}" stroke="#3a1a10" stroke-width="1.2"/>${fl}`,'fever-layer')}}
// the flea step: a glow in the middle of each tile named by a flea move (the 12 nearest to the new tile); label: the figures that go home
function feverSpots(){
  if(!G||!G.fv||!G.cur||!myTurn('flea'))return;
  const s=sideToAct(),[cx,cy]=unkey(G.cur.k),seen=new Set(),ms=[];
  for(const m of validMoves(s)){if(m.act!=='flea'||seen.has(m.k))continue;seen.add(m.k);ms.push(m)}
  ms.sort((a,b)=>{const A=unkey(a.k),B=unkey(b.k);return Math.hypot(A[0]-cx,A[1]-cy)-Math.hypot(B[0]-cx,B[1]-cy)}).slice(0,12).forEach(m=>{
    const [x,y]=unkey(m.k),n=G.figs.filter(f=>G.sk[f.s]===m.k&&f.k!=='brn').length;
    xpGlowBtn(m,s,x*100+50,y*100+50,xpSvg('flea'),n?n+' home':'','Put a flea on this tile'+(n?', '+n+' home':''),()=>fleaAns(m))});
  placeOverlay()}
function fleaAns(m){if(UI.moved||!myTurn('flea'))return;buzz(10);performMove(m,sideToAct());markSeen()}
// the camera frames the new tile and the flea tiles (at most 12 nearest)
function fleaCam(){
  if(!G||!G.cur||!myTurn('flea'))return;
  const [cx,cy]=unkey(G.cur.k),ks=[...new Set(validMoves(sideToAct()).filter(m=>m.act==='flea').map(m=>m.k))].sort((a,b)=>{const A=unkey(a),B=unkey(b);return Math.hypot(A[0]-cx,A[1]-cy)-Math.hypot(B[0]-cx,B[1]-cy)}).slice(0,12);
  tweenView(frameCells([G.cur.k,...ks].map(unkey),GLOWMIN(),CAMMAX()),400)}
// the flight (switch pl): a round tray button like the gift button, beside it when both are there; in step 'place' only when a flee move exists
function fleeTray(h){
  let hf=$('#hflee');
  const ms=G&&G.fv&&G.cur&&!G.over&&myTurn('place')?validMoves(sideToAct()).filter(m=>m.act==='flee'):[];
  if(!ms.length){if(hf)hf.remove();UI.fleeOpen=false;UI.fleeS=null;return}
  if(!hf){hf=document.createElement('button');hf.id='hflee';hf.type='button';hf.addEventListener('click',fleeTap);h.appendChild(hf)}
  hf.classList.toggle('two',!!$('#hgift'));hf.setAttribute('aria-pressed',String(!!UI.fleeOpen));hf.setAttribute('aria-label','Flee');
  hf.innerHTML=`${xpSvg('runner')}<span>Flee</span>`}
// the tray button: opens the followers that may flee; again: back to the followers, then closed
function fleeTap(){if(!G||!G.fv||!myTurn('place'))return;sfx('click');
  if(!UI.fleeOpen){UI.fleeOpen=true;UI.fleeS=null}else if(UI.fleeS!=null)UI.fleeS=null;else UI.fleeOpen=false;
  renderFigSpots();renderHand()}
function fleeSel(s){UI.fleeS=s;renderFigSpots()}
// the glows: each follower that may flee (label 'Flee'); after a tap, its targets (label 'Here')
function fleeSpots(){
  if(!G||!G.fv||!UI.fleeOpen||!myTurn('place'))return;
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='flee');
  if(!ms.length)return;
  if(UI.fleeS==null){const seen=new Set();for(const m of ms){if(seen.has(m.s))continue;seen.add(m.s);const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);xpGlowBtn(m,s,wx,wy,xpSvg('runner'),'Flee','Let this follower flee',()=>fleeSel(m.s))}}
  else for(const m of ms){if(m.s!==UI.fleeS)continue;const [wx,wy]=spotWorld(G.sk[m.to],G.sl[m.to]);xpGlowBtn(m,s,wx,wy,xpSvg('runner'),'Here','Flee to this place',()=>fleeAns(m))}
  placeOverlay()}
function fleeAns(m){if(UI.moved||!myTurn('place'))return;buzz(10);UI.fleeOpen=false;UI.fleeS=null;performMove(m,sideToAct());markSeen()}

// ---------- gift cards, table side (switch gi): the gift button in the tray, the panel 'gifp', the glow buttons of the gift steps ----------
const GIFT_NAME={synod:'Synod',sweep:'Road sweeper',lie:'Change of side',cash:'Cash out',two:'Take two'};
const GIFT_TXT={synod:'Synod: a follower onto any open priory.',sweep:'Road sweeper: score any open road now.',lie:'Change of side: lie down or stand up on the same tile.',cash:'Cash out: a follower comes home, 2 points for each one there.',two:'Take two: draw another tile and choose.'};
const GIFT_LINE={gcash:'Who comes home?',gsyn:'Which priory?',gswp:'Which road is scored?',glie:'Who changes sides?',gtwo:'Keep one of the two tiles.'};
function isGiftStep(){return !!G&&!!G.step&&['gcash','gsyn','gswp','glie','gtwo'].includes(G.step)}
// the gift button: a small round button at the left end of the tray on the seat's own turn, with the count of gifts held
function giftTray(h){
  let hg=$('#hgift');
  const n=G&&G.ex&&G.ex.gi&&G.cur&&myTurn('place')?P(G.cur.p).gf.length:0;
  if(!n){if(hg)hg.remove();return}
  if(!hg){hg=document.createElement('button');hg.id='hgift';hg.type='button';hg.addEventListener('click',()=>{UI.giftOpen=!UI.giftOpen;giftPanel()});h.insertBefore(hg,h.firstChild)}
  hg.setAttribute('aria-label',`Your gifts: ${n}`);hg.innerHTML=`${xpSvg('giftbox')}<b>${n}</b>`;
  giftPanel()}
// the gift panel (like the robber's): the held kinds on step 'place' (opened by the gift button), or the two tiles on step 'gtwo'
function giftPanel(){
  let p=$('#gifp');
  const live=!!(G&&G.ex&&G.ex.gi&&G.cur&&!G.over&&!UI.show&&myTurn());
  const two=live&&G.step==='gtwo'&&!!G.cur.two, place=live&&G.step==='place'&&!!UI.giftOpen&&P(G.cur.p).gf.length>0;
  if(!two&&!place){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='gifp';p.setAttribute('role','group');p.setAttribute('aria-label','Your gifts');document.body.appendChild(p)}
  const s=sideToAct();
  if(two){
    p.innerHTML=`<h3 class="bzh">Take two</h3><div class="bzbtns">${G.cur.two.map((t,i)=>`<button type="button" class="gfb gft" data-i="${i}" aria-label="Keep this tile">${tileSvg(t,0)}<span>Keep this one</span></button>`).join('')}</div>`;
    p.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>performMove({act:'gtwo',i:+b.dataset.i},s));
  }else{
    const ok=validMoves(s).filter(m=>m.act==='gift').map(m=>m.c);
    const btns=[...new Set(P(s).gf)].map(k=>`<button type="button" class="gfb" data-c="${k}"${ok.includes(k)?'':' disabled'}><span>${esc(GIFT_TXT[k])}</span></button>`).join('');
    p.innerHTML=`<h3 class="bzh">Your gifts</h3><div class="bzbtns gfcol">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Close</button></div>`;
    p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.disabled)return;UI.giftOpen=false;performMove({act:'gift',c:b.dataset.c},s)});
    p.querySelector('[data-no]').onclick=()=>{UI.giftOpen=false;giftPanel()}}
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}
// the glow targets of the gift steps: at most the 9 nearest to the new tile
function giftItems(){
  const s=sideToAct(),ms=validMoves(s),out=[];
  if(G.step==='gcash')for(const m of ms.filter(q=>q.act==='gcash')){const n=2*figsIn(find(m.s)).filter(q=>isFol(q.k)).length;out.push({m,k:G.sk[m.s],l:G.sl[m.s],label:n+(n===1?' pt':' pts'),aria:`Send this follower home for ${n} point${n===1?'':'s'}`})}
  else if(G.step==='gsyn'){const all=ms.filter(q=>q.act==='gsyn'),kk=all.some(q=>q.k==='f')?'f':(all[0]?all[0].k:null);for(const m of all.filter(q=>q.k===kk))out.push({m,k:G.sk[m.s],l:G.sl[m.s],label:'Priory',aria:'Put a follower on this priory'})}
  else if(G.step==='gswp')for(const m of ms.filter(q=>q.act==='gswp')){const n=featPoints(G.fd[find(m.r)],true);out.push({m,k:G.sk[m.r],l:G.sl[m.r],label:n+(n===1?' pt':' pts'),aria:'Score this road now'})}
  else if(G.step==='glie'){const seen=new Set();for(const m of ms.filter(q=>q.act==='glie')){if(seen.has(m.to))continue;seen.add(m.to);const lie=G.fd[find(m.to)].ty==='F';out.push({m,k:G.sk[m.to],l:G.sl[m.to],label:lie?'Lie down':'Stand up',aria:lie?'Lie down here':'Stand up here'})}}
  const [cx,cy]=unkey(G.cur.k||G.order[G.order.length-1]);   // before the tile of this turn is laid: the last one
  return out.filter(o=>o.k!=null).map(o=>{const [x,y]=unkey(o.k);return {...o,d:Math.abs(x-cx)+Math.abs(y-cy)}}).sort((a,b)=>a.d-b.d).slice(0,9)}
function giftSpots(){
  const on=!!(G&&G.cur&&G.ex&&G.ex.gi&&isGiftStep()&&myTurn());
  if(!on&&!UI.giftOn)return;
  UI.giftOn=on;xpClearSpots();if(!on){placeOverlay();return}
  const s=sideToAct();
  for(const o of giftItems()){const [wx,wy]=spotWorld(o.k,o.l);xpGlowBtn(o.m,s,wx,wy,xpSvg('giftbox'),o.label,o.aria,()=>{if(!UI.moved)performMove(o.m,s)})}
  placeOverlay()}
// the camera frames the new tile and the glow targets of a gift step
function giftCam(){
  if(!G||!G.cur||!myTurn())return;
  const keys=new Set([G.cur.k||G.order[G.order.length-1],...giftItems().map(o=>o.k)]);
  tweenView(frameCells([...keys].map(unkey),GLOWMIN(),CAMMAX()),400)}

// ---------- orchards, table side (switch ex.tr): a small stack of fruit tokens on each tree tile, and the fruit panel on step 'fruit' ----------
// the stack: the top token's picture and the count left on the tile; no pointer events
function renderFruit(){
  const ov=$('#ov');if(!ov||!G||!G.fru)return;
  ov.querySelectorAll('.fruit-stack').forEach(e=>e.remove());
  for(const k in G.fru){const F=G.fru[k];if(!F.v.length)continue;const [x,y]=unkey(k),e=document.createElement('div');
    e.className='npc fruit-stack';e.style.pointerEvents='none';e.setAttribute('aria-hidden','true');
    e.innerHTML=xpSvg('fruit'+F.f)+'<b>×'+F.v.length+'</b>';addOv(e,x*100+6,y*100+60)}}
// the fruit panel (like the robber's): pick a token from a tree tile, or sell a set of different kinds
const FR_SELL_PTS=[3,6,10,15];
function fruitPanel(){
  let p=$('#frup');
  if(!G||!G.ex||!G.ex.tr||G.step!=='fruit'||G.over||UI.show||!myTurn('fruit')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='frup';p.setAttribute('role','group');p.setAttribute('aria-label','Fruit');document.body.appendChild(p)}
  const s=sideToAct(),held=P(s).frt;
  if(UI.frKey!==G.turn){UI.frKey=G.turn;UI.frSel=[1,2,3,4,5,6].filter(f=>held[f-1]>0).slice(0,4)}
  UI.frSel=(UI.frSel||[]).filter(f=>held[f-1]>0);
  const picks=validMoves(s).filter(m=>m.act==='fruit').map(m=>`<button type="button" class="frb" data-k="${m.k}" aria-label="Pick a fruit token, 2 to 5 points">${xpSvg('fruit'+G.fru[m.k].f)}<span>Pick<small>2 to 5 points</small></span></button>`).join('');
  const kinds=[1,2,3,4,5,6].filter(f=>held[f-1]>0);
  const n=UI.frSel.length;
  const tog=kinds.map(f=>`<button type="button" class="frb frt" data-f="${f}" aria-pressed="${UI.frSel.includes(f)}" aria-label="Fruit ${f}, ${held[f-1]} held">${xpSvg('fruit'+f)}<b>×${held[f-1]}</b></button>`).join('');
  const sell=kinds.length?`<div class="bzbtns">${tog}</div><div class="bzbtns"><button type="button" class="bzb pri" data-sell="1" ${n?'':'disabled'}>${n?`Sell ${n} for ${FR_SELL_PTS[n-1]}`:'Choose fruit to sell'}</button></div>`:'';
  p.innerHTML=`<h3 class="bzh">Fruit</h3><p class="bzl">Pick one, or sell different kinds.</p>${picks?`<div class="bzbtns">${picks}</div>`:''}${sell}<div class="bzbtns"><button type="button" class="bzb" data-no="1">Not now</button></div>`;
  p.querySelectorAll('.frb[data-k]').forEach(b=>b.onclick=()=>performMove({act:'fruit',k:b.dataset.k},s));
  p.querySelectorAll('.frt').forEach(b=>b.onclick=()=>{const f=+b.dataset.f;UI.frSel=UI.frSel.includes(f)?UI.frSel.filter(x=>x!==f):UI.frSel.length<4?[...UI.frSel,f].sort((a,c)=>a-c):UI.frSel;fruitPanel()});
  const sb=p.querySelector('[data-sell]');if(sb)sb.onclick=()=>performMove({act:'sell',set:[...UI.frSel]},s);
  p.querySelector('[data-no]').onclick=()=>performMove({act:'nofruit'},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px'}

// ---------- the bazaar, table side (switch ex.sp): one panel while the auction runs; rivals' steps are captions ----------
function bazKey(){const b=G.baz;return [b.tiles.length,b.pick?1:0,b.who,b.bid,b.top,b.ask.join(','),Object.keys(b.own).length].join('|')}
function bazPanel(){
  let p=$('#baz');
  if(!G||!G.ex||!G.ex.sp||G.step!=='baz'||!G.baz||G.over||UI.show){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='baz';p.setAttribute('role','group');p.setAttribute('aria-label','The bazaar');document.body.appendChild(p)}
  const b=G.baz,s=sideToAct(),mine=myTurn('baz'),multi=G.pl.filter(q=>q.human).length>1,nm=shortName(s),tk=bazKey();
  if(UI.bazKey!==tk){UI.bazKey=tk;UI.bazB=b.pick==null?0:b.bid+1}
  const lo=b.bid+1,hi=99,floor=b.pick==null?0:lo;
  const top=b.top!=null?b.top:b.who,wh=who(top),lead=`${wh} ${wh==='You'?'bid':'bids'} ${b.bid}.`;
  const tiles=b.tiles,cols=PHONE()?(tiles.length>4?3:Math.max(1,tiles.length)):Math.min(6,Math.max(1,tiles.length));
  const owned=Object.keys(b.own).map(q=>`<span class="bzown">${tileSvg(b.own[q],0)}${fi('meeple',+q)}</span>`).join('');
  const pts=mine?`<span class="bzpts">${multi?esc(nm)+' has':'You have'} ${P(s).score} points</span>`:'';
  const rival=(UI.step&&UI.step.t)||`${nm} is choosing.`;
  let art='',ctl='',line=rival;
  if(b.pick==null){
    if(UI.bazI==null||UI.bazI>=tiles.length)UI.bazI=0;
    const nobid=!!(G.rules&&G.rules.nobid);
    line=mine?(nobid?'Take a tile.':multi?`${nm}, pick a tile and say your bid.`:'Pick a tile and say your bid.'):rival;
    if(mine){
      art=`<div class="bzgrid" style="grid-template-columns:repeat(${cols},1fr)">${tiles.map((t,i)=>`<button type="button" class="bzt" data-i="${i}" aria-pressed="${i===UI.bazI}" aria-label="Tile ${i+1}">${tileSvg(t,0)}</button>`).join('')}</div>`;
      ctl=nobid?`<div class="bzbtns"><button type="button" class="bzb pri" data-a="offer">Take this tile</button></div>`:`<div class="bzrow"><button type="button" class="bzb" data-d="-1" aria-label="Less">&minus;</button><b class="bzn">${UI.bazB}</b><button type="button" class="bzb" data-d="1" aria-label="More">+</button>${pts}</div><div class="bzbtns"><button type="button" class="bzb pri" data-a="offer">Offer this tile</button></div>`;
    }
  }else{
    const grid=`<div class="bzgrid" style="grid-template-columns:repeat(${cols},1fr)">${tiles.map(t=>`<span class="bzt off">${tileSvg(t,0)}</span>`).join('')}</div>`;
    const up=`<div class="bzup">${tileSvg(b.pick.t,0)}</div>`;
    if(b.ask.length){
      line=mine?`${lead} ${multi?esc(nm)+', bid more, or pass.':'Bid more, or pass.'}`:rival;
      if(mine){UI.bazB=Math.min(hi,Math.max(lo,UI.bazB));
        art=up+grid;
        ctl=`<div class="bzrow"><button type="button" class="bzb" data-d="-1" aria-label="Less">&minus;</button><b class="bzn">${UI.bazB}</b><button type="button" class="bzb" data-d="1" aria-label="More">+</button>${pts}</div><div class="bzbtns"><button type="button" class="bzb pri" data-a="bid">Bid ${UI.bazB}</button><button type="button" class="bzb" data-a="nobid">Pass</button></div>`}
    }else{
      line=mine?`${lead}${multi?' '+esc(nm)+', keep it or sell it.':''}`:rival;
      if(mine){art=up+grid;
        ctl=`<div class="bzbtns"><button type="button" class="bzb pri" data-a="take">Keep it: pay ${b.bid}</button><button type="button" class="bzb" data-a="sell">Sell it: get ${b.bid}</button></div>`}
    }
  }
  p.innerHTML=`<h2 class="bzh">The bazaar</h2>${owned?`<div class="bzowned">${owned}</div>`:''}${art}<p class="bzl">${esc(line)}</p>${ctl}`;
  const act=m=>{if(!UI.moved)performMove(m,s)};
  p.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{UI.bazI=+e.dataset.i;sfx('click');bazPanel()});
  p.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{UI.bazB=Math.min(hi,Math.max(floor,UI.bazB+ +e.dataset.d));sfx('click');bazPanel()});
  p.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{const a=e.dataset.a;
    if(a==='offer')act({act:'pick',i:UI.bazI,b:G.rules&&G.rules.nobid?0:UI.bazB});
    else if(a==='bid')act({act:'bid',b:UI.bazB});
    else act({act:a})});
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;
  p.style.bottom=(hr&&hr.height?Math.max(0,innerHeight-hr.top+6):8)+'px';
}
