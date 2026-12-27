/* 3D is the normal look. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d.
   models/table3d.js (three + folk3d + room3d + table3d, joined by build.py) is fetched through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true, shown = function () { document.documentElement.classList.add('ready'); };
  FRO.boot();
  var back = function () { if (!FRT.view().flat) FRT.look(View2D); shown(); FRP.seats && FRP.G() && FRP.seats(); };
  var on = GXL3.start({ id: 'fireside-rings', on: DEFAULT_3D && !FRO.flat(), src: 'models/table3d.js?v=@V@', flat: back, ready: function () {
    var go = function () { if (!GXL3.may()) return back(); try { if (!FRT.look(function () { return window.FireTable3D(function () { GXL3.lost(); back(); }); })) return back(); } catch (e) { console.warn('3D table: ' + e.message); GXL3.lost(); return back(); }
      GXL3.run(back, function () { return FRT.busy(); }); FRP.G() ? FRP.seats() : FRT.view().people([FRO.game().who[0]], [0, 2]); shown(); };
    window.FireTable3D.ready.then(go, back); } });
  if (!on) shown(); else setTimeout(shown, 3500);
})();
