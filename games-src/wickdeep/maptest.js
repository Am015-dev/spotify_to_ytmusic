// Map validator: every scenario parses, doors join exactly 2 rooms, all rooms reachable, 4 starts in room 0, legend complete.
global.window = global; require('./src/data.js'); require('./src/scen.js'); ['foes', 'gear', 'cards', 'heroes2', 'pub', 'regions', 'tune', 'craft', 'pubrules', 'walls', 'engine'].forEach(f => require('./src/' + f + '.js'));
const D = WDD, E = WD; let bad = 0; const shapes = {}, flags = [{}, { broom: 1, hobb: 1, tallow: 1, free: 1, read: 1, chair: 1 }, { rest: 1, abbey: 1, snuffed: 1, smash: 1, burnt: 1, ended: 1 }];
for (const s of D.SCEN_LIST) {
  const errs = [];
  const w = s.map.map(r => r.length);
  const m = E.parseMap(s, 4);
  const doors = Object.keys(m.hex).filter(k => m.hex[k].t === 'door');
  doors.forEach(k => { if (m.hex[k].rooms.length !== 2) errs.push('door ' + k + ' joins ' + m.hex[k].rooms.length + ' rooms'); });
  if (m.starts.length < 4) errs.push('starts ' + m.starts.length);
  const r0 = m.starts.length ? m.hex[m.starts[0]].room : -1;
  if (m.starts.some(k => m.hex[k].room !== r0)) errs.push('starts in several rooms');
  // reachability over doors
  const seen = { [r0]: 1 }; let ch = true;
  while (ch) { ch = false; doors.forEach(k => { const rs = m.hex[k].rooms; if (rs.some(r => seen[r]) && rs.some(r => !seen[r])) { rs.forEach(r => seen[r] = 1); ch = true; } }); }
  if (Object.keys(seen).length !== m.rooms) errs.push('rooms ' + m.rooms + ' reachable ' + Object.keys(seen).length);
  // on foot, without flying: every floor hex, foe, goal and thing to use can be reached, whatever the story choices (gates open by lever or surprise, planks hold)
  flags.forEach((fl, fi) => {
    const h = E.parseMap(s, 4, fl).hex, st = m.starts[0], S = { [st]: 1 }, q = [st];
    while (q.length) E.nb(q.pop()).forEach(n => { const x = h[n]; if (!x || S[n]) return; S[n] = 1; if (x.t !== 'pit' && (x.t !== 'o' || (x.ob && x.ob.t === 'gate'))) q.push(n); });
    const lost = Object.keys(h).filter(k => !S[k] && h[k].t !== 'pit' && !(h[k].t === 'o' && !h[k].ob)); if (lost.length) errs.push('flags ' + fi + ': cannot walk to ' + lost.map(k => { const p = E.P(k); return 'r' + p[1] + 'c' + (p[0] + (p[1] - (p[1] & 1)) / 2); }).join(' '));
  });
  const shape = s.map.map(r => r.replace(/[^ #]/g, '.')).join('|'); if (shapes[shape]) errs.push('same outline as ' + shapes[shape]); shapes[shape] = s.id;
  s.map.join('').split('').forEach(c => { if (/[a-zA-Z]/.test(c) && !'SDTXoLP'.includes(c) && !s.legend[c]) errs.push('no legend ' + c); });
  if (s.goal.t === 'loot' && (s.map.join('').split('T').length - 1) < s.goal.n) errs.push('not enough T');
  if ((s.goal.t === 'escape' || s.goal.t === 'reach') && !s.map.join('').includes('X')) errs.push('no X');
  if (s.goal.t === 'light' && Object.values(m.hex).filter(h => h.ob && h.ob.t === 'candle').length < s.goal.n) errs.push('not enough candles');
  if (s.goal.t === 'objs' && m.place.filter(p => p.kind === 'obj').length < s.goal.n) errs.push('not enough A');
  if (m.place.some(p => p.kind !== 'ally' && m.hex[p.k].room === r0 && m.starts.some(k => E.dist(k, p.k) < 3)) && !(s.goal.t === 'survive' || s.goal.t === 'protect' || m.rooms === 1)) errs.push('monster beside a start hex');
  const counts = [2, 3, 4].map(np => E.parseMap(s, np).place.length);
  console.log((errs.length ? 'FAIL ' : 'ok   ') + String(s.id).padStart(2) + ' ' + s.n.padEnd(20) + ' rooms ' + m.rooms + ' monsters ' + counts.join('/') + ' ' + errs.join('; '));
  bad += errs.length ? 1 : 0;
}
console.log(bad ? bad + ' maps FAIL' : 'all ' + D.SCEN_LIST.length + ' maps ok'); process.exit(bad ? 1 : 0);
