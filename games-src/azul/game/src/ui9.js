// ---------- look: the same navy courtyard, terracotta kilns, sand courtyard and cream board as the 3D table ----------
(function(){const s=document.createElement('style');s.id='bf-css';s.textContent=`
html.bf .gx-app,html.bf #ph-z{display:none!important}
html.bf body{background:#13234d;overflow:hidden}
#bf{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;box-sizing:border-box;padding:var(--sat,0px) var(--sar,0px) var(--sab,0px) var(--sal,0px);
  background:radial-gradient(ellipse at 50% 30%,#2a4a94 0%,#1a2f68 45%,#101d44 100%);color:#fff6e0;font-family:var(--ff);-webkit-user-select:none;user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;overflow:hidden}
#bf[hidden]{display:none}
#bf.empty .bf-side{visibility:hidden}
#bf::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.22;background-image:radial-gradient(circle at 20% 30%,#ffe7a0 1px,transparent 1.6px),radial-gradient(circle at 70% 80%,#ffe7a0 1px,transparent 1.6px);background-size:46px 46px,58px 58px}
.bf-top{position:relative;height:44px;flex:none;display:flex;align-items:center;gap:4px;padding:0 2px;background:linear-gradient(#0c1838,#15275a);border-bottom:2px solid #c99a3e;box-shadow:0 2px 8px rgba(0,0,0,.4);z-index:2}
.bf-ib{width:44px;height:44px;flex:none;border:0;padding:0;background:none;color:#ffe3a0;display:grid;place-items:center;cursor:pointer;font:700 18px var(--ff)}
.bf-ib .ic{width:24px;height:24px}
.bf-chips{flex:1;display:flex;gap:4px;min-width:0}
.bf-chip{flex:1 1 0;min-width:0;height:36px;border-radius:18px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff6e0;display:flex;align-items:center;gap:4px;padding:0 8px;font:800 14px var(--ff);white-space:nowrap;overflow:hidden;cursor:pointer;transition:background .2s,border-color .2s,box-shadow .2s}
.bf-chip i{width:10px;height:10px;border-radius:50%;background:var(--pc);flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.5)}
.bf-chip b{overflow:hidden;text-overflow:ellipsis;min-width:0}.bf-chip b:empty{display:none}
html.bf-land .bf-say{font-size:15px}
.bf-chip em{font-style:normal;color:#ffd24a}
.bf-chip .bf-sc{margin-left:auto;font-size:16px;color:#ffd66b;flex:none}.bf-pj{flex:none;margin-left:3px;font:900 13px var(--ff);padding:1px 4px;border-radius:8px;background:#2f8a4a;color:#fff}.bf-pj.dn{background:#c0392b}
.bf-chip.cur{border-color:var(--pc);background:rgba(255,255,255,.17);box-shadow:0 0 14px var(--pc)}
.bf-chip.hit{animation:bfHit .5s}
@keyframes bfHit{30%{transform:scale(1.12)}}
.bf-mid{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.bf-table{position:relative;flex:1;min-height:0;margin:2px 6px 0}
.bf-side{flex:none;display:flex;flex-direction:column;align-items:center;padding:0 6px 6px;position:relative;z-index:1}
html.bf-land .bf-mid{flex-direction:row}
html:not(.bf-land) .bf-line{position:absolute;left:0;right:0;top:-30px;height:28px;pointer-events:none;z-index:2}html:not(.bf-land) .bf-line button,html:not(.bf-land) .bf-line .bf-bw{pointer-events:auto}
html:not(.bf-land) .bf-line .bf-bw{position:absolute;left:4px;top:-12px}
html:not(.bf-land) .bf-line:has(.bf-bossb){position:static;height:34px;pointer-events:auto}html:not(.bf-land) .bf-line:has(.bf-bossb) .bf-bw{position:static}
html:not(.bf-land) .bf-line .bf-say{background:rgba(10,20,50,.78);padding:2px 12px;border-radius:14px;font-size:15px}
html.bf-land .bf-table{margin:4px 0 4px 6px}
html.bf-land .bf-side{justify-content:center;padding:4px 8px}
.bf-line{height:34px;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;width:100%;max-width:100%}
.bf-say{display:flex;align-items:center;gap:6px;min-width:0;flex:0 1 auto;overflow:hidden;font:800 17px var(--ff);color:#fff1c8;text-shadow:0 1px 2px #000;white-space:nowrap}
.bf-say>span{overflow:hidden;text-overflow:ellipsis}
.bf-tipl{color:#ffe08a;font-size:15px;white-space:normal;line-height:1.1;animation:bfTipIn .3s}
.bf-n{display:inline-flex;align-items:center;gap:2px;flex:none}.bf-n svg{width:24px;height:24px}.bf-n b{font-size:15px;color:#ffd66b}
.bf-bossb{flex:none;height:30px;padding:0 9px;border-radius:15px;border:0;font:800 12px var(--ff);color:#3a2410;background:linear-gradient(#ffd66b,#e9a93a);box-shadow:0 0 0 2px #7a4a20;cursor:pointer}
.bf-bosscard{display:flex;flex-direction:column;gap:10px;font-size:17px;text-align:center}
.bf-bulb{width:44px;height:44px;border-radius:22px;background:rgba(255,214,107,.16);box-shadow:inset 0 0 0 2px rgba(255,214,107,.45)}
.bf-pz{height:34px;min-width:52px;border-radius:17px;border:2px solid #b9a8dc;background:rgba(255,255,255,.1);color:#fff;display:flex;align-items:center;gap:2px;padding:0 6px;font:800 15px var(--ff)}
.bf-pz svg{width:22px;height:22px}.bf-pz.on{background:rgba(185,168,220,.35)}.bf-dbl{background:#15275a;border-color:#e7b660;color:#ffe3a0;white-space:nowrap}.bf-dbl.on{background:#e0a948;color:#2a1a08}
.bf-b{height:38px;padding:0 14px;border-radius:19px;border:0;background:#e0a948;color:#2a1a08;font:800 15px var(--ff)}
/* your board */
.bf-me{--g:2px;background:linear-gradient(#f6ead0,#ead9b4);border-radius:12px;padding:6px 6px 5px;box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 0 0 2px #b88a4c;color:#3a2410;transition:box-shadow .3s}
.bf-me.turn{box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 0 0 2px #b88a4c,0 0 0 3px var(--pc)}
.bf-me.shake{animation:bfShake .45s}
@keyframes bfShake{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
.bf-row{display:flex;align-items:center;margin-bottom:var(--g);border-radius:8px;cursor:pointer;transition:opacity .2s}
.bf-rack,.bf-wall,.bf-fl{display:flex;gap:var(--g);position:relative}
.bf-rack{border-radius:8px;padding:1px}
.bf-c{width:var(--cs);height:var(--cs);border-radius:6px;position:relative;flex:none;display:block}
.bf-rack .bf-c{background:#d6c29a;box-shadow:inset 0 0 0 2px #9a7a4e,inset 0 3px 4px rgba(0,0,0,.18)}
.bf-rack .bf-c.no{background:none;box-shadow:none}
.bf-ar{width:calc(var(--cs)*.4);height:calc(var(--cs)*.5);margin:0 3px;flex:none;background:#a07040;opacity:.55;clip-path:polygon(0 0,100% 50%,0 100%)}
.bf-wall .bf-c{background:#fffaf0;box-shadow:inset 0 0 0 1px #cdb995}
html.gray .bf-wall .bf-c{background:#bdb5a8}
.bf-me.glass{box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 0 0 2px #7fb6bd,inset 0 0 0 5px rgba(255,255,255,.55)}
.bf-me.glass.turn{box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 0 0 2px #7fb6bd,inset 0 0 0 5px rgba(255,255,255,.55),0 0 0 3px var(--pc)}
.bf-me.glass .bf-wall .bf-c.pt{box-shadow:inset 0 0 0 2px #c99a3e}
.bf-x2{position:absolute;right:1px;top:1px;z-index:3;font:900 max(9px,calc(var(--cs)*.24))/1.25 var(--ff);color:#fff;background:#15275a;border-radius:5px;padding:0 3px;pointer-events:none}
.bf-c .pr{position:absolute;inset:10%;opacity:.55;display:block;filter:grayscale(.2)}
.bf-c .pr svg{width:100%;height:100%;display:block}
.bf-t{position:absolute;display:block;cursor:pointer}
.bf-c>.bf-t{inset:1px}
.bf-t svg{width:100%;height:100%;display:block;filter:drop-shadow(0 1.5px 1px rgba(0,0,0,.4))}
.bf-t.hid{visibility:hidden}
.bf-t.gh{opacity:.42;animation:bfGh 1.1s ease-in-out 3}
@keyframes bfGh{50%{opacity:.22}}
.bf-row.ok .bf-rack{box-shadow:0 0 0 3px #ffc63a,0 0 14px 2px rgba(255,198,58,.8);animation:bfGlow 1.1s ease-in-out 3}
@keyframes bfGlow{50%{box-shadow:0 0 0 3px #fff2b0,0 0 22px 6px rgba(255,214,90,.95)}}
.bf-row.dim{opacity:.5}
.bf-row.no{animation:bfShake .4s}
.bf-row.wq .bf-wall{box-shadow:0 0 0 3px #ffc63a;border-radius:6px}
.bf-bd{position:absolute;left:2px;top:50%;transform:translateY(-50%);z-index:2;min-width:22px;height:22px;border-radius:11px;padding:0 5px;font:900 13px/22px var(--ff);text-align:center;color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4)}
.bf-bd.rec{background:#e0a020;color:#fff;font-size:12px}.bf-bd.r2{left:44px}
.bf-bd.bad{background:#c0392b}.bf-bd.good{background:#2f8a4a}
.bf-c em{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(var(--cs)*.42) var(--ff);font-style:normal;color:#1d5a2a;text-shadow:0 0 3px #fff,0 0 3px #fff;z-index:2}
.bf-c.clash{box-shadow:inset 0 0 0 3px #e0402a,0 0 10px #ff6a50;z-index:2}
.bf-row.dim.rclash .bf-rack .bf-c:not(.no){box-shadow:inset 0 0 0 2px #e0402a}
.bf-c.ready{animation:bfReady 1.2s ease-in-out 3}@keyframes bfReady{50%{box-shadow:0 0 0 2px #ffe680,0 0 12px 3px #ffd24a}}
.bf-c.tgt{box-shadow:inset 0 0 0 2px #2f8a4a,0 0 8px #6fd38a}
.bf-c.pick{cursor:pointer;box-shadow:inset 0 0 0 3px #ffb400,0 0 12px #ffd24a;animation:bfGlow 1.1s 3}
.bf-c.lit{animation:bfLit .55s ease-out both;animation-delay:var(--d,0ms);z-index:3}
@keyframes bfLit{0%{box-shadow:0 0 0 0 #fff}40%{transform:scale(1.18);box-shadow:0 0 0 3px #fff,0 0 18px 6px #ffd24a}100%{transform:scale(1.05);box-shadow:0 0 0 3px #ffe680,0 0 12px 3px #ffd24a}}
.bf-floor{display:flex;align-items:center;gap:6px;margin-top:4px;border-radius:8px;cursor:pointer}
.bf-floor .bf-fl{padding:1px;border-radius:8px}
.bf-floor .bf-c{background:#ecd3c7;box-shadow:inset 0 0 0 2px #a8493a}
.bf-floor .bf-c span{position:absolute;inset:0;display:grid;place-items:center;font:900 max(15px,calc(var(--cs)*.5)) var(--ff);color:#8f2118}
.bf-floor{padding:3px 4px;background:rgba(168,73,58,.14);border-radius:10px}
.bf-flb{flex:none;height:44px;padding:0 12px;border:2px solid #ff7a4a;border-radius:14px;background:rgba(10,20,50,.84);color:#ffd6c4;font:800 16px var(--ff);cursor:pointer}/* the floor as an answer beside the question; the floor row still takes a tap or a drop */
.bf-floor{position:relative}.bf-bd.fbd{left:auto;right:2px}.bf-bd.fbr{left:auto;right:34px}
.bf-fll{font:800 14px var(--ff);color:#8a3a22}
.bf-t.cr::after{content:'';position:absolute;inset:0;background:no-repeat center/100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M18 0 L44 38 L30 56 L58 100 M44 38 L82 26 L100 34 M30 56 L6 70' stroke='%23fff' stroke-width='6' fill='none' stroke-linejoin='round'/%3E%3Cpath d='M18 0 L44 38 L30 56 L58 100 M44 38 L82 26 L100 34 M30 56 L6 70' stroke='%23000' stroke-opacity='.5' stroke-width='2' fill='none'/%3E%3C/svg%3E")}
.bf-t.crash{animation:bfCrash .6s cubic-bezier(.3,.6,.4,1)}
@keyframes bfCrash{0%{transform:translateY(-40%) rotate(-8deg)}35%{transform:translateY(8%) rotate(10deg) scale(1.08)}55%{transform:translateX(-10%) rotate(-9deg)}75%{transform:translateX(6%) rotate(5deg)}100%{transform:none}}
.bf-t.gone{animation:bfGone .6s ease-in both;animation-delay:var(--d,0ms)}
@keyframes bfGone{30%{transform:scale(1.15) rotate(-6deg)}100%{transform:translateY(160%) rotate(40deg) scale(.5);opacity:0}}
/* the table */
.bf-sun{width:1.5em;height:1.5em;vertical-align:-.4em;pointer-events:none}\n.bf-k{position:absolute;border-radius:50%;background:radial-gradient(circle at 42% 36%,#e07a52,#b44a2c 55%,#8a3420);box-shadow:0 0 0 3px #e7b660,0 0 0 5px #7a4a20,0 5px 12px rgba(0,0,0,.55);cursor:pointer}
.bf-k::before{content:'';position:absolute;inset:9%;border-radius:50%;border:1.5px dashed rgba(255,230,180,.45)}
.bf-k.can{box-shadow:0 0 0 3px #ffd66b,0 0 0 5px #7a4a20,0 0 18px 4px rgba(255,214,107,.6)}
.bf-k.shto.shto{opacity:1;box-shadow:0 0 0 4px #fff0a0,0 0 0 6px #7a4a20,0 0 26px 7px rgba(255,230,120,.9);animation:bfReady 1.2s ease-in-out 3}
.bf-k.empty{opacity:.55}
.bf-pool{position:absolute;border-radius:18%;background:radial-gradient(ellipse at 50% 45%,#5d8f9c,#3f6e7d 72%,#2e5563);box-shadow:inset 0 0 0 3px #9fd0d6,inset 0 0 0 5px #1f4250,inset 0 0 18px rgba(0,30,40,.5),0 4px 12px rgba(0,0,0,.45);cursor:pointer}
.bf-pl{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:2px;white-space:nowrap;font:800 13px var(--ff);color:#d8f1f2;text-shadow:0 1px 2px #000;pointer-events:none;letter-spacing:.02em}
.bf-pool::after{content:'';position:absolute;inset:10%;border-radius:12%;border:2px dashed rgba(216,241,242,.3);pointer-events:none}
.bf-pool.can{box-shadow:inset 0 0 0 3px #ffd66b,0 0 18px 4px rgba(255,214,107,.55)}
.bf-say.thk>span::after{content:'';display:inline-block;width:1.2em;text-align:left;animation:bfDots 1s steps(4) 6;overflow:hidden;vertical-align:bottom}
@keyframes bfDots{0%{content:''}25%{content:'.'}50%{content:'..'}75%{content:'...'}}
.bf-table .bf-t{transition:transform .22s cubic-bezier(.3,1.6,.5,1),opacity .2s,filter .2s}
.bf-table .bf-t.up{transform:translateY(-16%) scale(1.2);z-index:4;filter:drop-shadow(0 0 6px #fff7b0) drop-shadow(0 6px 4px rgba(0,0,0,.5))}
.bf-table .bf-t.nud{transform:translate(var(--nx),var(--ny)) scale(.9);opacity:.6}
.bf-k.allno{opacity:.45;filter:grayscale(.5)}
.bf-k.allno.can{box-shadow:0 0 0 3px #e7b660,0 0 0 5px #7a4a20,0 5px 12px rgba(0,0,0,.55)}
/* x2 expansion: kiln marks and doubling chips */
.bf-k.k-keep{box-shadow:0 0 0 3px #d8d2c4,0 0 0 7px #6f6a60,0 5px 12px rgba(0,0,0,.55)}
.bf-k.k-share{box-shadow:0 0 0 3px #7fd0c8,0 0 0 5px #7a4a20,0 5px 12px rgba(0,0,0,.55)}
.bf-k.k-keep.can{box-shadow:0 0 0 3px #ffd66b,0 0 0 7px #6f6a60,0 0 18px 4px rgba(255,214,107,.6)}
.bf-k.k-share.can{box-shadow:0 0 0 3px #7fd0c8,0 0 0 5px #7a4a20,0 0 18px 4px rgba(255,214,107,.6)}
.bf-k.k-share.shto{box-shadow:0 0 0 4px #fff0a0,0 0 0 6px #7a4a20,0 0 26px 7px rgba(255,230,120,.9)}
/* x4 expansion: gold kilns, the spare slot, the shut big kiln */
.bf-k.k-gold{background:radial-gradient(circle at 42% 36%,#ffe08a,#d9a32e 55%,#9a6a14)}
.bf-k.shut{opacity:.75}
.bf-floor .bf-c.bf-sp{border-radius:50%;background:#e9c35c;box-shadow:inset 0 0 0 2px #9a6a14}
.bf-km{position:absolute;z-index:5;width:26px;height:26px;padding:0;margin:0;box-sizing:border-box;border-radius:50%;background:#15275a;border:2px solid #e7b660;box-shadow:0 2px 6px rgba(0,0,0,.5);display:grid;place-items:center;cursor:pointer;touch-action:manipulation}
.bf-km::after{content:'';position:absolute;inset:-9px}
.bf-km svg{width:18px;height:18px;display:block;pointer-events:none}
.bf-chs{position:absolute;left:4px;top:4px;z-index:3;display:grid;grid-template-columns:repeat(3,var(--chd,24px));gap:3px;pointer-events:none}
html.bf-wide .bf-chs{grid-template-columns:repeat(5,36px)}
.bf-ch{position:relative;display:block;width:var(--chd,24px);height:var(--chd,24px);border-radius:50%;background:#fffaf0;box-shadow:0 0 0 2px #c99a3e,0 2px 4px rgba(0,0,0,.4);transition:opacity .2s}
html.bf-wide .bf-ch{width:36px;height:36px}
.bf-ch svg{width:100%;height:100%;display:block}
.bf-ch i{position:absolute;right:-5px;top:-5px;font:900 13px/1 var(--ff);font-style:normal;color:#fff;background:#c0392b;border-radius:6px;padding:1px 2px;box-shadow:0 0 0 1px #fff}
.bf-ch.off{opacity:.25}
.bf-chip .bf-chm{position:absolute;top:1px;right:5px;width:15px;height:15px;border-radius:50%;flex:none;display:block;background:#fffaf0;box-shadow:0 0 0 2px #c99a3e;overflow:visible}.bf-chip.hm{position:relative}.bf-chip.hm .bf-sc{margin-top:14px}
.bf-chip .bf-chm svg{width:100%;height:100%;display:block}
.bf-t.nofit>svg{opacity:.5;filter:grayscale(.6)}
.bf-t.nofit::after{content:'✗';position:absolute;right:4%;top:4%;width:38%;height:38%;border-radius:50%;background:#c0392b;color:#fff;font:900 11px/1 var(--ff);display:grid;place-items:center;box-shadow:0 0 0 1.5px #fff}
.bf-t.adv{padding:0;border:0;background:none;display:block;box-shadow:none;outline:3px solid #ffd24a;outline-offset:1px;border-radius:4px;animation:bfReady 1.2s ease-in-out 3}
.bf-t.adv::before{content:none;position:absolute;left:-10%;top:-14%;z-index:2;font:900 13px/1 var(--ff);color:#ffd24a;text-shadow:0 0 3px #000,0 0 2px #000}
.bf-t.sun{border-radius:50%;box-shadow:0 0 0 2px #fff6c0,0 0 10px #ffd24a}
.bf-t.deal{animation:bfDeal .5s cubic-bezier(.3,1.5,.5,1) both}
@keyframes bfDeal{0%{transform:translateY(-70%) scale(1.5);opacity:0}100%{transform:none;opacity:1}}
.bf-flyl{position:fixed;inset:0;pointer-events:none;z-index:60}
.bf-fly{position:fixed!important;z-index:61;will-change:transform}
.bf-pop{position:fixed;z-index:62;pointer-events:none;font:900 24px var(--ff);color:#ffe36b;text-shadow:0 2px 0 #7a3d14,0 0 10px rgba(0,0,0,.9);white-space:nowrap;transform:translate(-50%,-50%)}
.bf-pop.big{font-size:34px}.bf-pop.cnt{font-size:16px}.bf-pop.chip{font-size:18px}.bf-pop.bad{color:#ff8a7a;text-shadow:0 2px 0 #5a0e08,0 0 10px rgba(0,0,0,.9)}.bf-pop.good{color:#b8ffb0;text-shadow:0 2px 0 #14501f,0 0 10px rgba(0,0,0,.9)}
.bf-rvw{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:15;width:min(62%,220px);padding:8px;border-radius:14px;background:linear-gradient(#fcf6e8,#f1e3c4);color:#3a2410;box-shadow:0 0 0 2px #c99a3e,0 12px 30px rgba(0,0,0,.55)}
.bf-rvs{font-style:normal;margin-left:6px;color:#1d7a3a;font-weight:800}
.bf-rvw svg{width:100%;height:auto;display:block}.bf-rvw .bf-ph{font-size:15px;margin-bottom:4px}
.bf-table:has(>.bf-ban) .bf-pl{visibility:hidden}.bf-ban>*{pointer-events:auto}#bf:has(>.bf-ov:not([hidden])) .bf-ban{display:none}/* R5: the banner pills sit on top for taps too; a tap closes it (pointerdown) */
.bf-ban{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:20;text-align:center;pointer-events:none}
.bf-ban b{display:inline-block;padding:6px 22px;border-radius:14px;background:rgba(10,20,50,.95);font:700 34px var(--ff-h);color:#ffe3a0;box-shadow:0 0 0 2px #c99a3e,0 8px 24px rgba(0,0,0,.5)}
.bf-ban small{display:table;margin:6px auto 0;padding:2px 10px;border-radius:8px;background:rgba(10,20,50,.88);font:800 16px var(--ff);color:#fff;text-shadow:0 1px 3px #000}
.bf-tip{position:fixed;left:50%;top:var(--tipy,60%);transform:translate(-50%,-100%);z-index:25;max-width:min(230px,60vw);padding:6px 12px;border-radius:14px;background:#fff4d6;color:#3a2410;font:800 14px/1.25 var(--ff);text-align:center;box-shadow:0 0 0 2px #c99a3e,0 8px 20px rgba(0,0,0,.45);pointer-events:none;animation:bfTipIn .35s ease-out}
@keyframes bfTipIn{from{transform:translateY(8px);opacity:0}}
.bf-fing{position:fixed;z-index:63;pointer-events:none;transform-origin:37% 7%;animation:bfTap 1.15s ease-in-out 3;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));transition:left .45s ease,top .45s ease}
.bf-fing svg{width:100%;height:100%;display:block}
@keyframes bfTap{0%,100%{transform:translate(10px,14px) scale(1)}45%{transform:translate(0,0) scale(.92)}55%{transform:translate(0,0) scale(.92)}}
/* pop-ups */
.bf-ov{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(8,14,36,.55)}
.bf-ov[hidden]{display:none}
.bf-card{background:linear-gradient(#fcf6e8,#f1e3c4);color:#3a2410;border-radius:16px;box-shadow:0 0 0 2px #c99a3e,0 20px 50px rgba(0,0,0,.6);padding:12px;max-width:min(420px,100%);max-height:100%;overflow:auto;box-sizing:border-box}
.bf-menu{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.bf-mi{min-height:48px;border:0;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1.5px #d3bc92;color:#3a2410;display:flex;align-items:center;gap:8px;padding:0 10px;font:800 15px var(--ff);text-align:left}
.bf-mi .ic{width:22px;height:22px;flex:none}
.bf-peek{width:100%}.bf-peek svg{width:100%;height:auto;display:block}
.bf-ph{display:flex;align-items:center;gap:8px;font:800 18px var(--ff);margin-bottom:6px}.bf-ph i{width:12px;height:12px;border-radius:50%;background:var(--pc)}.bf-ph span{margin-left:auto;color:#a0701a}.bf-ph .bf-ib{color:#3a2410;width:40px;height:40px}
.bf-pn{font:700 14px var(--ff);color:#2f7d46;text-align:center;margin-top:4px}
.bf-res{width:100%}
.bf-sunlbl{position:absolute;left:0;right:0;height:20px;font:700 13px/20px var(--ff);white-space:nowrap;color:#fff3d0;text-align:center;text-shadow:0 1px 2px #0008;pointer-events:none;z-index:1}
.bf-rs{display:grid;gap:0;font:700 15px var(--ff);color:#3a2410}.bf-rs-h,.bf-rs-r{display:grid;grid-template-columns:1fr repeat(var(--n),62px);align-items:center;gap:4px;padding:5px 4px;border-bottom:1px solid #e0cba0}
.bf-rs-h b{display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:14px}.bf-rs-h i{width:10px;height:10px;border-radius:50%;background:var(--pc);flex:none}
.bf-rs-r span:first-child{font-weight:700;color:#6b4e22}.bf-rs-r .g,.bf-rs-r .r,.bf-rs-r .t{text-align:right;font-weight:800}.bf-rs-r .g{color:#2f7d46}.bf-rs-r .r{color:#b0302a}.bf-rs-t .t{color:#a0701a;font-size:18px}
.bf-rs-why,.bf-rs-tip{margin:8px 0 0;font:700 15px/1.3 var(--ff);color:#3a2410}.bf-rs-tip{color:#1d4aa3;font-weight:600}
.bf-rt{display:flex;align-items:center;justify-content:center;gap:8px;font:700 30px var(--ff-h);color:#1d4aa3;margin:2px 0 10px}.bf-rt .ic{width:30px;height:30px}
.bf-rr,.bf-rk{display:grid;grid-template-columns:12px 1fr 46px 50px 46px 62px;align-items:center;gap:4px;font:800 16px var(--ff);padding:6px 4px;border-bottom:1px solid #e0cba0}
.bf-rr i{width:12px;height:12px;border-radius:50%;background:var(--pc)}.bf-rr .g{color:#2f7d46;text-align:right}.bf-rr .r{color:#b0302a;text-align:right}.bf-rr .t{text-align:right;color:#a0701a;font-size:19px}
.bf-rk{border:0;font:700 12px var(--ff);color:#8a6a3a;padding:0 4px}.bf-rk span:nth-child(1){grid-column:3;text-align:right}.bf-rk span{text-align:right}
.bf-btns{display:flex;gap:8px;margin-top:12px}
.bf-go{flex:1;min-height:48px;border:0;border-radius:14px;background:linear-gradient(#d9673e,#b04424);color:#fff;font:800 17px var(--ff);box-shadow:0 3px 0 #7a2a12}
.bf-go.ghost{background:#fff;color:#3a2410;box-shadow:inset 0 0 0 2px #c99a3e}
.bf-more{margin:10px 0}.bf-more summary{font-weight:800;cursor:pointer;padding:8px 0}
.bf-story .q{font-size:1.35rem;text-align:center}
@media (max-height:620px){#gxse .gxse-ban.art{min-height:64px}#gxse .gxse-ban{padding:10px 16px 8px}#gxse .gxse-ban h2{font-size:24px}#gxse .gxse-st svg{width:30px;height:30px}#gxse .gxse-stars li{padding:4px;gap:2px}#gxse .gxse-strip{margin-top:6px;padding:6px 8px 4px}#gxse .gxse-strip p{margin-bottom:4px}#gxse .gxse-lock,#gxse .gxse-hint{margin-top:6px;padding:6px 10px}#gxse .gxse-acts{padding-top:6px;padding-bottom:6px}}
`;document.head.appendChild(s)})();
// ===================== part 9: board-first phone table (play on the board, not in menus) =====================
// On phones the whole screen is the table: kilns around the courtyard on top, your racks + mosaic + breakage at the bottom.
// Tap a colour on a kiln: every tile of it lifts and the racks that can take it glow. Tap a rack: the tiles fly in, the rest
// of the kiln slides to the courtyard, overflow crashes onto the breakage line. The engine runs unchanged; this layer keeps a
// mirror of it (BF.disp) and plays each engine event (take, tiling, breakage, refill, end bonus) as an animation, one at a time.
// ?bf=0 turns it off (the older phone panel comes back).
const BF={on:false,root:null,disp:null,gk:'',q:[],busy:false,fast:false,hide:new Set(),menu:false,peek:null,resHide:false,say:'',actor:-1,
  tw:360,th:300,cs:32,seen:{},fingerOn:false,adv:null,advK:'',idleT:null,lastWarn:0,anims:[],errs:[],tipT:null};
