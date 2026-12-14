import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const FLOORS = new Set(['2F', '3F', '6F']);
const CELL_U = 5.2, CELL_V = 4.4;

const PATTERN = [['table', 'plant', 'stand'], ['sofa', 'table', 'booth'], ['stand', 'present', 'plant']];
const SMALL = ['table', 'sofa', 'stand', 'plant', 'booth'];
const GREEN = new Set(['table', 'plant', 'stand', 'sofa', 'booth']);

const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;

export function createOffice({ D, FL, G, toon, canvasTex, LINE, isHi, skip = new Set() }) {
  const GW = G.w, GH = G.h, RES = G.res;

  const plan = new Map();
  const rooms = new Map();
  const roomNear = (p) => {
    const m = FL[p.f].roomMask, i0 = Math.floor((p.y - G.y0) / RES), j0 = Math.floor((p.x - G.x0) / RES), n = new Map();
    for (let i = i0 - 9; i <= i0 + 9; i++) for (let j = j0 - 12; j <= j0 + 12; j++) { const v = m[i * GW + j]; if (v) n.set(v, (n.get(v) || 0) + 1); }
    let b = 0, r = -1; for (const [v, c] of n) if (c > b) { b = c; r = v - 1; } return r;
  };
  for (const p of D.props) {
    if (p.t !== 'island' || !FLOORS.has(p.f)) continue;
    const r = roomNear(p); if (r < 0 || D.rooms[r].k !== 'open' || skip.has(r)) continue;
    if (!rooms.has(r)) rooms.set(r, []); rooms.get(r).push(p);
  }
  for (const [r, L] of rooms) {
    const o = L[0], c = Math.cos(o.rot), s = Math.sin(o.rot);
    L.forEach((p, n) => {
      const dx = p.x - o.x, dy = p.y - o.y, i = Math.round((dx * c + dy * s) / CELL_U), j = Math.round((-dx * s + dy * c) / CELL_V);
      plan.set(p, { kind: L.length < 6 ? SMALL[n % SMALL.length] : PATTERN[mod(j, 3)][mod(i, 3)], room: r, seed: r * 101 + n * 17 + 5 });
    });
    if (D.rooms[r].n === 'ホール') D.rooms[r].n = L.length < 3 ? '打ち合わせスペース' : 'オープンオフィス';
  }

  const TEX_WORK = canvasTex(128, 80, (c, w, h) => {
    c.fillStyle = '#eaf2fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6fb5'; c.fillRect(0, 0, w, 13);
    c.fillStyle = '#b9cbe0'; for (let y = 22; y < 72; y += 9) c.fillRect(8, y, 30 + (y * 7) % 34, 4);
    c.fillStyle = '#f0b63c'; c.fillRect(82, 22, 36, 24); c.fillStyle = '#5aa77a'; c.fillRect(82, 52, 36, 18);
  });
  const TEX_SLIDE = canvasTex(256, 144, (c, w, h) => {
    c.fillStyle = '#f7f9fc'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3c63'; c.fillRect(0, 0, w, 26);
    [40, 62, 50, 84, 74].forEach((v, k) => { c.fillStyle = k === 3 ? '#e8743b' : '#7fa6cf'; c.fillRect(22 + k * 24, 126 - v, 16, v); });
    c.fillStyle = '#a9b6c6'; for (let y = 46; y < 124; y += 14) c.fillRect(156, y, 50 + (y * 5) % 34, 6);
  });
  const lit = (map, k) => toon('#ffffff', { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: k });
  const MAT = {
    wood: toon('#e2c79c'), white: toon('#f2f1ec'), leg: toon('#cfd2d4'), dark: toon('#2b2f38'), felt: toon('#7d9892'), feltD: toon('#56706c'),
    panel: new THREE.MeshToonMaterial({ color: '#e8f1ee', gradientMap: toon('#fff').gradientMap, transparent: true, opacity: 0.55, depthWrite: false }),
    pink: toon('#e6b3a6'), gray: toon('#9aa1a6'), mustard: toon('#d9a53a'), moss: toon('#6d8f4b'), soil: toon('#5b4636'), bark: toon('#7a5c40'),
    pot: toon('#dcdad2'), work: lit(TEX_WORK, 0.35), slide: lit(TEX_SLIDE, 0.45),
    leaf: toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }),
  };
  const NO_EDGE = new Set(['work', 'slide', 'panel', 'soil', 'bark']);
  const LEAF_COL = ['#3f7d3a', '#57974a', '#76b058', '#2f6a3c', '#8cbf62'].map(c => new THREE.Color(c));

  function maker(p, seed, by, leaf) {
    const R = rng(seed), M = new THREE.Matrix4().makeRotationY(p.rot).setPosition(p.x, p.z, -p.y), T = new THREE.Matrix4(), E = new THREE.Euler(), Qn = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
    const put = (m, g, u, v, z, rot = 0, tilt = 0) => { T.compose(new THREE.Vector3(u, z, -v), Qn.setFromEuler(E.set(tilt, rot, 0, 'YXZ')), ONE); g.applyMatrix4(T).applyMatrix4(M); (by[m] ||= []).push(g); };
    const box = (m, u, v, z, w, d, h, rot = 0) => put(m, new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), u, v, z, rot);
    const cyl = (m, u, v, z, r0, r1, h, n = 10) => put(m, new THREE.CylinderGeometry(r1, r0, h, n).translate(0, h / 2, 0), u, v, z);
    const one = (a) => a[Math.floor(R() * a.length)];

    const A = new THREE.Vector3(), sideV = new THREE.Vector3();
    const blade = (u, v, z, az, el, len, w, droop) => {
      const c = one(LEAF_COL), ca = Math.cos(az), sa = Math.sin(az), N = 3, pts = [];
      let px = u, py = v, pz = z, e = el;
      for (let k = 0; k <= N; k++) { pts.push([px, py, pz, w * [0.25, 1, 0.8, 0][k]]); const q = len / N; px += ca * Math.cos(e) * q; py += sa * Math.cos(e) * q; pz += Math.sin(e) * q; e -= droop; }
      const V3 = (q, s) => A.set(q[0] - sa * q[3] * s, q[2], -(q[1] + ca * q[3] * s)).applyMatrix4(M).toArray();
      sideV.set(ca * 0.45, 0.9, -sa * 0.45).transformDirection(M); const nr = sideV.toArray(), k1 = 0.85 + R() * 0.3;
      const tri = (a, b, d) => { for (const q of [a, b, d]) { leaf.p.push(...q); leaf.n.push(...nr); leaf.c.push(c.r * k1, c.g * k1, c.b * k1); } };
      for (let k = 0; k < N; k++) { const a = V3(pts[k], 1), b = V3(pts[k], -1), d = V3(pts[k + 1], 1), f = V3(pts[k + 1], -1); tri(a, b, d); if (k < N - 1) tri(b, f, d); }
    };
    const dens = isHi() ? 1 : 0.55;
    const tuft = (u, v, z, size, n = 13) => { n = Math.round(n * dens); for (let k = 0; k < n; k++) blade(u + (R() - .5) * size * .25, v + (R() - .5) * size * .25, z, k * 2.4 + R(), 0.5 + R() * 0.9, size * (0.75 + R() * .5), size * (dens < 1 ? .15 : .1), 0.42); };
    const tree = (u, v, z, h) => {
      cyl('bark', u, v, z, 0.035, 0.025, h * 0.72, 6);
      const n = Math.round(30 * dens); for (let k = 0; k < n; k++) { const q = k / n; blade(u, v, z + h * (0.5 + 0.22 * q + R() * .04), k * 2.4 + R() * .9, 0.15 + q * 0.85 + R() * .4, h * (0.3 + R() * .14), h * (dens < 1 ? 0.085 : 0.062), 0.45 + R() * .15); }
    };
    const potTree = (u, v, h) => { cyl('pot', u, v, 0, 0.17, 0.22, 0.4, 12); cyl('soil', u, v, 0.37, 0.19, 0.19, 0.04, 12); tree(u, v, 0.38, h); };
    const laptop = (u, v, z, face) => {
      const q = face > 0 ? Math.PI : 0;
      box('dark', u, v, z, 0.34, 0.23, 0.018, q); put('dark', new THREE.BoxGeometry(0.34, 0.22, 0.014).translate(0, 0.11, 0), u, v - face * 0.11, z + 0.015, q, -0.25);
      put('work', new THREE.PlaneGeometry(0.31, 0.19).translate(0, 0.11, 0.01), u, v - face * 0.11, z + 0.015, q, -0.25);
    };
    const subMon = (u, v, z, face) => { const q = face > 0 ? Math.PI : 0; put('dark', new THREE.BoxGeometry(0.4, 0.25, 0.015).translate(0, 0.15, 0), u, v - face * 0.1, z, q, -0.2); put('work', new THREE.PlaneGeometry(0.37, 0.22).translate(0, 0.15, 0.01), u, v - face * 0.1, z, q, -0.2); };
    const battery = (u, v, z) => { box('white', u, v, z, 0.16, 0.12, 0.24); box('dark', u - 0.06, v, z + 0.24, 0.02, 0.03, 0.08); box('dark', u + 0.06, v, z + 0.24, 0.02, 0.03, 0.08); box('dark', u, v, z + 0.31, 0.14, 0.03, 0.02); };
    const chair = (u, v, face, m) => {
      cyl('leg', u, v, 0.02, 0.025, 0.025, 0.42, 6); cyl('leg', u, v, 0, 0.2, 0.18, 0.03, 8);
      box(m, u, v, 0.43, 0.42, 0.42, 0.06); box(m, u, v + face * 0.2, 0.5, 0.4, 0.05, 0.34);
    };
    const seatCol = () => one(['white', 'pink', 'gray', 'white']);
    const kit = { R, put, box, cyl, tuft, potTree, laptop, chair, one };
    return {
      kit,
      table() {
        box('wood', -0.28, 0, 0.7, 2.6, 1.1, 0.05); for (const a of [-1.4, 0.84]) box('leg', a, 0, 0, 0.06, 0.85, 0.7);
        box('white', -0.28, 0, 0.75, 1.0, 0.2, 0.11); for (const a of [-0.58, -0.28, 0.02]) tuft(a, 0, 0.84, 0.3, 9);
        for (const [a, f] of [[-1.05, 1], [0.45, 1], [-1.05, -1], [0.45, -1]]) { chair(a, f * 0.72, f, seatCol()); if (R() < 0.7) laptop(a, f * 0.3, 0.75, f); }
        battery(0.82, 0.1, 0.75); potTree(1.33, 0.35, 1.35);
      },
      stand() {
        const up = R() < .5 ? -1 : 1;
        for (const a of [-1, 1]) { const h = a === up ? 1.05 : 0.7; box('wood', a * 0.82, 0, h, 1.35, 0.7, 0.04); for (const b of [-0.55, 0.55]) { box('leg', a * 0.82 + b, 0, 0.04, 0.07, 0.07, h - 0.04); box('leg', a * 0.82 + b, 0, 0, 0.07, 0.6, 0.04); } laptop(a * 0.82 - 0.22, 0.08, h + 0.04, 1); subMon(a * 0.82 + 0.25, 0.08, h + 0.04, 1); }
        chair(-up * 0.82, 0.62, 1, seatCol()); battery(up * 0.82 + 0.55, -0.2, 1.09);
        box('panel', 0, 0, 0.35, 0.04, 1.2, 1.0); box('leg', 0, 0.55, 0, 0.05, 0.3, 0.04); box('leg', 0, -0.55, 0, 0.05, 0.3, 0.04); box('leg', 0, 0.58, 0, 0.04, 0.04, 1.36); box('leg', 0, -0.58, 0, 0.04, 0.04, 1.36);
        box('white', 0, -0.62, 0, 2.6, 0.26, 0.36); for (let a = -1.1; a <= 1.11; a += 0.44) tuft(a, -0.62, 0.34, 0.42, 9);
      },
      sofa() {
        const m = one(['mustard', 'moss', 'gray']);
        for (const a of [-1, 1]) { box(m, a * 1.12, 0, 0.1, 0.74, 1.5, 0.32); box(m, a * 1.42, 0, 0.42, 0.16, 1.5, 0.38); for (const b of [-0.7, 0.7]) box(m, a * 1.08, b, 0.42, 0.6, 0.12, 0.16); box(one(['white', 'pink', 'mustard']), a * 1.24, 0.38 * a, 0.44, 0.12, 0.34, 0.3); }
        cyl('wood', 0, -0.1, 0.38, 0.4, 0.4, 0.04, 18); cyl('leg', 0, -0.1, 0, 0.04, 0.04, 0.38, 6); cyl('leg', 0, -0.1, 0, 0.22, 0.2, 0.02, 12);
        laptop(0.02, -0.02, 0.42, 1); battery(-0.2, -0.26, 0.42); potTree(0, 0.58, 1.2);
      },
      booth() {
        for (const a of [-1, 1]) {
          const f = a, u0 = a * 0.8; for (const b of [-0.74, 0.74]) box('felt', u0 + b, 0, 0, 0.07, 1.45, 1.38); box('felt', u0, -f * 0.7, 0, 1.5, 0.07, 1.38);
          box('wood', u0, -f * 0.36, 0.7, 1.4, 0.6, 0.04); laptop(u0, -f * 0.33, 0.74, f); chair(u0, f * 0.32, f, 'feltD');
          box('white', u0 + 0.5, -f * 0.5, 0.74, 0.12, 0.12, 0.1); tuft(u0 + 0.5, -f * 0.5, 0.83, 0.2, 7);
        }
      },
      present() {
        box('leg', -1.42, 0, 0, 0.45, 1.1, 0.05); box('leg', -1.46, 0, 0, 0.07, 0.3, 0.85); box('dark', -1.42, 0, 0.8, 0.07, 1.56, 0.92);
        put('slide', new THREE.PlaneGeometry(1.48, 0.83).translate(0, 0.415, 0), -1.38, 0, 0.845, Math.PI / 2);
        for (const [a, h] of [[-0.1, 0.4], [0.72, 0.56]]) { box('wood', a, 0, 0, 0.46, 1.4, h); for (const b of [-0.46, 0, 0.46]) box(one(['pink', 'gray', 'mustard']), a, b, h, 0.4, 0.4, 0.06); }
        box('white', 1.38, 0, 0, 0.32, 1.4, 0.5); for (const b of [-0.5, -0.17, 0.17, 0.5]) tuft(1.38, b, 0.48, 0.5, 11);
      },
      plant() {
        box('wood', 0, 0, 0, 3.0, 0.75, 0.42); box('soil', 0, 0, 0.4, 2.9, 0.65, 0.04);
        for (let a = -1.25; a <= 1.26; a += 0.42) tuft(a, (R() - .5) * .3, 0.42, 0.5 + R() * .2, 12);
        for (const a of [-0.95, 0.1, 1.0]) tree(a + (R() - .5) * .2, (R() - .5) * .15, 0.42, 1.35 + R() * .35);
      },
    };
  }

  function build(fn, grp) {
    const by = {}, leaf = { p: [], n: [], c: [] };
    for (const [p, q] of plan) if (p.f === fn) maker(p, q.seed, by, leaf)[q.kind]();
    flush(by, leaf, grp);
    for (const [r, L] of rooms) if (L[0].f === fn) { const m = carpet(fn, r, L); if (m) grp.add(m); }
  }
  function flush(by, leaf, grp) {
    for (const k in by) {
      const g = mergeGeometries(by[k], false); grp.add(new THREE.Mesh(g, MAT[k]));
      if (!NO_EDGE.has(k)) grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), LINE));
    }
    if (leaf.p.length) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(leaf.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(leaf.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(leaf.c, 3));
      const m = new THREE.Mesh(g, MAT.leaf); m.name = 'office_leaf'; grp.add(m);
    }
  }

  function carpet(fn, r, L) {
    const rm = FL[fn].roomMask; let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1;
    for (let i = 0; i < GH; i++) for (let j = 0; j < GW; j++) if (rm[i * GW + j] === r + 1) { if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
    if (i1 < 0) return null;
    const P = 8; i0 -= P; j0 -= P; i1 += P; j1 += P; const w = j1 - j0 + 1, h = i1 - i0 + 1;
    let a = new Uint8Array(w * h); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if (rm[(i + i0) * GW + j + j0] === r + 1) a[i * w + j] = 1;

    const step = (s, v) => { const o = s.slice(); for (let i = 1; i < h - 1; i++) for (let j = 1; j < w - 1; j++) { const k = i * w + j; if (s[k] !== v && (s[k - 1] === v || s[k + 1] === v || s[k - w] === v || s[k + w] === v)) o[k] = v; } return o; };
    for (let k = 0; k < 6; k++) a = step(a, 1); for (let k = 0; k < 5; k++) a = step(a, 0);

    { const out = new Uint8Array(w * h), st = [0]; out[0] = 1; while (st.length) { const k = st.pop(), j = k % w, i = (k - j) / w; for (const [di, dj] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const y = i + di, x = j + dj, q = y * w + x; if (y >= 0 && x >= 0 && y < h && x < w && !a[q] && !out[q]) { out[q] = 1; st.push(q); } } } for (let k = 0; k < w * h; k++) if (!out[k] && rm[(Math.floor(k / w) + i0) * GW + k % w + j0] === 0) a[k] = 1; }

    const av = new Float32Array(w * h); for (let i = 2; i < h - 2; i++) for (let j = 2; j < w - 2; j++) { let t = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) t += a[(i + y) * w + j + x]; av[i * w + j] = t / 25; }
    const inside = (fi, fj) => { const i = Math.floor(fi), j = Math.floor(fj), y = fi - i, x = fj - j; if (i < 0 || j < 0 || i >= h - 1 || j >= w - 1) return false; const k = i * w + j; return (av[k] * (1 - x) + av[k + 1] * x) * (1 - y) + (av[k + w] * (1 - x) + av[k + w + 1] * x) * y > 0.46; };
    const S_ = 4, cv = document.createElement('canvas'); cv.width = w * S_; cv.height = h * S_; const c = cv.getContext('2d'), px = S_ / RES;
    c.fillStyle = '#c3c1b8'; c.fillRect(0, 0, cv.width, cv.height);
    const X = (x) => (x - (G.x0 + j0 * RES)) * px, Y = (y) => cv.height - (y - (G.y0 + i0 * RES)) * px, o = L[0];
    c.save(); c.translate(X(o.x), Y(o.y)); c.rotate(-o.rot);
    const co = Math.cos(o.rot), si = Math.sin(o.rot), gu = CELL_U / 2 + 0.02, gv = CELL_V / 2 + 0.02;
    c.fillStyle = '#8fae57';
    for (const p of L) if (GREEN.has(plan.get(p).kind)) { const dx = p.x - o.x, dy = p.y - o.y, u = dx * co + dy * si, v = -dx * si + dy * co; c.fillRect((u - gu) * px, (-v - gv) * px, gu * 2 * px, gv * 2 * px); }

    const R = rng(r * 7 + 1), ext = Math.hypot(cv.width, cv.height), q = 0.5 * px;
    for (let x = -Math.ceil(ext / q); x * q < ext; x++) for (let y = -Math.ceil(ext / q); y * q < ext; y++) { const t = R(); c.fillStyle = t < .5 ? `rgba(40,60,20,${(t * .16).toFixed(3)})` : `rgba(255,255,240,${((t - .5) * .18).toFixed(3)})`; c.fillRect(x * q, y * q, q, q); }
    c.restore();
    const im = c.getImageData(0, 0, cv.width, cv.height);
    for (let i = 0; i < cv.height; i++) for (let j = 0; j < cv.width; j++) if (!inside(h - (i + 0.5) / S_ - 0.5, (j + 0.5) / S_ - 0.5)) im.data[(i * cv.width + j) * 4 + 3] = 0;
    c.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * RES, h * RES), toon('#ffffff', { map: t, alphaTest: 0.5 }));
    m.rotation.x = -Math.PI / 2; m.position.set(G.x0 + (j0 + w / 2) * RES, FL[fn].z + 0.036, -(G.y0 + (i0 + h / 2) * RES)); m.name = 'office_carpet';
    return m;
  }
  return { plan, rooms, has: (p) => plan.has(p), build, maker, flush, MAT, NO_EDGE, lit };
}
