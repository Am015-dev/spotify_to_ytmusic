/* 3D is the normal look; the shared decision and all ways out stand in shell/gx-look3d.js. models/yard3d.js = three + yard3d.js (build.py), fetched only through GXL3. */
(function () { 'use strict';
  var DEFAULT_3D = true, asked = false, want = function () { return CCTable.U.set.look === '3d'; };
  function begin(force) { if (asked && GXL3.state !== 'idle' && GXL3.state !== 'flat') { if (GXL3.state === 'ready') CCBoard.use(true); return; } asked = true; GXL3.start({ id: 'clockwork-cadets', on: DEFAULT_3D, src: 'models/yard3d.js?v=@V@', ready: function () { if (want()) CCBoard.use(true); GXL3.run(function () { CCBoard.use(false); }, function () { return CC.busy(); }); } }); }
  if (CCTable.Q.get('look') === 'night') { window.CC3D = function () { CCBoard.use(true); }; var s = document.createElement('script'); s.src = 'models/night3d.js?v=@V@'; s.onload = CC3D; document.head.appendChild(s); return; }   /* the yard by night, src/night.js; without the switch nothing of it is fetched */
  window.CC3D = begin; if (want() || CCTable.Q.get('look') === 'flat') begin();
})();
