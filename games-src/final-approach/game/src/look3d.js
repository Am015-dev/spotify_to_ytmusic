/* 3D is the normal look: the landing seen through the cockpit windows (world3d.js, cockpit3d.js). The shared decision and all ways out stand in shell/gx-look3d.js;
   DEFAULT_3D = false makes it a trial behind ?look=3d again. This little piece is all that every player loads; models/cockpit3d.js is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'final-approach', on: DEFAULT_3D, src: 'models/cockpit3d.js?v=@V3@', ready: function () { if (G && UI.started) render(); } });
})();
