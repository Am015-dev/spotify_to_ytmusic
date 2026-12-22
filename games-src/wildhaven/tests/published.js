// The published values of every base-box card, typed in from public card pictures (not from src/data.js), in our own short words.
// logic-test.js turns every row into a test, so a wrong card in the data or a wrong effect in the engine fails.
//   animals: number | size, r/w = rock/water spaces beside it, h/v/y + spaces = reptile house / aviary / petting yard | cost | needs | icons | appeal/conservation/reputation | abilities
const ANIMALS = `
401|5|17||pred pred afr|6/0/0|draw 3
402|4|16|pred 3|pred afr|9/0/0|pack
403|3 r1|20|zoo|pred afr|7/1/0|hunt 4
404|2|9||pred afr|4/0/0|hunt 2
405|1|8||pred afr|3/0/0|wit
406|5|30|asi 3|pred asi|10/2/1|
407|4 w2|26|sci 2|pred asi|8/2/1|
408|3|14||pred bear asi|6/0/0|boost assoc
409|2|16|zoo|pred bear asi|5/0/0|extra assoc
410|1|7||pred asi|3/0/0|hunt 1
411|5|22|pred 2, animals2|pred bear ame|9/0/0|x per bear, worker
412|4|16|ame 1|pred ame|8/0/0|hunt 4
413|3 r1|10||pred ame|5/0/0|leap 3
414|2 r1|11||pred bear ame|4/0/0|x 1
415|1|11||pred bear ame|4/0/0|boost assoc
416|5 w1|20|bear 1, animals2|pred bear eur|8/0/0|double assoc, worker
417|4|12||pred eur|4/0/0|pack
418|3|11|eur 2|pred eur|2/0/0|all eur
419|2|5||pred eur|3/0/0|boost animals
420|1|4|eur 1|pred eur|3/0/0|hunt 1
421|5 r1 w1|17|animals2|pred aus|8/0/0|worker
422|4 w1|18|zoo|pred aus|7/1/0|sell 3
423|3 w1|17||pred aus|6/0/0|pack
424|2|13||pred aus|3/0/0|pack
425|1|11|sci 1|pred aus|4/0/1|pouch 1
426|5|36|animals2|herb afr afr|10/0/1|final
427|4 r1|24|sci 1|herb afr|9/0/0|claim
428|3|16||herb afr|7/0/0|boost sponsors
429|2|12|afr 3|herb afr|6/0/1|boost sponsors, herd 2
430|2 w1|15|zoo|herb afr|6/0/0|extra sponsors
431|5 w1|33|animals2|herb asi asi|8/1/0|final
432|4|25|animals2|herb asi|9/0/0|claim
433|3|27|herb 1, bear 1, zoo|herb bear asi|10/2/1|
434|2|16|sci 2|herb bear asi|6/0/0|double sponsors
435|2|17||herb asi|5/0/1|dig 3
436|5|18|ame 3|herb ame ame|4/0/0|all ame
437|4|13|ame 1|herb ame|5/0/0|magnet
438|3|12||herb ame|5/0/0|herd 3
439|2|10||herb ame|4/0/0|herd 2
440|2 r1|15||herb ame|4/1/0|dig 2
441|5|19|zoo|herb eur eur|6/0/0|magnet
442|4|19|herb 2|herb eur|7/0/0|double sponsors, herd 4
443|3|12||herb eur|5/0/0|herd 3
444|2 r2|10||herb eur|5/0/0|leap 2
445|1|8||herb eur|3/0/0|dig 2
446|5 w2|25|animals2|herb aus aus|9/1/0|dig 4
447|4|23||herb aus|7/0/0|pouch 2, herd 4
448|3 r1|21|aus 1|herb bear aus|8/0/1|pouch 2
449|2 w1|10||herb aus|4/0/0|sting 1
450|2|9||herb aus|4/0/0|pouch 1
451|5 r1|32|prim 2, animals2|prim asi|10/2/0|claim apes
452|1|10|afr 2|prim afr|1/0/0|all afr
453|4|20|afr 1|prim afr|8/0/0|extra cards
454|3 r1|12||prim afr|6/0/0|sell 3
455|3|13||prim afr|6/0/0|wit
456|2|13|zoo|prim afr|6/0/0|swipe 1
457|5|28|prim 3|prim prim afr|9/2/0|double cards
458|3 w1|18|asi 1|prim asi|7/0/0|swipe 2
459|4|17|sci 1|prim asi|7/0/1|x per ape
460|2|12||prim asi|5/0/0|wit
461|1|14|zoo|prim asi|3/0/2|leap 4
462|3 r1|13||prim asi|6/0/0|leap 3
463|2|11|zoo|prim ame|5/0/0|swipe 1
464|4|17|prim 1|prim ame|6/1/0|x per ape
465|1|10||prim ame|4/0/0|wit
466|3|12||prim ame|6/0/0|boost cards
467|2|12||prim ame|5/0/0|wit
468|1|15|sci 2|prim ame|4/1/1|
469|5 w1 h3|13|rept 3|rept afr|9/0/0|snap 2
470|2 h1|13|afr 1, rept 1|rept afr|6/0/0|sting 2
471|3 h2|22||rept afr|6/1/0|sell 3
472|2 r1 h1|12||rept afr|5/0/0|sell 3
473|1 h0|9||rept afr|3/0/0|sell 2
474|2 h1|14|rept 2|rept asi|7/0/0|squeeze
475|2 h1|13|sci 2, animals2|rept asi|6/0/0|trance
476|3 h2|14|asi 2|rept asi|2/0/0|all asi
477|1 h0|14||rept asi|4/0/0|snap 1
478|1 w1 h0|8||rept asi|3/0/0|sell 2
479|4 w1 h2|18||rept ame|7/0/0|snap 1
480|4 w1 h2|16||rept ame|6/0/0|snap 1
481|3 h2|30|ame 2, animals2|rept ame|8/2/1|sell 4
482|2 w1 h1|13|zoo|rept ame|6/0/0|squeeze
483|2 h1|16|sci 2|rept ame|7/0/0|squeeze
484|1 w1 h1|9||rept eur|4/0/0|
485|1 h0|10|zoo|rept eur|2/0/0|trance
486|1 r1 h0|4||rept eur|2/0/0|
487|1 w1 h0|8||rept eur|3/0/0|wit
488|1 w1 h0|4||rept eur|2/0/0|
489|5 w1 h3|23|zoo|rept rept aus|9/0/0|snap 2
490|3 h2|15||rept aus|6/0/0|scavenge 2
491|2 r1 h1|12||rept aus|5/0/0|draw 1
492|2 r1 h1|10|aus 1, sci 1|rept aus|5/0/0|sting 2
493|1 r1 h0|6||rept aus|3/0/0|
494|5 v4|20||bird afr|8/0/0|draw 2
495|4 v1|14||bird afr|4/1/0|
496|3 v1|10||bird afr|4/0/0|scavenge 2
497|2 w1|15||bird afr|6/0/0|strut 1
498|1 v1|9|sci 2|bird afr|3/1/0|
499|5 v1|16||bird asi|6/0/0|scavenge 3
500|4 r1 v1|20|sci 1|bird asi|5/1/1|scavenge 3
501|3|18|asi 1|bird asi|7/0/0|strut 2
502|2|13||bird asi|6/0/0|boost build
503|1|11|bird 2|bird asi|4/0/1|look 4
504|5 r1 v1|17|bird 1|bird ame|7/0/1|scavenge 4
505|4 w1 v1|23|animals2|bird ame|8/0/0|drive
506|3 v1|12|bird 3|bird ame|9/0/0|scavenge 5
507|2|12||bird ame|5/0/0|draw 1
508|1|16|zoo|bird ame|4/0/0|strut 3
509|5 r1 v1|20|animals2|bird eur|7/0/0|drive
510|4 v1|9|eur 1|bird eur|4/0/0|double build
511|3 w1|16||bird eur|7/0/0|strut 1
512|2|10|zoo|bird eur|4/0/0|look 4
513|1|12||bird eur|3/0/0|look 4
514|5|22|aus 2|bird aus|7/0/0|aviary
515|4 w2|13||bird aus|5/0/0|extra build
516|3|12|zoo|bird aus|6/0/0|double build
517|2|9|aus 1|bird aus|0/0/0|all aus
518|1|15||bird aus|5/0/0|strut 1
519|1 y1|7||pet|0/0/0|cuddle
520|1 y1|7||pet|0/0/0|cuddle
521|1 y1|7||pet|0/0/1|cuddle
522|1 y1|7||pet|0/0/0|x 1, cuddle
523|1 y1|7||pet|0/0/0|cuddle
524|1 y1|7||pet|0/0/0|dig 1, cuddle
525|1 y1|7||pet|0/0/0|cuddle
526|1 y1|7||pet|0/0/0|cuddle
527|1 y1|7||pet|0/0/0|cuddle
528|1 y1|7||pet|0/0/0|pouch 1, cuddle`;
// what our engine calls each ability word, and which value it must carry
const KEY = { draw: 'SPRINT', pack: 'PACK', hunt: 'HUNTER', wit: 'CLEVER', leap: 'JUMPING', worker: 'FULL_THROATED', all: 'ICONIC_ANIMAL', sell: 'SUN_BATHING', pouch: 'POUCH', final: 'RESISTANCE', herd: 'FLOCK_ANIMAL',
  dig: 'DIGGING', magnet: 'SPONSOR_MAGNET', sting: 'VENOM', squeeze: 'CONSTRICTION', trance: 'HYPNOSIS', scavenge: 'SCAVENGING', strut: 'POSTURING', drive: 'DETERMINATION', aviary: 'PEACOCKING', cuddle: 'PETTING_ZOO_ANIMAL' };
