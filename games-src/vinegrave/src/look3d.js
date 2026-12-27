/* 3D is the normal look on the laptop only: the island and the climb. DEFAULT_3D: 'laptop', true = phone too, false = only behind ?look=3d.
   The shared decision and all ways out stand in shell/gx-look3d.js. This little piece is all that every player loads:
   models/island3d.js (three + places3d.js + island3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  GXL3.start({ id: 'vinegrave', on: DEFAULT_3D, src: 'models/island3d.js?v=@V@' });
})();
