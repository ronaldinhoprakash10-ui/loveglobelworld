// The moving 3D objects. One WebGL renderer draws every scene, and each scene is copied into its own canvas.
const Scenes = (() => {
  const T = window.THREE, RED = '#c81f3c', BLUE = '#1552a8', YEL = '#ffc52e', GRN = '#1f8a45', ORA = '#f7941d', PLUM = '#5b1648', WHITE = '#ffffff', INK = '#2a1420', CREAM = '#fff3df', SKIN = '#b9764c';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let gl, env, views = [], raf = 0, clock = 0, last = 0, paused = false, globeMap, quality = 1, slow = 0;
  try { paused = localStorage.getItem('lgw-still') === '1'; } catch {}
  const still = () => paused || calm.matches;

  function start() {
    if (gl !== undefined) return gl;
    try {
      gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NoToneMapping;
      // a small studio of bright panels, for the reflections
      const s = new T.Scene(), panel = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
      s.background = new T.Color('#b9b3b6'); panel(0, 6, 0, 9, 9, 2.2); panel(-6, 2, 3, 3, 7, 1.8); panel(6, 1, 2, 2, 6, 1.4); panel(0, -6, 0, 12, 12, .5);
      env = new T.PMREMGenerator(gl).fromScene(s, .04).texture;
    } catch { gl = null; }
    return gl;
  }

  /* ---------- modelling helpers ---------- */
  const mats = {};
  const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .75, ...o });
  const group = (...k) => { const g = new T.Group(); g.add(...k); return g; };
  const put = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, c.isMaterial ? c : mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; return m; };
  const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); return g; };
  const solid = (shape, d, b = .05) => { const g = new T.ExtrudeGeometry(shape, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  const rect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(-x - r, y); s.quadraticCurveTo(-x, y, -x, y + r); s.lineTo(-x, -y - r); s.quadraticCurveTo(-x, -y, -x - r, -y); s.lineTo(x + r, -y); s.quadraticCurveTo(x, -y, x, -y - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const box = (w, h, d, r = .08) => solid(rect(w, h, r), d, Math.min(.05, d / 3, r));
  const poly = p => { const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const cyl = (r, h, r2 = r, n = 40) => new T.CylinderGeometry(r2, r, h, n);
  const ball = r => new T.SphereGeometry(r, 32, 24), ring = (r, t, a = Math.PI * 2) => new T.TorusGeometry(r, t, 16, 48, a), pill = (r, h) => new T.CapsuleGeometry(r, h, 8, 20);
  const heartShape = k => { const s = new T.Shape(); s.moveTo(0, -1.18 * k); s.bezierCurveTo(-.5 * k, -.78 * k, -1.32 * k, -.2 * k, -1.32 * k, .42 * k); s.bezierCurveTo(-1.32 * k, 1.3 * k, -.28 * k, 1.36 * k, 0, .72 * k); s.bezierCurveTo(.28 * k, 1.36 * k, 1.32 * k, 1.3 * k, 1.32 * k, .42 * k); s.bezierCurveTo(1.32 * k, -.2 * k, .5 * k, -.78 * k, 0, -1.18 * k); return s; };
  const wheel = (x, y, z, r = .24, w = .16) => { const g = group(put(cyl(r, w), '#26181f', 0, 0, 0, Math.PI / 2), put(cyl(r * .55, w + .03), '#f1e9ec', 0, 0, 0, Math.PI / 2)); g.position.set(x, y, z); g.userData.wheel = 1; return g; };
  const stripes = (n, a, b, w, d) => { const g = new T.Group(); for (let i = 0; i < n; i++) g.add(put(box(w / n + .004, .05, d, .02), i % 2 ? a : b, -w / 2 + (i + .5) * w / n)); return g; };

  /* ---------- the objects ---------- */
  const Make = {
    truck: () => { // a food truck, driving to the left
      const g = group(put(box(2.1, 1.12, 1.05, .2), RED, .2, .16), put(box(.72, .74, 1, .2), RED, -1.05, -.02), put(box(2.75, .16, 1.09, .06), CREAM, -.07, -.38), put(box(1.1, .5, .06, .05), '#4b1a22', .32, .28, .52), put(box(1.2, .07, .24, .03), CREAM, .32, -.01, .6), put(box(.36, .32, 1.03, .08), '#bfe6f5', -1.13, .12), put(ball(.075), YEL, -1.41, -.17, .33), put(ball(.075), YEL, -1.41, -.17, -.33), at(stripes(8, WHITE, YEL, 1.25, .46), .32, .58, .72, .42), put(cyl(.13, .2), CREAM, .8, .82), wheel(-.82, -.48, .45), wheel(.78, -.48, .45), wheel(-.82, -.48, -.45), wheel(.78, -.48, -.45));
      [[.05, ORA], [.32, GRN], [.6, PLUM]].forEach(([x, c]) => g.add(put(cyl(.07, .16, .09), c, x, .11, .62))); return g;
    },
    car: () => {
      const body = solid(poly([[-1.25, -.28], [-1.28, .02], [-.85, .14], [-.45, .56], [.45, .56], [.9, .14], [1.25, .06], [1.28, -.28]]), 1.04, .08), glass = solid(poly([[-.68, .16], [-.38, .47], [.38, .47], [.7, .16]]), 1.08, .03);
      return group(put(body, YEL), put(glass, '#24405e'), put(box(.07, .36, 1.1, .02), YEL, 0, .32), put(ball(.08), WHITE, -1.26, -.02, .34), put(ball(.08), WHITE, -1.26, -.02, -.34), put(ball(.07), RED, 1.25, -.02, .34), wheel(-.75, -.32, .46), wheel(.75, -.32, .46), wheel(-.75, -.32, -.46), wheel(.75, -.32, -.46), put(box(.9, .06, .08, .02), INK, 0, .64, .32), put(box(.9, .06, .08, .02), INK, 0, .64, -.32), put(box(.62, .28, .6, .08), RED, 0, .8));
    },
    plane: () => {
      const wing = s => put(solid(poly([[-.22, 0], [.36, 0], [.72, 1.42], [.42, 1.42]]), .1, .035), RED, 0, -.08, s * .16, s * Math.PI / 2), tail = s => put(solid(poly([[-.14, 0], [.2, 0], [.4, .56], [.2, .56]]), .07, .025), RED, 1, .1, s * .08, s * Math.PI / 2);
      const g = group(put(pill(.3, 1.85), WHITE, 0, 0, 0, 0, 0, Math.PI / 2), wing(1), wing(-1), tail(1), tail(-1), put(solid(poly([[-.22, 0], [.24, 0], [.42, .66], [.18, .66]]), .09, .03), BLUE, .98, .16), put(box(.2, .13, .5, .05), '#24405e', -1.02, .12));
      for (const s of [1, -1]) { g.add(put(pill(.12, .28), YEL, .1, -.26, s * .66, 0, 0, Math.PI / 2)); for (let i = 0; i < 6; i++) g.add(put(ball(.045), '#24405e', -.62 + i * .25, .1, s * .28)); } return g;
    },
    tram: () => {
      const g = group(put(box(2.3, .62, 1, .12), YEL, 0, -.1), put(box(2.24, .56, .96, .12), CREAM, 0, .42), put(box(2.44, .14, 1.08, .06), YEL, 0, .76), put(box(2.36, .1, 1.04, .04), WHITE, 0, -.02), put(box(1.2, .1, .5, .04), INK, 0, .87), put(cyl(.02, .7), INK, .2, 1.15, 0, 0, 0, -.6), put(ball(.09), WHITE, -1.16, -.18));
      for (const z of [.47, -.47]) for (let i = 0; i < 5; i++) g.add(put(box(.32, .36, .06, .05), '#24405e', -.88 + i * .44, .44, z)); for (const y of [.28, -.28]) g.add(put(box(.06, .38, .36, .03), '#24405e', -1.11, .44, y)); g.add(wheel(-.62, -.46, .4, .2), wheel(.62, -.46, .4, .2), wheel(-.62, -.46, -.4, .2), wheel(.62, -.46, -.4, .2)); return g;
    },
    scooter: () => group(
      put(box(.95, .13, .44, .06), BLUE, -.02, -.34), put(solid(poly([[.2, -.4], [1.02, -.36], [1.1, .02], [.28, .12]]), .46, .09), BLUE), put(box(.72, .14, .42, .06), INK, .64, .17), put(solid(poly([[-.62, -.4], [-.42, -.4], [-.68, .52], [-.86, .5]]), .4, .06), BLUE), put(cyl(.05, .3), INK, -.8, .6, 0, 0, 0, .2), put(cyl(.04, .92), INK, -.82, .74, 0, Math.PI / 2), put(ball(.075), RED, -.82, .74, .46), put(ball(.075), RED, -.82, .74, -.46), put(ball(.13), YEL, -.9, .56), put(cyl(.05, .5), INK, -.86, -.3, 0, 0, 0, .3), wheel(-.95, -.52, 0, .28, .17), wheel(.78, -.52, 0, .28, .17), put(box(.66, .62, .66, .08), RED, .92, .58), put(box(.7, .09, .7, .04), YEL, .92, .9)),
    briefcase: () => group(put(box(2, 1.34, .56, .18), ORA, 0, -.08), put(box(2.04, .1, .6, .04), PLUM, 0, .06), put(box(.34, .32, .64, .07), YEL, 0, .02), put(ring(.36, .075, Math.PI), PLUM, 0, .56), put(box(.2, 1.36, .59, .05), PLUM, -.66, -.08), put(box(.2, 1.36, .59, .05), PLUM, .66, -.08)),
    passport: () => {
      const book = group(put(box(1.3, 1.78, .16, .1), PLUM), put(box(1.22, 1.7, .11, .06), CREAM, .05, -.01, -.02), put(ring(.34, .03), YEL, 0, .22, .1), put(ring(.34, .025), YEL, 0, .22, .1, 0, 1.15), put(box(.68, .035, .02, .01), YEL, 0, .22, .1), put(box(.74, .08, .03, .03), YEL, 0, -.38, .09), put(box(.5, .06, .03, .03), YEL, 0, -.56, .09));
      const pass = group(put(box(.86, 1.5, .05, .08), WHITE), put(box(.86, .36, .06, .08), RED, 0, .57), put(box(.5, .07, .02, .02), BLUE, 0, .2, .03), put(box(.6, .07, .02, .02), '#cbbfc4', 0, .02, .03)); for (let i = 0; i < 8; i++) pass.add(put(box(i % 3 ? .035 : .06, .3, .02, .01), INK, -.3 + i * .085, -.45, .03));
      return group(at(book, -.18, 0, .12, 0, .1, .1), at(pass, .56, .2, -.14, 0, .1, -.3));
    },
    container: () => {
      const one = c => { const g = group(put(box(2.1, .8, .86, .05), c)); for (const z of [.43, -.43]) for (let i = 0; i < 11; i++) g.add(put(box(.09, .66, .05, .02), c, -.9 + i * .18, 0, z)); g.add(put(box(.05, .68, .36, .02), WHITE, -1.05, 0, .2), put(box(.05, .68, .36, .02), WHITE, -1.05, 0, -.2)); return g; };
      return group(at(one(BLUE), .05, -.42), at(one(ORA), -.1, .4, 0, 0, .1));
    },
    people: (caps = false) => { // three figures with raised arms, from the logo
      const one = (c, h) => { const g = group(put(new T.CylinderGeometry(.13, .3, 1, 32), c, 0, -.1), put(ball(.3), c, 0, .33), put(ball(.25), h, 0, .83)); for (const s of [1, -1]) g.add(put(pill(.095, .6), c, s * .44, .66, 0, 0, 0, -s * .55)); if (caps) g.add(put(new T.SphereGeometry(.27, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), YEL, 0, .87), put(box(.3, .05, .3, .03), YEL, 0, .89, .24)); return g; };
      const g = group(at(one(RED, SKIN), -.86, -.18, -.1), at(one(YEL, '#8a5230'), 0, .06, .16, 0, 0, 0, 1.12), at(one(GRN, '#d99b6c'), .88, -.2, -.1)); g.userData.tick = t => g.children.forEach((c, i) => { c.position.y = [-.18, .06, -.2][i] + Math.abs(Math.sin(t * 2.6 + i * 1.1)) * .24; c.rotation.y = Math.sin(t * 1.3 + i) * .5; }); return g;
    },
    phone: () => { const h = (c, s, x, y, z) => at(group(put(solid(heartShape(.3), .2, .05), c)), x, y, z, 0, 0, 0, s), g = group(put(box(1.16, 2.1, .18, .18), INK), put(box(1.02, 1.94, .04, .12), WHITE, 0, 0, .085), put(box(.86, .92, .04, .08), YEL, 0, .28, .11), put(solid(poly([[-.16, -.2], [.22, 0], [-.16, .2]]), .08, .025), RED, 0, .28, .15), put(box(.62, .09, .03, .03), BLUE, -.12, -.4, .11), put(box(.8, .07, .03, .03), '#d9ccd1', -.03, -.56, .11), h(RED, .95, .82, .6, .25), h(ORA, .62, -.82, .1, .3), h(BLUE, .5, .78, -.5, .3)); g.userData.tick = t => g.children.slice(-3).forEach((c, i) => { c.position.y = [.6, .1, -.5][i] + Math.sin(t * 1.8 + i * 2) * .14; }); return g; },
    parcel: () => group(put(box(1.62, 1.2, 1.3, .06), '#d79a5b', 0, -.1), put(box(.3, 1.23, 1.33, .03), YEL, 0, -.1), put(box(.56, .4, .04, .03), WHITE, .46, -.32, .65), put(box(.36, .05, .03, .01), INK, .46, -.26, .67), put(box(.36, .05, .03, .01), INK, .46, -.38, .67), put(solid(heartShape(.16), .06, .02), RED, -.5, -.3, .66)),
    gift: () => group(put(box(1.4, 1.06, 1.3, .08), RED, 0, -.22), put(box(1.54, .3, 1.44, .07), RED, 0, .42), put(box(.28, 1.08, 1.33, .03), YEL, 0, -.22), put(box(.28, .32, 1.47, .03), YEL, 0, .42), put(ring(.25, .075), YEL, -.27, .8, 0, 0, .3, .5), put(ring(.25, .075), YEL, .27, .8, 0, 0, -.3, -.5), put(ball(.12), YEL, 0, .65)),
    cup: () => { const g = group(put(new T.LatheGeometry([[0, -.55], [.36, -.55], [.62, -.2], [.72, .4], [.66, .4], [.56, -.15], [0, -.4]].map(p => new T.Vector2(...p)), 48), mat(WHITE, { side: T.DoubleSide })), put(cyl(.63, .03), '#6b3a22', 0, .25), put(ring(.25, .07), WHITE, .82, .02), put(cyl(.62, .08, 1.1), RED, 0, -.62), put(new T.TorusGeometry(.2, .09, 12, 32, 4.4), ORA, -.78, -.42, .56, 1.3, 0, .5)), puff = [0, 1, 2].map(i => put(ball(.09), mat(WHITE, { transparent: true, opacity: .55 }), 0, .7)); g.add(...puff); g.userData.tick = t => puff.forEach((p, i) => { const k = (t * .35 + i / 3) % 1; p.position.set(Math.sin(k * 6 + i) * .14, .4 + k * .95, 0); p.scale.setScalar(.6 + k * 1.1); p.material.opacity = .5; }); return g; },
    heart: () => { // the logo: a spinning globe inside a faceted heart
      const outer = heartShape(1.42); outer.holes.push(heartShape(1.17)); const geo = solid(outer, .5, .07), pos = geo.attributes.position, col = [], c = new T.Color();
      for (let i = 0; i < pos.count; i += 3) { const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, a = Math.atan2(y - .1, x) / Math.PI; c.set(a > .82 || a < -.86 ? '#1b63c4' : a > .5 ? '#1aa6d6' : a > .26 ? '#4fae3a' : a > .06 ? '#f7941d' : a > -.24 ? '#e2342f' : a > -.5 ? '#a81a5e' : a > -.66 ? '#1f8a45' : '#d8263f'); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
      globeMap ||= new T.TextureLoader().load('img/globe.jpg', () => views.forEach(v => { v.dirty = true; })); globeMap.colorSpace = T.SRGBColorSpace; globeMap.anisotropy = 8;
      const frame = put(geo, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .7, envMapIntensity: .8 })), globe = put(new T.SphereGeometry(.98, 64, 48), new T.MeshPhysicalMaterial({ map: globeMap, roughness: .45, clearcoat: .6, envMapIntensity: .6 }), 0, .17); globe.rotation.set(.25, 1.7, 0);
      const g = group(frame, globe); g.userData.tick = t => { globe.rotation.y = 1.7 + t * .35; }; return g;
    }
  };
  const shapes = {
    tee: [[-.52, 1.08], [-1.02, .84], [-1.36, .22], [-.94, -.02], [-.72, .26], [-.72, -1.2], [.72, -1.2], [.72, .26], [.94, -.02], [1.36, .22], [1.02, .84], [.52, 1.08]],
    hoodie: [[-.5, .92], [-.98, .7], [-1.3, -.86], [-.94, -.96], [-.72, -.08], [-.72, -1.22], [.72, -1.22], [.72, -.08], [.94, -.96], [1.3, -.86], [.98, .7], [.5, .92]], tote: [[-.86, .62], [-.96, -1.18], [.96, -1.18], [.86, .62]]
  };
  function words(text, ink, ratio = 1) { // the customer's words as a texture
    const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 1024; c.height = 1024 / ratio; const lines = [];
    for (const w of (text || '').trim().split(/\s+/).filter(Boolean)) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 11) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
    let s = Math.min(230, c.height * .92 / Math.max(1, lines.length) / 1.05); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = ink; const font = () => { k.font = `800 ${s}px Gabarito, sans-serif`; }; font(); const wide = Math.max(1, ...lines.map(l => k.measureText(l).width)); if (wide > 980) { s *= 980 / wide; font(); }
    lines.forEach((l, i) => k.fillText(l, 512, c.height / 2 + (i - (lines.length - 1) / 2) * s * 1.05)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function product(id, colour, text) {
    const ink = ['#ffffff', YEL].includes(colour) ? INK : WHITE, cloth = mat(colour, { roughness: .85, clearcoat: 0 }), dark = mat('#3a2730', { roughness: 1, clearcoat: 0 });
    const print = (w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: words(text, ink, w / h), transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); return m; };
    if (id === 'mug') { const g = group(put(new T.LatheGeometry([[0, -.8], [.68, -.8], [.76, -.72], [.76, .82], [.72, .86], [.67, .82], [.67, -.66], [0, -.66]].map(p => new T.Vector2(...p)), 64), mat(colour, { side: T.DoubleSide, roughness: .22 })), put(cyl(.67, .03), '#6b3a22', 0, .62), put(ring(.36, .1), mat(colour, { roughness: .22 }), .92, 0)); const a = 1.6, m = new T.Mesh(new T.CylinderGeometry(.768, .768, 1.05, 48, 1, true, -a / 2, a), new T.MeshStandardMaterial({ map: words(text, ink, a * .768 / 1.05), transparent: true, roughness: .3 })); g.add(m); return at(g, 0, 0, 0, 0, 0, 0, 1.22); }
    if (id === 'poster') return group(put(box(1.78, 2.44, .1, .02), INK), put(box(1.64, 2.3, .05, .01), colour, 0, 0, .045), print(1.4, 1.4, 0, .16, .08), put(solid(heartShape(.13), .04, .01), ink, 0, -.88, .07));
    const s = poly(shapes[id]); const g = group(put(solid(s, id === 'tote' ? .22 : .42, id === 'tote' ? .07 : .16), cloth)), z = id === 'tote' ? .118 : .218;
    if (id === 'tee') g.add(at(group(put(ring(.45, .055, Math.PI), cloth, 0, 0, 0, 0, 0, Math.PI), put(cyl(.4, .02), dark, 0, .03, 0)), 0, 1.06, .02));
    if (id === 'hoodie') g.add(put(new T.SphereGeometry(.52, 32, 24), cloth, 0, 1.02, -.08), put(ball(.4), dark, 0, 1.0, .13), put(solid(poly([[-.4, .2], [.4, .2], [.54, -.22], [-.54, -.22]]), .1, .03), cloth, 0, -.76, .2), put(cyl(.022, .44), CREAM, -.13, .56, .24), put(cyl(.022, .44), CREAM, .13, .56, .24));
    if (id === 'tote') for (const q of [.06, -.06]) g.add(put(ring(.42, .05, Math.PI), cloth, 0, .6, q));
    g.add(print(id === 'tote' ? 1.4 : 1.22, .95, 0, id === 'tote' ? -.32 : id === 'hoodie' ? .0 : .16, z)); return g;
  }
  Make.tee = () => product('tee', YEL, 'Lisbon, with love'); Make.mug = () => product('mug', BLUE, 'Bom dia');

  /* ---------- a view: one canvas on the page ---------- */
  function view(box, build, { fov = 30, z = 9, y = 0, spin = true } = {}) {
    if (!box || !start()) return null;
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); box.prepend(c); box.classList.add('live');
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 60), root = new T.Group(); scene.environment = env; scene.add(root, new T.HemisphereLight('#ffffff', '#ffd9d0', .9));
    const sun = new T.DirectionalLight('#fff6e6', 2.1); sun.position.set(-3.5, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun);
    const v = { box, c, k: c.getContext('2d'), scene, cam, root, z, y, on: true, dirty: true, px: 0, py: 0, turn: 0, drag: 0, tick: null, spin }; v.tick = build(root, v);
    v.size = () => { const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 2) * quality; v.w = Math.round(r.width); v.h = Math.round(r.height); c.width = v.w * d; c.height = v.h * d; cam.aspect = v.w / Math.max(1, v.h); cam.position.set(0, y, z * Math.max(1, 1.12 / cam.aspect)); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); v.dirty = true; wake(); };
    v.ro = new ResizeObserver(v.size); v.ro.observe(box); v.io = new IntersectionObserver(e => { v.on = e[e.length - 1].isIntersecting; if (v.on) wake(); }); v.io.observe(box); v.size();
    let grab = null; box.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; grab = e.clientX; try { box.setPointerCapture(e.pointerId); } catch {} });
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); v.px = (e.clientX - r.left) / r.width * 2 - 1; v.py = (e.clientY - r.top) / r.height * 2 - 1; if (grab !== null) { v.turn += (e.clientX - grab) * .011; grab = e.clientX; v.dirty = true; } wake(); });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { grab = null; }); box.addEventListener('pointerleave', () => { v.px = v.py = 0; });
    views.push(v); wake(); return v;
  }
  function draw(v) { if (!v.w || !v.h) return; const d = v.c.width / v.w; gl.setPixelRatio(d); gl.setSize(v.w, v.h, false); gl.render(v.scene, v.cam); v.k.clearRect(0, 0, v.c.width, v.c.height); v.k.drawImage(gl.domElement, 0, 0, v.c.width, v.c.height); v.dirty = false; }
  function step(now) {
    raf = 0; if (!still()) pace(now - last); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still()) clock += dt; let more = false;
    for (const v of views) { if (!v.on || document.hidden) continue; if (still() && !v.dirty) continue; v.tick?.(clock, v); draw(v); more = more || !still(); } if (more) wake();
  }
  // on a slow device, draw fewer pixels so that the motion stays smooth
  function pace(ms) { slow = ms > 30 && ms < 400 ? slow + 1 : Math.max(0, slow - 2); if (slow > 24 && quality > .5) { quality -= .25; slow = 0; views.forEach(v => v.size()); } }
  const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
  document.addEventListener('visibilitychange', wake);
  const free = v => { v.ro.disconnect(); v.io.disconnect(); v.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map && o.material.map !== globeMap) o.material.map.dispose(); } }); };
  const clear = () => { views.forEach(free); views = []; };
  const spinWheels = (g, t) => g.traverse(o => { if (o.userData.wheel) o.rotation.z = t * 3; });

  /* ---------- the scenes used on the pages ---------- */
  // Home: heart-globe in the middle, five objects travelling around it. Each has a link that follows it.
  function home(el, links) {
    return view(el, (root, v) => {
      const heart = Make.heart(), fans = at(Make.people(), .02, 1.86, -.2, 0, 0, 0, .56), items = ['truck', 'briefcase', 'plane', 'scooter', 'tee'].map((n, i) => { const g = Make[n](), o = group(g); g.scale.setScalar([.5, .43, .54, .5, .46][i]); o.userData = { g }; return o; });
      const lane = (r, c, tilt) => { const m = put(ring(r, .028), mat(c, { transparent: true, opacity: .8 }), 0, 0, 0, Math.PI / 2 + tilt); m.scale.y = .62; m.castShadow = false; return m; }, orbit = group(lane(2.98, WHITE, 0), ...items); orbit.position.y = -.3; orbit.rotation.set(.16, 0, -.1);
      const bits = Array.from({ length: 26 }, (_, i) => { const m = put(i % 3 ? ball(.055) : solid(heartShape(.09), .05, .015), [RED, BLUE, WHITE, GRN, ORA][i % 5]); m.castShadow = false; m.userData.a = i * 2.4; m.userData.r = 2.2 + (i * 37 % 20) / 10; m.userData.y = (i * 53 % 48) / 10 - 2.2; return m; });
      root.add(heart, fans, orbit, ...bits); const p = new T.Vector3();
      return (t, v) => {
        root.rotation.y += ((v.px * .22 + v.turn) - root.rotation.y) * .08; root.rotation.x += (v.py * .1 + .06 - root.rotation.x) * .08; heart.userData.tick(t); fans.userData.tick(t); const beat = 1 + Math.max(0, Math.sin(t * 2.2)) ** 6 * .045; heart.scale.setScalar(beat); heart.rotation.y = Math.sin(t * .5) * .22;
        items.forEach((o, i) => { const a = t * .26 + i * Math.PI * 2 / 5 + .9; o.position.set(Math.cos(a) * 2.98, Math.sin(t * 1.4 + i) * .07, Math.sin(a) * 1.85); o.rotation.y = -a + (i === 1 || i === 4 ? Math.PI / 2 + Math.sin(a) * .3 : -Math.PI / 2 + Math.PI); if (i === 1 || i === 4) o.rotation.y = Math.sin(t * .8 + i) * .5; o.scale.setScalar(1); spinWheels(o, t); });
        bits.forEach((b, i) => { const a = b.userData.a + t * .07; b.position.set(Math.cos(a) * b.userData.r, b.userData.y + Math.sin(t * .7 + i) * .18, Math.sin(a) * 1.4 - 1); b.rotation.set(t * .6 + i, t * .4, 0); });
        root.updateMatrixWorld(); links.forEach((l, i) => { items[i].getWorldPosition(p); const depth = p.z; p.y -= .62; p.project(v.cam); const w = l.offsetWidth / 2 + 6, x = Math.min(v.w - w, Math.max(w, (p.x + 1) / 2 * v.w)), y = Math.min(v.h - 22, (1 - p.y) / 2 * v.h); l.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; const back = depth < -.35; l.classList.toggle('back', back); });
      };
    }, { fov: 30, z: 13, y: 1.6 });
  }
  const MODEL = { weddings: 'people', 'food-truck': 'truck', restaurant: 'cup', travel: 'plane', tours: 'tram', rentals: 'car', visas: 'passport', consultancy: 'briefcase', 'import-export': 'container', staffing: 'staff', 'social-media': 'phone', 'food-fleet': 'scooter', parcels: 'parcel', 'print-on-demand': 'tee', giveaways: 'gift', celebrate: 'truck', explore: 'plane', business: 'passport', deliver: 'scooter', print: 'gift', services: 'heart', book: 'phone' };
  Make.staff = () => Make.people(true);
  // Page headings: one object on a turning stage
  function stage(el, id) {
    const name = MODEL[id]; if (!name) return null;
    return view(el, root => {
      const g = Make[name](), o = group(g), flies = name === 'plane' || name === 'heart', base = group(put(cyl(1.75, .16, 1.7, 64), WHITE, 0, -1.2), put(cyl(1.9, .1, 1.9, 64), YEL, 0, -1.32)); g.scale.setScalar({ heart: .8, tee: .84, phone: .88, passport: .92 }[name] || .98);
      const b = new T.Box3().setFromObject(g); o.position.y = flies ? .12 : -1.12 - b.min.y; const bits = Array.from({ length: 16 }, (_, i) => { const m = put(i % 2 ? ball(.06) : box(.14, .1, .03, .02), [YEL, WHITE, ORA, '#7fc8f0'][i % 4]); m.castShadow = false; m.userData = { a: i * 2.4, r: 1.9 + (i * 37 % 14) / 10, s: .25 + (i % 5) * .05 }; return m; }); root.add(o, base, ...bits);
      return (t, v) => { root.rotation.x += (v.py * .12 + .1 - root.rotation.x) * .08; o.rotation.y = .5 + Math.sin(t * .55) * .55 + v.turn + v.px * .25; if (flies) { o.position.y = .12 + Math.sin(t * 1.3) * .12; o.rotation.z = Math.sin(t * .9) * .07; } g.userData.tick?.(t); spinWheels(g, t); bits.forEach((m, i) => { const k = (i / 16 + t * m.userData.s * .16) % 1, a = m.userData.a + t * .1; m.position.set(Math.cos(a) * m.userData.r, 2 - k * 3.4, Math.sin(a) * m.userData.r * .6 - .3); m.rotation.set(t + i, t * .7, i); }); };
    }, { fov: 30, z: 8.2, y: 1.1 });
  }
  // Shop: the product being designed
  function shop(el, d) {
    let g; const v = view(el, root => { g = new T.Group(); const floor = put(cyl(1.7, .1, 1.7, 64), mat(WHITE, { roughness: .7 }), 0, -1.62); root.add(g, floor); return (t, v) => { g.rotation.y = Math.sin(t * .7) * .45 + v.turn + v.px * .2; root.rotation.x += (v.py * .1 + .04 - root.rotation.x) * .1; g.position.y = Math.sin(t * 1.2) * .04; const s = g.userData.pop || 0; g.scale.setScalar(1.1 * (1 - s * .12)); g.userData.pop = s * .86; }; }, { fov: 30, z: 7.4, y: .55 }); if (!v) return null;
    v.set = d => { g.children.forEach(c => c.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); } })); g.clear(); g.add(product(d.id, d.colour, d.text)); g.userData.pop = still() ? 0 : 1; v.dirty = true; wake(); }; v.set(d); document.fonts?.load('800 40px Gabarito').then(() => { if (views.includes(v)) v.set(v.last || d); }).catch(() => {}); return v;
  }
  return { home, stage, shop, clear, still, ready: () => !!(T && start()), pause: on => { paused = on; try { localStorage.setItem('lgw-still', on ? '1' : '0'); } catch {} document.documentElement.classList.toggle('still', on); views.forEach(v => { v.dirty = true; }); wake(); }, get paused() { return paused; }, frame: t => { clock = t; views.forEach(v => { for (let i = 0; i < 40; i++) v.tick?.(t, v); draw(v); }); } };
})();
