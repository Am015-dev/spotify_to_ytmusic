// Pancake Derby for the test tools (shell/gx-scenario.js): how to open the table without playing.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Lilita'); GXS.boardOpen = function () { PDT.begin({ seats: 4, level: 'easy', seed: 5 }); }; })();
