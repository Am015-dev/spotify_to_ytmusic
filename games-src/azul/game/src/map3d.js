/* The Sun Palace as a model (3D look): the facade of journey-map.js in relief. Walls stand before the hills, roofs and ledges before the walls, every arch is a
   niche, won tiles lie glazed in it, the great sun is a raised disc. Drawn ONCE for every opening of the map; numbers, faces, the lit stop and every tap stay as
   they are. No WebGL or any fault: the drawn palace stays. */
(function () { 'use strict';
  // two pictures in (the colours; how high everything stands, white = high), one out: the same place as a model, lit from the top left, with shadows that fall
  var LIT = ['precision highp float; varying vec2 vUv; uniform sampler2D pic; uniform sampler2D hgt; uniform vec2 px; uniform float high; uniform float gloss; uniform float cut;',
    'float H(vec2 p){ float a=texture2D(hgt,p).r, b=textureLod(hgt,p,2.2).r, c=textureLod(hgt,p,3.6).r; a*=smoothstep(cut,cut*1.6+.001,a); return a*clamp(.25+.45*b/max(a,.02)+.4*c/max(a,.02),0.,1.); }',   // full in the middle, rounded towards every edge
    'void main(){ float h=H(vUv); vec2 e=px*1.6; vec3 n=normalize(vec3((H(vUv-vec2(e.x,0.))-H(vUv+vec2(e.x,0.)))*high,(H(vUv-vec2(0.,e.y))-H(vUv+vec2(0.,e.y)))*high,3.2));',
    ' vec3 l=normalize(vec3(-.55,.62,.62)); float d=max(0.,dot(n,l)), sh=0.; for(int i=1;i<=30;i++){ float t=float(i)*high*.055; vec2 q=vUv+vec2(-.66,.75)*t*px; sh=max(sh,smoothstep(0.,.1,H(q)-h-t*.66/high)*(1.-float(i)/42.)); }',
    ' float ao=clamp((textureLod(hgt,vUv,4.).r-h)*1.1,0.,.3); vec3 c=pow(texture2D(pic,vUv).rgb,vec3(2.2)); float s=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),26.)*gloss*step(.05,h);',
    ' c*=(.5+.82*d*(1.-.62*sh))*(1.-ao)*mix(vec3(1.),vec3(.9,.94,1.08),sh*.8); c+=s*(1.-sh)*vec3(1.,.95,.85); gl_FragColor=vec4(pow(c,vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/120.,1.); }'].join('\n');
  function lit(R, pic, hgt, high, gloss, cut) {
    var tx = function (c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }, a = tx(pic), b = tx(hgt), g = new THREE.PlaneGeometry(2, 2), s = new THREE.Scene(), c = document.createElement('canvas'); c.width = pic.width; c.height = pic.height;
    var m = new THREE.ShaderMaterial({ uniforms: { pic: { value: a }, hgt: { value: b }, px: { value: new THREE.Vector2(1 / pic.width, 1 / pic.height) }, high: { value: high }, gloss: { value: gloss }, cut: { value: cut || 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: LIT, depthTest: false }), q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q);
    R.setSize(pic.width, pic.height, false); R.render(s, new THREE.Camera()); c.getContext('2d').drawImage(R.domElement, 0, 0); [a, b, g, m].forEach(function (o) { o.dispose(); }); return c;
  }
  var NS = 'http://www.w3.org/2000/svg', turn = 0, url = null, kept = null;
  // how high each part of the drawing stands, by its colour in journey-map.js
  var HIGH = { '#b9d2b0': .1, '#9cc08f': .16, '#c98a5a': .3, '#a5663a': .34, '#f8edd2': .42, '#ecd2a0': .5, '#dd9c76': .5, '#cfe0d0': .5, '#c47f58': .58, '#b5532d': .64, '#8e3e20': .8, '#a5532f': .74, '#4f7a4a': .6, '#6b4426': .4, '#e4cf9f': .78, '#f4e6c6': .68, '#ead9b4': .74 };
  function grey(v) { v = Math.round(v * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function flat(e, v) { var f = e.getAttribute('fill'), s = e.getAttribute('stroke'); if (f && f !== 'none') e.setAttribute('fill', grey(v)); if (s && s !== 'none') e.setAttribute('stroke', grey(f && f !== 'none' ? v : Math.min(1, v + .05))); }
  function height(svg) {   // the same drawing in greys
    var c = svg.cloneNode(true); [].forEach.call(c.querySelectorAll('text,.halo,image,rect[fill="transparent"]'), function (e) { e.remove(); });
    [].forEach.call(c.querySelectorAll('use'), function (u) { var r = document.createElementNS(NS, 'rect'); ['x', 'y', 'width', 'height'].forEach(function (k, i) { r.setAttribute(k, +u.getAttribute(k) + (i < 2 ? .7 : -1.4)); }); r.setAttribute('fill', '#fff'); r.setAttribute('rx', 1.5); u.replaceWith(r); });
    [].forEach.call(c.children, function (e) { if (e.tagName === 'defs') return; var f = e.getAttribute('fill') || '', k = e.getAttribute('class') || '';
      if (/^url/.test(f)) return e.setAttribute('fill', '#000');
      if (/jstop/.test(k)) { [].forEach.call(e.querySelectorAll('*'), function (q, i) { if (q.tagName === 'g') return; var tile = q.parentNode.classList.contains('mos'); if (tile) return flat(q, q.getAttribute('fill') === '#fff' ? .56 : .42); if (q.tagName === 'rect') return flat(q, .7); if (q.parentNode === e) { if (q.getAttribute('fill') !== 'none') q.setAttribute('fill', grey(.3)); q.setAttribute('stroke', grey(.72)); } else flat(q, .3); }); return; }
      if (/\bray\b/.test(k)) return flat(e, /\bon\b/.test(k) ? .95 : .6); if (e.tagName === 'g') { [].forEach.call(e.children, function (q) { flat(q, .98); }); return; }
      if (e.getAttribute('stroke') === '#fff8ea') return e.remove();   // smoke has no body
      flat(e, HIGH[f] || (f === '#fff' ? .92 : f === 'none' ? .46 : .72)); });
    return c; }
  function colours(svg) { var c = svg.cloneNode(true); [].forEach.call(c.querySelectorAll('text,.halo,image,rect[fill="transparent"]'), function (e) { e.remove(); }); [].forEach.call(c.querySelectorAll('.jstop>rect'), function (e) { e.remove(); }); c.insertAdjacentHTML('afterbegin', [].map.call(document.querySelectorAll('symbol[id^="gz"]'), function (s) { return s.outerHTML; }).join('')); return c; }
  function raster(c, w, h) { return new Promise(function (ok, no) { var vb = c.getAttribute('viewBox').split(' '); c.setAttribute('width', w); c.setAttribute('height', h); c.setAttribute('viewBox', vb.join(' ')); var i = new Image(); i.onload = function () { var q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(i, 0, 0, w, h); URL.revokeObjectURL(i.src); ok(q); }; i.onerror = no; i.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' })); }); }
  function lay(svg, u) { var i = document.createElementNS(NS, 'image'), vb = svg.viewBox.baseVal, stops = svg.querySelectorAll('.jstop'); i.setAttribute('href', u); i.setAttribute('width', vb.width); i.setAttribute('height', vb.height); i.setAttribute('class', 'map3');
    [].forEach.call(svg.children, function (e) { if (!/^(defs|text)$/.test(e.tagName) && !e.classList.contains('jstop')) e.style.display = 'none'; }); svg.insertBefore(i, svg.firstChild);
    [].forEach.call(stops, function (s) { if (s.classList.contains('pop')) return; [].forEach.call(s.querySelectorAll('path:not(.halo),use,.mos'), function (e) { e.style.display = 'none'; }); }); }   // a stop that is being tiled right now stays drawn
  function raise(svg) {
    if (svg.querySelector('.map3')) return; var me = ++turn, vb = svg.viewBox.baseVal, k = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)) * svg.clientWidth / vb.width; if (!(k > 0)) return; k = Math.min(k, 2600 / vb.width); var w = Math.round(vb.width * k), h = Math.round(vb.height * k), key = svg.innerHTML.length + '|' + svg.querySelectorAll('.done').length + '|' + w + 'x' + h;
    if (kept === key && url) return lay(svg, url);
    Promise.all([raster(colours(svg), w, h), raster(height(svg), w, h)]).then(function (c) { if (me !== turn || !svg.isConnected) return; var R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), o; try { R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setPixelRatio(1); o = lit(R, c[0], c[1], (vb.width > 700 ? 34 : 15) * k, .3); } finally { R.dispose(); R.forceContextLoss(); }
      return new Promise(function (ok) { o.toBlob(ok, 'image/webp', .94); }).then(function (f) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); kept = key; if (me === turn && svg.isConnected) lay(svg, url); }); }).catch(function (e) { console.warn('palace stays drawn:', e); }); }
  function look() { var s = document.getElementById('jmap'); if (s && !s.dataset.m3 && GXL3.may()) { s.dataset.m3 = 1; raise(s); } }
  new MutationObserver(look).observe(document.body, { childList: true, subtree: true }); look();
})();
