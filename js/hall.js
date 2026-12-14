import * as THREE from 'three';

const ZONES = {"4F":[[79,66,85,86]],"5F":[[66,66,75.5,86]],"6F":[[57,66,66.5,86]],"7F":[[48,70,57,84]],"8F":[[39.5,70,48,86]],"9F":[[30.5,78,39,92]]};

const SKY = {};
const CEIL = {};

const FURN = {"4F":[["plant",84.4,67,0],["bench",84.4,72.5,0],["bench",84.4,79.5,0],["plant",84.4,85,0]],"5F":[["table",69,69,0],["table",73,69,0],["table",69,73.5,0],["table",73,73.5,0],["table",73,80,0],["plant",74.8,66.7,0],["plant",74.8,85.2,0]],"6F":[["counter",60,82,0.12],["counter",62.8,83.5,-0.1],["table",64,71,1.57],["table",64,67.5,0],["table",60.5,69.5,1.57],["table",61,76.5,0],["vend",57.7,72.5,0],["sink",57.7,78.5,0],["plant",65.8,85.3,0]],"7F":[["table",54,73,0],["table",53,80.5,0],["plant",56.3,70.7,0],["plant",56.3,83.3,0]],"8F":[["table",45,72.5,0],["table",44,83.5,0],["table",45.5,78,0],["plant",47.3,85.3,0]],"9F":[["table",36,81,0],["table",36,89,0],["plant",38.3,78.7,0],["plant",38.3,91.3,0]]};
const FOOT = { table: [2.5, 1.9], counter: [2.3, 1.2], vend: [0.85, 2.2], sink: [0.75, 1.9], bench: [0.55, 2.2], plant: [0.55, 0.55] };

const WINDOWS = {"5F":[[76,66,76,86]],"6F":[[66.5,66,66.5,86,9,11]],"7F":[[57.5,70,57.5,84]],"8F":[[48,70,48,86]],"9F":[[39,78,39,92,6,8]]};

const DECKS = {"6F":[[66.5,64.5,75.5,86],[66.5,86,75.5,144.5]],"9F":[[39,70,47.5,102],[44.5,102,47.5,112],[39.5,112,47.5,145]]};
const PASS = {"6F":[[65.5,75,68,77],[67,85,75,87.5]],"9F":[[38,84,40.5,86],[45,101,47,103],[45,111,47,113]]};

const CUTS = [["9F",102,45,47],["9F",112,45,47]];

export const HALL_ROOMS = new Set();
const within = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];

export function prepareHall({ D, FL, G }) {
  const R = G.res, W = G.w, cell = (x, y) => Math.floor((y - G.y0) / R) * W + Math.floor((x - G.x0) / R);
  const each = (r, fn) => { for (let y = G.y0 + (Math.floor((r[1] - G.y0) / R) + .5) * R; y <= r[3]; y += R) for (let x = G.x0 + (Math.floor((r[0] - G.x0) / R) + .5) * R; x <= r[2]; x += R) if (within(x, y, r)) fn(x, y, cell(x, y)); };
  for (const [f, y, x0, x1] of CUTS) for (const p of D.planters.slice()) {
    if (p[0] !== f || Math.abs(p[1][1] - y) > .05 || Math.abs(p[2][1] - y) > .05) continue;
    const a = Math.min(p[1][0], p[2][0]), b = Math.max(p[1][0], p[2][0]); if (a > x0 + .1 && b < x1 - .1 || b < x0 || a > x1) continue;
    const up = p[2][0] > p[1][0], q = p.slice(); D.planters.splice(D.planters.indexOf(p), 1);
    for (const [s, e] of [[a, x0], [x1, b]]) if (e - s > 0.8) { const n = q.slice(); n[1] = [up ? s : e, y]; n[2] = [up ? e : s, y]; D.planters.push(n); }
  }
  for (const f in ZONES) {
    const walk = FL[f].walkMask, room = FL[f].roomMask, add = (n, k, r) => { D.rooms.push({ n, k, f, c: [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] }); HALL_ROOMS.add(D.rooms.length - 1); return D.rooms.length; };
    if (DECKS[f]) {
      const id = add('並木側のテラス', 'terrace', DECKS[f][1]);
      for (const r of DECKS[f]) each([r[0] + .4, r[1] + .4, r[2] - .4, r[3] - .4], (x, y, k) => { walk[k] = 1; room[k] = id; });
      for (const r of PASS[f]) each(r, (x, y, k) => { walk[k] = 1; room[k] = id; });
      const decks = []; for (const r of DECKS[f]) each(r, (x, y, k) => decks.push(k));

      for (const [ax, ay, bx, by] of FL[f].rails) { const L = Math.hypot(bx - ax, by - ay); for (let t = 0; t <= L; t += R / 2) { const x = ax + (bx - ax) * t / L, y = ay + (by - ay) * t / L; for (const r of DECKS[f]) if (within(x, y, r)) each([x - .3, y - .3, x + .3, y + .3], (a, b, k) => { if (room[k] === id) walk[k] = 0; }); } }
      const seen = new Set(), q = []; for (const r of PASS[f].slice(0, 1)) each(r, (x, y, k) => { if (walk[k]) { seen.add(k); q.push(k); } });
      while (q.length) { const k = q.pop(); for (const n of [k - 1, k + 1, k - W, k + W]) if (walk[n] && room[n] === id && !seen.has(n)) { seen.add(n); q.push(n); } }
      for (const k of decks) if (room[k] === id && !seen.has(k)) { walk[k] = 0; room[k] = 0; }
    }
    for (const [t, x, y, rot] of FURN[f]) {
      const [w, d] = FOOT[t], c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)), hx = (w * c + d * s) / 2 + .28, hy = (w * s + d * c) / 2 + .28;
      each([x - hx, y - hy, x + hx, y + hy], (a, b, k) => { walk[k] = 0; });
    }
    const id = add('天窓の広間', 'lounge', ZONES[f][0]);
    for (const r of ZONES[f]) each(r, (x, y, k) => { room[k] = walk[k] ? id : 0; });
  }
}

