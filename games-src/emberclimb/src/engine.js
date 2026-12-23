// Emberclimb engine: all state in one JSON-safe G. No DOM. Moves are plain objects. Rules and sources: rules-notes.md.
// Cards, relics and potions are lists of ops. Ops run in frames on G.b.stk; an op that needs a choice sets G.b.pk and the stack waits for a {t:'ch'} move.
// Outside fights open choices (upgrade, remove, pick 1 of 3 ...) wait in G.td and are answered with {t:'td'} moves.
(function () {
  var D = EC.D, G = null, CAP = D.CAPS, ATK = null, X9 = EC.MODES, DECKS = ['w', 's', 'a', 'm', 'n'];
  function M(id) { return !!(G.mods && G.mods.indexOf(id) >= 0); }
  function goal(id) { if (G.got) G.got[id] = 1; }
  function rnd() { var t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function ri(n) { return Math.floor(rnd() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fx(k, w, n, x, b, y) { if (G.q.length > 300) G.q.shift(); var f = { k: k, w: w, n: n, x: x, b: b || 0 }; if (y) f.y = y; G.q.push(f); }   // b = the part of a hit that Block soaked, y = why the number is not the printed one
  function own(h, r) { return h.rel.indexOf(r) >= 0; }
  function has(r) { return G.relics.indexOf(r) >= 0; }
  function hx(h) { return 'h' + G.hs.indexOf(h); }
  function ex(e) { return 'e' + G.b.en.indexOf(e); }
  function FD(e) { return D.ENEMIES[e.id]; }
  // ---------- cards
  function mk(id, u) { return { id: id, u: u ? 1 : 0, uid: ++G.uid }; }
  function eff(c) {
    var d = D.CARDS[c.id], up = c.u ? d.up || {} : {};
    var r = { id: c.id, name: d.name + (c.u ? '+' : ''), type: d.type, rar: d.rar, cost: up.c != null ? up.c : d.cost, ops: up.o || d.ops, fl: up.f != null ? up.f : d.fl, hero: d.hero, u: c.u, strike: d.strike, req: d.req, cm: up.cm || d.cm, od: up.od || d.od, os: up.os || d.os, ox: up.ox || d.ox, eot: d.eot };
    var s = JSON.stringify(r.ops); r.tgt = d.tgt || /"(dmg|dmgs|dmg2|hit|hits|vuln|weak|poison|dblPoison|corpse|judge|wallop|melt|unload|copyatk|raw|shivs)"/.test(s.replace(/\["(foe|allst|rowst|power|poisoneach)".*?\]/g, '')) ? 1 : 0;
    r.row = /"(row|rowhits|rowst|rowpoison|rawrow)"/.test(s) ? 1 : 0; if (!r.tgt && r.row && G && G.b && rowsUp() > 1) r.tgt = 1;   // with several rows you choose the row
    return r;
  }
  function isBoss(e) { return !!FD(e).boss; }
  function rowsUp() { var s = {}; alive().forEach(function (e) { if (!isBoss(e)) s[e.row] = 1; }); return Object.keys(s).length; }
  // ---------- card text, made from the same ops the engine runs. b = the hero's Strength, added to the printed hits
  var KT = { blk: 'your Block', exh: 'exhausted card', atkhand: 'Attack in hand', skillhand: 'Skill in hand', strikes: 'other strike in hand', orbs: 'orb', types: 'kind of orb', frost: 'Frost orb', light: 'Lightning orb', mir: 'Miracle', x: 'energy spent', wptok: 'Weak and Poison on it', atk: 'other Attack this turn', othert: 'other Retain card', hand: 'card in hand', powers: 'Power in play', foes: 'foe about to attack you' },
    KY = { shivyes: 'with a Shiv', full: 'at full HP', poisoned: 'if poisoned', top0: 'if your last discard costs 0', wrath: 'in Wrath', switched: 'if you changed stance', ret: 'if kept last turn', turn1: 'in the first round', rich: 'with 10 gold or more' },
    CT = { shiv: 'With a Shiv', disc: 'If you discarded this turn', wrath: 'In Wrath', calm: 'In Calm', ret: 'If kept last turn', first: 'As first card', orbs3: 'With 3 orbs', cursed: 'With a Curse', switched: 'If you changed stance' }, ORB = { L: 'Lightning', F: 'Frost', D: 'Dark' };
  function vt(v, b, pre, post) {   // a number that may grow: "Deal 2, +1 per Miracle."
    b = b || 0; if (typeof v === 'number') return [pre + ' ' + Math.max(0, v + b) + post + '.']; var m = v.m == null ? 1 : v.m;
    if (KY[v.k]) return [pre + ' ' + (v.n + b) + post + '.', '+' + m + ' ' + KY[v.k] + '.'];
    if (v.k === 'blk') return [pre + (pre === 'Deal' ? ' damage' : '') + ' equal to your Block.'];
    if (!v.n) return [pre + ' ' + m + post + ' per ' + KT[v.k] + '.'];
    return [pre + ' ' + (v.n + b) + post + '.', '+' + m + ' per ' + KT[v.k] + '.'];
  }
  function word(o, b) {
    var k = o[0], n = o[1], j = function (a) { return a.map(function (q) { return word(q, b).join(' '); }).join(' '); }, cnt = function (o, w) { return (o[1] === 'n' ? '' : ' per ' + KT[o[1]]) + (o[1] !== 'n' && o[3] ? ', +' + o[3] : ''); };
    switch (k) {
      case 'dmg': return vt(n, b, 'Deal', ''); case 'dmgs': return ['Deal ' + (n + (b || 0) * o[2]) + '.', 'Strength counts ' + o[2] + ' times here.'];
      case 'dmg2': return ['Deal ' + (n + (b || 0)) + ' to 1 or 2 foes.']; case 'hit': return ['Deal ' + (o[2] + (b || 0)) + ', ' + n + ' times.']; case 'hiteach': return ['Deal ' + (o[2] + (b || 0)) + ', ' + n + ' times, any foes.'];
      case 'hits': return ['One hit of ' + (o[2] + (b || 0)) + cnt(o, 'hit') + '.']; case 'rowhits': return o[1] === 'n' ? ['Deal ' + (o[2] + (b || 0)) + ' to a row, ' + o[3] + ' times.'] : ['Row: ' + (o[2] + (b || 0)) + cnt(o, 'hit') + '.'];
      case 'row': return typeof n === 'number' ? ['Deal ' + (n + (b || 0)) + ' to a row.'] : KY[n.k] ? vt(n, b, 'Row: deal', '') : ['Row: ' + (n.m || 1) + ' damage per ' + KT[n.k] + '.']; case 'all': return ['Deal ' + (n + (b || 0)) + ' to ALL.'];
      case 'raw': return [n + ' damage.']; case 'rawrow': return [n + ' damage to a row.']; case 'wallop': return ['Deal ' + (n + (b || 0)) + '.', 'Block equal to HP it loses.']; case 'judge': return ['A foe with ' + n + ' HP or less', 'drops to 0 HP.'];
      case 'copyatk': return ['Deal ' + (n + (b || 0)) + '.', 'Or copy the last Attack', 'of another hero this turn.']; case 'copygo': return ['Copy the last Attack of another hero.']; case 'copylast': return ['Repeat the last card that cost X.']; case 'unload': return ['Throw all Shivs: each +' + n + '.']; case 'melt': return ['Remove its Block.'];
      case 'blk': return vt(n, 0, 'Gain', ' Block'); case 'blkany': return vt(n, 0, 'Give', ' Block').concat(G && G.hs.length > 1 ? ['Any hero.'] : []); case 'dblblk': return ['Double your Block.']; case 'retort': return ['Foes about to attack you', 'take ' + n + ' per hit.']; case 'ghost': return ['Lose at most 1 HP this round.']; case 'next0': return ['Your next card costs 0.'];
      case 'str': return ['Gain ' + n + ' Strength.']; case 'strany': return ['Give ' + n + ' Strength to any hero.']; case 'strT': return vt(n, 0, 'Gain', ' Strength').concat(['Until the end of the turn.']); case 'dblStr': return ['Double your Strength.'];
      case 'vuln': return ['Vulnerable ' + n + '.']; case 'weak': return typeof n === 'number' ? ['Weak ' + n + '.'] : vt(n, 0, 'Weak', ''); case 'allst': return ['ALL foes: ' + (n === 'weak' ? 'Weak ' : 'Vulnerable ') + o[2] + '.']; case 'rowst': return ['Row: ' + (n === 'weak' ? 'Weak ' : 'Vulnerable ') + o[2] + '.'];
      case 'poison': return typeof n === 'number' ? ['Poison ' + n + '.'] : vt(n, 0, 'Poison', ''); case 'rowpoison': return ['Row: Poison ' + n + '.']; case 'poisoneach': return ['Poison 1, ' + n + ' times, any foes.']; case 'dblPoison': return [(n === 3 ? 'Triple' : 'Double') + ' its Poison.']; case 'corpse': return ['When it dies: ' + n + ' damage to its row.'];
      case 'draw': return typeof n === 'number' ? ['Draw ' + n + '.'] : ['Draw 1 per ' + KT[n.k] + '.']; case 'drawto': return ['Draw until you hold ' + n + '.']; case 'drawany': return [G && G.hs.length > 1 ? 'Any hero draws ' + n + '.' : 'Draw ' + n + '.']; case 'drawif': return ['Draw 1.', 'If a Skill: ' + j(o[2])]; case 'redraw': return ['Discard your hand, draw as many.']; case 'nodraw': return ['No more draws this turn.'];
      case 'nrg': return ['Gain ' + n + ' energy.']; case 'nrgany': return [(G && G.hs.length > 1 ? 'Any hero gains ' : 'Gain ') + n + ' energy.']; case 'dblnrg': return ['Double your energy.']; case 'mir': return typeof n === 'number' ? ['Gain ' + n + ' Miracle' + (n > 1 ? 's' : '') + '.'] : ['Gain ' + n.n + ' Miracle, +1 per energy.']; case 'scry': return ['Scry ' + n + '.'];
      case 'heal': return ['Heal ' + n + '.']; case 'healany': return ['Any hero heals ' + n + '.']; case 'loss': return ['Lose ' + n + ' HP.']; case 'gold': return ['Gain ' + n + ' gold.']; case 'shiv': return ['Gain ' + n + ' Shiv' + (n > 1 ? 's' : '') + '.'];
      case 'disc': return [(o[2] > 90 ? 'Discard any number' : 'Discard ' + o[2]) + '.'].concat(o[3] ? ['Each one: ' + j(o[3])] : []); case 'exh': return [(n ? 'Exhaust ' : 'You may Exhaust up to ') + o[2] + ' card' + (o[2] > 1 ? 's' : '') + '.'].concat(o[3] ? ['Each one: ' + j(o[3])] : []); case 'foe': return word(n, b); case 'ox': return ['Your next Attack: +1 per hit.']; case 'nc': return ['Your next card costs ' + n + '.'];
      case 'cur': return [n ? 'Look at the top ' + (n === 'p' ? 'potion.' : 'relic.') : 'See the top potion or relic.']; case 'curbuy': var ci = n === 'p' ? D.POTIONS[o[2]] : D.RELICS[o[2]]; return ['Buy ' + ci.name + ' for ' + ci.p + ' gold: ' + ci.t]; case 'curno': return ['Leave it.'];
      case 'exhnon': return ['Exhaust all non-Attacks in hand.', 'Each one: ' + j(o[1])]; case 'exhhand': return ['Exhaust your hand.', 'Each card: ' + j(o[1])]; case 'exhdraw': return ['Exhaust your draw pile.']; case 'dischand': return ['Discard your hand.']; case 'top': return ['Put 1 card on your draw pile.'];
      case 'fetch': return [({ disc: 'Discard pile', exh: 'Exhaust pile', draw: 'Draw pile' })[n] + ': take ' + o[2] + '.'].concat(({ top: ['It goes on your draw pile.'], keep: ['Keep it this turn.'], free: ['It costs 0 this turn.'], play2: ['Play it twice for free.'] })[o[3]] || []);
      case 'top0back': return ['Last discard costs 0? Take it.']; case 'all0back': return ['Take back all discarded 0-cost cards.']; case 'recycle': return ['Exhaust a card, gain its cost.']; case 'playtop': return ['Play the top ' + (n > 1 ? n + ' cards' : 'card') + ' for free.'].concat(o[2] ? ['Then Exhaust it.'] : []);
      case 'daze': return [n + ' Dazed on your draw pile.']; case 'add': return ['Add ' + o[2] + ' ' + D.CARDS[n].name + ' to your discards.'];
      case 'chan': return ['Channel ' + ORB[n] + '.']; case 'chanX': return ['Channel 1 Lightning per energy' + (o[2] ? ', +1' : '') + '.']; case 'chandie': return ['Channel an orb by the die:', '1-2 Lightning, 3-4 Frost, 5-6 Dark.']; case 'evoke': return typeof n === 'number' ? ['Evoke an orb ' + (n === 2 ? 'twice' : 'once') + '.'] : ['Evoke an orb once per energy' + (n.n ? ', +1' : '') + '.']; case 'recur': return ['Evoke an orb, then Channel it again.'];
      case 'remorbs': return ['Remove all your orbs.'].concat(n.length ? ['Each one: ' + j(n)] : []); case 'evokeall': return ['Evoke all your orbs.', 'Each one: ' + j(n)];
      case 'stance': return [({ w: 'Enter Wrath.', c: 'Enter Calm.', n: 'Leave your stance.' })[n]]; case 'keep': return ['Keep up to ' + n + ' card' + (n > 1 ? 's' : '') + '.']; case 'noplay': return ['No more cards this turn.']; case 'handfree': return ['Cards in hand cost 0 now.']; case 'nextfree': return ['Next Attack this turn costs 0.'];
      case 'twice': return ['Next ' + (n === 'A' ? 'Attack' : 'Skill') + ' is played ' + (o[2] === 2 ? '3 times' : 'twice') + '.']; case 'clearany': return [(G && G.hs.length > 1 ? 'Any hero: lose' : 'Lose') + ' all Weak and Vulnerable.']; case 'clearall': return ['All heroes lose Weak and Vulnerable.']; case 'clearself': return ['Lose all Weak and Vulnerable.'];
      case 'swaprow': return G && G.hs.length > 1 ? ['You may swap rows.'] : []; case 'choose': return ['Choose one:'].concat(o.slice(1).map(j));
      case 'if': return [CT[n] + ': ' + j(o[2])]; case 'ifelse': return [CT[n] + ': ' + j(o[2]), 'If not: ' + j(o[3])]; case 'ifdie': return ['Die ' + n + '-' + o[2] + ': ' + j(o[3])]; case 'ifkill': return ['If it dies: ' + j(o[1])]; case 'ifnone': return ['No Attack in hand: ' + j(o[2])];
      case 'face': return [({ S: 'Face the shield.', P: 'Face the spear: 2 Burn.', '-': 'Face neither.' })[n]].concat(n === 'S' ? ['It weakens you this turn.'] : []);
      case 'power': return PT(n, o[2]);
    }
    return [k];
  }
  function PT(k, n) {
    return ({ combust: ['Once a turn: ' + n + ' damage to a row.'], darkbond: ['When you Exhaust: draw 1.'], scar: ['Draw Dazed, Burn or Slimed: draw 1.'], nopain: ['When you Exhaust: 1 Block.'], firebreath: ['Draw junk or a Curse:', n + ' damage to a row.'], metal: ['End of turn: 1 Block.'], barricade: ['Your Block stays.'], pyredance: ['When you Exhaust:', n + ' damage to a row.'], corrupt: ['Skills cost 0 and Exhaust.'], ritual: ['Start of turn: 1 Strength.'], jugg: ['When you gain Block: ' + n + ' damage.'],
      keen: ['Shivs deal +1.'], distract: ['Once a turn, when you put', 'a token on a foe: 2 Block.'], footwork: ['Your cards give +1 Block.'], blades: ['Start of turn: ' + n + ' Shiv' + (n > 1 ? 's' : '') + '.'], noxious: ['Start of turn: Poison 1.'], noxrow: ['Start of turn: Row: Poison 1.'], plans: ['End of turn: keep up to ' + n + '.'], cuts: ['When you shuffle:', n + ' damage to a row.'], afterimg: ['When you discard on your turn:', '1 Block.'], envenom: ['Your hits add Poison 1.'], tools: ['Start of turn: draw 1, discard 1.'], wraith: ['Lose at most 1 HP a turn.', 'Lasts ' + n + ' turns.'],
      slots: ['+' + n + ' orb slots.'], evokeup: ['Evoked orbs give +1.'], fusion: ['1 more energy each turn.'], heat: ['Play a Power: draw ' + n + '.'], loop: ['End of turn: an orb works ' + (n > 1 ? n + ' more times.' : 'again.')], learn: ['Draw 1 more each turn.'], storm: ['Start of turn: Channel ' + n + ' Lightning.'], darkup: ['Dark orbs evoke for +' + n + '.'], buffer: ['Next HP loss is ignored' + (n > 1 ? ', ' + n + ' times.' : '.')], orbeot: ['End of turn: orbs give +1.'], echo: ['First Attack or Skill', 'each turn: played twice.'], electro: ['Lightning hits a whole row.'], staticd: ['End of turn: Lightning +' + n + '.'],
      hymn: ['Once a turn: ' + n + ' damage.', 'In Wrath +' + n + '.'], foresight: ['Before you draw: Scry ' + n + '.'], water: ['End of turn in Calm: ' + n + ' Block.'], mental: ['Change stance: ' + n + ' Block.'], nirvana: ['When you Scry: ' + n + ' Block.'], rush: ['Enter Wrath: draw ' + n + '.', 'Once a turn.'], fury: ['In Wrath hits deal +' + n + '.'], study: ['Start of turn in Calm: draw 2.'], deva: ['Start of turn: ' + n + ' Miracle' + (n > 1 ? 's' : '') + '.'], devotion: ['For ' + n + ' turns, start of turn:', '1 Miracle and draw 1.'], patient: ['Kept cards cost ' + n + ' less.'], omega: ['End of turn: ' + n + ' damage to a row.'],
      mayhem: ['Start of turn: play your top card.'], cruel: ['Put tokens on a foe:', n + ' damage to it.'], bomb: ['End of the 3rd turn:', n + ' damage to ALL.'], glory: ['Your starter strikes deal +' + n + '.', 'Your starter defends give +' + n + '.'], flair: ['End of turn, empty hand:', n + ' damage to a row.'], blade: typeof n === 'number' ? ['Your starter strikes deal +' + n + '.'] : ['Your starter strikes deal', '+1 per energy spent, +' + n.n + '.'] })[k] || [k];
  }
  var RQ = { allatk: 'Only if you hold only Attacks.', onlyatk: 'Only if you hold no other Attack.', emptydraw: 'Only with an empty draw pile.', x1: 'Spend at least 1 energy.' };
  function lines(e, b) {
    var out = [], d = D.CARDS[e.id]; if (e.req) out.push(RQ[e.req]);
    e.ops.forEach(function (o) { out = out.concat(word(o, e.type === 'A' ? b : 0)); });
    if (d.t) out = out.concat(d.t); if (e.od) out.push('Discarded by a card: ' + e.od.map(function (o) { return word(o).join(' '); }).join(' ')); if (e.ox) out.push('Exhausted: ' + e.ox.map(function (o) { return word(o).join(' '); }).join(' ')); if (e.os) out.push('Scry would discard it? Deal ' + e.os + '.');
    if (e.cm) out.push(({ powers: 'Costs 1 less per Power in play.', lost: 'Costs ' + e.cm[1] + ' if you lost HP.', lostup: 'Costs ' + e.cm[1] + ' if you lost HP.' })[e.cm[0]]);
    if (e.fl.indexOf('p') >= 0) out.push('Goes back on your draw pile.'); if (e.fl.indexOf('t') >= 0) out.push('Retain.'); if (e.fl.indexOf('x') >= 0 && e.type !== 'P') out.push('Exhaust.'); if (e.fl.indexOf('u') >= 0) out.push('Unplayable.'); if (e.fl.indexOf('e') >= 0) out.push('Ethereal.');
    return out;
  }
  // ---------- setup
  function newGame(opt) {
    opt = opt || {}; var ks = (opt.heroes && opt.heroes.length ? opt.heroes : ['w']).slice(0, 4), one = ks.length === 1;
    G = { v: 3, seed: opt.seed == null ? (Math.random() * 1e9) | 0 : opt.seed, uid: 0, q: [], msg: '', hs: [], gold: one ? 2 : 0, relics: [], pots: [], scr: 'map', b: null, rw: null, shop: null, evn: null, rest: null, td: [], at: -1, map: [], floor: 0, fights: 0, keys: {}, ch: {} };
    G.rs = G.seed | 0; G.asc = Math.max(0, Math.min(13, opt.asc | 0)); G.pslots = (G.asc >= 4 ? 2 : 3) * ks.length;
    G.rk = []; G.bk = []; G.pk = []; G.cd = []; G.ed = {}; G.enc = {}; G.rd = {}; G.rr = {};
    Object.keys(D.RELICS).forEach(function (k) { var r = D.RELICS[k]; if (r.rar === 'c') G.rk.push(k); if (r.rar === 'b') G.bk.push(k); }); Object.keys(D.POTIONS).forEach(function (k) { for (var i = 0; i < D.POTIONS[k].n; i++) G.pk.push(k); });
    D.ORDER.forEach(function (id) { var c = D.CARDS[id]; if (c.rar === 'k') for (var i = 0; i < c.n; i++) G.cd.push(id); }); [G.rk, G.bk, G.pk, G.cd].forEach(shuffle); G.lock = opt.lock || null; G.cyr = opt.chooseRelic ? 1 : 0; G.cl = G.lock && !G.lock.c ? [] : shuffle(D.ORDER.filter(function (id) { return D.CARDS[id].hero === 'n'; }));
    ks.forEach(function (k, i) { var H = D.H[k]; G.hs.push({ k: k, hp: H.hp, mhp: H.hp, deck: H.start.map(function (id) { return mk(id); }), dead: 0, row: i, rel: [] }); });
    G.hs.forEach(function (h) { h.rel.push(D.H[h.k].relic); G.relics.push(D.H[h.k].relic); }); if (one) { G.hs[0].rel.push('loaded-die'); G.relics.push('loaded-die'); }
    ks.forEach(function (k) { G.rd[k] = pool(k, 0); G.rr[k] = pool(k, 1); });
    if (G.asc >= 2) G.hs.forEach(function (h) { h.mhp--; h.hp = h.mhp; }); if (G.asc >= 5) G.hs.forEach(function (h) { h.deck.push(mk('climbers-bane')); }); if (G.asc >= 9) G.hs.forEach(function (h) { h.hp--; });
    G.got = {}; G.daily = opt.daily ? 1 : 0; G.mods = opt.daily ? [X9.MODS[ri(6)].id, X9.MODS[6 + ri(6)].id] : (opt.mods || []).slice();
    G.gentle = opt.gentle ? 1 : 0; if (G.gentle) { var GM = D.GENTLE; G.hs.forEach(function (h) { h.mhp *= GM.hp; h.hp = h.mhp; }); for (var i = 0; i < GM.pots && G.pots.length < G.pslots; i++) G.pots.push(GM.pot); }
    G.fl = opt.floors || 0; G.ehp = opt.hpPct || 100; G.fix = opt.hpPct ? 1 : 0; G.acts = opt.acts === 4 || opt.final ? 4 : Math.max(1, Math.min(3, opt.acts || 1)); G.act = 1; if (opt.startAct > 1) { G.act = Math.min(4, opt.startAct | 0); G.acts = Math.max(G.acts, G.act); }
    G.k4 = G.acts === 4 && !(opt.startAct > 1) ? 1 : 0;   // the finale needs the three keys
    G.lastStand = opt.lastStand ? 1 : 0; G.seq = opt.seq ? 1 : 0; if (opt.relic && !has(opt.relic)) gainRelic(opt.relic, 0);
    startAct(opt.boss); setMods();
    var quick = opt.quick && G.act > 1; if (quick) { G.qs = quickSteps(G.act, G.hs.map(function (h, i) { return i; })); opt = Object.assign({}, opt, { bless: 1 }); }
    if (opt.bless) { var dk = shuffle(D.BLESS.map(function (b, i) { return i; }).filter(function (i) { return !noCl(D.BLESS[i]); })); G.evn = { bl: G.hs.map(function (h, i) { return dk[i]; }), who: 0, res: null, start: 1, out: [] }; G.scr = 'event'; bless(); }
    qsNext();
    return G;
  }
  /*PART:engine-modes.js*/
  function packs(k) { var o = {}, l = function (q) { return D.ORDER.filter(function (id) { return D.CARDS[id].hero === k && D.CARDS[id].rar === q; }); }; l('u').slice(-6).forEach(function (id, i) { o[id] = 1 + (i >> 1); }); l('r').slice(-3).forEach(function (id, i) { o[id] = 1 + i; }); return o; }   // unlock packs 1-3 of a hero: which cards sit in them is not public, this split is ours
  function noCl(v) { return G.lock && !G.lock.c && JSON.stringify(v).indexOf('cless') >= 0; }
  function pool(k, rare) { var a = [], pk = G.lock ? packs(k) : {}, op = G.lock ? G.lock[k] | 0 : 3; D.ORDER.forEach(function (id) { var d = D.CARDS[id]; if ((pk[id] || 0) <= op && d.hero === k && (rare ? d.rar === 'r' : d.rar === 'c' || d.rar === 'u')) for (var i = 0; i < d.n; i++) a.push(id); }); if (!rare) a.push('ticket', 'ticket'); return shuffle(a); }   // top = end of the array
  function startAct(boss) {
    var a = G.act, bp = D.ENC.b[a]; if (G.gentle && !G.fix) G.ehp = D.GENTLE.foe[a - 1]; G.boss = boss || bp[ri(bp.length)]; G.fights = 0; G.at = -1; G.floor = 0; G.scr = 'map';
    if (a < 4) { G.enc[a] = encDeck(a); G.enc['e' + a] = shuffle(D.ENC.e[a].slice()); G.ed[a] = evDeck(a); }
    G.hs.forEach(function (h) { shuffle(G.rd[h.k]); }); if (a === 4) map4(); else if (G.fl) genMap(G.fl); else actMap(a); resetCombat();
  }
  function encDeck(a) { var o = []; D.ENC[a].concat(D.ENC[a + 'a']).forEach(function (c, i) { if (i < D.ENC[a].length ? !(c.x && G.asc >= 7) : G.asc >= 7) o.push(i); }); return shuffle(o); }
  function evDeck(a) { return shuffle(D.EVDECK[a].concat(G.asc >= 3 ? D.EVDECK[a + 'a'] : []).filter(function (k) { return !noCl(D.EVENTS[k.replace('!', '')]); })); }
  function resetCombat() { G.hs.forEach(function (h) { h.draw = []; h.hand = []; h.disc = []; h.exh = []; h.en = 0; h.blk = 0; h.st = {}; h.sT = 0; h.orbs = []; h.stance = 'n'; h.pw = {}; h.mir = 0; h.shiv = 0; h.cub = 0; h.npw = 0; h.done = 0; h.tn = tn0(); h.fl = {}; h.used = {}; }); }
  function tn0() { return { cards: 0, atk: 0, disc: 0, sw: 0 }; }
  // the act board: fixed rooms, shuffled tokens on the dark and light spaces. The finale needs the green key: one dark fight token is a burning elite until it is won
  function actMap(a) {
    var tk = { D: D.TOKENS.D.slice(), L: D.TOKENS.L.slice() }, arr = [], rows = [], v = D.MAPS[a]; v = v[ri(v.length)];
    if (G.k4 && !G.keys.e) tk.D[tk.D.indexOf('m')] = 'B'; shuffle(tk.D); shuffle(tk.L);   // the burning elite takes the place of one fight token
    v.forEach(function (s, f) { var w = s.split(' '); rows.push(w.map(function (r, i) { var t = r[0], x = tk[t] ? tk[t].pop() : t, n = { id: arr.length, f: f + 1, c: D.COLS[w.length][i], t: x === 'B' ? 'e' : x, nx: r.slice(1).split('').map(Number) }; if (x === 'B') n.burn = 1; if (M('fog') && (t === 'D' || t === 'L')) n.hid = 1; arr.push(n); return n; })); });
    G.F = rows.length; var bid = arr.length; rows.forEach(function (r, i) { r.forEach(function (n) { n.nx = rows[i + 1] ? n.nx.map(function (k) { return rows[i + 1][k].id; }) : [bid]; }); }); arr.push({ id: bid, f: G.F + 1, c: 1.5, t: 'b', nx: [] }); G.map = arr;
  }
  function map4() { var ts = ['r', 's'].concat(G.asc >= 11 ? ['e'] : [], ['b']); G.F = ts.length - 1; G.map = ts.map(function (t, i) { return { id: i, f: i + 1, c: 1.5, t: t, nx: i + 1 < ts.length ? [i + 1] : [] }; }); }
  // short climbs (lessons, story chapters): a small random web
  function genMap(F) {
    var W = 4, nodes = {}, starts = shuffle([0, 1, 2, 3]).slice(0, 3); G.F = F; starts.push(ri(4));
    starts.forEach(function (c) { var prev = null; for (var f = 1; f <= F; f++) { var key = f * 10 + c, n = nodes[key] || (nodes[key] = { f: f, c: c, nx: [], t: 'm' }); if (prev && prev.nx.indexOf(key) < 0) prev.nx.push(key); prev = n; var o = [c - 1, c, c + 1].filter(function (x) { return x >= 0 && x < W; }); c = o[ri(o.length)]; } });
    var keys = Object.keys(nodes).map(Number).sort(function (a, b) { return a - b; }), idOf = {}, arr = []; keys.forEach(function (k, i) { idOf[k] = i; });
    keys.forEach(function (k) {
      var n = nodes[k], f = n.f;
      if (f === 1) n.t = 'm'; else if (f === 5 && F >= 7) n.t = 't'; else if (f === F && F >= 3) n.t = 'r';
      else { var w = [['m', 45], ['v', 22], ['s', f >= 3 ? 7 : 0], ['r', f >= 4 && f <= 8 ? 12 : 0], ['e', f >= 3 ? 14 : 0]], tot = 0; w.forEach(function (x) { tot += x[1]; }); var r = ri(tot); for (var i = 0; i < w.length; i++) { r -= w[i][1]; if (r < 0) { n.t = w[i][0]; break; } } }
      arr.push({ id: idOf[k], f: f, c: n.c, t: n.t, nx: n.nx.map(function (x) { return idOf[x]; }) });
    });
    var bid = arr.length; arr.forEach(function (n) { if (n.f === F) n.nx = [bid]; }); arr.push({ id: bid, f: F + 1, c: 1.5, t: 'b', nx: [] }); G.map = arr;
  }
  function reachable() {
    if (G.fly) return G.map.filter(function (n) { return n.f > G.map[G.at].f; }).map(function (n) { return n.id; });
    if (G.at < 0) return G.map.filter(function (n) { return n.f === 1; }).map(function (n) { return n.id; });
    var nx = G.map[G.at].nx.slice(); if (bootsLeft()) G.map.forEach(function (n) { if (n.f === G.map[G.at].f + 1 && nx.indexOf(n.id) < 0) nx.push(n.id); }); return nx;
  }
  function bootsLeft() { return G.hs.some(function (h) { return own(h, 'feather-boots') && (G.ch['feather-boots'] == null ? 3 : G.ch['feather-boots']) > 0; }); }
  // ---------- combat helpers
  function alive() { return G.b ? G.b.en.filter(function (e) { return !e.dead; }) : []; }
  function aliveHs() { return G.hs.filter(function (h) { return !h.dead; }); }
  function rowH(r) { return G.hs.filter(function (h) { return h.row === r; })[0]; }
  function foeHero(e) { var n = G.hs.length, h = rowH(e.row % n); if (h && !h.dead) return h; for (var d = 1; d < n; d++) { h = rowH(e.row % n + d); if (h && !h.dead) return h; } for (d = 1; d < n; d++) { h = rowH(e.row % n - d); if (h && !h.dead) return h; } return aliveHs()[0]; }   // a fallen hero's foes turn to the next row
  function rowOf(e) { return alive().filter(function (t) { return isBoss(t) || (e && !isBoss(e) ? t.row === e.row : t.row === bestRow()); }); }
  function bestRow() { var s = {}, b = 0, n = -1; alive().forEach(function (e) { if (!isBoss(e)) s[e.row] = (s[e.row] || 0) + 1; }); Object.keys(s).forEach(function (r) { if (s[r] > n) { n = s[r]; b = +r; } }); return b; }
  function st(o, k) { return o.st[k] || 0; }
  function addSt(o, k, n) {
    if (!(n > 0)) return; o.st[k] = (o.st[k] || 0) + n; if ((k === 'vuln' || k === 'weak') && o.st[k] > CAP.deb) o.st[k] = CAP.deb; if (k === 'str' && o.k && o.st[k] > CAP.str) o.st[k] = CAP.str;
  }
  // a hero puts tokens on a foe (Weak, Vulnerable, Poison): the powers that watch it
  function token(h, e, k, n) {
    if (!e || e.dead || !(n > 0) || (k === 'weak' && FD(e).wall && !e.wd)) return; if (k === 'poison') { var t = 0; alive().forEach(function (x) { t += st(x, 'poison'); }); n = Math.min(n, CAP.poison - t); if (n <= 0) return; e.st.poison = st(e, 'poison') + n; if (t + n >= CAP.poison) goal('poison30'); } else { t = st(e, k); addSt(e, k, n); n = st(e, k) - t; if (n <= 0) return; }
    fx('debuff', ex(e), n, k); if (h.pw.distract && !h.tn.dis) { h.tn.dis = 1; after(h, [['blk', h.pw.distract]]); } if (h.pw.cruel) after(h, [['rawat', G.b.en.indexOf(e), h.pw.cruel * n]]);
  }
  function gain(h, n, card) {
    if (!(n > 0) || h.dead) return; if (card && h.pw.footwork) n += h.pw.footwork; var b0 = h.blk; h.blk = Math.min(CAP.blk, h.blk + n); if (h.blk >= CAP.blk) goal('blk20'); fx('blk', hx(h), n); if (h.pw.jugg && h.blk > b0) after(h, [['foe', ['raw', h.pw.jugg]]]);
  }
  function gainEn(h, n) { h.en = Math.max(h.en, Math.min(CAP.en, h.en + n)); fx('buff', hx(h), n, 'nrg'); }
  // tokens taken from another character follow their rules and share one limit: the Shiv and Miracle tokens are one supply for the whole table, as Poison is
  function held(k) { return G.hs.reduce(function (a, x) { return a + (x[k] || 0); }, 0); }
  function gainMir(h, n) { h.mir += Math.max(0, Math.min(n, CAP.mir - held('mir'))); fx('buff', hx(h), n, 'mir'); }
  function gainStr(h, n, temp) { var s0 = st(h, 'str'); addSt(h, 'str', n); if (st(h, 'str') >= CAP.str) goal('str8'); if (temp) h.sT += st(h, 'str') - s0; fx('buff', hx(h), n, 'str'); }
  function draw(h, n) {
    if (h.tn.nod) return []; var got = [];
    for (var i = 0; i < n; i++) {
      if (!h.draw.length) { if (!h.disc.length) break; h.draw = shuffle(h.disc); h.disc = []; reshuf(h); if (G.scr !== 'battle') return got; }
      var c = h.draw.pop(), d = D.CARDS[c.id]; h.hand.push(c); got.push(c); if (c.id === 'slimed' && h.en > 0 && alive().some(function (e) { return FD(e)['void'] && e.mode; })) { h.en--; h.hand.pop(); exhaust(h, c); continue; }
      if (d.type === 'X' || d.type === 'C') { if (h.pw.scar && d.type === 'X') after(h, [['draw', h.pw.scar]]); if (h.pw.firebreath) after(h, [aim(['rawrow', h.pw.firebreath])]); if (d.type === 'C' && own(h, 'hex-doll')) after(h, [['relfx', 'hex-doll'], ['strT', 1]]); }
    }
    return got;
  }
  function reshuf(h) { fx('shuf', hx(h), 0); if (own(h, 'red-skull') && !h.fl.rs) { h.fl.rs = 1; after(h, [['relfx', 'red-skull'], ['str', 1]]); } if (h.pw.cuts) after(h, [aim(['rawrow', h.pw.cuts])]); }
  function rel(h, id) { fx('rel', hx(h), 0, id); }
  function exhaust(h, c) {
    if (D.CARDS[c.id].type !== 'X') h.exh.push(c); var e = eff(c);   // Dazed, Burn and Slimed go back to their own decks, not to the Exhaust pile
    if (h.pw.nopain) after(h, [['blk', h.pw.nopain]]); if (h.pw.darkbond) after(h, [['draw', h.pw.darkbond]]); if (h.pw.pyredance) after(h, [aim(['rawrow', h.pw.pyredance])]); if (e.ox) after(h, e.ox);
  }
  function toDisc(h, c, byCard) { h.disc.push(c); if (!byCard) return; h.tn.disc++; var e = eff(c); if (h.pw.afterimg && !h.tn.ai) { h.tn.ai = 1; after(h, [['blk', h.pw.afterimg]]); } if (e.od) { if (e.fl.indexOf('x') >= 0) { h.disc.pop(); exhaust(h, c); } after(h, e.od); } }
  // the box holds 10 Daze and 36 two-sided Status cards (Burn on one side, Slime on the other): with none left the effect is ignored
  function junkLeft(id) { var k = id === 'dazed' ? ['dazed'] : ['burn', 'slimed'], n = 0; G.hs.forEach(function (h) { [h.draw, h.hand, h.disc].forEach(function (a) { (a || []).forEach(function (c) { if (k.indexOf(c.id) >= 0) n++; }); }); }); return (id === 'dazed' ? CAP.daze : CAP.status) - n; }
  function addJunk(h, id, n, where) { for (var i = 0; i < n; i++) { if (/^(dazed|burn|slimed)$/.test(id) && junkLeft(id) < 1) return; var c = mk(id); if (where === 'top') h.draw.push(c); else h.disc.push(c); } }
  function loseHp(h, n, why) {   // HP loss after Block: caps, shields and the sprite in the jar
    if (n <= 0 || h.dead) return 0; if (h.pw.buffer) { h.pw.buffer--; if (!h.pw.buffer) delete h.pw.buffer; fx('buff', hx(h), 1, 'buffer'); return 0; }
    if (h.pw.wraith || h.tn.gh) { n = Math.min(n, Math.max(0, 1 - (h.rl || 0))); if (n <= 0) return 0; } h.rl = (h.rl || 0) + n;
    h.hp -= n; h.fl.lost = 1; fx('hp', hx(h), n); if (h.hp <= 0) { h.hp = 0; killHero(h, why); } return n;
  }
  function hurtHero(h, n, ignoreBlk) { if (n <= 0 || h.dead) return 0; if (!ignoreBlk) { var a = Math.min(h.blk, n); h.blk -= a; n -= a; } return loseHp(h, n); }
  function killHero(h) {
    var fi = G.pots.indexOf('bottled-fairy'); if (fi >= 0) { potBack(G.pots.splice(fi, 1)[0]); h.hp = Math.min(2, h.mhp); fx('revive', hx(h), h.hp); return; }
    h.dead = 1; h.hand = []; fx('dead', hx(h), 0);
    if (G.lastStand && G.b && G.b.kind === 'b' && aliveHs().length) { if (G.b.cur === G.hs.indexOf(h) && G.b.ph === 'p') { h.done = 1; if (!G.b.ending) nextTurn(); } return; }   // optional rule: the others fight on
    G.killer = G.lastHit || 'self'; G.killIn = G.b ? G.b.kind : ''; G.scr = 'over'; G.won = 0; G.b = null; G.td = []; ATK = null;
  }
  // one hit: base + Strength + Wrath, then Weak -1 (floor 0), then Vulnerable x2; a Weak attacker on a Vulnerable target: neither applies
  function why(base, plus, weak, vul) { var p = plus.slice(); if (weak && vul) p.push('Weak and Vulnerable cancel'); else { if (weak) p.push('-1 Weak'); if (vul) p.push('doubled by Vulnerable'); } return p.length ? [Math.max(0, base)].concat(p).join(', ') : ''; }
  function hitCalc(d, weak, vul) { if (!(weak && vul)) { if (weak) d -= 1; d = Math.max(0, d); if (vul) d *= 2; } return Math.max(0, d); }
  function plusses(h, card, o) {
    var p = [], s = st(h, 'str'), t = 0, add = function (n, w) { if (n) { t += n; p.push((n > 0 ? '+' : '') + n + ' ' + w); } }; o = o || {};
    add(s * (o.sm || 1), 'Strength'); if (h.stance === 'w') add(1 + (h.pw.fury || 0), 'Wrath'); if (o.shiv) { add(h.pw.keen || 0, 'Keen Edge'); add(o.up || 0, 'Empty the Coat'); }
    if (h.tn.ox && card) add(1, 'Red Ox'); if (card && /-strike$/.test(card.id) && D.CARDS[card.id].rar === 's') { if (own(h, 'straw-man')) add(1, 'Straw Man'); add(h.pw.glory || 0, 'Moment of Glory'); add(h.pw.blade || 0, 'Blade of Light'); } if (own(h, 'wrist-blade') && (o.shiv || (card && card.paid === 0))) add(1, 'Wrist Blade');
    return { n: t, p: p };
  }
  function hitEnemy(h, e, base, card, o) {
    if (!e || e.dead || !G.b || G.scr !== 'battle') return 0; var ei = G.b.en.indexOf(e), d = FD(e);
    var weak = ATK ? ATK.weak : st(h, 'weak') > 0, vul; if (ATK) { ATK.any = 1; if (ATK.vt[ei] == null) ATK.vt[ei] = st(e, 'vuln') > 0; vul = ATK.vt[ei]; } else vul = st(e, 'vuln') > 0;
    var pl = plusses(h, card, o); if (d.soft) { pl.n++; pl.p.push('+1 it is slow'); } var n = h.fl.zero ? 0 : hitCalc(base + pl.n, weak, vul), y = h.fl.zero ? 'the shield stops all your damage' : why(base, pl.p, weak, vul); if (d.fly && n > 1) { n = 1; y = 'it flies: 1 at most'; }
    var a = Math.min(e.blk, n), real = n - a; e.blk -= a;
    real = foeLose(e, real, n, a, y, a > 0 && real === 0 ? 'blocked' : st(h, 'str') > 0 ? 'str' : '', 1); if (h.pw.envenom && !e.dead) after(h, [['tokat', ei, 'poison', h.pw.envenom]]); return real;   // per hit, blocked or not
  }
  // a foe loses HP: walls, half-gone foes, curl, rage, death and rebirth. Returns the HP lost
  function foeLose(e, real, n, a, y, x, hit) {
    if (e.hp <= 0) return 0;   // a boss that will rise when this card is done: the rest of the card is wasted
    var d = FD(e); if (e.faint) { real = 0; y = 'it is half gone'; } if (d.wall && !e.wd) { var w = Math.round((ascv(d) || d).wall * G.hs.length * (G.ehp || 100) / 100); if (e.hp - real < w) { real = Math.max(0, e.hp - w); y = 'its shell holds'; } }
    fx('dmg', ex(e), n, x || '', a, y); if (real <= 0) return 0;
    real = Math.min(real, e.hp); e.hp -= real; if (d.shift) { var sh = foeHero(e); if (sh) gain(sh, real); if (G.scr !== 'battle' || e.dead) return real; } if (e.hp <= 0) killE(e); else { if (d.curl && !e.curled) { e.curled = 1; after(G.hs[0], [['curl', G.b.en.indexOf(e)]]); } if (hit && d.react && ATK) ATK.re = 1; if (hit && d.rage) { addSt(e, 'str', 1); fx('buff', ex(e), 1, 'str'); } } return real;
  }
  function rawHit(e, n) { if (!e || e.dead || !(n > 0) || G.scr !== 'battle' || (G.b.cur >= 0 && G.hs[G.b.cur].fl.zero && G.b.ph === 'p')) return; var a = Math.min(e.blk, n); e.blk -= a; foeLose(e, n - a, n, a, '', ''); check(); }   // damage that is not a hit: orbs, powers, potions
  function rawRow(n, e) { rowOf(e).forEach(function (t) { rawHit(t, n); }); }
  // the second life of a boss: at once, or (late) as a new card at the start of the next round
  function rise(e) {
    var d = FD(e), v = ascv(d) || {}, h0 = d.heal0; e.hp = (v.h0 || h0.hp) * (d.pp ? G.hs.length : 1); if (G.ehp !== 100) e.hp = Math.max(1, Math.round(e.hp * G.ehp / 100)); e.mhp = Math.max(e.hp, h0.late ? e.hp : e.mhp); if (h0.late) { e.st = {}; e.blk = 0; if (v.powStr) addSt(e, 'str', Math.max.apply(null, G.hs.map(function (h) { return Object.keys(h.pw).length; }))); }
    if (h0.clr) { e.st.vuln = 0; e.st.weak = 0; } if (h0.str) addSt(e, 'str', h0.str); e.dead = 0; e.late = 0; if (d.pat2) { e.mode = 1; e.i = -1; e.sp = null; plan(e); } fx('rise', ex(e), e.hp, h0.say);
  }
  function killE(e) {
    var d = FD(e), h0 = d.heal0; e.hp = 0;
    if (h0 && !e.h0) { e.h0 = 1; if (h0.late) { e.dead = 1; e.late = 1; fx('rise', ex(e), 0, 'falls, but something stirs'); return; } if (cardFrame()) after(G.hs[0], [['rise', G.b.en.indexOf(e)]]); else rise(e); return; }
    e.dead = 1; if (e.id === 'fading-giant') goal('giant'); fx('kill', ex(e), 0); if (d.deathVuln) { var h = foeHero(e); if (h) { addSt(h, 'vuln', d.deathVuln); fx('debuff', hx(h), d.deathVuln, 'vuln'); } }
    alive().forEach(function (x) { if (FD(x).fury === e.id && x.row === e.row && !x.mode) { x.mode = 1; x.i = -1; addSt(x, 'str', 1); fx('buff', ex(x), 1, 'str'); plan(x); } }); if (e.corpse) { var n = e.corpse, r = e.row; e.corpse = 0; alive().forEach(function (t) { if (t.row === r || isBoss(t)) rawHit(t, n); }); }
  }
  function lowest() { return alive().filter(function (e, i, a) { return e.hp > 0 || a.length === 1; }).sort(function (a, b) { return a.hp + a.blk - b.hp - b.blk; })[0]; }
  function check() { if (G.scr === 'battle' && G.b && !alive().length) winBattle(); }
  // ---------- orbs: Lightning 1 at the end of the turn, 2 evoked; Frost 1 and 1 Block; Dark 3 evoked, +1 per Power in play
  function slots(h) { return (h.k === 'a' ? 3 : own(h, 'prism-shard') ? 2 : 0) + (h.pw.slots || 0); }
  // a card of the Automaton's orbs or the Monk's stances in another hero's deck brings the special relic
  function borrows(h, c) { var d = D.CARDS[c.id]; return d.hero !== h.k && (d.hero === 'a' && /"(chan|chanX|chandie|storm)"/.test(JSON.stringify([d.ops, d.up])) || d.hero === 'm' && /"stance"/.test(JSON.stringify([d.ops, d.up]))); }
  function shards() { G.hs.forEach(function (h) { if (!own(h, 'prism-shard') && h.deck.some(function (c) { return borrows(h, c); })) { h.rel.push('prism-shard'); fx('relic', hx(h), 0, 'prism-shard'); } }); }
  function chan(h, k) {
    var n = 0; G.hs.forEach(function (x) { x.orbs.forEach(function (o) { if (o.k === k) n++; }); });
    if (slots(h) < 1) return; if (h.orbs.length >= slots(h)) { run(h, [['evoke', 1], ['chan', k]]); return; } if (n >= CAP.orb[k]) return; h.orbs.push({ k: k, v: k === 'D' ? darkV(h) : 0 }); fx('orb', hx(h), 0, k);
  }
  function darkV(h) { return 3 + Object.keys(h.pw).length + (h.pw.evokeup || 0) + (h.pw.darkup || 0); }
  function evokeOne(h, o) {
    var up = h.pw.evokeup || 0; fx('evoke', hx(h), 0, o.k);
    if (o.k === 'F') gain(h, 1 + up); else if (o.k === 'L' && h.pw.electro) rawRow(2 + up); else if (alive().length === 1) rawHit(alive()[0], o.k === 'L' ? 2 + up : darkV(h)); else if (alive().length) run(h, [['foe', ['raw', o.k === 'L' ? 2 + up : darkV(h)]]]);
  }
  function orbEnd(h, o) { if (o.k === 'F') gain(h, 1 + (h.pw.orbeot || 0)); else if (o.k === 'L' && alive().length) { var n = 1 + (h.pw.orbeot || 0) + (h.pw.staticd || 0); if (h.pw.electro) rawRow(n); else if (alive().length === 1) rawHit(alive()[0], n); else run(h, [['foe', ['raw', n]]]); } }   // end of turn: the player aims, as in the book
  function setStance(h, s) {
    if (h.stance === s) return; if (h.stance === 'c') gainEn(h, 2); h.stance = s; h.tn.sw = 1; fx('stance', hx(h), 0, s);
    if (h.pw.mental) after(h, [['blk', h.pw.mental]]); if (s === 'w' && h.pw.rush && !h.tn.ru) { h.tn.ru = 1; after(h, [['draw', h.pw.rush]]); }
  }
  // ---------- numbers that depend on the table
  function val(v, h, e, X, c) { if (typeof v === 'number') return v; return (v.n || 0) + (v.m == null ? 1 : v.m) * cnt(v.k, h, e, X, c); }
  function cost0(h, c) { var e = eff(c); return e.fl.indexOf('u') < 0 && e.cost !== 'X' && cost(h, c) === 0; }
  function cnt(k, h, e, X, c) {
    var top = h.disc[h.disc.length - 1], T = function (t) { return h.hand.filter(function (x) { return D.CARDS[x.id].type === t; }).length; }, O = function (t) { return h.orbs.filter(function (o) { return o.k === t; }).length; };
    switch (k) {
      case 'blk': return h.blk; case 'exh': return h.exh.length; case 'atkhand': return T('A'); case 'skillhand': return T('S'); case 'strikes': return h.hand.filter(function (x) { return D.CARDS[x.id].strike; }).length; case 'shivyes': return h.shiv > 0 ? 1 : 0;
      case 'full': return e && e.hp === e.mhp ? 1 : 0; case 'poisoned': return e && st(e, 'poison') ? 1 : 0; case 'wptok': return e ? st(e, 'weak') + st(e, 'poison') : 0; case 'orbs': return h.orbs.length; case 'types': return (O('L') ? 1 : 0) + (O('F') ? 1 : 0) + (O('D') ? 1 : 0); case 'turn1': return G.b.turn === 1 ? 1 : 0; case 'rich': return G.gold >= 10 ? 1 : 0; case 'foes': return alive().filter(function (x) { return hitsOn(x, h); }).length; case 'frost': return O('F'); case 'light': return O('L');
      case 'mir': return h.mir; case 'x': return X || 0; case 'top0': return top && cost0(h, top) ? 1 : 0; case 'wrath': return h.stance === 'w' ? 1 : 0; case 'switched': return h.tn.sw ? 1 : 0; case 'ret': return c && c.kept ? 1 : 0; case 'othert': return h.hand.filter(function (x) { return eff(x).fl.indexOf('t') >= 0; }).length; case 'hand': return h.hand.length; case 'atk': return Math.max(0, h.tn.atk - 1);
    } return 0;
  }
  function cond(k, h, c) { return ({ shiv: h.shiv > 0, disc: h.tn.disc > 0, wrath: h.stance === 'w', calm: h.stance === 'c', ret: !!(c && c.kept), switched: h.tn.sw > 0, first: h.tn.cards === 1, orbs3: h.orbs.length >= 3, cursed: h.deck.some(function (x) { return D.CARDS[x.id].type === 'C'; }) })[k]; }
  // ---------- frames: run(h, ops) puts ops on top of the stack, pump() works it off until it is empty or a choice is open
  // the book: what a card sets off waits until the whole card is done (copies are cards of their own). Outside a card it happens at once
  function cardFrame() { for (var i = G.b ? G.b.stk.length - 1 : -1; i >= 0; i--) if (G.b.stk[i].cd) return G.b.stk[i]; return null; }
  function after(h, ops) { var f = cardFrame(); if (f) (f.tq = f.tq || []).push([G.hs.indexOf(h), ops]); else run(h, ops); }
  function run(h, ops, o) { if (G.b && ops.length) G.b.stk.push(Object.assign({ h: G.hs.indexOf(h), ops: ops, i: 0 }, o || {})); }
  function pump() {
    var g = 0; while (G.scr === 'battle' && G.b && G.b.stk.length && !G.b.pk && !G.b.dw && g++ < 4000) {
      var f = G.b.stk[G.b.stk.length - 1], h = G.hs[f.h];
      if (f.i >= f.ops.length || (h.dead && !f.sys)) { G.b.stk.pop(); if (f.a) endAtk(h, f.a); if (f.cd && f.ty === 'A') h.tn.ox = 0; if (f.fin && G.b) finish(h, f); if (G.scr === 'battle' && f.tq) f.tq.reverse().forEach(function (q) { run(G.hs[q[0]], q[1]); }); continue; }
      if (f.cd && !f.on) {   // a card or a copy begins: "no more cards" stops the later ones, each has its own target, its own Weak and counts as a card
        if (f.n2 && h.tn.nop) { f.i = f.ops.length; continue; } var al = alive(); if (f.n2 && f.tg && al.length > 1 && !f.ta) { f.ta = 1; ask(h, 'foe', 'aim', 1, 1, { op1: f.ops[0], c: f.c }); continue; }
        if (f.n2 && f.tg && al.length === 1) f.t = G.b.en.indexOf(al[0]); f.on = 1; h.tn.cards++; if (f.ty === 'A') h.tn.atk++; f.a = atk0(h);
      }
      var cf = f.sa && !f.a ? cardFrame() : null; ATK = f.a || (cf && cf.a) || null; var o = f.ops[f.i++]; exec(h, o, f); ATK = null; check();
    }
  }
  function endAtk(h, a) {   // a whole card spends one Weak and one Vulnerable per target; the answers of the foes wait until the card is done
    if (!G.b) return; if (!a.any) return; var vt = a.vt; a.any = 0; a.vt = {}; if (a.weak && h.st.weak > 0) h.st.weak--;
    Object.keys(vt).forEach(function (i) { var t = G.b.en[i]; if (vt[i] && t && !t.dead && t.st.vuln > 0) t.st.vuln--; });
    Object.keys(vt).forEach(function (i) { var t = G.b && G.b.en[i], d = t && FD(t), n = !t ? 0 : d.thorn ? Math.min(5, d.thorn + (t.th || 0)) : t.spk > 0 && !t.dead && !a.sh ? t.spk : 0;   // a Shiv is an Attack but no card: thorns answer it, the guard does not
      if (n && !h.dead && G.scr === 'battle') { fx('hitme', hx(h), n, 'spikes'); hurtHero(h, n); } });
    if (a.re && G.b && G.scr === 'battle') { a.re = 0; G.b.die = ri(6) + 1; fx('die', '', G.b.die); alive().forEach(setInt); }
  }
  function ask(h, k, act, min, max, o) { G.b.pk = Object.assign({ h: G.hs.indexOf(h), k: k, act: act, min: min, max: max, n: 0 }, o || {}); }
  function src(p) { var h = G.hs[p.h]; if (p.k === 'foe') return G.b.en; if (p.k === 'hero') return G.hs; if (p.k === 'orb') return h.orbs; if (p.k === 'opt') return p.op; return h[p.k]; }
  function okPick(p, i) {
    var a = src(p), x = a[i]; if (!x) return false; if (p.k === 'foe') return !x.dead && !(p.not && p.not.indexOf(i) >= 0); if (p.k === 'hero') return !x.dead; if (p.k === 'orb') return !(p.act === 'loop' && x.k === 'D') && a.findIndex(function (o) { return o.k === x.k; }) === i; if (p.k === 'opt') return true;
    if (p.act === 'keep') return !x.kp && eff(x).fl.indexOf('t') < 0; if (p.act === 'fetch' && p.to === 'play2') return /A|S/.test(D.CARDS[x.id].type); return true;
  }
  function exec(h, o, f) {
    if (!G.b || G.scr !== 'battle') return;
    var k = o[0], n = o[1], e = f.t != null ? G.b.en[f.t] : null, X = f.X, c = f.c, i, t, many = G.hs.length > 1, card = c ? Object.assign(eff(c), { paid: f.paid }) : null, V = function (v) { return val(v, h, e, X, c); };
    if (e && e.dead && /^(dmg|dmgs|hit|hits|raw|weak|vuln|poison|dblPoison|corpse|wallop|melt)$/.test(k)) return;
    if (k === 'disc' || k === 'redraw' || k === 'dischand') h.tn.ai = 0;   // one discard = one Block, however many cards
    switch (k) {
      case 'dmg': hitEnemy(h, e, V(n), card); break; case 'dmgs': hitEnemy(h, e, n, card, { sm: o[2] }); break;
      case 'hit': for (i = 0; i < n; i++) hitEnemy(h, e, o[2], card); break; case 'hits': for (i = 0, t = cnt(n, h, e, X, c) + (o[3] || 0); i < t; i++) hitEnemy(h, e, o[2], card); break;
      case 'hiteach': if (alive().length) { if (n > 1) run(h, [['hiteach', n - 1, o[2]]], sub(f)); if (alive().length === 1) hitEnemy(h, alive()[0], o[2], card); else ask(h, 'foe', 'op', 1, 1, { op1: ['dmg', o[2]], c: c }); } break;
      case 'dmg2': hitEnemy(h, e, n, card); if (alive().filter(function (x) { return x !== e; }).length) ask(h, 'foe', 'op', 0, 1, { op1: ['dmg', n], c: c, not: [f.t] }); break;
      // one number for the whole row: its first hit may already end the fight
      case 'row': t = V(n); rowOf(e).forEach(function (x) { hitEnemy(h, x, t, card); }); break; case 'rowhits': t = n === 'n' ? o[3] : cnt(n, h, e, X, c) + (o[3] || 0); var rw = rowOf(e); for (i = 0; i < t; i++) rw.forEach(function (x) { hitEnemy(h, x, o[2], card); }); break; case 'all': alive().forEach(function (x) { hitEnemy(h, x, n, card); }); break;
      case 'raw': rawHit(e, n); break; case 'rawat': rawHit(G.b.en[n], o[2]); break; case 'tokat': token(h, G.b.en[n], o[2], o[3]); break; case 'curl': t = G.b.en[n]; if (!t.dead) { t.blk += FD(t).curl; fx('blk', ex(t), FD(t).curl); } break; case 'rise': rise(G.b.en[n]); break; case 'rawrow': rawRow(n, e); break; case 'wallop': t = hitEnemy(h, e, n, card); gain(h, t, 1); break; case 'melt': if (e) e.blk = 0; break;
      case 'judge': if (e && !e.dead && e.hp <= n) { fx('dmg', ex(e), e.hp, '', 0, ''); killE(e); } break;
      case 'shivs': shivHit(h, e, 0); run(h, [['shivn', n - 1, 0]]); break; case 'unload': t = h.shiv; h.shiv = 0; if (t) shivHit(h, e, n); if (G.b) run(h, [['shivn', t - 1, n]]); break;   // every Shiv may take another foe
      case 'shivn': case 'shivx': if (n < 1 || !alive().length) break; if (k === 'shivn' && alive().length === 1) { for (i = 0; i < n; i++) shivHit(h, alive()[0], o[2]); break; } if (n > 1) run(h, [[k, n - 1, o[2]]]); ask(h, 'foe', 'shiv', k === 'shivx' ? 0 : 1, 1, { up: o[2] || 0, op1: ['dmg', 1] }); break;
      case 'copyatk': t = G.b.la; if (t && t.h !== G.hs.indexOf(h) && e) ask(h, 'opt', 'opt', 1, 1, { op: [[['dmg', n]], [['copygo']]], cx: sub(f) }); else hitEnemy(h, e, n, card); break; case 'copygo': t = G.b.la; if (t) run(h, eff(t.c).ops, { t: f.t, X: t.X, c: t.c, sa: 1 }); break; case 'copylast': t = G.b.lc; if (t && t.cost === X) run(h, eff(t.c).ops, { t: G.b.en[t.t] && !G.b.en[t.t].dead ? t.t : alive().length ? G.b.en.indexOf(lowest()) : null, X: t.X, c: t.c, cd: 1, ty: D.CARDS[t.c.id].type }); break;
      case 'blk': gain(h, V(n) + glory(h, card), card); break; case 'blkany': t = V(n) + glory(h, card); if (many) ask(h, 'hero', 'blk', 1, 1, { v: t, cd: card ? 1 : 0 }); else gain(h, t, card); break; case 'blkparty': if (many) aliveHs().forEach(function (x) { gain(x, o[2]); }); else gain(h, n); break; case 'dblblk': gain(h, h.blk); break;
      case 'str': gainStr(h, n); break; case 'strT': gainStr(h, V(n), 1); break; case 'strany': if (many) ask(h, 'hero', 'str', 1, 1, { v: n }); else gainStr(h, n); break; case 'dblStr': gainStr(h, st(h, 'str')); break;
      case 'weak': case 'vuln': case 'poison': token(h, e, k, V(n)); break; case 'allst': alive().forEach(function (x) { token(h, x, n, o[2]); }); break; case 'rowst': rowOf(e).forEach(function (x) { token(h, x, n, o[2]); }); break; case 'rowpoison': rowOf(e).forEach(function (x) { token(h, x, 'poison', n); }); break;
      case 'poisoneach': if (alive().length === 1) token(h, alive()[0], 'poison', n); else { if (n > 1) run(h, [['poisoneach', n - 1]]); ask(h, 'foe', 'op', 1, 1, { op1: ['poison', 1] }); } break; case 'dblPoison': if (e) token(h, e, 'poison', st(e, 'poison') * (n - 1)); break; case 'corpse': if (e) e.corpse = Math.max(e.corpse || 0, n); break;
      case 'foe': if (alive().length && G.b.ph !== 'p') run(h, [n], { t: G.b.en.indexOf(lowest()) }); else if (alive().length === 1) run(h, [n], { t: G.b.en.indexOf(alive()[0]) }); else if (alive().length) ask(h, 'foe', 'op', 1, 1, { op1: n }); break;
      case 'draw': draw(h, V(n)); break; case 'drawto': draw(h, Math.max(0, n - h.hand.length)); break; case 'drawany': if (many) ask(h, 'hero', 'draw', 1, 1, { v: n }); else draw(h, n); break; case 'drawif': t = draw(h, 1)[0]; if (t && D.CARDS[t.id].type === n) run(h, o[2], { c: c }); break;
      case 'redraw': t = h.hand.splice(0); t.forEach(function (x) { toDisc(h, x, 1); }); run(h, [['draw', t.length]]); break; case 'nodraw': h.tn.nod = 1; break;
      case 'nrg': gainEn(h, n); break; case 'nrgany': if (many) ask(h, 'hero', 'nrg', 1, 1, { v: n }); else gainEn(h, n); break; case 'dblnrg': gainEn(h, h.en); break; case 'mir': gainMir(h, V(n)); break; case 'cubes': h.cub = n; break;
      case 'scry': t = Math.min(n, h.draw.length); if (h.pw.nirvana) after(h, [['blk', h.pw.nirvana]]); if (t > 0) G.b.pk = { h: f.h, k: 'scry', n: t }; break;
      case 'heal': healH(h, n); break; case 'healany': if (many) ask(h, 'hero', 'heal', 1, 1, { v: n }); else healH(h, n); break; case 'loss': fx('hitme', hx(h), n, 'price'); loseHp(h, n); break; case 'gold': if (!noGold(h)) { G.gold += n; fx('gold', 'p', n); } break; case 'ghost': h.tn.gh = 1; h.gh = 1; break;
      case 'shiv': for (i = 0, t = 0; i < n; i++) if (held('shiv') < CAP.shiv) h.shiv++; else t++; if (n > t) fx('buff', hx(h), n - t, 'shiv'); if (t) run(h, [['shivx', t, 0]]); break;   // none left: throw it now or let it go
      case 'disc': t = Math.min(o[2], h.hand.length); if (t) ask(h, 'hand', 'disc', Math.min(n, t), t, { per: o[3] }); break; case 'exh': t = Math.min(o[2], h.hand.length); if (t) ask(h, 'hand', 'exh', Math.min(n, t), t, { per: o[3] }); break; case 'ox': h.tn.ox = 1; break; case 'nc': h.tn.nc = n; break; case 'cur': case 'curbuy': case 'curno': courier(h, o); break;
      case 'exhnon': t = h.hand.filter(function (x) { return D.CARDS[x.id].type !== 'A'; }); h.hand = h.hand.filter(function (x) { return D.CARDS[x.id].type === 'A'; }); t.forEach(function (x) { exhaust(h, x); run(h, n); }); break;
      case 'exhhand': t = h.hand.splice(0); t.forEach(function (x) { exhaust(h, x); }); for (i = 0; i < t.length; i++) n.forEach(function (q) { exec(h, q, f); }); break; case 'exhdraw': h.draw.splice(0).forEach(function (x) { exhaust(h, x); }); break; case 'dischand': t = h.hand.filter(function (x) { return eff(x).fl.indexOf('t') < 0; }); h.hand = h.hand.filter(function (x) { return eff(x).fl.indexOf('t') >= 0; }); t.forEach(function (x) { toDisc(h, x, 1); }); break;
      case 'top': t = Math.min(n, h.hand.length); if (t) ask(h, 'hand', 'top', t, t); break; case 'keep': t = h.hand.filter(function (x) { return !x.kp && eff(x).fl.indexOf('t') < 0; }).length; if (t) ask(h, 'hand', 'keep', 0, Math.min(n, t)); break;
      case 'fetch': t = Math.min(o[2], h[n].length); if (o[3] === 'play2') t = h.draw.some(function (x) { return /A|S/.test(D.CARDS[x.id].type); }) ? 1 : 0; if (t) ask(h, n, 'fetch', t, t, { to: o[3] }); break;
      case 'top0back': if (cnt('top0', h)) h.hand.push(h.disc.pop()); break; case 'all0back': t = h.disc.filter(function (x) { return cost0(h, x); }); h.disc = h.disc.filter(function (x) { return !cost0(h, x); }); h.hand = h.hand.concat(t); break; case 'recycle': if (h.hand.length) ask(h, 'hand', 'recycle', 1, 1); break;
      case 'playtop': if (n > 1) run(h, [['playtop', n - 1, o[2]]]); t = topCard(h); if (t) playFree(h, t, o[2]); break;
      case 'daze': addJunk(h, 'dazed', n, 'top'); fx('add', hx(h), n, 'Dazed'); break; case 'add': addJunk(h, n, o[2], o[3]); fx('add', hx(h), o[2], D.CARDS[n].name); break;
      case 'chan': chan(h, n); break; case 'chanX': t = X + (o[2] || 0); if (t > 0) { var ch = []; while (t--) ch.push(['chan', n]); run(h, ch); } break; case 'chandie': chan(h, G.b.die <= 2 ? 'L' : G.b.die <= 4 ? 'F' : 'D'); break;
      case 'evoke': t = V(n); if (!h.orbs.length || t < 1) break; if (cnt('types', h) === 1) evokeN(h, 0, t, o[2]); else ask(h, 'orb', 'evoke', 1, 1, { v: t, re: o[2] }); break; case 'recur': if (h.orbs.length) run(h, [['evoke', 1, 1]]); break;
      case 'remorbs': t = h.orbs.length; h.orbs = []; for (i = 0; i < t; i++) run(h, n); break; case 'evokeall': t = h.orbs.splice(0); t.forEach(function (x) { evokeOne(h, x); run(h, n); }); break;
      case 'stance': setStance(h, n); break; case 'noplay': h.tn.nop = 1; break; case 'handfree': h.hand.forEach(function (x) { x.free = 1; }); break; case 'nextfree': h.tn.nf = 1; break; case 'twice': h.tn['tw' + n] = (h.tn['tw' + n] || []).concat(o[2]); break; case 'blkkeep': h.fl.bk = 1; break;
      case 'clearany': if (many) ask(h, 'hero', 'clear', 1, 1); else { h.st.weak = 0; h.st.vuln = 0; } break; case 'clearself': h.st.weak = 0; h.st.vuln = 0; break; case 'clearall': G.hs.forEach(function (x) { x.st.weak = 0; x.st.vuln = 0; }); break;
      case 'swaprow': if (many) ask(h, 'hero', 'swap', 0, 1); break; case 'choose': ask(h, 'opt', 'opt', 1, 1, { op: o.slice(1), cx: sub(f) }); break; case 'next0': h.tn.nc = 0; break; case 'retort': alive().forEach(function (x) { t = hitsOn(x, h) * n; if (t) rawHit(x, t); }); break;
      case 'if': if (cond(n, h, c)) run(h, o[2], sub(f)); break; case 'ifelse': run(h, cond(n, h, c) ? o[2] : o[3], sub(f)); break; case 'ifdie': if (G.b.die >= n && G.b.die <= o[2]) run(h, o[3], sub(f)); break; case 'ifkill': if (e && e.dead) run(h, n); break; case 'ifnone': if (!cnt(n === 'A' ? 'atkhand' : 'skillhand', h)) run(h, o[2]); break;
      case 'power': t = V(o[2]); h.pw[n] = (h.pw[n] || 0) + t; if (n === 'bomb') h.pw.bombT = 3; if (n === 'echo') h.tn.ec = 1; fx('buff', hx(h), t, 'power'); break; case 'pots': for (i = 0; i < n; i++) gainPot(); break; case 'setdie': break;
      // round machinery
      case 'reset': resetTurn(h); break; case 'hand5': draw(h, 5 + (own(h, 'gale-cloak') ? 1 : 0) + (h.pw.learn || 0)); if (G.b) fx('turn', hx(h), G.b.turn); break; case 'die': G.b.die = G.lucky ? 6 : ri(6) + 1; G.lucky = 0; fx('die', '', G.b.die); G.b.dw = dieMoves().length ? 1 : 0; break; case 'plans': G.b.die = 0; alive().forEach(plan); break; case 'faces': alive().forEach(function (e) { if (e.intent && e.intent.die) setInt(e); }); alive().forEach(function (x) { var cf = FD(x).conf, t = cf && foeHero(x); if (t) t.tn.nc = cf[Math.floor((G.b.die - 1) / 2)]; }); break; case 'facing': facing(h); break; case 'face': face(h, n); break; case 'sot': sot(h); break; case 'dierel': dieRel(h); break; case 'again': again(h, n, o[2]); break; case 'eot': eot(h); break; case 'eot2': eot2(h); break; case 'loop': t = h.orbs.filter(function (q) { return q.k !== 'D'; }); if (n < 1 || !t.length) break; if (n > 1) run(h, [['loop', n - 1]]); if (t.every(function (q) { return q.k === t[0].k; })) orbEnd(h, t[0]); else ask(h, 'orb', 'loop', 1, 1, { v: 0 }); break; case 'ptick': poisonTick(); break; case 'next': h.done = 1; nextTurn(); break; case 'foes': foesTurn(); break;
    }
  }
  // the last elite: every hero turns to one of the two (two heroes each at most) and feels it at once
  function facing(h) {
    var op = []; alive().forEach(function (e) { var k = FD(e).facing; if (k && G.hs.filter(function (x) { return x.face === k; }).length < 2) op.push([['face', k]]); }); if (op.length === 1 && G.hs.length === 1 && alive().filter(function (e) { return FD(e).facing; }).length === 1) op.push([['face', '-']]);
    if (op.length === 1) run(h, op[0]); else if (op.length) ask(h, 'opt', 'opt', 1, 1, { op: op });
  }
  function face(h, k) { h.face = k; if (k === 'P') { addJunk(h, 'burn', 2, 'disc'); fx('add', hx(h), 2, 'Burn'); return; } if (k !== 'S') return; var e = alive().filter(function (x) { return FD(x).facing === 'S'; })[0]; if (!e) return; if (e.i === 0) h.en = Math.max(0, h.en - 1); else if (e.i === 1) h.tn.nod = 1; else h.fl.zero = 1; }
  function sub(f) { return { t: f.t, X: f.X, c: f.c, sa: 1, paid: f.paid }; }
  function glory(h, card) { return card && h.pw.glory && /-defend$/.test(card.id) ? h.pw.glory : 0; }
  // how many hits this foe is about to land on this hero
  function hitsOn(x, h) { var it = x.intent; if (!it || !it.atk || (it.guard && !(x.blk > 0))) return 0; var me = isBoss(x) || foeHero(x) === h; if (it.face) return h.face === FD(x).facing ? it.hits || 1 : 0; return (it.all || me ? it.hits || 1 : 0) + (it.then && (it.then.all || me) ? 1 : 0); }
  function atk0(h) { return { weak: st(h, 'weak') > 0, vt: {}, any: 0 }; }
  function shivHit(h, e, up) { if (!e || e.dead) return; var k = ATK, at = ATK = atk0(h); at.sh = 1; h.tn.atk++; h.tn.shivs = (h.tn.shivs || 0) + 1; if (h.tn.shivs >= 7) goal('shiv7'); hitEnemy(h, e, 1, null, { shiv: 1, up: up }); ATK = k; endAtk(h, at); check(); }
  function healH(h, n) { if (h.dead) return; var m = own(h, 'pain-mark') ? Math.min(6, h.mhp) : h.mhp, a = Math.min(n, Math.max(0, m - h.hp)); h.hp += a; if (a) fx('heal', hx(h), a); return a; }
  function evokeN(h, i, n, again) { var o = h.orbs.splice(i, 1)[0]; if (again) run(h, [['chan', o.k]]); while (n--) evokeOne(h, o); }
  function topCard(h) { if (!h.draw.length && h.disc.length) { h.draw = shuffle(h.disc); h.disc = []; reshuf(h); } return h.draw.pop(); }
  function choose(i) {
    var p = G.b.pk, h = G.hs[p.h], a = src(p), x;
    if (i < 0) { G.b.pk = null; if (p.k === 'draw') { shuffle(h.draw); reshuf(h); } return; } x = a[i]; p.n++; var end = p.n >= p.max, op = null;
    if (p.act === 'aim') { G.b.pk = null; G.b.stk[G.b.stk.length - 1].t = i; return; } if (p.act === 'shiv') { G.b.pk = null; shivHit(h, x, p.up); return; }
    if (p.act === 'op') { G.b.pk = null; var inC = cardFrame(); run(h, [p.op1], { t: i, c: p.c, a: p.op1[0] === 'dmg' && !inC ? atk0(h) : undefined, sa: inC ? 1 : 0 }); return; }
    if (p.k === 'hero') { G.b.pk = null; if (p.act === 'blk') gain(x, p.v, p.cd && x === h); else if (p.act === 'str') gainStr(x, p.v); else if (p.act === 'draw') draw(x, p.v); else if (p.act === 'nrg') gainEn(x, p.v); else if (p.act === 'heal') healH(x, p.v); else if (p.act === 'clear') { x.st.weak = 0; x.st.vuln = 0; } else if (p.act === 'swap') { var r = x.row; x.row = h.row; h.row = r; alive().forEach(function (e) { if (e.intent) e.intent.tg = G.hs.indexOf(foeHero(e)); }); } return; }
    if (p.k === 'orb') { G.b.pk = null; if (p.act === 'loop') orbEnd(h, h.orbs[i]); else evokeN(h, i, p.v, p.re); return; } if (p.k === 'opt') { G.b.pk = null; run(p.own ? G.hs[p.own[i]] : h, p.op[i], p.cx); return; }
    if (p.act === 'keep') { x.kp = 1; if (end) G.b.pk = null; return; }
    a.splice(i, 1); if (end) G.b.pk = null;
    if (p.act === 'disc') { toDisc(h, x, 1); op = p.per; } else if (p.act === 'exh') { exhaust(h, x); op = p.per; } else if (p.act === 'top') h.draw.push(x); else if (p.act === 'recycle') { var e = eff(x); exhaust(h, x); if (e.cost === 'X') gainEn(h, h.en); else if (e.cost > 0) gainEn(h, e.cost); }
    else if (p.act === 'fetch') { if (p.k === 'draw' && end) { shuffle(h.draw); reshuf(h); } if (p.to === 'top') h.draw.push(x); else if (p.to === 'play2') playFree(h, x, 0, 1); else { if (p.to === 'free') x.free = 1; if (p.to === 'keep') x.kp = 1; h.hand.push(x); } }
    if (op) run(h, op); if (G.b && G.b.pk && !src(p).some(function (y, j) { return okPick(p, j); })) G.b.pk = null;
  }
  // ---------- battle flow
  // id, id@version, or id+ = the next card of that name in the Summons deck (null when none is left)
  function mkEnemy(id, row) {
    var v = null, m, S = G.sup = G.sup || {}; if (id === 'imps') { S.imps = S.imps || shuffle(D.IMPS.slice()); id = S.imps.pop(); if (!id) return null; }
    m = id.split('@'); if (m[1]) { id = m[0]; v = m[1]; } else if (/\+$/.test(id)) { id = id.slice(0, -1); S[id] = S[id] || shuffle(D.ENEMIES[id].sup.slice()); v = S[id].pop(); if (!v) return null; }
    var d = D.ENEMIES[id], A = ascv(d) || {}, hp = v ? d.vr[v].hp || d.hp : A.hp || d.hp, k = G.hs.length; hp = typeof hp === 'number' ? hp * (d.pp ? k : 1) : hp[k - 1]; if (G.ehp !== 100) hp = Math.max(1, Math.round(hp * G.ehp / 100));
    var e = { id: id, hp: hp, mhp: hp, blk: d.b0 || 0, st: {}, i: -1, intent: null, dead: 0, spk: 0, row: row || 0, mode: 0 }; if (v) e.v = v; if (d.beat) e.beat = d.beat; return e;
  }
  function ascv(d) { var r = null; (d.A || []).forEach(function (a) { if (G.asc >= a.min) r = a; }); return r; }
  function patOf(e) { var d = FD(e), A = ascv(d) || {}; if (e.mode && d.pat2) return A.pat2 || d.pat2; return e.v ? d.vr[e.v].pat || d.pat : A.pat || d.pat; }
  // moves the cube one step (one-time steps are not met again), then reads the move
  function plan(e) {
    var d = FD(e), pat = patOf(e), n = 0; if (d.hide && e.mode && e.i + 1 >= pat.length) { e.mode = 0; e.spk = 0; e.i = -1; e.sp = null; pat = patOf(e); }
    do e.i = (e.i + 1) % pat.length; while (pat[e.i].g && e.sp && e.sp.indexOf(e.i) >= 0 && n++ < 9);
    if (d.needsum && e.i === pat.length - 1 && !alive().some(function (x) { return x.sm; })) e.i = 0; if (pat[e.i].g) e.sp = (e.sp || []).concat(e.i); setInt(e);
  }
  function setInt(e) {
    var d = FD(e), pat = patOf(e), step = pat[e.i % pat.length], dn = 0; if (step.die) { dn = G.b.die || 1; if (!G.b.die) { e.intent = { die: 1, wait: 1, tg: G.hs.indexOf(foeHero(e)) }; if (d.faint) e.faint = G.b.turn % 2 === 0 ? 1 : 0; return; } var L = step.die.length; step = step.die[Math.floor((dn - 1) * L / 6)]; }
    e.intent = JSON.parse(JSON.stringify(step)); if (dn) e.intent.die = dn; var h = foeHero(e); e.intent.tg = h ? G.hs.indexOf(h) : 0; if (d.faint) e.faint = G.b.turn % 2 === 0 ? 1 : 0;
  }
  function pendingSplit() { return !!(G.b && G.b.en.some(function (e) { return e.dead && ((FD(e).split && !e.splitDone) || e.late); })); }
  function doSplits() {
    G.b.en.slice().forEach(function (e) { var d = FD(e), k = 0; if (e.late) { rise(e); return; } if (!e.dead || !d.split || e.splitDone) return; e.splitDone = 1; aliveHs().forEach(function (h) { d.split.forEach(function (id) { var s = mkEnemy(id, h.row); if (!s) return; s.spawn = 1; k++; if (s.id === 'bile-blob' && (ascv(d) || {}).blobStr) addSt(s, 'str', 1); G.b.en.push(s); }); }); fx('split', ex(e), k, e.id); });
  }
  function startBattle(kind, o) {
    shards(); o = o || {}; var en = [], n = G.hs.length, rw = [], a = Math.min(3, G.act), add = function (ids, r) { ids.forEach(function (id) { var m = mkEnemy(id, r); if (m) en.push(m); }); }; resetCombat(); G.sup = {}; G.b0first = 0;
    if (G.tutHp && G.tutHp[G.floor]) G.ehp = G.tutHp[G.floor];
    if (G.tutEnc && G.tutEnc[G.floor]) { add(G.tutEnc[G.floor], 0); rw = [{ g: 1, c: 1 }]; }
    else if (kind === 'm') {
      G.b0first = G.fights === 0 && G.act === 1 ? 1 : 0; var fd = G.b0first ? shuffle(D.ENC.first.slice()) : null;
      for (var r = 0; r < n; r++) { var cd; if (fd) cd = fd[r]; else { if (!G.enc[a] || !G.enc[a].length) G.enc[a] = encDeck(a); cd = D.ENC[a].concat(D.ENC[a + 'a'])[G.enc[a].pop()]; } rw.push(cd); add(n === 1 && cd.solo ? cd.f.slice(0, cd.solo) : cd.f, r); }
    } else if (kind === 'e') {
      var id = o.id || (G.act === 4 ? 'ember-shield' : null); if (!id) { if (!G.enc['e' + a] || !G.enc['e' + a].length) G.enc['e' + a] = shuffle(D.ENC.e[a].slice()); id = G.enc['e' + a].pop(); } var d = D.ENEMIES[id];
      if (d.rowsum) for (var q = 0; q < n; q++) add(d.rowsum, q); if (d.fill) for (var s = 0; s < 3 * n - 1; s++) add([d.fill[s % 2]], Math.floor(s / 3)); if (d.with) add([d.with], 0); add([id], n - 1);
    } else { var bd = D.ENEMIES[o.id || G.boss]; if (bd.start) for (var z = 0; z < n; z++) for (var y = 0; y < bd.start[1]; y++) add([bd.start[0]], z); add([o.id || G.boss], 0); if (bd.pair) add([bd.pair], 0); }
    G.b = { en: en, turn: 0, ph: 'p', cur: 0, kind: kind, die: 0, pk: null, dw: 0, stk: [], rw: rw, xr: o.xr || 0, burn: o.burn || 0 }; G.scr = 'battle'; G.fights++;
    G.hs.forEach(function (h) { if (h.dead) return; h.deck.forEach(function (c) { delete c.free; delete c.kept; delete c.kp; }); h.draw = shuffle(h.deck.slice()); if (o.burn) { addJunk(h, 'burn', 2, 'top'); shuffle(h.draw); } });
    beginRound(); pump();
  }
  function beginRound() {
    var b = G.b, ops = []; b.turn++; b.ph = 'p'; b.cur = -1; b.la = null; b.lc = null; if (pendingSplit()) doSplits(); if (alive().some(function (e) { return FD(e).regrow; })) b.en.forEach(function (e) { if (e.dead && FD(e).regrow) back(e, FD(e).regrow, 'grows back'); });
    var seq = G.seq && G.hs.length > 1; b.on = {}; G.hs.forEach(function (h, i) { if (h.dead) return; h.done = 0; if (!seq) clearBlk(h); });
    if (seq) { b.stk.push({ h: 0, ops: [['plans']].concat(turnOps(seatOrder()[0], 1), [['go']]), i: 0, sys: 1 }); return; }
    aliveHs().forEach(function (h) { ops.push(['as', G.hs.indexOf(h), [['reset']].concat(h.pw.foresight ? [['scry', h.pw.foresight]] : [], [['hand5']])]); }); ops.push(['plans'], ['die'], ['faces']); aliveHs().forEach(function (h) { ops.push(['as', G.hs.indexOf(h), [['sot'], ['dierel']]]); }); aliveHs().forEach(function (h) { h.face = 0; if (alive().some(function (e) { return FD(e).facing; })) ops.push(['as', G.hs.indexOf(h), [['facing']]]); }); ops.push(['go']);
    b.stk.push({ h: 0, ops: ops, i: 0, sys: 1 });
  }
  function clearBlk(h) { if (G.b.turn > 1 && !h.pw.barricade) { if (h.fl.bk === 1) h.fl.bk = 2; else h.blk = 0; } }
  // optional rule, sequential turns: the bottom row starts, then the rows above; block, cards, energy and triggers happen on your own turn, the die is rolled in the first turn of the round only
  function seatOrder() { return aliveHs().sort(function (a, b) { return b.row - a.row; }); }
  function turnOps(h, first) {
    var i = G.hs.indexOf(h); G.b.on[i] = 1; h.face = 0;
    return [['as', i, [['unblk'], ['reset']].concat(h.pw.foresight ? [['scry', h.pw.foresight]] : [], [['hand5']])]].concat(first ? [['die'], ['faces']] : [], [['as', i, [['sot'], ['dierel']]]], alive().some(function (e) { return FD(e).facing; }) ? [['as', i, [['facing']]]] : []);
  }
  var exec0 = exec; exec = function (h, o, f) { if (o[0] === 'unblk') clearBlk(h); else if (o[0] === 'as') { if (!G.hs[o[1]].dead) run(G.hs[o[1]], o[2]); } else if (o[0] === 'go') { nextTurn(); } else exec0(h, o, f); };
  function resetTurn(h) {
    h.fl.zero = 0;
    var left = own(h, 'frozen-milk') && G.b.turn > 1 ? h.en : 0, boss = 0; h.rel.forEach(function (r) { boss += D.RELICS[r].en || 0; }); h.en = Math.min(CAP.en, 3 + boss + (h.pw.fusion || 0) + left); h.tn = tn0(); h.rl = 0; h.gh = 0; if (own(h, 'pain-mark') && h.hp > 6) h.hp = 6;
  }
  // start of the turn after the die: powers first, then (round 1) the start-of-fight relics
  function sot(h) {
    var p = h.pw, o = []; if (p.ritual) o.push(['str', p.ritual]); if (p.blades) o.push(['shiv', p.blades]); if (p.noxious) o.push(['foe', ['poison', p.noxious]]); if (p.noxrow) o.push(['rowpoison', p.noxrow]); if (p.study && h.stance === 'c') o.push(['draw', p.study]); if (p.tools) o.push(['draw', p.tools], ['disc', p.tools, p.tools]);
    if (p.storm) for (var i = 0; i < p.storm; i++) o.push(['chan', 'L']); if (p.deva) o.push(['mir', p.deva]); if (p.devotion) { o.push(['mir', 1], ['draw', 1]); if (!--p.devotion) delete p.devotion; } if (p.mayhem) o.push(['playtop', p.mayhem, 0]); if (p.wraith && h.wr) { if (!--p.wraith) delete p.wraith; } h.wr = p.wraith ? 1 : 0;
    if (G.b.turn === 1) h.rel.forEach(function (r) { var d = D.RELICS[r]; if (d.sc) { o.push(['relfx', r]); o = o.concat(d.sc); } }); run(h, o.map(function (x) { return x; }));
  }
  var exec1 = exec; exec = function (h, o, f) { if (o[0] === 'relfx') rel(h, o[1]); else if (o[0] === 'bombs') { alive().forEach(function (e) { rawHit(e, o[1]); }); if (h.pw) { delete h.pw.bomb; delete h.pw.bombT; } } else exec1(h, o, f); };
  function dieRows(r) { var d = D.RELICS[r]; return d.alt || (d.die ? [d.die] : []); }
  function dieRel(h) { var o = [], n = G.b.die; h.rel.forEach(function (r) { dieRows(r).forEach(function (x) { if (x.faces.indexOf(n) >= 0) { o.push(['relfx', r]); if (x.again) o.push(['again', r, x]); else o = o.concat(x.do); } }); }); run(h, o); }
  // trigger a die relic of any hero, whatever its number (or, with 2, a row that has a 2); its owner gets the effect
  function again(h, r, row) {
    var op = [], own = [], me = G.hs.indexOf(h); if (row.or) { op.push(row.or); own.push(me); }
    aliveHs().forEach(function (x) { x.rel.forEach(function (q) { dieRows(q).forEach(function (y) { if (y.again || (q === r && !(row.again === 1 && !row.or)) || (row.again === 2 && y.faces.indexOf(2) < 0)) return; op.push([['relfx', q]].concat(y.do)); own.push(G.hs.indexOf(x)); }); }); });
    if (op.length === 1) run(G.hs[own[0]], op[0]); else if (op.length) ask(h, 'opt', 'opt', row.or ? 1 : 0, 1, { op: op, own: own, rel: 1 });
  }
  // the peddler's friend: the top potion or relic, to buy or to put away
  function courier(h, o) {
    var k = o[1], id = o[2], hi = G.hs.indexOf(h); if (!k) { ask(h, 'opt', 'opt', 0, 1, { op: [[['cur', 'p']], [['cur', 'r']]] }); return; }
    if (o[0] === 'cur') { id = k === 'p' ? drawPot() : topRelic(); if (!id) return; var c = (k === 'p' ? D.POTIONS : D.RELICS)[id], can = G.gold >= c.p && !(k === 'p' && (G.pots.length >= G.pslots || own(h, 'dry-cork'))); ask(h, 'opt', 'opt', 1, 1, { op: (can ? [[['curbuy', k, id]]] : []).concat([[['curno', k, id]]]) }); return; }
    if (o[0] === 'curno') { if (k === 'p') potBack(id); else G.rk.unshift(id); return; } if (k === 'p') { G.gold -= D.POTIONS[id].p; G.pots.push(id); } else { G.gold -= D.RELICS[id].p; gainRelic(id, hi); }
  }
  function topRelic() { var id = G.rk.pop(); if (id === 'lucky-coin') { G.rk.unshift(id); id = G.rk.pop(); } return id; }   // the coin is never for sale
  function nextTurn() {
    var c = -1; G.hs.forEach(function (h, i) { if (c < 0 && !h.dead && !h.done) c = i; });
    if (G.seq && G.hs.length > 1) { var w = seatOrder().filter(function (h) { return !h.done; })[0]; c = w ? G.hs.indexOf(w) : -1; if (c >= 0 && !G.b.on[c]) { G.b.cur = -1; G.b.stk.push({ h: 0, ops: turnOps(w).concat([['go']]), i: 0, sys: 1 }); return; } }
    if (c >= 0) { G.b.cur = c; return; } if (!seqOn()) return endAll(); poisonTick(); if (G.scr === 'battle') foesTurn(); }
  function seqOn() { return G.seq && G.hs.length > 1; }
  // the shared end of the turn. The players choose the order of their end-of-turn effects: whatever can end the fight (orbs, Powers, Poison) comes before what hurts them (Wrath, Burn)
  function endAll() {
    if (G.b.ending) return; G.b.ending = 1; G.b.cur = -1; var A = aliveHs().map(function (h) { return G.hs.indexOf(h); }), as = function (f) { return A.map(function (i) { return ['as', i, f(G.hs[i])]; }); };
    G.b.stk.push({ h: 0, sys: 1, i: 0, ops: as(function (h) { return (h.pw.plans ? [['keep', h.pw.plans]] : []).concat([['eot']]); }).concat([['ptick']], as(function () { return [['eot2']]; }), [['foes']]) });
  }
  function foesTurn() { alive().forEach(function (e) { if (e.beat) aliveHs().forEach(function (h) { if (G.scr !== 'battle') return; fx('hitme', hx(h), e.beat, 'beat'); hurtHero(h, e.beat); }); }); if (G.scr !== 'battle') return; G.b.ph = 'e'; G.b.cur = -1; G.b.ending = 0; order(); }
  function eot(h) {
    var p = h.pw, o = [], k; if (own(h, 'dull-rock') && !h.blk) { rel(h, 'dull-rock'); gain(h, 1); } h.orbs.slice().forEach(function (x) { orbEnd(h, x); }); if (p.loop && h.orbs.length) { o.push(['loop', p.loop]); }
    if (G.scr !== 'battle') return; if (p.metal) gain(h, p.metal); if (p.water && h.stance === 'c') gain(h, p.water); powUses(h).forEach(function (k) { o = o.concat(powOps(h, k)); }); if (p.omega) o.push(aim(['rawrow', p.omega])); if (p.flair && !h.hand.length) o.push(aim(['rawrow', p.flair])); if (p.bomb && !--p.bombT) o.push(['bombs', p.bomb]);
    if (G.scr !== 'battle') return; h.rel.forEach(function (r) { if (D.RELICS[r].eot) { rel(h, r); o = o.concat(D.RELICS[r].eot); } }); run(h, o);
  }
  // Powers that work once a turn when their hero wants (the end of the turn does what is left), and end-of-turn damage: the player aims
  function aim(op) { return op[0] === 'rawrow' && rowsUp() < 2 ? op : ['foe', op]; }
  function powUses(h) { return ['combust', 'hymn'].filter(function (k) { return h.pw[k] && !h.tn['p' + k]; }); }
  function powOps(h, k) { h.tn['p' + k] = 1; return [aim(k === 'combust' ? ['rawrow', h.pw.combust] : ['raw', h.pw.hymn * (h.stance === 'w' ? 2 : 1)])]; }
  function eot2(h) {
    var hi = hx(h); if (h.stance === 'w') { fx('hitme', hi, 1, 'wrath'); hurtHero(h, 1); }
    h.hand.slice().forEach(function (c) { var q = D.CARDS[c.id].eot; if (!q || h.dead || G.scr !== 'battle' || (q.few && h.hand.length > q.few)) return; if (q.blk) h.blk = Math.max(0, h.blk - q.blk); if (q.dmg) { fx('hitme', hi, q.dmg, 'burn'); hurtHero(h, q.dmg); } if (q.hp) { fx('hitme', hi, q.hp, 'price'); loseHp(h, q.hp); } if (q.weak) addSt(h, 'weak', q.weak); if (q.vuln) addSt(h, 'vuln', q.vuln); }); if (G.scr !== 'battle') return;
    var keep = []; h.hand.splice(0).forEach(function (c) { var fl = eff(c).fl; delete c.free; delete c.kept; if (c.kp || fl.indexOf('t') >= 0) { delete c.kp; c.kept = 1; keep.push(c); } else if (fl.indexOf('e') >= 0) exhaust(h, c); else h.disc.push(c); }); if (G.scr !== 'battle') return; h.hand = keep.concat(h.hand); if (h.sT) { h.st.str = Math.max(0, st(h, 'str') - h.sT); h.sT = 0; }
  }
  function poisonTick() { alive().forEach(function (e) { var p = st(e, 'poison'); if (G.scr === 'battle' && !e.dead && p > 0) foeLose(e, p, p, 0, '', 'poison'); }); check(); }   // end of the heroes' turn: 1 HP per token, Block does not help, tokens stay
  // foes act row by row, highest row first; "acts last" and bosses at the end
  function order() { var b = G.b; b.en.forEach(function (e) { if (!e.dead && !FD(e).keepBlk) e.blk = 0; }); b.ord = []; b.en.forEach(function (e, i) { if (e.dead) return; b.ord.push(i); if (twoPart(e)) b.ord.push(1000 + i); }); b.ord.sort(function (x, y) { var w = function (q) { var e = b.en[q % 1000]; return (isBoss(e) ? 2000 : 0) + (q >= 1000 || (e.intent && e.intent.last && !twoPart(e)) ? 1000 : 0) + e.row * 100 + (FD(e).elite ? 50 : 0); }; return w(x) - w(y) || x % 1000 - y % 1000; }); b.oi = 0; b.ei = b.ord.length ? b.ord[0] % 1000 : b.en.length; }
  function twoPart(e) { var it = e.intent; return !!(it && it.last && it.atk && (it.vuln || it.weak)); }   // it hits in its row's turn, its token lands at the very end
  function step() {   // one foe acts per call; true while the foes' turn goes on
    if (!G.b || G.b.ph !== 'e') return false; var b = G.b; if (b.oi >= b.ord.length) { finishRound(); return false; }
    var q = b.ord[b.oi++], e = b.en[q % 1000], it = e.intent, two = twoPart(e); b.ei = b.oi < b.ord.length ? b.ord[b.oi] % 1000 : b.en.length; if (!e.dead) { if (two) { e.intent = Object.assign({}, it); if (q >= 1000) ['atk', 'then', 'hits', 'str', 'blk', 'add', 'add2'].forEach(function (k) { delete e.intent[k]; }); else { delete e.intent.weak; delete e.intent.vuln; } } act(e); e.intent = it; } if (G.b && G.b.stk.length) pump(); check(); return G.scr === 'battle';
  }
  function act(e) {
    var it = e.intent, d = FD(e), h = foeHero(e), ei = ex(e); if (!it || !h) return; var tgs = it.all ? aliveHs() : [h], hi = hx(h); G.lastHit = e.id;
    if (it.idle) { fx('act', ei, 0, 'idle', G.hs.indexOf(h), it.say); return; }
    if (it.guard) { if (e.blk > 0) e.blk = 0; else { e.mode = 1; e.i = -1; e.spk = d.hide || 1; fx('act', ei, 0, 'cast', G.hs.indexOf(h)); fx('buff', ei, e.spk, 'spikes'); return; } }   // mode shift: Block still up = it attacks; Block broken = no attack, it turns defensive
    fx('act', ei, 0, it.atk ? 'atk' : 'cast', G.hs.indexOf(h)); if (it.spikes) { e.spk = it.spikes; fx('buff', ei, it.spikes, 'spikes'); } else if (!d.hide) e.spk = 0;
    if (it.atk) {
      var weak = st(e, 'weak') > 0, seq = [], T; for (var q = 0; q < (it.hits || 1); q++) seq.push([it.atk, it.all]); if (it.then) seq.push([it.then.atk, it.then.all]);
      T = it.face ? aliveHs().filter(function (t) { return t.face === d.facing; }) : it.all || (it.then && it.then.all) ? aliveHs() : [h];
      T.forEach(function (t) {
        var vul = st(t, 'vuln') > 0, pl = [], sum = 0; if (st(e, 'str')) pl.push('+' + st(e, 'str') + ' Strength'); var add = d.powers && !e.mode ? Object.keys(t.pw).length : 0; if (add) pl.push('+' + add + ' your Powers');
        seq.forEach(function (x) {
          if (t.dead || e.dead || G.scr !== 'battle' || !(x[1] || it.face || t === h)) return; var n = hitCalc(x[0] + st(e, 'str') + add, weak, vul), a = Math.min(t.blk, n); fx('hitme', hx(t), n, a === n ? 'blocked' : st(e, 'str') > 0 ? 'str' : '', a, why(x[0], pl, weak, vul)); sum += n - a; hurtHero(t, n);
        });
        if (G.scr !== 'battle') return; if (sum && d.dazeHurt) { addJunk(t, 'dazed', 1, 'top'); fx('add', hx(t), 1, 'Dazed'); } if (vul && t.st.vuln > 0) t.st.vuln--;
      });
      if (G.scr !== 'battle') return; if (T.length && weak && e.st.weak > 0) e.st.weak--;
    }
    // the card reads from top to bottom: the hit first, then Block, Strength, tokens and cards
    if (it.clr) { e.st.weak = 0; e.st.vuln = 0; } if (it.blk) { var bk = it.blk * (it.blkH ? G.hs.length : 1); e.blk += bk; fx('blk', ei, bk); } if (it.blkAll) alive().forEach(function (x) { x.blk += it.blkAll; fx('blk', ex(x), it.blkAll); });
    if (it.blkFor) { var fr = alive().filter(function (x) { return x.id === it.blkFor[0] && (x.row === e.row || isBoss(x)); })[0]; if (fr) { fr.blk += it.blkFor[1]; fx('blk', ex(fr), it.blkFor[1]); } }
    if (it.revive) G.b.en.forEach(function (x) { if (x.dead && !x.gone && D.IMPS.indexOf(x.id) >= 0) back(x, x.mhp, 'is back'); }); if (it.heal) { var q0 = e.hp; e.hp = Math.min(e.mhp, e.hp + it.heal); if (e.hp > q0) fx('heal', ei, e.hp - q0); }
    if (it.str) { addSt(e, 'str', it.str); fx('buff', ei, it.str, 'str'); } if (it.strAll) alive().forEach(function (x) { addSt(x, 'str', it.strAll); fx('buff', ex(x), it.strAll, 'str'); }); if (it.healAll) alive().forEach(function (x) { x.hp = Math.min(x.mhp, x.hp + it.healAll); }); if (it.thorns) e.th = (e.th || 0) + it.thorns; if (it.beat) { e.beat = Math.min(G.asc >= 11 ? 5 : 3, (e.beat || 0) + it.beat); e.wd = 1; }
    tgs.forEach(function (t) { if (t.dead) return; ['weak', 'vuln'].forEach(function (k) { if (it[k]) { addSt(t, k, it[k]); fx('debuff', hx(t), it[k], k); } }); (it.add2 || (it.add ? [it.add] : [])).forEach(function (a) { addJunk(t, a[0], a[1], a[2] === 'mix' || a[0] === 'dazed' ? 'top' : 'disc'); if (a[2] === 'mix') { shuffle(t.draw); reshuf(t); } fx('add', hx(t), a[1], D.CARDS[a[0]].name); }); });
    if (it.steal && G.gold > 0) { var s = Math.min(G.gold, it.steal); G.gold -= s; fx('gold', hi, -s); }
    var join = function (id, row) { var s = mkEnemy(id, row); if (!s) return null; G.b.en.push(s); fx('split', ex(s), 1, e.id); return s; };
    if (it.sum) aliveHs().forEach(function (x) { var c = alive().filter(function (y) { return y.sm === it.sum[0] && y.row === x.row; }).length; for (; c < it.sum[1]; c++) join(it.sum[0], x.row).sm = it.sum[0]; }); if (it.call) join(it.call + '+', e.row);
    if (it.boom || it.leave) { e.hp = 0; e.dead = 1; e.h0 = 1; if (it.leave) e.gone = 1; fx('kill', ei, 0, it.leave ? 'gone' : ''); }
  }
  function finishRound() {
    beginRound(); pump();
  }
  function back(e, hp, say) { e.dead = 0; e.hp = hp; e.st = {}; e.blk = 0; e.i = -1; e.sp = null; e.curled = 0; fx('rise', ex(e), hp, say); }
  function settle() { var n = 0; while (G.b && G.b.ph === 'e' && n++ < 200) step(); }
  // ---------- play
  function cost(h, c) {
    var e = eff(c); if (e.cost === 'X') return h.tn.nc != null ? h.tn.nc : h.en; if (e.cost < 0) return e.cost; if (h.tn.nc != null) return h.tn.nc; if (c.free) return 0; if (h.pw.corrupt && e.type === 'S') return 0; if (h.tn.nf && e.type === 'A') return 0; var n = e.cost, m = e.cm;
    if (m) { if (m[0] === 'powers') n -= Object.keys(h.pw).length; else if (h.fl.lost) n = m[1]; } if (h.pw.patient && c.kept) n -= h.pw.patient; return Math.max(0, n);
  }
  function req(h, c, e) { var o = h.hand.filter(function (x) { return x !== c; }); return !e.req || (e.req === 'allatk' ? o.every(function (x) { return D.CARDS[x.id].type === 'A'; }) : e.req === 'onlyatk' ? o.every(function (x) { return D.CARDS[x.id].type !== 'A'; }) : e.req === 'emptydraw' ? !h.draw.length : h.en > 0); }
  function limit(h) { var n = 99; alive().forEach(function (e) { var l = FD(e).limit; if (l) n = l[Math.max(0, e.i) % l.length]; }); return n; }
  function canPlay(h, c) { var e = eff(c); if (e.fl.indexOf('u') >= 0 || h.tn.nop || (G.b && h.tn.cards >= limit(h))) return false; if (G.b && !alive().length) return false; if (!req(h, c, e)) return false; return cost(h, c) <= h.en; }
  function play(hi, ci, ti, xs) {   // xs: how much energy goes into an X card, everything if not said
   
    var h = G.hs[hi], c = h.hand[ci], e = eff(c); if (e.type === 'P' && (h.npw = (h.npw || 0) + 1) >= 7) goal('pow7'); var n = xs != null ? xs : cost(h, c), X = e.cost === 'X' ? n : null; h.en -= n; h.tn.nc = null; if (h.tn.nf && e.type === 'A') h.tn.nf = 0; h.hand.splice(ci, 1); fx('play', 'h' + hi, ci, c.id, ti); go(h, c, e, ti, X, n, 0); pump();
  }
  function playFree(h, c, exh, tw) { var e = eff(c); if (e.fl.indexOf('u') >= 0) { if (e.type === 'X') exhaust(h, c); else h.disc.push(c); return; }   // X without energy spent is 0
    if (e.req && !req(h, c, e)) { h.disc.push(c); return; } fx('play', hx(h), -1, c.id); go(h, c, e, e.tgt || e.row ? (alive().length ? G.b.en.indexOf(lowest()) : null) : null, e.cost === 'X' ? 0 : null, 0, exh, tw, 1); }
  // copies are played first, the card itself last; one "play it again" effect per card
  function go(h, c, e, t, X, paid, exh, tw, ain) {   // ain: played by an effect, so its first target is asked for too
   
    var T = h.tn, q = T['tw' + e.type], times = tw || 0, i, fr = function (o) { return Object.assign({ t: t, X: X, c: c, paid: paid, cd: 1, ty: e.type, tg: e.tgt }, o); }; if (e.type === 'A') { if (!/copyatk/.test(JSON.stringify(e.ops))) G.b.la = { c: { id: c.id, u: c.u }, X: X, h: G.hs.indexOf(h) }; } if (!times && q && q.length) times = q.shift(); if (!times && h.pw.echo && /A|S/.test(e.type) && !T.ec) { T.ec = 1; times = 1; }
    if (/A|S/.test(e.type) && !/copylast/.test(JSON.stringify(e.ops))) G.b.lc = { c: { id: c.id, u: c.u }, X: X, cost: Math.max(0, paid), t: t };
    run(h, e.ops.length ? e.ops : [['nop']], fr({ fin: 1, exh: exh, n2: times || ain ? 1 : 0 })); for (i = 0; i < times; i++) run(h, e.ops, fr({ n2: i < times - 1 || ain ? 1 : 0 }));
    if (e.type === 'P') { h.tn.pp = 1; if (own(h, 'feather-urn')) after(h, [['relfx', 'feather-urn'], ['blk', 1]]); if (h.pw.heat) after(h, [['draw', h.pw.heat]]); }
  }
  function finish(h, f) {
    var c = f.c, e = eff(c); delete c.free; delete c.kept; delete c.kp;
    if (e.type === 'P') { /* stays on the table until the fight ends */ } else if (f.exh || e.fl.indexOf('x') >= 0 || (e.type === 'S' && h.pw.corrupt)) exhaust(h, c); else if (e.fl.indexOf('p') >= 0) h.draw.push(c); else h.disc.push(c); check(); if (G.scr !== 'battle') return;
    if (e.type === 'S') alive().forEach(function (x) { if (FD(x).tax && G.b && G.b.turn >= 2 && !h.dead) { fx('hitme', hx(h), 1, 'enraged'); hurtHero(h, 1); } });
  }
  // ---------- the die window: items that change the die come before everything else
  function dieMoves() { var m = []; G.hs.forEach(function (h, i) { if (h.dead) return; h.rel.forEach(function (r) { var k = D.RELICS[r].room; if (k && !h.used[r] ) m.push({ t: 'dm', r: r, h: i }); }); }); if (G.pots.indexOf('fortune-die') >= 0) for (var n = 1; n < 7; n++) if (n !== G.b.die) m.push({ t: 'dm', n: n }); return m; }
  function dieMove(mv) { if (mv.ok) { G.b.dw = 0; return; } if (mv.n) { potBack(G.pots.splice(G.pots.indexOf('fortune-die'), 1)[0]); G.b.die = mv.n; } else { G.hs[mv.h].used[mv.r] = 1; rel(G.hs[mv.h], mv.r); var k = D.RELICS[mv.r].room; G.b.die = k === 'up' ? G.b.die % 6 + 1 : k === 'down' ? (G.b.die + 4) % 6 + 1 : ri(6) + 1; } fx('die', 'p', G.b.die); G.b.dw = dieMoves().length ? 1 : 0; }
  function useMoves(h, i) { return h.rel.filter(function (r) { var d = D.RELICS[r]; return d.use && !h.used[r] && !(d.need === 'lost' && !h.fl.lost) && !(d.need === 'power' && !h.tn.pp); }).map(function (r) { return { t: 'use', h: i, r: r }; }); }
  // ---------- potions: one party belt with room for 3 per hero
  function drawPot() { return G.pk.pop(); } function potBack(id) { if (D.POTIONS[id] && D.POTIONS[id].n) G.pk.unshift(id); }
  function noPot() { return G.hs.every(function (h) { return own(h, 'dry-cork'); }); } function noGold(h) { return own(h, 'green-ghost'); }
  function gainPot() { if (G.pots.length >= G.pslots || noPot()) return null; var p = drawPot(); if (p) G.pots.push(p); return p; }
  function usePot(pi, ti) {
    var id = G.pots.splice(pi, 1)[0], p = D.POTIONS[id], inB = G.scr === 'battle', h = G.hs[inB ? G.b.cur : 0]; potBack(id); fx('pot', hx(h), 0, id);
    if (!inB) { p.ops.forEach(function (o) { if (o[0] === 'heal') { h = G.hs.slice().sort(function (a, b) { return (b.mhp - b.hp) - (a.mhp - a.hp); })[0]; healH(h, o[1]); } if (o[0] === 'pots') for (var i = 0; i < o[1]; i++) gainPot(); }); return; }
    run(h, p.ops, { t: ti != null ? ti : null }); pump();
  }
  // ---------- after a fight
  function reveal(k, n, up) { var out = [], gd = 0; while (n-- > 0 && gd++ < 20) { if (!G.rd[k].length) break; var id = G.rd[k].pop(); if (id === 'ticket') { G.rd[k].unshift(id); if (G.rr[k].length) out.push(G.rr[k].pop()); } else out.push(id); } return out; }   // a Gilded Token turns into the top rare card
  function rares(k, n) { var out = []; while (n-- > 0 && G.rr[k].length) out.push(G.rr[k].pop()); return out; }
  function putBack(k, ids) { (ids || []).forEach(function (id) { var d = D.CARDS[id]; if (d.hero === 'n') G.cl.unshift(id); else (d.rar === 'r' ? G.rr : G.rd)[d.hero].unshift(id); }); }
  function spent(h, r) { h.rel.splice(h.rel.indexOf(r), 1); G.relics.splice(G.relics.indexOf(r), 1); G.rk.unshift(r); delete G.ch[r]; }   // a used-up relic goes under the deck
  function addCard(h, id, u) { var t = D.CARDS[id].type, gone = []; h.rel.forEach(function (r) { var d = D.RELICS[r]; if (d.egg === t && !u && canUp({ id: id })) { var l = G.ch[r] == null ? d.n : G.ch[r]; if (l > 0) { G.ch[r] = l - 1; u = 1; if (l === 1) gone.push(r); } } }); gone.forEach(function (r) { spent(h, r); }); var c = mk(id, u); h.deck.push(c); return c; }
  function addCurse(h) { if (own(h, 'good-knot')) return null; var id = G.cd.pop(); if (!id) return null; h.deck.push(mk(id)); return id; }
  function dropCard(h, i) { var c = h.deck.splice(i, 1)[0], d = D.CARDS[c.id]; if (d.once && d.once.hp) { h.hp = Math.max(0, h.hp + d.once.hp); if (!h.hp) { G.lastHit = 'self'; killHero(h); } } if (d.rar === 'k') G.cd.unshift(c.id); return c; }
  function canUp(c) { var d = D.CARDS[c.id]; return !c.u && d.up && Object.keys(d.up).length > 0; }
  function canRem(c) { return D.CARDS[c.id].rar !== 'a'; }
  function winBattle() {
    if (pendingSplit()) { var sp = G.b.en.filter(function (e) { return e.dead && FD(e).split && !e.splitDone; })[0]; if (sp && !sp.splitSaid) { sp.splitSaid = 1; fx('splitsoon', ex(sp), FD(sp).split.length * aliveHs().length, sp.id); } return; }
    var b = G.b, kind = b.kind, a = G.act, n = G.hs.length, vint = [], up0 = kind === 'e' && G.act >= 2 ? 1 : 0, gold = 0, cards = {}, up = 0, pots = [], relics = null, nrel = n, last = kind === 'b' && !b.xr && (a >= Math.min(G.acts, 4) || (G.asc >= 13 && a === 3 && !G.dbl));
    G.hs.forEach(function (h) { h.deck.forEach(function (c) { if (c.tu) { delete c.u; c.u = 0; delete c.tu; } delete c.free; delete c.kept; delete c.kp; }); });
    aliveHs().forEach(function (h) { var i = G.hs.indexOf(h), r = kind === 'm' ? b.rw[h.row] || b.rw[0] : null, g = kind === 'm' ? r.g : kind === 'e' ? D.ENC.eg[a] : b.xr ? 0 : G.asc >= 10 ? 2 : D.ENC.bg; h.rel.forEach(function (q) { var c = D.RELICS[q].ec; if (!c) return; if (c.heal) healH(h, c.heal); if (c.gold) g += c.gold; if (c.pot && !noPot()) pots.push(drawPot()); }); if (own(h, 'soup-bone') && h.hp < 4) healH(h, 4 - h.hp); if (!noGold(h)) gold += g; if (r && r.p && !noPot()) pots.push(drawPot()); if (last || (r && !r.c)) return; var rare = kind === 'b' && !b.xr;
      if (kind === 'm' && M('old')) { relics = (relics || []).concat(G.rk.splice(-1)); vint.push(i); return; }
      if (M('turn') && !rare) { G.td.push({ h: i, k: 'xform' }); return; } if (M('many')) { G.td.push({ h: i, k: 'deck', rare: rare ? 1 : 0, up: up0, picks: [] }); return; }
      cards[i] = rare ? rares(h.k, 3) : reveal(h.k, 3); });
    goals(b, kind, a); if (M('bleed')) aliveHs().forEach(function (h) { loseHp(h, 1); }); if (G.scr === 'over') return;
    if (M('shift')) aliveHs().forEach(function (h) { var c = h.deck.filter(function (x) { return D.CARDS[x.id].type !== 'C' && canRem(x); }); if (!c.length) return; var x = c[ri(c.length)]; h.deck.splice(h.deck.indexOf(x), 1); var id = reveal(h.k, 1)[0]; if (id) { addCard(h, id); G.msg = D.CARDS[x.id].name + ' became ' + D.CARDS[id].name + '.'; } });
    if (vint.length) nrel = vint.length; if (kind === 'e') { up = up0; relics = G.rk.splice(-n); if (b.burn) { G.keys.e = 1; } } if (kind === 'b' && !last) { relics = b.xr ? G.rk.splice(-n) : G.bk.splice(-(n === 1 ? 3 : n + 1)); }
    if (kind === 'b') { G.bw = (G.bw || 0) + 1; if (!b.xr) G.top = a; } G.gold += gold; G.rw = { gold: gold, cards: cards, up: up, pots: pots.filter(Boolean), relics: relics, boss: kind === 'b' && !b.xr ? 1 : 0, took: {}, nrel: nrel, key: b.burn ? 'e' : '' }; if (vint.length) { G.rw.to = vint; G.rw.vint = 1; } ATK = null; G.scr = 'reward'; G.b = null; resetCombat(); openTd();
  }
  // the unlock sheet: 1 box per boss beaten + 1 for every hero, own boxes first (1, 3, 4), then colourless (3), then the finale (5)
  var BOX = [1, 4, 8];
  function boxes(log, g) {
    log = JSON.parse(JSON.stringify(log || {})); log.b = log.b || {}; var n = (g.bw || 0) + 1;
    g.hs.forEach(function (h) { for (var i = 0; i < n; i++) { if ((log.b[h.k] | 0) < 8) log.b[h.k] = (log.b[h.k] | 0) + 1; else if ((log.c | 0) < 3) log.c = (log.c | 0) + 1; else if ((log.f | 0) < 5) log.f = (log.f | 0) + 1; } });
    if ((g.top | 0) >= (g.hs.length > 1 ? 2 : 3) && (g.asc | 0) >= (log.asc | 0)) log.asc = Math.min(13, (g.asc | 0) + 1); return log;
  }
  function lockOf(log) { log = log || {}; var o = { c: (log.c | 0) >= 3, f: (log.f | 0) >= 5 }; ['w', 's', 'a', 'm'].forEach(function (k) { var x = (log.b || {})[k] | 0; o[k] = BOX.filter(function (q) { return x >= q; }).length; }); return o; }
  function gainRelic(id, hi) {
    if (!id || has(id)) return ''; var h = G.hs[hi || 0], d = D.RELICS[id]; h.rel.push(id); G.relics.push(id); fx('relic', hx(h), 0, id); if (d.cap && h.hp > d.cap) h.hp = d.cap; var say = d.now ? grant(hi || 0, Object.assign({}, d.now)) : ''; if (d.now && d.rar === 'c') spent(h, id); return say;
  }
  // ---------- gifts and prices outside fights: relics, blessings, events. Choices wait in G.td
  function grant(hi, d) {
    var h = G.hs[hi], say = [], nm = function (id) { return D.CARDS[id].name; }, td = function (o) { G.td.push(Object.assign({ h: hi }, o)); }, i, x, k = h.k; if (h.dead) return '';
    if (d.gold) { x = d.gold > 0 && noGold(h) ? 0 : Math.max(-G.gold, d.gold); G.gold += x; say.push((x >= 0 ? '+' : '') + x + ' gold.'); } if (d.allgold) { say.push('-' + G.gold + ' gold.'); G.gold = 0; }
    if (d.full) { x = healH(h, 99) || 0; say.push('+' + x + ' HP.'); } if (d.heal) { x = healH(h, d.heal) || 0; say.push('+' + x + ' HP.'); } if (d.hp) { x = -d.hp + (d.hpp ? (G.evn.ch || []).filter(function (c) { return c === 0; }).length - 1 : 0); h.hp -= x; say.push('-' + x + ' HP.'); if (h.hp <= 0) { h.hp = 0; G.lastHit = 'self'; killHero(h); if (h.dead) return say.join(' '); } }
    if (d.giverelic) { x = myRel(h); d = Object.assign({}, d, { lose: x[ri(x.length)] }); }
    if (d.lose) { x = d.lose; if (D.RELICS[x]) { h.rel.splice(h.rel.indexOf(x), 1); G.relics.splice(G.relics.indexOf(x), 1); G.rk.unshift(x); if (G.evn) G.evn.sold = D.RELICS[x].p; } else { G.pots.splice(G.pots.indexOf(x), 1); potBack(x); } say.push('Gave ' + (D.RELICS[x] || D.POTIONS[x]).name + '.'); }
    if (d.price && !noGold(h)) { G.gold += G.evn.sold || 0; say.push('+' + (G.evn.sold || 0) + ' gold.'); }
    if (d.trade) { x = G.hs[d.trade[2]]; G.rk.splice(G.rk.indexOf(d.trade[0]), 1); G.relics.push(d.trade[0]); x.rel.splice(x.rel.indexOf(d.trade[1]), 1, d.trade[0]); h.rel.push(d.trade[1]); say.push('Swapped ' + D.RELICS[d.trade[0]].name + ' for ' + D.RELICS[d.trade[1]].name + '.'); }
    for (i = 0; i < (d.relic || 0); i++) { x = G.rk.pop(); if (x) { say.push('Relic: ' + D.RELICS[x].name + ' (' + D.RELICS[x].t + ')'); if (G.evn) (G.evn.gr = G.evn.gr || []).push(x); gainRelic(x, hi); } } for (i = 0; i < (d.curse || 0); i++) { x = addCurse(h); say.push(x ? 'Curse: ' + nm(x) + '.' : 'The Good Knot takes the Curse.'); if (x && G.evn) (G.evn.got = G.evn.got || []).push(x); }
    for (i = 0; i < (d.pot || 0); i++) { x = gainPot(); say.push(x ? 'Potion: ' + D.POTIONS[x].name + '.' : 'No room for a potion.'); } for (i = 0; i < (d.rnd || 0); i++) { x = reveal(k, 1)[0]; if (x) { addCard(h, x); say.push('Gained ' + nm(x) + '.'); if (G.evn) (G.evn.got = G.evn.got || []).push(x); } } if (d.rnd1r) { x = rares(k, 1)[0]; if (x) { addCard(h, x); say.push('Gained ' + nm(x) + '.'); if (G.evn) (G.evn.got = G.evn.got || []).push(x); } }
    if (d.rupg) { x = shuffle(h.deck.filter(canUp)).slice(0, d.rupg); x.forEach(function (c) { c.u = 1; say.push('Upgraded ' + nm(c.id) + '.'); }); }
    if (d.decurse) { x = h.deck.filter(function (c) { return D.CARDS[c.id].type === 'C' && canRem(c); }); x.forEach(function (c) { dropCard(h, h.deck.indexOf(c)); }); say.push(x.length ? x.length + ' Curse' + (x.length > 1 ? 's' : '') + ' gone.' : 'You had no Curse.'); }
    [[d.upgs, 'strike'], [d.upgd, 'defend']].forEach(function (q) { var c = q[0] && h.deck.filter(function (y) { return y.id === k + '-' + q[1] && !y.u; })[0]; if (c) { c.u = 1; say.push(nm(c.id) + ' is now ' + nm(c.id) + '+.'); } });
    if (d.rems) { x = h.deck.filter(function (c) { return c.id === k + '-strike'; })[0]; if (x) { h.deck.splice(h.deck.indexOf(x), 1); say.push('Removed ' + nm(x.id) + '.'); } }
    for (i = 0; i < (d.card || 0); i++) td(cardTd()); for (i = 0; i < (d.ucard || 0); i++) td(cardTd(1)); if (d.lib) td({ k: 'card', n: 5 }); if (d.rare) td(M('many') ? { k: 'deck', rare: 1, picks: [] } : { k: 'rare', n: 3 }); if (d.rare5) td({ k: 'rare', n: 5 }); for (i = 0; i < (d.cless || 0); i++) td({ k: 'cless' }); for (i = 0; i < (d.upg || 0); i++) td({ k: 'upg', flt: d.flt }); for (i = 0; i < (d.rem || 0); i++) td({ k: 'rem', bon: d.bon }); if (d.remu) td({ k: 'rem', ur: 1 }); if (d.fall) td({ k: 'rem', only: shuffle(h.deck.slice()).slice(0, 3).map(function (c) { return c.uid; }) }); if (d.ocard) { if (!G.rd[d.ocard]) { G.rd[d.ocard] = pool(d.ocard, 0); G.rr[d.ocard] = pool(d.ocard, 1); } td({ k: 'card', from: d.ocard }); } if (d.swapc != null) td({ k: 'give', to: d.swapc }); for (i = 0; i < (d.xform || 0); i++) td({ k: 'xform' });
    if (G.evn && (d.fight || d.shop || d.fly)) G.evn.nx = d.fight || (d.shop ? 'shop' : 'fly'); openTd(); return say.join(' ');
  }
  function openTd() {   // the first waiting choice lays its cards on the table; choices with nothing to choose fall away
    while (G.td.length) { var t = G.td[0], h = G.hs[t.h]; if (t.ids || t.k === 'deck') return; if (t.k === 'card') t.ids = reveal(t.from || h.k, t.n || 3); else if (t.k === 'rare') t.ids = rares(h.k, t.n); else if (t.k === 'cless') t.ids = G.cl.splice(-3); if (t.ids ? t.ids.length : h.deck.some(function (c) { return tdOk(t, c); })) return; G.td.shift(); }
  }
  function tdOk(t, c) { var d = D.CARDS[c.id]; return t.k === 'upg' ? canUp(c) && (!t.flt || d.type === t.flt) : t.k === 'rem' ? canRem(c) && !(t.only && t.only.indexOf(c.uid) < 0) && !(t.ur && !/^[ur]$/.test(d.rar)) : t.k === 'give' ? canRem(c) : d.type !== 'C' && canRem(c); }
  function doTd(mv) {
    if (G.td[0].k === 'deck' && !G.td[0].ids) { pickDeck(G.td[0], mv.i); openTd(); if (!G.td.length && G.evn) evNext(); return; }
    var t = G.td.shift(), h = G.hs[t.h], nm = function (id) { return D.CARDS[id].name; }, s = '', note = function (x) { if (G.evn) (G.evn.out = G.evn.out || []).push(x); };
    if (t.ids) { if (mv.i >= 0) { addCard(h, t.ids[mv.i], t.up); s = 'Gained ' + nm(t.ids[mv.i]) + '.'; if (G.evn) (G.evn.got = G.evn.got || []).push(t.ids[mv.i]); } putBack(h.k, t.ids.filter(function (x, i) { return i !== mv.i; })); }
    else if (mv.i >= 0) { var c = h.deck[mv.i]; if (t.k === 'upg') { c.u = 1; s = 'Upgraded ' + nm(c.id) + '.'; } else if (t.k === 'rem') { dropCard(h, mv.i); s = 'Removed ' + nm(c.id) + '.'; if (t.bon) { var bd = D.CARDS[c.id], bh = bd.rar === 'u' ? healH(h, 3) : bd.rar === 'r' ? healH(h, 99) : 0; if (bh) s += ' +' + bh + ' HP.'; if (bd.type === 'C') { h.hp--; s += ' -1 HP.'; if (h.hp <= 0) { G.lastHit = 'self'; killHero(h); if (h.dead) return; } } } }
      else if (t.k === 'give') { if (t.got == null) G.td.unshift({ k: 'give', h: t.to, to: t.h, got: c.uid }); else { var q = G.hs[t.to], gi = q.deck.map(function (y) { return y.uid; }).indexOf(t.got), gc = q.deck[gi]; q.deck[gi] = c; h.deck[mv.i] = gc; s = 'Swapped ' + nm(gc.id) + ' and ' + nm(c.id) + '.'; } } else { h.deck.splice(mv.i, 1); var id = reveal(h.k, 1)[0]; if (id) { addCard(h, id); s = 'Transformed ' + nm(c.id) + ' into ' + nm(id) + '.'; if (G.evn) (G.evn.got = G.evn.got || []).push(id); } } }
    if (s) note(s); openTd(); if (!G.td.length && G.evn) evNext();
  }
  // ---------- rooms
  function enterNode(id) {
    G.hs.forEach(function (h) { h.used = {}; });
    var n = G.map[id]; if (G.at >= 0 && !G.fly && G.map[G.at].nx.indexOf(id) < 0) { G.ch['feather-boots'] = (G.ch['feather-boots'] == null ? 3 : G.ch['feather-boots']) - 1; if (!G.ch['feather-boots']) spent(G.hs.filter(function (h) { return own(h, 'feather-boots'); })[0], 'feather-boots'); } G.fly = 0; n.vis = 1; delete n.hid; G.at = id; G.floor = n.f;
    if (n.t === 'm' || n.t === 'e' || n.t === 'b') startBattle(n.t, { burn: n.burn }); else if (n.t === 'r') { G.rest = { todo: aliveHs().map(function (h) { return G.hs.indexOf(h); }) }; G.scr = 'rest'; }
    else if (n.t === 't') { G.rw = { gold: 0, cards: {}, pots: [], relics: G.rk.splice(-G.hs.length), took: {}, treasure: 1, nrel: G.hs.length }; G.scr = 'reward'; } else if (n.t === 's') genShop(); else { var ed = G.ed[G.act], ev, t = 0; if (!ed || !ed.length) ed = G.ed[G.act] = evDeck(G.act); do { ev = ed.pop(); ed.unshift(ev); } while (/!$/.test(ev) && !G.evs && t++ < 20); G.evs = 1; aliveHs().forEach(function (h) { if (own(h, 'spore-jar') && !noGold(h)) { G.gold += 2; rel(h, 'spore-jar'); fx('gold', 'p', 2); } }); openEv(ev.replace('!', '')); }
  }
  function openEv(id) { G.evn = { id: id, who: 0, res: null, out: [], ch: [] }; G.scr = 'event'; evTurn(); }
  function myRel(h) { return h.rel.filter(function (r) { return D.RELICS[r].rar === 'c'; }); }
  function evTurn() { var e = G.evn, h = G.hs[e.who], r = h && myRel(h); if (h) e.rr = r.length ? r[ri(r.length)] : null; }   // one card draws a relic of yours before you choose
  function evNext() {
    var e = G.evn; if (e.sub) return; if (e.start) { if (e.phase !== 2) return; e.who++; if (e.who < e.bl.length) { bless(); return; } e.res = e.out.join(' ') || 'Good luck.'; return; }
    if (!e.act) return; e.act = 0; e.who++; while (e.who < G.hs.length && G.hs[e.who].dead) e.who++; if (e.who >= G.hs.length || e.nx || D.EVENTS[e.id].party) e.res = e.out.join(' ') || (e.nx ? { fly: 'Take any higher room.', shop: 'The wares are on the table.' }[e.nx] || 'They draw their blades.' : 'Nothing changed.'); else evTurn();
  }
  function bless() { var e = G.evn, b = D.BLESS[e.bl[e.who]], s; e.phase = 1; s = grant(e.who, b.red.do); if (s) e.out.push(s); }   // the red gift first, then one of three
  function evOpts() {
    var e = G.evn, h = G.hs[e.who], out = []; if (e.sub) return e.sub; if (e.start) return D.BLESS[e.bl[e.who]].o;
    D.EVENTS[e.id].o.forEach(function (o, i) {
      var add = function (x) { out.push(Object.assign({}, o, { b: i }, x || {})); };
      if (o.others) G.hs.forEach(function (x, j) { if (x !== h && !x.dead) add({ t: o.t + ' ' + D.H[x.k].name.split(' ')[0], to: j, 'do': o.need ? {} : { swapc: j }, ask: o.need ? 'relic' : 0 }); });
      else if (o.oc) Object.keys(D.H).forEach(function (k) { if (k !== h.k) add({ t: o.t + ' ' + D.H[k].role.split(' ')[1], 'do': { ocard: k } }); });
      else if (o.rr) { if (e.rr) add({ t: o.t + ' ' + D.RELICS[e.rr].name + ': another relic', 'do': { lose: e.rr, relic: 1 } }); } else add();
    }); return out;
  }
  function evOk(o) {
    var e = G.evn, h = G.hs[e.who], c = o.need; if (!e.start && !e.sub && D.EVENTS[e.id].uniq && e.ch && e.ch.indexOf(o.b) >= 0) return false; if (o.to != null && o.ask && !myRel(G.hs[o.to]).length) return false;
    return !c || (c === 'gold' ? G.gold >= o.cost : c === 'relic' ? myRel(h).length > 0 : c === 'pot' ? G.pots.length > 0 : c === 'ur' ? h.deck.some(function (x) { return tdOk({ k: 'rem', ur: 1 }, x); }) : c === 'mask' ? has('red-scarf') : true);
  }
  // o.ask / o.after: one button per thing that can be given; with one thing only it is given at once
  function gives(what, h, f) { var a = what === 'pot' ? G.pots.filter(function (x, i, b) { return b.indexOf(x) === i; }) : myRel(h); return a.map(function (id) { return Object.assign({ t: 'Give ' + (what === 'pot' ? D.POTIONS : D.RELICS)[id].name }, f(id)); }); }
  function evOpt(i) {
    var e = G.evn, o = dieChange(Object.assign({}, evOpts()[i])), h = G.hs[e.who], s, who = !e.start && D.EVENTS[e.id].party ? aliveHs().map(function (x) { return G.hs.indexOf(x); }) : [e.who], give = function (d) { who.forEach(function (j) { if (G.scr !== 'event') return; s = grant(j, d); if (s) e.out.push(s); }); };
    if (o.ask) {
      var L = gives(o.ask, h, function (id) { return Object.assign({}, o, { ask: 0, need: 0, t: 'Give ' + (o.ask === 'pot' ? D.POTIONS : D.RELICS)[id].name, pre: { lose: id } }, o.to != null ? { back: o.to, to: null, gave: id } : {}); }); if (L.length > 1) { e.sub = L; return; } o = L[0];
    }
    e.sub = null; e.act = 1; if (e.start) e.phase = 2; else if (o.b != null) e.ch = (e.ch || []).concat(o.b); G.lastHit = 'self';
    if (o.cost) { G.gold -= o.cost; e.out.push('-' + o.cost + ' gold.'); } if (o.pre) give(o.pre);
    if (o.back != null) { e.sub = gives('relic', G.hs[o.back], function (id) { return { t: D.H[G.hs[o.back].k].name.split(' ')[0] + ' gives ' + D.RELICS[id].name, 'do': { trade: [o.gave, id, o.back] } }; }); return; }
    if (G.scr !== 'event') return; give(o['do'] || {});
    if (o.roll && G.scr === 'event') { var v = o.dv || ri(6) + 1, dc = dieSub(o, v); if (dc.length > 1 && !o.dk) { fx('die', 'p', v); e.roll = v; e.sub = dc; return; } var d = o.roll[v - 1], n0 = e.out.length; fx('die', 'p', v); e.roll = v; if (d.one) { s = grant(poorest(), d.one); if (s) e.out.push(s); } else if (d.more) e.sub = [o, { t: 'Leave', 'do': {} }]; else give(d); e.out.splice(n0, 0, 'Rolled ' + v + (e.out.length > n0 ? ':' : ': nothing.')); }
    if (G.scr !== 'event') return; if (o.after) { L = gives(o.after, h, function (id) { return { 'do': { lose: id } }; }); if (L.length) e.sub = L; }
    if (o.two) e.sub = D.EVENTS[e.id].o.filter(function (x, j) { return j !== o.b; }).map(function (x) { return Object.assign({}, x, { two: 0 }); }).concat({ t: 'Enough', 'do': {} });
    if (!G.td.length) evNext();
  }
  // what may change a die at an event: the once-a-room relics and the Fortune Die. The first line keeps the number
  function dieSub(o, v) {
    var out = [], add = function (t, x) { out.push(Object.assign({}, o, { t: t, b: null, cost: 0, pre: 0, 'do': {}, need: 0, ask: 0, dv: v }, x)); }; add('Keep the ' + v, { dk: 1 });
    G.hs.forEach(function (h, i) { if (!h.dead) h.rel.forEach(function (r) { var k = D.RELICS[r].room; if (k && !(h.used || {})[r]) add(D.RELICS[r].name + (k === 'reroll' ? ': roll again' : ': make it ' + (k === 'up' ? v % 6 + 1 : (v + 4) % 6 + 1)), { dr: r, dh: i }); }); });
    if (G.pots.indexOf('fortune-die') >= 0) for (var n = 1; n < 7; n++) if (n !== v) add(D.POTIONS['fortune-die'].name + ': make it ' + n, { dn: n }); return out;
  }
  function dieChange(o) {
    if (o.dn) { potBack(G.pots.splice(G.pots.indexOf('fortune-die'), 1)[0]); o.dv = o.dn; } else if (o.dr) { var h = G.hs[o.dh], k = D.RELICS[o.dr].room; (h.used = h.used || {})[o.dr] = 1; rel(h, o.dr); o.dv = k === 'up' ? o.dv % 6 + 1 : k === 'down' ? (o.dv + 4) % 6 + 1 : ri(6) + 1; } delete o.dn; delete o.dr; return o;
  }
  function poorest() { var b = 0; G.hs.forEach(function (h, i) { if (!h.dead && (G.hs[b].dead || h.rel.length < G.hs[b].rel.length)) b = i; }); return b; }   // "one player": the hero with the fewest relics
  function genShop(who) {
    var it = [], P = { c: 2, u: 3, r: 6 }; aliveHs().forEach(function (h) { if (who && who.indexOf(G.hs.indexOf(h)) < 0) return; reveal(h.k, 3).forEach(function (id) { it.push({ t: 'card', id: id, h: G.hs.indexOf(h), p: P[D.CARDS[id].rar], sold: 0 }); }); }); G.cl.splice(-3).forEach(function (id) { it.push({ t: 'card', id: id, p: P[D.CARDS[id].rar], sold: 0 }); });
    [topRelic(), topRelic(), topRelic()].filter(Boolean).forEach(function (r, j) { it.push({ t: 'relic', id: r, p: D.RELICS[r].p - (j ? 0 : 1), sold: 0 }); }); for (var j = 0; j < 3; j++) { var p = drawPot(); if (p) it.push({ t: 'pot', id: p, p: D.POTIONS[p].p, sold: 0 }); }
    G.shop = { items: it, rm: G.asc >= 8 ? 4 : 3, removed: 0, remh: who ? G.hs.map(function (h, i) { return i; }).filter(function (i) { return who.indexOf(i) < 0; }) : [], who: who ? who[0] : 0 }; G.scr = 'shop';
  }
  function leaveNode() {
    var e = G.evn, r = G.rw, s = G.shop, bossRoom = G.at >= 0 && G.map[G.at].t === 'b'; if (e && e.start) { G.evn = null; G.scr = 'map'; return; }
    if (r) { Object.keys(r.cards).forEach(function (hi) { if (!r.took['c' + hi]) putBack(G.hs[hi].k, r.cards[hi]); }); (r.relics || []).forEach(function (id, i) { if (!r.took['r' + i]) (D.RELICS[id].rar === 'b' ? G.bk : G.rk).unshift(id); }); r.pots.forEach(function (p, i) { if (!r.took['p' + i]) potBack(p); }); } if (s) s.items.forEach(function (x) { if (x.sold) return; if (x.t === 'card') putBack(null, [x.id]); else if (x.t === 'relic') G.rk.unshift(x.id); else potBack(x.id); });
    if (e && !e.start && M('cruel')) { aliveHs().forEach(function (h) { G.lastHit = 'self'; loseHp(h, 2); }); if (G.scr === 'over') return; }
    G.rw = null; G.shop = null; G.evn = null; G.rest = null; G.scr = 'map'; if (e && e.nx) { if (e.nx === 'shop') genShop(); else if (e.nx === 'fly') G.fly = 1; else if (e.nx === 'b1') { var b1 = D.ENC.b[1]; startBattle('b', { id: b1[ri(3)], xr: 1 }); } else startBattle(e.nx); return; }
    if (bossRoom && (r || !e)) {
      if (G.asc >= 13 && G.act === 3 && !G.dbl) { G.dbl = 1; var ob = D.ENC.b[3].filter(function (x) { return x !== G.boss; }); G.boss = ob[ri(ob.length)]; startBattle('b'); return; }
      if (G.act < G.acts && !G.hs.some(function (h) { return h.dead; }) && !(G.act === 3 && G.k4 && !allKeys())) { G.act++; G.hs.forEach(function (h) { if (G.asc >= 6) healH(h, 4); else healH(h, 99); }); startAct(); return; } G.scr = 'over'; G.won = 1;
    }
  }
  function allKeys() { return G.keys.r && G.keys.s && G.keys.e; }
  // ---------- moves
  function validMoves() {
    var m = []; if (!G) return m; var i;
    if (G.scr !== 'battle' && G.td.length) { var t = G.td[0]; if (t.ids) t.ids.forEach(function (x, i) { m.push({ t: 'td', i: i }); }); else if (t.k === 'deck') DECKS.forEach(function (k, i) { if (deckOk(t, k)) m.push({ t: 'td', i: i }); }); else G.hs[t.h].deck.forEach(function (c, i) { if (tdOk(t, c)) m.push({ t: 'td', i: i }); }); m.push({ t: 'td', i: -1 }); return m; }
    if (G.scr === 'map') reachable().forEach(function (n) { m.push({ t: 'go', n: n }); });
    else if (G.scr === 'battle' && G.b.ph === 'p') {
      if (G.b.dw) return dieMoves().concat({ t: 'dm', ok: 1 }); var p = G.b.pk;
      if (p && p.k === 'scry') { for (var mask = (1 << p.n) - 1; mask >= 0; mask--) { var keep = []; for (i = 0; i < p.n; i++) if (mask & (1 << i)) keep.push(i); m.push({ t: 'scry', keep: keep }); } return m; }
      if (p) { src(p).forEach(function (x, i) { if (okPick(p, i)) m.push({ t: 'ch', i: i }); }); if (p.n >= p.min || !m.length) m.push({ t: 'ch', i: -1 }); return m; }
      if (G.b.cur < 0) return m; var h = G.hs[G.b.cur], hi = G.b.cur, al = []; G.b.en.forEach(function (e, i) { if (!e.dead) al.push(i); });
      h.hand.forEach(function (c, i) { if (!canPlay(h, c)) return; var e = eff(c), xs = [null], x; if (e.cost === 'X' && h.tn.nc == null) for (x = h.en - 1; x >= (e.req === 'x1' ? 1 : 0); x--) xs.push(x); xs.forEach(function (x) { var o = x == null ? {} : { x: x }; if (e.tgt) al.forEach(function (t) { m.push(Object.assign({ t: 'play', h: hi, c: i, e: t }, o)); }); else m.push(Object.assign({ t: 'play', h: hi, c: i }, o)); }); }); if (h.shiv && !h.tn.nop) al.forEach(function (t) { m.push({ t: 'shiv', e: t }); });
      G.pots.forEach(function (p, i) { var P = D.POTIONS[p]; if (P.auto || p === 'fortune-die') return; if (P.tgt) al.forEach(function (t) { m.push({ t: 'pot', p: i, e: t }); }); else m.push({ t: 'pot', p: i }); }); if (h.mir > 0) m.push({ t: 'mir' }); if (h.cub > 0) m.push({ t: 'cube' }); m = m.concat(useMoves(h, hi)); powUses(h).forEach(function (k) { m.push({ t: 'pw', k: k }); }); if (!(G.seq && G.hs.length > 1)) G.hs.forEach(function (x, i) { if (i !== hi && !x.dead && !x.done) m.push({ t: 'swap', h: i }); }); m.push({ t: 'end' });
    }
    else if (G.scr === 'reward') {
      var r = G.rw; r.pots.forEach(function (p, i) { if (!r.took['p' + i] && G.pots.length < G.pslots) m.push({ t: 'takepot', i: i }); }); (r.relics || []).forEach(function (id, i) { if (!r.took.relic && !r.took['r' + i]) m.push({ t: 'relic', i: i }); });
      Object.keys(r.cards).forEach(function (hi) { if (!r.took['c' + hi]) { r.cards[hi].forEach(function (id, i) { m.push({ t: 'pick', h: +hi, i: i }); }); m.push({ t: 'skip', h: +hi }); } }); if (G.k4 && !G.keys.s && r.relics && !r.boss && !r.vint && !r.took.rn) m.push({ t: 'key', k: 's' }); m.push({ t: 'leave' }); if (G.at >= 0 && G.map[G.at].t === 'b' && G.act < G.acts) m.push({ t: 'stop' });
    }
    else if (G.scr === 'rest') { G.rest.todo.forEach(function (hi) { var h = G.hs[hi]; if (!own(h, 'dawnstone') && !M('nosleep')) m.push({ t: 'heal', h: hi }); if (!own(h, 'great-hammer')) h.deck.forEach(function (c, i) { if (canUp(c)) m.push({ t: 'upg', h: hi, c: i }); }); m.push({ t: 'norest', h: hi }); }); if (G.k4 && !G.keys.r && G.rest.todo.length === aliveHs().length) m.push({ t: 'key', k: 'r' }); }
    else if (G.scr === 'shop') { G.shop.items.forEach(function (it, i) { if (!it.sold && G.gold >= it.p && !(it.t === 'pot' && (G.pots.length >= G.pslots || noPot()))) m.push({ t: 'buy', i: i }); }); if (G.gold >= G.shop.rm) G.hs.forEach(function (h, hi) { if (G.shop.remh.indexOf(hi) < 0 && !h.dead) h.deck.forEach(function (c, i) { if (canRem(c)) m.push({ t: 'remove', h: hi, c: i }); }); }); if (G.k4 && !G.keys.s) { /* the blue key lies in treasure and elite rooms */ } m.push({ t: 'leave' }); }
    else if (G.scr === 'event') { if (G.evn.res) m.push({ t: 'leave' }); else { evOpts().forEach(function (o, i) { if (evOk(o)) m.push({ t: 'opt', i: i }); }); if (!m.length) m.push({ t: 'leave' }); } }
    if (G.scr !== 'battle' && G.scr !== 'over') G.pots.forEach(function (p, i) { if (D.POTIONS[p].out && (p !== 'healing-draught' || G.hs.some(function (h) { return h.hp < h.mhp && !h.dead; }))) m.push({ t: 'pot', p: i }); });
    return m;
  }
  function performMove(mv) {
    if (!G || !mv) return false; if (mv.t === 'toss') { if (!G.pots[mv.p]) return false; potBack(G.pots.splice(mv.p, 1)[0]); return true; }   // discard a potion on any screen; not in validMoves, so bots never do
    if (mv.t === 'rows') return switchRows(mv.h, mv.j);   // any screen of the map between two fights; not in validMoves, so bots never shuffle for nothing
    if (mv.t === 'join') { var ok = join(mv.k); qsNext(); return ok; }
    var js = JSON.stringify(mv); if (!validMoves().some(function (v) { return JSON.stringify(v) === js; })) return false; var h;
    switch (mv.t) {
      case 'go': enterNode(mv.n); break; case 'play': play(mv.h, mv.c, mv.e, mv.x); break; case 'pot': usePot(mv.p, mv.e); break; case 'td': doTd(mv); break; case 'dm': dieMove(mv); pump(); break; case 'ch': choose(mv.i); check(); pump(); break;
      case 'shiv': h = G.hs[G.b.cur]; h.shiv--; fx('play', 'h' + G.b.cur, -1, 'shiv', mv.e); shivHit(h, G.b.en[mv.e], 0); pump(); break; case 'mir': h = G.hs[G.b.cur]; h.mir--; h.en++; fx('buff', 'h' + G.b.cur, 1, 'nrg'); break; case 'cube': h = G.hs[G.b.cur]; h.cub--; gainEn(h, 1); break; case 'use': h = G.hs[mv.h]; h.used[mv.r] = 1; rel(h, mv.r); run(h, D.RELICS[mv.r].use); pump(); break; case 'swap': G.b.cur = mv.h; break; case 'pw': h = G.hs[G.b.cur]; run(h, powOps(h, mv.k)); pump(); break;
      case 'scry': h = G.hs[G.b.pk.h]; var n = G.b.pk.n, top = h.draw.splice(h.draw.length - n, n).reverse(), kept = []; G.b.pk = null; top.forEach(function (c, i) { if (mv.keep.indexOf(i) >= 0) kept.push(c); else { var os = eff(c).os; h.disc.push(c); if (os && alive().length) { h.tn.cards++; h.tn.atk++; } if (os && alive().length) run(h, [['dmg', os]], { t: G.b.en.indexOf(lowest()), c: c, a: atk0(h) }); } }); h.draw = h.draw.concat(kept.reverse()); pump(); break;
      case 'end': h = G.hs[G.b.cur]; if (seqOn()) run(h, (h.pw.plans ? [['keep', h.pw.plans]] : []).concat([['eot'], ['eot2'], ['next']])); else run(h, [['next']]); pump(); break;
      case 'takepot': G.pots.push(G.rw.pots[mv.i]); G.rw.took['p' + mv.i] = 1; break;
      case 'relic': var w = G.rw, o = w.took.rn || 0, to = w.to ? w.to[w.boss || G.cyr ? o : mv.i] : w.boss || G.cyr ? o : mv.i % G.hs.length; w.took['r' + mv.i] = 1; w.took.rn = o + 1; if (w.took.rn >= w.nrel) w.took.relic = 1; gainRelic(w.relics[mv.i], to); break;
      case 'pick': addCard(G.hs[mv.h], G.rw.cards[mv.h][mv.i], G.rw.up); G.rw.took['c' + mv.h] = 1; putBack(G.hs[mv.h].k, G.rw.cards[mv.h].filter(function (x, i) { return i !== mv.i; })); break; case 'skip': G.rw.took['c' + mv.h] = 1; putBack(G.hs[mv.h].k, G.rw.cards[mv.h]); break;
      case 'key': G.keys[mv.k] = 1; fx('key', 'p', 0, mv.k); if (mv.k === 'r') { G.rest.todo = []; leaveNode(); } else { G.rw.took.relic = 1; G.rw.took.key = 1; } break; case 'leave': leaveNode(); break; case 'stop': G.rw = null; G.scr = 'over'; G.won = 1; break;
      case 'heal': h = G.hs[mv.h]; healH(h, restHeal(h)); if (own(h, 'long-pipe')) { G.td.push({ h: mv.h, k: 'rem' }); openTd(); } restDone(mv.h); break; case 'upg': G.hs[mv.h].deck[mv.c].u = 1; restDone(mv.h); break; case 'norest': restDone(mv.h); break;
      case 'buy': var it = G.shop.items[mv.i]; G.gold -= it.p; it.sold = 1; if (it.t === 'card') addCard(G.hs[it.h != null ? it.h : G.shop.who || 0], it.id); else if (it.t === 'relic') gainRelic(it.id, G.shop.who || 0); else G.pots.push(it.id); break;
      case 'remove': G.gold -= G.shop.rm; G.shop.remh.push(mv.h); G.shop.removed = G.shop.remh.length >= aliveHs().length ? 1 : 0; dropCard(G.hs[mv.h], mv.c); break; case 'opt': evOpt(mv.i); break;
    }
    qsNext(); return true;
  }
  function switchRows(a, b) { var A = G.hs[a], B = G.hs[b]; if (G.scr !== 'map' || !A || !B || A === B || A.dead || B.dead) return false; var r = A.row; A.row = B.row; B.row = r; return true; }
  function restDone(hi) { G.rest.todo.splice(G.rest.todo.indexOf(hi), 1); if (!G.rest.todo.length) leaveNode(); }
  function restHeal(h) { return (G.gentle ? D.GENTLE.rest : 3) + (own(h, 'healing-moss') ? 3 : 0); }
  // ---------- for the screen
  function previewHit(ei, hi) { if (!G || !G.b) return 0; var e = G.b.en[ei]; if (!e || e.dead || !e.intent || !e.intent.atk) return 0; var t = G.hs[hi != null ? hi : e.intent.tg] || G.hs[0]; if (e.intent.face && t.face !== FD(e).facing) return 0; return hitCalc(e.intent.atk + st(e, 'str') + (FD(e).powers && !e.mode ? Object.keys(t.pw || {}).length : 0), st(e, 'weak') > 0, st(t, 'vuln') > 0); }
  function sideToAct() { return G && G.scr === 'battle' && G.b.ph === 'p' ? G.b.cur : -1; }
  function checkInvariants() {
    var er = []; if (!G) return er;
    G.hs.forEach(function (h, i) { if (h.hp < 0 || h.hp > h.mhp) er.push('hp h' + i); if (h.blk < 0 || h.blk > CAP.blk) er.push('block h' + i); if (h.en < 0) er.push('energy h' + i); ['vuln', 'weak'].forEach(function (k) { if ((h.st[k] || 0) > CAP.deb) er.push(k); }); if ((h.st.str || 0) > CAP.str) er.push('str'); if (held('shiv') > CAP.shiv || held('mir') > CAP.mir) er.push('tokens'); if (G.scr === 'battle' && (junkLeft('dazed') < 0 || junkLeft('burn') < 0)) er.push('status supply');
      if (G.scr === 'battle' && !h.dead && !G.b.stk.length) { var own = {}; var dk = h.deck.filter(function (c) { return D.CARDS[c.id].type !== 'X'; }); dk.forEach(function (c) { own[c.uid] = 1; }); var seen = {}, dup = 0, mine = 0; [h.draw, h.hand, h.disc, h.exh].forEach(function (a) { a.forEach(function (c) { if (seen[c.uid]) dup++; seen[c.uid] = 1; if (own[c.uid]) mine++; }); }); if (dup) er.push('card twice h' + i); if (mine + dk.filter(function (c) { return D.CARDS[c.id].type === 'P'; }).length < dk.length) er.push('card lost h' + i + ' ' + mine + '/' + dk.length); } });
    if (G.gold < 0) er.push('gold'); if (G.pots.length > G.pslots) er.push('potions'); if (G.b) { var p = 0; G.b.en.forEach(function (e) { if (e.hp < 0 || e.hp > e.mhp) er.push('foe hp ' + e.id); if (!e.dead) p += st(e, 'poison'); }); if (p > CAP.poison) er.push('poison'); } return er;
  }
  // a game saved by an older version: names that are gone get the one that took their place, a foe in play keeps its first version
  function migrate(s) {
    Object.keys(EC.GONE).forEach(function (k) { s = s.split('"' + k + '"').join('"' + EC.GONE[k] + '"'); }); var g = JSON.parse(s), b = g.b, uq = function (a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); };
    if (b) b.en.forEach(function (e) { if (e.pf) { e.v = 'f'; delete e.pf; } }); [1, 2, 3].forEach(function (a) { if (g.enc && g.enc[a]) g.enc[a] = g.enc[a].filter(function (i) { return i < D.ENC[a].length + 3 && (i < D.ENC[a].length || g.asc >= 7); }); });
    if (g.relics) { g.relics = uq(g.relics); g.rk = uq(g.rk).filter(function (r) { return g.relics.indexOf(r) < 0; }); g.hs.forEach(function (h) { h.rel = uq(h.rel); }); } return g;
  }
  function save() { try { localStorage.setItem('emberclimb.save3', JSON.stringify(G)); } catch (e) { } }
  function load() { try { var s = localStorage.getItem('emberclimb.save3'); if (!s) return null; G = migrate(s); return G; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem('emberclimb.save3'); } catch (e) { } }
  // dry run of one card on a copy of the state: damage and kills per foe, Block and healing per hero
  function previewPlay(hi, ci, ti, xs) {
    if (!G || !G.b || !G.hs[hi] || !G.hs[hi].hand[ci]) return null; var keep = G, kA = ATK, out = null;
    try {
      G = JSON.parse(JSON.stringify(keep)); G.q = []; var en = G.b.en, b0 = en.map(function (e) { return { hp: e.hp, blk: e.blk, dead: e.dead }; }), hp0 = G.hs.map(function (x) { return x.hp; }), e0 = eff(G.hs[hi].hand[ci]); play(hi, ci, e0.tgt ? ti : undefined, xs);
      var blk = G.hs.map(function () { return 0; }), heal = blk.slice(), fd = b0.map(function () { return 0; }); G.q.forEach(function (f) { if (!f.w || !f.n) return; var k = +f.w.slice(1); if (f.w[0] === 'e' && f.k === 'dmg' && f.x !== 'poison' && k < fd.length) fd[k] += f.n; if (f.w[0] === 'h') { if (f.k === 'blk') blk[k] += f.n; else if (f.k === 'heal') heal[k] += f.n; } });
      out = { en: b0.map(function (b, i) { var e = en[i], kl = !b.dead && !!e.dead, dd = Math.max(0, b.hp + b.blk - Math.max(0, e.hp) - e.blk); return { dmg: kl ? Math.max(dd, fd[i]) : dd, hpLoss: Math.max(0, b.hp - Math.max(0, e.hp)), stripped: Math.max(0, b.blk - e.blk), kill: kl, over: kl ? Math.max(0, fd[i] - b.hp - b.blk) : 0 }; }), blk: blk, heal: heal, selfHp: G.hs.map(function (x, i) { return hp0[i] - x.hp; }), won: G.scr === 'reward', lost: G.scr === 'over', rnd: false };
    } catch (x) { out = null; } G = keep; ATK = kA; return out;
  }
  // "what will this turn really cost me": the turn is ended and the foes act on a copy, so orbs, Weak, Wrath, Burns and Block all count. Stops before the next round is rolled
  function previewEnd() {
    if (!G || !G.b || G.b.ph !== 'p' || G.b.dw || G.b.pk) return null; var keep = G, kA = ATK, out = null;
    try {
      G = JSON.parse(JSON.stringify(Object.assign({}, keep, { map: [], q: [] }))); var n = 0, hp = function () { return G.hs.map(function (h) { return Math.max(0, h.hp); }); }, h0 = hp(), by = {}, k, m, a, ei;
      while (G.scr === 'battle' && G.b.ph === 'p' && n++ < 60) { m = G.b.pk ? validMoves() : [{ t: 'end' }]; performMove(m[m.length - 1]); }
      k = hp(); while (G.scr === 'battle' && G.b && G.b.ph === 'e' && G.b.oi < G.b.ord.length) { ei = G.b.ord[G.b.oi] % 1000; a = hp(); step(); by[ei] = hp().map(function (x, i) { return Math.max(0, a[i] - x) + (by[ei] ? by[ei][i] : 0); }); }
      m = hp(); out = { self: h0.map(function (x, i) { return Math.max(0, x - k[i]); }), by: by, tot: h0.map(function (x, i) { return Math.max(0, x - m[i]); }) };
    } catch (x) { out = null; } G = keep; ATK = kA; return out;
  }
  // the moves printed on a foe's card, in order, with the one it makes now
  function moves(e) { var pat = patOf(e); return pat.map(function (s, i) { return { now: i === e.i % pat.length, step: s, once: s.g ? 1 : 0, past: s.g && e.sp && e.sp.indexOf(i) >= 0 && i !== e.i ? 1 : 0 }; }); }
  EC.E = {
    MODS: X9.MODS, GOALS: X9.GOALS, DECKS: DECKS, canJoin: canJoin, lock: function () { }, boxes: boxes, lockOf: lockOf, BOX: BOX, newGame: newGame, G: function () { return G; }, set: function (g) { G = g; }, validMoves: validMoves, performMove: performMove, step: step, settle: settle, sideToAct: sideToAct, checkInvariants: checkInvariants, eff: eff, lines: lines, ops: function (o) { return o.map(function (x) { return word(x, 0).join(' '); }).join(' '); }, power: PT, previewHit: previewHit, previewPlay: previewPlay, previewEnd: previewEnd, moves: moves, canPlay: canPlay, cost: cost, reachable: reachable, save: save, load: load, clear: clear, has: has, own: own, restHeal: restHeal, evOpts: evOpts, evOk: evOk, tdOk: function (c) { return tdOk(G.td[0], c); }, okPick: function (i) { return okPick(G.b.pk, i); }, src: function () { return src(G.b.pk); }, limit: limit, num: function (v, h, e, X, c) { return val(v, h, e, X, c); }, canUp: canUp, canRem: canRem, allKeys: allKeys, dark: darkV, maxEn: function (h) { var b = 3 + (h.pw.fusion || 0); h.rel.forEach(function (r) { b += D.RELICS[r].en || 0; }); return Math.min(CAP.en, b); }, mk: mk, migrate: migrate, setSeed: function (s) { if (G) G.rs = s | 0; },
    debug: {
      junk: function (hi, id, n, where) { addJunk(G.hs[hi], id, n, where); },
      fight: function (kind, o) { if (G.at < 0) { G.at = 0; G.floor = 1; } startBattle(kind, o); }, foes: function (ids) { if (G.at < 0) { G.at = 0; G.floor = 1; } startBattle('m'); G.sup = {}; G.b.en = ids.map(function (id, i) { return mkEnemy(id, i % G.hs.length); }); G.b.pk = null; G.b.dw = 0; alive().forEach(plan); }, run: function (hi, ops, t) { run(G.hs[hi], ops, { t: t, a: atk0(G.hs[hi]) }); pump(); }, die: function (n) { G.b.die = n; alive().forEach(setInt); }, relic: function (id, hi) { gainRelic(id, hi || 0); }, grant: grant, ev: openEv, act: function (a) { G.act = a; startAct(); },
      boss: function () { G.at = G.map.length - 1; G.floor = G.map[G.at].f; startBattle('b'); }, hurt: function (hi, n) { hurtHero(G.hs[hi], n, 1); }, split: function () { if (G.b) { G.b.en.forEach(function (e) { if (FD(e).split) { e.hp = 0; e.dead = 1; } }); doSplits(); alive().forEach(plan); } }, win: function () { if (G.b) { G.b.en.forEach(function (e) { e.hp = 0; e.dead = 1; e.splitDone = 1; }); winBattle(); } },
      shop: function () { G.at = G.map.filter(function (n) { return n.f === 3; })[0].id; G.floor = 3; G.gold = 50; genShop(); }, rest: function () { G.at = G.map.filter(function (n) { return n.f === G.F; })[0].id; G.floor = G.F; G.rest = { todo: G.hs.map(function (h, i) { return i; }) }; G.scr = 'rest'; G.hs.forEach(function (h) { h.hp = Math.floor(h.mhp * 0.5); }); }, event: function (id) { G.at = G.map.filter(function (n) { return n.f === 4; })[0].id; G.floor = 4; openEv(id); }, over: function (w) { G.scr = 'over'; G.won = w ? 1 : 0; G.b = null; },
      treasure: function () { G.at = G.map.filter(function (n) { return n.f === 5; })[0].id; G.rw = { gold: 0, cards: {}, pots: [], relics: G.rk.splice(-G.hs.length), took: {}, treasure: 1, nrel: G.hs.length }; G.scr = 'reward'; }
    }
  };
  if (typeof module !== 'undefined') module.exports = EC;
})();
