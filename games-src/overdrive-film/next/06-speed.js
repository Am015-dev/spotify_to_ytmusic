/* SPEED: the same picture with less work (proof/hunt/REPORT-speed.md; count: speed-check.cjs). `?speed=0` = places are worked out anew for everything, as before
   PLACES  every picture worked out the place of every object from its numbers and its parent's, moved or not. Now only what has moved, changed its parent, or hangs on something that did
   EMPTY   half of all orders of a city picture (317 of 653) were for sets with nothing in them (no car of that kind near, no mark on the road): the whole look was set up and then nothing drawn. Now such an order ends at once; one in 64 still goes through, so that its program is ready when the first one comes
   NAMES   three files searched the whole scene by name in every picture for things that are often not there. Who makes such a thing hands it in: FILM.named[name] = it */
FILM.named = {}; FILM.find = n => { const o = FILM.named[n]; return o && o.parent ? o : undefined; };
{ const P = THREE.Object3D.prototype, um = P.updateMatrix, uw = P.updateMatrixWorld, SP = FILM.speed = { on: new URLSearchParams(location.search).get('speed') !== '0' };
  P.updateMatrix = function () { if (!SP.on) return um.call(this);
    const p = this.position, q = this.quaternion, s = this.scale, e = this.matrix.elements, c = this.__pl;
    if (c && c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z && c[10] === e[0] && c[11] === e[5] && c[12] === e[12] && c[13] === e[13] && c[14] === e[14]) { if (this.__pp !== this.parent) { this.__pp = this.parent; this.matrixWorldNeedsUpdate = true; } return; }
    um.call(this); const d = c || (this.__pl = new Float64Array(15)); d[0] = p.x; d[1] = p.y; d[2] = p.z; d[3] = q._x; d[4] = q._y; d[5] = q._z; d[6] = q._w; d[7] = s.x; d[8] = s.y; d[9] = s.z; d[10] = e[0]; d[11] = e[5]; d[12] = e[12]; d[13] = e[13]; d[14] = e[14]; this.__pp = this.parent; };
  /* what sets its matrix by hand is worked out every time, as before, and so is what hangs on it */
  P.updateMatrixWorld = function (force) { if (!SP.on) return uw.call(this, force); if (this.matrixAutoUpdate) this.updateMatrix(); else this.matrixWorldNeedsUpdate = true;
    if (this.matrixWorldNeedsUpdate || force) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
    const L = this.children; for (let i = 0, l = L.length; i < l; i++) L[i].updateMatrixWorld(force); };
  /* the walk before every picture: two of three objects are hidden (other bodies of the cars, places of the pool). They wait until they are shown, then all of it is worked out; until then each has its turn every half second, for what asks a hidden thing where it is */
  let fr = 0; const place = o => { if (o.matrixAutoUpdate) o.updateMatrix(); else o.matrixWorldNeedsUpdate = true; }, OWN = P.updateMatrixWorld;
  const walk = (o, force) => { if (o !== scene && o.updateMatrixWorld !== OWN) { o.updateMatrixWorld(force); return; } place(o);
    if (o.matrixWorldNeedsUpdate || force) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
    const L = o.children; for (let i = 0, l = L.length; i < l; i++) { const c = L[i]; if (c.visible) walk(c, force); else { if ((fr + c.id) % 30 === 0 || !c.__pl) c.updateMatrixWorld(true); c.matrixWorldNeedsUpdate = true; } } };
  scene.updateMatrixWorld = function (force) { if (!SP.on || force) return OWN.call(this, force); fr++; walk(this, false); };
  /* for the check: how many places of the scene differ from the old way of working them out? */
  SP.wrong = () => { const L = [], bad = []; scene.updateMatrixWorld(); scene.traverseVisible(o => L.push([o, o.matrixWorld.elements.slice()])); SP.on = false; uw.call(scene); SP.on = true; for (const [o, a] of L) { const b = o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-9 * Math.max(1, Math.abs(b[i]))) { bad.push((o.name || o.type) + ' in ' + (o.parent && (o.parent.name || o.parent.type)) + ' ' + a[12].toFixed(2) + ' ' + b[12].toFixed(2)); break; } } return { all: L.length, bad }; };
  const draw = renderer.renderBufferDirect; SP.empty = 0;
  renderer.renderBufferDirect = function (cam, sc, g, m, o, group) { if (SP.on && (o.isInstancedMesh && o.count === 0 || g.drawRange.count === 0 || g.isInstancedBufferGeometry && g.instanceCount === 0) && o.__em === m && o.__ev === m.version && (renderer.info.render.frame + o.id & 63)) { SP.empty++; return; } o.__em = m; o.__ev = m.version; return draw.call(this, cam, sc, g, m, o, group); }; }
