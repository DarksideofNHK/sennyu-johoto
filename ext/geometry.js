import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, z, -y);
function boxGeo(ax, ay, bx, by, t, z0, z1) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
  if (L < 0.02 || z1 - z0 < 0.02) return null;
  const g = new THREE.BoxGeometry(L, z1 - z0, Math.max(t, 0.06));
  g.rotateY(Math.atan2(dy, dx));
  g.translate((ax + bx) / 2, (z0 + z1) / 2, -(ay + by) / 2);
  return g;
}
function rectGeo(cx, cy, w, d, rot, z0, h) {
  const g = new THREE.BoxGeometry(w, h, d); g.rotateY(rot); g.translate(cx, z0 + h / 2, -cy); return g;
}
function triGeo(list, z, uvScale = 0.5) {
  const pos = [], uv = [];
  for (const s of list) for (const [a, b, c] of s.i) for (const k of [a, c, b]) {
    const [x, y] = s.v[k]; pos.push(x, z, -y); uv.push(x * uvScale, y * uvScale);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const withBid = (g, v) => { g.setAttribute('bid', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1)); return g; };

function prism(P, z0, z1) {
  let A = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; A += x0 * y1 - x1 * y0; }
  const ccw = A > 0, pos = [];
  for (let i = 0; i < P.length; i++) {
    let [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length];
    if (!ccw) { [ax, ay, bx, by] = [bx, by, ax, ay]; }

    pos.push(ax, z0, -ay, bx, z0, -by, bx, z1, -by, ax, z0, -ay, bx, z1, -by, ax, z1, -ay);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const cap = surface(P,z1);
  return { walls: g, cap };
}
const scaleP = (P, k) => { const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length; return P.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
function segBox(A, B, t, z0, z1, ext = 0) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 0.02) return null;
  const ux = dx / L, uy = dy / L; return boxGeo(A[0] - ux * ext, A[1] - uy * ext, B[0] + ux * ext, B[1] + uy * ext, t, z0, z1);
}

export function surface(P,z,hole,down=false) {
  const ring = p=>p.map(([x,y])=>new THREE.Vector2(x,y));
  const points = ring(P), inner=hole ? ring(hole) : [];
  const faces = THREE.ShapeUtils.triangulateShape(points,hole ? [inner] : []);
  points.push(...inner);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(v=>[v.x,z,-v.y]),3));
  const indices=faces.flat();
  g.setIndex(down ? indices.reverse() : indices);
  g.computeVertexNormals();
  return g;
}

export function batch(root, name, parts, mat, edges=false, shadow=true) {
  const list = parts.filter(Boolean);
  if(!list.length) return;
  const gs = list.map(g=>{
    const item=g.index ? g.toNonIndexed() : g;
    if(!mat.defines?.LOCAL_UV) item.deleteAttribute('uv');
    if(!item.attributes.normal) item.computeVertexNormals();
    return item;
  });
  const joined=mergeGeometries(gs,false);
  if(!joined) throw new Error(name+' geometry mismatch');
  const mesh=new THREE.Mesh(joined,mat);
  mesh.name=name;
  mesh.castShadow=shadow && !mat.transparent && mat.side!==THREE.DoubleSide && !mat.isMeshBasicMaterial;
  mesh.receiveShadow=true;
  root.add(mesh);
  if(edges) root.add(new THREE.LineSegments(new THREE.EdgesGeometry(joined,35),edges));
  return mesh;
}
export { V, inPoly, withBid, boxGeo, rectGeo, triGeo, prism, scaleP, segBox };

export function mergeLines(root) {
  const lines=root.children.filter(m=>m.isLineSegments);
  if(lines.length<2) return;
  const merged=mergeGeometries(lines.map(m=>m.geometry),false);
  root.add(new THREE.LineSegments(merged,lines[0].material));
  root.remove(...lines);
}
