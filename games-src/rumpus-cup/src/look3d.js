// look3d.js: the match on the lamp-lit table (film/lamp.js) is the normal look; this is Classic: the clay stage in 3D. The shared decision and all ways out stand in shell/gx-look3d.js; models/stage3d.js (three.js, clay, figures, stage) comes only when it says yes.
window.RCLook = (function () { 'use strict';
var DEFAULT_3D = @HAS3D@, drv = null;
function up() { try { drv = drv || RCStage3D(); RCMatch.look(drv); GXL3.run(down, function () { return RCMatch.busy; }); } catch (e) { GXL3.lost(); down(); } }
function down() { drv = null; RCMatch.look(RCFlat); }
function start(ask) { if (window.RC_LAMP) return RCMatch.look(RCLamp); if (!DEFAULT_3D) return; GXL3.start({ id: 'rumpus-cup', on: ask || !RCTitle.prefs.flat && !document.body.classList.contains('calm'), src: 'models/stage3d.js?v=@V@', ready: up }); }
return { start: start, set: function (b) { if (window.RC_LAMP) return; if (!b) RCMatch.look(RCFlat); else if (drv) RCMatch.look(drv); else start(true); }, calm: function () { this.set(!RCTitle.prefs.flat && !document.body.classList.contains('calm')); }, flat: function () { return !DEFAULT_3D || RCTitle.prefs.flat || GXL3.state === 'flat'; } };
})();
