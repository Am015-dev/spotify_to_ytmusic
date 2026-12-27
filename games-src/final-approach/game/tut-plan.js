// The first flight, as data: the first printed flight, seven rounds, kind dice per round and the controls that open round by round.
// Both seats play freely. Shared by the page (ui12.js) and tut-sim.js (node: how often a weak pilot lands it).
(function (root) {
  const P = { opens: [['ax0', 'ax1', 'en0', 'en1', 'ra0', 'ra1', 'ra2', 'co0', 'co1', 'co2'], ['lg0', 'lg1', 'lg2', 'fl0', 'fl1', 'fl2', 'fl3'], ['br0', 'br1', 'br2'], []] };
  P.setup = { scenario: 'tt', pre: { lg: [1, 0, 0], fl: [1, 1, 0, 0], opens: P.opens,
    script: [[[4, 3, 5, 2], [4, 3, 2, 5]], [[3, 4, 5, 2], [3, 4, 5, 4]], [[4, 5, 2, 6], [4, 4, 5, 6]], [[3, 2, 4, 6], [3, 2, 6, 1]]] } };
  root.TUT_PLAN = P; if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
