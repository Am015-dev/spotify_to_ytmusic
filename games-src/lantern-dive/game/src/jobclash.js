// Job pairs one diver can never both meet: "win no tricks at all" beside any job that needs a trick. No rule changes: the table warns, the computer divers steer clear.
(function (g) {
'use strict';
const LD = g.LD || require('./engine.js'), TASKS = LD.DATA.tasks;
function needsTrick(id) {
  const d = TASKS[id];
  return !(['none', 'skip', 'nolead', 'avoidc', 'avoidv', 'avoidsub', 'pred'].includes(d.k) || d.k === 'run' && d.m === 'no' || d.k === 'cmp' && d.op !== 'more' || d.k === 'subx' && !d.n);
}
const isNone = id => TASKS[id].k === 'none';
// Can the rest of the draft still be shared out with nobody holding both? Jobs only differ here as "no tricks", needs a trick, or neither.
// has[seat]: 1 = holds "no tricks", 2 = holds a job that needs a trick. shortcut: ignores the Captain's barred jobs, add them if a dive ever pairs the two.
function canDraft(A, has, none, need, other, i) {
  const left = none + need + other; if (!left) return true;
  const n = A.order.length, s = A.order[i % n];
  const give = (bit, a, b, c) => { const h = has.slice(); h[s] |= bit; return h[s] !== 3 && canDraft(A, h, a, b, c, i + 1); };
  return (none > 0 && give(1, none - 1, need, other)) || (need > 0 && give(2, none, need - 1, other)) || (other > 0 && give(0, none, need, other - 1)) ||
    (!!A.pass && left <= n - 1 - (i % n) && canDraft(A, has, none, need, other, i + 1));
}
// would the draft still be winnable after `seat` takes job i (or passes, i < 0)?
function draftSafe(S, seat, i) {
  const A = S.as; if (!A || A.mode !== 'draft' || !S.tasks.some(t => isNone(t.id))) return true;
  const has = new Array(S.np).fill(0), n = [0, 0, 0];
  S.tasks.forEach((t, k) => { const kind = isNone(t.id) ? 1 : needsTrick(t.id) ? 2 : 0, o = k === i ? seat : t.owner; if (o >= 0) has[o] |= kind; else n[kind === 1 ? 0 : kind === 2 ? 1 : 2]++; });
  return !has.includes(3) && canDraft(A, has, n[0], n[1], n[2], A.i + 1);
}
// 'held': taking job i gives `seat` an impossible pair now. 'strand': it leaves no way to share out the rest. 'later': i is "no tricks"
// while jobs that need a trick are still open, so one may be forced on the seat. '' otherwise.
function jobClash(S, seat, i) {
  const id = S.tasks[i].id, mine = S.tasks.filter(t => t.owner === seat).map(t => t.id);
  if (isNone(id) ? mine.some(needsTrick) : needsTrick(id) && mine.some(isNone)) return 'held';
  if (!draftSafe(S, seat, i)) return 'strand';
  return isNone(id) && S.tasks.some((t, k) => k !== i && t.owner < 0 && needsTrick(t.id)) ? 'later' : '';
}
Object.assign(LD, { needsTrick, jobClash, draftSafe });
})(typeof globalThis !== 'undefined' ? globalThis : this);