const ACT = { boost: 'BOOST_', extra: 'ACTION_', double: 'MULTIPLIER_' }, KIND = { assoc: 'ASSOCIATION', animals: 'ANIMAL', sponsors: 'SPONSORS', cards: 'CARD', build: 'BUILDING' };
function ability(t) {
  const w = t.split(' '), n = +w[1] || w[1];
  if (t === 'x per bear') return 'INVENTIVE_BEAR'; if (t === 'x per ape') return 'INVENTIVE_PRIMARY'; if (w[0] === 'x') return 'INVENTIVE';
  if (t === 'claim') return 'ASSERTION'; if (t === 'claim apes') return 'DOMINANCE';
  if (ACT[w[0]]) return t === 'extra cards' ? 'ACTION_CARDS' : ACT[w[0]] + KIND[w[1]];
  if (w[0] === 'snap') return 'SNAPPING_' + n; if (w[0] === 'swipe') return 'PILFERING_' + n; if (w[0] === 'look') return 'PERCEPTION_' + n;
  return KEY[w[0]] + (n && KEY[w[0]] !== 'HYPNOSIS' ? ':' + n : '');
}
const NOVAL = /^(INVENTIVE|SNAPPING|PILFERING|PERCEPTION|HYPNOSIS)/;
const animals = ANIMALS.trim().split('\n').map(l => {
  const [n, place, cost, needs, icons, gain, ab] = l.split('|'), pl = place.split(' '), g = gain.split('/').map(Number), req = {}, sp = [];
  const o = { n: +n, size: +pl[0], rock: 0, water: 0, cost: +cost, ap: g[0], cp: g[1], rp: g[2], icons: icons.split(' ').sort().join(' ') };
  pl.slice(1).forEach(x => { const v = +x.slice(1); if (x[0] === 'r') o.rock = v; else if (x[0] === 'w') o.water = v; else sp.push({ h: 'rh', v: 'av', y: 'pz' }[x[0]] + v); });
  needs.split(', ').filter(Boolean).forEach(x => { const w = x.split(' '); req[{ zoo: 'pz', animals2: 'a2' }[w[0]] || w[0]] = +w[1] || 1; });
  o.sp = sp.join(' '); o.std = sp[0] !== 'pz1'; o.req = Object.keys(req).sort().map(k => k + req[k]).join(' '); o.ab = ab.split(', ').filter(Boolean).map(ability).join(' '); return o;
});
function animalOf(a) {   // our card in the same form
  return { n: +a.id.slice(1), size: a.size, rock: a.rock, water: a.water, cost: a.cost, ap: a.ap, cp: a.cp, rp: a.rp, icons: a.cat.concat(a.cont).sort().join(' '), sp: a.sp.map(x => x.t + x.n).join(' '), std: !!a.std,
    req: Object.keys(a.req).sort().map(k => k + a.req[k]).join(' '), ab: a.ab.map(x => x.k + (x.v != null && !NOVAL.test(x.k) ? ':' + x.v : '')).join(' ') };
}
// solo box of the cards that attack other zoos: what happens instead
const SOLO = { 449: 'x 1', 470: 'x 2', 492: 'x 2', 474: 'wit', 482: 'wit', 483: 'wit', 475: 'drive', 485: 'drive', 456: 'draw 1', 463: 'draw 1', 458: 'draw 2' };

