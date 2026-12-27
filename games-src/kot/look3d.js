/* 3D is the normal look: the comic city. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece fetches models/arena3d.js (written there by build.py) through GXL3. While 3D may come, the old city's own models and photographs wait;
   they come back only if 3D does not (late). late() is harmless when called twice or when nothing is held. */
(function(){
  var DEFAULT_3D = true;
  var held = null, glb = null;
  const late = () => { if (!held) return; GXGLB.load = glb; const h = held; held = null; h.splice(0).forEach(f => f()); V3.portraitsDone = false; makePortraits(); };
  if (GXL3.start({ id: 'crown-city-smash', on: DEFAULT_3D, src: 'models/arena3d.js', when: () => BOOT3.done, flat: late })) {
    glb = GXGLB.load; held = [];
    GXGLB.load = u => new Promise((ok, no) => held.push(() => glb.call(GXGLB, u).then(ok, no)));
    V3.portraitsDone = true;
    window.LOOK3D = { late };
  }
})();
