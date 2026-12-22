// Compares our cards, perks, hit points, foes, bosses and items with the public data of the published game, by number only.
//   node test/published.js <folder with the public data>     compares, prints every difference
//   node test/published.js <folder> freeze                   also writes test/published.json (numbers and our own ids, no names)
//   node test/published.js                                   compares with test/published.json (this is the test that runs in the repo)
// Every half is turned into a bag of facts: attack / move / heal / shield / loot / range / targets / push / pull values, conditions, elements made and used, XP, lost, uses of a
// lasting card, and the numbers inside its special text. Order and wording do not count.
const fs = require('fs'), path = require('path'), { D, E } = require('./load');
const DIR = process.argv[2], OUT = path.join(__dirname, 'published.json');
const CN = { poison: 'poi', wound: 'wnd', immobilize: 'imm', disarm: 'dis', stun: 'stn', muddle: 'mud', strengthen: 'str', curse: 'crs', bless: 'bls' };
const add = (b, k, v) => { (b[k] = b[k] || []).push(v == null ? 1 : v); };
const norm = b => { const o = {}; Object.keys(b).sort().forEach(k => { o[k] = b[k].map(String).sort(); }); return o; };

// ---------- the public side ----------
function read() {
  const J = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), ls = d => fs.readdirSync(path.join(DIR, d)).filter(f => /json$/.test(f)).sort();
  const lab = J('label/en.json');
  const text = s => String(s).replace(/%data\.([^%]+)%/g, (m, k) => { const p = k.split('.'); let o = lab; for (let i = 0; i < p.length && o; i++) { if (o[p[i]] !== undefined) o = o[p[i]]; else { const rest = p.slice(i).join('.'); o = o[rest]; break; } } return typeof o === 'string' ? text(o) : ''; });
  function bag(list, b) {
    (list || []).forEach(a => {
      const v = a.value, sub = a.subActions || [], sg = a.valueType === 'minus' || a.valueType === 'subtract' ? '-' : a.valueType === 'plus' ? '+' : '', in2 = () => bag(sub, b);
      switch (a.type) {
        case 'hint': return;
        case 'attack': case 'move': case 'heal': case 'shield': case 'loot': case 'push': case 'pull': case 'range': case 'target': add(b, a.type, sg + v); break;
        case 'jump': add(b, 'jump'); break; case 'specialTarget': { const m = /Range:(\d)/.exec(v); if (m) add(b, 'range', m[1]); break; } case 'condition': add(b, 'cond', CN[v]); break;
        case 'element': (String(v).split(':')).forEach(e => add(b, a.valueType === 'minus' ? 'use' : 'make', e)); break;
        case 'card': { const p = String(v).split(':'); if (p[0] === 'experience') add(b, 'xp', +p[1]); else if (p[0] === 'slot') add(b, 'uses', 0); else if (p[0] === 'slotXp') add(b, 'uses', 1); else if (p[0] === 'lost') add(b, 'lost'); break; }
        case 'area': add(b, 'hexes', String(v).split('|').filter(x => /target/.test(x)).length); break;
        case 'custom': case 'grid': {
          const t = text(v); let m, r = /\{([a-z.]+?)(?:\.valueSign)?:([^}]+)\}|\{condition\.([a-z]+)\}|(\d+)(?:-| )(?:\{damage\}|damage)/gi;
          while ((m = r.exec(t.replace(/%game\.([^%]+)%/g, '{$1}')))) { if (m[3]) add(b, 'text', CN[m[3]] || m[3]); else if (m[4]) add(b, 'text', 'd' + m[4]); else add(b, 'text', ({ 'action.attack': 'a', damage: 'd', 'action.range': 'r', 'action.move': 'm', 'action.heal': 'h', 'action.shield': 's', 'card.experience': 'xp', 'action.push': 'push', 'action.loot': 'L' }[m[1]] || m[1]) + m[2]); }
          break;
        }
      }
      in2();
    });
    return b;
  }
  const heroes = {}, box = ls('character/deck').map(f => [J('character/deck/' + f), J('character/' + f)]);
  // our heroes in the order of the printed card numbers
  box.sort((a, b) => Math.min(...a[0].abilities.map(c => c.cardId)) - Math.min(...b[0].abilities.map(c => c.cardId)));
  ['ringer', 'ratter', 'lamp', 'warden'].forEach((h, i) => {
    const [deck, sheet] = box[i], cards = deck.abilities.slice().sort((a, b) => a.cardId - b.cardId).map(c => {
      const T = bag(c.actions, {}), B = bag(c.bottomActions, {}); if (c.lost) add(T, 'lost'); if (c.bottomLost) add(B, 'lost');
      return { no: c.cardId, l: String(c.level), i: c.initiative, top: norm(T), bot: norm(B) };
    });
    const val = t => ({ plus0: 0, plus1: 1, plus2: 2, plus3: 3, plus4: 4, minus1: -1, minus2: -2 }[t]);
    const perks = sheet.perks.map(p => ({ n: p.count, cards: p.cards.map(c => { const x = [c.count, val(c.attackModifier.type)]; (c.attackModifier.effects || []).forEach(e => { x.push(e.type === 'condition' ? CN[e.value] : e.type === 'custom' ? 'near1' : e.type === 'element' ? e.value : e.type + e.value); }); return x.join(' '); }) }));
    heroes[h] = { hand: sheet.handSize, hp: sheet.stats.map(s => s.health), cards, perks };
  });
  // foes and bosses: matched by their files in alphabetical order (the shorter opening versions are left out)
  const lv = (m, t) => m.stats.filter(s => (s.type || 'normal') === t).sort((a, b) => a.level - b.level);
  const all = ls('monster').map(f => J('monster/' + f)), foes = all.filter(m => !m.hidden && !m.boss), big = all.filter(m => m.boss);
  const row = (m, s) => { const o = { hp: s.health, mv: s.movement != null ? s.movement : m.baseStat.movement, atk: s.attack, x: [] }; const st = (s.actions || []).concat((m.baseStat.actions || []).filter(b => !(s.actions || []).some(a => a.type === b.type && (a.value === b.value || a.type === 'custom'))));
    st.forEach(a => { const t = a.type === 'custom' ? text(a.value) + (a.subActions || []).map(z => text(z.value)).join() : ''; o.x.push(a.type === 'condition' ? CN[a.value] : a.type === 'shield' ? 'shd' + a.value : /disadvantage/i.test(a.value) ? 'hard' : /advantage/i.test(a.value) ? 'adv' : 'boom' + /damage:(\d)/.exec(t)[1]); }); o.x = [...new Set(o.x)].sort(); return o; };
  const NAMES = ['hush', 'ooze', 'bat', 'ghoul', 'thrall', 'spider', 'wight', 'monk', 'mother', 'ogre', 'bandit', 'rat', 'acolyte'], out = {};
  foes.forEach((m, i) => { const dk = J('monster/deck/' + (m.deck || m.name) + '.json'); out[NAMES[i]] = { n: m.count, normal: lv(m, 'normal').map(s => row(m, s)), elite: lv(m, 'elite').map(s => row(m, s)), deck: dk.abilities.map(c => ({ i: c.initiative, sh: c.shuffle ? 1 : 0, b: norm(bag(c.actions, {})) })) }; });
  const bosses = {}; ['abbot', 'engine', 'unlit', 'matron'].forEach((b, i) => { const m = big[i]; bosses[b] = { imm: (m.baseStat.immunities || []).map(c => CN[c]).sort(), rows: m.stats.map(s => ({ hp: String(s.health), mv: s.movement == null ? null : s.movement, atk: String(s.attack), shd: ((s.actions || []).filter(a => a.type === 'shield')[0] || {}).value || 0 })) }; });
  const bdk = J('monster/deck/boss.json').abilities.map(c => ({ i: c.initiative, sh: c.shuffle ? 1 : 0, sp: (c.actions[0].type === 'special' ? c.actions[0].value : 0) }));
  const items = J('items.json').map(x => ({ id: x.id, cost: x.cost, n: x.count, slot: x.slot === 'onehand' ? 'hand' : x.slot, use: x.consumed ? 'lost' : x.spent ? 'spent' : 'always', at: x.unlockScenario ? x.unlockScenario.name : 0 }));
  return { heroes, foes: out, bosses, bossDeck: bdk, items };
}

