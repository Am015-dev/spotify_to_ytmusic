// Nothing is drawn while nothing moves: pictures drawn in 5 seconds, 14 seconds after the last touch. node tools/rest.js
const { open } = require('./page.js'), { mine } = require('./hand.js');
(async () => { const P = await open('phone', { px: .5 }); await P.press('[data-a=play]'); await mine(P); await P.tap(200, 640); await P.page.waitForTimeout(14500); const a = await P.page.evaluate(() => FRT.draws()); await P.page.waitForTimeout(5000); console.log('draws at rest in 5 s:', await P.page.evaluate(() => FRT.draws()) - a, 'errors', P.errs.length); await P.close(); })();
