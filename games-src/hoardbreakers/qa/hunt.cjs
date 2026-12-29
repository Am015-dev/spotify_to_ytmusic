// Hunt: node hoardbreakers/qa/hunt.cjs  (HUNT_OUT=dir for pictures). Presses everything on the test page, phone and laptop, under a minute.
const { run } = require('../../scripts/hunt-lib.js');
run({ url: 'test/hoardbreakers-new/?look=film', ready: '!!window.HB',
  allow: [/control off screen \\| #mat>button.port/,   // the portrait bleeds past the corner on purpose (left: -10 units)
    /control off screen \\| #dun>button/,   // the board is wider than a phone and pans
    /missing file .*models\/scan\//,   // Blender figures not made yet (another worker's job): the folded one is drawn instead
    /text off screen \| ghost>span/,   // the board's unopened tiles pan past the edge
    /control small.*data-a="goto"/],   // the story window folds open: its button is narrow for under a second
  parts: [{ size: 'phone', seed: 3 }, { size: 'tall', seed: 11 }, { size: 'small', seed: 29 }, { size: 'laptop', seed: 5 }] });