export function createHall({ FL, OFFICE, toon, canvasTex, isLow }) {
  const { MAT, NO_EDGE, lit, maker, flush } = OFFICE;
  const vend = canvasTex(128, 200, (c, w, h) => { c.fillStyle = '#e9edf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfe6f2'; c.fillRect(10, 12, w - 20, 104); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { c.fillStyle = ['#c8372d', '#2f7d4d', '#2b5fa8', '#e0a52c', '#6b3f2a', '#f7f7f4'][(i * 5 + r * 2) % 6]; c.fillRect(16 + i * 17, 20 + r * 32, 11, 22); } c.fillStyle = '#30343a'; c.fillRect(14, 156, w - 28, 24); c.fillStyle = '#3cc46a'; c.fillRect(w - 34, 126, 18, 12); });
  Object.assign(MAT, { hVend: lit(vend, .45), hStone: toon('#4b4742', { flatShading: true }), hTop: toon('#d9b184'), hSeat: toon('#c49a6a'), hFrame: toon('#eef0ef'), hPane: new THREE.MeshBasicMaterial({ color: '#cfeaf5', transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }) });
  for (const k of ['hVend', 'hPane', 'hStone']) NO_EDGE.add(k);

  const K = isLow ? 32 : 56; let tf, tc;
  const floorTex = () => tf ||= (() => { const t = canvasTex(8 * K, 8 * K, (c, w, h) => {
    let s = 17; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, bw = w / 48;
    for (let i = 0; i < 48; i++) { let y = -r() * h * .3; while (y < h) { const L = (1.1 + r() * 1.5) * K, q = r(); c.fillStyle = q < .2 ? '#a87d52' : q < .5 ? '#c39a6c' : q < .85 ? '#b68c5f' : '#d3ae82'; c.fillRect(i * bw, y, bw, L); c.fillStyle = 'rgba(60,35,15,.35)'; c.fillRect(i * bw, y, bw, 1.5); y += L; } c.fillStyle = 'rgba(60,35,15,.28)'; c.fillRect(i * bw, 0, 1.2, h); }
    c.fillStyle = 'rgba(255,246,220,.2)'; for (let a = -1; a < 5; a++) for (let b = -1; b < 5; b++) { c.beginPath(); const x = a * w / 4 + b * w / 4 * .0, y = b * h / 4; c.moveTo(x + w * .03, y); c.lineTo(x + w * .2, y); c.lineTo(x + w * .25, y + h * .17); c.lineTo(x + w * .08, y + h * .17); c.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();

  const skyTex = () => tc ||= (() => { const t = canvasTex(8 * K, 8 * K, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(215,238,250,.22)'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const x = i * w / 8; c.fillStyle = '#f4f5f3'; c.fillRect(x, 0, w * .022, h); c.fillStyle = '#c9cdcd'; c.fillRect(x + w * .022, 0, w * .006, h); }
    for (let j = 0; j < 4; j++) { const y = j * h / 4; c.fillStyle = '#fbfbf9'; c.fillRect(0, y, w, h * .04); c.fillStyle = '#bfc4c5'; c.fillRect(0, y + h * .04, w, h * .01); }
    c.strokeStyle = 'rgba(244,245,243,.9)'; c.lineWidth = w * .008; for (let j = 0; j < 4; j += 2) { c.beginPath(); c.moveTo(0, j * h / 4); c.lineTo(w, (j + 2) * h / 4); c.moveTo(w, j * h / 4); c.lineTo(0, (j + 2) * h / 4); c.stroke(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();

  function build(fn, grp) {
    if (!ZONES[fn]) return;
    const z = FL[fn].z, by = {}, leaf = { p: [], n: [], c: [] };
    const kit = (x, y, rot, seed) => maker({ x, y, z, rot }, seed, by, leaf).kit;
    FURN[fn].forEach(([t, x, y, rot], i) => {
      const { box, cyl, potTree, put, R, laptop } = kit(x, y, rot, 900 + i * 31);
      const chair = (a, f) => { for (const u of [-1, 1]) for (const v of [-1, 1]) box('black', a + u * .19, f * .68 + v * .18, 0, .025, .025, v === f ? .8 : .43); box('hSeat', a, f * .68, .43, .44, .42, .035); box('hSeat', a, f * .87, .62, .42, .03, .2); };
      if (t === 'table') {
        const g = new THREE.CylinderGeometry(.42, .42, .04, 14); g.scale(2.5, 1, 1.0); put('hTop', g, 0, 0, .73);
        cyl('white', 0, 0, .05, .05, .05, .67, 10); cyl('white', 0, 0, 0, .34, .36, .05, 14);
        for (const f of [-1, 1]) for (const a of [-.5, .5]) chair(a, f);
        if (i % 2) cyl('white', .3, .1, .75, .04, .035, .08, 8); if (i % 3 === 0 && laptop) laptop(-.35, 0, .75, 0);
      } else if (t === 'counter') {
        const s = new THREE.CylinderGeometry(1.18, .86, .92, 6, 1); s.rotateY(.3); s.scale(1, 1, .5); put('hStone', s.toNonIndexed(), 0, 0, .46); const q = new THREE.CylinderGeometry(1.2, 1.2, .05, 6); q.rotateY(.3); q.scale(1, 1, .5); put('dark', q, 0, 0, .94);
      } else if (t === 'vend') {
        for (const a of [-.55, .55]) { box('white', 0, a, 0, .74, 1.0, 1.83); put('hVend', new THREE.PlaneGeometry(.94, 1.5).translate(0, .75, 0), .376, a, .2, Math.PI / 2); }
      } else if (t === 'sink') {
        box('white', 0, 0, 0, .65, 1.8, .82); box('leg', 0, 0, .82, .7, 1.85, .04); box('dark', .03, .3, .85, .4, .6, .015); cyl('leg', -.2, .3, .86, .018, .018, .28, 8); box('leg', -.1, .3, 1.12, .2, .03, .03); box('hFrame', -.28, 0, 1.45, .3, 1.8, .55);
      } else if (t === 'bench') { box('hTop', 0, 0, .38, .5, 2.1, .06); for (const a of [-.8, .8]) box('white', 0, a, 0, .42, .06, .38); }
      else potTree(0, 0, 1.7 + R() * .5);
    });

    const { box } = kit(0, 0, 0, 1);
    for (const [x0, y0, x1, y1, g0 = -1, g1 = -1] of WINDOWS[fn] || []) {
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, seg = (m, a, b, zz, t, h) => { if (b - a > .05) box(m, x0 + ux * (a + b) / 2, y0 + uy * (a + b) / 2, zz, Math.abs(ux) * (b - a) + Math.abs(uy) * t, Math.abs(uy) * (b - a) + Math.abs(ux) * t, h); };
      const runs = g0 < 0 ? [[0, L]] : [[0, g0], [g1, L]]; seg('hFrame', 0, L, 2.86, .1, .12);
      for (const [a, b] of runs) { seg('hFrame', a, b, 0, .1, .08); seg('hPane', a, b, .08, .02, 2.78); const n = Math.max(1, Math.round((b - a) / 1.35)); for (let k = 0; k <= n; k++) { const q = a + (b - a) * k / n; seg('hFrame', q - .04, q + .04, 0, .12, 2.9); } }
    }
    flush(by, leaf, grp);

    const X = ZONES[fn].map(r => [r[0], r[2]]), xa = Math.min(...X.map(q => q[0])), xb = Math.max(...X.map(q => q[1])), hz = x => 3.25 + (xb - x) / Math.max(6, xb - xa) * (CEIL[fn] ? .35 : 1.7);
    for (const [x0, y0, x1, y1] of ZONES[fn]) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, z + .036, -y0, x1, z + .036, -y0, x1, z + .036, -y1, x0, z + .036, -y1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([x0, y0, x1, y0, x1, y1, x0, y1].map(v => v / 8), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
      const fl = new THREE.Mesh(g, toon('#ffffff', { map: floorTex() })); fl.receiveShadow = true; fl.name = 'hall_floor'; grp.add(fl);
    }
    const quad = (r, h0, h1, rep) => { const [x0, y0, x1, y1] = r, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, h0, -y0, x1, h1, -y0, x1, h1, -y1, x0, h0, -y1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([x0, y0, x1, y0, x1, y1, x0, y1].map(v => v / rep), 2)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); return g; };
    for (const r of CEIL[fn] || []) { const h = z + 3.02, m = new THREE.Mesh(quad(r, h, h, 8), new THREE.MeshBasicMaterial({ color: '#e4e2da' })); m.name = 'hall_ceil'; grp.add(m); }
    for (const r of SKY[fn] || ZONES[fn]) {
      const [x0, , x1] = r;
      for (const [dz, rep] of [[0, 8], [.5, 8]]) { const m = new THREE.Mesh(quad(r, z + hz(x0) + dz, z + hz(x1) + dz, rep), new THREE.MeshBasicMaterial({ map: skyTex(), transparent: true, depthWrite: false })); m.renderOrder = dz ? 1 : 2; m.name = 'hall_sky'; grp.add(m); }
    }
  }
  return { build };
}