// what our keywords say in numbers (craft.js): v = the number behind the keyword
const SAYS = { fav: 'a', fv2: 'a c:wnd push1', hit: 'a', htw: 'a c:wnd', cla: 'a', wal: 'a', agn: 'a', sp2: 'd', kb: 'd', en2: 'd', enh: 'h', end: 'c:dis -', tcr: 'c:crs r2 -', tgv: 'a r3', mst: 'a', mov: 'm', ow: 'a r5 r5', kh: 'h r2 c:bls', pal: 'c:poi h', psn: 'c:poi c:str -', shd: 's',
  atk: 'a', matk: 'a', ally: 'a', bait: 'a', grant: 'a', thorn: 'd', imm: 'c:imm -', devil: 'd c:mud', ward: 'c:poi r3 -' };
const says = (k, v) => (SAYS[k] || '').split(' ').filter(x => x && x !== '-').map(x => x.length === 1 ? x + v : x);
// ---------- our side: the same bag from our card language ----------
function gain(b, str, use) {
  String(str || '').split(';').forEach(x => {
    let m; if (!x) return;
    if ((m = /^(ring|mark|thru)(\d+)$/.exec(x))) add(b, 'text', 'd' + m[2]); else if ((m = /^aoe=(\w+)$/.exec(x))) add(b, 'hexes', D.AOE[m[1]].h.length);
    else if ((m = /^([+-]\d+)([rtw]?)$/.exec(x))) add(b, m[2] === 'r' || m[2] === 'w' ? 'range' : m[2] === 't' ? 'target' : use, +m[1]);
    else if ((m = /^xp(\d+)$/.exec(x))) add(b, 'xp', +m[1]); else if ((m = /^(push|pull)(\d+)$/.exec(x))) add(b, m[1], +m[2]);
    else if (D.COND_NAME[x]) add(b, 'cond', x); else add(b, 'other', x);
  });
}
function ours(text, foe) {
  const b = {}, T = v => add(b, 'text', v);
  E.parse(text).forEach(a => {
    const rel = a.rel ? (a.v >= 0 ? '+' : '') : '', num = rel + a.v, special = ['aff', 'give', 'force', 'fmove', 'gmove', 'dig', 'mktrap', 'rnd', 'turn', 'pers'].includes(a.t);
    if (a.t === 'move') { add(b, 'move', num); if (a.jump) add(b, 'jump'); } if (a.t === 'atk') add(b, 'attack', a.charge ? 'X' : num); if (a.t === 'heal') add(b, 'heal', num); if (a.t === 'shield') add(b, 'shield', num); if (a.t === 'loot') add(b, 'loot', num);
    if (a.t === 'infuse') add(b, 'make', a.e === 'any' ? 'wild' : a.e); if (a.t === 'xp') add(b, 'xp', a.v); if (a.t === 'lost') add(b, 'lost');
    if (a.t === 'give' || a.t === 'force') add(b, 'attack', num); if (a.t === 'gmove' || a.t === 'fmove') add(b, 'move', num); if (a.t === 'aff' && a.v) T('d' + a.v); if (a.shd) add(b, 'shield', a.shd);
    if (a.r) add(b, 'range', a.r); if (a.w > 1) add(b, 'range', a.w); if (a.reach) add(b, 'range', a.reach); if (a.within) add(b, 'range', a.within); if (a.tg) add(b, 'target', a.tg); if (a.push) add(b, 'push', a.push); if (a.pull) add(b, 'pull', a.pull);
    (a.cond || []).forEach(c => add(b, 'cond', c)); if (a.gets) add(b, 'cond', a.gets); if (a.by) add(b, 'cond', a.by); if (a.thruc) add(b, 'cond', a.thruc); if (a.t === 'selfc') add(b, 'cond', a.c);
    [a.use, a.use2, a.need].forEach(u => { if (u) { add(b, 'use', u.e === 'any' ? 'wild' : u.e); gain(b, u.b, /move$/.test(a.t) ? 'move' : a.t === 'heal' ? 'heal' : a.t === 'shield' ? 'shield' : a.t === 'aff' ? 'dmg' : 'attack'); } }); if (a.unless) add(b, 'use', a.unless);
    if (a.when) gain(b, a.when.b, a.t === 'move' ? 'move' : 'attack'); if (a.aoe && D.AOE[a.aoe]) add(b, 'hexes', D.AOE[a.aoe].h.length);
    if (a.t === 'pers' && a.n < 99) for (let i = 0; i < a.n; i++) add(b, 'uses', a.x && a.x[i] === '1' ? 1 : 0);
    if (['pers', 'rnd', 'turn', 'token'].includes(a.t)) says(a.k, a.v || 1).forEach(T); if (a.unless) add(b, 'cond', a.c); if (a.t === 'dig' && a.v > 1) add(b, 'range', a.v); if (a.wreck) T('d2'); if (a.smash) add(b, 'move', 1); if (a.leech) T('hX');
    if (a.clr) { add(b, 'cond', 'bls'); add(b, 'cond', 'poi'); } if (a.onlast && a.t === 'give') add(b, 'cond', 'poi'); if (a.lull) add(b, 'cond', 'stn'); if (a.t === 'mbless') add(b, 'cond', 'bls'); if (a.t === 'mktrap') T('d' + a.v); ['pay', 'each', 'ring', 'mark', 'thru'].forEach(k => { if (a[k]) T('d' + a[k]); });
  });
  return norm(b);
}
// What a half says in numbers, whatever the box it stands in: the special text of the public file and our tokens are laid together
const LOOSE = { attack: 'a', move: 'm', heal: 'h', shield: 's', range: 'r', loot: 'L', push: 'push', pull: 'pull', target: 't' };
function loose(b) {
  const s = []; Object.keys(b).forEach(k => b[k].forEach(v => {
    if (k === 'dmg') s.push('d' + String(v).replace('+', '')); else if (k === 'text') { const m = /^(a|m|h|s|r|d|L|push|xp)(\d+|X)$/.exec(v); if (m) s.push(m[1] + m[2]); else if (/^c:|^push/.test(v)) s.push(v); else if (Object.values(CN).includes(v)) s.push('c:' + v); }
    else if (k === 'cond') s.push('c:' + v); else if (k === 'xp') s.push('xp' + v); else if (LOOSE[k]) s.push(LOOSE[k] + String(v).replace('+', '')); else if (k === 'make' || k === 'use' || k === 'hexes' || k === 'uses' || k === 'lost') s.push(k + ':' + v);
  }));
  return s.filter(x => x !== 'r1').sort();   // range 1 and "next to" are the same thing
}
const minus = (a, b) => { const r = b.slice(); return a.filter(x => { const i = r.indexOf(x); if (i >= 0) { r.splice(i, 1); return false; } return true; }); };

