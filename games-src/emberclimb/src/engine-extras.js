  // Part of engine.js (same closure, put in by build.py at /*PART:engine-extras.js*/): what the extras of extras.js do. Which are in this climb: G.xt; a base box climb has none.
  var XT = EC.XT;
  function X(id) { return !!(G.xt && G.xt[id]); }
  function boxIn(d) { return !d.box || X(d.box); }
  function bossPool(a) { return G.giver ? XT.BOSS[a] : D.ENC.b[a]; }
  // the ops only extras use
  function xop(h, o, f) {
    var n = o[1], t;
    switch (o[0]) {
      case 'gear': t = Math.min(XT.GEARS, (h.gear | 0) + n) - (h.gear | 0); h.gear = (h.gear | 0) + t; if (t) fx('buff', hx(h), t, 'gear'); break;
      case 'gearall': h.gear = 0; break;
      case 'redcube': h.claws = (h.claws | 0) + 1; fx('buff', hx(h), 1, 'claws'); break;
      case 'spend': if ((h.gear | 0) < n) break; h.gear -= n; if (h.pw.temper) after(h, [['blk', h.pw.temper]]); run(h, o[2], sub(f)); break;
      case 'flame': for (t = 0; t < n; t++) { h.flm = (h.flm | 0) + 1; if (h.flm >= XT.FLAMES) { h.flm = 0; fx('burst', hx(h), XT.BURST + (h.pw.blaze || 0)); after(h, [aim(['rawrow', XT.BURST + (h.pw.blaze || 0)])]); } } if (h.flm) fx('buff', hx(h), n, 'flame'); break;
      case 'cdie': t = G.pv ? 0 : XT.DIE[ri(6)]; if (!G.pv) fx('cdie', hx(h), t); hitEnemy(h, f.t != null ? G.b.en[f.t] : null, t, f.c ? Object.assign(eff(f.c), { paid: f.paid }) : null); break;   // a dry run never shows what the die will be
    }
  }
  function xsot(h, o) {   // powers of the new heroes at the start of the turn; the die has been rolled
    var p = h.pw, d = G.b.die; if (p.windup) o.push(['gear', p.windup]); if (p.wick) o.push(['flame', p.wick]); if (p.spawn) o.push(['add', 'slimed', p.spawn, 'hand']); if (p.steady && d >= 4) o.push(['foe', ['raw', p.steady]]); if (p.crouch && d <= 3) o.push(['blk', p.crouch]);
  }
  // the Ooze King's Slimed: free, 1 damage
  function ownSlime(h, c) { return h.k === 'o' && c.id === 'slimed'; }
  function xword(o) {
    var n = o[1], g = function (k) { return k + ' Gear' + (k > 1 ? 's' : ''); };
    switch (o[0]) {
      case 'gear': return ['Gain ' + g(n) + '.']; case 'gearall': return ['Then all your Gears are gone.']; case 'spend': return ['Spend ' + g(n) + ': ' + o[2].map(function (q) { return word(q).join(' '); }).join(' ')];
      case 'flame': return ['Light ' + n + ' Flame' + (n > 1 ? 's' : '') + '.']; case 'cdie': return ['Deal the claw die.']; case 'redcube': return ['Gain a red cube.'];
    } return null;
  }
