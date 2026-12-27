/* 3D is the normal look on the laptop, the phone keeps the flat table: my reserve as three terraces of one landscape, the feeder as a little tower.
   The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again, true gives it to the phone too.
   This little piece is all that every player loads: models/look3d.js (three + sprite3d.js + reserve3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  GXL3.start({ id: 'perch-and-plume', on: DEFAULT_3D, src: 'models/look3d.js?v=@V@' });
})();
