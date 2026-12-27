/* 3D is the normal look: the dungeon as a place to look into. The shared decision and all ways out stand in shell/gx-look3d.js (window.GXL3, inlined by build.py just before this file);
   DEFAULT_3D = false makes it a trial behind ?look=3d again. This little piece is all that every player loads: models/dungeon3d.js (three + props3d.js + crew3d.js + crypt3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'wickdeep', on: DEFAULT_3D, src: 'models/dungeon3d.js?v=@V@' });
})();
