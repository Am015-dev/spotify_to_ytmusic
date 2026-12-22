// Compares every card and company with the published one: kind, price, tags, requirement, points, resource it holds and each effect.
// published.json holds the published facts (taken by script from a public card list), under our own ids. node data/compare.js (exit 1 on a difference)
const cards = require('./cards.json'), corps = require('./corps.json'), pub = require('./published.json');
const per = o => o.per.replace(/^(tag|tagOthers):/, '$1:') + (o.div ? '/' + o.div : '');
function fam(l, c, pre = '') {   // every effect as one plain fact, in the words of published.json
  return (l || []).flatMap(o => {
    const n = o.n;
    switch (o.op) {
      case 'prod': case 'gain': return [pre + o.op + ' ' + o.r + ' ' + n];
      case 'prodper': return [pre + 'prod ' + o.r + ' ' + n + ' per ' + per(o)]; case 'gainper': return [pre + 'gain ' + o.r + ' ' + n + ' per ' + per(o)];
      case 'lose': return [pre + (pre === 'act ' ? 'spend ' : 'lose ') + o.r + ' ' + n].concat(o.pay ? [pre + 'pay with ' + o.pay] : []);
      case 'rprod': return ['anyprod ' + o.r + ' ' + n]; case 'rres': return [pre + 'remove ' + o.r + ' ' + n]; case 'steal': return [pre + 'steal ' + o.r + ' ' + n]; case 'rcard': return [pre + 'removecard ' + o.kind + ' ' + n]; case 'take': return [pre + 'take ' + o.kind, pre + 'add 1 self'];
      case 'temp': case 'oxy': case 'tr': case 'draw': return [pre + o.op + ' ' + n]; case 'trper': return [pre + 'tr ' + n + ' per ' + o.per];
      case 'ocean': return [pre + 'ocean ' + n + (o.where ? ' ' + o.where : '')].concat(o.flood ? ['flood ' + o.flood] : []);
      case 'tile': return [pre + 'tile ' + o.t + (o.where ? ' ' + ({ noctis: 'reserved', 'offmap:m1': 'offmap 1', 'offmap:m2': 'offmap 2' }[o.where] || o.where) : '')].concat(o.mine ? ['metal production'] : []);
      case 'look': return [pre + 'look ' + n + (o.pay ? ' pay ' + o.pay : ' keep ' + o.keep)];
      case 'addres': return [pre + 'add ' + (o.to === 'any' ? o.kind + ' ' + n + ' other' : n + ' ' + o.to)]; case 'useres': return [pre + 'use ' + n];
      case 'choose': return o.opts.flatMap(x => fam(x, c, pre + 'or ')); case 'copyprod': return ['copy building production']; case 'swap': return [pre + 'swap ' + o.what + ' ' + o.r + ' ' + o.to];
      case 'iftags': return fam(o.other, c).concat(fam(o.then, c).map(x => 'with ' + o.n + ' ' + o.tag + ' tags: ' + x)); case 'claim': return ['claim']; case 'next': return ['next ' + (o.disc ? 'disc ' + o.disc : 'slack ' + o.slack)];
      case 'reveal': return [pre + 'reveal ' + o.tag]; case 'cycle': return [pre + 'cycle'];
    }
    return ['? ' + JSON.stringify(o)];
  });
}
function eff(e, c) {
  const w = [].concat(e.tag || []).sort().join();
  switch (e.e) {
    case 'disc': return ['cards' + (w ? ' ' + w : '') + ' -' + e.n]; case 'steelVal': return ['steel worth ' + e.n]; case 'tiVal': return ['ti worth ' + e.n]; case 'reqSlack': return ['slack ' + e.n]; case 'stdDisc': return ['project ' + e.which + ' -' + e.n];
    case 'greenCost': return ['greenery ' + e.n]; case 'heatAsMc': return ['heat as mc']; case 'protect': return ['protect'];
    case 'onTag': return fam(e.do, c, 'on ' + w + (e.event ? ' event' : '') + (e.any ? ' any' : '') + (e.self ? ' self' : '') + ': '); case 'onTile': return fam(e.do, c, 'on ' + e.t + (e.any ? ' any' : '') + (e.planet ? ' planet' : '') + ': ');
    case 'onStd': return fam(e.do, c, 'on project: '); case 'onPay': return fam(e.do, c, 'on price ' + e.min + ': '); case 'onBonus': return fam(e.do, c, 'on metal space: ');
  }
  return ['? ' + JSON.stringify(e)];
}
function facts(c) {
  const o = { id: c.id }; if (c.type) { o.type = c.type; o.cost = c.cost; } else o.mc = c.mc;
  o.tags = (c.tags || []).slice().sort(); o.req = {};
  for (const k in c.req || {}) { const v = c.req[k]; if (k === 'tags') for (const t in v) o.req['tag ' + t] = v[t]; else if (k === 'prod') for (const r in v) o.req['prod ' + r] = v[r]; else if (typeof v === 'object') for (const m in v) o.req[k + ' ' + m] = v[m]; else o.req[k] = v; }
  const v = c.vp; o.vp = !v ? 0 : typeof v === 'number' ? v : v.per === 'found' ? 'found ' + v.n : (v.n || 1) + ' per ' + (v.every || 1) + ' ' + (v.per === 'tag' ? 'tag ' + v.tag : v.per);
  if (c.res) o.res = c.res;
  o.does = c.beginner ? ['ten cards free'] : [].concat(fam(c.play, c), fam(c.start, c), fam(c.first, c, 'first '), ...(c.action || []).map(a => fam(a.cost, c, 'act ').concat(fam(a.do, c, 'act '), a.need ? ['act need ' + a.need] : [])), ...(c.effect || []).map(e => eff(e, c)), c.safe ? ['protected card'] : []).sort();
  return o;
}
const norm = o => JSON.stringify(Object.keys(o).sort().map(k => [k, k === 'req' ? Object.entries(o.req).sort() : o[k]]));
const all = cards.concat(corps), by = Object.fromEntries(all.map(c => [c.id, facts(c)])), diff = [];
if (cards.length !== 208 || corps.length !== 13 || pub.length !== 221) diff.push('count ' + [cards.length, corps.length, pub.length]);
let same = 0; pub.forEach(p => { if (by[p.id] && norm(by[p.id]) === norm(p)) same++; else diff.push(p.id + '\n  published ' + JSON.stringify(p) + '\n  ours      ' + JSON.stringify(by[p.id])); });
if (require.main === module) { console.log(same + ' of ' + pub.length + ' as published'); if (diff.length) { console.log(diff.join('\n')); process.exit(1); } }
module.exports = { same, diff };
