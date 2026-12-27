/* 3D is the normal look: the zoo map as a model. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/zoo3d.js (three + clay3d.js + zoo3d.js + place3d.js + valley3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'wildhaven', on: DEFAULT_3D, src: 'models/zoo3d.js?v=@V@' });
})();
