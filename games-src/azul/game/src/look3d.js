/* 3D is the normal look on the laptop, the phone keeps the flat table: the table as a sunlit tile workshop. The shared decision and all ways out stand in
   shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again, true gives it to the phone too. This small piece is all that every player
   loads: models/workshop3d.js (kit3d.js + workshop3d.js + map3d.js, joined by build.py) is fetched through GXL3; three.js is in the page already. */
(function(){const DEFAULT_3D='laptop';if(typeof THREE==='undefined'||!BF.on)return;
  GXL3.start({id:'sunglaze',on:DEFAULT_3D,src:'models/workshop3d.js?v=@V@'})})();
