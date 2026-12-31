/* 3D is the normal look: the room behind the door as a model. The shared decision and all ways out stand in shell/gx-look3d.js; DEFAULT_3D = false makes it a trial behind ?look=3d again.
   This little piece is all that every player loads: models/room3d.js (three + cast3d.js + room3d.js, joined by build.py) is fetched through GXL3. */
(function(){
  if(typeof IS_JSDOM!=='undefined'&&IS_JSDOM)return;
  if(/[?&]look=cab(&|$)/.test(location.search)){['cab-scn','cab'].forEach(function(f){var s=document.createElement('script');s.src='cab/'+f+'.js?v=@C@';s.async=false;document.head.appendChild(s)});return}   // the cab look, off by default: its own files, nothing of the 3D room
  var DEFAULT_3D = true;
  GXL3.start({ id: 'doorkick-dungeon', on: DEFAULT_3D, src: 'models/room3d.js?v=@V@' });
})();
