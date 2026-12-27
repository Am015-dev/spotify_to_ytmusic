/* 3D is the normal look: my landscape as a piece of country. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/valley3d.js (three + country3d.js + valley3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'wildmark', on: DEFAULT_3D, src: 'models/valley3d.js?v=@V@' });
})();
