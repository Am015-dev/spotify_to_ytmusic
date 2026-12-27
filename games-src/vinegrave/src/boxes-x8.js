// ===================== box x8 on the table: its effects with the real tokens, the price in any mix, its questions (engine: cards-x8.js) =====================
// '' = not one of them (ui1.js effHTML goes on)
function eff8(o, w, one) {
  const go = ops => ops.map(one).join(''), up = `<span class="g"><b>↑</b>${ic('jewel', 'one step up')}</span>`, dr = catPic('dread');
  if (o.b === 'a' && o.to === 'hand' && o.o < 9) return w('artifact') + w('−' + o.o) + w('to hand'); if (o.mv != null && o.lo) return w('move to a ruin'); if (!o.st) return '';
  return o.st === 'step8' ? w('climb −') + price(o.off) : o.st === 'grief8' ? dr + '<em>:</em>' + (o.up ? up : goods(o.g)) + w('each') : o.st === 'back8' || o.st === 'lift8' ? w('take back') + dr : o.st === 'more8' ? w('+1 action') : o.st === 'calm8' ? w('no') + dr + '<em>:</em>' + goods({ jewel: 1 })
    : o.st === 'wing8' ? `<span class="g">${ic('plane')}<b>=1</b>${ic('coin')}</span>` : o.st === 'kit8' ? goods({ tablet: 1 }) + w('per beaten') + ic('guard') : o.st === 'tusk8' ? w('drop 1') + '<em>/</em>' + goods({ compass: 1 }) + w('per') + ic('guard') : o.st === 'gold8' ? w('gold skill') + ic('help') : o.st === 'shrine8' ? w('back') + ic('idol')
    : o.st === 'wheel8' && G && G.phase === 'play' ? go(V.X8.WHEEL[Math.min(G.round, 5) - 1]) : o.st === 'gauge8' ? go(V.X8.GAUGE[0][1]) + '<em>/</em>' + w('3+') + '<em>/</em>' + w('8+') : o.st === 'ladder8' ? w('use 1 row up') : o.st === 'full8' ? w('use a full place') : o.st === 'swap8' ? w('swap 2 ruins, use 1')
    : o.st === 'pay8' ? w('pay') + price(o.co ? { coin: o.co, compass: o.n - o.co } : { compass: o.n }) : o.st === 'name8' ? `<i class="ic">${PIC.help(V.HELP[o.id].job, true)}</i>` + '<em>:</em>' : o.st === 'unslot8' ? PIC.idol(o.id).replace('<svg ', '<svg style="width:44px;height:44px" ') + w('out') : '';
}
// the price of a card: three artifacts take coins and compasses in any mix
const costHTML = c => `<b>${c.cost}</b>${c.mix ? ic('compass') + ic('coin') : ic(c.t === 'item' ? 'coin' : 'compass')}`;
function mixLack(id, off) { const p = G.p[UI.view], n = Math.max(0, V.CARDS[id].cost - (off || 0)) - p.res.coin - p.res.compass - (p.box ? p.box.compass : 0); return n > 0 ? `<div class="lack"><p><b>You lack ${n} coin${n > 1 ? 's' : ''} or compass${n > 1 ? 'es' : ''}.</b> Any mix pays this one.</p></div>` : ''; }
