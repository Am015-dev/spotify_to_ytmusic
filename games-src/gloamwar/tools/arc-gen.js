// Writes each chapter's `arc` into campaign.json (DESIGN-PASS.md): fronts, the mid-chapter event card, and from chapter 6
// three win paths. Path thresholds come from tools/arc-tune.json when present (tools/arc-sim.js writes it).
// node tools/arc-gen.js  (idempotent; rerun after editing templates or the tune file)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), { filename: f }));
const FILE = path.join(ROOT, 'campaign.json'), DATA = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const TUNE = fs.existsSync(path.join(__dirname, 'arc-tune.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'arc-tune.json'), 'utf8')) : {};
const SETTLE = { town: 1, city: 1, strong: 1, fort: 1 };
const RELIC = { walk: 1, road: 1, safe: 1 };
const rn = r => REG[r].n, cast = k => (DATA.cast[k] || {}).name || k;
function dealt(c) { const cc = JSON.parse(JSON.stringify(c)); delete cc.arc; const feats = CAMPX.featsUpTo(DATA, c.id); return newGame({ seed: 777, deal: G => CAMPX.deal(G, cc, {}, null, feats) }); }
function near(G, rid, side) { return adj(rid).some(r => armyAt(G, r, side)) || armyAt(G, rid, side); }
// ---- fronts: one of yours to keep (the enemy is next to it), one of theirs to strike (your army is next to it), a third when the chapter is long
function fronts(c, G) {
  const me = c.setup.side, foe = other(me), goalR = c.goal.rids || (c.goal.rid ? [c.goal.rid] : []);
  let pool = new Set(c.regions || []); [...pool].concat(goalR, c.stage && c.stage.cam ? [c.stage.cam] : []).forEach(r => { if (REG[r]) { pool.add(r); adj(r).forEach(x => pool.add(x)); } });
  const cam = (c.stage && c.stage.cam) || goalR[0] || (c.regions || [])[0] || 'citadel', dc = dist(cam, 3);
  const ok = r => SETTLE[REG[r].set] && REG[r].nat && goalR.indexOf(r) < 0 && !(c.stage && c.stage.lan === r) && r !== 'blackgate' && r !== 'citadel';
  pool = [...pool].filter(ok);
  if (pool.filter(r => controller(G, r) === me).length < 1 || pool.filter(r => controller(G, r) === foe).length < 1) Object.keys(dc).filter(ok).forEach(r => { if (pool.indexOf(r) < 0) pool.push(r); });
  const dd = r => dc[r] != null ? dc[r] : 9;
  const mine = pool.filter(r => controller(G, r) === me).sort((a, b) => near(G, b, foe) - near(G, a, foe) || dd(a) - dd(b));
  const theirs = pool.filter(r => controller(G, r) === foe).sort((a, b) => near(G, b, me) - near(G, a, me) || (REG[a].set === 'strong') - (REG[b].set === 'strong') || dd(a) - dd(b));
  const relic = RELIC[c.goal.k] || (c.paths && c.paths.length), out = [];
  const kMine = me === 'D' ? (RELIC[c.goal.k] ? 'supply' : 'muster') : 'muster', kTheirs = me === 'D' ? (RELIC[c.goal.k] ? 'watch' : 'levy') : 'levy';
  if (theirs[0]) out.push({ rid: theirs[0], k: kTheirs });
  if (mine[0]) out.push({ rid: mine[0], k: kMine });
  if (c.setup.lim >= 8) {
    const third = theirs.slice(1).concat(mine.slice(1)).filter(r => !out.some(f => f.rid === r))[0];
    const used = out.map(f => f.k), k3 = ['levy', 'watch', 'muster', 'supply'].filter(k => used.indexOf(k) < 0 && (me === 'D' || (k !== 'watch' && k !== 'supply')))[0];
    if (third && k3) out.push({ rid: third, k: k3 });
  }
  if (c.setup.calm) return out.filter(f => f.k === 'supply').map(f => Object.assign(f, { n: ARC.FRONT[f.k].n + ' of ' + rn(f.rid) }));   // chapter 1 teaches the Relic only: one front you hold, no war
  out.forEach(f => { f.n = ARC.FRONT[f.k].n + ' of ' + rn(f.rid); });
  return out;
}
// ---- event cards: a story beat at mid-chapter with two choices, each a gain, a cost and a rule twist for the rest of the chapter
function natOf(G, rid, side) { return ARC.natFor(G, rid, side) || NAT_ORDER.filter(n => natSide(n) === side)[0]; }
const FOE = { 1: 'marshal', 2: 'vael', 3: 'king' };
const EV = {
  relic: [
    (x) => ({ title: 'The smugglers’ boat', who: 'pell', text: `${cast('pell')} has found a boatman below ${x.place} who asks no questions and takes gold. The river runs east, toward the Furnace, past every watchfire.`,
      a: ['Take the boat', '+2 steps now, but +2 corruption', [['steps', 2], ['dt', 2]]], b: ['Keep to the hills', 'the Watch rolls 1 die fewer from now on, but you get 1 action die fewer for 2 turns', [['hm', -1], ['xd', 'D', -1, 2]]] }),
    (x) => ({ title: 'Sanctuary', who: 'sylwen', text: `The monks of ${x.place} open their gate to the embassy. ${cast('sylwen')} says the Relic has not been this quiet in weeks. ${cast('orrin')} says weeks are what we do not have.`,
      a: ['Rest in the monastery', 'corruption −2, but 1 turn less on the clock', [['dt', -2], ['lim', -1]]], b: ['Press on before dawn', '+1 action die for 2 turns, but +1 corruption', [['xd', 'D', 1, 2], ['dt', 1]]] }),
    (x) => ({ title: 'A guide who knows too much', who: 'kestrel', text: `A shepherd from ${x.place} offers the hidden path, and he knows it is a relic you carry. ${cast('kestrel')} watches his hands. Someone paid him once already.`,
      a: ['Trust the shepherd', '+1 step now, but the Watch rolls 1 die more from now on', [['steps', 1], ['hm', 1]]], b: ['Send him away', 'the Watch rolls 1 die fewer from now on, but +1 corruption', [['hm', -1], ['dt', 1]]] })
  ],
  army: [
    (x) => ({ title: 'Deserters at the gate', who: 'darian', text: `Forty men from ${x.foePlace} walk up to ${x.place} under a white cloth. Their lord fled. ${cast('darian')} could use spears; ${cast('orrin')} remembers the last time a gate was opened at night.`,
      a: ['Take them in', `+2 soldiers at ${x.place}, but the rival gets +1 action die for 2 turns`, [['put', x.mineR, x.mineN, 2, 0, 0], ['xd', x.foe, 1, 2]]], b: ['Turn them away', '+1 action die for 2 turns, but no new men', [['xd', x.me, 1, 2]]] }),
    (x) => ({ title: 'Famine in the theme', who: 'hobb', text: `The granaries at ${x.place} are half rot. ${cast('hobb')} counts sacks by candlelight: feed the soldiers or feed the town, not both.`,
      a: ['Feed the soldiers', '+1 action die for 3 turns, but the rival raises 2 men at ' + x.foePlace, [['xd', x.me, 1, 3], ['put', x.foeR, x.foeN, 2, 0, 0]]], b: ['Feed the town', `+2 soldiers at ${x.place} (the town takes up spears), but 1 action die fewer next turn`, [['put', x.mineR, x.mineN, 2, 0, 0], ['xd', x.me, -1, 1]]] }),
    (x) => ({ title: 'A miracle at the walls', who: 'sylwen', text: `The icon over the gate of ${x.place} wept oil at dawn. The soldiers kneel. ${cast('sylwen')} does not know if it is a miracle or a leaking roof, and she says so.`,
      a: ['Proclaim the miracle', `+1 cataphract at ${x.place} and +1 card, but 1 turn less on the clock`, [['put', x.mineR, x.mineN, 0, 1, 0], ['cards', x.me, 1], ['lim', -1]]], b: ['Tell the truth', '1 more turn on the clock, but no gift', [['lim', 1]]] }),
    (x) => ({ title: 'The betrayal', who: 'murk', text: `${cast('murk')} sends a letter: for gold, his men at ${x.foePlace} will stand aside. He wore three coats this year. He may wear a fourth.`,
      a: ['Pay him', `2 enemy soldiers leave ${x.foePlace}, but the rival gets +1 action die for 2 turns`, [['cut', x.foeR, null, 2, 0, 0], ['xd', x.foe, 1, 2]]], b: ['Burn the letter', `+1 soldier at ${x.place}; the rival keeps his men`, [['put', x.mineR, x.mineN, 1, 0, 0]]] })
  ],
  gside: [
    (x) => ({ title: 'A traitor in the embassy', who: 'grell', text: `${cast('grell')} has a candle-seller who will mark the embassy’s road with wax. Wax is cheap. Traitors are not.`,
      a: ['Buy the traitor', 'the Watch rolls 1 die more from now on, but the Empire gets +1 action die for 2 turns', [['hm', 1], ['xd', 'D', 1, 2]]], b: ['Trust the hounds', '+1 action die for 2 turns', [['xd', 'G', 1, 2]]] }),
    (x) => ({ title: 'Plague in the camps', who: 'voice', text: `Coughing in the tents below ${x.place}. ${cast('voice')} says the King does not wait for coughs.`,
      a: ['March the sick', `+1 action die for 2 turns, but 2 of your soldiers fall at ${x.place}`, [['xd', 'G', 1, 2], ['cut', x.mineR, null, 2, 0, 0]]], b: ['Burn the tents and wait', '1 more turn on the clock, but 1 action die fewer next turn', [['lim', 1], ['xd', 'G', -1, 1]]] })
  ]
};
function evFor(c, G, fr, idx) {
  const me = c.setup.side, foe = other(me), fam = me === 'G' ? 'gside' : RELIC[c.goal.k] ? 'relic' : 'army';
  const mineF = fr.filter(f => controller(G, f.rid) === me)[0], foeF = fr.filter(f => controller(G, f.rid) === foe)[0];
  const home = me === 'D' ? 'citadel' : 'blackgate';
  const mineR = mineF ? mineF.rid : (c.goal.rids && c.goal.rids.filter(r => controller(G, r) === me)[0]) || home;
  const foeR = foeF ? foeF.rid : (c.goal.rids && c.goal.rids.filter(r => controller(G, r) === foe)[0]) || (me === 'D' ? 'blackgate' : 'citadel');
  const place = rn((c.stage && c.stage.mark && c.stage.mark.region) || mineR);
  const x = { me, foe, place: fam === 'relic' ? rn((c.stage && c.stage.lan) || mineR) : rn(mineR), foePlace: rn(foeR), mineR, foeR, mineN: natOf(G, mineR, me), foeN: natOf(G, foeR, foe) };
  if (fam === 'army') x.place = rn(mineR);
  const list = EV[fam], e = list[idx % list.length](x);
  e.t = c.id === 'c01' ? 3 : Math.max(2, Math.round(c.setup.lim * 0.45));
  return e;
}
// ---- paths (chapter 6 on): the chapter's own goal is "hold the walls" unless it is a Relic goal; thresholds from arc-tune.json
function paths(c, G, pos) {
  if (pos < 6 || c.setup.side !== 'D') return null;
  if (TUNE[c.id] && TUNE[c.id].p > 0.85) return null;   // its own goal already wins too often: three plans would make it a walkover (DESIGN-PASS.md)   // the three plans are the Empire's (Night Court chapters keep their one goal)
  const me = c.setup.side, foe = other(me), t = TUNE[c.id] || {}, g = c.goal, out = [];
  // relic
  if (me === 'D') out.push({ s: 'relic', goal: G.F.road >= 0 || g.k === 'road' ? { k: 'road', n: t.road != null ? t.road : Math.max(1, (g.k === 'road' ? g.n : 1)) } : { k: 'walk', n: t.walk || Math.max(3, Math.round(c.setup.lim * 0.7)) } });
  else out.push({ s: 'relic', goal: { k: 'taint', n: t.taint || Math.min(11, G.F.taint + 4) } });
  // walls
  if (!RELIC[g.k] && g.k !== 'taint' && g.k !== 'war') out.push({ s: 'walls', goal: Object.assign({}, g, { text: undefined, type: undefined }) });
  else {
    const own = (c.regions || []).concat(adj(c.stage && c.stage.cam || 'citadel')).filter((r, i, a) => a.indexOf(r) === i && REG[r] && SETTLE[REG[r].set] && controller(G, r) === me).slice(0, 2);
    out.push({ s: 'walls', goal: own.length ? { k: 'hold', rids: own } : { k: 'vp', n: 2 } });
  }
  if (out[0].goal.k === g.k && (RELIC[g.k] || g.k === 'taint')) out[0].goal = Object.assign({}, g, { text: undefined, type: undefined });
  // rally: the player's nations not yet at war, nearest to war first
  const nats = NAT_ORDER.filter(n => natSide(n) === me && G.pol[n].s > 0).sort((a, b) => G.pol[a].s - G.pol[b].s);
  const k = t.rally || 1;
  if (g.k === 'war') out.push({ s: 'rally', goal: Object.assign({}, g) }); else if (t.nats) out.push({ s: 'rally', goal: { k: 'war', nats: t.nats } }); else if (t.vp) out.push({ s: 'rally', goal: { k: 'vp', n: t.vp } }); else out.push({ s: 'rally', goal: nats.length ? { k: 'war', nats: nats.slice(0, Math.min(k, nats.length)) } : { k: 'vp', n: t.vp || 4 } });
  out.forEach(p => { delete p.goal.text; delete p.goal.type; });
  return out;
}
let n = 0;
DATA.chapters.forEach((c, i) => {
  if (TUNE[c.id] && TUNE[c.id].lim && TUNE[c.id].p <= 0.85 && c.setup.side === 'D' && i + 1 >= 6) c.setup.lim = TUNE[c.id].lim;   // the tuner shortened a far too easy clock
  const G = dealt(c), fr = fronts(c, G);
  const arc = { fronts: fr };
  arc.ev = evFor(c, G, fr, i);
  const ps = paths(c, G, i + 1); if (ps) arc.paths = ps;
  c.arc = arc; n++;
  if (ps) {   // the goal text the chapter card shows names all three ways; the tuned win rate of the plain bot is the chapter's balance
    c.goal.text = ARC.pathsText(c, CAMPX.goalText);
    if (TUNE[c.id] && TUNE[c.id].p != null) c.bal = Object.assign({}, c.bal, { p: TUNE[c.id].p, games: TUNE[c.id].n, paths: TUNE[c.id].rates });
  }
});
fs.writeFileSync(FILE, JSON.stringify(DATA, null, 1) + '\n');
console.log('arc written for', n, 'chapters; paths on', DATA.chapters.filter(c => c.arc.paths).length);
