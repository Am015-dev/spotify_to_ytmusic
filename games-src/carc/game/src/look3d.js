/* 3D is the normal look: the valley as real country in 3D. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/land3d.js (country3d.js + land3d.js, joined by build.py; three.js is in the page already) is fetched through GXL3. */
(function () { 'use strict';
  if (typeof THREE === 'undefined') return;
  var DEFAULT_3D = true;
  GXL3.start({ id: 'rampart-and-vine', on: DEFAULT_3D, src: 'models/land3d.js?v=@V@' });
})();
