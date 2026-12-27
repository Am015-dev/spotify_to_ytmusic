/* 3D is the normal look on the laptop, the phone keeps the flat table: the two cities facing each other across the war road.
   The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again, true gives it to the phone too.
   This little piece is all that every player loads: models/cities3d.js (three + pieces3d.js + cities3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  GXL3.start({ id: 'twin-thrones', on: DEFAULT_3D, src: 'models/cities3d.js?v=@V@' });
})();
