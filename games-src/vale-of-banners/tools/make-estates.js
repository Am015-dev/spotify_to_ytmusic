// Finds the estates nobody has published (BOXES-DESIGN.md 2 and 6): stone estates 24-30 (the edges seen in pictures stay) and the harder solo estate 34.
// node tools/make-estates.js  -> rows to paste into src/boxes.js. Same seed, same estates.
let rs = 77; const rnd = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = Math.imul(rs ^ (rs >>> 15), rs | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL = 'CCCCMMMKKKKKKBBBBBBBBBBBBPPPPPPSSSSSS';
function shape(rows) { const C = []; rows.forEach(([s, w], r) => [...w].forEach((ch, i) => ch !== '.' && C.push({ r, x: s + 2 * i, fix: ch === '?' ? null : ch }))); C.forEach(a => a.nb = C.map((b, j) => a !== b && (b.r === a.r && Math.abs(a.x - b.x) === 2 || Math.abs(a.r - b.r) === 1 && Math.abs(a.x - b.x) === 1) ? j : -1).filter(j => j >= 0)); return C; }
function fields(C, L) { const seen = [], out = []; C.forEach((c, i) => { if (seen[i]) return; const st = [i], f = []; seen[i] = 1; while (st.length) { const x = st.pop(); f.push(x); C[x].nb.forEach(n => { if (!seen[n] && L[n] === L[i]) { seen[n] = 1; st.push(n); } }); } out.push(f); }); return out; }
function anneal(C, cost) {
  const rest = [...ALL]; C.forEach(c => { if (c.fix) rest.splice(rest.indexOf(c.fix), 1); }); mix(rest); const L = C.map(c => c.fix || rest.pop()); let v = cost(L); const free = C.map((c, i) => c.fix ? -1 : i).filter(i => i >= 0);
  for (let k = 0; k < 20000 && v > 0; k++) { const a = free[Math.floor(rnd() * free.length)], b = free[Math.floor(rnd() * free.length)]; if (L[a] === L[b]) continue; [L[a], L[b]] = [L[b], L[a]]; const w = cost(L); if (w <= v || rnd() < Math.exp((v - w) / (3 * (1 - k / 20000) + .01))) v = w; else [L[a], L[b]] = [L[b], L[a]]; }
  return { L, v };
}
const text = (C, L) => { const o = {}; C.forEach((c, i) => (o[c.r] = o[c.r] || []).push(L[i])); return Object.keys(o).map(r => o[r].join('')).join(' '); };
const HEX = [-3, -4, -5, -6, -5, -4, -3], EDGE = { 22: '??BB ???CB ????SB ?????SB ????KP ???CP ??PP', 26: '???B ???BB ?????B ?????KK ????BK ???KB ??KC', 27: '??KK ???SB ????SC ?????BM ????BB ????B ??CB', 30: '??KM ???KS ????BC ?????PP ????BC ???KB ??SM' };
// fields like the read ones: `want` of them, none over 8, keeps mostly apart, not everything in singles
const plan = want => (C, L) => { const F = fields(C, L), big = F.filter(f => f.length > 8).length, one = F.filter(f => f.length === 1).length, keeps = F.filter(f => L[f[0]] === 'C' && f.length > 1).length; return Math.abs(F.length - want) + big * 5 + Math.max(0, one - 7) + keeps * 2; };
for (let no = 24; no <= 30; no++) { const C = shape((EDGE[no] || '???? ????? ?????? ??????? ?????? ????? ????').split(' ').map((w, i) => [HEX[i], w])), cost = plan(14 + no % 4); let b = null; for (let t = 0; t < 6 && (!b || b.v); t++) { const r = anneal(C, L => cost(C, L)); if (!b || r.v < b.v) b = r; } console.log(no, 'rest', b.v, 'fields', fields(C, b.L).length, text(C, b.L)); }
{ // six pieces of land, one landing each, keeps in four of them
  const S = [[0, '??..??..??'], [-1, '???.???.???'], [0, '?...?...?'], [1, ''], [0, '??..??..??'], [-1, '???.???.???'], [0, '?...?...??']], C = shape(S), P = fields(C, C.map(() => 1)), pc = []; P.forEach((f, k) => f.forEach(i => pc[i] = k));
  const r = anneal(C, L => { let v = 0; P.forEach(f => { const n = q => f.filter(i => L[i] === q).length; v += Math.abs(n('S') - 1) * 5 + Math.max(0, n('C') - 1) * 5 + Math.max(0, n('M') - 1) * 2; }); return v + Math.max(0, fields(C, L).filter(f => f.length === 1).length - 16); });
  const N = C.map(() => 0); for (let t = 0; ; t++) { const bag = mix([1, 2, 3, 4, 5, 6].flatMap(n => [n, n, n, n, n, n]).concat(1 + t % 6)); C.forEach((c, i) => { const j = bag.findIndex(n => !c.nb.some(q => N[q] === n && q < i)); N[i] = j < 0 ? 0 : bag.splice(j, 1)[0]; }); if (!N.includes(0)) break; }
  let i = 0, j = 0; console.log(34, 'rest', r.v, JSON.stringify(S.map(([s, w]) => [s, w.replace(/\?/g, () => r.L[i++]), w.replace(/\?/g, () => N[j++])]))); }
{ // estate 22 (box x12): right edge as seen in pictures, the rest dealt; 15 fields. After everything above, so the old rows stay the same
  const C = shape(EDGE[22].split(' ').map((w, i) => [HEX[i], w])), cost = plan(15); let b = null;
  for (let t = 0; t < 6 && (!b || b.v); t++) { const r = anneal(C, L => cost(C, L)); if (!b || r.v < b.v) b = r; }
  console.log(22, 'rest', b.v, 'fields', fields(C, b.L).length, text(C, b.L)); }
