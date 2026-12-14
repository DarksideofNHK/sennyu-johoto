import * as THREE from 'three';
import { V, batch, prism, boxGeo, inPoly, withBid, scaleP, surface, mergeLines } from './geometry.js';
import {groundAt} from './terrain.js'

const box = (x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0); g.translate((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2); return g; };

function dish(put,x,y,z,t,r,tilt,kf=.38,kb=.30){
  const dx=Math.cos(t),dy=Math.sin(t);
  const N=28, rim=Array.from({length:N},(_,i)=>{
    const a=i*2*Math.PI/N, u=r*Math.cos(a), v=r*Math.sin(a), h=-v*Math.sin(tilt);
    return V(x-dy*u+dx*h,y+dx*u+dy*h,z+v*Math.cos(tilt));
  });
  for(const [key,k] of [['antenna',kf],['antenna',-kb]]){
    const g=new THREE.BufferGeometry();
    const tip=V(x+dx*r*k,y+dy*r*k,z);
    const pts=rim.flatMap((v,i)=>k>0?[v,rim[(i+1)%N],tip]:[rim[(i+1)%N],v,tip]);
    g.setFromPoints(pts);
    const c=V(x,y,z),axis=V(dx,dy,0).sub(V(0,0,0)).multiplyScalar(Math.sign(k));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(pts.flatMap(q=>
      (q===tip?axis.clone():q.clone().sub(c).multiplyScalar(.45/r).add(axis)).normalize().toArray()),3));
    put(key,g);
  }
}

