import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const COL = {
  pink: '#f48fb4', pinkD: '#e0709b', blue: '#3f6cc4', blueD: '#2c4f99', pocket: '#fbd3e0',
  skin: '#f8d2ac', hair: '#7a4a2c', hairHi: '#a56a40', tie: '#f0c83a', slip: '#ef7ba6', sole: '#b94f78', line: '#1d1622',
};
const { sin, cos, max, min, abs, PI, exp } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

function faceTexture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const L = COL.line; g.lineCap = g.lineJoin = 'round';
  const path = (w, f, col = L) => { g.beginPath(); f(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  g.fillStyle = 'rgba(240,120,130,.38)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 150, 318, 34, 22, 0, 0, 7); g.fill(); }
  const brow = { normal: [0, 0], blink: [2, 0], talk: [0, 0], run: [12, 18], happy: [-12, -6], wow: [-26, -10] }[kind];
  for (const s of [-1, 1]) {
    const x = 256 + s * 92;
    path(11, () => { g.moveTo(x - s * 40, 176 + brow[0] + brow[1]); g.quadraticCurveTo(x + s * 6, 148 + brow[0], x + s * 52, 172 + brow[0]); });
    if (kind === 'blink') path(13, () => { g.moveTo(x - 46, 250); g.quadraticCurveTo(x, 272, x + 46, 250); });
    else if (kind === 'happy') path(14, () => { g.moveTo(x - 44, 262); g.quadraticCurveTo(x, 204, x + 44, 262); });
    else {
      const big = kind === 'wow', top = big ? 190 : 212, bot = big ? 296 : 284;
      g.save(); g.beginPath(); g.moveTo(x - 50, 240); g.quadraticCurveTo(x - s * 8, top - 14, x + 50, 240 - (s > 0 ? 8 : 0)); g.quadraticCurveTo(x, bot + 18, x - 50, 240); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip();
      g.fillStyle = '#4a2c1c'; g.beginPath(); g.ellipse(x - s * 2, big ? 244 : 240, big ? 17 : 27, big ? 19 : 31, 0, 0, 7); g.fill();
      g.fillStyle = '#120c10'; g.beginPath(); g.ellipse(x - s * 2, big ? 244 : 241, big ? 8 : 14, big ? 9 : 17, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + 8, 229, 7, 8, 0, 0, 7); g.fill(); g.restore();
      path(14, () => { g.moveTo(x - s * 50, 240); g.quadraticCurveTo(x - s * 8, top - 16, x + s * 52, 234); g.lineTo(x + s * 64, 224); });
      path(5, () => { g.moveTo(x - 40, 250); g.quadraticCurveTo(x, bot + 14, x + 40, 248); });
    }
  }
  path(7, () => { g.moveTo(256, 290); g.quadraticCurveTo(270, 306, 254, 310); });
  if (kind === 'wow') { g.fillStyle = '#7c2230'; g.beginPath(); g.ellipse(256, 372, 24, 32, 0, 0, 7); g.fill(); path(8, () => { g.ellipse(256, 372, 24, 32, 0, 0, 7); }); }
  else if (kind === 'happy' || kind === 'talk') {
    g.beginPath(); const w = kind === 'happy' ? 54 : 34, h = kind === 'happy' ? 62 : 40; g.moveTo(256 - w, 346); g.quadraticCurveTo(256, 358, 256 + w, 346); g.quadraticCurveTo(256 + w * .7, 346 + h, 256, 346 + h); g.quadraticCurveTo(256 - w * .7, 346 + h, 256 - w, 346); g.closePath();
    g.fillStyle = '#8c2838'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f08a94'; g.beginPath(); g.ellipse(256, 346 + h, w * .6, h * .42, 0, 0, 7); g.fill(); g.restore(); path(8, () => { g.moveTo(256 - w, 346); g.quadraticCurveTo(256, 358, 256 + w, 346); g.quadraticCurveTo(256 + w * .7, 346 + h, 256, 346 + h); g.quadraticCurveTo(256 - w * .7, 346 + h, 256 - w, 346); });
  } else path(10, () => { g.moveTo(214, 356); g.quadraticCurveTo(262, 382, 302, 348); g.lineTo(308, 342); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createPlayer({ gradientMap, height }) {
  const toonMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap });
  const clothMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap });

  const lift = (m, key, rim) => {
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float lum = dot(outgoingLight, vec3(0.333)) / (dot(diffuseColor.rgb, vec3(0.333)) + 0.001);
      outgoingLight += diffuseColor.rgb * (1.0 - smoothstep(0.12, 0.75, lum)) * (0.3 + ${rim} * smoothstep(0.62, 0.86, 1.0 - saturate(dot(normal, normalize(vViewPosition)))) * saturate(normal.y * 0.6 + 0.55)); }
      #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'player' + key;
  };
  lift(toonMat, 'Rim', '0.45'); lift(clothMat, 'Rim', '0.45');

  const lineMat = new THREE.MeshBasicMaterial({ color: COL.line, side: THREE.BackSide });
  lineMat.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 sn;\n' + s.vertexShader.replace('#include <project_vertex>', 'transformed += sn * (0.0075 + 0.0011 * min(14.0, -(modelViewMatrix * vec4(transformed, 1.0)).z));\n#include <project_vertex>'); };
  lineMat.customProgramCacheKey = () => 'playerLine';

  const smoothN = g => {
    const p = g.attributes.position, n = g.attributes.normal, m = new Map(), k = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    for (let i = 0; i < p.count; i++) { const q = k(i), a = m.get(q) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(q, a); }
    const o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = m.get(k(i)), l = Math.hypot(...a) || 1; o.set([a[0] / l, a[1] / l, a[2] / l], i * 3); }
    g.setAttribute('sn', new THREE.BufferAttribute(o, 3));
  };
  const parts = new Map();
  const add = (bone, geo, col, mat, paint) => {
    const g = geo.index ? geo : geo; g.deleteAttribute('uv'); if (mat) g.applyMatrix4(mat); smoothN(g);
    const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const q = paint ? paint(i, g) || c : c; a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!parts.has(bone)) parts.set(bone, []); parts.get(bone).push(g);
  };
  const G = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cap = (r, l, s = 14) => new THREE.CapsuleGeometry(r, l, 5, s), sph = (r, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h);
  const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 22);

  const model = new THREE.Group(); model.rotation.order = 'YXZ'; model.scale.setScalar(height / 1.64);
  const hipL = G(model, 0.09, 0.74), hipR = G(model, -0.09, 0.74), kneeL = G(hipL, 0, -0.33), kneeR = G(hipR, 0, -0.33);
  const upper = G(model, 0, 0.74), U = y => y - 0.74;
  const shL = G(upper, 0.185, U(1.185)), shR = G(upper, -0.185, U(1.185)), elL = G(shL, 0, -0.225), elR = G(shR, 0, -0.225);
  const head = G(upper, 0, U(1.43)), bun = G(head, 0, 0.215, -0.065);
  const bowL = G(upper, 0.03, U(0.985), -0.168), bowR = G(upper, -0.03, U(0.985), -0.168);

  for (const [h, k] of [[hipL, kneeL], [hipR, kneeR]]) {
    add(h, new THREE.CylinderGeometry(0.092, 0.076, 0.33, 14, 1, true), COL.pink, M(0, -0.165)); add(h, sph(0.092, 14, 10), COL.pink); add(h, sph(0.076, 14, 10), COL.pink, M(0, -0.33));
    add(k, new THREE.CylinderGeometry(0.076, 0.068, 0.24, 14, 1, true), COL.pink, M(0, -0.12)); add(k, new THREE.TorusGeometry(0.063, 0.013, 8, 18), COL.pinkD, M(0, -0.24, 0, PI / 2));
    add(k, cap(0.036, 0.07, 10), COL.skin, M(0, -0.285, -0.012));
    add(k, sph(0.062, 14, 10), COL.skin, M(0, -0.352, 0.0, 0, 0, 0, 0.85, 0.6, 1.2));
    add(k, sph(0.07, 16, 10), COL.slip, M(0, -0.352, 0.07, 0.12, 0, 0, 0.98, 0.66, 1.15));
    add(k, new THREE.CylinderGeometry(0.068, 0.072, 0.024, 18), COL.sole, M(0, -0.383, 0.035, 0, 0, 0, 1, 1, 1.95));
  }
  add(model, sph(0.172, 24, 16), COL.pink, M(0, 0.805, 0, 0, 0, 0, 1.02, 0.78, 0.8));

  const bodyR = [[0.13, 0.76], [0.163, 0.82], [0.16, 0.9], [0.15, 0.98], [0.156, 1.06], [0.168, 1.14], [0.158, 1.2], [0.118, 1.245], [0.062, 1.272], [0.0, 1.275]];
  const BZ = 0.8, rAt = y => { for (let i = 1; i < bodyR.length; i++) if (y <= bodyR[i][1]) { const [r0, y0] = bodyR[i - 1], [r1, y1] = bodyR[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.06; };
  add(upper, lathe(bodyR), COL.pink, M(0, -0.74, 0, 0, 0, 0, 1, 1, BZ));
  add(upper, cap(0.05, 0.08, 12), COL.skin, M(0, U(1.285), 0.002));

  const sheet = (nu, nv, f, th) => {
    const g = new THREE.BufferGeometry(), N = (nu + 1) * (nv + 1), id = (s, i, j) => s * N + j * (nu + 1) + i, ix = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(0, i, j), b = id(0, i + 1, j), c = id(0, i, j + 1), d = id(0, i + 1, j + 1); ix.push(a, c, b, b, c, d, a + N, b + N, c + N, b + N, d + N, c + N); }
    const rim = (a, b) => ix.push(a, b, a + N, b, b + N, a + N);
    for (let i = 0; i < nu; i++) { rim(id(0, i, 0), id(0, i + 1, 0)); rim(id(0, i + 1, nv), id(0, i, nv)); } for (let j = 0; j < nv; j++) { rim(id(0, 0, j + 1), id(0, 0, j)); rim(id(0, nu, j), id(0, nu, j + 1)); }
    g.setIndex(ix); const P = new Float32Array(N * 6), Q = new Float32Array(N * 6), R = new Float32Array(N * 6);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('sn', new THREE.BufferAttribute(R, 3));
    g.userData.update = () => {
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z] = f(i / nu * 2 - 1, j / nv), k = id(0, i, j) * 3; P[k] = x; P[k + 1] = y; P[k + 2] = z; }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const l = id(0, max(0, i - 1), j) * 3, r = id(0, min(nu, i + 1), j) * 3, u = id(0, i, max(0, j - 1)) * 3, d = id(0, i, min(nv, j + 1)) * 3, k = id(0, i, j) * 3, m = k + N * 3;
        const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[u] - P[d], by = P[u + 1] - P[d + 1], bz = P[u + 2] - P[d + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const q = Math.hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q;
        Q[k] = nx; Q[k + 1] = ny; Q[k + 2] = nz; Q[m] = -nx; Q[m + 1] = -ny; Q[m + 2] = -nz; P[m] = P[k] - nx * th; P[m + 1] = P[k + 1] - ny * th; P[m + 2] = P[k + 2] - nz * th;
        const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1, eu = i === 0 ? -1 : i === nu ? 1 : 0, ev = j === 0 ? 1 : j === nv ? -1 : 0, ex = ax / la * eu + bx / lb * ev, ey = ay / la * eu + by / lb * ev, ez = az / la * eu + bz / lb * ev, w = eu || ev ? 0.5 : 1;
        R[k] = nx * w + ex; R[k + 1] = ny * w + ey; R[k + 2] = nz * w + ez; R[m] = ex - nx * w; R[m + 1] = ey - ny * w; R[m + 2] = ez - nz * w;
      }
      for (const a of ['position', 'normal', 'sn']) g.attributes[a].needsUpdate = true;
    };
    g.userData.update(); return g;
  };
  const paintAll = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = f(i); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
  const cBlue = new THREE.Color(COL.blue), cBlueD = new THREE.Color(COL.blueD), cPocket = new THREE.Color(COL.pocket);
  const clothMesh = (g, parent, line = true) => { const m = new THREE.Mesh(g, clothMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); if (line) { const o = new THREE.Mesh(g, lineMat); o.frustumCulled = false; m.add(o); } return m; };
  const onBody = (a, y, o) => { const r = rAt(y) + o; return [sin(a) * r, y - 0.74, cos(a) * r * BZ + 0.004]; };
  const vneck = sheet(6, 6, (u, v) => onBody(u * 0.66 * (1 - v * 0.96), 1.262 - 0.075 * v, 0.004), 0.004); paintAll(vneck, () => new THREE.Color(COL.skin)); clothMesh(vneck, upper, false);
  const bib = sheet(10, 6, (u, v) => onBody(u * (0.62 + 0.2 * v), 1.168 - 0.2 * v, 0.022), 0.008); paintAll(bib, () => cBlue); clothMesh(bib, upper);
  add(upper, new THREE.TorusGeometry(0.158, 0.017, 8, 30), COL.blueD, M(0, U(0.985), 0, PI / 2, 0, 0, 1, BZ, 1.35));
  for (const s of [1, -1]) {
    const pt = (a, y, o = 0.016) => new THREE.Vector3(...onBody(a, y, o));
    const cv = new THREE.CatmullRomCurve3([pt(s * 0.55, 1.16), pt(s * 0.62, 1.21), new THREE.Vector3(s * 0.088, U(1.272), 0.012), pt(s * 2.45, 1.21), pt(s * 2.85, 1.12), pt(-s * 2.75, 1.0)]);
    add(upper, new THREE.TubeGeometry(cv, 22, 0.015, 6), COL.blue);
  }
  for (const [b, s] of [[bowL, 1], [bowR, -1]]) {
    add(b, sph(0.05, 14, 10), COL.blue, M(s * 0.055, 0.012, -0.006, 0, 0, s * 0.35, 1.35, 0.78, 0.5));
    add(b, sph(0.022, 10, 8), COL.blueD, M(-s * 0.03, 0, -0.012, 0, 0, 0, 1, 1, 0.8));
    add(b, cap(0.017, 0.13, 8), COL.blue, M(s * 0.034, -0.095, -0.006, 0, 0, s * 0.22, 1, 1, 0.5));
  }

  const cloth = { l: [0, 0], r: [0, 0], sway: 0, side: 0 };
  const skirt = (u, v, o = 0) => {
    const len = 0.5 * v, fl = 1 + 0.34 * Math.pow(v, 0.8), a = u * (1.2 - 0.06 * v), r = (0.163 + 0.012 * sin(v * PI)) * fl + o;
    const pl = clamp(-cloth.l[0], 0, 1.5), pr = clamp(-cloth.r[0], 0, 1.5), wl = 0.5 + 0.5 * clamp(u * 1.9, -1, 1), hi = max(pl, pr);
    const ph = (pl * wl + pr * (1 - wl)) * 0.75 + hi * 0.25, d = max(0, len - 0.245), rad = cos(a) * r * 0.86 + 0.02 * ph;
    const fold = 0.007 * v * sin(u * 8.5), w = min(1, d / 0.06);
    return [sin(a) * r + cloth.side * v * v, 0.985 - min(len, 0.245) - d * cos(ph) + rad * sin(ph) * w * 0.9, d * sin(ph) + rad * (1 + (cos(ph) - 1) * w * 0.6) + cloth.sway * v * v + fold];
  };
  const apron = sheet(16, 12, (u, v) => skirt(u, v), 0.01); paintAll(apron, i => (Math.floor((i % (17 * 13)) / 17) === 12 ? cBlueD : cBlue)); clothMesh(apron, model);
  const pocket = sheet(10, 6, (u, v) => skirt(u * 0.36 * Math.sqrt(max(0.02, 1 - Math.pow(v, 3.2) * 0.8)), 0.2 + 0.27 * v, 0.014), 0.008); paintAll(pocket, () => cPocket); clothMesh(pocket, model);

  for (const [s, e, sg] of [[shL, elL, 1], [shR, elR, -1]]) {
    add(s, sph(0.062, 14, 10), COL.pink); add(s, new THREE.CylinderGeometry(0.062, 0.055, 0.225, 12, 1, true), COL.pink, M(0, -0.1125)); add(s, sph(0.055, 12, 8), COL.pink, M(0, -0.225));
    add(e, new THREE.CylinderGeometry(0.055, 0.058, 0.075, 12, 1, true), COL.pink, M(0, -0.037)); add(e, new THREE.TorusGeometry(0.052, 0.012, 8, 16), COL.pinkD, M(0, -0.077, 0, PI / 2));
    add(e, new THREE.CylinderGeometry(0.041, 0.033, 0.14, 12, 1, true), COL.skin, M(0, -0.14)); add(e, sph(0.05, 14, 10), COL.skin, M(0, -0.243, 0.004, 0, 0, 0, 0.82, 1.12, 0.9)); add(e, cap(0.016, 0.028, 8), COL.skin, M(-sg * 0.03, -0.228, 0.03, 0.5, 0, -sg * 0.4));
  }

  const R = 0.205, HS = [1, 1.05, 0.95];
  const jaw = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = clamp(-p.getY(i) / (R * 1.05), 0, 1), w = 1 - 0.15 * q * q; p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * (1 - 0.06 * q * q)); p.setY(i, p.getY(i) * (1 + 0.04 * q)); } g.computeVertexNormals(); return g; };
  add(head, jaw(sph(R, 36, 26).applyMatrix4(M(0, 0, 0, 0, 0, 0, ...HS))), COL.skin);
  for (const s of [1, -1]) add(head, sph(0.042, 12, 10), COL.skin, M(s * 0.2, -0.02, -0.005, 0, 0, 0, 0.6, 1.1, 0.9));
  {
    const g = new THREE.SphereGeometry(1, 72, 26, 0, 2 * PI, 0, 3), p = g.attributes.position, hi = new Set(), K = [[0, 0.6], [0.35, 0.86], [0.75, 1.2], [1.15, 1.5], [1.45, 1.66], [1.75, 1.98], [2.2, 2.22], [PI, 2.3]];
    const edge = a => { for (let i = 1; i < K.length; i++) if (a <= K[i][0]) { const q = (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), s = q * q * (3 - 2 * q); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (i === 1 ? q : s); } return 2.3; };
    for (let i = 0; i < p.count; i++) {
      const c = i % 73, r = Math.floor(i / 73), az = c / 72 * 2 * PI - PI, v = r / 26, th = v * edge(abs(az)), rr = R + 0.02 - 0.011 * Math.pow(v, 8) + 0.0025 * cos(az * 14) * sin(v * PI);
      p.setXYZ(i, sin(az) * sin(th) * rr * HS[0], cos(th) * rr * HS[1], cos(az) * sin(th) * rr * HS[2] - 0.004 * max(0, -cos(az)));
      if (th > 0.5 && th < 0.72 + 0.1 * cos(az * 14) && cos(az + 0.5) > -0.75) hi.add(i);
    }
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals();
    { const n = g.attributes.normal; let out = 0; for (let i = 0; i < p.count; i++) out += n.getX(i) * p.getX(i) + n.getY(i) * p.getY(i) + n.getZ(i) * p.getZ(i); if (out < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); } }
    const cHi = new THREE.Color(COL.hairHi); add(head, g, COL.hair, null, i => hi.has(i) ? cHi : null);
  }
  add(bun, sph(0.088, 20, 14), COL.hair, M(0, 0.062, -0.004, 0, 0, 0, 1.05, 0.92, 1)); add(bun, new THREE.TorusGeometry(0.05, 0.016, 8, 18), COL.tie, M(0, 0.0, 0, PI / 2));
  const FACES = Object.fromEntries(['normal', 'blink', 'talk', 'run', 'happy', 'wow'].map(k => [k, faceTexture(k)]));
  const faceMat = new THREE.MeshToonMaterial({ map: FACES.normal, transparent: true, gradientMap, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); lift(faceMat, 'Face', '0.0');
  const face = new THREE.Mesh(jaw(new THREE.SphereGeometry(R * 1.012, 36, 28, PI / 2 - 0.98, 1.96, PI / 2 - 0.86, 1.82).applyMatrix4(M(0, 0, 0, 0, 0, 0, ...HS))), faceMat); face.renderOrder = 2; head.add(face);

  for (const [b, gs] of parts) { const g = gs.length > 1 ? mergeGeometries(gs) : gs[0], m = new THREE.Mesh(g, toonMat); m.castShadow = m.receiveShadow = true; m.add(new THREE.Mesh(g, lineMat)); b.add(m); }

  const card = new THREE.Group(); { const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.015), new THREE.MeshBasicMaterial({ color: '#ffd400' })), b = new THREE.Mesh(new THREE.BoxGeometry(0.224, 0.284, 0.01), new THREE.MeshBasicMaterial({ color: COL.line })), c = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: '#e63946' })); c.position.y = -0.085; card.add(a, b, c); for (const y of [0.07, 0.02, -0.03]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.02), new THREE.MeshBasicMaterial({ color: '#14213d' })); l.position.y = y; card.add(l); } }
  card.position.set(0, -0.42, 0); card.rotation.x = PI; card.visible = false; elR.add(card);

  const sp = (k, c) => ({ x: 0, v: 0, k, c }), step = (s, to, dt) => { const n = Math.ceil(dt / 0.012) || 1, h = dt / n; for (let i = 0; i < n; i++) { s.v += ((to - s.x) * s.k - s.v * s.c) * h; s.x += s.v * h; } return s.x; };
  const q = { lean: sp(150, 13), roll: sp(120, 14), sq: sp(340, 15), bun: sp(230, 9), bunS: sp(230, 9), bow: sp(150, 7), bowS: sp(150, 7), sway: sp(110, 9), side: sp(110, 9) };
  const a = { amp: 0, run: 0, air: 0, brake: 0, win: 0, reach: 0, talk: 0, wow: 0, idle: 0, act: 0, yaw: null, yr: 0, blink: 2, last: 0, faceK: '', footP: 0, py: 0, pvy: 0 };
  const ease = x => x * x * (3 - 2 * x);
  const setFace = k => { if (a.faceK !== k) { a.faceK = k; faceMat.map = FACES[k]; } };

  function animate(i) {
    const { t } = i, dt = clamp(i.dt, 0, 0.05), S0 = height / 1.64, to = (k, v, r) => { a[k] += (v - a[k]) * (1 - exp(-r * dt)); return a[k]; };
    const amp = to('amp', i.ampT, i.ampT > a.amp ? 16 : 11), k = to('run', i.runT, 8), p = i.phase;

    const dy = a.yaw === null ? 0 : Math.atan2(sin(i.yaw - a.yaw), cos(i.yaw - a.yaw)); a.yaw = i.yaw; a.yr += ((dt > 1e-4 ? clamp(dy / dt, -9, 9) : 0) - a.yr) * (1 - exp(-12 * dt));
    const f = i.vx * cos(i.yaw) + i.vy * sin(i.yaw), acc = dt > 1e-4 ? clamp((f - (a.f || 0)) / dt, -45, 45) : 0; a.f = f;
    if (acc < -22 && a.pf > 4.8 && !i.air) { a.brake = 1; i.onSkid?.(); } a.pf = max(f, (a.pf || 0) - 30 * dt); a.brake = max(0, a.brake - dt * 2.6);
    const br = ease(a.brake) * (1 - min(1, i.ampT * 1.4));
    const lean = step(q.lean, clamp(acc * (acc > 0 ? 0.007 : 0.011), -0.24, 0.14) + 0.05 * amp + 0.11 * k * amp - 0.16 * br, dt), roll = step(q.roll, clamp(-a.yr * 0.03 * (0.4 + k) * amp, -0.2, 0.2), dt);
    to('air', i.air ? 1 : 0, 18);
    for (const n of ['win', 'reach', 'wow']) a[n] = max(0, a[n] - dt);
    const win = ease(clamp(min(a.win * 5, (a.winT - a.win) * 6), 0, 1)) || 0, reach = a.reach > 0 ? sin(clamp(1 - a.reach / 0.42, 0, 1) * PI) : 0, wow = a.wow > 0 ? ease(min(1, a.wow * 4)) : 0;

    const leg = ph => { const s = sin(ph), c = cos(ph), sw = max(0, -c), bk = max(0, s); return [(s * (0.56 + 0.44 * k) - 0.16 * k) * amp, (0.08 + sw * (0.62 + 1.0 * k) + bk * sw * 0.55 * k + 0.14 * k * max(0, c)) * amp]; };
    let [tl, kl] = leg(p), [tr, kr] = leg(p + PI); const sn = sin(p);
    tl += (-0.55 - tl) * br; kl += (0.12 - kl) * br; tr += (0.25 - tr) * br; kr += (0.55 - kr) * br;
    const up = a.air * clamp(i.hopV * 0.25 + 0.6, 0.25, 1); tl += (-0.95 * up - tl) * a.air; kl += (1.35 * up - kl) * a.air; tr += (0.2 - 0.5 * up - tr) * a.air; kr += (0.95 * up - kr) * a.air;
    hipL.rotation.x = tl; kneeL.rotation.x = kl; hipR.rotation.x = tr; kneeR.rotation.x = kr;
    const idleK = (1 - amp) * (1 - a.air); hipL.rotation.z = 0.035 * idleK; hipR.rotation.z = -0.035 * idleK;

    const still = i.ampT < 0.02 && !i.air && !a.win && !i.talk && !i.pose; a.idle = still ? a.idle + dt : 0;
    const cyc = a.idle > 5 ? (a.idle - 5) % 7.5 : -1, which = Math.floor((a.idle - 5) / 7.5) % 3, g = cyc >= 0 && cyc < 2.8 ? ease(clamp(min(cyc * 3, (2.8 - cyc) * 3), 0, 1)) : 0;
    const look = which === 0 ? g * sin(cyc * 2.3) * 0.75 : 0, str = which === 1 ? g : 0, think = which === 2 ? g : 0;

    const arm = (0.5 + 0.42 * k) * amp, eb = -(0.22 + 1.3 * k) * amp - 0.1;
    let sl = -sn * arm - 0.06 * k * amp, sr = sn * arm - 0.06 * k * amp, el = eb - max(0, -sn) * 0.3 * k * amp, er = eb - max(0, sn) * 0.3 * k * amp, zl = 0.1 + 0.1 * k * amp, zr = -zl;
    const mix = (v, w, x) => v + (w - v) * x, breathe = sin(t * 2.1) * idleK;
    sl = mix(sl, -0.75, br); sr = mix(sr, -0.5, br); zl = mix(zl, 0.55, br); zr = mix(zr, -0.6, br);
    sl = mix(sl, -0.5, a.air); sr = mix(sr, -0.3, a.air); zl = mix(zl, 1.15, a.air); zr = mix(zr, -1.15, a.air);
    sl = mix(sl, -2.95, str); sr = mix(sr, -2.95, str); zl = mix(zl, 0.22, str); zr = mix(zr, -0.22, str); el = mix(el, -0.25, str); er = mix(er, -0.25, str);
    sr = mix(sr, -0.82, think); er = mix(er, -2.0, think); zr = mix(zr, 0.3, think); sl = mix(sl, -0.35, think); el = mix(el, -1.5, think); zl = mix(zl, -0.22, think);
    sl = mix(sl, -0.6, wow); sr = mix(sr, -0.6, wow); zl = mix(zl, 0.75, wow); zr = mix(zr, -0.75, wow); el = mix(el, -1.5, wow); er = mix(er, -1.5, wow);
    sr = mix(sr, -1.35, reach); er = mix(er, -0.25, reach);
    const tk = i.talk ? 0.5 + 0.5 * sin(t * 5.2) : 0; a.talk += ((i.talk ? 1 : 0) - a.talk) * (1 - exp(-9 * dt)); sr = mix(sr, -0.55 - 0.2 * tk, a.talk * (1 - win)); er = mix(er, -1.35 - 0.25 * tk, a.talk * (1 - win));
    sr = mix(sr, -3.0, win); er = mix(er, -0.12, win); zr = mix(zr, -0.12, win); sl = mix(sl, 0.25, win); el = mix(el, -1.9, win); zl = mix(zl, 0.65, win);
    shL.rotation.set(sl, 0, zl + breathe * 0.015); shR.rotation.set(sr, 0, zr - breathe * 0.015); elL.rotation.x = el; elR.rotation.x = er; elL.rotation.z = 0; elR.rotation.z = 0;

    model.rotation.x = lean * 0.55; model.rotation.z = roll;
    upper.rotation.set(lean * 0.6 - 0.1 * str - 0.08 * win + 0.1 * br, -sn * (0.1 + 0.1 * k) * amp, sn * 0.03 * amp * (1 - k) - 0.03 * think);
    head.rotation.set(-upper.rotation.x * 0.75 - model.rotation.x * 0.7 - 0.22 * str - 0.12 * win + (i.talk ? 0.05 * sin(t * 6) : 0), -upper.rotation.y * 0.85 + look + clamp(a.yr * 0.07, -0.4, 0.4) + 0.22 * think, -roll * 0.6 + sin(t * 0.8) * 0.03 * idleK + 0.1 * think);

    const fy = (h, n) => 0.74 - 0.33 * cos(h) - 0.395 * cos(h + n), ground = min(fy(tl, kl), fy(tr, kr)) - 0.015;
    const fl = k * amp * 0.07 * sn * sn;
    const sq = clamp(step(q.sq, i.air ? clamp(i.hopV * 0.018, -0.05, 0.07) : 0, dt), -0.2, 0.14);
    model.scale.set(S0 * (1 - sq * 0.5), S0 * (1 + sq), S0 * (1 - sq * 0.5));
    const y = (fl - ground * (1 - 0.82 * k * amp * (1 - br) * (1 - a.air)) * cos(model.rotation.x)) * S0 + i.hop; model.position.y = y;
    upper.scale.set(1 + breathe * 0.006, 1 + breathe * 0.008, 1 + breathe * 0.012);

    const vy = dt > 1e-4 ? clamp((y - a.py) / dt, -5, 5) : 0, ay = clamp((vy - a.pvy) / max(dt, 0.008), -60, 60); a.py = y; a.pvy = vy;
    bun.rotation.x = clamp(step(q.bun, -clamp(acc, -30, 30) * 0.009 + ay * 0.003, dt), -0.4, 0.4); bun.rotation.z = clamp(step(q.bunS, a.yr * 0.05, dt), -0.35, 0.35); bun.scale.setScalar(1); bun.scale.y = 1 + clamp(q.bun.v * 0.012, -0.12, 0.12);
    const bw = step(q.bow, -f * 0.045 * 1 - ay * 0.006, dt), bs = step(q.bowS, a.yr * 0.06 + sn * 0.12 * amp, dt); bowL.rotation.set(clamp(-bw, -0.2, 0.9), 0, 0.06 * breathe + bs + clamp(bw, -0.5, 0.5) * -0.35); bowR.rotation.set(clamp(-bw, -0.2, 0.9) * 0.9, 0, -0.06 * breathe + bs + clamp(bw, -0.5, 0.5) * 0.35);
    cloth.sway = clamp(step(q.sway, -f * 0.012 - clamp(acc, -30, 30) * 0.003 - vy * 0.02, dt), -0.09, 0.16); cloth.side = clamp(step(q.side, a.yr * 0.018 + sn * 0.012 * amp, dt), -0.09, 0.09);
    if (!i.pose) drape();

    const fp = Math.floor((p - 0.55 * k) / PI + 0.5); if (fp !== a.footP) { a.footP = fp; if (amp > 0.3 && !i.air) { q.sq.v -= 0.25 + 0.5 * k; i.onStep?.(fp % 2 ? -1 : 1, k); } }

    a.blink -= dt; if (a.blink < -0.13) a.blink = 1.8 + Math.random() * 3.2;
    setFace(wow > 0.1 ? 'wow' : win > 0.1 || str > 0.6 ? 'happy' : a.blink < 0 ? 'blink' : i.talk && sin(t * 15) > 0 ? 'talk' : k * amp > 0.55 ? 'run' : 'normal');
    card.visible = win > 0.25; card.rotation.y = 0;
  }

  function drape() { cloth.l = [hipL.rotation.x, kneeL.rotation.x]; cloth.r = [hipR.rotation.x, kneeR.rotation.x]; apron.userData.update(); pocket.userData.update(); }
  return {
    model, hipL, hipR, kneeL, kneeR, shL, shR, elL, elR, upper, head, animate, drape, setFace, state: a,
    land: v => { q.sq.v -= v; }, win: s => { a.win = a.winT = s; }, reach: () => { a.reach = 0.42; }, wow: s => { a.wow = s; }, get winning() { return a.win > 0; },
  };
}
