/* Arena em 3D: quadra de areia em tarde de sol, placas de LED, raquetes e o troféu do torneio.
   Uso: arena.mount(elemento), arena.mode('quadra' | 'trofeu'), arena.win(0 | 1), arena.logos([url, url]) */
(() => {
  const T = window.THREE;
  if (!T) return;
  const cv = document.createElement('canvas');
  cv.setAttribute('role', 'img');
  let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch { return; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const HAZE = 0xf6cf98, rnd = (a, b) => a + Math.random() * (b - a);
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = .95;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene();
  S.background = new T.Color(HAZE);
  S.fog = new T.Fog(HAZE, 24, 95);
  const cam = new T.PerspectiveCamera(50, 1, .1, 120);

  /* ---------- luz ---------- */
  S.add(new T.HemisphereLight(0xcfe8f5, 0xdba867, 1.35));
  const sun = new T.DirectionalLight(0xffd08a, 3.6); // sol baixo, no fundo à esquerda
  sun.position.set(-15, 11, -13);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 });
  const front = new T.DirectionalLight(0xfff0da, 1.25);
  front.position.set(5, 5, 14);
  S.add(sun, front);

  /* ---------- areia ---------- */
  const TL = new T.TextureLoader(), load = (n, srgb = true) => { const t = TL.load(`t/${n}.webp`, () => kick()); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const tile = (n, x, y, srgb) => { const t = load(n, srgb); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
  const bump = tile('relevo', 3, 4, false), tone = tile('areia', 3, 4);
  const sand = new T.Mesh(new T.PlaneGeometry(21, 28), new T.MeshStandardMaterial({ map: tone, bumpMap: bump, bumpScale: 3.2, roughness: 1 }));
  sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; S.add(sand);

  /* ---------- gramado, árvores e céu ---------- */
  const paper = (w, h, fn, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const gr = tile('grama', 60, 60);
  const lawn = new T.Mesh(new T.PlaneGeometry(220, 220), new T.MeshStandardMaterial({ map: gr, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = -.04; lawn.receiveShadow = true; S.add(lawn);
  const sky = load('ceu');
  const dome = new T.Mesh(new T.PlaneGeometry(190, 62), new T.MeshBasicMaterial({ map: sky, fog: false, toneMapped: false })); dome.position.set(0, 25, -78); S.add(dome);
  const plane = (t, x, z, w, hh, y = -.2) => { const m = new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3, toneMapped: false })); m.position.set(x, y + hh / 2, z); S.add(m); return m; };
  plane(load('mata'), 0, -62, 160, 13);
  plane(load('cerca'), 0, -27, 110, 3.4);
  const pa = load('palma1'), pb = load('palma2');
  for (const [t, x, z, s] of [[pa, -12.5, -22, 9.5], [pb, -7.2, -24, 7.6], [pa, 4.8, -24, 8.2], [pb, 9.6, -21, 10], [pa, 17, -24, 9], [pb, -19, -23, 9.4], [pa, 25, -23, 9], [pb, -27, -24, 8.6]]) plane(t, x, z, s * .667, s);

  /* ---------- quadra ---------- */
  const court = new T.Group(); S.add(court);
  const box = (w, h, d, m, x, y, z, g = court) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const woodm0 = new T.MeshStandardMaterial({ color: 0x14181a, roughness: .6 });
  const tape = new T.MeshStandardMaterial({ color: 0xfff6e6, roughness: .6, emissive: 0xfff6e6, emissiveIntensity: .12 });
  for (const z of [-8, 8]) box(8.12, .035, .13, tape, 0, .02, z);
  for (const x of [-4, 4]) box(.13, .035, 16.12, tape, x, .02, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const o = box(.075, .03, .75, tape, x * 4.28, .02, z * 8.28); o.rotation.y = x * z * Math.PI / 4; box(.16, .12, .16, woodm0, x * 4.55, .05, z * 8.55); } // fitas presas nos cantos
  const nc = document.createElement('canvas'); nc.width = nc.height = 64;
  { const g = nc.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(0, 0, 64, 64); }
  const nt = new T.CanvasTexture(nc); nt.wrapS = nt.wrapT = T.RepeatWrapping; nt.repeat.set(74, 8); nt.anisotropy = 8;
  const net = new T.Mesh(new T.PlaneGeometry(9, .95), new T.MeshStandardMaterial({ alphaMap: nt, transparent: true, color: 0x10191b, roughness: 1, side: T.DoubleSide, opacity: .9 }));
  net.position.y = 1.2; court.add(net);
  box(9, .09, .035, tape, 0, 1.7, 0); box(9, .05, .03, tape, 0, .73, 0);
  const post = new T.MeshStandardMaterial({ color: 0x1b86dc, roughness: .5 }), steel = new T.MeshStandardMaterial({ color: 0x0a3159, roughness: .5, metalness: .6 });
  for (const x of [-4.62, 4.62]) { const p = new T.Mesh(new T.CylinderGeometry(.1, .1, 1.85, 20), post); p.position.set(x, .92, 0); p.castShadow = true; court.add(p); }

  /* ---------- grade preta de proteção e placas ---------- */
  const woodm = new T.MeshStandardMaterial({ color: 0x14181a, roughness: .5, metalness: .4 });
  const mesh = (len, hh) => { const t = paper(64, 64, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); }, false); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(len * 5, hh * 5); t.anisotropy = R.capabilities.getMaxAnisotropy(); return new T.Mesh(new T.PlaneGeometry(len, hh), new T.MeshBasicMaterial({ color: 0x0d1112, alphaMap: t, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false })); };
  const rail = (len, x, z, ry, hh = 3.2) => {
    const g = new T.Group(), n = Math.round(len / 2.9);
    for (let i = 0; i <= n; i++) { const p = new T.Mesh(new T.CylinderGeometry(.045, .045, hh + .1, 10), woodm); p.position.set(-len / 2 + i * len / n, hh / 2, 0); p.castShadow = true; g.add(p); }
    for (const y of [.08, hh / 2, hh]) box(len, .055, .055, woodm, 0, y, 0, g);
    const m = mesh(len, hh); m.position.y = hh / 2; g.add(m); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  };
  rail(20.4, 0, -13.6, 0); rail(23, -10.2, -2.1, Math.PI / 2); rail(23, 10.2, -2.1, -Math.PI / 2);
  let pics = [], tint = ['#1c1e21', '#e5281c'];
  const signs = [-6.1, 0, 6.1].map(x => { // três placas fixas na frente do cercado do fundo
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(5.7, 1.42), new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); m.position.set(x, .84, -13.38); S.add(m);
    box(5.86, 1.58, .08, woodm, x, .84, -13.44, S); return { c, t };
  });
  function paint() {
    signs.forEach(({ c, t }, k) => {
      const g = c.getContext('2d'); g.fillStyle = tint[k === 1 ? 1 : 0]; g.fillRect(0, 0, 1024, 256);
      const p = k === 0 ? pics[0] : k === 2 ? pics[1] : null;
      if (p && p.width) { const z = Math.min(880 / p.width, 236 / p.height), w = p.width * z, hh = p.height * z; g.imageSmoothingQuality = 'high'; g.drawImage(p, 512 - w / 2, 128 - hh / 2, w, hh); }
      if (k === 1) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 128px Montserrat,"Arial Narrow",sans-serif'; g.fillText('RECANTO JN', 512, 140); }
      t.needsUpdate = true;
    });
    kick();
  }

  /* ---------- telão de LED ---------- */
  const TW = 224, TH = 80, K = 5, lo = document.createElement('canvas'), hi = document.createElement('canvas'); lo.width = TW; lo.height = TH; hi.width = TW * K; hi.height = TH * K;
  const tt = new T.CanvasTexture(hi); tt.colorSpace = T.SRGBColorSpace; tt.anisotropy = 4;
  const telao = new T.Mesh(new T.PlaneGeometry(9.8, 3.5), new T.MeshBasicMaterial({ map: tt, toneMapped: false, fog: false })); telao.position.set(0, 5.35, -14.1); const tel = new T.Group(); S.add(tel); tel.add(telao);
  box(10.2, 3.9, .3, woodm, 0, 5.35, -14.3, tel); for (const x of [-3.6, 3.6]) box(.22, 3.6, .22, woodm, x, 1.8, -14.4, tel);
  const mask = document.createElement('canvas'); mask.width = mask.height = K; { const g = mask.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 0, K, 1); g.fillRect(0, 0, 1, K); }
  let cenas = [], vi = 0, ultimo = '';
  function pinta() {
    const c = cenas[vi % (cenas.length || 1)], id = JSON.stringify(c || 0); if (id === ultimo) return; ultimo = id;
    const g = lo.getContext('2d'), F = (z, w = 800) => g.font = `${w} ${z}px Montserrat,"Arial Narrow",sans-serif`; g.fillStyle = '#050706'; g.fillRect(0, 0, TW, TH); g.textBaseline = 'middle';
    const cabe = (s, z, w) => { F(z); while (g.measureText(s).width > w && z > 11) F(--z); return s; };
    if (c) {
      g.fillStyle = c.cor || '#ffb52e'; g.textAlign = 'left'; F(13); g.fillText(c.t, 8, 12); if (c.r) { g.textAlign = 'right'; g.fillStyle = '#b9c4bd'; F(12, 700); g.fillText(c.r, TW - 8, 12); }
      if (c.a) [[c.a, c.sa, 36, '#56b8ff'], [c.b, c.sb, 62, '#ffd23d']].forEach(([n, p, y, k]) => { const tem = p != null; g.fillStyle = k; g.fillRect(8, y - 9, 4, 18); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(cabe(n, 21, tem ? 164 : 196), 18, y + 1); if (tem) { F(27); g.textAlign = 'right'; g.fillStyle = k; g.fillText(p, TW - 9, y + 1); } });
      else { g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(cabe(c.g, 30, TW - 16), TW / 2, 48); }
    }
    const G = hi.getContext('2d'); G.imageSmoothingEnabled = false; G.drawImage(lo, 0, 0, hi.width, hi.height); G.fillStyle = G.createPattern(mask, 'repeat'); G.fillRect(0, 0, hi.width, hi.height); tt.needsUpdate = true;
  }

  /* ---------- sol e guarda-sóis ---------- */
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  { const g = gc.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.2, 'rgba(255,240,210,.55)'); q.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const gt = new T.CanvasTexture(gc);
  const glow = (x, y, z, s, c, o = 1) => { const p = new T.Sprite(new T.SpriteMaterial({ map: gt, color: c, blending: T.AdditiveBlending, transparent: true, opacity: o, depthWrite: false, fog: false, toneMapped: false })); p.position.set(x, y, z); p.scale.setScalar(s); S.add(p); return p; };
  glow(-9, 17, -30, 26, 0xffc873, .75); glow(-9, 17, -29.5, 7, 0xfff3d0, 1);
  // guarda-sóis atrás da quadra
  const parasol = (x, z, a, b) => {
    const p = new T.Mesh(new T.CylinderGeometry(.05, .05, 3, 10), new T.MeshStandardMaterial({ color: 0xf3e6cd, roughness: .6 })); p.position.set(x, 1.5, z); p.castShadow = true; S.add(p);
    const q = new T.CylinderGeometry(.06, 1.75, .75, 16, 1, true).toNonIndexed(), c = new Float32Array(q.attributes.position.count * 3), A = new T.Color(a), B = new T.Color(b);
    for (let i = 0; i < c.length / 3; i++) { const o = Math.floor(i / 12) % 2 ? A : B; c.set([o.r, o.g, o.b], i * 3); }
    q.setAttribute('color', new T.BufferAttribute(c, 3)); q.computeVertexNormals();
    const u = new T.Mesh(q, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })); u.position.set(x, 3.05, z); u.rotation.z = x > 0 ? .1 : -.1; u.castShadow = true; S.add(u);
  };
  parasol(-6.6, -15.5, 0x1f7a48, 0xfff4df); parasol(-1.6, -16.8, 0xffc928, 0xfff4df); parasol(6.4, -15.5, 0x1f7a48, 0xfff4df);

  /* ---------- troféu (peças reais do arquivo de impressão) ---------- */
  const trophy = new T.Group(); trophy.visible = false; S.add(trophy);
  const mat = (c, r = .42) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: .05, flatShading: true });
  const M = { base: mat(0x222427, .34), fundo: mat(0x222427, .34), friso: mat(0xf6f5f2), raqT: mat(0xf6f5f2), raqTb: mat(0x222427, .34), raqF: mat(0x222427, .34), raqFb: mat(0xf6f5f2), bolaA: mat(0xe6f23a, .6), bolaO: mat(0xff7a1f, .6), bolaC: mat(0xffffff, .6), placa: mat(0xf6f5f2, .5), letras: mat(0x101112, .5) };
  const G = {};
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;

  /* ---------- raquetes, bola e efeitos ---------- */
  const game = new T.Group(); S.add(game);
  const TEAM = [0x1b8fe8, 0xffc928];
  const cloth = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const limb = (a, b, len, m) => { // membro afinado, preso pela ponta de cima
    const g = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(a, b, len, 16), m), s = new T.Mesh(new T.SphereGeometry(a, 16, 12), m), e = new T.Mesh(new T.SphereGeometry(b, 16, 12), m);
    c.position.y = -len / 2; e.position.y = -len; for (const o of [c, s, e]) o.castShadow = true; g.add(c, s, e); return g;
  };
  function athlete(team, skin, hair, fem) {
    const g = new T.Group(), body = new T.Group(), sk = cloth(skin, .6), shirt = cloth(TEAM[team]), sh = cloth(team ? 0x1d3557 : 0xf7f3ea), hr = cloth(hair), white = cloth(0xfdfbf5);
    const k = fem ? .94 : 1; body.position.y = .9; g.add(body);
    const prof = (fem ? [[.135, 0], [.15, .05], [.122, .2], [.14, .36], [.15, .46], [.1, .54], [.05, .57]] : [[.14, 0], [.15, .05], [.145, .2], [.175, .38], [.185, .47], [.11, .55], [.055, .58]]).map(p => new T.Vector2(p[0], p[1]));
    const torso = new T.Mesh(new T.LatheGeometry(prof, 24), shirt); torso.scale.z = .68; torso.castShadow = true;
    const hip = new T.Mesh(new T.SphereGeometry(.152, 20, 14), sh); hip.scale.set(1, .72, .74); hip.castShadow = true;
    const neck = limb(.05, .052, .1, sk); neck.position.y = .65;
    const head = new T.Group(); head.position.y = .76;
    const face = new T.Mesh(new T.SphereGeometry(.104, 24, 18), sk); face.scale.set(.9, 1.12, 1); face.castShadow = true;
    const hc = new T.Mesh(new T.SphereGeometry(.113, 24, 16, 0, 6.3, 0, 1.75), fem ? hr : white); hc.scale.set(.93, 1.08, 1.02); hc.rotation.x = .38; hc.castShadow = true;
    const brim = new T.Mesh(new T.CylinderGeometry(.095, .1, .012, 20, 1, false, Math.PI / 2, Math.PI), white); brim.position.set(0, .045, -.075); brim.scale.z = 1.25; brim.rotation.set(-.12, 0, 0); brim.castShadow = true;
    head.add(face, hc, brim);
    if (fem) { const t = limb(.045, .014, .26, hr); t.position.set(0, .05, .1); t.rotation.x = -.5; head.add(t); const band = new T.Mesh(new T.TorusGeometry(.105, .014, 8, 28), white); band.rotation.x = Math.PI / 2 + .2; band.position.y = .045; band.scale.set(.95, 1.03, 1); head.add(band); }
    body.add(torso, hip, neck, head);
    const arm = x => { const u = limb(.05, .038, .27, sk), sl = limb(.062, .056, .11, shirt), f = limb(.038, .027, .24, sk); f.position.y = -.27; u.add(sl, f); u.position.set(x, .47, 0); body.add(u); return [u, f]; };
    const leg = x => { const t = limb(.082, .052, .4, sk), s = limb(.1, .098, .2, sh), c = limb(.052, .032, .4, sk), ft = new T.Mesh(new T.SphereGeometry(.05, 14, 10), sk); ft.scale.set(.75, .5, 1.7); ft.position.set(0, -.42, -.045); ft.castShadow = true; c.position.y = -.4; c.add(ft); t.add(s, c); t.position.set(x, -.03, 0); body.add(t); return [t, c]; };
    const w = fem ? .165 : .195, R_ = arm(w), L_ = arm(-w), RL = leg(.082), LL = leg(-.082), hand = new T.Group(); hand.position.y = -.25; R_[1].add(hand);
    g.scale.setScalar(1.22 * k);
    return { g, body, R: R_, L: L_, RL, LL, hand, head };
  }
  const pl = [[0, -2, 5, 0xc98d63, 0x3a2417, 0], [0, 2, 4.2, 0xe2ab82, 0x5a3218, 0], [1, -2, -4.4, 0x9c6540, 0x1f1510, 0], [1, 2, -5, 0xdda37a, 0x2b1a10, 0]].map(([s, x, z, sk, hr, fem]) => { const a = athlete(s, sk, hr, fem); a.g.position.set(x, 0, z); a.g.rotation.y = s ? Math.PI : 0; game.add(a.g); return { s, a, g: a.g, h: [x, 0, z], to: [x, 0, z], b: 0, w: Math.random() * 6, ph: Math.random() * 6, v: 0, up: 0 }; });
  const ball = new T.Mesh(new T.SphereGeometry(.105, 28, 20), new T.MeshStandardMaterial({ color: 0xf4ff52, emissive: 0xc9d620, emissiveIntensity: .75, roughness: .6 }));
  ball.castShadow = true; game.add(ball);
  const trail = Array.from({ length: 16 }, () => { const s = glow(0, -5, 0, .3, 0xf4ff9a, 0); game.add(s); return s; });
  const DN = 70, dp = new Float32Array(DN * 3).fill(-9), dv = Array.from({ length: DN }, () => [0, 0, 0]);
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xf2cf92, size: .075, transparent: true, opacity: .95 })); dust.frustumCulled = false; game.add(dust);

  // nome de cada jogador, flutuando acima da cabeça
  const tags = pl.map(p => { const c = document.createElement('canvas'); c.width = 384; c.height = 96; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const o = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); const k = p.s ? 1.3 : 1; o.scale.set(1.9 * k, .475 * k, 1); o.visible = false; o.renderOrder = 5; game.add(o); return { c, t, o, n: '' }; });
  function label(i, n) {
    const q = tags[i]; if (q.n === n) return; q.n = n; q.o.visible = !!n && pl[i].g.visible; if (!n) return;
    const g = q.c.getContext('2d'); g.clearRect(0, 0, 384, 96); g.font = '800 46px Montserrat,"Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = n; while (g.measureText(s).width > 320 && s.length > 3) s = s.slice(0, -2) + '…';
    const w = g.measureText(s).width + 44; g.fillStyle = pl[i].s ? '#ffd84a' : '#56c8ff'; g.beginPath(); g.roundRect ? g.roundRect(192 - w / 2, 8, w, 76, 16) : g.rect(192 - w / 2, 8, w, 76); g.fill(); g.fillStyle = '#04202c'; g.fillText(s, 192, 49); q.t.needsUpdate = true;
  }

  let cel = null, forced = false, sh, wait = 0, want = null, n = 0, serve = 0, path = [];
  const near = (s, x, z) => pl.filter(p => p.s === s).sort((a, b) => Math.hypot(a.g.position.x - x, a.g.position.z - z) - Math.hypot(b.g.position.x - x, b.g.position.z - z))[0];
  function hit(from, s) {
    const end = want === s || (want == null && ++n > 5 && Math.random() < .4), sg = s ? 1 : -1;
    const x = end ? rnd(-3.4, 3.4) : rnd(-3, 3), z = sg * (end ? rnd(4.6, 7.4) : rnd(2.6, 6.2)), y = end ? .1 : rnd(2.15, 2.5);
    sh = { a: from, b: [x, y, z], t: 0, T: end ? .75 : rnd(1, 1.3), h: end ? .95 : rnd(1, 1.8), s, end };
    if (end) { forced = want != null; want = null; n = 0; }
    pl.forEach(p => p.to = p.h);
    const r = near(1 - s, x, z), q = r.g.position;
    if (end) r.to = [q.x + (x - q.x) * .55, 0, q.z + (z - q.z) * .55]; else { sh.r = r; r.to = [x - (r.s ? -.28 : .28), 0, z - sg * .3]; }
  }
  function start() { const p = pl.find(p => p.s === serve); p.g.position.set(p.h[0], 0, serve ? -8.3 : 8.3); p.b = 1; path = []; hit([p.h[0] + (serve ? -.28 : .28), 2.5, serve ? -8 : 8], serve); serve = 1 - serve; }
  const at = t => [0, 1, 2].map(i => sh.a[i] + (sh.b[i] - sh.a[i]) * t + (i === 1 ? 4 * sh.h * t * (1 - t) : 0));
  function play(d, now) {
    for (const p of pl) {
      const e = 1 - Math.exp(-d * 3.6), q = p.g.position, a = p.a, vx = (p.to[0] - q.x) * e, vz = (p.to[2] - q.z) * e;
      q.x += vx; q.z += vz; p.b = Math.max(0, p.b - d * 2.3);
      const sp = d ? Math.hypot(vx, vz) / d : 0; p.v += (Math.min(sp, 5) - p.v) * Math.min(1, d * 9); p.ph += d * (3 + p.v * 3.1);
      const mine = wait <= 0 && sh && sh.r === p && !sh.end, goal = mine ? Math.min(1, Math.max(0, (sh.t - .35) / .5)) : 0; p.up += (goal - p.up) * Math.min(1, d * 12);
      const w = Math.max(p.up, p.b), run = Math.min(1, p.v / 2.4), c = Math.sin(p.ph), hop = Math.sin(now * 5 + p.w) * (1 - run) * .012, jump = Math.sin(Math.min(1, p.b * 1.1) * Math.PI) * .16;
      a.body.position.y = .81 + hop + jump + Math.abs(c) * run * .04; a.body.rotation.set(-.2 - run * .1 + w * .16, (w - p.b * 1.7) * -.35, 0);
      a.head.rotation.x = .12 + w * .25;
      a.RL[0].rotation.set(.42 + c * run * .75, 0, .16 * (1 - run)); a.LL[0].rotation.set(.42 - c * run * .75, 0, -.16 * (1 - run));
      a.RL[1].rotation.x = -.62 - Math.max(0, -c) * run * .9 + jump; a.LL[1].rotation.x = -.62 - Math.max(0, c) * run * .9 + jump;
      a.R[0].rotation.set(.62 + w * 2.15, 0, .16 + w * .06); a.R[1].rotation.set(1.25 - p.b * 1.1 - p.up * .35, 0, 0);
      a.L[0].rotation.set(.7 + p.up * 1.5 - c * run * .3, 0, -.2); a.L[1].rotation.x = 1.15 - p.up * .8;
      if (cel && cel.s === p.s) { // comemora o ponto
        const u = Math.abs(Math.sin(now * 7 + p.w)), k = cel.big ? 1 : .55;
        a.body.position.y += u * .2 * k; a.R[0].rotation.set(.62 + 2.3 * k, 0, .3); a.R[1].rotation.x = .3; a.L[0].rotation.set(.7 + 2.1 * k, 0, -.3); a.L[1].rotation.x = .4; a.head.rotation.x = .25;
      } else if (cel) a.head.rotation.x = -.3;
      const tg = tags[pl.indexOf(p)]; tg.o.position.set(q.x, 2.95 + a.body.position.y - .81, q.z);
      const tx = ball.position.x - q.x, face = p.s ? Math.PI : 0; p.g.rotation.y = face + Math.max(-.5, Math.min(.5, tx * .09)) * (p.s ? 1 : -1);
    }
    for (let i = 0; i < DN; i++) { if (dp[i * 3 + 1] < -1) continue; dv[i][1] -= 9 * d; for (let k = 0; k < 3; k++) dp[i * 3 + k] += dv[i][k] * d; if (dp[i * 3 + 1] < 0) dp[i * 3 + 1] = -9; }
    dg.attributes.position.needsUpdate = true;
    if (wait > 0) { wait -= d; path.shift(); if (wait <= 0) { cel = null; start(); } }
    else {
      sh.t += d / sh.T;
      if (sh.t >= 1) {
        const b = sh.b;
        if (sh.end) { for (let i = 0; i < DN; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1.9); dp.set([b[0], .05, b[2]], i * 3); dv[i] = [Math.cos(a) * v, rnd(1.2, 4), Math.sin(a) * v + (sh.s ? .8 : -.8)]; } ball.position.set(b[0], .1, b[2]); wait = forced ? 2.3 : 1.5; cel = { s: sh.s, big: forced }; }
        else { sh.r.b = 1; hit(b, 1 - sh.s); }
      } else { const p = at(sh.t); ball.position.set(...p); path.push(p); if (path.length > trail.length) path.shift(); }
    }
    trail.forEach((s, i) => { const p = path[i], u = (i + 1) / trail.length; s.material.opacity = p ? u * .5 : 0; if (p) s.position.set(...p); s.scale.setScalar(.12 + u * .24); });
  }

  /* ---------- espera: ninguém joga antes da hora ----------
     1 = lista aberta, o pessoal vai chegando e sentando; 2 = duplas prontas, esperando começar; 3 = quadra vazia */
  let esp = 0, gente = 0; const sala = new T.Group(); sala.visible = false; S.add(sala);
  const LUG = [[-.95, 3.1], [.95, 3.1], [-2.65, 3.6], [2.65, 3.6]], aceno = [0, 0, 0, 0];
  { const pau = cloth(0xf3ead8, .6), pano = [cloth(0xffc928), cloth(0x1b8fe8), cloth(0xff6b4a), cloth(0x18a37a)];
    LUG.forEach(([x, z], i) => { const c = new T.Group();
      box(.74, .05, .62, pano[i], 0, .37, .05, c); const e = box(.74, .05, .86, pano[i], 0, .72, -.42, c); if (e) e.rotation.x = 1.15;
      for (const s of [-.4, .4]) { box(.05, .05, .95, pau, s, .36, -.02, c); box(.05, .38, .05, pau, s, .19, .38, c); box(.05, .38, .05, pau, s, .19, -.3, c); box(.06, .045, .6, pau, s, .62, .02, c); box(.045, .28, .045, pau, s, .49, .28, c); }
      c.position.set(x, 0, z); c.rotation.y = -x * .09; sala.add(c); });
    const cx = new T.Group(); box(.62, .4, .42, cloth(0xe5423a, .5), 0, .22, 0, cx); box(.66, .1, .46, cloth(0xffffff, .5), 0, .46, 0, cx); cx.position.set(0, 0, 3.75); cx.rotation.y = .18; sala.add(cx);
    for (const [x, c] of [[-.13, 0x18a37a], [.1, 0xffc928]]) { const l = new T.Mesh(new T.CylinderGeometry(.05, .05, .17, 16), cloth(c, .3)); l.position.set(x, .6, .02); l.castShadow = true; cx.add(l); } }
  function arruma() {
    sala.visible = esp === 1; path = []; trail.forEach(s => { s.material.opacity = 0; }); dp.fill(-9); dg.attributes.position.needsUpdate = true; cel = null; ball.visible = esp < 3;
    pl.forEach((p, i) => { p.b = p.up = p.v = 0; p.a.hand.visible = esp !== 1; p.g.visible = esp < 1 || esp === 2 || (esp === 1 && i < gente); tags[i].o.visible = p.g.visible && !!tags[i].n;
      if (esp === 1) { p.g.position.set(LUG[i][0], 0, LUG[i][1] - .12); p.g.rotation.y = Math.PI - LUG[i][0] * .09; } else if (esp === 2) { p.g.position.set(p.h[0] * .8, 0, p.s ? -2.3 : 2.5); p.g.rotation.y = p.s ? Math.PI : 0; } });
    if (esp === 1) ball.position.set(1.75, .12, 4.7); else if (esp === 2) ball.position.set(.2, .12, 1.4);
    if (!esp) { wait = 0; start(); }
  }
  function espera(d, now) {
    if (esp > 2) return;
    pl.forEach((p, i) => { const a = p.a, t = now + p.w, s = Math.sin(t * 1.7);
      if (esp === 1) {
        aceno[i] = Math.max(0, aceno[i] - d); if (!calm && Math.random() < d * .05) aceno[i] = 2; const w = Math.min(1, aceno[i] * 2, 1), pe = Math.sin(t * 5) * (i % 2 ? .09 : 0);
        a.body.position.y = .37; a.body.rotation.set(.3 + s * .015, 0, 0); a.head.rotation.set(-.22, Math.sin(t * .45) * .55, 0);
        a.RL[0].rotation.set(1.25, 0, .07); a.LL[0].rotation.set(1.25, 0, -.07); a.RL[1].rotation.x = -1.2 + pe; a.LL[1].rotation.x = -1.2;
        a.R[0].rotation.set(.35 + w * 2.2, 0, .2 + w * .25); a.R[1].rotation.set(1.05 - w * .7, 0, w * Math.sin(now * 9) * .5); a.L[0].rotation.set(.35, 0, -.2); a.L[1].rotation.x = 1.05;
        tags[i].o.position.set(p.g.position.x, 2.2, p.g.position.z);
      } else {
        a.body.position.y = .88 + s * .008; a.body.rotation.set(-.03, 0, Math.sin(t * .6) * .035); a.head.rotation.set(-.08, Math.sin(t * .5) * .45, 0);
        a.RL[0].rotation.set(.05, 0, .1); a.LL[0].rotation.set(.05, 0, -.1); a.RL[1].rotation.x = a.LL[1].rotation.x = -.09;
        a.R[0].rotation.set(.12 + s * .04, 0, .2); a.R[1].rotation.set(.35, 0, 0); a.L[0].rotation.set(.08 - s * .04, 0, -.22); a.L[1].rotation.x = .3;
        tags[i].o.position.set(p.g.position.x, 2.95, p.g.position.z);
      } });
  }

  /* ---------- câmera e laço ---------- */
  let W = 0, H = 0, raf = 0, last = 0, clock = 0, seen = true, mode = 'quadra', ang = 0, drag = null, mix = 0, lift = .14, shown = false, largo = false;
  const A = new T.Vector3(), B = new T.Vector3(), LA = new T.Vector3(), LB = new T.Vector3(), L = new T.Vector3();
  const views = [[0, 0, 0], [-3.4, -1.1, -.8], [2.6, -.5, -.4], [0, 1.7, .6]], V = new T.Vector3(); let zoom = 0;
  function shot(d) {
    mix += ((mode === 'trofeu' ? 1 : 0) - mix) * (calm ? 1 : 1 - Math.exp(-d * 3.2));
    const asp = W / H, tall = Math.min(1, Math.max(0, (1.5 - asp) / .9)), sway = Math.sin(clock * .13);
    A.set(sway * 2.6 + 1.1, 4.6 + tall * 1.3, 14 + tall * 3.6); LA.set(0, 1.35, -1.2);
    const v = calm ? views[0] : views[Math.floor(clock / 8) % views.length], e = calm ? 1 : 1 - Math.exp(-d * .9); V.x += (v[0] - V.x) * e; V.y += (v[1] - V.y) * e; V.z += (v[2] - V.z) * e; A.add(V);
    zoom += ((cel && cel.big ? 1 : 0) - zoom) * (calm ? 1 : 1 - Math.exp(-d * 2.6)); LA.z += zoom * (cel && cel.s ? -1.6 : 1.4);
    B.set(Math.sin(clock * .1) * .8, 2.5, 6 + tall * 1.1); LB.set(0, 1.6, 0);
    const k = mix * mix * (3 - 2 * mix);
    B.z += Math.max(0, lift - .15) * 26 * tall; cam.position.lerpVectors(A, B, k); L.lerpVectors(LA, LB, k); cam.lookAt(L);
    const hf = (34 + 8 * tall) * (1 - k) * (1 - zoom * .13) + 38 * k, vf = 2 * Math.atan(Math.tan(hf * Math.PI / 360) / Math.min(asp, 1.15)) * 180 / Math.PI;
    cam.fov = Math.min(62, asp > 1.15 ? vf * .82 : vf); if (largo) cam.fov = Math.min(66, cam.fov * (1.24 + .12 * k) * Math.max(1, 1.25 / asp)); cam.setViewOffset(W, H, 0, H * lift * (largo ? 1 - k * 1.3 : 1), W, H);
    court.visible = game.visible = tel.visible = k < .5; trophy.visible = !!G.base && k >= .5;
    trophy.rotation.y = ang + .25 + (calm ? 0 : Math.sin(clock * .45) * .7);
  }
  let troca = 0;
  function frame(d) { clock += d; if ((troca += d) > 5) { troca = 0; vi++; pinta(); } if (mode === 'quadra' || mix < .5) esp ? espera(d, clock) : play(d, clock); shot(d); R.render(S, cam); if (!shown) { shown = true; cv.style.opacity = 1; } }
  // começa em 60 quadros; se o celular não acompanhar, cai para 30, depois baixa a nitidez e a sombra
  let nitidez = 1.75, soma = 0, quadros = 0, nivel = 0, vao = 10;
  function mede(ms) { soma += ms; if (++quadros < 50) return; const m = soma / quadros; soma = quadros = 0; if (vao === 10) { if (m > 24) vao = 30; return; } if (m > 46 && nivel < 3) { nivel++; if (nivel < 3) { nitidez = nivel === 1 ? 1.2 : .9; W = 0; size(); } else { sun.castShadow = false; S.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } } }
  function loop(t) { raf = 0; if (!cv.isConnected || !seen || document.hidden || !W) return; raf = requestAnimationFrame(loop); const ms = t - last; if (ms < vao) return; last = t; if (ms < 400) mede(ms); frame(Math.max(0, Math.min(.06, ms / 1000))); }
  function kick() { if (!cv.isConnected || !W || raf) return; if (calm) { frame(0); return; } last = performance.now(); raf = requestAnimationFrame(loop); }
  function size() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; if (r.width !== W || r.height !== H) { W = r.width; H = r.height; R.setPixelRatio(Math.min(devicePixelRatio || 1, nitidez)); R.setSize(W, H, false); if (calm) frame(0); } kick(); }
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen) kick(); });
  ro.observe(cv); io.observe(cv); document.addEventListener('visibilitychange', kick);
  cv.addEventListener('pointerdown', e => { if (mode === 'trofeu') { drag = { x: e.clientX, a: ang }; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (drag) { ang = drag.a + (e.clientX - drag.x) * .012; if (calm) frame(0); } });
  for (const e of ['pointerup', 'pointercancel']) cv.addEventListener(e, () => drag = null);
  start(); for (let i = 0; i < 12; i++) play(.04, 0);

  { const s = new T.Shape(); s.absellipse(0, .46, .125, .15, 0, 6.2832); const g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -.015);
    const dark = new T.MeshStandardMaterial({ color: 0x1b2024, roughness: .5 });
    pl.forEach(p => { const o = new T.Group(), a = new T.Mesh(g, dark), rim = new T.Mesh(new T.TorusGeometry(.128, .014, 6, 26), new T.MeshStandardMaterial({ color: TEAM[p.s] })), k = new T.Mesh(new T.CylinderGeometry(.017, .019, .34, 8), dark); rim.scale.y = 1.18; rim.position.y = .46; k.position.y = .16; a.castShadow = k.castShadow = true; o.add(a, rim, k); o.rotation.z = Math.PI; o.position.y = .06; p.a.hand.add(o); }); }
  let pediu = false;
  const pegaTrofeu = () => { if (pediu) return; pediu = true; fetch('trofeu.json').then(r => r.json()).then(J => {
    for (const k in J) {
      const q = new Int16Array(b64(J[k].p)), g = new T.BufferGeometry(), p = Float32Array.from(q, v => v / 100);
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(b64(J[k].i)), 1));
      if (k.startsWith('bola')) { g.computeVertexNormals(); M[k].flatShading = false; }
      G[k] = g; const m = new T.Mesh(g, M[k]); m.castShadow = m.receiveShadow = true; trophy.add(m);
    }
    trophy.scale.setScalar(.0162);
    kick();
  }).catch(() => { pediu = false; }); };

  cv.style.cssText = 'display:block;width:100%;height:100%;opacity:0;transition:opacity .6s;touch-action:pan-y';
  window.arena = {
    mount(el, cover, tela) { largo = !!tela; if (cover > 0) lift = largo ? -.1 : Math.min(.24, cover * .44); if (el && cv.parentNode !== el) el.append(cv); size(); },
    mode(m, ja) { mode = m; if (m === 'trofeu') pegaTrofeu(); if (ja) mix = m === 'trofeu' ? 1 : 0; cv.setAttribute('aria-label', m === 'trofeu' ? 'Troféu do torneio em 3D. Arraste para girar.' : 'Quadra de areia em uma tarde de sol, com uma troca de bolas'); if (calm) { mix = m === 'trofeu' ? 1 : 0; } kick(); },
    espera(k, n = 0) { if (k === esp && n === gente) return; if (k === 1 && esp === 1) for (let i = gente; i < n; i++) aceno[i] = 3; esp = k; gente = n; arruma(); if (calm) frame(0); kick(); },
    aceno(i) { aceno[i] = 3; },
    win(s) { want = s; vi = 0; troca = 0; },
    telao(l) { cenas = l; if (vi >= l.length) vi = 0; document.fonts.load('800 20px Montserrat').catch(() => {}).then(() => { pinta(); kick(); }); },
    names(l) { document.fonts.load('800 46px Montserrat').catch(() => {}).then(() => { l.forEach((n, i) => label(i, n || '')); kick(); }); },
    cores(c) { if (tint.join() !== c.join()) { tint = c; paint(); } },
    logos(u) { Promise.all(u.map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; }))).then(p => { pics = p; document.fonts.load('800 84px Montserrat').catch(() => {}).then(paint); }); }
  };
  paint();
  dispatchEvent(new Event('arena'));
})();
