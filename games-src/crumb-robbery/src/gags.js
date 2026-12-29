/* The five short scenes of the run (global GAGS): what goes wrong because of the plans. Each has a set-up, a beat in which nobody moves, and a face.
   Numbers only: scene.js draws them. t runs from 0 to 1; an actor gives {x, y, sy: his place on the stage, p: a pose of live.js, everything else: joints and face}. Actor 0 is the one it happens to. */
const GAGS = (() => {
  const c1 = v => Math.max(0, Math.min(1, v)), B = (t, a, b) => { const u = c1((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u, step = (t, a, b) => t > a && t < b ? .07 * Math.abs(Math.sin((t - a) / (b - a) * 9.42)) : 0;
  const FLAT = { wide: .52, curve: 1, brow: .9, open: 0, nod: .05, gx: 0, head: 0, face: 0 }, GRIN = { wide: .3, curve: 0, open: .55, tilt: .16, face: .1 }, EMPTY = { al: .9, ar: .9, el: .5, er: .5, fl: 1.35, fr: 1.35 };
  const PUNCH = .60;   // here the picture jumps to the face
  const S = {
    /* he aims at nobody; the one who left waves from next door */
    air: { ms: 1700, say: ['Over here!', 'Looking for me?', 'Too late!'], fell: ['Over here!', 'Did you slip?', 'Too late!'], by: 1, from: .33, zoom: [-.50, .80, 1.32], cue: ['sigh', PUNCH], act: [
      (t, o) => o.k === 'shove' ? t < .15 ? { x: .15, p: 'wind' } : t < .22 ? { x: .15, p: 'swing' } : t < .33 ? { x: .22, y: .5 * Math.sin((t - .22) / .11 * 3.14), p: 'ow', rz: -.9 } : t < PUNCH ? { x: .22, p: 'stars' } : { x: .22, ...FLAT, sit: 1, hat: -.04 } : t < .44 ? { x: .15, p: 'aim' } : t < PUNCH ? { x: .15, face: -.15, head: -.6, gx: -.3, wide: 1.35, al: .3, ar: .3, curve: .6 } : { x: .15, ...FLAT, tilt: .05 },
      t => ({ x: mix(-2.5, -1.42, B(t, .20, .32)), rz: -.24, face: .35, ...(t < PUNCH ? { head: .2, gx: .3, wide: 1.15, curve: 0, open: .4, al: .3, ar: 2.5 + .45 * Math.sin(t * 46), er: .3 } : { ...GRIN, ar: 2.5 + .45 * Math.sin(t * 46), er: .3 }) })] },   // he has left: he leans in from the next car and waves
    /* he searches the empty place; the one who has it stands beside him and hides it badly */
    late: { ms: 1700, say: ['What loot?', 'Lost something?', 'Not me.'], by: 1, from: .40, zoom: [.32, .90, 1.75], cue: ['sigh', PUNCH], act: [
      t => t < .13 ? { x: mix(1.9, .45, B(t, 0, .13)), p: 'run1', flip: -1 } : t < .34 ? { x: .45, sy: .92, p: 'duck', flip: Math.floor((t - .13) * 14) % 2 ? 1 : -1 } : t < .46 ? { x: .45, ...EMPTY, nod: .12, gy: -.24, wide: 1.2, open: .5, curve: 1 } : t < PUNCH ? { x: .45, ...EMPTY, face: -.2, head: -.6, gx: -.3, wide: 1.3, curve: 1 } : { x: .45, ...EMPTY, ...FLAT },
      (t, o) => o.away ? { x: mix(-2.6, -1.28, B(t, .24, .36)), rz: -.16, face: .3, gx: .3, wide: t < PUNCH ? 1.2 : .3, curve: 0, open: .4, fr: 1.2, er: .6 } : t < .42 ? { x: -.62, face: -.1, gx: -.3, gy: .28, nod: -.2, open: .3, wide: .9, tilt: -.1 + .05 * Math.sin(t * 40), al: -.1, ar: -.1 } : t < PUNCH ? { x: -.62, face: .05, gx: .3, wide: 1.45, al: -.1, ar: -.1, nod: .06 } : { x: -.62, ...GRIN, al: -.1, ar: -.1 }],
      item: (t, o) => o.away ? { k: o.k || 'bag', x: mix(-2.3, -.98, B(t, .24, .36)), y: .50, s: .7, w: .1, front: 1 } : { k: o.k || 'bag', x: -.98, y: .74, s: 1.05, w: -.16 } },
    /* king of the roof, until the next one lands on his head */
    roof: { ms: 1700, say: ['Is this seat taken?', 'Nice view!', 'Room for one more?'], by: 1, from: .42, zoom: [0, 1.12, 1.22], till: .60, wide: .70, cue: ['shove', .02], act: [
      t => t < .27 ? { x: 0, p: 'cheer' } : t < PUNCH ? { x: 0, sy: .80 + .08 * Math.sin(Math.min(1, (t - .27) * 9) * 6.3) * (1 - B(t, .27, .42)), wide: 1.35, cross: t < .40 ? 1 : 0, curve: 1, hat: -.05, gy: t < .40 ? 0 : .34, al: 1.2, ar: 1.2, el: .8, er: .8 } : { x: 0, sy: .82, ...FLAT, hat: -.05, al: .2, ar: .2 },
      t => ({ x: .03, y: mix(3.4, 1.02, Math.pow(c1(t / .27), 2)) + (t > .27 ? .16 * Math.sin(c1((t - .27) / .12) * 3.14) : 0), ...(t < .27 ? { p: 'eek' } : { sit: 1, face: .1, wide: 1.1, al: .5, ar: .5, gx: t < .45 ? -.3 : .3, head: t < .45 ? -.4 : .4, curve: 0 }) })] },
    /* the Cake Tin is in good hands. The one beside it had other plans */
    tin: { ms: 1700, say: ['Mine!', 'Come to me!', 'We are leaving.'], by: 0, from: .28, till: .56, zoom: [-.05, .80, 1.35], cue: ['grab', .02], act: [
      t => t < .22 ? { x: .55, wide: 1.5, open: .9, curve: 0, al: 1.4, ar: 1.4 } : { x: .55, wide: 0, open: .15, curve: 0, tilt: .24 + .08 * Math.sin(t * 22), nod: .1, fl: 1.4, fr: 1.4, al: -.1, ar: -.1, el: .8, er: .8 },
      t => t < .26 ? { x: -.62, face: .2, head: .3, gx: .3, wide: 1.4, fl: 1.2, el: .2, curve: .3 } : t < .48 ? { x: -.62, face: .2, head: .4, gx: .3, wide: 1.4, fl: 1.2, el: .2, curve: 1, open: .4 } : t < PUNCH ? { x: -.62, wide: 1.2, curve: 1, brow: -1 } : { x: -.62, ...FLAT, brow: -1, tilt: -.12 }],
      item: t => ({ k: 'tin', x: t < .22 ? .12 : .55 + .03 * Math.sin(t * 22), y: t < .22 ? .30 : .42, s: .62, w: t < .22 ? 0 : .06 * Math.sin(t * 22), front: 1 }) },
    /* one push, and what he had is in the air */
    loss: { ms: 1700, say: ['Oops!', 'Butterfingers!', 'Was that yours?'], by: 1, from: .38, till: .58, zoom: [.40, .88, 1.6], cue: ['shove', 0], act: [
      (t, o) => t < .22 ? { x: .35, face: .3, wide: .9, curve: 0, fl: 1.4, fr: 1.4, al: -.1, ar: -.1, el: .8, er: .8, gx: .2 } : t < .34 ? { x: mix(.35, .55, B(t, .22, .30)), y: .8 * (t - .22) * (.34 - t) * 40, p: 'ow' } : t < PUNCH ? { x: .55, ...EMPTY, nod: mix(-.3, .1, B(t, .34, .56)), gy: mix(.3, -.24, B(t, .34, .56)), head: .3, gx: .25, wide: 1.45, open: .8, curve: 1, brow: -1 } : t < .78 ? { x: .45, ...EMPTY, nod: .25, gy: -.28, wide: 1.1, curve: 1, brow: -1 } : o.n % 2 ? { x: .45, ...FLAT, head: -.55, gx: -.3, brow: 1, wide: .7 } : { x: .45, ...EMPTY, wide: .8, curve: 1, brow: -1, nod: .02, tilt: .12 },
      t => t < .14 ? { x: -.75, p: 'wind' } : t < .30 ? { x: mix(-.75, -.45, B(t, .14, .2)), p: 'swing' } : { x: -.72, ...GRIN }],
      item: (t, o) => { const v = c1((t - .22) / .34); return { k: o.k, x: mix(.35, 1.32, v), y: .46 + 4.2 * v * (1 - v) - .26 * v, s: .62, w: v * 11, front: 1 }; } },
    /* two good neighbours, arm in arm; one of them has a plan */
    friend: { ms: 1700, say: ['Nothing personal!', 'Say cheese!', 'Still friends?'], by: 1, from: .43, till: .70, zoom: [.42, .92, 1.75], cue: ['pop', .24], act: [
      t => t < .38 ? { x: .42, face: -.2, tilt: .1 + .06 * Math.sin(t * 34), curve: 0, wide: .95, ar: .4, al: 1.7, el: .3, head: t < .2 ? -.2 : 0 } : t < .43 ? { x: .5, nod: -.35, curve: 0, wide: 1, al: 1.7, el: .3 } : t < PUNCH ? { x: .42, curve: 0, wide: 1.2, cross: t > .50 ? 1 : 0, al: 1.7, el: .3 } : t < .72 ? { x: .42, cross: 1, curve: .5, wide: 1.1 } : { x: .42, ...FLAT },
      t => t < .16 ? { x: -.42, face: .2, tilt: -.1 + .06 * Math.sin(t * 34), curve: 0, wide: .95, ar: 1.7, er: .3, head: .2 } : t < .24 ? { x: mix(-.42, -1.02, B(t, .15, .24)), y: step(t, .15, .24), curve: 0, face: .3 } : t < .47 ? { x: -1.02, p: 'aim' } : { x: -1.02, ...GRIN, al: 2.3 + .3 * Math.sin(t * 40), el: .3 }],
      cork: .38 },
    /* all of them duck behind the boards. So does the cat */
    cat: { ms: 1950, say: ['Who are we hiding from?', 'Is this place taken?', 'Good hiding place!'], by: -1, from: .30, zoom: [-.14, .62, 1.55], board: 1, cue: ['slap', .76], shh: ['Shh. Get down!', 'You again?', 'Shh!'], act: [
      (t, o) => t < .46 ? { x: -.62, y: o.self ? mix(-1.75, -.34, B(t, .16, .28)) : mix(-.62, -.34, B(t, 0, .1)), face: -.3, head: t < .24 ? -.45 : .1, gx: t < .24 ? -.3 : -.1, wide: 1.2, fr: 2.5, er: 1.1, ar: -.35, curve: .4 } : t < PUNCH ? { x: -.62, y: -.34, face: .1, head: .5, gx: .3, wide: 1.45, curve: .8 } : t < .76 ? { x: -.62, y: -.20, face: .1, open: 1, curve: 1, wide: 1.5, brow: -1, hat: .4, al: 2.5, ar: 2.5, gx: .2 } : { x: -.62, y: -.30, wide: 1.1, gy: .32, curve: 1, nod: -.04 },
      (t, o) => ({ x: .06, y: o.self ? -.42 : mix(-1.75, -.42, B(t, .16, .30)), ...(t < .5 ? { face: -.3, head: -.35, gx: -.3, wide: 1.1, curve: 0, fr: 0 } : t < PUNCH ? { face: 0, wide: 1.1 } : { ...GRIN, open: .7, wide: .7, tilt: -.1, face: -.15 }) }),
      t => t < .50 ? { x: .82, y: mix(-.62, -.34, B(t, 0, .1)), face: .3, head: t < .24 ? .45 : -.1, gx: t < .24 ? .3 : 0, wide: 1.2, fl: 2.5, el: 1.1, al: -.35, curve: .4 } : t < PUNCH ? { x: .82, y: -.34, head: -.5, gx: -.3, wide: 1.45, curve: .8 } : { x: .82, y: -.20, open: 1, curve: 1, wide: 1.5, brow: -1, hat: .4, al: 2.5, ar: 2.5 }] }
  };
  const guilty = t => t < PUNCH + .04 ? { x: 2.4, y: -.3 } : { x: mix(1.7, .70, B(t, PUNCH + .04, PUNCH + .16)), y: -.26, face: -.3, head: -.3, gx: -.25, open: .5 + .5 * Math.abs(Math.sin(t * 40)), wide: .25, nod: -.1, tilt: -.1, fr: 1.6, er: .9 };   // who sent the cat looks in and laughs
  return { S, PUNCH, guilty };
})();
