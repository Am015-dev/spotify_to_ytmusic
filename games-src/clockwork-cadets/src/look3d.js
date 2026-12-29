/* Settings > Look. New = the yard by night (src/night.js), the standard. Classic = the wooden yard (yard3d.js): chosen, or by itself where New cannot run or stays too slow. Drawn = flat.js: chosen, or where no 3D can start.
   Saved as '3d' (the standard of before, now New), 'classic', 'flat'. ?look=night = New, ?look=3d = Classic, both also on a machine without a graphics card (tests).
   Both files are fetched only through shell/gx-look3d.js (it knows every way out); each is remembered as too slow on its own. */
(function () { 'use strict';
  var NEW = 'models/night3d.js?v=@N@', run = 0, Q = CCTable.Q.get('look'), set = function () { return CCTable.U.set.look; };
  function gone() { CCBoard.use(false); try { localStorage.setItem('gx_flat3_clockwork-cadets-new', String(Date.now())); } catch (e) { } load('classic'); }   /* card lost or too slow: a week of Classic, then New is tried again */
  function newer() { CCBoard.use(false); CCBoard.use(true); if (!CCBoard.look().night) return load('classic'); CCBoard.look().onlost = gone; }
  function load(k) { var me = ++run, still = function (f) { return function () { if (me === run && set() !== 'flat') f(); }; };
    if (k === 'classic') return GXL3.start({ id: 'clockwork-cadets', on: true, src: 'models/yard3d.js?v=@V@', ready: still(function () { CCBoard.use(false); CCBoard.use(true); GXL3.run(function () { CCBoard.use(false); }, function () { return CC.busy(); }); }) });
    var old = still(function () { load('classic'); });
    if (Q === 'night') { var s = document.createElement('script'); s.src = NEW; s.onload = still(newer); s.onerror = old; document.head.appendChild(s); return; }
    if (!GXL3.start({ id: 'clockwork-cadets-new', on: true, src: NEW, ready: still(newer), flat: old })) old(); }
  window.CC3D = load; if (set() !== 'flat') load(set());
})();
