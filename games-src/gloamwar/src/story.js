/* Gloamwar story layer (STORY-BIBLE.md, ../STORY-BIBLE-STANDARD.md). Reads window.CAMPAIGN (story, cast, chapter brief/sum/echo/bg).
   - Story beat cards replace the kit's speech bubble (GXC.scene): backdrop slot + portrait slot + speaker + one line, tap to go on, Skip.
   - Before a chapter: its beats, flagged echo lines ("Because ..."), then the briefing card (brief, goal, consequences of earlier choices).
   - Opening cutscene (6 beats) before the campaign map the first time; act-break scenes before acts 2 and 3; the ending after the last boss.
   - Journal window on the campaign map: The story so far + Cast.
   Art slots: GWSTORYART[slot] (data URIs that build.py embeds from src/art/story/<slot>.webp); missing ones fall back to a painted
   gradient backdrop and the cast icon. ASSET-SLOTS.md lists every slot. */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.CAMPAIGN || !window.GXC) return;
  var DATA = window.CAMPAIGN, ST = DATA.story || {}, ART = window.GWSTORYART || {}, KEY = 'gw-story-v1';
  function seen() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function mark(k) { var s = seen(); s[k] = 1; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function flags() { if (window.GWSTORY && GWSTORY._flags) return GWSTORY._flags; try { return (window.CAMP && CAMP.profile().flags) || {}; } catch (e) { return {}; } }
  function beaten(id) { if (window.GWSTORY && GWSTORY._beaten) return !!GWSTORY._beaten[id]; try { var p = GXC.progress(); return !!(p.ch[id] && p.ch[id].beaten); } catch (e) { return false; } }
  function byId(id) { for (var i = 0; i < DATA.chapters.length; i++) if (DATA.chapters[i].id === id) return DATA.chapters[i]; return null; }
  function num(c) { return DATA.chapters.indexOf(c) + 1; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, txt, on) { var b = el('button', 'gxc-btn ' + cls, txt); b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); on(); }); return b; }

  var css = '.gwst{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;background:#120c08;color:#f6ead2;font-family:"Alegreya Sans",system-ui,sans-serif;overflow:hidden}' +
    '.gwst-bg{position:absolute;inset:0;background-size:cover;background-position:center;pointer-events:none}.gwst-bg svg{width:100%;height:100%;display:block}' +
    '.gwst-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,12,8,0) 35%,rgba(18,12,8,.82) 78%,rgba(18,12,8,.95))}' +
    '.gwst-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:max(12px,env(safe-area-inset-top)) 16px 0;z-index:2}' +
    '.gwst-ttl{font:700 14px/1.2 Cinzel,serif;letter-spacing:.08em;text-transform:uppercase;color:#f2c879;text-shadow:0 1px 3px #000}' +
    '.gwst-card{position:relative;z-index:2;width:min(720px,calc(100% - 32px));margin:0 16px max(18px,env(safe-area-inset-bottom));display:flex;gap:14px;align-items:flex-start;cursor:pointer}' +
    '.gwst-pt{flex:0 0 auto;width:92px;height:92px;border-radius:14px;border:3px solid #e2b866;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.6);background:#5a3a20;display:grid;place-items:center}' +
    '.gwst-pt img{width:100%;height:100%;object-fit:cover;display:block}.gwst-pt svg{width:64%;height:64%}' +
    '.gwst-say{flex:1 1 auto;min-width:0}.gwst-name{font:700 15px/1.2 Cinzel,serif;letter-spacing:.06em;color:#f2c879;margin:2px 0 6px}' +
    '.gwst-text{font-size:19px;line-height:1.4;margin:0;text-shadow:0 1px 2px rgba(0,0,0,.7)}.gwst-text.in{animation:gwstIn .22s ease-out}' +
    // the speaker stands in the scene (portrait as the head, a cloak in their colour) and talks in a speech bubble beside them
    '.gwst-card{align-items:flex-end;gap:6px}.gwst-fig{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;width:92px}' +
    '.gwst-card .gwst-pt{width:66px;height:66px;border-radius:50%;position:relative;z-index:1}.gwst-body{width:92px;height:116px;margin-top:-12px;display:block}' +
    '.gwst-card .gwst-say{position:relative;background:#f6ead2;color:#2a1a0c;border:2px solid #b98a52;border-radius:18px;padding:12px 16px 14px;margin:0 0 64px 12px;box-shadow:0 8px 22px rgba(0,0,0,.55)}' +
    '.gwst-card .gwst-say:before{content:"";position:absolute;left:-21px;top:20px;border:12px solid transparent;border-right:20px solid #b98a52;border-left:0}' +
    '.gwst-card .gwst-say:after{content:"";position:absolute;left:-16px;top:22px;border:10px solid transparent;border-right:17px solid #f6ead2;border-left:0}' +
    '.gwst-card .gwst-name{color:#8a5a2b}.gwst-card .gwst-text{text-shadow:none;font-size:18px}' +
    '@media (min-width:900px){.gwst-fig{width:136px}.gwst-card .gwst-pt{width:100px;height:100px}.gwst-body{width:136px;height:172px}.gwst-card .gwst-say{margin-bottom:104px}.gwst-card .gwst-text{font-size:21px}}' +
    '@keyframes gwstIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '.gwst-tag{display:inline-block;margin:0 0 8px;padding:3px 10px;border-radius:999px;background:#e2b866;color:#2a1a0c;font-size:13px;font-weight:700}' +
    '.gwst-row{position:relative;z-index:2;display:flex;gap:10px;justify-content:flex-end;align-items:center;width:min(720px,calc(100% - 32px));margin:0 16px max(16px,env(safe-area-inset-bottom))}' +
    '.gwst-row .gxc-btn{min-height:48px;min-width:104px}.gwst .gwst-row .gxc-btn.ghost{background:rgba(246,234,210,.14);color:#f6ead2;border:2px solid rgba(246,234,210,.55);box-shadow:none}.gwst-dots{flex:1 1 auto;display:flex;gap:6px}.gwst-dots i{width:8px;height:8px;border-radius:50%;background:rgba(246,234,210,.3)}.gwst-dots i.on{background:#f2c879}.gwst-dots i.was{background:rgba(242,200,121,.6)}' +
    '.gwst-brief{position:relative;z-index:2;width:min(640px,calc(100% - 32px));max-height:calc(100% - 120px);overflow:auto;margin:0 16px 12px;padding:18px 18px 14px;border-radius:16px;background:#f3e6c8;color:#2a1a0c;box-shadow:0 10px 30px rgba(0,0,0,.6);border:2px solid #b98a52}' +
    '.gwst-brief .gwst-lbl{font:700 13px/1.2 Cinzel,serif;letter-spacing:.08em;text-transform:uppercase;color:#8a5a2b}.gwst-brief h2{font:700 24px/1.15 Cinzel,serif;margin:4px 0 10px}' +
    '.gwst-brief p{font-size:17px;line-height:1.45;margin:0 0 12px}.gwst-goal{border-left:4px solid #c9662a;background:rgba(201,102,42,.1);padding:8px 12px;border-radius:6px;font-size:16px;line-height:1.35;margin:0 0 10px}' +
    '.gwst-goal b,.gwst-cons b,.gwst-new b{display:block;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#8a5a2b}.gwst-cons,.gwst-new{font-size:15px;line-height:1.35;margin:0 0 10px;padding:8px 12px;border-radius:6px;background:rgba(226,184,102,.3)}' +
    '.gwst-j{position:fixed;inset:0;z-index:71;background:rgba(18,12,8,.6);display:flex;align-items:center;justify-content:center}' +
    '.gwst-js{position:relative;width:min(760px,calc(100% - 24px));height:min(86%,760px);display:flex;flex-direction:column;background:#f3e6c8;color:#2a1a0c;border-radius:16px;border:2px solid #b98a52;box-shadow:0 10px 30px rgba(0,0,0,.6)}' +
    '.gwst-jh{display:flex;align-items:center;gap:10px;padding:12px 12px 6px 18px}.gwst-jh h2{flex:1 1 auto;margin:0;font:700 22px/1.2 Cinzel,serif}' +
    '.gwst-x{width:44px;height:44px;border-radius:50%;border:2px solid #8a5a2b;background:#fff8ec;color:#2a1a0c;font-size:22px;line-height:1;cursor:pointer}' +
    '.gwst-tabs{display:flex;gap:8px;padding:0 18px 8px}.gwst-tabs .gxc-btn{flex:1 1 0;min-height:44px}.gwst-tabs .gxc-btn.on{background:#c9662a;color:#fff8ec}' +
    '.gwst-jb{flex:1 1 auto;overflow:auto;padding:4px 18px 18px;font-size:16px;line-height:1.4}.gwst-jb h3{font:700 16px/1.2 Cinzel,serif;margin:14px 0 6px;color:#8a5a2b}' +
    '.gwst-hook{font-style:italic;font-size:17px;margin:6px 0 8px}.gwst-sum{margin:0 0 6px}.gwst-sum b{font-weight:700}.gwst-ch{font-size:14px;color:#6a4a2a;margin:0 0 6px 14px}' +
    '.gwst-cast{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.gwst-cc{display:flex;gap:10px;padding:8px;border:2px solid #d9c49a;border-radius:10px;background:#fbf3e0}' +
    '.gwst-cc .gwst-pt{width:56px;height:56px;border-width:2px;border-radius:10px}.gwst-cc b{display:block;font-size:16px}.gwst-cc small{display:block;font-size:14px;line-height:1.3;color:#4a3420}.gwst-cc q{display:block;font-size:14px;font-style:italic;margin-top:3px}' +
    '.gwst-hookline{max-width:30em;margin:8px auto 0;font-style:italic}' +
    '.gwst-jbtn svg{width:22px;height:22px;display:block;margin:auto}.gwst-jbtn span{margin-left:6px}.gwst-jbtn{display:inline-flex;align-items:center;justify-content:center}' +
    '@media (max-width:599px){.gxc-head .gwst-jbtn{padding:4px 0;width:44px}.gwst-jbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.gxc-head .gxc-ib[aria-label^="War camp"],.gxc-head .gxc-score{padding-left:10px;padding-right:10px}}' +
    '@media (min-width:900px){.gwst-pt{width:124px;height:124px}.gwst-text{font-size:22px}.gwst-name{font-size:17px}.gwst-brief{padding:24px 26px 18px}.gwst-brief h2{font-size:28px}.gwst-brief p{font-size:18px}.gwst-ttl{font-size:16px}.gwst-brief .gwst-lbl,.gwst-goal b,.gwst-cons b,.gwst-new b,.gwst-cons,.gwst-new,.gwst-ch,.gwst-cc small,.gwst-cc q,.gwst-tag,.gwst-goal{font-size:16px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- art slots
  var PAL = { hobstead: ['#3b2a1c', '#c98a4a', 0], woods: ['#1d2a1c', '#6b8a4a', 0], river: ['#26323a', '#9db0a0', 0], hills: ['#2a2420', '#8a6a4a', 0], cragmaw: ['#2b2420', '#7a5a42', 0],
    camp: ['#1c1416', '#6a3a2a', 1], steppe: ['#2a2a32', '#b0a89a', 0], coast: ['#1a2630', '#7a96a8', 0], citadel: ['#262a32', '#c8ccd2', 0], pass: ['#1e2430', '#a8b8c8', 0],
    plains: ['#2c2a1e', '#b8a060', 0], brass: ['#2a2014', '#c8963a', 0], road: ['#1a1414', '#5a4a44', 1], charglen: ['#16161c', '#4a4a58', 0], kiln: ['#1a0e0a', '#e0602a', 2],
    act2: ['#262a32', '#c8ccd2', 0], act3: ['#1e1e24', '#6a6a72', 1] };
  function palette(slot) {
    if (PAL[slot]) return PAL[slot];
    if (/^open-[15]/.test(slot)) return ['#140c0a', '#5a3a2a', 1]; if (/^open/.test(slot)) return ['#2a1e14', '#b07a40', 0];
    if (/^end-[12]/.test(slot)) return ['#1a0e0a', '#f07a30', 2]; if (/^end/.test(slot)) return ['#2a2226', '#c89060', 2];
    return ['#1a1410', '#6a4a30', 1];
  }
  // a drawn vignette per scene (placeholder art until the owner's backdrop or v-<scene> slot is dropped in; ASSET-SLOTS.md).
  // The scene's main object sits around x 600-1000 so a phone (which shows only the middle of the 1600-wide picture) still sees it.
  var SCENE = { hobstead: 'inn', woods: 'woods', river: 'mill', hills: 'forge', cragmaw: 'toll', camp: 'camp', steppe: 'steppe', coast: 'lamphouse', citadel: 'walls', pass: 'pass',
    plains: 'plains', brass: 'tower', road: 'road', charglen: 'graves', kiln: 'kiln', act2: 'walls', act3: 'lamphouse' };
  function sceneOf(slot) { return SCENE[slot] || (/^open-[15]|^end-[12]/.test(slot) ? 'kiln' : /^open/.test(slot) ? 'inn' : /^end/.test(slot) ? 'lamphouse' : 'road'); }
  function vignette(sc, p) {
    var dk = '#120c08', md = p[0], lt = p[1], glow = '#ffc45a', g = '';
    var hill = '<path d="M0 640 C300 560 520 600 800 570 C1080 540 1300 600 1600 560 L1600 900 L0 900Z" fill="' + md + '"/>';
    switch (sc) {
      case 'inn': g = hill + '<path d="M560 600 V400 L760 290 L960 400 V600Z" fill="#3a2414"/><path d="M540 410 L760 280 L980 410 L960 420 L760 305 L560 420Z" fill="' + dk + '"/>' +
        '<rect x="700" y="470" width="86" height="130" rx="40" ry="40" fill="' + glow + '"/><rect x="600" y="440" width="60" height="50" fill="' + glow + '" opacity=".8"/><rect x="860" y="440" width="60" height="50" fill="' + glow + '" opacity=".55"/>' +
        '<rect x="880" y="250" width="34" height="90" fill="' + dk + '"/><ellipse cx="560" cy="585" rx="34" ry="24" fill="#5a3a20"/><ellipse cx="1000" cy="585" rx="34" ry="24" fill="#5a3a20"/>'; break;
      case 'mill': g = hill + '<path d="M0 700 C300 660 600 720 800 690 C1000 660 1300 720 1600 680 L1600 760 C1300 800 1000 740 800 770 C600 800 300 740 0 780Z" fill="#5f7f8f" opacity=".9"/>' +
        '<path d="M640 640 V420 L760 340 L880 420 V640Z" fill="#4a3220"/><circle cx="940" cy="560" r="110" fill="none" stroke="' + dk + '" stroke-width="18"/>' +
        [0, 45, 90, 135].map(function (a) { return '<line x1="940" y1="560" x2="' + (940 + 110 * Math.cos(a * Math.PI / 180)).toFixed(0) + '" y2="' + (560 + 110 * Math.sin(a * Math.PI / 180)).toFixed(0) + '" stroke="' + dk + '" stroke-width="10"/><line x1="940" y1="560" x2="' + (940 - 110 * Math.cos(a * Math.PI / 180)).toFixed(0) + '" y2="' + (560 - 110 * Math.sin(a * Math.PI / 180)).toFixed(0) + '" stroke="' + dk + '" stroke-width="10"/>'; }).join('') +
        '<rect x="730" y="470" width="50" height="60" fill="' + glow + '" opacity=".8"/>'; break;
      case 'woods': g = hill + [460, 560, 650, 760, 850, 950, 1060, 1150].map(function (x, i) { var h = 260 + (i * 53) % 120; return '<path d="M' + (x - 60) + ' 640 L' + x + ' ' + (640 - h) + ' L' + (x + 60) + ' 640Z" fill="' + (i % 2 ? dk : '#1a2a18') + '"/>'; }).join('') +
        '<g fill="#e8f0f4" opacity=".55">' + [520, 700, 880, 1010].map(function (x) { return '<circle cx="' + x + '" cy="630" r="10"/>'; }).join('') + '</g>'; break;
      case 'forge': g = '<path d="M300 650 L700 330 L1100 360 L1400 650Z" fill="' + md + '"/><rect x="900" y="200" width="60" height="200" fill="' + dk + '"/><path d="M640 640 V470 Q780 380 920 470 V640Z" fill="#2a1a10"/>' +
        '<path d="M700 640 V540 Q780 480 860 540 V640Z" fill="#ff7a1a"/><ellipse cx="780" cy="600" rx="70" ry="40" fill="' + glow + '" opacity=".8"/><path d="M960 590 h130 l-20 30 h-90 z M1000 620 h40 v30 h-40z" fill="' + dk + '"/>' +
        '<g fill="#a89888" opacity=".4"><circle cx="930" cy="170" r="30"/><circle cx="960" cy="120" r="40"/><circle cx="1000" cy="70" r="50"/></g>'; break;
      case 'toll': g = hill + '<rect x="520" y="420" width="560" height="200" fill="#4a3a30"/>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect x="' + (520 + i * 84) + '" y="395" width="44" height="30" fill="#4a3a30"/>'; }).join('') +
        '<path d="M740 620 V520 Q800 460 860 520 V620Z" fill="' + dk + '"/><rect x="600" y="300" width="90" height="140" fill="#3a2c24"/><g fill="' + dk + '"><rect x="1100" y="560" width="120" height="50"/><circle cx="1125" cy="615" r="16"/><circle cx="1195" cy="615" r="16"/></g><path d="M1105 560 q55 -50 110 0Z" fill="#1a1414"/>'; break;
      case 'camp': g = hill + [560, 760, 960].map(function (x, i) { return '<path d="M' + (x - 110) + ' 620 L' + x + ' ' + (440 - i * 20) + ' L' + (x + 110) + ' 620Z" fill="' + (i === 1 ? '#5a1e18' : '#3a1612') + '"/><path d="M' + (x - 20) + ' 620 L' + x + ' 560 L' + (x + 20) + ' 620Z" fill="' + dk + '"/>'; }).join('') +
        '<ellipse cx="860" cy="640" rx="70" ry="22" fill="#ff7a1a" opacity=".8"/><rect x="1100" y="360" width="8" height="260" fill="' + dk + '"/><path d="M1108 365 h90 l-20 30 l20 30 h-90z" fill="#7a1e18"/>'; break;
      case 'steppe': g = '<path d="M0 620 C400 600 1200 640 1600 610 L1600 900 L0 900Z" fill="' + md + '"/><path d="M640 620 Q640 520 760 500 Q880 520 880 620Z" fill="#5a4a3a"/><rect x="740" y="470" width="40" height="40" fill="#3a2e24"/>' +
        '<path d="M960 600 l20 -50 h90 l20 -20 l12 18 l-20 22 l0 30 m-110 0 v20 m100 -20 v20" stroke="' + dk + '" stroke-width="12" fill="none"/><path d="M380 560 q60 -40 120 0" stroke="#d8d0c0" stroke-width="6" fill="none" opacity=".5"/>'; break;
      case 'lamphouse': g = '<path d="M0 640 C400 620 1200 660 1600 630 L1600 900 L0 900Z" fill="#3e5a6a"/><path d="M500 640 L620 560 L760 600 V640Z" fill="' + md + '"/>' +
        '<path d="M740 640 L770 330 H850 L880 640Z" fill="#d8d0c0"/><rect x="760" y="270" width="100" height="70" fill="' + dk + '"/><rect x="775" y="282" width="70" height="46" fill="' + glow + '"/><path d="M740 270 L810 220 L880 270Z" fill="' + dk + '"/>' +
        '<path d="M845 300 L1300 230 L1300 370Z" fill="' + glow + '" opacity=".18"/><path d="M1000 640 l40 -40 h120 l40 40z M1080 600 v-80 l40 60z" fill="' + dk + '"/>'; break;
      case 'walls': g = hill + '<rect x="380" y="380" width="840" height="240" fill="#d8dce2"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (380 + i * 88) + '" y="350" width="48" height="34" fill="#d8dce2"/>'; }).join('') +
        '<path d="M720 620 V500 Q800 420 880 500 V620Z" fill="' + dk + '"/><rect x="740" y="400" width="120" height="44" fill="#8a8e96"/><rect x="560" y="250" width="100" height="140" fill="#c8ccd2"/><rect x="940" y="250" width="100" height="140" fill="#c8ccd2"/>'; break;
      case 'pass': g = '<path d="M0 900 V200 L520 120 L700 640 L620 900Z" fill="' + dk + '"/><path d="M1600 900 V180 L1080 140 L900 640 L980 900Z" fill="' + dk + '"/><path d="M700 640 L800 300 L900 640Z" fill="#a8c0d4" opacity=".45"/>' +
        '<g fill="#cfe0ec" opacity=".7"><ellipse cx="640" cy="420" rx="26" ry="34"/><ellipse cx="960" cy="380" rx="26" ry="34"/><ellipse cx="600" cy="540" rx="22" ry="30"/></g>'; break;
      case 'plains': g = '<path d="M0 620 C300 560 600 600 900 570 C1200 540 1400 590 1600 560 L1600 900 L0 900Z" fill="' + md + '"/><rect x="900" y="330" width="110" height="250" fill="#5a4a3a"/><path d="M890 330 L955 270 L1020 330Z" fill="' + dk + '"/>' +
        [460, 540, 620, 700, 780].map(function (x) { return '<rect x="' + x + '" y="560" width="8" height="70" fill="' + dk + '"/>'; }).join('') + '<rect x="460" y="575" width="328" height="8" fill="' + dk + '"/>'; break;
      case 'tower': g = hill + '<path d="M740 620 L760 200 L840 200 L860 620Z" fill="#c8963a"/><path d="M730 200 L800 120 L870 200Z" fill="#8a5a1a"/><rect x="780" y="260" width="40" height="50" fill="' + glow + '"/>' +
        '<rect x="520" y="500" width="160" height="120" fill="#4a3a28"/><rect x="560" y="400" width="30" height="110" fill="' + dk + '"/><rect x="960" y="480" width="180" height="140" fill="#4a3a28"/><rect x="1060" y="380" width="30" height="110" fill="' + dk + '"/>' +
        '<g fill="#8a8078" opacity=".45"><circle cx="575" cy="370" r="28"/><circle cx="1075" cy="350" r="30"/></g>'; break;
      case 'road': g = '<path d="M500 900 L900 120 L1300 900Z" fill="' + md + '"/><path d="M820 640 L740 560 L860 480 L780 400 L880 320 L840 250" stroke="#8a7a6a" stroke-width="22" fill="none" stroke-linecap="round"/>' +
        '<path d="M860 170 q40 -60 80 -10" stroke="#3a2a24" stroke-width="16" fill="none"/>'; break;
      case 'graves': g = hill + '<rect x="560" y="420" width="160" height="200" fill="#26262e"/><path d="M550 425 L640 360 L730 425Z" fill="' + dk + '"/><rect x="900" y="440" width="140" height="180" fill="#26262e"/><path d="M890 445 L970 390 L1050 445Z" fill="' + dk + '"/>' +
        [620, 700, 780, 860, 940, 1020].map(function (x, i) { return '<path d="M' + (x - 14) + ' 680 v-34 q14 -18 28 0 v34z" fill="#5a5a68" transform="translate(0 ' + (i % 2) * 18 + ')"/>'; }).join(''); break;
      case 'kiln': g = '<path d="M300 900 L700 300 Q800 250 900 300 L1300 900Z" fill="' + md + '"/><path d="M720 320 Q800 270 880 320 L840 380 Q800 360 760 380Z" fill="#ff7a1a"/>' +
        '<path d="M790 380 C760 480 840 540 800 640" stroke="#ff5a1f" stroke-width="14" fill="none" opacity=".8"/>'; break;
    }
    return g;
  }
  function backdrop(slot) {
    var d = el('div', 'gwst-bg'), sc = sceneOf(slot); d.dataset.scene = sc;
    if (ART[slot]) { d.style.backgroundImage = 'url(' + ART[slot] + ')'; return d; }
    if (ART['v-' + sc]) { d.style.backgroundImage = 'url(' + ART['v-' + sc] + ')'; return d; }
    var p = palette(slot), glow = p[2] === 2 ? '<radialGradient id="gk" cx=".5" cy=".55" r=".35"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>' : '';
    d.innerHTML = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[0] + '"/></linearGradient>' + glow + '</defs>' +
      '<rect width="1600" height="900" fill="url(#gs)"/>' + (glow ? '<ellipse cx="800" cy="430" rx="420" ry="260" fill="url(#gk)"/>' : '') +
      vignette(sc, p) + '<path d="M0 760 C400 720 1200 780 1600 740 L1600 900 L0 900Z" fill="#120c08" opacity=".85"/>' +
      (p[2] === 1 ? '<g fill="#e8e0d8" opacity=".35">' + [80, 240, 410, 590, 760, 930, 1120, 1290, 1470].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (90 + (i * 137) % 420) + '" r="3"/>'; }).join('') + '</g>' : '') + '</svg>';
    return d;
  }
  function castOf(who, def) {
    var c = (DATA.cast || {})[who]; if (c) return c;
    if (who === 'opponent' && def) return (DATA.cast || {})[def.opponent.cast] || { name: def.opponent.name, icon: 'skull', color: '#5a1a1a' };
    return DATA.cast.narrator;
  }
  function portrait(who, def) {
    var c = castOf(who, def), d = el('div', 'gwst-pt'), slot = c.portrait || ('p-' + who);
    if (ART[slot]) { var im = el('img'); im.alt = c.name || ''; im.src = ART[slot]; d.appendChild(im); return d; }
    d.style.background = c.color || '#5a3a20';
    d.innerHTML = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="' + ((window.ICONS || {})[c.icon] || (window.ICONS || {}).lantern || '') + '" fill="#f6e9c8"/></svg>';
    return d;
  }

  function cloak(col) { return '<svg class="gwst-body" viewBox="0 0 92 116" aria-hidden="true"><ellipse cx="46" cy="112" rx="42" ry="4" fill="rgba(0,0,0,.5)"/><path d="M46 4 C29 4 21 17 19 32 L7 112 H85 L73 32 C71 17 63 4 46 4Z" fill="' + col + '" stroke="#120c08" stroke-width="3"/><path d="M46 22 V112 M30 40 L22 104 M62 40 L70 104" stroke="rgba(0,0,0,.28)" stroke-width="3" fill="none"/></svg>'; }
  // ---------- the player: beats then (optionally) a briefing card
  var OPEN = null;
  function close() { if (OPEN && OPEN.parentNode) OPEN.parentNode.removeChild(OPEN); OPEN = null; document.removeEventListener('keydown', onKey); }
  var keyFn = null; function onKey(e) { if (keyFn) keyFn(e); }
  // beats: [{who, text, bg, tag}], o: {title, def, bg, brief: fn(root, done) | null, last}
  function play(beats, o) {
    o = o || {};
    return new Promise(function (done) {
      close(); var root = el('div', 'gwst'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', o.title || 'Story'); OPEN = root; document.body.appendChild(root);
      var i = 0, bgSlot = null, bgEl = null;
      var finish = function () { close(); done(); };
      var inBeats = false; var toBrief = function () { inBeats = false; if (o.brief) { keyFn = null; root.innerHTML = ''; root.appendChild(backdrop(o.bg || 'road')); o.brief(root, finish); } else finish(); };
      if (!beats.length) return toBrief();
      var top = el('div', 'gwst-top'); top.appendChild(el('div', 'gwst-ttl', o.title || ''));
      var card = el('div', 'gwst-card'), fig = el('div', 'gwst-fig'), pt = el('div'), body = el('div'), say = el('div', 'gwst-say'), tag = el('span', 'gwst-tag'), name = el('div', 'gwst-name'), txt = el('p', 'gwst-text');
      txt.setAttribute('aria-live', 'polite'); say.appendChild(tag); say.appendChild(name); say.appendChild(txt); fig.appendChild(pt); fig.appendChild(body); card.appendChild(fig); card.appendChild(say);
      var row = el('div', 'gwst-row'), dots = el('div', 'gwst-dots'); beats.forEach(function () { dots.appendChild(el('i')); });
      var skip = btn('ghost', 'Skip', function () { toBrief(); });
      var next = btn('go', 'Next', function () { i++; if (i >= beats.length) toBrief(); else show(); });
      row.appendChild(dots); row.appendChild(skip); row.appendChild(next);
      root.appendChild(top); root.appendChild(card); root.appendChild(row);
      inBeats = true; root.addEventListener('click', function (e) { if (inBeats && !e.target.closest('button')) next.click(); });   // tap anywhere to go on
      keyFn = function (e) { if (e.key === 'Escape') { e.preventDefault(); toBrief(); } else if (e.key === 'Enter' || e.key === ' ') { if (document.activeElement !== skip) { e.preventDefault(); next.click(); } } };
      document.addEventListener('keydown', onKey);
      function show() {
        var b = beats[i], slot = b.bg || o.bg || 'road';
        if (slot !== bgSlot) { var nb = backdrop(slot); if (bgEl) root.replaceChild(nb, bgEl); else root.insertBefore(nb, root.firstChild); bgEl = nb; bgSlot = slot; }
        pt.innerHTML = ''; pt.appendChild(portrait(b.who || 'narrator', o.def));
        var c = castOf(b.who || 'narrator', o.def); body.innerHTML = cloak(c.color || '#5a3a20'); name.textContent = c.name || ''; name.style.display = c.name ? '' : 'none';
        tag.textContent = b.tag || ''; tag.style.display = b.tag ? '' : 'none';
        txt.textContent = b.text; txt.classList.remove('in'); void txt.offsetWidth; txt.classList.add('in');
        for (var k = 0; k < dots.children.length; k++) dots.children[k].className = k === i ? 'on' : k < i ? 'was' : '';
        next.textContent = i === beats.length - 1 ? (o.brief ? 'Next' : (o.last || 'Continue')) : 'Next';
        try { next.focus({ preventScroll: true }); } catch (e) { }
      }
      show();
    });
  }
  // consequences of earlier choices that change this chapter's setup (campaign.json ifs) -> readable lines
  function consequences(c) {
    var f = flags(), out = [];
    (c.ifs || []).forEach(function (x) {
      var v = f[x.f]; if (!v || !(x[v] || []).length) return;
      var src = DATA.chapters.filter(function (y) { return y.choice && y.choice.f === x.f; })[0]; if (!src) return;
      var pick = src.choice[v]; out.push('Because you chose "' + pick[0] + '": ' + pick[1]);
    });
    return out;
  }
  function briefCard(c, def, last, news) {
    return function (root, finish) {
      var b = el('div', 'gwst-brief'); b.setAttribute('aria-label', 'Chapter briefing');
      b.appendChild(el('div', 'gwst-lbl', 'Chapter ' + num(c) + ' of ' + DATA.chapters.length + ' · ' + ((DATA.acts[c.act - 1] || {}).title || 'Act ' + c.act)));
      b.appendChild(el('h2', null, c.title));
      b.appendChild(el('p', null, c.brief || ''));
      var g = el('div', 'gwst-goal'); g.appendChild(el('b', null, 'Goal')); g.appendChild(document.createTextNode((def && def.goal && def.goal.text) || c.goal.text)); b.appendChild(g);
      consequences(c).forEach(function (t) { var x = el('div', 'gwst-cons'); x.appendChild(el('b', null, 'Your earlier choice')); x.appendChild(document.createTextNode(t)); b.appendChild(x); });
      (news || []).forEach(function (t) { var x = el('div', 'gwst-new'); x.appendChild(el('b', null, 'New in this chapter')); x.appendChild(document.createTextNode(t.replace(/^New:\s*/, ''))); b.appendChild(x); });
      root.appendChild(b);
      var row = el('div', 'gwst-row'); row.appendChild(el('div', 'gwst-dots'));
      var go = btn('go', last || 'Start', finish); row.appendChild(go); root.appendChild(row);
      keyFn = function (e) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); finish(); } };
      try { go.focus({ preventScroll: true }); } catch (e) { }
    };
  }
  function beatsOf(lines, bg) { return (lines || []).map(function (l) { return typeof l === 'string' ? { who: 'narrator', text: l, bg: bg } : { who: l.who, text: l.text, bg: l.bg || bg, tag: l.tag }; }); }
  function echoes(c) { var f = flags(); return (c.echo || []).filter(function (e) { return f[e.f] === e.v; }).map(function (e) { return { who: e.who, text: e.text, tag: e.tag, bg: c.bg }; }); }
  var LAST = DATA.chapters.filter(function (c) { return c.boss; }).pop();

  // ---------- replace the kit's scene: intro -> beats + echoes + brief; outro -> beats (+ ending after the last boss)
  var scene0 = GXC.scene;
  GXC.scene = function (lines, opts) {
    opts = opts || {}; var def = opts.def, c = def && byId(def.id);
    if (!c || !lines || !lines.length) return scene0.apply(GXC, arguments);
    var first = lines[0] && (lines[0].text || lines[0]);
    if (c.intro && c.intro.length && first === (c.intro[0].text || c.intro[0])) {
      var news = [], ls = lines.filter(function (l) { if (l.who === 'narrator' && /^New:/.test(l.text || '')) { news.push(l.text); return false; } return true; });
      var bs = beatsOf(ls, c.bg); bs = bs.concat(echoes(c));
      return play(bs, { title: 'Chapter ' + num(c) + ' · ' + c.title, def: def, bg: c.bg, brief: briefCard(c, def, opts.last, news) });
    }
    if (c.outro && c.outro.length && first === (c.outro[0].text || c.outro[0])) {
      var ob = beatsOf(lines, c.bg), end = c === LAST && !seen().ending;
      if (end) ob = ob.concat(beatsOf(ST.ending || [], 'end-1').map(function (b) { b.bg = b.bg || 'end-1'; return b; }));
      return play(ob, { title: c.title, def: def, bg: c.bg, last: opts.last }).then(function () { if (end) mark('ending'); });
    }
    return play(beatsOf(lines, c.bg), { title: opts.title || c.title, def: def, bg: c.bg, last: opts.last });
  };
  // act breaks: before the first chapter of acts 2 and 3, once
  var play0 = GXC.play, BUSY = false;
  GXC.play = function (id, opt) {
    var c = byId(id), args = arguments, k = c ? 'act' + c.act : '';
    var firstOfAct = c && DATA.chapters.filter(function (x) { return x.act === c.act; })[0] === c;
    if (!c || !firstOfAct || !(ST.acts || {})[c.act] || seen()[k] || BUSY) return play0.apply(GXC, args);
    BUSY = true;
    return play(beatsOf(ST.acts[c.act], 'act' + c.act), { title: 'Act ' + c.act + ' · ' + ((DATA.acts[c.act - 1] || {}).title || ''), last: 'Continue' })
      .then(function () { mark(k); BUSY = false; return play0.apply(GXC, args); });
  };
  // the Journal button on the map head
  var open0 = GXC.open;
  GXC.open = function () {
    var r = open0.apply(GXC, arguments);
    try {
      var head = document.querySelector('.gxc .gxc-score'); if (head && !document.querySelector('.gwst-jbtn')) {
        var jb = el('button', 'gxc-ib gwst-jbtn'); jb.type = 'button'; jb.innerHTML = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="' + ((window.ICONS || {}).candle || '') + '" fill="currentColor"/></svg><span>Journal</span>'; jb.setAttribute('aria-label', 'Journal: the story so far and the cast');
        jb.addEventListener('click', function () { S.journal(); }); head.parentNode.insertBefore(jb, head);
      }
    } catch (e) { }
    return r;
  };

  // the player's way in (title Start -> CAMP.open): the opening cutscene first, once. GXC.open itself stays direct (tests, audits).
  if (window.CAMP && CAMP.open) {
    var campOpen0 = CAMP.open;
    CAMP.open = function () { var a = arguments; if (!seen().opening && (ST.opening || []).length) { mark('opening'); try { closeSheet(); battleClose(); } catch (e) { } return S.opening().then(function () { return campOpen0.apply(CAMP, a); }); } return campOpen0.apply(CAMP, a); };
  }
  // ---------- journal
  function journal(tab) {
    var j = el('div', 'gwst-j'), s = el('div', 'gwst-js'); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Journal');
    var h = el('div', 'gwst-jh'); h.appendChild(el('h2', null, 'Journal'));
    var shut = function () { if (j.parentNode) j.parentNode.removeChild(j); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') shut(); }; document.addEventListener('keydown', esc);
    var x = el('button', 'gwst-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close journal'); x.addEventListener('click', shut); h.appendChild(x);
    var tabs = el('div', 'gwst-tabs'), body = el('div', 'gwst-jb');
    var show = function (t) {
      [].forEach.call(tabs.children, function (b) { b.classList.toggle('on', b.dataset.t === t); }); body.innerHTML = '';
      if (t === 'cast') {
        var g = el('div', 'gwst-cast');
        Object.keys(DATA.cast).filter(function (k) { return k !== 'narrator'; }).forEach(function (k) {
          var c = DATA.cast[k], cc = el('div', 'gwst-cc'); cc.appendChild(portrait(k)); var t2 = el('div');
          t2.appendChild(el('b', null, c.name)); if (c.role) t2.appendChild(el('small', null, c.role)); if (c.want) t2.appendChild(el('small', null, 'Wants: ' + c.want));
          if (c.line) t2.appendChild(el('q', null, c.line)); if (c.secret) t2.appendChild(el('small', null, c.reveal && !beaten(c.reveal) ? 'Secret: you will find out.' : 'Secret: ' + c.secret));
          cc.appendChild(t2); g.appendChild(cc);
        });
        body.appendChild(g); return;
      }
      body.appendChild(el('p', 'gwst-hook', ST.hook || ''));
      var f = flags(), any = false;
      (DATA.acts || []).forEach(function (a) {
        var cs = DATA.chapters.filter(function (c) { return c.act === a.act && beaten(c.id); }); if (!cs.length) return; any = true;
        body.appendChild(el('h3', null, 'Act ' + a.act + ': ' + a.title));
        cs.forEach(function (c) {
          var p = el('p', 'gwst-sum'); p.appendChild(el('b', null, num(c) + '. ' + c.title + ' ')); p.appendChild(document.createTextNode(c.sum || '')); body.appendChild(p);
          if (c.choice && f[c.choice.f]) body.appendChild(el('p', 'gwst-ch', 'You chose: ' + c.choice[f[c.choice.f]][0] + '.'));
        });
      });
      if (!any) body.appendChild(el('p', null, 'Nothing has happened yet. Your story starts at chapter 1, in Artopoli.'));
      var rb = btn('ghost', 'Watch the opening again', function () { shut(); S.opening(); }); rb.style.marginTop = '12px'; body.appendChild(rb);
    };
    [['story', 'The story so far'], ['cast', 'Cast']].forEach(function (t) { var b = btn('ghost', t[1], function () { show(t[0]); }); b.dataset.t = t[0]; tabs.appendChild(b); });
    s.appendChild(h); s.appendChild(tabs); s.appendChild(body); j.appendChild(s); document.body.appendChild(j);
    j.addEventListener('click', function (e) { if (e.target === j) shut(); });
    show(tab || 'story'); try { x.focus({ preventScroll: true }); } catch (e) { }
  }

  var S = window.GWSTORY = {
    opening: function () { return play(beatsOf(ST.opening || [], 'open-1'), { title: DATA.title || 'The Long Night', last: 'To the map' }); },
    journal: journal, play: play, close: close, seen: seen,
    brief: function (id) { var c = byId(id); return play([], { title: c.title, bg: c.bg, brief: briefCard(c, null, 'Start', []) }); }
  };
  // the title screen's hook line
  try { var tg = document.querySelector('#title .tag'); if (tg && ST.hook) tg.textContent = ST.hook; } catch (e) { }

  // ---------- scenarios (?scn=): each opens its own window (MISTAKES.md #28)
  if (window.GXS && GXS.add) {
    var ready = function () { return !!window.GWSTORY && typeof GXC !== 'undefined'; };
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var on = function (sel) { return function () { return !!document.querySelector(sel); }; };
    GXS.add({ id: 'gw-story-beat', name: 'Story beat card', ask: 'Do you see who speaks, their picture, one line, and how to go on?', seed: 1, when: ready,
      setup: function () { var c = byId('c26'); play(beatsOf(c.intro, c.bg).concat([{ who: 'orrin', text: 'My hands are still white from Kerostasi. Fair price for forty years warm.', tag: 'Because Kosmas carried the relic', bg: c.bg }]), { title: 'Chapter ' + num(c) + ' · ' + c.title, bg: c.bg, brief: briefCard(c, null, 'Start', []) }); return wait(300); },
      checks: [{ kind: 'visible', sel: '.gwst .gwst-pt', name: 'portrait' }, { kind: 'visible', sel: '.gwst .gwst-text', name: 'line' }, { kind: 'visible', sel: '.gwst .gwst-name', name: 'speaker' },
        { kind: 'tap', sel: '.gwst .gwst-row .gxc-btn.go', name: 'next beat', state: function () { var t = document.querySelector('.gwst .gwst-text'); return t && t.textContent; }, expect: function (b, a) { return (a && a !== b) || 'line did not change'; } }] });
    GXS.add({ id: 'gw-story-brief', name: 'Chapter briefing', ask: 'Do you know why this chapter matters and what to do?', seed: 1, when: ready,
      setup: function () { S._flags = { refuge: 'a', forge: 'a' }; S.brief('c30'); return wait(300); },
      checks: [{ kind: 'visible', sel: '.gwst-brief h2', name: 'chapter title' }, { kind: 'visible', sel: '.gwst-brief .gwst-goal', name: 'goal' }, { kind: 'visible', sel: '.gwst .gwst-row .gxc-btn.go', name: 'Start' },
        { kind: 'tap', sel: '.gwst .gwst-row .gxc-btn.go', name: 'start closes the briefing', state: on('.gwst'), expect: function (b, a) { return (b && !a) || 'briefing did not close'; } }] });
    GXS.add({ id: 'gw-journal', name: 'Journal', ask: 'Can you read the story so far and see who is who?', seed: 1, when: ready,
      setup: function () { S._beaten = {}; DATA.chapters.slice(0, 12).forEach(function (c) { S._beaten[c.id] = 1; }); S._flags = { coal: 'a', ferry: 'a', forge: 'b', hands: 'a' };
        journal('story'); return wait(300); },
      checks: [{ kind: 'visible', sel: '.gwst-js .gwst-sum', name: 'story so far line' }, { kind: 'visible', sel: '.gwst-js .gwst-x', name: 'close button' },
        { kind: 'tap', sel: '.gwst-tabs .gxc-btn:nth-child(2)', name: 'cast tab', state: on('.gwst-cast'), expect: function (b, a) { return (!b && a) || 'no cast list'; } },
        { kind: 'tap', sel: '.gwst-js .gwst-x', name: 'close the journal', state: on('.gwst-j'), expect: function (b, a) { return (b && !a) || 'journal did not close'; } }] });
    GXS.add({ id: 'gw-opening', name: 'Opening cutscene', ask: 'Does the opening tell you who, what and why in six pictures?', seed: 1, when: ready,
      setup: function () { S.opening(); return wait(300); },
      checks: [{ kind: 'visible', sel: '.gwst .gwst-bg', name: 'picture' }, { kind: 'visible', sel: '.gwst .gwst-text', name: 'line' },
        { kind: 'fn', name: 'six beats', fn: function () { var n = document.querySelectorAll('.gwst .gwst-dots i').length; return n === 6 || n + ' beats'; } },
        { kind: 'tap', sel: '.gwst .gwst-row .gxc-btn.ghost', name: 'skip ends it', state: on('.gwst'), expect: function (b, a) { return (b && !a) || 'opening did not close'; } }] });
  }
})();
// ---------- story during play: a one-line portrait bubble from the cast at the token where it happens (a companion or champion falls,
// a nation goes to war, a named champion arrives). ~2 s each, queued and paced (TB.hold makes the rival wait); a fall is a bigger
// 2.4 s beat. Skipped under ?fast / nofx / reduced motion (TB.calm) and on skip-to-my-turn.
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.CAMPAIGN) return;
  var CAST = window.CAMPAIGN.cast || {}, prev = null, Q = [], until = 0, box = null;
  var LAST = { orrin: 'Trim the wick, lad. You know the way now.', kestrel: 'Go on without me. You know the hours.', darian: 'Tell the City my walls held.',
    sylwen: 'Plant something where I fall.', brokk: 'Shields, then. It was always shields.', pell: 'I only came for the bread. Keep it safe.', hobb: 'Count the candles for me.',
    marshal: 'The glass takes me too, brothers.', voice: 'His Majesty will note this.', vael: 'Bronze needs no reason. Nor does falling.' };
  var ARRIVE = { kindled: ['orrin', 'The fire remembers me. This time it burns for us.'], queen: ['kestrel', 'A diadem. Fine. Then follow me home.'] };
  var css = '.gwlive{position:fixed;z-index:55;display:flex;gap:10px;align-items:center;max-width:min(340px,calc(100vw - 32px));padding:8px 14px 8px 8px;border-radius:14px;background:#fff4dc;color:#2a1d10;' +
    'border:2px solid #b98a52;box-shadow:0 8px 22px rgba(0,0,0,.5);font:600 15px/1.3 "Alegreya Sans",Arial,sans-serif;pointer-events:none;transform:translate(-50%,-100%)}' +
    '.gwlive i{flex:0 0 auto;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;box-shadow:0 0 0 2px #f2c879}.gwlive i svg{width:62%;height:62%}.gwlive img{width:100%;height:100%;border-radius:50%;object-fit:cover}' +
    '.gwlive b{display:block;font-size:14px;color:#7a4a12}.gwlive.fall{border-color:#9a2117;max-width:min(420px,calc(100vw - 32px));padding:12px 18px 12px 12px}.gwlive.fall i{width:64px;height:64px;filter:grayscale(.6)}' +
    '.gwlive.fall b{color:#9a2117;font-size:16px}@media (min-width:900px){.gwlive{font-size:17px}.gwlive b{font-size:16px}.gwlive.fall b{font-size:18px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function off() { try { return TB.calm() || document.hidden || (window.SIMPLE && SIMPLE.skip); } catch (e) { return true; } }
  function nm(k) { return (CAST[k] && CAST[k].name) || (window.CHARS && CHARS[k] ? CHARS[k].short : k); }
  function anchor(where) {   // screen point of the token: a region, or the relic ('F': only if the player may see it)
    var e = null; if (where === 'F') { if (!(window.UI && UI.side === 'G' && G.F.hid)) e = document.getElementById('company'); } else if (where) e = document.getElementById('rg-' + where);
    var r = e && e.getBoundingClientRect(), b = document.getElementById('board'), B = b ? b.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    var x = r && r.width ? r.left + r.width / 2 : B.left + B.width / 2, y = r && r.width ? r.top + r.height * 0.35 : B.top + B.height / 2;
    return [Math.max(B.left + 40, Math.min(B.left + B.width - 40, x)), Math.max(B.top + 110, Math.min(B.top + B.height - 20, y))];
  }
  function show(it) {
    if (box) box.remove(); var c = CAST[it.who] || CAST.narrator || {}, d = document.createElement('div'), pic = document.createElement('i'), tx = document.createElement('div');
    d.className = 'gwlive' + (it.fall ? ' fall' : ''); d.setAttribute('role', 'status');
    var art = (window.GWSTORYART || {})[c.portrait || ('p-' + it.who)];
    if (art) pic.innerHTML = '<img alt="" src="' + art + '">'; else { pic.style.background = c.color || '#5a3a20'; pic.innerHTML = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="' + ((window.ICONS || {})[c.icon] || (window.ICONS || {}).lantern || '') + '" fill="#f6e9c8"/></svg>'; }
    var h = document.createElement('b'); h.textContent = it.head; var p = document.createElement('span'); p.textContent = '“' + it.line + '”';
    tx.appendChild(h); tx.appendChild(p); d.appendChild(pic); d.appendChild(tx); document.body.appendChild(d); box = d;
    var a = anchor(it.at), w = d.offsetWidth; d.style.left = Math.max(16 + w / 2, Math.min(innerWidth - 16 - w / 2, a[0])) + 'px'; d.style.top = Math.max(d.offsetHeight + 8, a[1] - 10) + 'px';
    if (d.animate) d.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: 'ease-out' });
    (function off1() { setTimeout(function () { if (box !== d) return; if (window.DIR && DIR.busy()) return off1(); drop(); next(); }, it.ms); })();   // while a move lies on the table the words stay until your tap (GWLIVE)
  }
  function drop() { if (box) { box.remove(); box = null; } }
  window.GWLIVE = { tap: function () { if (!box) return false; drop(); next(); return !!box; } };   // a tap closes the words on the table; true = the next ones are up
  function next() { var it = Q.shift(); if (!it) return; if (off()) { Q = []; return; } show(it); }
  function push(it) { if (off()) return; it.ms = it.fall ? 2400 : 2000; Q.push(it); var now = Date.now(); until = Math.max(until, now) + it.ms; TB.hold(until - now); if (!box) next(); }
  function snap(G) { var c = {}, p = {}; for (var k in G.C) c[k] = G.C[k]; NAT_ORDER.forEach(function (n) { p[n] = G.pol[n].s; }); return { g: G, c: c, p: p }; }
  function friend(G) { var a = (window.COMPANIONS || []).filter(function (k) { return G.C[k] && G.C[k] !== 'dead' && G.C[k] !== 'out'; }); return a[0] || 'orrin'; }
  function watch(G) {
    if (!G || !G.C || !G.pol) return; var now = snap(G), was = prev; prev = now;
    if (!was || was.g !== G || !G.scn || G.win || (window.UI && UI.mode === 'lesson')) return;
    Object.keys(now.c).forEach(function (k) {
      var a = was.c[k], b = now.c[k];
      if (a !== 'dead' && b === 'dead' && CAST[k]) push({ who: k, head: nm(k) + ' falls', line: LAST[k] || CAST[k].line || '', at: a, fall: 1 });
      else if (a === 'out' && b && b !== 'out' && b !== 'dead') {
        if (ARRIVE[k]) push({ who: ARRIVE[k][0], head: (window.CHARS && CHARS[k] ? CHARS[k].n : nm(k)) + ' rises', line: ARRIVE[k][1], at: b });
        else if (CAST[k] && (window.MINIONS || []).indexOf(k) >= 0) push({ who: k, head: nm(k) + ' arrives', line: CAST[k].line || '', at: b });
      }
    });
    NAT_ORDER.forEach(function (n) {
      if (!(was.p[n] > 0 && now.p[n] === 0)) return; var N = NATIONS[n], mine = natSide(n) === 'D';
      var op = window.GXC && GXC.active && GXC.active(), foe = op && op.opponent && CAST[op.opponent.cast] ? op.opponent.cast : 'king';
      push({ who: mine ? friend(G) : foe, head: N.n + ' goes to war', line: mine ? N.n + ' marches with us. Their banners are up.' : N.n + ' answers the Throne. Let them come.', at: TB.cap(n) });
    });
  }
  (function install() {   // table.js loads after this file
    if (!window.TB || !TB.after || !TB.hold) { setTimeout(install, 200); return; }
    var after0 = TB.after; TB.after = function (G) { var r = after0.apply(this, arguments); try { watch(G); } catch (e) { } return r; };
  })();
})();
