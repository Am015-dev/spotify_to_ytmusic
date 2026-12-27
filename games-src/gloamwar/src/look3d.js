/* 3D is the normal look on the laptop only: the war map as a relief and my battles. DEFAULT_3D: 'laptop', true = phone too, false = only behind ?look=3d.
   The shared decision and all ways out stand in shell/gx-look3d.js. This little piece is all that every player loads: models/war3d.js
   (three + relief3d.js + fight3d.js + war3d.js, joined by build.py) is fetched through GXL3. Today's board lies underneath all the time, so going back needs nothing. */
(function () { 'use strict';
  var DEFAULT_3D = 'laptop';
  if (window.PC && PC.on) GXL3.start({ id: 'gloamwar', on: DEFAULT_3D, src: 'models/war3d.js?v=@V@' });
})();
