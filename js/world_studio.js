import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const LAND = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 64], [-56, 52], [-70, 43], [-81, 26], [-97, 26], [-90, 15], [-78, 8], [-106, 22], [-124, 40], [-130, 55]],
  [[-50, 60], [-22, 70], [-30, 82], [-60, 78]],
  [[-80, 8], [-60, 10], [-35, -7], [-48, -26], [-66, -50], [-74, -50], [-71, -18]],
  [[-17, 15], [-6, 35], [11, 37], [32, 31], [51, 11], [40, -15], [32, -29], [18, -34], [9, 4]],
  [[-9, 37], [-5, 48], [8, 54], [12, 66], [28, 71], [60, 69], [100, 77], [140, 72], [178, 67], [160, 58], [140, 54], [128, 40], [121, 30], [108, 20], [105, 9], [98, 16], [88, 22], [78, 8], [70, 22], [57, 26], [44, 13], [35, 32], [26, 38], [14, 41]],
  [[114, -22], [131, -12], [142, -11], [153, -27], [147, -38], [131, -32], [116, -34]],
  [[130, 32], [136, 34], [141, 36], [145, 44], [140, 43], [137, 37]], [[-5, 50], [1, 52], [-3, 58], [-6, 56]], [[96, 5], [106, -6], [116, -8], [118, 4], [108, 1]], [[44, -14], [50, -16], [46, -25]],
];
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

export function drawWorldWall(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, 0); [[0, '#2a2f86'], [.22, '#1d3fa6'], [.5, '#232a7a'], [.75, '#1f58c4'], [1, '#2f8fe0']].forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(10,8,40,.45)'); v.addColorStop(.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,200,255,.35)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(150,205,255,.85)'; const st = h / 46;
  for (let y = st; y < h; y += st) for (let x = st; x < w; x += st) { const lon = -175 + x / w * 350, lat = 82 - y / h * 140; if (LAND.some(P => inPoly(lon, lat, P))) { c.beginPath(); c.arc(x, y, st * .34, 0, 7); c.fill(); } }

  const band = (x, bw, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x + h * .22, 0); c.lineTo(x + h * .22 + bw, 0); c.lineTo(x + bw, h); c.lineTo(x, h); c.fill(); };
  for (const [x, bw, f] of [[.13, .035, 'rgba(120,190,210,.35)'], [.17, .02, 'rgba(20,60,90,.45)'], [.36, .05, 'rgba(225,236,246,.8)'], [.415, .03, 'rgba(60,140,160,.55)'], [.45, .06, 'rgba(120,180,255,.28)'], [.62, .04, 'rgba(20,40,110,.5)'], [.67, .05, 'rgba(130,200,255,.3)'], [.86, .05, 'rgba(225,240,255,.35)']]) band(x * w, bw * w, f);
  c.shadowColor = '#bfe9ff'; c.shadowBlur = h * .04; for (const x of [.205, .345, .56, .80]) band(x * w, w * .0035, '#ffffff'); c.shadowBlur = 0;
}