//   sponsors: number | level | needs | r/w = rock/water beside the building | icons | appeal/conservation/reputation printed | outline of its building
const SPONSORS = `
201|5|s2||sci|0/0/0
202|5|sci 1||sci|0/0/0
203|4|||sci|0/0/0
204|4|sci 4||sci|0/0/0
205|3|sci 3||sci|0/1/2
206|5|sci 4||sci|0/0/0
207|4|s2, maxAppeal 25||sci|0/0/0
208|4|||sci|0/0/0
209|5|||sci|0/0/0
210|4|||ame|0/0/0
211|5|||eur|0/0/0
212|5|||aus|0/0/0
213|5|||asi|0/0/0
214|4|||afr|0/0/0
215|4|pz 2|||0/0/0
216|5|s2|||0/0/0
217|4||||0/0/0
218|4|sci 2|||0/0/0
219|5|s2||sci|0/0/0
220|4|||sci|0/0/0
221|4|sci 1||sci|0/0/0
222|5|maxAppeal 25|||0/0/0
223|3|||sci sci|0/0/0
224|4|sci 1||sci|0/0/0
225|3|||sci|0/0/0
226|6|||sci|0/0/2
227|6|rep 6|||0/0/0
228|5|rep 3|||0/0/0
229|5||||0/0/0
230|4||||0/0/0
231|3|prim 1|||0/0/0
232|3|rept 1|||0/0/0
233|3|bird 1|||0/0/0
234|3|pred 1|||0/0/0
235|3|herb 1|||0/0/0
236|4|||prim|0/0/0
237|4|||rept|0/0/0
238|4|||bird|0/0/0
239|4|||pred|0/0/0
240|4|||herb|0/0/0
241|5|||water|0/0/0
242|5|||rock|0/0/0
243|5|rep 3|r1|herb|0/0/0|arch of 3
244|5|rep 3|w1|bird|0/0/0|fork of 4
245|5|rep 3|w2||0/0/0|arch of 3 with a tail
246|6||r2||0/0/0|line of 4
247|6||r1|prim|0/0/0|triangle with a tail
248|5|||prim|0/0/0|line of 3 with a bend
249|6|||bird|0/0/0|line of 3
250|5||w1|rept|0/0/0|star of 4
251|5||w1|bear pred|0/0/0|zigzag of 4
252|5||r1|pred|0/0/0|line of 3 with the other bend
253|6|||herb|0/0/0|other zigzag of 4
254|5||||0/1/1|arch of 3
255|3||r1||4/0/0|two
256|3||w1||4/0/0|two
257|3||||0/0/0|two
258|5|maxAppeal 25||bird|0/0/0
259|5|maxAppeal 25||rept|0/0/0
260|5|maxAppeal 25||herb|0/0/0
261|3||||1/1/0
262|5|s2|||0/0/0
263|5|s2, rep 6|||0/0/0
264|5|maxAppeal 25||prim|0/0/0`;
// outlines by how many neighbours each space has and how far the spaces lie apart (turning does not change this, another shape does)
const OUTLINE = { two: [[0, 0], [1, 0]], 'line of 3': [[0, 0], [1, 0], [2, 0]], 'line of 4': [[0, 0], [1, 0], [2, 0], [3, 0]], 'arch of 3': [[0, 0], [1, -1], [2, -1]], 'fork of 4': [[0, 0], [-1, 0], [1, -1], [1, 0]],
  'arch of 3 with a tail': [[0, 0], [-1, 1], [1, 0], [1, 1]], 'triangle with a tail': [[0, 0], [-1, 0], [1, 0], [0, 1]], 'line of 3 with a bend': [[0, 0], [1, -1], [2, -1], [3, -1]], 'star of 4': [[0, 0], [-1, 0], [1, -1], [0, 1]], 'zigzag of 4': [[0, 0], [1, -1], [2, -1], [3, -2]],
  'line of 3 with the other bend': [[0, 0], [1, 0], [2, -1], [3, -2]], 'other zigzag of 4': [[0, 0], [1, 0], [2, -1], [3, -1]] };
