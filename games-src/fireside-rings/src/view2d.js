// Fireside Rings: the drawn look, straight from above. For weak devices, and until the 3D table is there. A look has: at(x, y, z) -> screen, pick(px, py) -> mm, size(box), draw(T), stop().
const View2D = () => {
  const B = FireEngine.B, c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'look'; document.getElementById('stage').prepend(c);
  let W = 0, H = 0, D = 1, cx = 0, cy = 0, k = 1, back = null, wood = null, planks = null, cherry = null, last = null, zoom = null, faces = {};
  const tops = [FRA.disc(0, 128), FRA.disc(1, 128)], need = () => { if (last) draw(last); };
  Promise.all(['maple', 'planks', 'cherry'].map(FRA.load)).then(a => { [wood, planks, cherry] = a; back = null; need(); });
  function size(b) { W = b.W; H = b.H; D = Math.min(2, devicePixelRatio || 1); c.width = W * D; c.height = H * D; c.style.width = W + 'px'; c.style.height = H + 'px'; k = Math.min(b.x1 - b.x0, b.y1 - b.y0) / 2 / FRT.OUT; cx = (b.x0 + b.x1) / 2; cy = b.y1 - FRT.OUT * k; back = null; }
  function paint() { // everything that never moves
    back = FRA.cv(W * D, H * D); const y = back.getContext('2d'); y.scale(D, D);
    if (planks) { y.fillStyle = y.createPattern(planks, 'repeat'); y.save(); y.scale(.6, .6); y.fillRect(0, 0, W / .6, H / .6); y.restore(); } else { y.fillStyle = '#4a2a17'; y.fillRect(0, 0, W, H); }
    let g = y.createRadialGradient(cx + W * .1, cy - H * .2, 60, cx, cy, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(255,170,80,.22)'); g.addColorStop(.5, 'rgba(40,18,8,.35)'); g.addColorStop(1, 'rgba(12,5,2,.86)'); y.fillStyle = g; y.fillRect(0, 0, W, H);
    y.translate(cx, cy); const circ = r => { y.beginPath(); y.arc(0, 0, r * k, 0, 7); };
    y.save(); y.shadowColor = 'rgba(0,0,0,.7)'; y.shadowBlur = 34; y.shadowOffsetY = 14; y.fillStyle = '#5b2c14'; circ(FRT.OUT); y.fill(); y.restore();
    y.save(); circ(FRT.OUT); y.clip(); if (cherry) y.drawImage(cherry, -FRT.OUT * k, -FRT.OUT * k, FRT.OUT * 2 * k, FRT.OUT * 2 * k); y.restore();
    y.lineWidth = 2; y.strokeStyle = 'rgba(255,205,140,.45)'; circ(FRT.OUT - 3); y.stroke();
    g = y.createRadialGradient(0, 0, B.R * k, 0, 0, FRT.WALL * k); g.addColorStop(0, '#12221a'); g.addColorStop(.25, '#24493a'); g.addColorStop(1, '#152b22'); y.fillStyle = g; circ(FRT.WALL); y.fill();
    y.save(); y.shadowColor = 'rgba(0,0,0,.6)'; y.shadowBlur = 10; y.shadowOffsetY = 4; y.fillStyle = '#c99d62'; circ(B.R); y.fill(); y.restore();
    y.save(); circ(B.R); y.clip(); const f = FRA.board(Math.min(2048, Math.round(B.R * 2 * k * D)), wood); y.drawImage(f, -B.R * k, -B.R * k, B.R * 2 * k, B.R * 2 * k); y.restore();
    g = y.createRadialGradient(0, 3 * k, 2, 0, 0, B.HOLE * k); g.addColorStop(0, '#3a1c0d'); g.addColorStop(1, '#1a0a04'); y.fillStyle = g; circ(B.HOLE); y.fill();
    for (const [sx, sy] of FRT.BOWLS) { y.save(); y.translate(sx * k, -sy * k); y.shadowColor = 'rgba(0,0,0,.6)'; y.shadowBlur = 12; y.shadowOffsetY = 5; y.fillStyle = '#8a5028'; circ(FRT.BOWL); y.fill(); y.shadowColor = 'transparent'; g = y.createRadialGradient(0, 0, 4, 0, 0, FRT.BOWL * k); g.addColorStop(0, '#5a3015'); g.addColorStop(.82, '#74411f'); g.addColorStop(.86, '#c98a4e'); g.addColorStop(1, '#7c451f'); y.fillStyle = g; circ(FRT.BOWL); y.fill(); y.restore(); }
  }
  function draw(T) {
    last = T; if (!W) return; if (!back) paint(); zoom = T.zoom; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(back, 0, 0); x.scale(D, D);
    if (zoom && zoom.k > 1) { const p = [cx + zoom.x * k, cy - zoom.y * k]; x.setTransform(D * zoom.k, 0, 0, D * zoom.k, D * p[0] * (1 - zoom.k), D * p[1] * (1 - zoom.k)); x.drawImage(back, 0, 0, W, H); }
    for (const d of T.items.slice().sort((a, b) => a.z - b.z)) {
      const r = B.DISC * k * (1 + d.z / 700) * (d.z < -3 && Math.hypot(d.x, d.y) < 20 ? .94 : 1), px = cx + d.x * k, py = cy - d.y * k - Math.max(0, d.z) * k * .35;
      x.save(); x.globalAlpha = .45; x.fillStyle = '#140702'; x.beginPath(); x.ellipse(cx + d.x * k + 1.5 + Math.max(0, d.z) * .1, cy - d.y * k + 2.5 + Math.max(0, d.z) * k * .2, r, r, 0, 0, 7); if (d.z > -5) x.fill(); x.globalAlpha = 1; x.drawImage(tops[d.side], px - r, py - r, r * 2, r * 2); if (d.z < -3) { x.globalAlpha = .28; x.fillStyle = '#120803'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } x.restore();
    }
    for (const [ax, ay] of FireEngine.PEG_XY) { const px = cx + ax * k, py = cy - ay * k, r = B.PEG * k * 1.05; x.fillStyle = 'rgba(20,7,2,.5)'; x.beginPath(); x.arc(px + 1.5, py + 3, r, 0, 7); x.fill(); const g = x.createRadialGradient(px - r * .3, py - r * .4, 0, px, py, r); g.addColorStop(0, '#ffe9b0'); g.addColorStop(.55, '#b98232'); g.addColorStop(1, '#3b2310'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
    if (T.hand) hand(T.hand);
  }
  function hand(h) { // a drawn hand that comes in from the rival's side
    const [ux, uy] = [Math.cos(h.ang), Math.sin(h.ang)], back1 = 20 + h.pull, px = cx + (h.x - ux * back1) * k, py = cy - (h.y - uy * back1) * k; x.save(); x.translate(px, py); x.rotate(-h.ang); x.globalAlpha = h.o == null ? 1 : h.o; const s = k;
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 4; x.lineCap = 'round'; x.strokeStyle = h.sleeve || '#6b4a2e'; x.lineWidth = 52 * s; x.beginPath(); x.moveTo(-150 * s, 0); x.lineTo(-420 * s, 0); x.stroke(); x.strokeStyle = h.skin || '#e6b48c'; x.lineWidth = 34 * s; x.beginPath(); x.moveTo(-112 * s, 0); x.lineTo(-150 * s, 0); x.stroke();
    x.fillStyle = h.skin || '#e6b48c'; x.beginPath(); x.ellipse(-88 * s, 0, 40 * s, 33 * s, 0, 0, 7); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 17 * s; x.beginPath(); x.moveTo(-60 * s, -4 * s); x.lineTo(-9 * s, 0); x.stroke(); for (const i of [1, 2, 3]) { x.lineWidth = 17 * s; x.beginPath(); x.moveTo(-66 * s, (8 + i * 6) * s - 2); x.lineTo((-40 - i * 7) * s, (8 + i * 7.5) * s); x.stroke(); } x.beginPath(); x.moveTo(-78 * s, -24 * s); x.lineTo(-46 * s, -20 * s); x.stroke(); x.restore();
  }
  const Z = (a, c0) => zoom && zoom.k > 1 ? (a - c0) * zoom.k + c0 : a;
  return { flat: true, el: c, size, draw, at: (mx, my, mz) => ({ x: Z(cx + mx * k, cx + (zoom ? zoom.x : 0) * k), y: Z(cy - my * k - (mz || 0) * k * .35, cy - (zoom ? zoom.y : 0) * k) }), pick: (px, py) => ({ x: (px - cx) / k, y: (cy - py) / k }), stop: () => c.remove(), idle: () => false };
};