export function createWorldStudio(X) {
  const { V, toon, meshOf, rectGeo, canvasTex, liveCanvas, staffSprite, door, mkWalk, kageTex, kageTexP, ONAIR, RTS, studioCams, crane, hot, renderRT, isLow } = X;
  const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
  const W = 24, Dp = 18, C = [12, 8.5], RX = 10.3, RY = 8.5, rad = d => d * Math.PI / 180;
  const at = (d, k = 0) => [C[0] + Math.cos(rad(d)) * (RX - k), C[1] + Math.sin(rad(d)) * (RY - k)];

  function band(a0, a1, z0, z1, k0 = 0, k1 = k0, n = 40) {
    const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const d = a0 + (a1 - a0) * i / n, A = at(d, k0), B = at(d, k1); p.push(A[0], z0, -A[1], B[0], z1, -B[1]); uv.push(i / n, 0, i / n, 1); if (i < n) { const q = i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const DC = [12, 13.6];

  function ring(r0, r1, a0, a1, z, h, seg = 40) {
    const s = new THREE.Shape(); s.absarc(0, 0, r1, rad(a0), rad(a1), false); s.absarc(0, 0, r0, rad(a1), rad(a0), true);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: seg }); g.rotateX(-Math.PI / 2); g.translate(DC[0], z, -DC[1]); return g;
  }

  return function build() {
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#04050a'); sc.fog = new THREE.Fog('#04050a', 30, 70);
    sc.add(new THREE.HemisphereLight('#dbe8ff', '#22304e', 1.05));
    const key = new THREE.PointLight('#fff0dc', 24, 22, 1.3); key.position.copy(V(12, 8, 5.8)); sc.add(key);
    const blue = new THREE.PointLight('#58c8ff', 18, 16, 1.4); blue.position.copy(V(6, 13, 3)); sc.add(blue);
    const white = toon('#cdd5e0'), dark = toon('#0f1118'), cyan = basic('#4fd2ff'), pale = basic('#c9f2ff');
    const both = m => { m.side = THREE.DoubleSide; return m; };

    const glowSet = new THREE.Group(), wallTex = canvasTex(isLow ? 1024 : 2048, isLow ? 256 : 512, drawWorldWall);
    const add = (geo, mat, mirror = true) => { const m = new THREE.Mesh(geo, mat); sc.add(m); if (mirror) { const r = m.clone(); r.scale.y = -1; glowSet.add(r); } return m; };
    const A0 = 192, A1 = 58, A2 = -8;
    add(band(A0, A2, 0, 0.62, 0.5, 0.35), both(toon('#e8edf3')));
    add(band(A0, A2, 0.62, 0.8, 0.3), both(cyan.clone()));
    add(band(A0, A1, 0.8, 4.2), both(basic('#ffffff', { map: wallTex })));
    add(band(A1, 44, 0.8, 4.2), both(toon('#eef2f7')));

    const wood = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#7d5433'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 3 ? '#c8935d' : '#b57f4b'; c.fillRect(x, 0, 11, h); c.fillStyle = 'rgba(255,225,180,.35)'; c.fillRect(x, 0, 2, h); } });
    add(band(44, A2, 0.8, 4.2), both(basic('#ffffff', { map: wood })));

    add(band(A0, A2, 4.2, 4.5, 0.75, 0.85), both(white)); add(band(A0, A2, 4.2, 4.201, 0, 0.75), both(toon('#d5dce6')), false);
    const glowTex = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#d8f8ff'); g.addColorStop(.35, '#3fc4fb'); g.addColorStop(1, '#0c4f9a'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    add(band(A0, A2, 4.5, 5.35, 0.3), both(basic('#ffffff', { map: glowTex })));
    add(band(A0, A2, 5.35, 5.65, 0.55, 0.6), both(white), false);

    sc.add(meshOf([rectGeo(12, 0, 24.3, 0.3, 0, 0, 8), rectGeo(0, 9, 0.3, 18, 0, 0, 8), rectGeo(24, 9, 0.3, 18, 0, 0, 8), rectGeo(12, 18, 24.3, 0.3, 0, 0, 8)], toon('#171b26'), false));

    const mon = liveCanvas(640, 360), MX = 17.6, MY = 13.5, rot = -0.42, mg = new THREE.Group();
    mg.add(new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.8, 0.16), dark)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.76, 2.68), basic('#ffffff', { map: mon.t })); scr.position.z = 0.085; mg.add(scr);
    mg.position.copy(V(MX, MY, 2.35)); mg.rotation.y = rot; sc.add(mg); { const r = mg.clone(); r.scale.y = -1; r.position.y *= -1; glowSet.add(r); }
    const base = new THREE.Group(); for (const [w, h, d, z, m] of [[4.4, 0.4, 1.0, 0.2, white], [1.3, 0.6, 0.5, 0.68, white], [0.12, 0.6, 0.56, 0.68, cyan]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = z; if (m === cyan) { const q = b.clone(); b.position.x = -0.7; q.position.x = 0.7; base.add(q); } base.add(b); }
    base.position.copy(V(MX, MY, 0)); base.rotation.y = rot; sc.add(base);

    sc.add(glowSet);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, Dp), toon('#26324c', { transparent: true, opacity: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.copy(V(12, 9, 0)); fl.renderOrder = 1; sc.add(fl);

    sc.add(new THREE.Mesh(ring(0, 3.4, 0, 359.9, 0.02, 0.24, 64), toon('#dfe5ee'))); sc.add(new THREE.Mesh(ring(3.36, 3.43, 0, 359.9, 0.06, 0.1, 64), cyan));
    sc.add(new THREE.Mesh(ring(0, 3.2, 0, 359.9, 0.26, 0.035, 64), toon('#33405e')));
    const S0 = 176, S1 = 364;
    sc.add(new THREE.Mesh(ring(1.5, 2.2, S0 + 4, S1 - 4, 0.3, 0.5), white)); sc.add(new THREE.Mesh(ring(2.2, 2.24, S0 + 4, S1 - 4, 0.3, 0.07), pale));
    const woodM = toon('#8f5a34'); for (const [a, b] of [[196, 232], [250, 290], [308, 344]]) sc.add(new THREE.Mesh(ring(2.19, 2.25, a, b, 0.42, 0.36), woodM));
    sc.add(new THREE.Mesh(ring(1.28, 2.72, S0, S1, 0.8, 0.15), white));
    const topTex = toon('#1c3f78', { emissive: '#0d2c5c', emissiveIntensity: .6 }); sc.add(new THREE.Mesh(ring(1.4, 2.36, S0 + 3, S1 - 3, 0.95, 0.012), topTex));
    const streak = basic('#bfeaff', { transparent: true, opacity: .55 }); for (const a of [203, 238, 285, 327]) sc.add(new THREE.Mesh(ring(1.45, 2.32, a, a + 1.2, 0.963, 0.004, 2), streak));

    for (const x of [11.1, 12.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.28), dark); p.position.copy(V(x, 12.0 + Math.abs(x - 12) * .1, 1.02)); p.rotation.x = 0.3; sc.add(p); }
    sc.add(meshOf([11.1, 12.9].flatMap(x => [rectGeo(x, 13.35, 0.55, 0.55, 0, 0.3, 0.5), rectGeo(x, 13.65, 0.55, 0.1, 0, 0.8, 0.6)]), toon('#1f2a44')));
    sc.add(staffSprite(kageTex, 11.1, 13.25, 0.45, 1.3));

    const { tally, returnMons, retMat } = studioCams(sc);
    const cr = crane(sc, 21.2, 5.6, Math.atan2(5, -4.6));

    const pipe = [], body = [], face = []; for (let k = 0; k < 7; k++) { pipe.push(rectGeo(12, 2.5 + k * 2.3, 22, 0.09, 0, 7.1, 0.09)); pipe.push(rectGeo(3 + k * 3, 9.4, 0.09, 14.5, 0, 7.25, 0.09)); }
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const x = 3.6 + i * 3.35 + rnd() * .8, y = 4 + j * 3.4 + rnd() * .8, r = Math.atan2(13 - y, 12 - x), long = (i + j) % 3 === 0, w = long ? 1.5 : 0.42, d = long ? 0.4 : 0.42;
      pipe.push(rectGeo(x, y, 0.05, 0.05, 0, 6.75, 0.4)); body.push(rectGeo(x, y, d, w, r, 6.45, 0.3));
      const f = new THREE.PlaneGeometry(w * .88, long ? .3 : .34); f.rotateX(Math.PI / 2); f.rotateY(r + Math.PI / 2); f.translate(x, 6.44, -y); face.push(f);
    }
    sc.add(meshOf(pipe, toon('#2b303c'), false)); sc.add(meshOf(body, toon('#14161d'), false)); sc.add(new THREE.Mesh(mergeGeometries(face), basic('#fff8e6')));

    sc.add(staffSprite(kageTexP, 4.2, 8.4, 0, 1.7));
    door(sc, 3, 0, 'スタジオの出口');
    const sp = {
      key: 'world', title: '国際放送のスタジオ', scene: sc, W, D: Dp, ceil: 6.2, spawn: { x: 3.2, y: 3.4, yaw: Math.PI / 2 }, returnMons, tally,
      boxes: [[8.5, 10.2, 15.5, 17.1], [15.2, 12.2, 20, 14.9], ...X.camBoxes, ...cr.boxes, [3.9, 8.1, 4.5, 8.7]],
    };
    mkWalk(sp); const w0 = sp.walk, nearArc = (x, y) => y > C[1] - 1.2 && ((x - C[0]) / (RX - 1.05)) ** 2 + ((y - C[1]) / (RY - 1.05)) ** 2 > 1;
    sp.walk = (x, y) => w0(x, y) && !nearArc(x, y);
    sp.hot = hot(sp, cr);
    sp.intro = [
      ['影', 'kage_te', 'ここは国際放送のスタジオ……のつもりで作った場所だ。海外に向けたニュースを出す部屋だな。'],
      ['生活者', 'odoroki', 'うわっ、青い！ 壁がぐるっと曲がってる！ 世界地図まで！'],
      ['影', 'kage_point', 'ここもキャスター席に座れる。カメラものぞける。右の奥にあるのがクレーンカメラだ。'],
    ];
    let T = 0;
    sp.update = (t, dt, noRT) => {
      T -= dt; if (T <= 0) { T = 0.08; drawMonitor(mon, t); }
      tally.forEach((m, i) => m.material.color.set(i + 1 === ONAIR.cam ? '#ff2a2a' : '#220000'));
      retMat.map = RTS[ONAIR.cam - 1].texture; cr.update(t);
      if (!noRT) renderRT([ONAIR.cam - 1]);
    };
    return sp;
  };
}

