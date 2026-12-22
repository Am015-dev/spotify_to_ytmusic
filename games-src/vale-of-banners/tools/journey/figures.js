// The people of the journey: the CC0 character models, dressed for this story, one picture per mood -> OUT/fig-<who>[-<mood>].webp (box 300 x 400, feet at the lower edge, looking to the right)
//   PACKS=... THREE=... node tools/journey/figures.js OUT [who,who]
const S = require('./serve.js'), fs = require('fs'), path = require('path'), OUT = process.argv[2], ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const ARMS = 'Sword|Shield|Axe|Mug|Crossbow|Knife|Throwable|Wand|Staff|Spellbook', GREY = { s: [0, .2], l: [.12, .8] }, HAIR = [8, 28];
const to = (q, hue, sat, x) => Object.assign({}, q, { to: [hue, sat, x] });
const WHO = {
  you: { model: 'Knight', hide: 'Helmet', paint: { Head: [to({ h: [28, 45], s: [.3, 1], l: [.3, .75] }, 20, .45, .52)], 'Body|Arm': [to(GREY, 4, .62, 1.05)], Leg: [to(GREY, 25, .3, .75)], Cape: [to({ h: [340, 20] }, 4, .7, .8)] } },
  odo: { model: 'Barbarian' },
  wren: { model: 'Mage', hide: 'Mage_Hat', paint: { Head: [to({ s: [0, .3], l: [.08, .3] }, 20, .68, 2.6)], 'Body|Arm': [to({ h: [230, 290] }, 205, .62, 1.45)], Cape: [to({ h: [300, 345] }, 44, .85, 1.35)] },
    extra: [{ geo: 'cyl', a: [.36, .5, .24, 7], c: 0x2f78b8, p: [-.05, .93, 0], r: [0, .3, .12] }, { geo: 'cyl', a: [.53, .53, .07, 7], c: 0xe9b63a, p: [-.02, .82, 0], r: [0, .3, .12] }, { geo: 'cone', a: [.09, .75, 5], c: 0xf4ecd8, p: [-.42, 1.2, .1], r: [0, 0, .65], s: [1, 1, .4] }] },
  tobin: { model: 'Barbarian', hide: 'Hat', paint: { Head: [to({ h: [10, 60], s: [0, .25], l: [.3, .8] }, 24, .75, .95)], 'Body|Arm': [to({ h: [195, 225], s: [.15, 1] }, 88, .42, 1.05)], Cape: [to({ l: [.1, .7] }, 34, .45, 1.3)] } },
  cass: { model: 'Rogue_Hooded', paint: { '.': [to({ h: [130, 185] }, 207, .58, 1.12)] } },
  marla: { model: 'Rogue', extra: [{ geo: 'cyl', a: [.78, .82, .06, 9], c: 0xe3bf6a, p: [0, .71, -.02], r: [-.12, 0, 0] }, { geo: 'cyl', a: [.38, .5, .32, 8], c: 0xedcb7c, p: [0, .88, -.04], r: [-.12, 0, 0] }, { geo: 'cyl', a: [.5, .53, .09, 8], c: 0x2f7d4a, p: [0, .77, -.03], r: [-.12, 0, 0] }] },
  hask: { model: 'Knight', paint: { Cape: [to({ h: [340, 20] }, 140, .4, .75)] } },
  ivo: { model: 'Mage' },
  nim: { model: 'Rogue', hide: 'Cape', zoom: 3.4, paint: { Head: [to({ h: HAIR, s: [.2, .6], l: [.15, .56] }, 25, .35, .42)], '.': [to({ h: [130, 185] }, 28, .75, 1.3)] } }
};
const MOOD = { '': ['Idle', .3], oh: ['Jump_Idle', .5, { head: [-.18, 0, 0] }], sad: ['Hit_A', .3, { head: [.2, 0, 0] }], cross: ['Unarmed_Idle', .3, { head: [.2, 0, 0] }], sly: ['Use_Item', .6, { head: [.05, -.35, .2] }], joy: ['Cheer', .5], give: ['Spellcast_Long', .5], sit: ['Sit_Floor_Idle', .5], lie: ['Death_A_Pose', .5] };
module.exports = { MOODS: Object.keys(MOOD), WHO: Object.keys(WHO) };
if (require.main === module) (async () => {
  const s = await S.open('figures.html'), tmp = path.join(OUT, 'png'); fs.mkdirSync(tmp, { recursive: true });
  for (const who of Object.keys(WHO)) if (!ONLY.length || ONLY.includes(who)) for (const m of Object.keys(MOOD)) {
    const w = WHO[who], [anim, t, bones] = MOOD[m], u = await s.p.evaluate(x => fig(x), Object.assign({ w: 600, h: 800, zoom: 3.1, anim, t, bones }, w, { hide: ARMS + (w.hide ? '|' + w.hide : '') }, m === 'lie' ? { yaw: 62, x: .95 } : {}));
    fs.writeFileSync(path.join(tmp, 'fig-' + who + (m && '-' + m) + '.png'), S.png(u));
  }
  await s.close(); console.log('figures ready in ' + tmp);
})();
