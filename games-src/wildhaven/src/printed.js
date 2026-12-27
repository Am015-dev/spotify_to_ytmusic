// The printed guest cards, game hall and the first two extra zoo maps: what each does is the printed one (content/x1, x4, x5); names and words are ours.
(function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function', D = NODE ? require('./data.js') : WH_DATA;
  D.promo = {
    animals: [{ id: 'a561', name: 'Marsh Capybara', cost: 7, size: 1, rock: 0, water: 0, req: {}, cat: ['pet'], cont: [], sp: [{ t: 'pz', n: 1 }], std: false, ap: 0, cp: 0, rp: 0, set: 'guests',
      ab: [{ k: 'PETTING_ZOO_ANIMAL', v: null }, { k: 'WATERSIDE', v: 2 }], text: 'Farm friend: 3 appeal for each farm friend icon in your zoo. Waterside: 2 more appeal if the petting yard touches water.' }],
    sponsors: [
      { id: 's281', n: 281, name: 'Penny Parlour', lvl: 3, req: {}, rock: 0, water: 0, icons: [], ap: 2, cp: 0, rp: 0, set: 'guests', text: 'Build it in your zoo (1 space). Each break: 1 money for every full 10 appeal. End, counted before all else: 2 appeal for each zoo with less appeal than yours.', kinds: ['INCOME', 'ENDGAME'], bld: true, house: [] },
      { id: 's282', n: 282, name: 'Publicity Crew', lvl: 5, req: {}, rock: 0, water: 0, icons: [], ap: 0, cp: 0, rp: 0, set: 'guests', text: 'Person. Now: find a person sponsor in the deck. Every person sponsor played in any zoo: 2 money and 1 appeal. End: 1 conservation for 5 person sponsors in your zoo.', kinds: ['IMMEDIATE', 'PASSIVE', 'ENDGAME'], bld: false, house: [] }]
  };
  D.people = [202, 203, 210, 211, 212, 213, 214, 216, 217, 219, 221, 229, 230, 236, 237, 238, 239, 240, 241, 242, 262, 266, 275, 276, 282];   // sponsor numbers that show a person
  D.shapes.s281 = [[0, 0]];
  var left = function (own) { return ['isnap', 'ienc2', 'im5', own, 'worker', 'm12', 'x3']; };
  D.printedMaps = [
    { id: 'R', name: 'Compass Park', tag: 'advanced', ability: 'realms', rows: ['.R....RRR', '.WW......', '....W....', '..W.22W..', 'R...W...W', 'R.......W', '-R-.-.-R-'],
      zones: ['---eee---', 'm--eee--s', 'mmm---sss', 'mm-----ss', '--aa-uu--', '-aaa-uuu-', '---a-u---'],
      bonus: { '0,0': 'spon', '0,2': 'm5', '4,1': 'card', '3,3': 'card', '2,5': 'card', '5,4': 'clever', '1,7': 'x', '4,7': 'x' },
      left: left('zone'), zooBonus: ['upgrade', 'worker', 'cp2'], uniBonus: ['upgrade', 'cp1'], helperBonus: null },
    { id: 'S', name: 'Mercy Station', tag: 'advanced', ability: 'rehab', rows: ['...WW....', 'W........', 'WW2..2.R.', '....RR.WW', '....2W..W', '.........', '-R-R-R-.-'],
      bonus: { '0,0': 'rescue', '0,8': 'rescue', '5,4': 'rescue', '3,1': 'x', '5,1': 'x', '1,5': 'x', '1,2': 'card', '2,6': 'card', '2,8': 'rep', '4,7': 'm5', '5,8': 'clever' },
      left: left('rep2'), zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', null], helperBonus: 'cp2' }];
  D.everyMap = D.everyMap.concat(D.printedMaps);
  // the redrawn accessory maps (content/x6.json, photo): maps C to J with other spaces; place, power, left edge and track bonuses as before. row,column keys
  var redrawn = {
    C: { rows: ['.RRR.....','........W','R..2W...W','RR..2W.TW','W....2...','...R.....','-.-R-W-.-'], bonus: {'0,0':'x','4,1':'x','6,7':'x','1,3':'m5','5,0':'m5','0,8':'clever','2,5':'card','3,3':'card','5,4':'rep'} },
    D: { rows: ['W222RRWW.','R........','.R2..R..R','.....2...','R..WWO...','RR...W...','-.-.-.-.-'], bonus: {'1,1':'zoo','1,5':'card','2,0':'card','1,7':'spon','3,7':'x','5,7':'clever','6,1':'rep'} },
    E: { rows: ['....2.WR.','....W.R..','....W...R','R.2WW2..R','......W..','W...RW...','-.-R-W-.-'], bonus: {'1,3':'m2','0,4':'m2','1,5':'m2','2,3':'m2','2,5':'m2','2,2':'m2','3,5':'m2','3,2':'m2','4,3':'m2','4,5':'m2','4,4':'m2','1,1':'rep','4,1':'card','6,1':'card','1,7':'spon','3,7':'clever','4,8':'x','5,6':'x'} },
    F: { rows: ['2....W..W','..W...2RW','.WWW..R.2','.....2R..','W..R.....','...R...R.','-W-.-R-.-'], bonus: {'1,1':'spon','1,3':'x','2,5':'x','0,6':'rep','2,7':'mult','2,0':'card','3,3':'card','5,1':'card','5,4':'card','4,6':'clever'} },
    G: { rows: ['2....RR..','..R.....2','WW..K.W.R','....W..WW','.RW...R.2','.........','-.-.-W-.-'], bonus: {'0,1':'clever','0,4':'x','3,1':'x','1,7':'rep','2,2':'spon','3,6':'card','5,1':'card','5,4':'card','5,6':'m5'} },
    H: { rows: ['W...RR22W','W...2...W','.......W.','..RR...W.','..RR2....','.....W.RW','-.-.-W-.-'], bonus: {'1,1':'rep','1,3':'x','2,2':'x','1,5':'clever','1,7':'uni','2,8':'card','6,7':'card','4,1':'m5','5,4':'m5'} },
    I: { rows: ['W...RR.WW','R...R...W','...R....W','...2.....','.RR.RR...','...2...WW','-.-2-.-.-'], bonus: {'1,1':'rep','5,1':'rep','1,3':'card','0,6':'card','3,4':'card','1,5':'x','2,2':'x','2,7':'kiosk','2,0':'kiosk','5,5':'kiosk','4,8':'spon','6,7':'m5'} },
    J: { rows: ['.W.......','....WRW..','.WW..W...','..22.....','W...R....','R.R..2RR.','-R-R-R-.-'], bonus: {'0,3':'x','2,7':'x','3,0':'x','0,6':'rep','2,4':'rep','1,1':'m5','4,7':'patron','5,1':'patron','5,4':'patron','4,8':'card','6,7':'clever'} }
  };
  D.redrawnMaps = Object.keys(redrawn).map(function (k) {
    var was = D.maps.filter(function (m) { return m.id === k; })[0];
    return Object.assign({}, was, { id: k + '2', name: was.name + ' II' }, redrawn[k]);
  });
  D.everyMap = D.everyMap.concat(D.redrawnMaps);
  // the second map pack (content/x3.json, photo and rule sheet). pairBonus: for 1, 2, 3 partner zoos and as many universities; helperBonus: for each new helper;
  // dark: spaces that lift action slots; areas: a full area pays now and at every break; enc2: the pen that already stands there; full: appeal of a full map
  D.packMaps = [
    { id: 'T', name: 'Notebook Caves', tag: 'advanced', ability: 'notes', rows: ['W.RR2....', '..2..RR..', '..R.R2...', 'R.....W..', 'W.......W', '....WW.WR', '-.-.-R-.-'],
      bonus: { '2,0': 'x', '1,1': 'card', '5,1': 'store', '1,3': 'store', '1,4': 'shift', '4,4': 'card', '0,5': 'clever', '2,6': 'x', '1,7': 'm5', '4,7': 'store', '6,7': 'rep' },
      left: left('upgrade'), zooBonus: [null, 'worker', 'cp1'], uniBonus: [null, null], pairBonus: ['upgrade', 'shift', 'cp1'], helperBonus: [null, 'upgrade', 'cp1'] },
    { id: 'U', name: 'Thinking Machine', tag: 'advanced', ability: 'brain', rows: ['...W.R2R.', '.........', 'R.2.WR...', 'WW..RR.W.', 'W....2...', '...R..R..', '-R-.-W-.-'],
      dark: ['0,8', '5,0'], bonus: { '0,0': 'rep', '2,1': 'clever', '4,1': 'clever', '5,2': 'x', '3,3': 'card', '0,4': 'm5', '5,5': 'x', '1,6': 'mark', '5,7': 'adapt1', '3,8': 'card' },
      left: left('magnet'), zooBonus: [null, 'worker', 'cp2'], uniBonus: ['dark', null], pairBonus: ['upgrade', 'upgrade'], helperBonus: [null, 'dark', 'cp1'] },
    { id: 'V', name: 'Four Corners', tag: 'advanced', ability: 'corners', full: 0, enc2: ['2,4', '3,4'], rows: ['R.......W', '.RR...WW2', '...R.W...', '.........', '..WW.RR.2', 'WW.....RR', '-.-.-.-.-'],
      zones: ['-1111111-', '4-1111-22', '444---222', '4444-2222', '444-3-322', '--33333--', '-3-3-3-3-'], areas: { 1: 'm3', 2: 'a2', 3: 'rep', 4: 'hunter4' },
      bonus: { '1,3': 'm2', '1,5': 'm2', '2,1': 'mark', '4,1': 'mark', '3,3': 'card', '3,5': 'clever', '2,7': 'a1', '4,7': 'a1', '4,4': 'x', '6,1': 'x', '6,7': 'x' },
      left: ['isnap', 'ishark', 'im5', 'adapt3', 'worker', 'm12', 'x3'], zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', 'cp2'], helperBonus: null },
    { id: 'W', name: 'Palm Bay', tag: 'advanced', ability: 'bay', rows: ['......WRW', 'R..W..R.W', '.2.R.R..R', '.........', '.RW..2..W', '.....W2.W', '-.-.-.-W-'],
      bonus: { '3,0': 'card', '1,1': 'rep', '5,1': 'x', '3,2': 'x', '0,3': 'clever', '4,3': 'wave', '1,5': 'card', '6,5': 'm5', '2,6': 'wave', '1,7': 'shark', '5,7': 'shark', '3,8': 'wave' },
      left: ['isnap', 'ienc2', 'im5', 'iperson', 'worker', 'm12', 'x3'], zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', 'cp1'], helperBonus: ['find', 'find', ['cp1', 'find']] },
    { id: 'X', name: 'Champions Field', tag: 'advanced', ability: 'champion', rows: ['RR...2...', '....WW..W', '.WR..2..W', '..2R...W.', 'R...R....', 'R......RW', '-.-.-.-W-'],
      bonus: { '1,1': 'x', '3,1': 'card', '5,1': 'm5', '0,3': 'x', '2,3': 'scav3', '3,4': 'spon', '5,4': 'mark', '2,6': 'card', '4,6': 'clever', '1,7': 'm5', '4,8': 'card' },
      left: ['icard', 'ienc2', 'im5', 'rep3', 'worker', 'm12', 'x3'], zooBonus: [null, 'worker', 'cp1'], uniBonus: [null, 'cp1'], pairBonus: ['upgrade', 'upgrade'], helperBonus: ['rep', 'rep', 'cp1'] }];
  D.everyMap = D.everyMap.concat(D.packMaps);
})();