function bfWanted(){try{const q=new URLSearchParams(location.search);if(q.has('bf'))return q.get('bf')!=='0'}catch(e){}return true}
// painted expansion pictures (media/exp-*.webp) when the file is there, else the drawing
const bfExp=n=>window.gxExp&&gxExp(n);
function bfKilnPic(S,kk){const u=bfExp(S.ex.kilns==='gold'?'kiln-gold':'kiln-'+({keep:'walled',share:'shared',mix:'rainbow',big:'big'}[kk]));return u?`;background:url(${u}) center/cover`:''}
function bfChip(c){const u=bfExp('chip-'+['blue','yellow','red','black','white'][c]);return u?`<svg viewBox="0 0 100 100" aria-hidden="true"><image href="${u}" width="100" height="100"/></svg>`:bfUse(c)}
const bfUse=c=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${c===SUN?'gzsun':'gz'+c}"/></svg>`;
const chipCol=(hp,r,c)=>{const lc=lineColour(hp.lines[r]);return lc>=0?lc:WALLC(r,c)};
const KMARK={keep:{t:'Walled kiln: the rest stays here',s:'<rect x="6" y="6" width="28" height="28" rx="1" fill="none" stroke="#fff1c8" stroke-width="3"/><path d="M6 14H34M6 22H34M14 6V14M26 14V22M20 22V34" fill="none" stroke="#fff1c8" stroke-width="3"/><circle cx="20" cy="18" r="2.2" fill="#fff1c8"/>'},
  share:{t:'Sharing kiln: send the rest left or right',s:'<path d="M17 20H5M10 14L4 20L10 26M23 20H35M30 14L36 20L30 26" fill="none" stroke="#fff1c8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'},
  extra:{t:'Gold kiln: starts with one tile more',s:'<text x="20" y="28" text-anchor="middle" font-size="22" font-weight="900" fill="#fff1c8" font-family="sans-serif">+1</text>'},
  spare:{t:'Spare kiln: your next floor tile is free',s:'<rect x="8" y="8" width="24" height="24" rx="3" fill="none" stroke="#fff1c8" stroke-width="3"/><text x="20" y="26" text-anchor="middle" font-size="12" font-weight="900" fill="#fff1c8" font-family="sans-serif">0</text>'},
  mix:{t:'Mixed kiln: take one of each colour',s:[[20,9],[9,18],[31,18],[12,31],[28,31]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${TCSS[i]}" stroke="#fff1c8" stroke-width="1"/>`).join('')},
  big:{t:'Big kiln: opens when the others are empty',s:'<text x="20" y="30" text-anchor="middle" font-size="28" font-weight="900" fill="#fff1c8" font-family="sans-serif">6</text>'}};
for(let k=0;k<5;k++)KMARK['pull'+k]={t:`Gold kiln: pulls ${TNAME[k].toLowerCase()} from both neighbours`,s:`<use href="#gz${k}" x="10" y="10" width="20" height="20"/><path d="M2 20H7M4.5 17.5L7 20L4.5 22.5M38 20H33M35.5 17.5L33 20L35.5 22.5" fill="none" stroke="#fff1c8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`};
const bfQ=s=>BF.root&&BF.root.querySelector(s);
const bfEl=k=>bfQ(`[data-k="${k}"]`);
const bfSlot=k=>bfQ(`[data-s="${k}"]`)||bfEl(k);
function bfR(el){if(!el)return null;const r=el.getBoundingClientRect();if(!(r.width>0))return null;const v=el.style&&parseFloat(el.style.getPropertyValue('--v'));if(v&&v<r.width)return {left:r.left+(r.width-v)/2,top:r.top+(r.height-v)/2,width:v,height:v};return {left:r.left,top:r.top,width:r.width,height:r.height}}
const BFPLATE={u:null};try{GXSPR.use('models/plate',{size:160,pitch:.7}).then(u=>{if(u){BFPLATE.u=u;try{bfDraw()}catch(e){}}})}catch(e){}   // W466: owner bowl model beside the floor: extra tiles break into it
const BFSUN={u:null};
   // owner sun model (models/sun.glb) drawn once to a sprite; the plain sun glyph is the fallback
try{GXSPR.use('models/sun',{size:192,lie:1,pitch:.85}).then(u=>{if(u){BFSUN.u=u;try{bfDraw()}catch(e){}}})}catch(e){}
function bfSun(){return BFSUN.u?`<img class="bf-sun" src="${BFSUN.u}" alt="first player" draggable="false">`:'☀'}
function bfTile(c,key,cls){return `<i class="bf-t${cls?' '+cls:''}${key&&BF.hide.has(key)?' hid':''}"${key?` data-k="${key}"`:''}>${bfUse(c)}</i>`}
function bfClone(g){const k=g.fk?{fk:g.fk,go:g.go,chips:g.chips}:{};return JSON.parse(JSON.stringify(Object.assign({fac:g.fac,ctr:g.ctr,markerIn:g.markerIn,round:g.round,phase:g.phase,first:g.first,np:g.np,ex:g.ex,lid:[],
  pl:g.pl.map(p=>Object.assign({i:p.i,nm:p.nm,score:p.score,lines:p.lines,wall:p.wall,floor:p.floor},g.fk?{chip:p.chip,...(p.sp!=null?{sp:p.sp}:{})}:{}))},k)))}
const bfFocus=()=>{try{return focusSeat()}catch(e){return 0}};
// ---------- timing: tap anywhere during an animation to speed it up ----------
function bfAnimOK(){return !!ANIM&&typeof Element!=='undefined'&&!!Element.prototype.animate&&!/jsdom/i.test(navigator.userAgent)}
function bfD(ms){return ms*(BF.actor>=0&&BF.busy&&BF.actor!==bfFocus()&&!UI.tut?.6:1)*(BF.fast?.22:BF.tile&&!UI.tut?(BF.rd?.6:.3):1)/(UI.speed>=3?1.7:UI.speed<1?.75:1)}
function bfWaitR(ms){return bfAnimOK()?new Promise(r=>setTimeout(r,ms*(BF.fast?.22:1))):Promise.resolve()}   // real time (a tap still skips it)
function bfWait(ms){return bfAnimOK()&&ms>0?new Promise(r=>setTimeout(r,bfD(ms))):Promise.resolve()}
function bfTrack(a){BF.anims.push(a);if(BF.fast)a.playbackRate=4;const done=()=>{const i=BF.anims.indexOf(a);if(i>=0)BF.anims.splice(i,1)};a.finished.then(done,done);return a}
function bfSpeedUp(){if(BF.fast)return;BF.fast=true;for(const a of BF.anims)try{a.playbackRate=4}catch(e){}}
// a copy of a tile flies from one screen rect to another (a little arc, a little bigger mid-air)
function bfFly(c,from,to,o){o=o||{};if(!bfAnimOK()||!from||!to)return Promise.resolve();const d=document.createElement('i');d.className='bf-t bf-fly';d.innerHTML=bfUse(c);
  Object.assign(d.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});BF.fl.appendChild(d);
  const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2),s=to.width/from.width,lift=o.lift==null?42:o.lift;
  const a=bfTrack(d.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.5}px,${dy*.5-lift}px) scale(${Math.max(1.12,(1+s)/2*1.18)}) rotate(${o.rot||0}deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(0deg)`}],
    {duration:bfD(o.dur||540),delay:bfD(o.delay||0),easing:'cubic-bezier(.35,.05,.25,1)',fill:'forwards'}));
  return a.finished.then(()=>d.remove(),()=>d.remove())}
// a tile drops off the board (to the shard box)
function bfDrop(c,from,o){o=o||{};if(!bfAnimOK()||!from)return Promise.resolve();const d=document.createElement('i');d.className='bf-t bf-fly';d.innerHTML=bfUse(c);
  Object.assign(d.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});BF.fl.appendChild(d);const rot=(Math.random()-.5)*70;
  const a=bfTrack(d.animate([{transform:'none',opacity:1},{transform:`translate(${(Math.random()-.5)*30}px,${from.height*2.2}px) rotate(${rot}deg) scale(.6)`,opacity:0}],{duration:bfD(o.dur||520),delay:bfD(o.delay||0),easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'}));
  return a.finished.then(()=>d.remove(),()=>d.remove())}
function bfFlip(el,old){if(!bfAnimOK()||!el||!old)return;const r=bfR(el);if(!r)return;const dx=old.left-r.left,dy=old.top-r.top,s=old.width/r.width;if(Math.abs(dx)<1&&Math.abs(dy)<1&&Math.abs(s-1)<.02)return;
  bfTrack(el.animate([{transform:`translate(${dx}px,${dy}px) scale(${s})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:bfD(380),easing:'ease-out'}))}