function towerTop(D,tower,put,campusGrp,aviation,AVI){
  const TP = tower.p, tz = tower.top, xs = TP.map(p => p[0]), ys = TP.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cx = x0 + 41.79, cy = y0 + 16.36, R = 6.37, zb = tz + 7.9, z2 = tz + 21.95, pz = tz + 7.2;
  const cyl = (k, x, y, r, a, b, n = 16, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, b - a, n); g.translate(x, (a + b) / 2, -y); put(k, g); };
  const lamp = (x, y, z, r = .3) => { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), aviation); l.position.copy(V(x, y, z)); campusGrp.add(l); AVI.push(l); };
  const px0 = x0 + 5.8, px1 = cx - 3, py0 = y0 + 10.6, py1 = y0 + 20.8, bx1 = -61.8, by0 = cy - R, by1 = 185.2;
  for (const b of [[px0, py0, px1, py0 + .4], [px0, py1 - .4, px1, py1], [px0, py0, px0 + .4, py1]]) put('topTile', box(b[0], b[1], tz, b[2], b[3], pz));
  put('roof', box(px0 + .3, py0 + .3, tz, px1, py1 - .3, pz - 2.2));
  for (const [x, y, w, d, h] of [[px0 + 12.5, cy - 2.5, 4, 3.4, 1.9], [px0 + 19, cy + 1.5, 6, 4, 1.6], [px0 + 26, cy - 1.5, 5, 4.4, 2]]) put('gray', box(x - w / 2, y - d / 2, pz - 2.2, x + w / 2, y + d / 2, pz - 2.2 + h));
  put('topTile', box(px1 - 1, by0, tz, bx1, by1, pz));
  for (let i = 0; i < 96; i++) {
    const t = 2 * Math.PI * (i + .5) / 96, deg = t * 180 / Math.PI, c = Math.cos(t), s = Math.sin(t), lo = deg > 61 && deg < 160 ? tz : zb;
    put('white', boxGeo(cx + (R - .3) * c, cy + (R - .3) * s, cx + R * c, cy + R * s, .23, lo, z2));
  }
  const hoop = (z, h, r) => { const g = new THREE.CylinderGeometry(r, r, h, 64, 1, true); g.translate(cx, z, -cy); put('topRing', g); };
  for (const z of [zb + .15, zb + 5.8, zb + 9.5, z2 - .7]) hoop(z, .16, R - .32);
  for (const z of [zb + .1, zb + 3.8, zb + 7.6, zb + 11.2]) cyl('gray', cx, cy, R - .75, z, z + .3, 40);
  cyl('gray', cx, cy, 2.3, tz, z2 - .4, 20); cyl('gray', cx, cy, R - .5, z2 - 1.1, z2 - .8, 40);
  for (let i = 0; i < 10; i++) { const t = Math.PI * (i + .5) / 5; cyl('gray', cx + 5 * Math.cos(t), cy + 5 * Math.sin(t), .16, zb, z2 - .9, 8); }
  cyl('metal', cx, cy, R - .9, tz + 7.25, zb + .05, 40);
  cyl('white', cx, cy, 2.75, z2 + 2.75, z2 + 3, 24); for (let i = 0; i < 8; i++) { const t = Math.PI * (i + .5) / 4, c = Math.cos(t), s = Math.sin(t); cyl('white', cx + 2.2 * c, cy + 2.2 * s, .09, z2 - .9, z2 + 2.8, 6); cyl('white', cx + 2.7 * c, cy + 2.7 * s, .035, z2 + 3, z2 + 4.05, 5); }
  for (const h of [.55, 1.05]) { const g = new THREE.TorusGeometry(2.7, .035, 5, 40); g.rotateX(Math.PI / 2); g.translate(cx, z2 + 3 + h, -cy); put('white', g); }
  cyl('white', cx, cy, 1.4, z2 + 3, z2 + 3.95, 24); cyl('gray', cx, cy, .45, z2 + 3.9, z2 + 4.7, 10);
  for (let i = 0; i < 6; i++) { const t = Math.PI * i / 3; cyl('white', cx + 1.25 * Math.cos(t), cy + 1.25 * Math.sin(t), .05, z2 + 3.9, z2 + 4.7, 5); }
  { const g = new THREE.SphereGeometry(1.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, .88, 1); g.translate(cx, z2 + 4.62, -cy); put('dish', g); cyl('gray', cx, cy, 1.45, z2 + 4.56, z2 + 4.63, 24); }
  const at = (deg, r) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
  for (const [deg, r, s] of [[-80, 5.1, 1], [-1, 4.5, 1.1], [160, 4.4, .95]]) {
    const g = new THREE.LatheGeometry([[0, 0], [.52, 0], [.6, .5], [.8, 1.45], [.83, 1.9], [.72, 2.35], [.42, 2.65], [0, 2.75]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 20);
    const [x, y] = at(deg, r); g.translate(x, z2 - .15, -y); put('antenna', g);
  }
  { const [x, y] = at(-52, 4.7), g = new THREE.SphereGeometry(.46, 14, 10); g.translate(x, z2 + 1.25, -y); put('antenna', g); cyl('metal', x, y, .1, z2 - .6, z2 + 1, 6); }
  for (const [deg, r, z, rd] of [[42.5, 7.8, 115.2, 2], [42.5, 7.8, 108.4, 2], [14.8, 7.6, 115.4, 1.04], [18.4, 7.5, 111.9, 1.02], [4.2, 7.6, 108.2, 1.05], [19, 7.1, 109.3, .6], [-16.5, 7.2, 115.2, .52], [-28.8, 7.3, 115.1, .48], [107, 8.55, 114.1, 1.45], [118, 8.4, 106.9, 1.5], [104, 8.35, 103.2, 1.5], [74.4, 7.6, 107.1, 1], [75, 7.5, 103.3, .95], [229, 7.6, 112, 1]]) {
    const [x, y] = at(deg, r), a = deg * Math.PI / 180, [ix, iy] = at(deg, R - .4);
    for (const s of [-.3, .3]) put('white', boxGeo(ix, iy, x - .15 * Math.cos(a), y - .15 * Math.sin(a), .07, z + s - .04, z + s + .04));
    put('white', boxGeo(ix, iy, x, y, .5, z - .05, z + .05)); cyl('white', ...at(deg, R + .2), .07, z - rd * .7, z + rd * .7, 6);
    dish(put, x, y, z, a, rd, 0, .46, .3);
  }
  for (const [deg, r, h, k, w] of [[-38, 3.8, 6.6, 'metal', .07], [-60, 3, 6.3, 'metal', .05], [100, 3, 5.4, 'white', .04], [125, 3, 5.6, 'white', .04], [66, 3.6, 8.6, 'white', .035]]) { const [x, y] = at(deg, r); cyl(k, x, y, w, z2 - .6, z2 + h, 6); }
  { const [x, y] = at(-38, 3.8); put('gray', box(x - .28, y - .28, z2 + 5.2, x + .28, y + .28, z2 + 7)); }
  const mast = (x, y, seg) => { for (const [a, b, k, w] of seg) cyl(k, x, y, w, a, b, 10, w * .9); };
  const mx = cx + 2.47, my = cy + 3.27;
  mast(mx, my, [[z2 - .9, z2 + 1.4, 'white', .2], [z2 + 1.4, z2 + 5.4, 'red', .2], [z2 + 5.4, z2 + 6.4, 'gray', .5], [z2 + 6.4, z2 + 8.8, 'white', .17], [z2 + 8.8, z2 + 11.4, 'red', .15], [z2 + 11.4, z2 + 14, 'white', .11], [z2 + 14, z2 + 17, 'red', .06]]);
  cyl('red', mx, my, .3, z2 + 4, z2 + 4.6, 8); lamp(mx - .3, my, z2 + 11.8, .26);
  const qx = -93.5, qy = 183, q0 = pz - 2.2;
  mast(qx, qy, [[q0, q0 + 3.6, 'red', .36], [q0 + 3.6, q0 + 7.8, 'white', .34], [q0 + 7.8, q0 + 12.2, 'red', .31], [q0 + 12.2, q0 + 12.9, 'white', .28], [q0 + 13, q0 + 13.8, 'gray', .6], [q0 + 13.8, q0 + 14.6, 'white', .26], [q0 + 14.6, q0 + 15.4, 'gray', .6], [q0 + 15.4, q0 + 19, 'red', .22], [q0 + 19, q0 + 21.6, 'white', .16], [q0 + 21.6, q0 + 24.4, 'red', .12], [q0 + 24.4, q0 + 29.6, 'white', .06]]);
  lamp(qx, qy, q0 + 29.8, .22);
  const spiral = (x, y, a, b, r) => {
    cyl('white', x, y, .16, a, b + .1, 8); const n = Math.round((b - a) / .3);
    for (let i = 0; i < n; i++) { const t = i * .48, g = new THREE.BoxGeometry(r, .06, .42); g.translate(r / 2, 0, 0); g.rotateY(t); g.translate(x, a + .3 * (i + 1), -y); put('white', g); const ex = x + r * Math.cos(t), ey = y + r * Math.sin(t); put('white', box(ex - .025, ey - .025, a + .3 * (i + 1), ex + .025, ey + .025, a + .3 * (i + 1) + .95)); }
  };
  const deck = (x, y, z, w, d) => { put('white', box(x - w / 2, y - d / 2, z - .25, x + w / 2, y + d / 2, z)); for (const h of [.55, 1.05]) for (const e of [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]]) put('white', boxGeo(x + e[0], y + e[1], x + e[2], y + e[3], .05, z + h - .03, z + h + .03)); };
  spiral(x1 - 2.6, y1 - 5, tz, tz + 4, 1); deck(x1 - 2.6, y1 - 5, tz + 4.1, 1.7, 3); cyl('metal', x1 - 2.6, y1 - 5, .12, tz + 4.1, tz + 5.4, 8); put('metal', box(x1 - 3, y1 - 5.5, tz + 5.3, x1 - 2.2, y1 - 4.6, tz + 5.75));
  spiral(-63.4, 187.2, tz, tz + 6.4, .85); deck(-63.4, 186.6, tz + 6.5, 1.4, 1.9);
  put('topArm', box(bx1, 177.9, tz + 4.1, bx1 + .3, 182.1, tz + 4.3)); put('topArm', box(bx1, 179.8, tz + 3.9, bx1 + .4, 180.3, tz + 4.75));
  for (const y of [177.95, 182]) put('topArm', box(bx1 + .1, y - .04, tz + 1.5, bx1 + .18, y + .04, tz + 4.1)); put('topArm', box(bx1, 176.6, tz + 1.3, bx1 + .5, 183.6, tz + 1.5));
  for (const [a, b] of [[-34, -26], [-26, -18], [-18, -10]]) for (const z of [114.55, 115.15, 115.75]) put('topArm', boxGeo(...at(a, R + .25), ...at(b, R + .25), .1, z - .05, z + .05));
  for (const a of [-34, -30, -26, -22, -18, -14, -10]) { const [x, y] = at(a, R + .25); put('topArm', box(x - .05, y - .05, 114.5, x + .05, y + .05, 115.8)); }
  cyl('metal', x1 - 3.5, y1 - 2.2, .05, tz, tz + 3.2, 6); for (const h of [1.6, 2.4, 3.1]) put('metal', box(x1 - 3.53, y1 - 3.2, tz + h, x1 - 3.47, y1 - 1.2, tz + h + .05));
  for (const x of [cx - 12, cx - 13.6, px0 + 4]) { const g = new THREE.SphereGeometry(.4, 12, 8); g.translate(x, pz + .55, -(py1 - .3)); put('antenna', g); }
  for (const [d, h] of [[1.1, 1.0], [2.6, .45], [3.9, .45]]) for (const [a, b] of [[[x0 + d, y0 + d], [x1 - d, y0 + d]], [[x1 - d, y0 + d], [x1 - d, y1 - d]], [[x1 - d, y1 - d], [x0 + d, y1 - d]], [[x0 + d, y1 - d], [x0 + d, y0 + d]]]) if (d > 2) put('dish', boxGeo(...a, ...b, .14, tz + h - .14, tz + h));
  for (let x = x0 + 2.6; x < x1 - 2; x += 3.2) for (const y of [y0, y1 - 3.9]) put('gray', box(x - .06, y, tz + .25, x + .06, y + 3.9, tz + .38));
}