function compare(P) {
  const diff = [], count = {}; let halves = 0, same = 0;
  const no = { ringer: 2, ratter: 74, lamp: 143, warden: 216 };
  Object.keys(P.heroes).forEach(h => {
    const H = D.HERO[h], Q = P.heroes[h], eq = (w, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) diff.push(h + ' ' + w + ': ours ' + JSON.stringify(a) + ' published ' + JSON.stringify(b)); };
    eq('hand', H.hand, Q.hand); eq('hit points', H.hp, Q.hp); eq('number of cards', H.cards.length, Q.cards.length);
    Q.cards.forEach((q, i) => {
      const c = H.cards[i]; if (!c) return; eq(c[0] + ' level', String(c[2]), q.l); eq(c[0] + ' number', c[3], q.i);
      ['top', 'bot'].forEach((half, j) => {
        halves++; const a = loose(ours(c[4 + j])), b = loose(q[half]), extra = minus(a, b), miss = minus(b, a), k = c[0] + ' ' + half;
        if (!extra.length && !miss.length) same++; else if (READ[k] !== undefined) { same++; READ[k + '!'] = 1; } else diff.push(k + ': ours only [' + extra + '] published only [' + miss + ']');
      });
    });
    const mine = [], pub = []; H.perks.forEach(p => mine.push((p.fx.rm || []).map(r => r.n + ' ' + r.v).concat((p.fx.add || []).map(r => [r.n, r.v].concat(r.push ? 'push' + r.push : [], r.shd ? 'shield' + r.shd : [], r.fh ? 'heal' + r.fh : [], r.near ? 'near' + r.near : [], r.c || [], r.e || []).join(' '))).join(' / ')));
    Q.perks.forEach(p => { for (let i = 0; i < p.n; i++) pub.push(p.cards.join(' / ')); }); eq('perks', mine.sort(), pub.sort()); count[h] = Q.cards.length;
  });
  const vals = r => ({ hp: r.hp, mv: r.mv, atk: r.atk, x: Object.keys(r).filter(k => !['hp', 'mv', 'atk'].includes(k) && r[k]).map(k => k === 'shd' || k === 'boom' ? k + r[k] : k).sort() });
  Object.keys(P.foes).forEach(t => {
    const Q = P.foes[t]; ['normal', 'elite'].forEach((k, e) => Q[k].forEach((r, L) => { const m = vals(D.STAT[t][e][L]); if (JSON.stringify(m) !== JSON.stringify(r)) diff.push(t + ' ' + k + ' ' + L + ': ours ' + JSON.stringify(m) + ' published ' + JSON.stringify(r)); }));
    if (D.MON[t].cnt !== Q.n) diff.push(t + ' figures ' + D.MON[t].cnt + ' published ' + Q.n);
    const key = c => c.i + (c.sh ? 's' : ''), A = D.MDECK[t].map(c => key(c) + ' ' + loose(ours(c.a, 1))).sort(), B = Q.deck.map(c => key(c) + ' ' + loose(c.b)).sort();
    A.forEach((a, i) => { if (a === B[i]) same++; else { const k = t + ' card ' + B[i].split(' ')[0]; if (READ[k] !== undefined && A[i].split(' ')[0] === B[i].split(' ')[0]) { same++; READ[k + '!'] = 1; } else diff.push(k + ': ours ' + a + ' published ' + B[i]); } halves++; });
  });
  Object.keys(P.bosses).forEach(b => { const Q = P.bosses[b], M = D.BOSS[b]; if (JSON.stringify(M.imm.slice().sort()) !== JSON.stringify(Q.imm)) diff.push(b + ' immune ' + M.imm + ' published ' + Q.imm);
    Q.rows.forEach((r, L) => [2, 3, 4].forEach(C => { const s = D.bossStats(b, L, C), f = x => Function('C', 'return ' + String(x).replace('x', '*'))(C); if (D.bossHp(b, L, C) !== f(r.hp) || s.atk !== f(r.atk) || s.mv !== r.mv || s.shd !== r.shd) diff.push(b + ' level ' + L + ' heroes ' + C + ': ours ' + D.bossHp(b, L, C) + ' ' + JSON.stringify(s) + ' published ' + JSON.stringify(r)); })); });
  const bd = l => JSON.stringify(l.map(c => [c.i, c.sh ? 1 : 0, c.sp].join()).sort()); if (bd(P.bossDeck) !== bd(D.MDECK.boss.map(c => ({ i: c.i, sh: c.sh, sp: +(/^sp(\d)/.exec(c.a) || [0, 0])[1] })))) diff.push('boss deck');
  P.items.forEach(q => { const m = D.ITEM[q.id - 1], at = D.SHOP_START.includes(m.id) ? 2 : +(Object.keys(D.SHOP_AT).find(s => D.SHOP_AT[s].includes(m.id)) || 0), a = { id: q.id, cost: m.cost, n: m.cnt, slot: m.slot, use: m.use, at }; if (JSON.stringify(a) !== JSON.stringify(q)) diff.push('item ' + q.id + ': ours ' + JSON.stringify(a) + ' published ' + JSON.stringify(q)); });
  return { diff, halves, same, count };
}
// halves whose numbers stand in a different shape on purpose; each was read side by side by hand. The text says how ours reads it.
const READ = require('./published-read.json');

const P = DIR ? read() : JSON.parse(fs.readFileSync(OUT, 'utf8'));
if (process.argv[3] === 'freeze') fs.writeFileSync(OUT, JSON.stringify(P));
const R = compare(P), hand = Object.keys(READ).filter(k => !k.endsWith('!') && READ[k + '!']).length, idle = Object.keys(READ).filter(k => !k.endsWith('!') && !READ[k + '!']);
R.diff.forEach(d => console.log(d)); idle.forEach(k => console.log('not needed in published-read.json: ' + k));
console.log('published: ' + R.same + ' of ' + R.halves + ' card halves and foe cards the same (' + hand + ' of them read by hand), differences ' + R.diff.length);
process.exit(R.diff.length || idle.length ? 1 : 0);
