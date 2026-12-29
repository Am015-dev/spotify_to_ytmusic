// Hunt: node rumpus-cup/qa/hunt.cjs  (HUNT_OUT=dir for pictures). Presses everything on the test page, phone and laptop, under a minute.
const { run } = require('../../scripts/hunt-lib.js');
run({ url: 'test/rumpus-lamp/?look=lamp&speed=4', ready: '!!window.RCGame',
  parts: [{ size: 'phone', seed: 3, still: 1 }, { size: 'tall', seed: 11 }, { size: 'small', seed: 29, still: 1 }, { size: 'laptop', seed: 5, still: 1 }] });
