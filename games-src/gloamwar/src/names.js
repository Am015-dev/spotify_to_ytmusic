/* Gloamwar names table: the ONE place for every name the player reads (nations, renamed regions, units, dice, tracks).
   data.js takes nation and region names from here; tools/rename.py used NAMES.old once to rewrite card, rules, campaign and
   test text, and tools/names-test.js checks that no old name is left and no two names look alike. Plain English only. */
var NAMES = {
  // 8 nations: short, distinct (first two letters differ, edit distance >= 3), each with a colour and an emblem
  nations: {
    gr: { n: 'Forest Wardens', short: 'Wardens', emblem: 'oak', line: 'Woodland bowmen who guard the lantern\'s first road.' },
    df: { n: 'Stonehold Dwarves', short: 'Dwarves', emblem: 'hammer', line: 'Hill smiths with few but tough troops.' },
    au: { n: 'White Kingdom', short: 'Kingdom', emblem: 'tower', line: 'The great walled kingdom on the river; the Gloam\'s first target.' },
    hl: { n: 'Riverfolk', short: 'Riverfolk', emblem: 'wheat', line: 'Farmers and river towns, slow to go to war.' },
    va: { n: 'Horse Lords', short: 'Horse Lords', emblem: 'horse', line: 'Riders of the open plains, quick to answer a call.' },
    pt: { n: 'Pale Throne', short: 'Throne', emblem: 'skull', line: 'The Ashen King\'s main host, with the flying Shade Riders.' },
    cv: { n: 'Brass Mages', short: 'Mages', emblem: 'pointy', line: 'A sorcerer\'s tower and its forges in the west.' },
    sh: { n: 'Sand Raiders', short: 'Raiders', emblem: 'ship', line: 'Corsairs and desert riders from the south and east.' } },
  regions: { corvel: 'Brass Tower', fords: 'Long Fords', nbrass: 'Gearmoor', sbrass: 'Brassmoor', citadel: 'White Citadel', cinderwold: 'Blightwold', emberholt: 'Torchholt', heronmoor: 'Cranemoor' },
  units: { regular: 'Footmen', elite: 'Knights', leader: 'Captain', leaders: 'Captains', rider: 'Shade Rider', riders: 'Shade Riders', char: 'Champions' },
  dice: { C: 'Hero', A: 'March', M: 'Rally', X: 'Troops', E: 'Card', W: 'Any', Y: 'Hunt' },
  tracks: { taint: 'Danger', road: 'Kiln Road' },
  // the rename record (old -> new), longest first; NAMES.md shows it as a table
  old: [['Sylwen of the Greenhold', 'Sylwen the Warden'], ['Brokk Deepforge', 'Brokk Stonehold'], ['Darian of Aurelmont', 'Darian of the White Kingdom'],
    ['Deepforge Clans', 'Stonehold Dwarves'], ['Deepforge', 'Stonehold Dwarves'], ['Aurel Citadel', 'White Citadel'], ['Aurelmont', 'White Kingdom'],
    ['Greenhold', 'Forest Wardens'], ['Hearthlands', 'Riverfolk'], ['Hearth', 'Riverfolk'], ['Varrn', 'Horse Lords'],
    ['Corvel Tower', 'Brass Tower'], ['Corvel Fords', 'Long Fords'], ['Corvel', 'Brass Mages'], ['Sundered Hosts', 'Sand Raiders'], ['the Hosts', 'the Raiders'], ['Hosts', 'Raiders'],
    ['North Brassmoor', 'Gearmoor'], ['South Brassmoor', 'Brassmoor'], ['Cinderwold', 'Blightwold'], ['Emberholt', 'Torchholt'], ['Heronmoor', 'Cranemoor'],
    ['Gloamriders', 'Shade Riders'], ['Gloamrider', 'Shade Rider'], ['The Gaze', 'Hunt'], ['Gaze', 'Hunt'], ['Taint', 'Danger'], ['taint', 'danger'],
    ['Regulars', 'Footmen'], ['Regular', 'Footman'], ['regulars', 'footmen'], ['regular', 'footman'], ['Elites', 'Knights'], ['Elite', 'Knight'], ['elites', 'knights'], ['elite', 'knight'],
    ['Leaders', 'Captains'], ['Leader', 'Captain'], ['leaders', 'captains'], ['leader', 'captain']]
};
