/* 3D is the normal look: my cauldron as a real pot at the fair. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/pot3d.js (three + fair3d.js + chips3d.js + pot3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'cauldron-fair', on: DEFAULT_3D, src: 'models/pot3d.js?v=@V@' });
})();
