/* BOXES: what is in a box is seen before it is taken, one large slot by the thumb holds it, the same things in every race. `?boxes=0` = without this file.
   KIND = the seven things: word, colour, picture. Track races: s.item of the game. City courses: RO.sp.bx (own part below).
   Numbers and pictures: boxes-check.cjs, boxes-shoot.cjs */
if (!/[?&]boxes=0/.test(location.search)) {
  const INK = '#141413', KIND = {
    turbo: { w: 'TURBO', c: '#ffc400', p: '<path d="M8 12 28 32 8 52H24L44 32 24 12Z" fill="#fff"/><path d="M30 12 50 32 30 52H40L60 32 40 12Z" fill="#fff"/>' },
    shield: { w: 'SHIELD', c: '#17b26a', p: '<path d="M32 5 56 13V32C56 46 46 55 32 60 18 55 8 46 8 32V13Z" fill="#fff"/><path d="M32 14 47 19V32C47 41 41 47 32 51Z" fill="#8ff0bd" stroke="none"/>' },
    wall: { w: 'WALL', c: '#f07a1a', p: '<path d="M4 12H60V54H4Z" fill="#fff"/><path d="M4 26H60M4 40H60M24 12V26M44 12V26M14 26V40M34 26V40M52 26V40M24 40V54M44 40V54" fill="none"/>' },
    missile: { w: 'ROCKET', c: '#e02418', p: '<g transform="rotate(45 32 32)"><path d="M20 42 10 56H54L44 42Z" fill="#ffc400"/><path d="M32 0C42 8 45 18 45 28V50H19V28C19 18 22 8 32 0Z" fill="#fff"/><circle cx="32" cy="25" r="6" fill="#4ab8ff"/></g>' },
    emp: { w: 'SHOCK', c: '#1b8fe6', p: '<circle cx="32" cy="32" r="27" fill="none" stroke="#141413" stroke-width="11"/><circle cx="32" cy="32" r="27" fill="none" stroke="#fff" stroke-width="5"/><circle cx="32" cy="32" r="13" fill="#fff"/>' },
    magnet: { w: 'MAGNET', c: '#e8368f', p: '<path d="M8 6H24V32A8 8 0 0 0 40 32V6H56V32A24 24 0 0 1 8 32Z" fill="#fff"/><path d="M8 6H24V18H8ZM40 6H56V18H40Z" fill="#b9c2cc"/>' },
    storm: { w: 'LIGHTNING', c: '#7a3ff2', p: '<path d="M38 2 10 36H28L22 62 54 25H35L46 2Z" fill="#ffe14a"/>' } };
  const BX = FILM.boxes = { KIND, n: { taken: 0, fired: 0, hit: 0, blocked: 0, warned: 0 } }, svg = k => `<svg viewBox="-4 -4 72 72" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${KIND[k].p}</svg>`;
  const city = () => state === 'roam' && !!RO.sp && !!RO.sp.tk && !RO.sp.done ? RO.sp : null, track = () => !!pl && !!RC && RC.items && RC.type !== 'attract' && ['countdown', 'race'].includes(state) && !pl.finished && !SP_S.on, have = () => { const sp = city(); return sp ? sp.bx || null : track() ? pl.item || null : null; };
  for (const k in KIND) if (ITEMS[k]) ITEMS[k].name = KIND[k].w;

  /* ---------- the slot: one, large, beside the brake; left below on a laptop ---------- */
  { const st = document.createElement('style'); st.textContent = `#bx41{position:fixed;z-index:7;width:88px;height:96px;padding:0;margin:0;border:4px solid ${INK};border-radius:20px;background:var(--c);color:${INK};font:italic 900 16px/1 var(--hud);display:none;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;letter-spacing:0;text-transform:none;box-shadow:inset 0 0 0 3px #fff}
#bx41.on{display:block}#bx41 svg{position:absolute;left:14px;top:7px;width:52px;height:52px;overflow:visible}#bx41 b{position:absolute;left:3px;right:3px;bottom:3px;height:22px;line-height:22px;border-radius:0 0 12px 12px;background:#fff;text-align:center;white-space:nowrap;font-size:15px}#bx41 b.l{font-size:12.5px}
#bx41 kbd{position:absolute;left:100%;top:50%;margin-left:12px;transform:translateY(-50%);font:800 15px/1 var(--hud);background:rgba(20,20,19,.86);color:#fff;border-radius:8px;padding:8px 10px}body.touch #bx41 kbd{display:none}
#bx41.no{background:rgba(20,20,19,.42);border-color:rgba(255,255,255,.55);box-shadow:none;pointer-events:none}#bx41.no>*{display:none}#bx41:active{transform:scale(.94)}#bx41:focus-visible{outline:4px solid #1d6fe0;outline-offset:3px}
@keyframes bx41in{0%{transform:scale(1)}40%{transform:scale(1.22)}100%{transform:scale(1)}}#bx41.in{animation:bx41in .28s ease-out}
html body.bx41on.bx41on.bx41on.bx41on.bx41on :is(#tF,#itemBox,#itemChip){display:none!important}
@media (prefers-reduced-motion:reduce){#bx41.in{animation:none}}`; document.head.append(st); }
  const slot = document.createElement('button'); slot.id = 'bx41'; slot.type = 'button'; slot.tabIndex = -1; slot.innerHTML = '<span></span><b></b><kbd>SPACE</kbd>'; document.body.append(slot);
  const fire = () => { if (!have() || paused) return; pressed.fire = true; }; slot.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fire(); });
  let shown = '', seat = 0;
  function sit() { const B = $('#tB'), r = B && B.getBoundingClientRect(), S = slot.style; if (TOUCH.on && r && r.width > 4) { S.left = 'auto'; S.right = innerWidth - r.left + 14 + 'px'; S.bottom = Math.max(8, innerHeight - r.bottom - 12) + 'px'; } else { const m = $('#map'), q = m && m.checkVisibility() && m.getBoundingClientRect(); S.right = 'auto'; S.left = (q && q.width > 20 && q.left < 300 && q.bottom > innerHeight - 130 ? q.right + 18 : 20) + 'px'; S.bottom = '24px'; } }
  function hud() { const on = !!city() || track(), k = on ? have() : null, key = on ? k || '-' : ''; if (key !== shown) { const was = shown; shown = key; document.body.classList.toggle('bx41on', on); slot.className = on ? k ? 'on' : 'on no' : ''; if (k) { slot.style.setProperty('--c', KIND[k] ? KIND[k].c : '#fff'); slot.firstChild.innerHTML = KIND[k] ? svg(k) : ''; const b = slot.children[1], w = KIND[k] ? KIND[k].w : ITEMS[k].name; b.textContent = w; b.className = w.length > 7 ? 'l' : ''; slot.setAttribute('aria-label', 'Use ' + w); if (was) slot.classList.add('in'); } seat = 0; } if (on && seat++ % 60 === 0) sit(); }

  /* the box says what is in it: no wheel of fortune afterwards */
  stepSim = (f => function () { const r = f.apply(this, arguments); itemSpinUntil = 0; return r; })(stepSim);
  updWorld = (f => function () { const r = f.apply(this, arguments); hud(); return r; })(updWorld);
}