function bfShow(k){const el=bfEl(k);if(el)el.classList.remove('hid');BF.hide.delete(k)}
// floating numbers where points are earned or lost
function bfPop(txt,at,cls,big){if(!at||!BF.fl)return;const d=document.createElement('div');d.className='bf-pop '+(cls||'');if(big)d.classList.add('big');d.textContent=txt;
  d.style.left=(at.left+at.width/2)+'px';d.style.top=(at.top+at.height/2)+'px';BF.fl.appendChild(d);{const w=d.getBoundingClientRect().width,cx=at.left+at.width/2,vw=innerWidth;if(w>vw-8)d.style.fontSize='20px';const w2=d.getBoundingClientRect().width;d.style.left=Math.max(w2/2+4,Math.min(vw-w2/2-4,cx))+'px'}   // never cut off at a screen edge
  
  if(!bfAnimOK()){setTimeout(()=>d.remove(),10);return}
  const wordy=/[a-z]{2}/i.test(txt);if(wordy){d.classList.add('wordy');d.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:'translate(-50%,-90%) scale(1)',opacity:1,offset:.06},{transform:'translate(-50%,-100%) scale(1)',opacity:1,offset:.92},{transform:'translate(-50%,-110%) scale(1)',opacity:0}],{duration:bfReadMs(txt),easing:'ease-out',fill:'forwards'}).finished.then(()=>d.remove(),()=>d.remove());return}
  bfTrack(d.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-80%) scale(1.25)',opacity:1,offset:.25},{transform:'translate(-50%,-160%) scale(1)',opacity:0}],{duration:bfD(big?1500:1150),easing:'ease-out',fill:'forwards'})).finished.then(()=>d.remove(),()=>d.remove())}
