/* 3D is the normal look: the valley as a little landscape. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/look3d.js (three + land3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'meadowfold', on: DEFAULT_3D, src: 'models/look3d.js?v=@V@' });
})();
