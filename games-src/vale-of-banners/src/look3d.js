/* 3D is the normal look: my estate as real land. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   Every player loads only these few lines; models/estate3d.js (three.js + estate3d.js, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true;
  GXL3.start({ id: 'vale-of-banners', on: DEFAULT_3D, src: 'models/estate3d.js?v=@V3@', ready: function () { if (window.UI && UI.redraw) UI.redraw(); } });
})();
