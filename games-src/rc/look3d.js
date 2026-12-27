/* On the laptop 3D is the normal look: the island as a real little island in the sea; the phone keeps the drawn island. The shared decision and all ways out stand in
   shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again, true gives it to the phone too.
   This little piece is all that every player loads: models/isle3d.js (three + land3d.js + isle3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  GXL3.start({ id: 'shipwreck-isle', on: DEFAULT_3D, src: 'models/isle3d.js?v=@V@' });
})();