function bfChipR(i){return bfR(bfQ(`[data-bfchip="${i}"]`))}
function bfChipPop(i,txt,cls){const el=bfQ(`[data-bfchip="${i}"]`);if(!el)return;const r=bfR(el);if(r)r.top+=r.height*.9;bfPop(txt,r,(cls||'')+' chip');el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')}
function bfScore(i,v){const el=bfQ(`[data-bfsc="${i}"]`);if(el)el.textContent=''+v}
// W466: a message stays until tapped or for 4 s + 1 s per 10 words; one at a time (a newer one waits its turn)
function bfReadMs(t){const n=String(t||'').trim().split(/\s+/).filter(Boolean).length;return 4000+Math.ceil(n/10)*1000+400}
function bfBanner(t,sub,ms){const tb=BF.tbl;if(!tb)return;if(!bfAnimOK())return;BF.banQ=BF.banQ||[];BF.banQ.push([t,sub,ms]);if(!BF.banOn)bfBanNext()}
function bfBanNext(){const tb=BF.tbl;const n=BF.banQ&&BF.banQ.shift();if(!n||!tb){BF.banOn=null;return}const [t,sub,ms]=n;
  if(BF.banOn)BF.banOn.remove();const d=document.createElement('div');d.className='bf-ban'+(t.length>16?' msg':'');d.innerHTML=`<b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;tb.appendChild(d);BF.banOn=d;
  const ty=t.length>16?'':'translateY(-50%) ';d.animate([{opacity:0,transform:ty+'scale(.8)'},{opacity:1,transform:ty+'scale(1)'}],{duration:260,easing:'ease-out',fill:'forwards'});
  const end=()=>{if(BF.banOn!==d)return;clearTimeout(BF.banT);BF.banOn=null;d.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.then(()=>d.remove(),()=>d.remove());setTimeout(bfBanNext,260)};
  d.__end=end;clearTimeout(BF.banT);BF.banT=setTimeout(end,ms||bfReadMs(t+' '+(sub||'')))}
function bfBanTap(){const d=BF.banOn;if(d&&d.__end&&Date.now()-(d.__t0||0)>0)d.__end()}
// W388: the instruction line says whose turn it is, before every rival move
function bfTurn(t){BF.say=t;try{bfDraw()}catch(e){}}   // the instruction line announces the turn (a floating pill failed the text-topmost check and covered the score chips)
// one idea at a time, in two short lines at most, above the action (guided game only, each once)
const BF_TIPS={nofit:'A red ✗ fits none of your racks.',slide:'Leftovers slid to the middle.',tiling:'Each full rack sends one tile to the wall!',chain:'Touching tiles score more!',
  floor:'Extra tiles break: minus points.',sun:'☀ is the start tile: −1 on your floor, but you go first next round.',bonus:'Full column +7 at the end!',
     end:'A full wall row ends the game.',keep:'Unfinished racks wait for next round.',
   b_keep:'Walled kiln: what you leave stays there.', b_share:'Sharing kiln: you send the rest left or right.', b_chip:'A ×2 chip doubles one tile. Once a game!', b_glassx2:'New wall: you choose every space. ×2 counts double.', b_glassbonus:'New wall: you choose the space. Printed ones take their colour.', b_extra:'The +1 kiln holds one tile more.', b_pull:'This gold kiln pulled tiles from its neighbours.', b_spare:'Take from the 0 kiln: next floor tile is free.', b_mix:'Mixed kiln: you get one of each colour.', b_big:'The big kiln opens last.', b_prism:'A Prism tile stands for any colour.'};
// the one new extra-box tip to show now (glass side first, then the first kiln kind present with tiles and an unseen tip)
function bfNewTip(){if(G.ex.prism&&!bfTipSeen('b_prism')&&G.fac.some(k=>k.includes(PRISM)))return 'b_prism';if(G.ex.glass){const k='b_glass'+G.ex.glass;return bfTipSeen(k)?null:k}if(!G.fk)return null;for(const w of ['keep','share','extra','pull','spare','mix','big']){const has=G.fk.some((k,i)=>k&&(w==='pull'?k.slice(0,4)==='pull':k===w)&&G.fac[i]&&G.fac[i].length);if(has&&!bfTipSeen('b_'+w))return 'b_'+w}return null}
function bfTipSeen(k){try{return (localStorage.getItem('sgz_tips')||'').split(',').includes(k)}catch(e){return false}}
function bfTipMark(k){try{const a=(localStorage.getItem('sgz_tips')||'').split(',').filter(Boolean);if(!a.includes(k)){a.push(k);localStorage.setItem('sgz_tips',a.join(','))}}catch(e){}}
function bfTip(k,force){if(UI.tut)return;if(!force&&((!UI.coach&&!k.startsWith('b_'))||(typeof GXH!=='undefined'&&!GXH.enabled())||bfTipSeen(k)))return;if(BF.seen['tip_'+k])return;BF.seen['tip_'+k]=1;if(!force)bfTipMark(k);BF.tip=BF_TIPS[k];bfHintSet();
  clearTimeout(BF.tipT);BF.tipT=setTimeout(()=>{BF.tip=null;bfHintSet()},bfReadMs(BF.tip))}
function bfHintSet(){if(!BF.hint||!BF.disp||!G)return;BF.hint.innerHTML=bfHintHTML(BF.disp,BF.busy?null:me());if(typeof hlpAfter==='function')hlpAfter()}
// ---------- the engine's events go into a queue; each is played on the board in turn ----------
function bfSync(){if(!G)return false;const gk=G.seed+':'+(G.gid||'');if(gk!==BF.gk){BF.gk=gk;BF.q.length=0;BF.disp=bfClone(G);BF.seen={};BF.resHide=false;BF.menu=false;BF.peek=null;BF.lastWarn=0;BF.adv=null;BF.advK='';BF.fingerOn=false;BF.deal=true;return true}return false}
function bfFx(f){if(!G)return;bfSync();const x=f.x;let e=null;
  if(f.t==='take')e={t:'take',x:Object.assign({},x)};else if(f.t==='wallphase')e={t:'wallphase'};else if(f.t==='wall')e={t:'wall',x:Object.assign({},x)};
  else if(f.t==='tool'||f.t==='extra'||f.t==='burn'||f.t==='share'||f.t==='mixopen')e={t:f.t,x:Object.assign({},x)};
  else if(f.t==='round')e={t:'round',fac:JSON.parse(JSON.stringify(G.fac)),round:G.round,first:G.first,fk:G.fk?JSON.parse(JSON.stringify(G.fk)):null};else if(f.t==='win')e={t:'win'};
  if(e)BF.q.push(e)}
const bfHold=()=>BF.on&&(BF.busy||BF.q.length>0);
async function bfRun(){if(BF.busy)return;BF.busy=true;const gk=BF.gk;clearTimeout(BF.idleT);BF.fingerOn=false;bfFinger(null);
  try{while(BF.q.length&&BF.gk===gk){const e=BF.q.shift();try{await bfStep(e)}catch(err){BF.errs.push(String(err&&err.message||err));BF.q.length=0;break}}}
  finally{BF.busy=false;BF.rv=null;BF.fast=false;BF.tile=false;BF.say='';BF.actor=-1;BF.hide.clear();if(BF.fl)BF.fl.innerHTML='';BF.anims.length=0;if(G&&BF.gk===gk)BF.disp=bfClone(G);bfDraw();try{schedule()}catch(e){}}}
async function bfStep(e){const S=BF.disp;
  if(e.t==='take')return bfTake(e.x);
  if(e.t==='wallphase'){BF.r0=S.pl.map(p=>p.score);
    if(!UI.tut&&G&&G.over&&!G.fg&&BF.q.some(z=>z.t==='win')){BF.q.length=0;BF.rv=null;BF.say='Final scoring';S.phase='wall';bfDraw();sfx('turn');await bfWait(900);BF.disp=bfClone(G);BF.say='';sfx('win');return}   // game over: no slow tiling, the result shows with the true final score
    BF.tile=true;S.phase='wall';BF.say='Round over: tiling!';bfDraw();sfx('turn');bfTip('tiling');await bfWait(650);if(UI.tut)await tutPause('tiling');return}
  if(e.t==='wall')return bfWall(e.x);if(e.t==='tool')return bfTool(e.x);if(e.t==='share')return bfShare(e.x);if(e.t==='mixopen')return bfMixOpen(e.x);if(e.t==='extra')return bfExtra(e.x);
  if(e.t==='burn'){BF.say='The kiln burns every rack that is not full';for(const p of S.pl)for(let r=0;r<5;r++){p.lines[r].forEach((t,k)=>{const el=bfEl(`l${p.i}_${r}_${k}`);if(el)bfDrop(t,bfR(el))});p.lines[r]=[]}bfDraw();sfx('floor');await bfWaitR(1500);return}
  if(e.t==='round'){if(S.phase==='wall'||S.pl.some(p=>p.floor.length)){if(UI.tut)await tutPause('floor');await bfFloors();}
    BF.tile=false;S.fac=e.fac;if(e.fk)S.fk=e.fk;for(const p of S.pl)delete p.sp;S.ctr=[];S.round=e.round;S.phase='offer';S.markerIn='ctr';S.first=e.first;BF.say='';const first=BF.deal&&e.round===1;BF.deal=false;
    BF.did=[first?G.fg?'Most points wins.':'Most points win. A full row ends it.':`Round ${e.round}.`+(BF.rs?' '+BF.rs:'')];BF.rs='';bfDraw({deal:true});if(UI.cg)try{cgRound()}catch(er){}sfx('round');if(e.round===2){const fp=S.pl[bfFocus()];setTimeout(()=>bfTip(fp&&fp.lines.some(l=>l.length)?'keep':'bonus'),bfD(1600))}if(e.round===3)setTimeout(()=>bfTip('bonus'),bfD(1600));
    await bfWait(Math.min(800,300+S.fac.length*4*25));return}
  if(e.t==='win'){if(UI.tut)await tutPause('floor');await bfFloors();if(UI.tut)await tutPause('bonus');await bfBonus();if(UI.tut)await tutPause('final');sfx('win');return}}
// a tool used by anyone at the table: say it, show where, move the tiles, let it rest
async function bfTool(x){const S=BF.disp,p=S.pl[x.p],mine=isYou(x.p);BF.actor=x.p;const nm=mine?'You':p.nm,v=mine?'':'s';BF.say=x.t==='sponge'?`${nm} wipe${v} rack ${x.line+1} clean`:`${nm} swap${v} ${TNAME[x.a].toLowerCase()} from kiln ${x.f+1} with ${TNAME[x.b].toLowerCase()}`;bfDraw();
  if(!mine){const se=x.t==='tongs'&&bfQ(`[data-bfsrc="${x.f}"]`);if(se)se.classList.add('rv-src');await bfWaitR(1200)}
  if(x.t==='sponge'){p.lines[x.line].forEach((t,k)=>{const el=bfEl(`l${x.p}_${x.line}_${k}`);if(el)bfDrop(t,bfR(el))});p.lines[x.line]=[];sfx('floor');bfDraw();await bfWaitR(mine?500:1200);return}
  const i=S.fac[x.f].indexOf(x.a),j=S.ctr.indexOf(x.b),kr=bfR(bfEl(`f${x.f}_${i}`)),cr=bfR(bfEl('c_'+j));S.fac[x.f][i]=x.b;S.ctr[j]=x.a;BF.hide=new Set([`f${x.f}_${i}`,'c_'+j]);bfDraw();sfx('take');
  await Promise.all([bfFly(x.a,kr,bfR(bfSlot('c_'+j))||cr,{dur:700}),bfFly(x.b,cr,kr,{dur:700})]);BF.hide.clear();bfDraw();await bfWaitR(mine?300:1200)}
async function bfExtra(x){const S=BF.disp,p=S.pl[x.p],w={sun:'the Sun token',clean:'a clean floor',pat:'the pattern'}[x.why]||'';BF.say=`${isYou(x.p)?'You':p.nm}: +${x.pts} for ${w}`;p.score+=x.pts;bfDraw();bfScore(x.p,p.score);bfChipPop(x.p,'+'+x.pts,'good');sfx('wall',4);await bfWaitR(1100)}
// a kiln of kind 'share': the colour goes from one kiln to the next (the engine's share move, shown as a flight)
async function bfShare(x){const S=BF.disp,p=S.pl[x.p],mine=isYou(x.p);BF.actor=x.p;BF.say=`${mine?'You send':p.nm+' sends'} ${TNAME[x.c].toLowerCase()} to kiln ${x.to+1}`;
  if(!mine){bfDraw();await bfWait(700)}
  const L0=S.fac[x.to].length;const boxes=[];S.fac[x.src].forEach((t,k)=>{if(t===x.c)boxes.push({t,r:bfR(bfEl(`f${x.src}_${k}`))})});
  if(!S.go)S.go={p:x.p,src:x.src,t:'share'};applyShare(S,x);
  BF.hide=new Set(S.fac[x.to].map((t,k)=>k>=L0?`f${x.to}_${k}`:null).filter(Boolean));bfDraw();
  await Promise.all(boxes.map((o,i)=>bfFly(o.t,o.r,bfR(bfEl(`f${x.to}_${L0+i}`)),{delay:i*70,dur:600,lift:30})));
  BF.hide.clear();bfDraw();sfx('place')}
// a mixed kiln opens: the repeats leave it and fly to the centre, one of each colour stays
async function bfMixOpen(x){const S=BF.disp,p=S.pl[x.p];BF.actor=x.p;BF.say=`${isYou(x.p)?'You take':p.nm+' takes'} one of each colour`;
  if(!isYou(x.p)){bfDraw();await bfWait(700)}
  const seen=[],leave=[];S.fac[x.src].forEach((t,k)=>{if(seen.includes(t))leave.push({t,r:bfR(bfEl(`f${x.src}_${k}`))});else seen.push(t)});
  const c0=S.ctr.length;openMix(S,x.p,x.src);
  BF.hide=new Set(leave.map((_,i)=>'c_'+(c0+i)));bfDraw();
  await Promise.all(leave.map((o,i)=>bfFly(o.t,o.r,bfR(bfSlot('c_'+(c0+i))),{delay:i*70,dur:520,lift:12})));
  BF.hide.clear();bfDraw();sfx('place')}
async function bfTake(x){let q=null;try{q=rvPre(x)}catch(e){}await bfTake0(x);try{if(q)rvPost(x,q)}catch(e){}}   // rival.js: the denial cheers
async function bfTake0(x){const S=BF.disp;const a=x.src<0?S.ctr:S.fac[x.src];if(!a)throw Error('take: no source');const kd=kindOf(S,x.src),stay=x.gl||kd==='keep'||kd==='share'||kd==='mix';const sp0=S.pl[x.p].sp===-1||kd==='spare';const sunSp=x.src<0&&S.markerIn==='ctr'&&S.pl[x.p].sp===-1;   // the marker goes to a waiting spare kiln
  const m={src:x.src,c:x.c,j:(x.nj||x.c===PRISM)?1:0,line:x.line};if(x.gl)m.gl=1;const pre=x.src<0?'c':'f'+x.src;const picked=[],rest=[];
  a.forEach((t,k)=>((t===m.c||(t===PRISM&&m.j))?picked:rest).push({t,k,key:pre+'_'+k}));if(picked.length!==x.n)throw Error('take: out of step');
  const focus=x.p===bfFocus(),pl=P(x.p);BF.actor=x.p;if(focus){BF.did=[];BF.didR=null}
  if(!focus||!pl||!pl.human||NET.on){BF.lastRival=1;bfTurn(pl.nm+"'s turn");await bfWait(120)}
  if(!focus||!pl||!pl.human||NET.on){BF.say=`${S.pl[x.p].nm} takes ${x.n} ${x.c===PRISM?'prism':TNAME[x.c].toLowerCase()} → ${x.line<5?'rack '+(x.line+1):'floor'}${x.gl?', the glove keeps the rest there':''}`;bfDraw();
    const se=bfQ(`[data-bfsrc="${x.src}"]`);if(se&&bfAnimOK()){se.classList.add('rv-src');await bfWait(UI.tut?150:1100)}}   // W466: show which kiln the rival takes from
  // 1. the tiles lift (the player's own selection is already up)
  let lifted=false;for(const o of picked){const el=bfEl(o.key);if(el&&!el.classList.contains('up')){el.classList.add('up');lifted=true}}
  for(const o of rest){const el=bfEl(o.key);if(el&&x.src>=0&&!stay)el.classList.add('nud')}
  if(lifted){sfx('select');await bfWait(focus?620:250)}
  picked.forEach(o=>o.r=bfR(bfEl(o.key)));rest.forEach(o=>o.r=bfR(bfEl(o.key)));const ctrOld=S.ctr.map((t,k)=>bfR(bfEl('c_'+k)));const sunR=bfR(bfEl('sun'));
  // 2. the engine's take on the mirror; work out where each tile lands (glazes before prisms, rack first, then breakage)
  const p=S.pl[x.p];const f0=p.floor.length,L0=x.line<5?p.lines[x.line].length:0,c0=S.ctr.length;const hadSun=x.src<0&&S.markerIn==='ctr';
  applyTake(S,x.p,m);
  const got=picked.slice().sort((u,v)=>u.t-v.t);let li=L0,fi=hadSun&&!sunSp?Math.min(7,f0+1):f0;const sunKey=hadSun?(sunSp?`sp${x.p}`:`x${x.p}_${Math.min(6,f0)}`):null;let spFree=sp0&&!(hadSun&&sunSp);
  for(const o of got){if(x.line<5&&li<cap(x.line))o.to=`l${x.p}_${x.line}_${li++}`;else if(spFree){o.to=`sp${x.p}`;spFree=false}else if(fi<7){o.to=`x${x.p}_${fi++}`;o.brk=1}else{o.to=null;o.brk=1}}
  const restTo=x.src>=0&&!stay?rest.map((o,i)=>'c_'+(c0+i)):[];
  BF.hide=new Set([...got.map(o=>o.to).filter(Boolean),...restTo,...(sunKey?[sunKey]:[])]);bfDraw();
  // the courtyard re-packs: old tiles glide to their new places
  if(x.src<0)rest.forEach((o,i)=>bfFlip(bfEl('c_'+i),o.r));else ctrOld.forEach((r,k)=>bfFlip(bfEl('c_'+k),r));
  // 3. fly: chosen tiles to the rack (or to a rival's chip), the rest slides to the middle
  const chip=bfChipR(x.p);const fl=[];sfx('take');
  got.forEach((o,i)=>fl.push(bfFly(o.t,o.r,o.to&&(focus||bfSlot(o.to))?bfR(bfSlot(o.to)):chip,{delay:i*(focus?70:50),dur:focus?600:480,lift:focus?42:90,rot:o.brk?18:0}).then(()=>{if(o.to)bfShow(o.to);else if(!focus){const ce=bfQ(`[data-bfchip="${x.p}"]`);if(ce){ce.classList.remove('hit');void ce.offsetWidth;ce.classList.add('hit')}}})));
  rest.forEach((o,i)=>{if(!restTo[i])return;fl.push(bfFly(o.t,o.r,bfR(bfSlot(restTo[i])),{delay:200+i*60,dur:520,lift:12}).then(()=>{bfShow(restTo[i]);const el=bfEl(restTo[i]);if(el&&bfAnimOK())el.animate([{transform:'scale(1.25)'},{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:bfD(260)});sfx('place')}))});
  if(hadSun)fl.push(bfFly(SUN,sunR,focus?bfR(bfSlot(sunKey)):chip,{dur:600,lift:60}).then(()=>bfShow(sunKey)));
  await Promise.all(fl);BF.hide.clear();sfx('place');
  if(x.src>=0&&!stay&&rest.length&&focus&&pl&&pl.human)bfTip('slide');
  if(focus&&x.line<5&&p.lines[x.line].length===cap(x.line)){const rr=bfR(bfQ(`[data-bfrow="${x.line}"] .bf-rack`));bfPop(x.line===4?'Big rack full!':'Rack full!',rr,'good');sfx('wall',4)}
  // 4. overflow crashes onto the breakage line
  const brk=got.filter(o=>o.brk);const pen=floorPenalty(p.floor.length)-floorPenalty(f0);
  if(brk.length||hadSun){if(focus){for(const o of brk){const el=o.to&&bfEl(o.to);if(el){el.classList.remove('crash');void el.offsetWidth;el.classList.add('crash')}}
      const fr=bfR(bfQ('.bf-fl'));if(pen)bfPop((brk.length?brk.length+' to floor ':'')+String(pen).replace('-','−'),fr,'bad',true);const me=bfQ('.bf-me');if(me&&brk.length){me.classList.remove('shake');void me.offsetWidth;me.classList.add('shake')}}
    else if(pen&&!(BF.rvp&&!BF.rvp.hidden))bfChipPop(x.p,String(pen).replace('-','−'),'bad');
    if(brk.length)sfx('floor');if(hadSun&&!UI.tut){const mine=focus&&pl&&pl.human,k=mine?'sunfloor':'sunrival';if(!bfTipSeen(k)){bfTipMark(k);BF.say=mine?'Sun token: −1, you start next round':`${pl.nm} took the Sun: −1, starts next round`;bfDraw();await bfWaitR(1900)}}
    if(hadSun){sfx('sun');if(focus&&pl&&pl.human)bfTip('sun')}if(brk.length&&focus&&pl&&pl.human)bfTip('floor');await bfWait(focus?(brk.length?820:420):(brk.length?300:0))}
  else if(!focus){if(!(BF.rvp&&!BF.rvp.hidden))bfChipPop(x.p,x.line<5?'rack '+(x.line+1)+(p.lines[x.line].length===cap(x.line)?' full':''):'',x.line<5?'':'bad');await bfWait(UI.tut?100:450)}
  if(!focus||!pl||!pl.human){   // what the rival did stays beside the line, and ringed on its board, until I act
    const n=got.length,pn=floorPenalty(p.floor.length)-floorPenalty(f0);if(!Array.isArray(BF.did)||BF.didN!==G.round){BF.did=[];BF.didN=G.round}
    BF.did.push(`${p.nm} took ${n} ${x.c===PRISM?'prism':TNAME[x.c].toLowerCase()}${x.line<5?` for rack ${x.line+1}${p.lines[x.line].length===cap(x.line)?', now full':''}`:' to the floor'}${pn?` (${String(pn).replace('-','−')})`:''}.`);BF.did=BF.did.slice(-(S.np-1));BF.didR={p:x.p,r:x.line};bfDraw();await bfWaitR(UI.tut?100:800)}
  if(focus&&pl&&pl.human)BF.seen.took=1}
// end of round: each full rack sends one tile to the wall; the lines it joins light up and the points pop
function bfRun1(w,r,c){const o=[[r,c]];for(let x=c-1;x>=0&&w[r][x]>=0;x--)o.push([r,x]);for(let x=c+1;x<5&&w[r][x]>=0;x++)o.push([r,x]);
  for(let y=r-1;y>=0&&w[y][c]>=0;y--)o.push([y,c]);for(let y=r+1;y<5&&w[y][c]>=0;y++)o.push([y,c]);return o}
async function bfWall(x){const S=BF.disp,p=S.pl[x.p];const L=p.lines[x.r];if(!L||L.length!==cap(x.r))throw Error('wall: rack not full');
  const focus=x.p===bfFocus();const lc=lineColour(L);const k=L.indexOf(PRISM);const v=k>=0?(lc>=0?10+lc:S.ex.gray?(printAt(x.r,x.c)>=0?10+printAt(x.r,x.c):15):10+WALLC(x.r,x.c)):lc;const mc=v<5?v:PRISM;
  const from=[];for(let i=0;i<L.length;i++)from.push({t:L[i],r:bfR(bfEl(`l${x.p}_${x.r}_${i}`))});
  p.wall[x.r][x.c]=v;p.lines[x.r]=[];if(x.x2){const ck=lc>=0?lc:WALLC(x.r,x.c);p.chip=ck;if(S.chips)S.chips=S.chips.filter(q=>q!==ck)}const wk=`w${x.p}_${x.r}_${x.c}`;BF.say=focus?`Row ${x.r+1}: +${x.pts}`:`${p.nm} tiles row ${x.r+1}`;
  if(!focus){BF.actor=x.p;bfDraw();if(BF.rvp&&!BF.rvp.hidden){p.score+=x.pts;bfDraw();bfScore(x.p,p.score);sfx('wall',Math.min(3,x.pts));bfPop('+'+x.pts,bfR(bfSlot(wk)),'good');bfChipPop(x.p,'+'+x.pts,'good');await bfWait(700);return}BF.rv=BF.rv&&BF.rv.p===x.p?BF.rv:{p:x.p,marks:[]};BF.rv.marks.push({r:x.r,c:x.c,pts:x.pts});p.score+=x.pts;bfScore(x.p,p.score);bfRival();sfx('wall',Math.min(3,x.pts));await bfWait(180);
    const sv=BF.tbl&&BF.tbl.querySelector('.bf-rvw svg');if(sv){const b=sv.getBoundingClientRect(),k=b.width/512;bfPop('+'+x.pts,{left:b.left+(x.c*100+6)*k,top:b.top+(x.r*100+6)*k,width:100*k,height:100*k},'good',true)}
    bfChipPop(x.p,'+'+x.pts,'good');await bfWait(420);return}
  BF.rv=null;BF.hide=new Set([wk]);bfDraw();BF.rd=!UI.tut;
  const mover=from[0],others=from.slice(1);
  const fl=[bfFly(mc,mover.r,bfR(bfSlot(wk)),{dur:440,lift:28})];others.forEach((o,i)=>fl.push(bfDrop(o.t,o.r,{delay:240+i*60})));
  await fl[0];bfShow(wk);await Promise.all(fl);
  const run=bfRun1(p.wall,x.r,x.c);const step=run.length>1?170:0;
  for(let i=0;i<run.length;i++){const [r,c]=run[i];const el=bfSlot(`w${x.p}_${r}_${c}`);if(el){el.style.setProperty('--d','0ms');el.classList.add('lit')}
    const v=Math.max(1,Math.round((i+1)*x.pts/run.length));if(run.length>1&&i<run.length-1)bfPop('+'+v,bfR(el),'good cnt');sfx('wall',Math.min(8,i+1));if(i<run.length-1)await bfWait(step)}
  bfPop((x.x2?'×2 = ':'')+'+'+x.pts,bfR(bfSlot(wk)),'good',true);if(x.pts>1)bfTip('chain');if(x.pts>=3){if(x.pts>=6)bfBanner('Great chain! +'+x.pts,'');const me=bfQ('.bf-me');if(me){me.classList.remove('shake');void me.offsetWidth;me.classList.add('shake')}}
  if(UI.tut){await bfWait(700);p.score+=x.pts;bfScore(x.p,p.score);bfChipPop(x.p,'+'+x.pts,'good');await bfWait(520)}
  else{await bfWaitR(300);p.score+=x.pts;bfScore(x.p,p.score);bfChipPop(x.p,'+'+x.pts,'good');await bfWaitR(90)}   // each tile: the +N stays readable (about 0.4 s); a tap skips ahead
  BF.rd=false;
  if(UI.tut)await tutPause('wall'+x.r,x);
  for(const [r,c] of run){const el=bfSlot(`w${x.p}_${r}_${c}`);if(el)el.classList.remove('lit')}}
function bfRival(){const tb=BF.tbl;if(!tb||!BF.rv)return;let el=tb.querySelector('.bf-rvw');if(!el){el=document.createElement('div');el.className='bf-rvw';tb.appendChild(el)}const p=BF.disp.pl[BF.rv.p];
  const sum=BF.rv.marks.reduce((a,m)=>a+m.pts,0);el.innerHTML=`<div class="bf-ph" style="--pc:${PCOL[p.i]}"><i></i><b>${esc(p.nm)}</b><span>${p.score}</span><em class="bf-rvs">+${sum}</em></div>${phWallSVG(p,{marks:BF.rv.marks})}`}
async function bfFloors(){BF.rv=null;const S=BF.disp;BF.say='Floor tiles cost points';
  const ls=S.pl.filter(p=>p.floor.length).map(p=>({p,l:Math.min(p.score,-floorPenalty(p.floor.length,P(p.i),p.floor.includes(SUN)))})).filter(o=>o.l);

  for(const p of S.pl){if(!p.floor.length)continue;const pen=floorPenalty(p.floor.length,P(p.i),p.floor.includes(SUN));const loss=Math.min(p.score,-pen);const focus=p.i===bfFocus();
    if(focus){bfDraw();const fr=bfR(bfQ('.bf-fl'));p.floor.forEach((t,k)=>{const el=bfEl(`x${p.i}_${k}`);if(el){el.style.setProperty('--d',bfD(k*70)+'ms');el.classList.add('gone')}});
      if(loss)bfPop('−'+loss,fr,'bad',true);sfx('floor');await bfWait(800)}
    else if(loss){bfChipPop(p.i,'−'+loss+' floor','bad');sfx('floor');await bfWait(420)}
    p.score-=loss;bfScore(p.i,p.score);if(p.floor.includes(SUN))S.first=p.i;p.floor=[]}
  S.markerIn='ctr';bfDraw();
  if(BF.r0){const d=S.pl.map((p,i)=>p.score-(BF.r0[i]||0));BF.r0=null;const f=n=>(n>=0?'+':'−')+Math.abs(n);BF.rs='Last round: '+S.pl.map((p,i)=>(isYou(p.i)?'you ':p.nm+' ')+f(d[i])).join(', ')+'.';BF.say=BF.rs;bfDraw();await bfWaitR(1500)}
  await bfWait(200)}
async function bfBonus(){const S=BF.disp;BF.say='End bonuses';
  for(const p of S.pl){const b=endBonus(p),B=bonusOf(P(p.i));const add=b.rows*B.row+b.cols*B.col+b.colours*B.colour;if(!add)continue;const focus=p.i===bfFocus();
    if(!focus){bfChipPop(p.i,'+'+add,'good');p.score+=add;bfScore(p.i,p.score);await bfWait(500);continue}
    bfDraw();const lite=(cells,txt)=>{cells.forEach(([r,c],i)=>{const el=bfSlot(`w${p.i}_${r}_${c}`);if(el){el.style.setProperty('--d',bfD(i*70)+'ms');el.classList.add('lit')}});
      const last=cells[cells.length-1];bfPop(txt,bfR(bfSlot(`w${p.i}_${last[0]}_${last[1]}`)),'good',true);sfx('wall',6)};
    const clear=()=>{for(const el of BF.root.querySelectorAll('.bf-c.lit'))el.classList.remove('lit')};
    for(let r=0;r<5;r++)if(p.wall[r].every(v=>v>=0)){lite([0,1,2,3,4].map(c=>[r,c]),'+'+B.row);await bfWait(900);clear()}
    for(let c=0;c<5;c++)if(p.wall.every(row=>row[c]>=0)){lite([0,1,2,3,4].map(r=>[r,c]),'+'+B.col);await bfWait(900);clear()}
    for(let k=0;k<NC;k++){const cells=[];for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(p.wall[r][c]===k)cells.push([r,c]);if(cells.length===5){lite(cells,'+'+B.colour);await bfWait(900);clear()}}
    p.score+=add;bfScore(p.i,p.score);bfChipPop(p.i,'+'+add,'good');await bfWait(300)}}
// ---------- drawing ----------
function bfEnsure(){if(BF.root)return BF.root;const r=document.createElement('div');r.id='bf';r.setAttribute('aria-label','The table');
  r.innerHTML=`<div class="bf-top"></div><div class="bf-mid"><div class="bf-riv" hidden aria-label="Rival board"></div><div class="bf-table"></div><div class="bf-side"><div class="bf-line" aria-live="polite" data-fa-skip></div><div class="bf-me"></div></div></div><div class="bf-tip" hidden></div><div class="bf-ov" hidden></div><div class="bf-flyl" aria-hidden="true"></div><div class="bf-fing" hidden aria-hidden="true"><svg viewBox="0 0 48 56"><path d="M18 4c2.8 0 5 2.2 5 5v15l2-.4V18c0-2.6 2-4.6 4.6-4.6S34 15.4 34 18v6.6l1.4-.2c2.4 0 4.4 2 4.4 4.4V40c0 8-6 14-14 14h-4c-5 0-8-2.6-10.4-6.2L4.8 38c-1.6-2.4-1-5.4 1.2-7 2.2-1.6 5.2-1 6.8 1.2l.2.4V9c0-2.8 2.2-5 5-5z" fill="#fff" stroke="#3a2a1a" stroke-width="2.4"/></svg></div>`;
  document.body.appendChild(r);BF.root=r;BF.top=r.querySelector('.bf-top');BF.tbl=r.querySelector('.bf-table');BF.hint=r.querySelector('.bf-line');BF.me=r.querySelector('.bf-me');BF.ov=r.querySelector('.bf-ov');BF.fl=r.querySelector('.bf-flyl');BF.rvp=r.querySelector('.bf-riv');r.addEventListener('pointerover',e=>{try{rvHover(e)}catch(_){}});
  r.addEventListener('click',bfClick);r.addEventListener('pointerdown',e=>{bfBanTap();try{if(!BF.busy&&aiTimer&&G&&!G.over&&!UI.pause&&!UI.modal&&!UI.tut&&!BF.menu&&BF.peek==null&&!e.target.closest('button,[data-bf],[data-gx]')){const s=sideToAct();if(s>=0&&!P(s).human&&!NET.on){clearTimeout(aiTimer);aiTimer=null;const m=aiMove(s);if(m)go(m)}}}catch(er){}if(BF.busy)bfSpeedUp();else bfDragDown(e)});return r}
// The eye stays: kilns, line and racks stand above each other, close together, on every size; the rival's board has its own place (phones: above the kilns, laptops: at the right).
function bfSizes(){const I=phInsets();const V=vpDims(),W=V.w-I.l-I.r,H=V.h-I.t-I.b;const land=W>H*1.1,wide=land&&W>=900,short=H<640,D=document.documentElement;D.classList.toggle('bf-land',land);
  const n=BF.disp?BF.disp.fac.length:5,rows=bfRows(n).length,rv=!!G&&G.np>=2;let cs,th=0,rc=6;
  if(wide){const h=H-60-64;cs=Math.floor(Math.min(59,h*.5/6.9,(W-60)*.6/11.4));th=Math.min(h-cs*6.9-26,rows*(rows>2?114:140));rc=Math.floor(Math.min(cs*.64,(W-cs*11.4-110)/10.6))}
  else if(land)cs=Math.floor(Math.min((H-44-44-24)/6.5,(W*.52-60)/10.45,46));
  else{const me=short?40:41,mh=6*Math.max(me,(W-52)/10.45)+28;cs=Math.floor(Math.min((W-52)/10.45,(H-88)*.43/6.5,48));const free=H-46-50-Math.max(6*me+28,cs*6.6+24)-8;th=Math.max(rows*(short?66:72),Math.min(rows*(rows>2?78:98),free-(rv&&!short?84:0)));th=Math.min(th,free);rc=short?6:Math.max(9,Math.min(18,Math.floor((free-th-18)/6.5)))}
  cs=Math.max(18,cs);BF.cs=cs;const st=BF.root.style;st.setProperty('--cs',cs+'px');st.setProperty('--rc',Math.max(6,rc)+'px');if(th)st.setProperty('--th',Math.floor(th)+'px');else st.removeProperty('--th');D.classList.toggle('bf-short',short);D.classList.toggle('bf-wide',wide);
  const tb=BF.tbl;BF.tw=tb.clientWidth||(land?W*.5:W);BF.th=tb.clientHeight||th||H-44}
// two rows (three with 7 kilns or more): the middle tray lies between two kilns of the row below the top
function bfRows(n){return n<=6?[Math.max(1,n-2),0]:n===7?[3,0,2]:n===8?[3,0,3]:n===9?[4,0,3]:[4,0,n-6]}
function bfRing(W,H,n){const L=bfRows(n),rh=H/L.length,mc=Math.max(3,...L),wide=document.documentElement.classList.contains('bf-wide');let ks=Math.max(44,Math.min(rh-12,(W-12)/mc-8,150));
  const gw=Math.min(W-14,Math.max(mc*(ks+(wide?34:22))-(wide?34:22),ks*2+110)),cx=wide?Math.min(W/2,14+gw/2):W/2,K=[];let my=0;
  L.forEach((c,i)=>{const y=rh*(i+.5);if(!c){my=y;K.push({x:cx-gw/2+ks/2,y},{x:cx+gw/2-ks/2,y});return}for(let j=0;j<c;j++)K.push({x:c===1?cx:cx-gw/2+ks/2+j*(gw-ks)/(c-1),y})});
  return {ks,K,cx,cy:my,pw:gw-2*ks-18,ph:Math.min(rh-10,ks),gr:cx+gw/2}}
// the doubling chips nobody has used yet: beside the kilns on a laptop, beside the rival's board on a phone, never over a kiln
function bfChipsHTML(S,st){return `<div class="bf-chs" style="${st||''}" aria-label="Doubling chips left">${[0,1,2,3,4].map(c=>`<b class="bf-ch${S.chips.includes(c)?'':' off'}">${bfChip(c)}<i>×2</i></b>`).join('')}</div>`}
function bfTableHTML(S,hp,o){const R=bfRing(BF.tw,BF.th,S.fac.length);const ts=R.ks*.33;const NN=S.ctr.length+(S.markerIn==='ctr'?1:0),PHH=R.ph,CY=R.cy;const live=!BF.busy;const sel=live&&hp&&G.phase==='offer'?UI.sel:null;const shm=live&&hp&&G.phase==='offer'&&G.go&&G.go.t==='share'?shareMoves(G):null;const shT=i=>shm&&(i===shm[0].to||i===shm[1].to);const can=live&&hp&&G.phase==='offer'&&!sel&&!(G.go&&G.go.t==='share');const cn=i=>can&&(!G.go||G.go.src===i);const tsG=G?takeSets(G):[];
  const am=can&&UI.coach&&G.jy&&BF.seen.took?bfAdvice(hp):null;const isAdv=(src,t)=>am&&am.act==='take'&&am.src===src&&(t===am.c);
  const nofit=new Set();if(can)for(let c=0;c<NC;c++){let ok=false;for(let r=0;r<5;r++)if(lineOk(G,hp,r,c))ok=true;if(!ok)nofit.add(c)}const all=can&&!legalTakes(G,hp.i).some(m=>m.line<5);if(all)nofit.clear();   // nothing fits at all: every tile may go to the floor, so no cross says no
  const nf=t=>nofit.has(t)?' nofit':'';
  let h=`<div class="bf-pool${cn(-1)&&S.ctr.length?' can':''}" data-bfsrc="-1" style="left:${R.cx-R.pw/2}px;top:${R.cy-R.ph/2}px;width:${R.pw}px;height:${R.ph}px"><span class="bf-pl" data-fa-skip>Middle</span></div>`;
  S.fac.forEach((a,i)=>{const K=R.K[i];const dx=R.cx-K.x,dy=R.cy-K.y,dl=Math.hypot(dx,dy)||1,kk=S.fk?S.fk[i]:null;if(kk==='gone')return;const shut=kk==='big'&&!tsG.some(s=>s.src===i);
    h+=`<div class="bf-k${shT(i)?' can shto':cn(i)&&a.length&&!shut?' can':''}${a.length?'':' empty'}${can&&a.length&&a.every(t=>nofit.has(t))?' allno':''}${kk?' kx k-'+kk+(S.ex.kilns==='gold'?' k-gold':''):''}${shut?' shut':''}" data-bfsrc="${i}" style="left:${K.x-R.ks/2}px;top:${K.y-R.ks/2}px;width:${R.ks}px;height:${R.ks}px${kk?bfKilnPic(S,kk):''}">`;
    a.forEach((t,k)=>{const key=`f${i}_${k}`;const tight=Math.max(ts,44)>ts*1.12,off=tight?R.ks/4:.56*ts;const x=(k%2?off:-off),y=(k<2?-off:off);let hs=Math.max(44,tight?R.ks/2:ts);let lx=R.ks/2+x-hs/2,ly=R.ks/2+y-hs/2,vz=ts;if(a.length>4){const gc=Math.ceil(Math.sqrt(a.length)),gp=R.ks*.76/gc,rr=Math.ceil(a.length/gc),ccx=R.ks/2-gc*gp/2+(k%gc)*gp+gp/2,ccy=R.ks/2-rr*gp/2+Math.floor(k/gc)*gp+gp/2;vz=gp*.92;hs=Math.max(30,vz);lx=ccx-hs/2;ly=ccy-hs/2}   // F1: always a 44px hit box (boxes may overlap on small kilns; bfClick takes the tile nearest the tap)   // small kilns: the four hit boxes are the kiln's quadrants, never overlapping (a 44px box on a 20px pitch covered its neighbours)
      const up=(sel&&sel.src===i&&(t===sel.c||(t===PRISM&&sel.j)))||(shm&&i===G.go.src&&t===shm[0].c);const nud=sel&&sel.src===i&&!up;
      h+=`<i class="bf-t${up?' up':''}${nud?' nud':''}${nf(t)}${isAdv(i,t)?' adv':''}${o.deal?' deal':''}${BF.hide.has(key)?' hid':''}" data-k="${key}" role="img" aria-label="${TNAME[t]}" style="left:${lx}px;top:${ly}px;width:${hs}px;height:${hs}px;--v:${vz}px;--nx:${dx/dl*ts*.3}px;--ny:${dy/dl*ts*.3}px;${o.deal?`animation-delay:${(i*4+k)*45}ms;`:''}">${bfUse(t)}</i>`});
    if(kk){const ax=K.x-13,ay=Math.max(K.y-R.ks/2-12,0);h+=`<button type="button" class="bf-km" data-km="${kk}" aria-label="${KMARK[kk].t}" style="left:${ax-(K.x-R.ks/2)}px;top:${ay-(K.y-R.ks/2)}px"><svg viewBox="0 0 40 40" aria-hidden="true">${KMARK[kk].s}</svg></button>`}
    h+='</div>'});
  const items=S.ctr.map((t,k)=>({t,k})).sort((u,v)=>u.t-v.t||u.k-v.k);if(S.markerIn==='ctr')items.unshift({t:SUN,k:'sun'});const N=items.length;
  if(N){let b=null;for(let c=1;c<=N;c++){const rr=Math.ceil(N/c);const s=Math.min(ts*1.05,R.pw*.96/c,PHH*.9/rr);if(!b||s>b.s)b={c,rr,s}}const p=b.s,gx=R.cx-b.c*p/2,gy=CY-b.rr*p/2;const tz=p*.96,hz=Math.max(tz,44);   // 44px hit box; the drawn tile stays --v (bfClick takes the nearest)
    items.forEach((it,j)=>{const x=gx+(j%b.c)*p,y=gy+Math.floor(j/b.c)*p;const key=it.k==='sun'?'sun':'c_'+it.k;const up=sel&&sel.src<0&&(it.t===SUN||it.t===sel.c||(it.t===PRISM&&sel.j));
      h+=`<i class="bf-t${up?' up':''}${it.t===SUN?' sun':nf(it.t)+(isAdv(-1,it.t)?' adv':'')}${BF.hide.has(key)?' hid':''}" data-k="${key}"${it.t===SUN?' title="Sun token"':` role="img" aria-label="${TNAME[it.t]}"`} style="left:${x+p/2-hz/2}px;top:${y+p/2-hz/2}px;width:${hz}px;height:${hz}px;--v:${p*.9}px">${bfUse(it.t)}</i>`});
    if(S.markerIn==='ctr'&&!G.over){const fw=BF.tw-R.gr-20;if(fw>=96)h+=`<div class="bf-sunlbl" style="left:${R.gr+10+fw/2}px;top:${R.cy}px;width:${Math.min(fw,170)}px">☀ First taker: −1, leads next round</div>`}}
  BF.chT=BF.tw-R.gr>=136;if(S.chips&&(BF.rvp.hidden||BF.chT))h+=bfChipsHTML(S,`left:${R.gr+10}px;top:14px`);
  return h}
function bfBoardHTML(S,p,hp){const pi=p.i,live=!BF.busy;const sel=live&&hp&&hp.i===pi&&G.phase==='offer'?UI.sel:null;const ok={};
  if(sel)for(const m of movesFor(sel)){try{ok[m.line]={m,X:phNow(m,pi)}}catch(e){ok[m.line]={m,X:null}}}
  let rec=-1;if(sel&&UI.coach&&G.jy){try{const ms=movesFor(sel);if(ms.length>1){const a=bfAdvice(hp);if(a&&a.act==='take'&&a.src===sel.src&&a.c===sel.c&&(!!a.j)===(!!sel.j)&&ms.some(m=>m.line===a.line))rec=a.line}}catch(e){}}
  const wq=live&&hp&&hp.i===pi&&G.phase==='wall'&&G.wt&&G.wt.q&&G.wt.q.p===pi?G.wt.q:null;let h='';const rdy={};if(!S.ex.gray&&S.phase==='offer'){const w=p.wall.map(r=>r.slice());for(let r=0;r<5;r++){const L=p.lines[r];if(L.length!==cap(r))continue;const lc=lineColour(L);if(lc<0)continue;const c=WALLCOL(lc,r);if(w[r][c]>=0)continue;rdy[r]=adjPts2(w,r,c);w[r][c]=lc}}
  for(let r=0;r<5;r++){const o=ok[r],X=o&&o.X;let rk='';
    for(let col=0;col<5;col++){const k=4-col;if(k>=cap(r)){rk+='<b class="bf-c no"></b>';continue}const key=`l${pi}_${r}_${k}`;const t=p.lines[r][k];let inner='';
      if(t!=null)inner=bfTile(t,key);else if(X){const g=X.pv.ghost.find(g=>g.sl===key);if(g)inner=bfTile(g.k,null,'gh')}rk+=`<b class="bf-c" data-s="${key}">${inner}</b>`}
    const badge=(rec===r?'<span class="bf-bd rec">best</span>':'')+(X&&X.tp?`<span class="bf-bd ${X.net<0?'bad':'good'}${rec===r?' r2':''}">${X.net<0?'−'+(-X.net):'+'+X.net}</span>`:'');
    const badge2=sel&&!o?'<span class="bf-bd bad">✗</span>':'';
    const tc2=X&&!X.pv.full&&!S.ex.gray&&sel.c<NC?WALLCOL(sel.c,r):-1;const tc=X&&X.pv.full&&!S.ex.gray?(()=>{const c0=sel.c<NC?sel.c:lineColour(p.lines[r]);return c0>=0?WALLCOL(c0,r):-1})():-1;
    const blk=sel&&!o?phReason(p,r,sel.c):'';const clashC=blk.startsWith('wall')&&sel.c<NC?WALLCOL(sel.c,r):-1;
    let wl='';for(let c=0;c<5;c++){const key=`w${pi}_${r}_${c}`;const v=p.wall[r][c];let inner=v>=0?bfTile(v<5?v:PRISM,key):S.ex.gray?(printAt(r,c)>=0?`<i class="pr">${bfUse(printAt(r,c))}</i>`:''):`<i class="pr">${bfUse(WALLC(r,c))}</i>`;let cls='';
      if(c===tc&&v<0){cls=' tgt';if(!X.tp)inner+=`<em>+${X.pv.pts}</em>`}
      else if(c===tc2&&v<0){cls=' tgt2';}
      else if(v<0&&!S.ex.gray&&p.lines[r].length===cap(r)&&lineColour(p.lines[r])>=0&&WALLCOL(lineColour(p.lines[r]),r)===c){cls=' ready';inner=bfTile(lineColour(p.lines[r]),null,'gh')+(rdy[r]!=null?`<em class="soon on" title="Rack ${r+1} is full: this tile scores +${rdy[r]} at round end">+${rdy[r]}</em>`:'')}
      if(S.ex.gray?(blk.startsWith('wall')&&v>=0&&(v<5?v:v-10)===sel.c):c===clashC)cls=' clash';
      if(wq&&wq.r===r&&wq.cells.includes(c)){cls=' pick';const dbl=UI.dbl&&validMoves(hp.i).some(m=>m.r===r&&m.c===c&&m.x2);inner+=`<em>+${(dbl?2:1)*adjPts2(p.wall,r,c)}</em><i class="bf-hit" aria-hidden="true"></i>`}
      if(printAt(r,c)>=0){cls+=' pt';if(G.ex.glass==='x2')inner+='<span class="bf-x2">×2</span>'}
      wl+=`<b class="bf-c${cls}" data-s="${key}"${cls.includes(' pick')?` data-bfcell="${r},${c}" role="button" aria-label="Row ${r+1}, column ${c+1}"`:''}>${inner}</b>`}
    h+=`<div class="bf-row${sel?(o?' ok':' dim'):''}${blk.startsWith('holds')?' rclash':''}${wq&&wq.r===r?' wq':''}" data-bfrow="${r}"${o?` role="button" aria-label="Rack ${r+1}"`:''}><div class="bf-rack">${badge}${badge2}${rk}</div><i class="bf-ar"><b class="bf-rn" aria-hidden="true">${r+1}</b></i><div class="bf-wall">${wl}</div></div>`}
  let fl=p.sp!=null?`<b class="bf-c bf-sp" data-s="sp${pi}">${p.sp>=0?bfTile(p.sp,'sp'+pi):'<span>0</span>'}</b>`:'';for(let k=0;k<7;k++){const key=`x${pi}_${k}`;const t=p.floor[k];fl+=`<b class="bf-c" data-s="${key}">${t!=null?bfTile(t,key,t===SUN?'':'cr'):`<span>${String(floorAt(k)*rl('floorx',1)).replace('-','−')}</span>`}</b>`}
  let fb=p.floor.length&&!sel?`<span class="bf-bd bad fbd">${String(floorPenalty(Math.min(7,p.floor.length),P(p.i),p.floor.includes(SUN))).replace('-','−')}</span>`:'';if(rec===5)fb+='<span class="bf-bd rec fbr">best</span>';if(sel){const m5=movesFor(sel).find(m=>m.line===5);if(m5){try{const pv=preview(m5,pi);fb=`<span class="bf-bd bad fbd">${String(pv.pen).replace('-','−')}</span>`}catch(e){}}}
  h+=`<div class="bf-floor${sel?' ok':''}" data-bfrow="5"${sel?' role="button" aria-label="Floor: break them"':''}><div class="bf-fl">${fl}</div>${BFPLATE.u?`<img class="bf-bowl" src="${BFPLATE.u}" alt="" aria-hidden="true">`:''}<span class="bf-fll"${p.sp!=null?' style="display:none"':''}>Floor</span>${fb}</div>`;return h}
// what each score will be after this round's tiling and breakage, so the round end is never a surprise
function bfProj(S,p){let pts=0;if(!S.ex.gray){const w=p.wall.map(r=>r.slice());for(let r=0;r<5;r++){const L=p.lines[r];if(L.length!==cap(r))continue;const lc=lineColour(L);if(lc<0)continue;const c=WALLCOL(lc,r);if(w[r][c]>=0)continue;pts+=adjPts2(w,r,c);w[r][c]=lc}}
  const sun=p.floor.includes(SUN);return Math.max(0,p.score+pts+floorPenalty(Math.min(7,p.floor.length),P(p.i),sun))+(sun?rl('sunpay',0):0)+(p.floor.length?0:rl('clean',0)*(G.over?0:1))}
function bfTopHTML(S){const s=BF.busy?BF.actor:sideToAct();
  return `<button class="bf-ib" data-bf="menu" aria-label="Menu">${IC('menu')}</button><div class="bf-chips">${S.pl.map(p=>`<button class="bf-chip${p.i===s?' cur':''}${p.chip!=null?' hm':''}" data-bfchip="${p.i}" style="--pc:${PCOL[p.i]}" aria-label="${esc(p.nm)}: ${p.score} points${S.markerIn===p.i?', has the Sun token: goes first next round':''}">${(()=>{const pc=!isYou(p.i)&&typeof sgPicOf==='function'&&sgPicOf(p.nm);return pc?`<i class="pic" style="background-image:url(media/${pc})"></i>`:'<i></i>'})()}<b>${isYou(p.i)?'You':S.pl.length>=4?'':esc(p.nm)}</b>${S.markerIn===p.i?`<em title="Sun token: goes first next round">${bfSun()}</em>`:''}${p.chip!=null?`<i class="bf-chm">${bfUse(p.chip)}</i>`:''}<span class="bf-sc" data-bfsc="${p.i}">${p.score}</span></button>`).join('')}</div>${G.fg?FSTG.chip():''}<span class="bf-sack" title="Tiles left in the clay sack" aria-label="${G.bag.length} tiles left in the sack"><i class="sg-back" aria-hidden="true"></i><b>${G.bag.length}</b></span><button class="bf-ib" data-gx="rulesd" aria-label="How to play">${IC('rules')}</button>`}
function bfWinLine(){if(!G.over)return '';const w=G.over.win.map(i=>P(i));const sc=G.over.scores.map(s=>s.s.total);const you=w.some(p=>isYou(p.i));
  return (you?(w.length>1?'You share the win':'You win'):w.map(p=>p.nm).join(' & ')+(w.length>1?' share it':' wins'))+' '+sc.slice(0,2).join(' to ')+'!'}
function bfHintHTML(S,hp){let say='',chip='',tg='',thk='';const live=!BF.busy;
  if(!live)say=BF.say||'';
  else if(G.over)say=bfWinLine();
  else if(hp&&G.phase==='wall'){const x2=validMoves(hp.i).find(m=>m.x2);{const q=G.wt&&G.wt.q,lc=q?lineColour(hp.lines[q.r]):-1,w=lc>=0?TNAME[lc].toLowerCase():'prism';say=x2?`Tap the space for your ${w} tile`:`Tap a glowing space for your ${w} tile`}if(x2)tg=`<button class="bf-pz bf-dbl${UI.dbl?' on':''}" data-gxh-avoid data-bf="dbl" aria-pressed="${!!UI.dbl}" aria-label="Use your one doubling chip">${bfUse(chipCol(hp,x2.r,x2.c))}${UI.dbl?'×2 ✓':'Use ×2'}</button>`}
  else if(hp&&G.go&&G.go.t==='share')say=`Send ${TNAME[shareMoves(G)[0].c].toLowerCase()}: tap a glowing kiln`;
  else if(hp&&G.go&&G.go.t==='mix')say='Place the next tile';
  else if(hp&&UI.sel){const a=UI.sel.src<0?G.ctr:G.fac[UI.sel.src]||[];const n=kindOf(G,UI.sel.src)==='mix'?1:a.filter(t=>t===UI.sel.c||(t===PRISM&&UI.sel.j)).length;chip=`<span class="bf-n">${bfUse(UI.sel.c)}<b>×${n}</b></span>`;say=movesFor(UI.sel).every(m=>m.line===5)?(hp.floor&&hp.floor.length>=7?'Floor full: tap Floor to discard':'No room: tap Floor'):'Tap a glowing rack';
    const nj=a.filter(t=>t===PRISM).length;if(UI.sel.c<NC&&nj)tg=`<button class="bf-pz${UI.sel.j?' on':''}" data-gxh-avoid data-bf="prism" aria-pressed="${!!UI.sel.j}" aria-label="Also take the prism tiles">${bfUse(PRISM)}${UI.sel.j?'✓':'✗'}</button>`}
  else if(hp){const allBad=!legalTakes(G,hp.i).some(m=>m.line<5);/* asks the rules, not the drawing */say=(G.pl.filter(q=>q.human).length>1&&!NET.on?hp.nm+': ':'')+(allBad?'No rack fits. Tap a tile: it goes to the floor':'Your turn: tap a colour');}
  else{const s=sideToAct();say=s>=0?(NET.on&&P(s).human?'Waiting for '+P(s).nm+'…':P(s).nm+' is choosing…'):'';if(s>=0&&!P(s).human)thk=' thk'}
  let fgl='';if(live&&hp&&G.fg){fgl=FSTG.line(hp);say=fgl||say}
  let flb='';if(live&&hp&&UI.sel&&!UI.toolm){const m5=movesFor(UI.sel).find(m=>m.line===5);if(m5){let q='';try{q=' '+String(preview(m5,hp.i).pen).replace('-','−')}catch(e){}flb=`<button type="button" class="bf-flb" data-gxh-avoid data-bfrow="5" aria-label="Floor: break them">Floor${q}</button>`}}
  if(UI.toolm&&BF.tip){say=BF.tip;chip='';tg=''}
  const did=G.over?'':BF.tip&&!UI.toolm?BF.tip:live&&!fgl&&BF.did&&BF.did.length?BF.did.join(' '):'';   // the small line above: a word of help, or what the rival did; the line itself always says what to do now
  if(live&&hp&&G.fg)flb+=FSTG.undoBtn();
  return `<span class="bf-sayw">${did?`<small class="bf-did${BF.tip?' help':''}">${esc(did)}</small>`:''}<span class="bf-say${thk}">${chip}<span>${esc(say)}</span></span></span>${tg}${flb}${!G.over&&typeof jyChip==='function'?jyChip(S,live&&hp):''}${live&&hp&&!G.over&&!UI.tut?`<span class="bf-bw" data-gxh-avoid><button class="bf-ib bf-bulb gxh-bulb" id="bulbbtn" data-help type="button" aria-label="Hint: what should I do?"></button></span>`:''}${live&&G.over&&BF.resHide&&!UI.tut?`<button class="bf-b" data-gxh-avoid data-bf="res">Result</button>`:''}`}
// the end card: where the points came from, one line on what decided it, one thing to try (the lines and buttons live in journey-ui.js)
const bfCat=()=>{const B=bonusOf(null),e=k=>G.pl.some(p=>p.tool)?'':' (+'+B[k]+' each)';/* a tool changes what they pay for its owner */return [['place','Wall tiles'],['rows','Full rows'+e('row')],['cols','Full columns'+e('col')],['colours','Whole colours'+e('colour')],['extra','Rule of this game'],['order','Orders'],['floor','Floor']].filter(([k])=>k!=='extra'&&k!=='order'||(k==='extra'?G.rule&&(G.rule.pat||G.rule.sunpay||G.rule.clean):G.pl.some(p=>p.order)))};
function bfResHTML(L,you){const w=jyWhy(L,you);const ord=L.slice().sort((x,y)=>(isYou(y.p)?1:0)-(isYou(x.p)?1:0)||x.p-y.p);const n=ord.length;
  const name=r=>isYou(r.p)?'You':esc(P(r.p).nm);const cell=(r,k)=>{const v=r.s[k];if(k==='floor')return `<span class="r">${v?String(v).replace('-','−'):'0'}</span>`;return `<span class="g">${v?'+'+v:'0'}</span>`};
  return `<div class="bf-card bf-res" role="dialog" aria-label="Result"><div class="bf-rt">${IC('trophy')}<b>${esc(you?(G.over.win.length>1?'You share the win!':'You win!'):G.winner+(G.over.win.length>1?' share the win':' wins'))}</b></div>${jyAfter(you)}
    <div class="bf-rs" style="--n:${n}"><div class="bf-rs-h"><span></span>${ord.map(r=>`<b style="--pc:${PCOL[r.p]}"><i></i>${name(r)}</b>`).join('')}</div>
    ${bfCat().map(([k,lab])=>`<div class="bf-rs-r"><span>${lab}${G.fg?FSTG.rowWhy(k):''}</span>${ord.map(r=>cell(r,k)).join('')}</div>`).join('')}
    <div class="bf-rs-r bf-rs-t"><span>Total</span>${ord.map(r=>`<b class="t">${r.s.total}</b>`).join('')}</div></div>
    ${w.why?`<p class="bf-rs-why">${esc(w.why)}</p><p class="bf-rs-tip">${esc(w.tip)}</p>`:''}
    ${jyButtons(you)}</div>`}
function bfOvHTML(){if(!G)return '';
  if(BF.boss&&typeof jyRules==='function')return jyRules();
  if(BF.busy)return '';
  if(BF.menu){const nh=!human();const b=(ic,lab,attr)=>`<button class="bf-mi" ${attr}>${IC(ic)}<span>${lab}</span></button>`;
    return `<div class="bf-card bf-menu" role="dialog" aria-label="Menu">${b('rules','How to play','data-gx="rulesd"')}${typeof tutBtn==='function'?tutBtn('bf-mi',false):''}${b(SND.on?'snd':'mute','Sound: '+(SND.on?'on':'off'),'data-a="snd"')}${b(SND.music?'music':'nomusic','Music: '+(SND.music?'on':'off'),'data-a="mus"')}${b('music','Choose songs','data-a="musicpick"')}${b('speed','Speed: '+({0.5:'slow',1:'normal',3:'fast'}[UI.speed]||'normal'),'data-a="speed"')}${nh?b(UI.pause?'play':'pause',UI.pause?'Resume':'Pause','data-a="pause"'):''}${b('log','Every move','data-gx="logd"')}${b('tiles','Boxes and cards','data-a="boxes"')}${b('tiles','Tile list','data-gx="refd"')}${G&&G.jy?b('new','Back to the palace','data-jy="map"'):''}${b('new','New game','data-a="new"')}${typeof GXH!=='undefined'?GXH.settingsHTML({rowClass:'bf-set',btnClass:'bf-mi'}):''}</div>`}
  if(BF.peek!=null&&P(BF.peek)){const p=P(BF.peek);return `<div class="bf-card bf-peek" role="dialog" aria-label="${esc(p.nm)}'s board"><div class="bf-ph" style="--pc:${PCOL[p.i]}">${(()=>{const pc=!isYou(p.i)&&typeof sgPicOf==='function'&&sgPicOf(p.nm);return pc?`<i class="pic" style="background-image:url(media/${pc})"></i>`:'<i></i>'})()}<b>${isYou(p.i)?'You':esc(p.nm)}</b><span>${p.score}</span>${G.markerIn===p.i?`<em>${bfSun()}</em>`:''}<button class="bf-ib" data-bf="close" aria-label="Close">✕</button></div>${phBoardSVG(p)}${phBonus(p)?`<div class="bf-pn">End bonus so far +${phBonus(p)}</div>`:''}</div>`}
  if(G.over&&!BF.resHide&&!UI.tut){const L=G.over.scores;const you=G.over.win.some(i=>isYou(i));
    return bfResHTML(L,you)}
  return ''}
function bfDraw(o){o=o||{};if(!BF.on)return;bfEnsure();if(!G||!BF.disp){BF.root.classList.add('empty');BF.top.innerHTML='';BF.tbl.innerHTML='';BF.me.innerHTML='';BF.hint.innerHTML='';BF.ov.hidden=true;bfFinger(null);return}
  BF.root.classList.remove('empty');if(!BF.busy)BF.root.classList.remove('tapfx');bfSizes();const S=BF.disp,live=!BF.busy,hp=live?me():null;const f=bfFocus();const fp=S.pl[f]||S.pl[0];
  BF.top.innerHTML=bfTopHTML(S);BF.tbl.innerHTML=bfTableHTML(S,hp,o);if(BF.banOn)BF.tbl.appendChild(BF.banOn);/* R5: a redraw keeps the round banner on top */if(BF.rv&&BF.busy)bfRival();BF.hint.innerHTML=bfHintHTML(S,hp);BF.me.innerHTML=bfBoardHTML(S,fp,hp);try{bfRivDraw()}catch(e){}
  BF.me.style.setProperty('--pc',PCOL[fp.i]);BF.me.classList.toggle('turn',!!hp);BF.me.classList.toggle('glass',!!G.ex.glass);
  const ov=bfOvHTML();BF.ov.innerHTML=ov;BF.ov.hidden=!ov;
  if(live)bfGuide(hp);if(typeof hlpAfter==='function')hlpAfter();
  if(!o._re&&BF.tbl){const w=BF.tbl.clientWidth,h=BF.tbl.clientHeight;if(w&&(Math.abs(w-BF.tw)>4||Math.abs(h-BF.th)>4))bfDraw(Object.assign({},o,{_re:1,deal:false}))}}   // W466: the side panel filled in after the table was measured: lay the kilns out again
// ---------- the ghost finger: first move of the guided game, the bulb, or after a long pause ----------
function bfAdvice(hp){const k=G.logN+':'+G.phase+':'+hp.i;if(BF.advK===k)return BF.adv;BF.advK=k;BF.adv=null;if(isClient())return null;try{const a=adviceFor(hp.i);BF.adv=a?a.m:null}catch(e){}return BF.adv}
function bfFingerTarget(hp){const m=bfAdvice(hp);
  if(G.phase==='wall'){const q=G.wt&&G.wt.q;if(!q)return null;if(!m||m.act!=='wall')return null;const c=m.c;return bfSlot(`w${hp.i}_${q.r}_${c}`)}
  if(!UI.sel){if(!m||m.act!=='take')return null;const a=m.src<0?G.ctr:G.fac[m.src];const k=a.findIndex(t=>t===m.c||(m.c===PRISM&&t===PRISM));return k<0?null:bfEl((m.src<0?'c':'f'+m.src)+'_'+k)}
  const ms=movesFor(UI.sel);let line=null;if(m&&m.act==='take'&&UI.sel.src===m.src&&UI.sel.c===m.c&&ms.some(x=>x.line===m.line))line=m.line;
  if(line==null)return null;return line<5?bfQ(`[data-bfrow="${line}"] .bf-rack`):bfQ('.bf-fl')}
function bfFinger(el){const f=bfQ('.bf-fing');if(!f)return;const r=bfR(el);if(!r){f.hidden=true;return}f.hidden=false;const s=Math.max(.8,Math.min(1.2,BF.cs/34));
  f.style.width=48*s+'px';f.style.height=56*s+'px';f.style.left=(r.left+r.width/2-18*s)+'px';f.style.top=(r.top+r.height/2-4*s)+'px'}
function bfGuide(hp){clearTimeout(BF.idleT);if(G&&G.go&&G.go.t==='share')hp=null;   // a share is pending: no finger, no idle nudge
  const guided=UI.coach&&!BF.seen.took&&hp&&G.phase==='offer'&&!G.over&&!UI.tut&&(typeof GXH==='undefined'||!GXH.enabled());
  if(hp&&!G.over&&(guided||BF.fingerOn))bfFinger(bfFingerTarget(hp));else bfFinger(null);
  if(hp&&!G.over&&!BF.fingerOn&&!guided)BF.idleT=setTimeout(()=>{if(!BF.busy&&me()){BF.fingerOn=true;bfDraw()}},G&&G.fg?8000:UI.coach?9000:16000);
  if(hp&&G.phase==='offer'&&!G.over){try{if(!UI.tut&&phLast()&&BF.lastWarn!==G.round){BF.lastWarn=G.round;rvTip(rl('rounds',0)||lateEnd()&&G.round>=LASTR?'Last round! Then we count.':rl('endcol',0)?'Last round! A wall column will be full.':'Last round! A wall row will be full.')}}catch(e){}
     const nt=bfNewTip();if(nt)bfTip(nt);else if(G.markerIn==='ctr')bfTip('sun');else if(BF.seen.took&&BF.tbl&&BF.tbl.querySelector('.nofit'))bfTip('nofit')}
  if(hp&&G.phase==='wall'&&!G.over&&validMoves(hp.i).some(m=>m.x2))bfTip('b_chip')}
// ---------- input: everything is a tap on the thing itself ----------
// stray taps: the menu and the board pop-ups ignore a tap that is probably meant for the board. While a tile is picked the tap only puts it back;
// right after a take, a rack tap or a tutorial bubble tap (0.9 s) it does nothing; in the guided game they stay shut (Skip tutorial is the way out)
function bfStray(){if(typeof tutOn==='function'&&tutOn())return true;if(UI.sel){UI.sel=null;UI.tgt=null;UI.adv=null;try{upd()}catch(e){}return true}
  return Date.now()-(BF.tAct||0)<900}
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('.bf-table [data-k],[data-bfrow],.gxt-bub'))BF.tAct=Date.now()},true);
function bfShake(el){if(!el)return;el.classList.remove('no');void el.offsetWidth;el.classList.add('no')}
// no rack can take that colour: one tap sends it straight to the floor (a short line says so)
function bfNoRoom(){if(UI.tut||!UI.sel||G.phase!=='offer'||BF.busy)return;const ms=movesFor(UI.sel);if(!ms.length||!ms.every(m=>m.line===5))return;
  go(ms[0])}
function bfClick(e){if(BF.dragEnd&&Date.now()-BF.dragEnd<450&&!e.__bfdrag)return;const t=e.target;if(t.closest('[data-help]'))return;if(window.__hlpDown&&Date.now()-window.__hlpDown<700){window.__hlpDown=0;return}const a=t.closest('[data-bf]');if(a){e.preventDefault();return bfAct(a.dataset.bf)}if(t.closest('[data-jy]'))return;
  if(t.closest('[data-a],[data-gx],[data-ui]')){if(BF.menu){BF.menu=false;setTimeout(()=>{if(!BF.busy)bfDraw()},0)}return}
  if(BF.busy){bfSpeedUp();BF.root.classList.toggle('tapfx');return}   // W466: a tap during the rival's move speeds it up (and shows it: the line gets a fast-forward mark)
  {const wx=typeof rvWhyX==='function'&&!UI.tut?rvWhyX(t):'';if(wx){rvTip(wx);if(t.closest('.bf-bd'))return}}
  if(BF.menu||BF.peek!=null||BF.boss){BF.menu=false;BF.peek=null;BF.boss=false;bfDraw();return}
  if(t.closest('.bf-ov')){if(G&&G.over){BF.resHide=true;bfDraw()}return}
  {const km=t.closest('.bf-km');if(km){const onTile=e.clientX!=null&&[...BF.root.querySelectorAll('.bf-table [data-k]:not(.hid)')].some(el=>{const r=bfR(el);return !!r&&e.clientX>=r.left&&e.clientX<=r.left+r.width&&e.clientY>=r.top&&e.clientY<=r.top+r.height});if(!onTile){rvTip(KMARK[km.dataset.km].t);return}}}
  {const bk=t.closest('.bf-k.shut');if(bk&&G&&G.phase==='offer'&&!G.go){rvTip(KMARK.big.t);return}}
  const chip=t.closest('[data-bfchip]');if(chip){if(bfStray())return;BF.peek=+chip.dataset.bfchip;sfx('click');bfDraw();return}
  if(!G||G.over)return;const hp=me();if(!hp){bfShake(BF.hint);return}if(G.fg&&FSTG.touch(t))return;BF.fingerOn=false;   // W466: not your turn: the line nudges ("Tamsin is choosing")
  if(G.phase==='wall'){let c=t.closest('[data-bfcell]');if(e.clientX!=null&&(c||t.closest('.bf-me'))){let bd=30;for(const el of BF.root.querySelectorAll('[data-bfcell]')){const r=el.getBoundingClientRect();const d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bd){bd=d;c=el}}}if(c){const [r,cc]=c.dataset.bfcell.split(',').map(Number);const ms=validMoves(hp.i).filter(m=>m.r===r&&m.c===cc);const m=(UI.dbl&&ms.find(q=>q.x2))||ms.find(q=>!q.x2);UI.dbl=false;if(m)return go(m)}sfx('bad');BF.fingerOn=true;bfDraw();return}
  if(G.phase!=='offer')return;
  if(G.go&&G.go.t==='share'){const sm=shareMoves(G),sc=t.closest('[data-bfsrc]'),hit=sc&&sm.find(q=>q.to===+sc.dataset.bfsrc);if(hit)return go(hit);sfx('bad');bfShake(BF.hint);return}   // a share: only the two glowing kilns take it
  if(typeof jyToolTap==='function'&&jyToolTap(t,hp))return;
  let tile=t.closest('[data-k]');
  if(tile&&e.clientX!=null&&tile.closest('.bf-table')){let bd=1e9;for(const el of BF.tbl.querySelectorAll('[data-k]:not(.hid)')){const r=bfR(el);if(!r)continue;const d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bd){bd=d;tile=el}}}   // F1: 44px hit boxes overlap on small kilns: the tile drawn nearest the tap wins
  if(!tile&&e.clientX!=null){const sc=t.closest('[data-bfsrc]');if(sc){const i=+sc.dataset.bfsrc;let best=null,bd=1e9,tw=0;// a tap anywhere on a kiln (or near a middle tile) takes the nearest tile
      for(const el of BF.tbl.querySelectorAll(`[data-k^="${i<0?'c_':'f'+i+'_'}"]`)){const r=el.getBoundingClientRect();const d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bd){bd=d;best=el;tw=r.width}}
      if(best&&(i>=0||bd<tw*1.7))tile=best}}
  if(!tile&&e.clientX!=null&&t.closest('.bf-table')){let bd=1e9,best=null;for(const el of BF.tbl.querySelectorAll('[data-k]:not(.hid)')){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)continue;const v=bfR(el);const d=Math.hypot(v.left+v.width/2-e.clientX,v.top+v.height/2-e.clientY);if(d<bd){bd=d;best=el}}if(best)tile=best}   // F1: a tap inside a tile's 44px box (outside its drawing) still takes it
  const k=tile&&tile.dataset.k;
  if(k&&(k[0]==='f'||k[0]==='c')&&k!=='sun'){const s=slotSel(k);if(s){if(s.c<NC){const ar=s.src<0?G.ctr:G.fac[s.src];if(ar.includes(PRISM))s.j=UI.sel&&UI.sel.src===s.src&&UI.sel.c===s.c?UI.sel.j:1}
      if(UI.sel&&UI.sel.src===s.src&&UI.sel.c===s.c){UI.sel=null;UI.tgt=null;UI.adv=null;sfx('click');upd();return}UI.sel=null;pickSel(s);bfNoRoom();return}}
  const src=t.closest('[data-bfsrc]');if(src){const i=+src.dataset.bfsrc;const ar=i<0?G.ctr:G.fac[i];if(ar&&ar.length){const ks=[...new Set(ar)].filter(c=>c<NC);
      if(ks.length===1&&!(UI.sel&&UI.sel.src===i)){UI.sel=null;return pickSel({src:i,c:ks[0],j:ar.includes(PRISM)?1:0})}if(!ks.length&&!(UI.sel&&UI.sel.src===i)){UI.sel=null;return pickSel({src:i,c:PRISM,j:1})}}
    if(UI.sel&&UI.sel.src===i)return;}
  const row=t.closest('[data-bfrow]');if(row){const r=+row.dataset.bfrow;if(!UI.sel){sfx('bad');BF.fingerOn=true;bfDraw();return}const m=movesFor(UI.sel).find(m=>m.line===r);if(m)return go(m);sfx('bad');bfShake(row);if(r<5){const why=phReason(hp,r,UI.sel.c);bfPop(why==='full'?'Rack is full':why.startsWith('holds')?'Rack holds another colour':'Wall row has it',bfR(row),'bad')}return}
  if(UI.sel){UI.sel=null;UI.tgt=null;UI.adv=null;upd()}}
function bfAct(a){switch(a){
  case 'menu':if(!BF.menu&&bfStray())return;BF.menu=!BF.menu;BF.peek=null;sfx('click');bfDraw();return;
  case 'boss':BF.boss=!BF.boss;BF.menu=false;BF.peek=null;sfx('click');bfDraw();return;
  case 'close':BF.menu=false;BF.peek=null;BF.boss=false;if(G&&G.over)BF.resHide=true;bfDraw();return;
  case 'res':BF.resHide=false;bfDraw();return;
  case 'hint':if(isClient()&&G.phase==='offer'){advise()}BF.fingerOn=true;sfx('select');bfDraw();try{const hp=me();if(hp&&!isClient()&&!bfAdvice(hp)){BF.tip='No clear best move: your call';bfHintSet();clearTimeout(BF.tipT);BF.tipT=setTimeout(()=>{BF.tip=null;bfHintSet()},bfReadMs(BF.tip))}}catch(e){}return;
  case 'prism':uiAct('prism');return;
  case 'dbl':UI.dbl=!UI.dbl;sfx('click');bfDraw();return;
  case 'lvup':{const up=bfLvUp();if(!up)return;UI.setup.np=G.np;UI.setup.seats=G.pl.map(p=>p.human?'human':'ai');UI.setup.lv=UI.setup.lv.map(()=>up.k);BF.resHide=false;sfx('click');beginGame();UI.modal=null;refresh();try{schedule()}catch(e){}return}}}
// the difficulty ladder: after a win against the computer (not story mode), offer the next level
function bfLvUp(){if(!G||!G.over||G.jy||G.sur||NET.on||UI.tut)return null;const ai=G.pl.filter(p=>!p.human);if(!ai.length||ai.length!==G.np-1)return null;const L=['easy','normal','hard'],N=['Easy','Medium','Hard'];const k=Math.max(...ai.map(p=>L.indexOf(p.lv||'normal')));if(k<0||k>=2)return null;return {nm:ai[0].nm,from:N[k],to:N[k+1],k:L[k+1]}}
// ---------- wiring into the rest of the page ----------
function bfApply(){const on=bfWanted();const was=BF.on;BF.on=on;document.documentElement.classList.toggle('bf',on);if(on){bfEnsure();if(G&&!BF.busy){bfSync();BF.disp=bfClone(G)}bfDraw()}else if(was&&BF.root)BF.root.hidden=true;if(on&&BF.root)BF.root.hidden=false}
try{if(!localStorage.getItem('sgz_guided'))UI.setup.lv=UI.setup.lv.map(()=>'easy')}catch(e){}
BF.on=bfWanted();document.documentElement.classList.toggle('bf',BF.on);
{const _i3=init3D;init3D=function(){if(BF.on)return false;return _i3.apply(this,arguments)};
 const _pr=phRender;phRender=function(){if(BF.on)return bfRender();return _pr.apply(this,arguments)};
 const _pf=phFx;phFx=function(f){if(BF.on)return bfFx(f);return _pf.apply(this,arguments)};
 const _mp=renderMap2D;renderMap2D=function(){if(BF.on){const el=document.getElementById('map2d');if(el)el.hidden=true;return}return _mp.apply(this,arguments)};
 const _st=storyHtml;storyHtml=function(){if(!BF.on)return _st.apply(this,arguments);return `<div class="mbox story bf-story">${storyPic()}<p class="q"><b>Win with the most points when a wall row is full.</b></p><ul class="bf-aim"><li>Take every tile of one colour from a kiln.</li><li>Fill a rack: one tile moves to your wall and scores.</li><li>Touching tiles score more. Extra tiles cost points.</li></ul><div class="acts"><button class="btn go" data-ui="story-ok">Play ▶</button></div></div>`};
 const _to=toast;toast=function(t){if(!BF.on)return _to.apply(this,arguments)}}
function bfRender(){if(!BF.on)return;bfEnsure();document.documentElement.classList.toggle('sg-ingame',!!G&&!UI.modal&&!(window.GXST&&GXST.active&&GXST.active()));   // the floating Lessons pill sat on the floor row: in a normal game Lessons lives in the menu
  if(!G){BF.disp=null;bfDraw();return}const fresh=bfSync();
  if(BF.q.length&&!BF.busy&&!UI.modal){bfRun();return}
  if(!BF.busy){BF.disp=bfClone(G);bfDraw(fresh&&G.turn===0?{deal:true}:{})}}
function bfResize(){const was=BF.on;bfApply();if(was&&!BF.on&&G)render()}

// ---------- W466: drag the real tile onto a row (tap still works); legal rows glow; a vibrate tick when it snaps ----------
function bfTick(ms){try{if(navigator.vibrate)navigator.vibrate(ms||14)}catch(e){}}
function bfDragDown(e){if(UI.toolm)return;if(!BF.on||!G||G.over||G.phase!=='offer'||(G.go&&G.go.t==='share')||BF.menu||BF.peek!=null)return;const t=e.target.closest&&e.target.closest('.bf-table [data-k]');if(!t)return;const k=t.dataset.k;if(!k||!(k[0]==='f'||k[0]==='c')||k==='sun')return;
  if(!me())return;BF.dg={k,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,el:t};}
function bfDragMove(e){const d=BF.dg;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.on){if(Math.hypot(dx,dy)<12)return;d.on=true;const el=bfEl(d.k)||d.el;const s=slotSel(d.k);if(!s){BF.dg=null;return}
    if(!(UI.sel&&UI.sel.src===s.src&&UI.sel.c===s.c))bfClick({target:el,clientX:d.x,clientY:d.y,preventDefault(){},__bfdrag:1});
    if(!UI.sel){BF.dg=null;return}const a=UI.sel.src<0?G.ctr:G.fac[UI.sel.src]||[];const n=a.filter(t=>t===UI.sel.c||(t===PRISM&&UI.sel.j)).length;
    const g=document.createElement('div');g.className='bf-drag';g.innerHTML=`<i class="bf-t">${bfUse(UI.sel.c)}</i>${n>1?`<b>×${n}</b>`:''}`;g.style.setProperty('--cs',BF.cs+'px');BF.fl.appendChild(g);d.g=g;bfTick(8)}
  e.preventDefault();d.g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  const u=document.elementFromPoint(e.clientX,e.clientY);const row=u&&u.closest&&u.closest('[data-bfrow]');const r=row?+row.dataset.bfrow:null;
  if(r!==d.over){BF.root.querySelectorAll('.bf-dov').forEach(x=>x.classList.remove('bf-dov'));d.over=r;if(row){const ok=movesFor(UI.sel).some(m=>m.line===r);row.classList.add('bf-dov');row.classList.toggle('bf-dno',!ok);if(ok)bfTick(6)}}}
function bfDragUp(e){const d=BF.dg;if(!d||e.pointerId!==d.id)return;BF.dg=null;if(!d.on)return;BF.dragEnd=Date.now();if(d.g)d.g.remove();BF.root.querySelectorAll('.bf-dov').forEach(x=>x.classList.remove('bf-dov','bf-dno'));
  const u=document.elementFromPoint(e.clientX,e.clientY);const row=u&&u.closest&&u.closest('[data-bfrow]');if(row&&UI.sel)bfClick({target:row,clientX:e.clientX,clientY:e.clientY,preventDefault(){},__bfdrag:1})}
document.addEventListener('pointermove',bfDragMove,{passive:false});document.addEventListener('pointerup',bfDragUp);document.addEventListener('pointercancel',e=>{const d=BF.dg;if(d&&d.g)d.g.remove();BF.dg=null});
{const _g=go;go=function(m){const r=_g.apply(this,arguments);if(BF.on&&m&&(m.act==='take'||m.act==='wall'))bfTick(m.line===5?[10,40,10]:16);return r}}

// W466: the desktop side panel and the log say short sentences too (text-node level, so markup is untouched)
function sgShortDom(root){if(!root||typeof sgShortS!=='function')return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(tw.nextNode())ns.push(tw.currentNode);
  for(const n of ns){const t=n.nodeValue;if(!t||t.trim().split(/\s+/).length<=12)continue;const u=t.split(/(?<=[.!?…])(\s+)/).map(x=>/^\s+$/.test(x)?x:sgShortS(x)).join('');if(u!==t)n.nodeValue=u}}
{const _rd=renderDock;renderDock=function(){const r=_rd.apply(this,arguments);try{sgShortDom(document.querySelector('.gx-dock'))}catch(e){}return r};
 const _rp=renderPopups;renderPopups=function(){const r=_rp.apply(this,arguments);try{for(const id of ['logbody','plrd','refd'])sgShortDom(document.getElementById(id))}catch(e){}return r}}
// W466: never stuck: if events wait in the queue with nothing on screen to start them (e.g. a cover closed without a redraw), play them
setInterval(()=>{try{if(BF.on&&G&&!BF.busy&&BF.q.length&&!UI.modal)bfRun()}catch(e){}},400);
