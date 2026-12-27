/* 3D is the normal look: the bomb as a machine on the table. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/bomb3d.js (three.js is in the page already) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'short-fuse', on: DEFAULT_3D, src: 'models/bomb3d.js?v=@V@' });
})();
