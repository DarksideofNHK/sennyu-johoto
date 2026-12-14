import * as THREE from 'three';
import { buildCampus, dish } from './campus.js';
import { buildSite } from './site.js';
import { buildJoho } from './joho.js';
import { materials } from './materials.js';
import { batch, mergeLines } from './geometry.js';
import { west, westTrees } from './west.js';
import { south, southTrees } from './south.js';
import { north, gardenTrees } from './north.js';
import { roofs } from './roofs.js';
import { plazaFront } from './plaza.js';
import { GZ, groundAt } from './terrain.js';
export { parkCrown, streetCrown, addBranches } from './site.js';
export { dz } from './terrain.js';

const load = async f => {
  const r = await fetch(new URL(f, import.meta.url));
  if (!r.ok) throw new Error('外観データを読み込めません ' + f + ' ' + r.status);
  return r.json();
};
const extra = await load('./exterior.json');

export const TOWER_WING = { x0: -42.6, x1: -39.8, y0: 167, y1: 197.2, top: GZ + 3.2 };
export const CARS_4TSU = [[-35.2, 186.3], [-35.2, 190], [-35.2, 193.6]];

export const campusTrees = [...westTrees, ...southTrees, ...gardenTrees].map(([x, y, h, r, z]) => [x, y, h, r, z ?? groundAt(x, y)]);

const FRONT = { x0: -41.5, x1: -32.5, y0: 110, y1: 142 };
export const context = list => list.filter(({ p }) => !p.every(([x, y]) => x > FRONT.x0 && x < FRONT.x1 && y > FRONT.y0 && y < FRONT.y1));

const solid = extra.solid || { x0: 0, y0: 0, w: 0, h: 0, res: 1, top: [], bot: [], walk: [] };
const unpack = a => { const out = []; for (let i = 0; i < a.length; i += 2) for (let n = a[i]; n > 0; n--) out.push(a[i + 1]); return out; };
export function blockWalk(mask) {
  let k = 0; const a = solid.walk;
  for (let i = 0; i < a.length; i += 2) { if (a[i + 1]) mask.fill(a[i + 1] - 1, k, k + a[i]); k += a[i]; }
}
export function heights(obs, obb, idx, res) {
  const { x0, y0, w, h, res: r } = solid, top = unpack(solid.top), bot = unpack(solid.bot), s = Math.min(r, res);
  for (let y = y0 + s / 2; y < y0 + h * r; y += s) for (let x = x0 + s / 2; x < x0 + w * r; x += s) {
    const i = Math.floor((y - y0) / r) * w + Math.floor((x - x0) / r), t = top[i]; if (!t) continue;
    const k = idx(x, y); if (k < 0) continue;
    if (t / 10 > obs[k]) obs[k] = t / 10; if (bot[i] / 10 < obb[k]) obb[k] = bot[i] / 10;
  }
}

export function install(game) {
  const { D, outside, campusGrp } = game;

  const data = { ...D, campus: extra.campus, floors: extra.floors, slabs: extra.slabs, roofs: extra.roofs, facade_extra: extra.facade_extra, top: extra.top, planters: extra.planters, paving: extra.paving };
  const mats = materials(game);
  outside.add(buildSite(data, mats));
  buildCampus(data, campusGrp, mats, game);
  const parts = {}, put = (k, g) => { if (g) (parts[k] ||= []).push(g); };
  west(put); roofs(put, dish); north(put); plazaFront(put, GZ); south(put, GZ);
  for (const [k, gs] of Object.entries(parts)) {
    const mat = mats.west[k] || mats.campus[k]; if (!mat) throw new Error('材質がありません ' + k);
    batch(campusGrp, 'x-' + k, gs, mat, k !== 'hedge' && mats.campusLine);
  }
  mergeLines(campusGrp);
  return buildJoho(data, mats);
}
