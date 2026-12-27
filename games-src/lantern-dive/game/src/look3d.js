/* 3D is the normal look on the laptop only: the sea round the card table. DEFAULT_3D: 'laptop', true = phone too, false = only behind ?look=3d.
   The shared decision and all ways out stand in shell/gx-look3d.js. This little piece is all that every player loads: models/sea3d.js (three +
   seathings3d.js + sea3d.js, joined by build.py) is fetched through GXL3. The styles count only while html.sea3 is on, and that is only once the sea has been drawn. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop', H = document.documentElement;
  // the big-screen zoom (shell/gx-wide.js) counts the wooden table as content: with the sea the page looked empty, and grew and shrank in the middle of a trick
  if (!GXL3.start({ id: 'lantern-dive', on: DEFAULT_3D, src: 'models/sea3d.js?v=@SEA3V@', flat: function () { H.removeAttribute('data-gx-wide'); } })) return;
  H.setAttribute('data-gx-wide', 'off');
  var c = document.createElement('style'); c.textContent = '#bd>#sea3#sea3{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .5s}html.sea3 #bd>#sea3#sea3{opacity:1}#bd:has(#start:not([hidden]))>#sea3#sea3{display:none}' +
    'html.sea3 #bd>#tbl{visibility:hidden}html.sea3 #tpad{visibility:hidden!important}html.sea3 #lead.on{background:none}html.sea3 #lead.on>span:last-child{background:rgba(6,20,40,.86);color:#fff;border-radius:7px;padding:1px 8px}' +
    'html.sea3 .tslot:not(:has(.tc)){background:rgba(6,20,40,.28)}html.sea3 .tslot.turn:not(:has(.tc)){background:rgba(6,20,40,.8);box-shadow:0 0 0 3px rgba(6,20,40,.8)}@media (prefers-reduced-motion:reduce){#sea3{transition:none}}'; document.head.appendChild(c);
})();
