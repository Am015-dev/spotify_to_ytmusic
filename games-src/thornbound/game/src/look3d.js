/* 3D is the normal look: the kingdom as a landscape at dusk, on laptops (from 1000 px). The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/kingdom3d.js (three + realm3d.js + kingdom3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  GXL3.start({ id: 'thornbound', on: DEFAULT_3D, src: 'models/kingdom3d.js?v=@K3@' });
})();
