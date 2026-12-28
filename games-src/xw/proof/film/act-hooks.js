// The three hook lines of ACT for three3d.js (see film-hooks.md). Recorder and test put them into the served page as long as SPACE has not put them into the file.
const L = [
  ['const m=V3.ships[f.id];\n    if(f.k===\'move\'&&m)', 'const m=V3.ships[f.id];if(XWF.act&&XWF.act.fx(f,m))continue;\n    if(f.k===\'move\'&&m)'],
  ['if(XWF.on)XWF.tick(t,reduce);', 'if(XWF.act)XWF.act.tick(now,t,reduce);if(XWF.on)XWF.tick(t,reduce);'],
  ['V3.busy=!!(anyAnim||', 'V3.busy=!!(XWF.act&&XWF.act.busy||anyAnim||']];
const FLEET = [
  ['const T=SHIPS[s.type];const gk=glbOn()&&', 'const T=SHIPS[s.type];const fs=XWF.on&&XWF.ship&&XWF.ship(s.type,{side:sideIx(s.side)});if(fs)g.add(XWF.baseEdge(b,sideIx(s.side)));const gk=!fs&&glbOn()&&'],
  ['const mdl=gk?gk.clone(true):(MODELS[T.model]||MODELS.lance)(fc);', 'const mdl=fs||(gk?gk.clone(true):(MODELS[T.model]||MODELS.lance)(fc));']];
module.exports = h => { if (!h.includes('XWF.baseEdge(b')) for (const [a, b] of FLEET) { if (h.split(a).length !== 2) throw new Error('hook place not found: ' + a); h = h.replace(a, () => b); }
  if (h.includes('XWF.act.fx(')) return h; for (const [a, b] of L) { if (h.split(a).length !== 2) throw new Error('hook place not found: ' + a); h = h.replace(a, () => b); } return h; };
