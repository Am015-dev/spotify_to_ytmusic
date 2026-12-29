// Hunt: node pancake-derby/qa/hunt.cjs  (HUNT_OUT=dir for pictures). Presses everything on the test page, phone and laptop, under a minute.
const { run } = require('../../scripts/hunt-lib.js');
run({ url: 'test/pancake-derby/?speed=5', ready: '!!document.body.dataset.ready',
  parts: [{ size: 'phone', seed: 3, still: 1 }, { size: 'small', seed: 29, still: 1 }, { size: 'laptop', seed: 5, still: 1 }] });