function norm(s) {   // the same outline in any of the six turns gives the same text
  let best = null, c = s.map(x => x.slice());
  for (let i = 0; i < 6; i++) {
    c = c.map(([q, r]) => [-r, q + r]); const mq = Math.min(...c.map(x => x[0])), mr = Math.min(...c.filter(x => x[0] === mq).map(x => x[1]));
    const t = c.map(([q, r]) => (q - mq) + ',' + (r - mr)).sort().join(' '); if (best === null || t < best) best = t;
  }
  return best;
}
const sponsors = SPONSORS.trim().split('\n').map(l => {
  const [n, lvl, needs, by, icons, gain, out] = l.split('|'), g = gain.split('/').map(Number), req = {};
  needs.split(', ').filter(Boolean).forEach(x => { const w = x.split(' '); req[w[0]] = +w[1] || 1; });
  return { n: +n, lvl: +lvl, req: Object.keys(req).sort().map(k => k + req[k]).join(' '), rock: by[0] === 'r' ? +by[1] : 0, water: by[0] === 'w' ? +by[1] : 0, icons: icons.split(' ').sort().join(' '), ap: g[0], cp: g[1], rp: g[2], out: out ? norm(OUTLINE[out]) : '' };
});
const sponsorOf = (s, shapes) => ({ n: s.n, lvl: s.lvl, req: Object.keys(s.req).sort().map(k => k + s.req[k]).join(' '), rock: s.rock, water: s.water, icons: s.icons.slice().sort().join(' '), ap: s.ap, cp: s.cp, rp: s.rp, out: s.bld ? norm(shapes[s.id]) : '' });

