/* 3D is the normal look: the belt restaurant as a room. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/belt3d.js (three + dishes3d.js + belt3d.js + map3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'kaiten-kitchen', on: DEFAULT_3D, src: 'models/belt3d.js?v=@V@' });
})();