function towerBody(q,G0,put){
  let P=q.p;
  const n=P.length,top=q.top;
    if (q.k === 'tower' && n === 4) {
      const c = 0.9, PP = [];
      for (let i = 0; i < 4; i++) { const p1 = P[i]; for (const pa of [P[(i + 3) % 4], P[(i + 1) % 4]]) { const d = Math.hypot(pa[0] - p1[0], pa[1] - p1[1]); PP.push([p1[0] + (pa[0] - p1[0]) * c / d, p1[1] + (pa[1] - p1[1]) * c / d]); } }
      P = PP;
    }
    if (q.k === 'tower') {
      const zg = G0 + 16.0, zb = zg - 1.3, Q = q.p.map(p => [p[0], p[1]]);
      const c0 = [Q.reduce((a, p) => a + p[0], 0) / 4, Q.reduce((a, p) => a + p[1], 0) / 4];
      const e1 = [Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]], e2 = [Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]];
      const L1 = Math.hypot(...e1), L2 = Math.hypot(...e2), u1 = [e1[0] / L1, e1[1] / L1], u2 = [e2[0] / L2, e2[1] / L2];
      const at = (a, b) => [c0[0] + u1[0] * a + u2[0] * b, c0[1] + u1[1] * a + u2[1] * b];
      const rect = (h1, h2) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(h1 * a, h2 * b));
      let cp = prism(rect(L1 / 2 - 3.0, L2 / 2 - 3.0), G0 - 0.2, zb); put('lobby', cp.walls);
      cp = prism(P, zb, zg); put('brown', cp.walls);
      put('fascia',surface(P,zb));
      const sides = [[L1 / 2 - 1.0, L2 / 2 - 1.0, 0], [L2 / 2 - 1.0, L1 / 2 - 1.0, 1]];
      for (const [hA, hB, swap] of sides) {
        const nCol = Math.max(2, Math.round((2 * hA) / 8)) + 1;
        for (const sg of [-1, 1]) {
          const pt = (t, o) => swap ? at(sg * (hB + o), t) : at(t, sg * (hB + o));
          for (let i = 0; i < nCol; i++) {
            const t = -hA + (2 * hA) * i / (nCol - 1), [x, y] = pt(t, 0);
            put('base', box(x - 0.7, y - 0.7, G0 - 0.2, x + 0.7, y + 0.7, zb));
            if (i < nCol - 1) {
              const t2 = -hA + (2 * hA) * (i + 1) / (nCol - 1), [ax, ay] = pt(t + 0.75, 0.1), [bx, by] = pt(t2 - 0.75, 0.1);
              put('pier', boxGeo(...pt(t + 0.35, 0.35), ...pt(t2 - 0.35, 0.35), 2.1, zb - 2.95, zb - 1.15));
              put('base', boxGeo(ax, ay, bx, by, 1.3, zb - 0.9, zb));
            }
          }
        }
      }
      const pr = prism(P, zg, top); put('tower', pr.walls); put('roofGreen', pr.cap);
      for (let i = 0; i < P.length; i++) put('towerCap', boxGeo(P[i][0], P[i][1], P[(i + 1) % P.length][0], P[(i + 1) % P.length][1], 0.4, top - .12, top + .12));
      const xx = q.p.map(p => p[0]), yy = q.p.map(p => p[1]), X0 = Math.min(...xx), X1 = Math.max(...xx), Y0 = Math.min(...yy), Y1 = Math.max(...yy);
      for (let i = 0; i <= 10; i++) { const x = X0 + 3.16 + (X1 - X0 - 6.32) * i / 10; for (const y of [Y0 - .05, Y1 + .05]) { put('towerFin', box(x - .22, y - .14, zg, x + .22, y + .14, top)); for (const s of [-.27, .27]) put('towerCap', box(x + s - .05, y - .3, zg, x + s + .05, y + .3, top)); } }
      for (let i = 0; i <= 4; i++) { const y = Y0 + 3.45 + (Y1 - Y0 - 6.9) * i / 4; for (const x of [X0 - .05, X1 + .05]) { put('towerFin', box(x - .14, y - .22, zg, x + .14, y + .22, top)); for (const s of [-.27, .27]) put('towerCap', box(x - .3, y + s - .05, zg, x + .3, y + s + .05, top)); } }
      for (const p of P) put('towerCap', box(p[0] - .07, p[1] - .07, zg, p[0] + .07, p[1] + .07, top));
    }
}