function drawMonitor(L, t) {
  const c = L.c, w = L.cv.width, h = L.cv.height, g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2f86d8'); g.addColorStop(1, '#9fd0f2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.rotate(0.12); c.lineCap = 'round';
  const cols = ['rgba(40,70,170,.55)', 'rgba(200,235,255,.6)', 'rgba(30,120,215,.6)', 'rgba(255,255,255,.35)'];
  for (let i = 0; i < 11; i++) { const x = 30 + i * 62, L_ = 60 + (i * 47) % 120, y = ((i * 97 + t * (14 + (i % 4) * 7)) % (h + 320)) - 200; c.strokeStyle = cols[i % 4]; c.lineWidth = 8 + (i * 5) % 18; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + L_); c.stroke(); }
  c.restore();
  c.fillStyle = '#10306e'; c.font = '900 62px "M PLUS 1p",sans-serif'; c.textAlign = 'right'; c.fillText('WORLD', w - 40, h * .5); c.fillStyle = '#fff'; c.fillRect(w - 40 - 232, h * .54, 232, 58); c.fillStyle = '#10306e'; c.font = '900 50px "M PLUS 1p",sans-serif'; c.fillText('NEWS', w - 78, h * .54 + 47); c.textAlign = 'left';
  L.t.needsUpdate = true;
}