//   projects: number | what it counts | need:conservation(+reputation) from left to right | reputation for putting it out
const PROJECTS = `
101|kinds|5:5 4:3 3:2|0
102|lands|5:5 4:3 3:2|0
103|afr|5:5 4:3 2:2|0
104|ame|5:5 4:3 2:2|0
105|aus|5:5 4:4 2:2|0
106|asi|5:5 4:3 2:2|0
107|eur|5:5 4:4 2:2|0
108|prim|5:5 4:4 2:2|0
109|rept|5:5 4:4 2:2|0
110|pred|5:5 4:4 2:2|0
111|herb|5:5 4:4 2:2|0
112|bird|5:5 4:4 2:2|0
113|eur|4:5 3:4 2:3|1
114|ame|4:5 3:4 2:3|1
115|asi|4:5 3:4 2:3|1
116|afr|4:5 3:4 2:3|1
117|aus|4:5 3:4 2:3|1
118|pred|4:5 3:4 2:3|1
119|bird|4:5 3:4 2:3|1
120|herb|4:5 3:4 2:3|1
121|rept|4:5 3:4 2:3|1
122|prim|4:5 3:4 2:3|1
123|bird|1:2+2 1:1+2 1:2|0
124|pred|1:2+2 1:1+2 1:2|0
125|rept|1:2+2 1:1+2 1:2|0
126|herb|1:2+2 1:1+2 1:2|0
127|prim|1:2+2 1:1+2 1:2|0
128|water|5:4 4:3 2:2|0
129|rock|5:4 3:3 2:2|0
130|small|8:4 5:3 2:2|0
131|large|4:4 3:3 2:2|0
132|sci|5:4 4:3 2:2|0`;
const projects = PROJECTS.trim().split('\n').map(l => { const [n, icon, slots, out] = l.split('|'); return { n: +n, icon, slots, out: +out }; });
const projectOf = p => ({ n: +p.id.slice(1), icon: p.icon, slots: p.slots.map(x => x.need + ':' + x.cp + (x.rp ? '+' + x.rp : '')).join(' '), out: p.out || 0 });
const FINALS = { f001: '1 2 4 5', f002: '3 6 8 10', f003: '3 4 5 6', f005: '3 4 5 6', f006: '6 12 18 24', f007: '6 9 12 15', f008: '3 6 8 10', f010: '1 3 5 7', f011: '2 4 6 8' };
const TILES = 'card3 enc3 m10 mult rep2 spon uni x3 zoo';
const DONATIONS = { 1: [2, 5, 5, 7, 7, 10, 10, 12], 2: [2, 5, 7, 10, 12], 3: [2, 5, 5, 7, 7, 10, 10, 12], 4: [2, 5, 5, 7, 7, 10, 10, 12] };
// the two first-game boards, read space by space from public pictures (R rock, W water, 2 needs the upgraded Build card)
const MAPS = {
  A: { rows: ['.RWRW..WW', '.RR.....W', '.....R...', '......W..', '.....WR..', '..W.....2', '-R-W-.-2-'], left: 'isnap ienc2 im5 inccp rep2 m12 x3', zoo: 'upgrade worker cp2', uni: 'upgrade cp2', helper: 'cp2',
    bonus: { '0,0': 'rep2', '5,7': 'rep2', '1,0': 'x', '0,5': 'x', '3,4': 'x', '1,3': 'm5', '4,2': 'm5', '1,7': 'worker', '2,2': 'card', '3,5': 'card', '5,5': 'card', '2,8': 'm10' } },
  B: { rows: ['WWRW.....', 'W..R..R..', '.....W22.', '..W......', '.....RR.W', 'RW....R.W', '-R-.-R-W-'], left: 'isnap ienc2 im5 inccp worker m12 x3', zoo: 'upgrade worker cp2', uni: 'upgrade cp2', helper: 'cp2',
    bonus: { '0,4': 'x', '1,1': 'card', '1,7': 'm5', '2,2': 'card', '2,4': 'm10', '3,5': 'clever', '3,8': 'm5', '4,0': 'rep2', '4,3': 'x', '5,5': 'x', '5,7': 'rep2', '6,3': 'card' } } };
module.exports = { animals, animalOf, sponsors, sponsorOf, projects, projectOf, SOLO, ability, FINALS, TILES, DONATIONS, MAPS };
