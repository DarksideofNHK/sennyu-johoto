import * as THREE from 'three';

const IS_LOW = matchMedia('(pointer:coarse)').matches;

export let CAFE_ROOM = -1;
let OX = 0, OY = 0;
const FN = '2F';
const POLY = [[0.5, 40.5], [19, 40.5], [19, 8], [0.5, 8]];
const COLS = [], COL = 0.8;
const BOXES = [25.2, 27.85, 30.5, 33.15, 35.8, 38.45];
const ROWS_E = [26.3, 28.8, 31.3, 33.8, 36.3], ROWS_W = [23.2, 25.7, 28.2];
const HIGH = [33.6, 36.2];

const BLOCK = [
  [17.9, 31.85, 2.2, 13.6],
  ...ROWS_E.map(y => [14.4, y, 2.4, 1.6]), ...ROWS_W.map(y => [6.3, y, 2.4, 1.6]),
  [10.6, 25.4, 1.5, 7.9],
  [10.9, 31.5, 0.9, 2.5],
  [10.9, 36, 0.45, 5.2], ...HIGH.map(y => [8.3, y, 2.2, 1.7]),
  [1.4, 26.2, 1.3, 8.2],
  [7.5, 40.1, 3.2, 0.9],
  [18.2, 12.8, 1.6, 8.2], [8.8, 12.4, 1.7, 6.6],
  [16.3, 9, 0.6, 0.6], [9, 16.4, 0.7, 0.5],
  [1.15, 36.6, 0.8, 5.0],
];
const STAFF = [[12.6, 12.2], [5.2, 29.9], [12.5, 32.6], [2.9, 23.6]];

