/* 3D is the normal look: the chart as a living sea. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/sea3d.js (craft3d.js + sea3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'tidewake', on: DEFAULT_3D, src: 'models/sea3d.js?v=@V@' });
})();
