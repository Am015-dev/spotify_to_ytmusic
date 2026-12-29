#!/usr/bin/env node
// ?shot=1: one moment of the flight with each of the twelve passes left out alone (&pass=N), how much of the picture changes, and the picture in grey. GAME_DIR=build OUT=dir [AT=1300] [ONLY=1,2,3] [PC=1280x720] node qa/flight-passes.js
const cp=require('child_process'),E=process.env,only=(E.ONLY||'0,1,2,3,4,5,6,7,8,10,11,12').split(','),V=only.map(n=>`p${n}:&shot=1&pass=${n}`).join('|');
cp.spawnSync('node',[__dirname+'/flight-shot.js',E.AT||'1300'],{stdio:'inherit',env:{...E,V,SIZE:'pc',PC:E.PC||'1280x720'}});