const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const edgeDist = (x, y) => { let m = 1e9; for (let i = 0; i < POLY.length; i++) { const [ax, ay] = POLY[i], [bx, by] = POLY[(i + 1) % POLY.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; };

export function prepareCafe({ D, FL, G: G0 }) {
  CAFE_ROOM = D.rooms.findIndex(r => r.cafe); [OX, OY] = D.rooms[CAFE_ROOM].cafe;
  const G = { ...G0, x0: G0.x0 - OX, y0: G0.y0 - OY };
  const R = G.res, W = G.w, walk = FL[FN].walkMask, room = FL[FN].roomMask, BODY = 0.3;
  const near = (x, y, q) => Math.hypot(Math.max(0, Math.abs(x - q[0]) - q[2] / 2), Math.max(0, Math.abs(y - q[1]) - q[3] / 2)) < BODY;
  const all = BLOCK.concat(COLS.map(([x, y]) => [x, y, COL, COL])), cells = [];
  const j0 = Math.floor((0.7 - G.x0) / R), j1 = Math.ceil((19 - G.x0) / R), i0 = Math.floor((8.2 - G.y0) / R), i1 = Math.ceil((40.6 - G.y0) / R);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const x = G.x0 + (j + 0.5) * R, y = G.y0 + (i + 0.5) * R, k = i * W + j; if (!inPoly(x, y, POLY)) continue;
    if (edgeDist(x, y) > 0.36) walk[k] = 1;
    if (all.some(q => near(x, y, q))) walk[k] = 0;
    cells.push(k);
  }

  const own = new Set(cells), ok = new Set(), st = cells.filter(k => walk[k] && [1, -1, W, -W].some(d => !own.has(k + d) && walk[k + d]));
  st.forEach(k => ok.add(k)); while (st.length) { const k = st.pop(); for (const d of [1, -1, W, -W]) { const q = k + d; if (own.has(q) && walk[q] && !ok.has(q)) { ok.add(q); st.push(q); } } }
  for (const k of cells) { if (!ok.has(k)) walk[k] = 0; room[k] = walk[k] ? CAFE_ROOM + 1 : 0; }
  let n = 0;
  for (const p of D.props) if (p.f === FN && inPoly(p.x - OX, p.y - OY, POLY)) { if (p.t === 'island') p.t = 'removed'; else if (p.t === 'staff') { const q = STAFF[n++ % STAFF.length]; p.x = q[0] + OX; p.y = q[1] + OY; } }
  D.rooms[CAFE_ROOM].n = '食堂';
}

export function createCafe({ FL, OFFICE, toon, canvasTex }) {
  const { MAT, NO_EDGE, lit, maker, flush } = OFFICE;
  const sign = (bg, l1, l2) => canvasTex(256, 128, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 40px "M PLUS 1p",sans-serif'; c.fillText(l1, w / 2, l2 ? 58 : 78); if (l2) { c.font = '700 26px "M PLUS 1p",sans-serif'; c.fillText(l2, w / 2, 100); } });
  const tv = canvasTex(160, 90, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a7cc4'); g.addColorStop(1, '#12315a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c9a8'; c.beginPath(); c.arc(52, 40, 15, 0, 7); c.fill(); c.fillStyle = '#22304a'; c.fillRect(30, 55, 44, 35); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(10, 68, 140, 15); c.fillStyle = '#c8372d'; c.fillRect(96, 14, 52, 34); });
  const menu = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#26221e'; c.fillRect(0, 0, w, h); c.font = '900 26px "M PLUS 1p",sans-serif'; c.textAlign = 'center'; ['日替わり', 'カレー', '麺', '小鉢'].forEach((t, i) => { c.fillStyle = '#f6e7c4'; c.fillText(t, 76 + i * 120, 42); c.fillStyle = ['#d98a3d', '#b5772b', '#e0cfa0', '#6fa35a'][i]; c.fillRect(44 + i * 120, 58, 68, 20); }); });
  Object.assign(MAT, {
    oak: toon('#c99b64'), black: toon('#24262b'), bench: toon('#b9bab6'), brown: toon('#8a4f2e'), cloth: toon('#f6f5f1'), steel: toon('#c3c8cc'), greige: toon('#c9c0ae'), bluegray: toon('#aab6c2'), counter: toon('#8d9196'), tray: toon('#6b3f2a'),
    tvs: lit(tv, 0.6), menu: lit(menu, 0.5), sgnG: lit(sign('#1f7a4d', '車いす優先席'), 0.2), sgnR: lit(sign('#c8372d', '食器返却口', 'こちらへ'), 0.25),
    glow: new THREE.MeshBasicMaterial({ color: '#ffd98a' }), lite: new THREE.MeshBasicMaterial({ color: '#ffffff' }), win: new THREE.MeshBasicMaterial({ color: '#e6eef0' }),
  });
  for (const k of ['tvs', 'menu', 'sgnG', 'sgnR', 'glow', 'lite', 'win']) NO_EDGE.add(k);

  function build(fn, grp) {
    if (fn !== FN) return;
    const z = FL[FN].z, by = {}, leaf = { p: [], n: [], c: [] };
    const { R, put, box, cyl, tuft, potTree, one } = maker({ x: OX, y: OY, z, rot: 0 }, 4649, by, leaf).kit;
    const plane = (m, w, h, x, y, zz, rot) => put(m, new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), x, y, zz, rot);
    const E = Math.PI / 2, WW = -Math.PI / 2, NN = Math.PI;
    const hedge = (x, y, w, d, zz, size = 0.42) => { const n = Math.max(1, Math.round(Math.max(w, d) / 0.34)); for (let k = 0; k < n; k++) { const q = (k + .5) / n - .5; tuft(x + (w > d ? q * w : 0), y + (w > d ? 0 : q * d), zz, size * (0.85 + R() * .4), 9); } };

    const cafeChair = (x, y, face) => {
      cyl('brown', x, y, 0.43, 0.2, 0.2, 0.035, 12); for (const a of [-1, 1]) for (const b of [-1, 1]) box('white', x + a * 0.16, y + b * 0.15, 0, 0.03, 0.03, b === face ? 0.62 : 0.43);
      put('white', new THREE.TorusGeometry(0.175, 0.018, 5, 10, Math.PI), x, y + face * 0.17, 0.62); box('brown', x, y + face * 0.17, 0.6, 0.31, 0.025, 0.15);
    };
    const shell = (x, y, dx, dy, m) => { for (const a of [-1, 1]) for (const b of [-1, 1]) box(m, x + a * 0.17, y + b * 0.17, 0, 0.03, 0.03, 0.43); box(m, x, y, 0.43, 0.42, 0.42, 0.035); box(m, x + dx * 0.2, y + dy * 0.2, 0.46, dx ? 0.035 : 0.4, dx ? 0.4 : 0.035, 0.36); };
    const stool = (x, y) => { cyl('black', x, y, 0.7, 0.17, 0.17, 0.05, 10); for (const a of [-1, 1]) for (const b of [-1, 1]) box('black', x + a * 0.13, y + b * 0.13, 0, 0.022, 0.022, 0.7); box('black', x, y, 0.25, 0.28, 0.28, 0.02); };
    const tray = (x, y, zz) => { box('tray', x, y, zz, 0.36, 0.26, 0.015); cyl('white', x - 0.08, y + 0.02, zz + 0.015, 0.05, 0.075, 0.05, 10); cyl('black', x + 0.09, y, zz + 0.015, 0.045, 0.065, 0.05, 10); };

    for (const [X, L] of [[14.4, ROWS_E], [6.3, ROWS_W]]) for (const y of L) {
      box('cloth', X, y, 0.7, 2.4, 0.78, 0.045); for (const a of [-0.95, 0.95]) { box('black', X + a, y, 0.04, 0.08, 0.08, 0.66); box('black', X + a, y, 0, 0.08, 0.62, 0.04); }
      for (const a of [-0.78, 0, 0.78]) for (const f of [-1, 1]) { cafeChair(X + a, y + f * 0.56, f); if (R() < 0.22) tray(X + a, y + f * 0.2, 0.745); }
    }

    BOXES.forEach((y, i) => {
      box('oak', 17.9, y, 0, 2.2, 0.36, 1.22); hedge(17.9, y, 2.0, 0.2, 1.2, 0.46);
      if (i === BOXES.length - 1) return; const y1 = BOXES[i + 1], c = (y + y1) / 2;
      for (const f of [-1, 1]) { const b = f < 0 ? y + 0.18 : y1 - 0.18; box('oak', 18, b - f * 0.27, 0, 1.95, 0.54, 0.2); box('bench', 18, b - f * 0.27, 0.2, 1.95, 0.54, 0.24); box('bench', 18, b - f * 0.07, 0.44, 1.95, 0.14, 0.4); }
      box('wood', 17.85, c, 0.69, 1.9, 0.72, 0.045); box('black', 17.85, c, 0.04, 0.09, 0.09, 0.65); box('black', 17.85, c, 0, 0.6, 0.5, 0.04); if (i % 2) tray(17.5, c - 0.18, 0.735);
    });

    box('black', 18.9, 31.85, 0, 0.06, 14.2, 2.2); box('black', 18.9, 31.85, 2.78, 0.06, 14.2, 0.2);
    for (let y = 25.2; y < 38.4; y += 2.36) { plane('win', 2.2, 0.56, 18.87, y + 1.18, 2.21, WW); box('black', 18.88, y, 2.2, 0.08, 0.1, 0.6); }

    box('oak', 11.1, 25.4, 0, 0.42, 7.9, 1.24); hedge(11.1, 25.4, 0.25, 7.7, 1.22, 0.58);
    for (let k = 0; k < 3; k++) { const y = 22.75 + k * 2.62; box('cloth', 10.57, y, 0.7, 0.6, 2.5, 0.04); for (const a of [-1, 1]) { box('black', 10.6, y + a * 1.05, 0.04, 0.08, 0.08, 0.66); box('black', 10.55, y + a * 1.05, 0, 0.5, 0.08, 0.04); } for (const [a, m] of [[-0.8, 'greige'], [0, 'white'], [0.8, 'bluegray']]) shell(10.05, y + a, -1, 0, m); plane('sgnG', 0.56, 0.28, 10.875, y, 0.9, WW); }

    box('steel', 10.9, 29.8, 0, 0.98, 0.98, 3.0); box('oak', 10.9, 30.3, 0, 1.0, 0.05, 3.0); box('oak', 11.4, 29.8, 0, 0.05, 1.0, 3.0); box('dark', 11.45, 29.8, 1.35, 0.06, 0.86, 1.45); box('dark', 10.9, 30.35, 1.35, 0.86, 0.06, 1.45);

    box('counter', 10.9, 31.55, 0, 0.85, 2.4, 0.82); box('steel', 10.9, 31.55, 0.82, 0.9, 2.45, 0.04); box('white', 10.85, 30.75, 0.86, 0.5, 0.42, 0.62); box('dark', 11.11, 30.75, 0.95, 0.02, 0.26, 0.26); box('white', 10.9, 31.7, 0.86, 0.6, 0.8, 0.14);
    for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) cyl('cloth', 10.9 + a * 0.15, 31.7 + b * 0.14, 1, 0.04, 0.055, 0.16, 8);

    for (let k = 0; k < 5; k++) { const y = 33.92 + k * 1.04; box('black', 10.9, y, 0.1, 0.34, 1.0, 1.32); for (const a of [-1, 1]) cyl('dark', 10.9 + a * 0.12, y, 0, 0.05, 0.05, 0.1, 8); hedge(10.9, y, 0.2, 0.95, 1.4, 0.38); }
    box('black', 10.9, 38.55, 0.1, 0.4, 0.12, 1.9);

    for (const y of HIGH) { box('cloth', 8.3, y, 1.0, 2.2, 0.7, 0.045); for (const a of [-1, 1]) box('steel', 8.3 + a * 0.98, y, 0, 0.06, 0.56, 1.0); box('panel', 8.3, y, 1.05, 2.1, 0.03, 0.4); for (const a of [-0.75, 0, 0.75]) for (const f of [-1, 1]) stool(8.3 + a, y + f * 0.6); }

    box('counter', 1.45, 26.2, 0, 1.0, 8.1, 0.85); box('steel', 1.5, 26.2, 0.85, 1.1, 8.15, 0.04); box('steel', 2.1, 26.2, 0.72, 0.3, 8.1, 0.03); box('panel', 1.75, 26.2, 0.89, 0.03, 7.9, 0.45); box('steel', 1.78, 26.2, 1.34, 0.16, 7.95, 0.03);
    for (let y = 22.8; y < 30; y += 0.8) { box('dark', 1.35, y, 0.89, 0.45, 0.6, 0.03); cyl(one(['mustard', 'moss', 'brown', 'pink']), 1.35, y, 0.91, 0.17, 0.2, 0.06, 12); }
    box('black', 0.86, 26.2, 1.75, 0.08, 7.0, 0.95); plane('menu', 3.3, 0.62, 0.92, 24.5, 1.92, E); plane('menu', 3.3, 0.62, 0.92, 27.9, 1.92, E);

    box('counter', 7.5, 40.15, 0, 3.1, 0.75, 0.85); box('steel', 7.5, 40.15, 0.85, 3.15, 0.8, 0.04); box('black', 7.5, 40.48, 0.9, 2.9, 0.05, 0.6); plane('sgnR', 1.1, 0.55, 7.5, 40.4, 1.7, 0);
    for (const a of [-1, -0.45, 0.4]) tray(7.5 + a, 40.1, 0.89);

    for (const y of [34.9, 36.6, 38.3]) { box('dark', 0.84, y, 1.75, 0.07, 1.22, 0.72); plane('tvs', 1.14, 0.64, 0.885, y, 1.79, E); box('cloth', 1.15, y, 0, 0.62, 1.6, 0.74); }

    box('black', 18.9, 13, 0, 0.06, 9.4, 2.95); box('black', 16.2, 8.3, 0, 5.4, 0.06, 2.95); box('black', 9.7, 8.3, 0, 3.4, 0.06, 2.95); box('black', 8, 12.4, 0, 0.06, 8.3, 2.95);
    for (const [X, f, y0, y1, n] of [[18.55, -1, 8.8, 16.8, 5], [8.33, 1, 9.2, 15.6, 4]]) {
      const c = (y0 + y1) / 2, L = y1 - y0; box('bench', X, c, 0.12, 0.6, L, 0.3); box('bench', X - f * 0.24, c, 0.42, 0.14, L, 0.42); box('black', X, c, 0, 0.5, L - 0.1, 0.12);
      for (let k = 0; k < n; k++) { const y = y0 + (k + .5) * L / n, x = X + f * 0.62; box('wood', x, y, 0.69, 0.62, 0.72, 0.04); cyl('black', x, y, 0, 0.03, 0.03, 0.7, 6); cyl('black', x, y, 0, 0.22, 0.2, 0.03, 10); shell(x + f * 0.42, y, f, 0, 'black'); cyl('black', x, y, 2.0, 0.24, 0.1, 0.16, 14); cyl('glow', x, y, 1.985, 0.2, 0.2, 0.02, 14); box('black', x, y, 2.16, 0.015, 0.015, 0.86); }
    }
    potTree(16.3, 9, 1.7); potTree(9, 16.4, 1.5);
    flush(by, leaf, grp);

    const sh = () => new THREE.ShapeGeometry(new THREE.Shape(POLY.map(([x, y]) => new THREE.Vector2(x, y))));
    const uv = (g) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - 0.7) / 18.3, (p.getY(i) - 8.2) / 32.4); return g; };
    const floor = new THREE.Mesh(uv(sh()), toon('#ffffff', { map: TEX_FLOOR() })); floor.rotation.x = -Math.PI / 2; floor.position.set(OX, z + 0.036, -OY); floor.name = 'cafe_floor'; grp.add(floor);
    const g = uv(sh()); { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    const ceil = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TEX_CEIL() })); ceil.rotation.x = -Math.PI / 2; ceil.position.set(OX, z + 3.0, -OY); ceil.name = 'cafe_ceiling'; grp.add(ceil);
  }

  const K = IS_LOW ? 28 : 52, CW = Math.round(18.3 * K), CH = Math.round(32.4 * K);
  let tf, tc;
  const TEX_FLOOR = () => tf ||= canvasTex(CW, CH, (c, w, h) => {
    c.fillStyle = '#b4b4b0'; c.fillRect(0, 0, w, h); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const q = K / 28; for (let k = 0; k < 5200; k++) { const a = (4 + r() * 20) * q, b = (2 + r() * 7) * q; c.fillStyle = r() < .5 ? `rgba(255,255,255,${(r() * .1).toFixed(3)})` : `rgba(70,70,74,${(r() * .075).toFixed(3)})`; c.beginPath(); c.ellipse(r() * w, r() * h, a, b, r() * 3.14, 0, 7); c.fill(); }
  });
  const TEX_CEIL = () => tc ||= canvasTex(CW, CH, (c, w, h) => {
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const P = 3.6 * K, H = 2.7 * K;
    c.fillStyle = '#b98a57'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${r() < .6 ? '95,60,30' : '230,190,140'},${(r() * .07).toFixed(3)})`; c.fillRect(r() * w, r() * h, 1 + r() * 1.5, (0.8 + r() * 2.5) * K); }
    const tri = (m, a, b, d) => { c.fillStyle = m; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.fill(); };

    for (let i = 0; i * P < w + P; i++) for (let j = 0; j * H < h + H; j++) {
      const x = i * P, y = j * H + (i % 2) * H / 2, q = r(), m = q < .3 ? '#3a3b3f' : q < .58 ? '#a9adb0' : null; if (!m) continue;
      const f = r() < .5 ? 1 : -1; tri(m, [x, y], [x + f * P * .62, y - H * .5], [x + f * P * .78, y + H * .42]); if (r() < .6) tri(m === '#3a3b3f' ? '#a9adb0' : '#3a3b3f', [x, y], [x - f * P * .5, y + H * .5], [x - f * P * .66, y - H * .2]);
    }
    c.strokeStyle = 'rgba(40,24,12,.75)'; c.lineWidth = K / 22;
    for (let k = -h; k < w + h; k += P) for (const f of [1, -1]) { c.beginPath(); c.moveTo(k, f > 0 ? 0 : h); c.lineTo(k + h * 1.33 * .75, f > 0 ? h : 0); c.stroke(); }
    for (let x = P / 2; x < w; x += P) { c.fillStyle = '#2c2d31'; c.fillRect(x - K * .24, 0, K * .48, h); c.fillStyle = '#ffffff'; c.fillRect(x - K * .09, 0, K * .18, h); }

    c.fillStyle = '#25262a'; c.fillRect(0, h - 9.0 * K, w, 9.0 * K); c.fillStyle = '#ffcf7a'; c.fillRect(0, h - 9.4 * K, w, 0.4 * K);
  });
  return { build };
}
