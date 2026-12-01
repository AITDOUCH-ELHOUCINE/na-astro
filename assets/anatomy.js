/* Anatomy of a Structure: procedural steel-and-wood frame, exploded by layer */
(function () {
  const root = document.querySelector('.anat');
  const canvas = document.getElementById('anat-canvas');
  if (!root || !canvas || typeof THREE === 'undefined') return;

  const STAGES = [
    { kicker: 'Stage 00 / 05', title: 'The model', text: 'Everything is drawn in BIM before anything is cut. Scroll to build the frame, layer by layer.', parts: ['BIM model', 'Coordinated with every trade', 'Cut list from the model'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'our-method.html', cta: 'See our method', label: 'The model', on: [] },
    { kicker: 'Stage 01 / 05', title: 'Steel & Lumber', text: 'Structural steel and the dimensional and engineered lumber that complete the frame. Curved steel ribs and columns, tied to the timber.', parts: ['Curved steel ribs', 'Steel columns and beams', 'Dimensional and engineered lumber'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'manufactured-products.html', cta: 'See steel & lumber', label: 'Steel', on: ['steel'] },
    { kicker: 'Stage 02 / 05', title: 'Floors', text: 'Engineered floor systems. Open-web floor trusses and joists, sized and laid out in the model, coordinated with the services that run through them.', parts: ['Open-web floor trusses', 'Joists and rim boards', 'Service coordination'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'manufactured-products.html', cta: 'See floors', label: 'Floors', on: ['floors1', 'floors2'] },
    { kicker: 'Stage 03 / 05', title: 'Walls', text: 'Wall and partition systems, framed around the openings and the trades inside them.', parts: ['Framed wall panels', 'Rough openings', 'Partition systems'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'manufactured-products.html', cta: 'See walls', label: 'Walls', on: ['walls1', 'walls2'] },
    { kicker: 'Stage 04 / 05', title: 'Roofs', text: 'Roof structures. Rafters, joists and trusses, modeled to the architecture, including the curved timber roof carried on structural steel.', parts: ['Curved timber roof', 'Rafters and trusses', 'Steel-to-wood connection'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'manufactured-products.html', cta: 'See roofs', label: 'Roof', on: ['roofs'] },
    { kicker: 'Stage 05 / 05', title: 'Built', text: 'Steel, timber, floors, walls and roofs, one structural package. Delivered by crane-pick sequence and ready for the next trades.', parts: ['Complete structural frame', 'Crane-pick sequence', 'Ready for the next trades'], rows: [['Modeled in', 'BIM'], ['Fabricated', 'Lévis, Québec'], ['Delivered', 'Crane-pick sequence']], href: 'start-a-project.html', cta: 'Start a Project', label: 'Built', on: [] }
  ];
  const HEADS = ['Drawn before it is cut.', 'Steel sets the line.', 'Floors that carry the services.', 'Framed around the openings.', 'A curve, carried by steel.', 'One frame. As drawn.'];
  const PART = ['BIM model', 'Curved steel ribs and columns', 'Open-web floor trusses', 'Wall panels and rough openings', 'Curved timber roof', 'Complete structural frame'];
  const CALLS = [
    [],
    [{ b: 'Curved steel ribs', s: 'Tied to the timber roof', l: 'steel', p: [0, 6.5 + 1.7, 0] }, { b: 'Steel column', s: 'Carries both floors', l: 'steel', p: [6, 3.2, 3.5] }],
    [{ b: 'Open-web floor truss', s: 'Services run through the web', l: 'floors1', p: [0, 3.04, 2.4] }],
    [{ b: 'Rough opening', s: 'Framed header and sill', l: 'walls1', p: [0, 1.18, -3.5] }],
    [{ b: 'Curved timber roof', s: 'Rafters on the steel ribs', l: 'roofs', p: [0, 6.5 + 0.14 + 1.7, 0] }],
    [{ b: 'Crane-pick sequence', s: 'Delivered ready to fit', l: 'steel', p: [-6, 6.5, -3.5] }]
  ];
  const ARRIVE = { slab: 0, steel: 1, floors1: 2, floors2: 2, walls1: 3, walls2: 3, roofs: 4 };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6b2, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1);
  sun.position.set(-14, 22, 12);
  scene.add(sun);

  const M = {
    steel: new THREE.MeshStandardMaterial({ color: 0x2b3a47, metalness: 0.55, roughness: 0.4 }),
    lumber: new THREE.MeshStandardMaterial({ color: 0xc99a5b, roughness: 0.75 }),
    floor: new THREE.MeshStandardMaterial({ color: 0xdcb887, roughness: 0.8 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xe6d3b0, roughness: 0.85 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xa8612a, roughness: 0.7 })
  };
  const edgeMat = () => new THREE.LineBasicMaterial({ color: 0x10130e, transparent: true, opacity: 0.35 });

  const W = 12, D = 7, H = 3.2; // plan and storey height (m)
  const groups = {};
  const root3 = new THREE.Group();
  scene.add(root3);
  const mats = []; // every material gets cloned per group so layers fade independently

  function layer(key, baseY) {
    const g = new THREE.Group();
    g.userData = { base: baseY, key };
    groups[key] = g;
    root3.add(g);
    return g;
  }
  function box(g, mat, w, h, d, x, y, z, rx, ry, rz) {
    const m = mat.clone(); m.transparent = true; mats.push({ m, g });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    if (rx) mesh.rotation.x = rx; if (ry) mesh.rotation.y = ry; if (rz) mesh.rotation.z = rz;
    g.add(mesh);
    return mesh;
  }
  function tube(g, mat, pts, r) {
    const m = mat.clone(); m.transparent = true; m.userData.tube = true; mats.push({ m, g });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 6), m);
    g.add(mesh);
    return mesh;
  }

  const slab = layer('slab', 0), steelG = layer('steel', 0), fl1 = layer('floors1', 0), wl1 = layer('walls1', 0),
        fl2 = layer('floors2', 0), wl2 = layer('walls2', 0), roofG = layer('roofs', 0);

  // ground slab
  box(slab, M.floor, W + 3, 0.18, D + 3, 0, -0.09, 0);

  // steel: columns, beams, curved ribs
  const cols = [[-W / 2, -D / 2], [0, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [0, D / 2], [W / 2, D / 2]];
  cols.forEach(([x, z]) => box(steelG, M.steel, 0.3, H * 2 + 0.2, 0.3, x, H, z));
  [H, H * 2].forEach(y => {
    [-D / 2, D / 2].forEach(z => box(steelG, M.steel, W + 0.3, 0.3, 0.2, 0, y - 0.1, z));
    [-W / 2, 0, W / 2].forEach(x => box(steelG, M.steel, 0.2, 0.3, D, x, y - 0.1, 0));
  });
  const ribY = H * 2 + 0.1, rise = 1.7;
  for (let i = 0; i < 7; i++) {
    const z = -D / 2 + (D / 6) * i, pts = [];
    for (let t = 0; t <= 1.001; t += 0.1) pts.push(new THREE.Vector3(-W / 2 - 0.9 + t * (W + 1.8), ribY + Math.sin(t * Math.PI) * rise, z));
    tube(steelG, M.steel, pts, 0.09);
  }

  // floors: joists + open-web trusses at both levels
  function floorsAt(g, y) {
    box(g, M.floor, W, 0.05, D, 0, y + 0.02, 0);
    for (let i = 0; i <= 18; i++) box(g, M.lumber, 0.06, 0.3, D, -W / 2 + (W / 18) * i, y - 0.17, 0);
    [-D / 2, D / 2].forEach(z => box(g, M.lumber, W, 0.3, 0.08, 0, y - 0.17, z));
    [-2.4, 2.4].forEach(z => {
      box(g, M.lumber, W, 0.05, 0.09, 0, y - 0.3, z); box(g, M.lumber, W, 0.05, 0.09, 0, y - 0.02, z);
      for (let k = 0; k < 14; k++) box(g, M.lumber, 0.04, 0.34, 0.06, -W / 2 + 0.4 + k * (W - 0.8) / 13, y - 0.16, z, 0, 0, k % 2 ? 0.7 : -0.7);
    });
  }
  floorsAt(fl1, H); floorsAt(fl2, H * 2);

  // walls: stud frames with rough openings
  function wallsAt(g, y0) {
    const h = H - 0.34, yc = y0 + h / 2 + 0.02;
    const sides = [{ ax: 'x', len: W, z: -D / 2, openings: [[-4.2, -2.6], [-0.9, 0.9], [2.6, 4.2]] },
                   { ax: 'x', len: W, z: D / 2, openings: [[-3.6, -2.0], [2.0, 3.6]] },
                   { ax: 'z', len: D, x: -W / 2, openings: [[-1.2, 1.2]] },
                   { ax: 'z', len: D, x: W / 2, openings: [] }];
    sides.forEach(s => {
      const pos = (u) => s.ax === 'x' ? [u, s.z] : [s.x, u];
      const inOpen = u => s.openings.some(([a, b]) => u > a - 0.02 && u < b + 0.02 && !(Math.abs(u - a) < 0.03 || Math.abs(u - b) < 0.03));
      for (let u = -s.len / 2; u <= s.len / 2 + 0.01; u += 0.45) {
        const [x, z] = pos(u);
        if (inOpen(u)) { // short studs under and over the opening only
          box(g, M.wall, s.ax === 'x' ? 0.05 : 0.14, 0.9, s.ax === 'x' ? 0.14 : 0.05, x, y0 + 0.5, z);
          box(g, M.wall, s.ax === 'x' ? 0.05 : 0.14, 0.45, s.ax === 'x' ? 0.14 : 0.05, x, y0 + H - 0.55, z);
        } else box(g, M.wall, s.ax === 'x' ? 0.05 : 0.14, h, s.ax === 'x' ? 0.14 : 0.05, x, yc, z);
      }
      const [cx, cz] = pos(0);
      box(g, M.wall, s.ax === 'x' ? s.len : 0.14, 0.05, s.ax === 'x' ? 0.14 : s.len, cx, y0 + 0.05, cz);
      box(g, M.wall, s.ax === 'x' ? s.len : 0.14, 0.05, s.ax === 'x' ? 0.14 : s.len, cx, y0 + H - 0.34, cz);
      s.openings.forEach(([a, b]) => { // headers and sills
        const [mx, mz] = pos((a + b) / 2);
        [1.0, H - 0.75].forEach(yy => box(g, M.lumber, s.ax === 'x' ? b - a + 0.1 : 0.16, 0.1, s.ax === 'x' ? 0.16 : b - a + 0.1, mx, y0 + yy, mz));
      });
    });
  }
  wallsAt(wl1, 0.18); wallsAt(wl2, H);

  // roof: curved timber rafters + purlins on the steel ribs
  const rb = H * 2 + 0.1;
  for (let i = 0; i < 22; i++) {
    const z = -D / 2 - 0.6 + ((D + 1.2) / 21) * i, pts = [];
    for (let t = 0; t <= 1.001; t += 0.1) pts.push(new THREE.Vector3(-W / 2 - 0.9 + t * (W + 1.8), rb + 0.14 + Math.sin(t * Math.PI) * rise, z));
    tube(roofG, M.roof, pts, 0.045);
  }
  for (let j = 1; j < 9; j++) {
    const t = j / 9, x = -W / 2 - 0.9 + t * (W + 1.8), y = rb + 0.2 + Math.sin(t * Math.PI) * rise;
    box(roofG, M.roof, 0.07, 0.07, D + 1.4, x, y, 0);
  }

  // blueprint-style edges on every box for the drawn look
  root3.traverse(o => {
    if (o.isMesh && o.geometry.type === 'BoxGeometry') {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), edgeMat());
      o.add(e);
    }
  });

  // state
  const EXPLODE = { slab: 0, steel: 0, floors1: 0, walls1: 1, floors2: 2, walls2: 3, roofs: 4 };
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  let zoom = 1, zoomTarget = 1, rotY = -0.62, rotTarget = -0.62, dragging = false, lastX = 0, vis = false;
  let progress = 0, shown = 0, stageIdx = -1;
  const shownOpacity = {};
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const q = sel => root.querySelector(sel);
  const callEls = [];
  const callBox = q('.anat-callouts');
  function buildCalls() {
    CALLS.forEach((list, si) => list.forEach(c => {
      const el = document.createElement('div'); el.className = 'anat-callout';
      el.innerHTML = '<p><b>' + c.b + '</b><span>' + c.s + '</span></p>';
      callBox.appendChild(el); callEls.push({ el, c, si });
    }));
    [['12,00 m', [0, 0, 5.1]], ['7,00 m', [7.6, 0, 0]]].forEach(([t, p]) => {
      const el = document.createElement('div'); el.className = 'anat-callout dim';
      el.innerHTML = '<b>' + t + '</b>'; callBox.appendChild(el);
      callEls.push({ el, c: { l: 'slab', p }, si: -1 });
    });
  }
  buildCalls();
  function showStage(i) {
    if (i === stageIdx) return;
    stageIdx = i;
    const d = STAGES[i];
    q('.anat-chapter').textContent = '0' + i + ' / ' + d.title.toUpperCase();
    q('.anat-h').textContent = HEADS[i];
    q('.anat-text').textContent = d.text;
    q('.anat-detail').textContent = d.parts.join(' \u00b7 ');
    q('.anat-partname').textContent = PART[i];
    const a = q('.anat-btn'); a.href = d.href; q('.anat-btn span').textContent = d.cta;
    root.querySelectorAll('.anat-steps button').forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false'));
    root.querySelectorAll('.anat-chips li').forEach((li, n) => li.classList.toggle('is-on', i >= [1, 3, 5][n]));
    if (window.gsap) gsap.fromTo(root.querySelectorAll('.anat-copy > *'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out', overwrite: true });
  }
  function readProgress() {
    const r = root.getBoundingClientRect(), span = root.offsetHeight - innerHeight;
    progress = span > 0 ? clamp(-r.top / span) : 0;
  }
  addEventListener('scroll', readProgress, { passive: true });
  root.querySelectorAll('.anat-steps button').forEach((b, n) => b.addEventListener('click', () => {
    const top = root.getBoundingClientRect().top + scrollY, span = root.offsetHeight - innerHeight;
    scrollTo({ top: top + span * (n / 5) + 2, behavior: still ? 'auto' : 'smooth' });
  }));

  const setZoom = z => { zoomTarget = Math.min(1.5, Math.max(0.6, z)); };
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setZoom(zoomTarget * (1 + e.deltaY * 0.004)); }, { passive: false });
  const pts = new Map(); let pinch = 0;
  canvas.addEventListener('pointerdown', e => pts.set(e.pointerId, e));
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) setZoom(zoomTarget * pinch / d); pinch = d; } });
  ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, e => { pts.delete(e.pointerId); pinch = 0; }));
  root.querySelectorAll('.zoomctl[data-for="anat"] button').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.z === 'reset' ? 1 : zoomTarget * (b.dataset.z === 'in' ? 0.8 : 1.25))));

  // drag to rotate
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointermove', e => { if (!dragging) return; rotTarget += (e.clientX - lastX) * 0.008; lastX = e.clientX; });

  // Camera: fit whatever is built into the space left free by the title, the text panel and the step bar.
  const TOP = { slab: 0, steel: 8.2, floors1: 3.3, walls1: 3.1, floors2: 6.5, walls2: 6.2, roofs: 8.5 };
  const DIR = new THREE.Vector3(0.62, 0.5, 0.78).normalize(), R = 7.6, GAP = 2.4;
  let area = null, areaAge = 0, fit = null;
  function readArea() {
    const c = canvas.getBoundingClientRect(), rect = s => q(s).getBoundingClientRect();
    const bottom = rect('.anat-meta2').height ? rect('.anat-meta2').top : rect('.anat-bar').top;
    area = c.width >= 900
      ? { l: rect('.anat-copy').right - c.left + 40, r: c.width - 40, t: rect('.anat-chips').bottom - c.top + 14, b: bottom - c.top - 26 }
      : { l: 14, r: c.width - 14, t: rect('.anat-right .zoomctl').bottom - c.top + 36, b: rect('.anat-copy').top - c.top - 6 };
  }
  function extents(dist, cy, cw, ch) {
    camera.clearViewOffset();
    camera.position.set(DIR.x * dist, cy + DIR.y * dist, DIR.z * dist);
    camera.lookAt(0, cy, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    const v = new THREE.Vector3(), e = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 };
    for (let i = 0; i < 16; i++) [-0.2, fit.top].forEach(y => {
      v.set(Math.cos(i * Math.PI / 8) * R, y, Math.sin(i * Math.PI / 8) * R).project(camera);
      const x = (v.x + 1) / 2 * cw, py = (1 - v.y) / 2 * ch;
      e.l = Math.min(e.l, x); e.r = Math.max(e.r, x); e.t = Math.min(e.t, py); e.b = Math.max(e.b, py);
    });
    return e;
  }
  function placeCamera(top) {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    if (!area || areaAge++ > 20) { readArea(); areaAge = 0; }
    if (!fit) fit = { top, area: Object.assign({}, area) };
    fit.top += (top - fit.top) * 0.07;
    Object.keys(area).forEach(k => { fit.area[k] += (area[k] - fit.area[k]) * 0.12; });
    const a = fit.area, aw = Math.max(80, a.r - a.l), ah = Math.max(80, a.b - a.t), cy = fit.top / 2;
    let dist = 50;
    for (let i = 0; i < 3; i++) { const e = extents(dist, cy, cw, ch); dist *= Math.max((e.r - e.l) / aw, (e.b - e.t) / ah); }
    const e = extents(dist * zoom, cy, cw, ch);
    camera.setViewOffset(cw, ch, (e.l + e.r) / 2 - (a.l + a.r) / 2, (e.t + e.b) / 2 - (a.t + a.b) / 2, cw, ch);
    camera.updateProjectionMatrix();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    area = null; fit = null;
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0.05 }).observe(root);

  function frame() {
    requestAnimationFrame(frame);
    if (!vis) return;
    if (!dragging && !still) rotTarget += 0.0022;
    rotY += (rotTarget - rotY) * 0.08;
    root3.rotation.y = rotY;
    zoom += (zoomTarget - zoom) * 0.12;
    shown += (progress * 5 - shown) * 0.1;
    const idx = clamp(Math.round(shown), 0, 5);
    showStage(idx);
    const cur = STAGES[idx].on;
    const built = clamp(shown - 4.2, 0, 0.8) / 0.8; // last stretch pulls the exploded frame back together
    const gap = GAP * (1 - ease(built));
    const ghost = 1 - clamp(shown / 0.9); // stage 00 shows the whole frame as a drawing
    let top = 3;
    Object.keys(groups).forEach(n => {
      const g = groups[n], a = clamp(shown - ARRIVE[n] + 1), e = ease(a);
      g.visible = a > 0.01 || ghost > 0.02;
      g.position.y = a > 0.01 ? EXPLODE[n] * gap + (1 - e) * 7 : 0;
      if (g.visible) top = Math.max(top, TOP[n] + (a > 0.01 ? EXPLODE[n] * gap : 0));
      const target = idx === 5 ? 1 : cur.includes(n) ? 1 : n === 'slab' ? 0.5 : 0.32;
      const prev = shownOpacity[n] || 0;
      shownOpacity[n] = prev + (target * e - prev) * 0.14;
    });
    placeCamera(top);
    mats.forEach(({ m, g }) => { m.opacity = Math.max(shownOpacity[g.userData.key], ghost * (m.userData.tube ? 0.3 : 0.04)); m.depthWrite = m.opacity > 0.6; });
    root3.traverse(o => { if (o.isLineSegments) o.material.opacity = Math.max(0.35 * shownOpacity[o.parent.parent.userData.key], 0.28 * ghost); });
    const bar = root.querySelector('.anat-bar i'); if (bar) bar.style.transform = 'scaleX(' + progress.toFixed(3) + ')';
    // overlay: part counter, callouts, dimension labels
    let seen = 0; mats.forEach(({ g }) => { if (g.visible && shownOpacity[g.userData.key] > 0.3) seen++; });
    q('.anat-count').textContent = seen + ' / ' + mats.length + ' parts';
    root3.updateMatrixWorld(true);
    const cw = canvas.clientWidth, ch = canvas.clientHeight, tmp = new THREE.Vector3();
    callEls.forEach(({ el, c, si }) => {
      const g = groups[c.l];
      const on = g.visible && (si === -1 ? shownOpacity.slab > 0.3 : si === idx && shownOpacity[c.l] > 0.5);
      el.classList.toggle('on', on);
      if (!on) return;
      tmp.set(c.p[0], c.p[1], c.p[2]); g.localToWorld(tmp); tmp.project(camera);
      const x = (tmp.x + 1) / 2 * cw, card = el.querySelector('p');
      el.classList.toggle('flip', !!card && x + card.offsetWidth + 50 > cw);
      el.classList.toggle('low', !!card && !!area && (1 - tmp.y) / 2 * ch < area.t + 60);
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + ((1 - tmp.y) / 2 * ch).toFixed(1) + 'px)';
    });
    renderer.render(scene, camera);
  }
  readProgress(); resize(); frame();
})();