function vans(G0,put,CARS_4TSU){
  for(const [cx,cy] of CARS_4TSU){
    put('white',box(cx-2.4,cy-.9,G0+.35,cx+2.4,cy+.9,G0+2));
    put('fascia',box(cx+1.2,cy-.92,G0+1.2,cx+2.42,cy+.92,G0+1.8));
    for(const dx of [-1.5,1.5])for(const dy of [-.84,.84]){
      const ground=G0;
      const wheel=new THREE.CylinderGeometry(.35,.35,.22,16);
      wheel.rotateX(Math.PI/2);
      wheel.translate(cx+dx,ground+.35,-cy-dy);
      put('metal',wheel);
    }
  }
}

function entrances(G0,put,{TOWER_WING,CARS_4TSU}){
  {
    const wx = -42.43, ya = 116, yb = 132,
      zt = G0 + 3.1;
    put('entryGlass', box(wx - 0.3, ya, G0, wx + 0.35, yb, zt));
    for (let y = ya; y <= yb + 0.01; y += 2) put('metal', box(wx + 0.3, y - 0.07, G0, wx + 0.5, y + 0.07, zt));
    put('metal', box(wx + 0.3, ya, G0 + 2.55, wx + 0.5, yb, G0 + 2.7));
    put('metal', box(wx + 0.3, ya, zt - 0.15, wx + 0.5, yb, zt + 0.1));
  }
  {
    const W_ = TOWER_WING, x0 = W_.x0, x1 = W_.x1, y0 = W_.y0, y1 = W_.y1, zt = W_.top, xf = x1 - 1.2;
    put('gray', box(x0, y0, G0 - 0.2, xf, y1, zt));
    for (let y = y0 + 3; y < y1 - 1; y += 6) put('base', box(xf, y - 0.3, G0 - 0.2, xf + 0.6, y + 0.3, zt));
    const ya = 183.8, yb = 196.4;
    put('lobby', box(xf - 0.2, ya, G0, xf + 0.25, yb, G0 + 2.8));
    for (let y = ya; y <= yb + 0.01; y += 1.8) put('metal', box(xf + 0.2, y - 0.06, G0, xf + 0.35, y + 0.06, G0 + 2.8));
    put('concrete', box(xf, ya - 1, G0 - 0.2, x1 + 2.5, yb + 1, G0 + 0.12));

    vans(G0,put,CARS_4TSU);
  }
}

