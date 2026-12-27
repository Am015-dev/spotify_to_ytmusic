// the rules files in a vm with no page: shared by missions-test.js, place-test.js, damage-test.js and missions-sim.js
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=()=>{const C={console,Math,Date,JSON,setTimeout,clearTimeout,performance:{now:Date.now}};vm.createContext(C);
  for(const f of ['geo','data','hooks','exp','boxes','box-x14','box-x16','box-x17','box-x18','box-x19','box-x21','box-x22','box-x23','box-x24','box-x25','box-x5','box-wreck','box-x6','box-x11','box-x15','box-x20','huge','huge-cards','engine','ai','missions','mission-kit','mission-raids','mission-hunts','mission-huge','mission-supply','mission-frigate','mission-raider','mission-brood','mission-three','mission-trade','campaigns'])vm.runInContext(fs.readFileSync(path.join(__dirname,f+'.js'),'utf8'),C,{filename:f+'.js'});
  const run=s=>vm.runInContext(s,C);run('refresh=function(){};ANIM=0;AIDELAY=0;');return run};
