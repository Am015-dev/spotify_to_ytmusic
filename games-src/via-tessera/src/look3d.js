/* 3D is the normal look: the map in relief. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/map3d.js (three + relief3d.js + map3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'via-tessera', on: DEFAULT_3D, src: 'models/map3d.js?v=@V@' });
})();