function hall(F,top,G0,put){
  const P=[F[0],F[1],F[2],[77,191.3]],zl=G0+12;
  {const S=[[77,191.3],...F.slice(2)],q=prism(S,G0-.3,zl);put('tile',q.walls);put('hallTan',q.cap);
    for(let i=1;i<S.length;i++)put('hallPale',boxGeo(...S[i-1],...S[i],.4,zl-.05,zl+.3))
    put('fascia',box(-3.2,183.95,G0,-1.4,184.4,G0+2.2));put('fascia',box(6.4,184.1,G0+3.4,7.4,184.5,G0+4.6))}
  const n=P.length;
  const cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
  const rmean = P.reduce((a, [x, y]) => a + Math.hypot(x - cx, y - cy), 0) / n, lob = 11.7, zr = G0 + lob;
  let pr = prism(scaleP(P, 1 - 3 / rmean), G0 - 0.2, zr); put('lobby', pr.walls);
  const Pc = scaleP(P, 1 + 0.3 / rmean);
  for (let i = 0; i < Pc.length; i++) {
    const [ax, ay] = Pc[i], [bx, by] = Pc[(i + 1) % Pc.length], L = Math.hypot(bx - ax, by - ay);
    const nc = Math.max(1, Math.round(L / 9));
    for (let k = 0; k < nc; k++) { if (L < 5 && k > 0) break; const t = k / nc, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; put('hallCol', box(x - 1.0, y - 1.0, G0 - 0.2, x + 1.0, y + 1.0, zr)); }
  }
  const Pb = scaleP(P, 1 + 1.2 / rmean), Ps = scaleP(P, 1 + 1.9 / rmean);
  pr = prism(Pb, zr, zr + 1.3); put('slate', pr.walls);
  for (let i = 0; i < Pb.length; i++) {
    const [ax, ay] = Pb[i], [bx, by] = Pb[(i + 1) % Pb.length], L = Math.hypot(bx - ax, by - ay);
    for (let t = 0.6; t < L - 0.3; t += 1.4) { const x = ax + (bx - ax) * t / L, y = ay + (by - ay) * t / L; put('slate', box(x - 0.22, y - 0.22, zr - 0.55, x + 0.22, y + 0.22, zr)); }
  }
  pr = prism(Ps, zr + 1.3, zr + 3.3); put('white', pr.walls); put('white', pr.cap);

  for(const [p,z] of [[Ps,zr+1.3],[P,zr]]){
    put('white',surface(p,z,null,true));
  }
  const zs = zr + 3.3, vol = (x0, y0, x1, y1, z, roof = 'hallPale') => {
    const pr = prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], zl - .1, z); put('tile', pr.walls); put(roof, pr.cap);
    for (const b of [[x0, y0, x1, y0 + .5], [x0, y1 - .5, x1, y1], [x0, y0, x0 + .5, y1], [x1 - .5, y0, x1, y1]]) put('hallPale', box(b[0], b[1], z - .02, b[2], b[3], z + .45));
  };
  put('hallRoof', surface([[39.6, 167.4], [76.6, 167.4], [76.6, 190.6], [39.6, 190.6]], zs + .05));

  vol(16, 191.4, 64, 250.4, top); vol(-5, 198, 16.1, 239.5, top - 1.6); vol(10, 201, 16.2, 239, top - .9);
  vol(63.9, 191.4, 77, 211, top - 3.2); vol(64.5, 211, 77, 250.4, top + 1.6);
  put('gray', box(70, 227, top + 1.6, 74, 232, top + 4.2)); put('dish', box(69, 220, top + 1.6, 73, 224, top + 3.4));
  put('tile', box(-3, 185.2, zl, 13.5, 188.4, zl + 2.4)); put('hallTan', box(-3.1, 185.1, zl + 2.4, 13.6, 188.5, zl + 2.7));
  put('fascia', box(66.4, 191.2, zs + 1, 70, 191.6, top - 6.2));
  for (let x = 24; x < 27; x += .9) for (let y = 206; y < 232; y += 4.3) put('metal', box(x - .05, y - .05, top, x + .05, y + .05, top + 5));
  for (const z of [1.6, 3.3, 5]) for (const x of [24, 25.8]) put('metal', box(x - .06, 206, top + z - .1, x + .06, 227.6, top + z));
}

