/* 3D is the normal look, phone and laptop: the gem tray and the shelf of finished jewels. The shared decision and all ways out stand in shell/gx-look3d.js;
   DEFAULT_3D = false makes it a trial behind ?look=3d again, 'laptop' keeps the phone flat. This little piece is all that every player loads:
   models/look3d.js (three + tray3d.js + case3d.js + map3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'onyx-atelier', on: DEFAULT_3D, src: 'models/look3d.js?v=@V@' });
})();
