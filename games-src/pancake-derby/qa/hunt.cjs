// Hunt: node pancake-derby/qa/hunt.cjs  (HUNT_OUT=dir for pictures). Presses everything on the test page, phone and laptop, under a minute.
const { run } = require('../../scripts/hunt-lib.js');
run({ url: 'test/pancake-derby/?speed=5', ready: '!!document.body.dataset.ready',
  allow: [/control covered \\| #spots>button.spot.lit by (div#score|who>img|p#say)/,   // the score is see-through then and lets the tap pass
    /text off screen \\| #pops>div.fly/],   // a coin that flies in from above
  parts: [{ size: 'phone', seed: 3, still: 1 }, { size: 'small', seed: 29, still: 1 }, { size: 'laptop', seed: 5, still: 1 },
    { size: 'small', seed: 7, still: 1, init: `localStorage.setItem('pancake-derby-prefs','{"seats":8,"level":"easy"}')` }] });
