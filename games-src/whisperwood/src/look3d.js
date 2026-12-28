// look3d.js: 3D is the normal look. The shared decision and all ways out stand in shell/gx-look3d.js; models/wood3d.js (three.js + wood3d.js) is fetched only when it says yes.
(function () { 'use strict';
var DEFAULT_3D = true;
window.WWLook = { start: function (ask) { GXL3.start({ id: 'whisperwood', on: DEFAULT_3D && (ask || !WWTitle.prefs.flat), src: 'models/wood3d.js?v=@V@', ready: function () { try { WWBoard.useLook('3d'); GXL3.run(function () { WWBoard.useLook('flat'); }, function () { return false; }); } catch (e) { GXL3.lost(); WWBoard.useLook('flat'); } } }); } };
WWLook.start(false);
})();