export function buildCampus(D,campusGrp,mats,game){
  campusGrp.name='campus';
  const G0 = D.ground_z, add = {}; const put = (k, g) => { if (g) (add[k] ||= []).push(g); };
  const tower = D.campus.find(q => q.k === 'tower');

  towerTop(D,tower,put,campusGrp,mats.campus.aviation,game.AVI);
  towerBody(tower,G0,put);

  for(const [id,q] of D.campus.entries()){
    let P = q.p.map(p => [p[0], p[1]]); const top = q.top;
    const low = Math.min(G0, ...P.map(([x, y]) => groundAt(x, y)));
    if (top <= low + 5 || top <= 1.5 || P.length < 3) { if (q.wall !== 'fenceTeal' || top <= G0 + 0.5) continue; }
    const n = P.length; let area = 0; for (let i = 0; i < n; i++) area += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; area = Math.abs(area) / 2;

    if(q.k==='tower'||q.k==='antenna')continue;
    if(q.k==='hall'){hall(P,top,G0,put);continue;}
    const wall=q.wall||'nhk';
    const pr = prism(P, q.bottom ?? (low < G0 - 0.05 ? low - 1.5 : G0 - 0.2), top);
    if (q.bottom) put('gray', surface(P, q.bottom, null, true));
    put(wall, wall === 'nhk' ? withBid(pr.walls, 40 + P.length) : pr.walls);
    put(q.k === 'nhk' || q.roof === 'green' ? 'roofGreen' : 'roof', pr.cap);

    const units=[];
    if (area > 200 && !q.ground) for (let i = 0; i < P.length; i++) put(q.parapet || 'roof', boxGeo(P[i][0], P[i][1], P[(i + 1) % P.length][0], P[(i + 1) % P.length][1], 0.35, top, top + 1.1));
    if (area > 800 && id === 1) {
      let s4 = Math.floor(area); const r4 = () => (s4 = (s4 * 48271) % 2147483647) / 2147483647;
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]); const X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
      for (let k = 0, made = 0; k < 40 && made < Math.min(8, area / 600); k++) {
        const x = X0 + (X1 - X0) * (0.15 + 0.7 * r4()), y = Y0 + (Y1 - Y0) * (0.15 + 0.7 * r4()), w = 2 + r4() * 4, d = 2 + r4() * 3;
        if (!inPoly(x, y, P)) continue;
        units.push({x,y,w,d});
        put('dish', box(x - w / 2, y - d / 2, top, x + w / 2, y + d / 2, top + 1.2 + r4() * 1.8)); made++;
      }
    }

  }
  for (const [x, y, z] of (D.dishes || [])) {
    const dg = new THREE.CylinderGeometry(2.2, 0.5, 1.2, 14); dg.rotateZ(-Math.PI / 2 - 0.5); dg.rotateY(Math.PI * 0.8); dg.translate(x, z + 3.0, -y); put('dish', dg);
    put('metal', box(x - 0.3, y - 0.3, z, x + 0.3, y + 0.3, z + 2.6));
  }

  entrances(G0,put,game);
  for(const [k,gs] of Object.entries(add)){
    const mesh=batch(campusGrp,k,gs,mats.campus[k==='antenna'?'dish':k],k!=='lobby' && mats.campusLine);
    if(k==='antenna')mesh.receiveShadow=false;
    if(k==='lobby'||k==='fascia')mesh.castShadow=true;
    if(k==='pedestal') mesh.material.userData.shadowStrength=.32;
  }
  mergeLines(campusGrp);
}

export {dish};
