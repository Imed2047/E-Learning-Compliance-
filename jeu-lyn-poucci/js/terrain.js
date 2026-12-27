// Géographie de ce Paris miniature : la Seine, l'île, la butte, les ponts, les obstacles.
import { smooth, clamp } from './kit.js';
import { NAN as N, ECOLE, SORTIE, CAS } from './ville.js';
const E = ECOLE || SORTIE; // ni fleuve ni lac : un petit terrain fermé

export const RIVER_Y = -3.6, BRIDGES = N ? [] : [-105, -45, 5, 68], BOUNDS = SORTIE ? { x0: -62, x1: 62, z0: -66, z1: 40 } : E ? { x0: -91, x1: 91, z0: -71, z1: 43 } : N ? { x0: -160, x1: 160, z0: -120, z1: 146 } : { x0: -178, x1: 160, z0: -168, z1: 135 };
export const LAKE = { x: 98, z: 38, a: 24, b: 12 }, lakeD = (x, z, m = 0) => N && !E ? Math.hypot((x - LAKE.x) / (LAKE.a + m), (z - LAKE.z) / (LAKE.b + m)) : 9;
export const HILL = SORTIE ? { x: 47, z: -52, r: 5, R: 17, h: CAS === 'espace' ? 3.4 : 0 } : E ? { x: 64, z: -54, r: 4, R: 15, h: 2.2 } : N ? { x: 136, z: 84, r: 4, R: 30, h: 9 } : { x: 60, z: -135, r: 24, R: 62, h: 20 };
export const zc = x => { if (E) return -5000; if (N) return -140 + 7 * Math.sin(x / 60); const a = Math.min(Math.abs(x), 180); return 10 + 45 * (a / 180) ** 2 + (Math.abs(x) - a) * .5; };
export const hw = x => N ? 16 : 13 + 17 * Math.exp(-(((x - 95) / 42) ** 4));
export const onIsland = (x, z, m = 0) => !N && Math.abs((x - 95) / (36 + m)) ** 3 + Math.abs((z - zc(x)) / (16.5 + m)) ** 3 < 1;
export const inBand = (x, z, m = 0) => Math.abs(z - zc(x)) < hw(x) + m;
export const onBridge = (x, z) => inBand(x, z, 3) && BRIDGES.some(b => Math.abs(x - b) < 4.1);
export const wet = (x, z) => lakeD(x, z, .3) < 1 || inBand(x, z, .7) && !onIsland(x, z, -.9) && !onBridge(x, z);
export const landY = (x, z) => HILL.h * (1 - smooth(HILL.r, HILL.R, Math.hypot(x - HILL.x, z - HILL.z))) - (N ? 1.7 * (1 - smooth(.72, 1.12, lakeD(x, z))) : 0); // le sol, sans les ponts
export function groundY(x, z) {
  let y = landY(x, z);
  if (onBridge(x, z)) {
    const s = Math.abs(z - zc(x)), b = hw(x) + 3;
    if (Math.abs(x - 68) < 6) { const t = clamp((s - (13 + b) / 2) / ((b - 13) / 2), -1, 1); y = Math.max(y, .5 * (1 - t * t)); } // deux petits ponts vers l'île
    else y = Math.max(y, 1.3 * (1 - Math.min(1, s / b) ** 2));
  }
  return y;
}
// Obstacles : boîtes orientées et cercles.
export const obs = [];
export const addBox = (x, z, a, b, rot = 0, h = 20) => obs.push({ x, z, a, b, c: Math.cos(rot), s: Math.sin(rot), h, r: Math.hypot(a, b) });
export const addCirc = (x, z, r, h = 5) => obs.push({ x, z, circ: r, r, h });
export function hits(x, z, rad, y = 0) {
  for (const o of obs) {
    const dx = x - o.x, dz = z - o.z; if (o.h < y || dx * dx + dz * dz > (o.r + rad) ** 2) continue;
    if (o.circ) return true;
    if (Math.abs(dx * o.c - dz * o.s) < o.a + rad && Math.abs(dx * o.s + dz * o.c) < o.b + rad) return true;
  }
  return false;
}
export function push(p, rad) {
  for (const o of obs) {
    const dx = p.x - o.x, dz = p.z - o.z, d2 = dx * dx + dz * dz; if (d2 > (o.r + rad) ** 2) continue;
    if (o.circ) { const d = Math.sqrt(d2) || .01, k = (o.circ + rad) / d; p.x = o.x + dx * k; p.z = o.z + dz * k; continue; }
    let lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; const px = o.a + rad - Math.abs(lx), pz = o.b + rad - Math.abs(lz);
    if (px <= 0 || pz <= 0) continue;
    if (px < pz) lx += Math.sign(lx || 1) * px; else lz += Math.sign(lz || 1) * pz;
    p.x = o.x + lx * o.c + lz * o.s; p.z = o.z - lx * o.s + lz * o.c;
  }
}
export const blocked = (x, z, r = .6) => x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1 || wet(x, z) || hits(x, z, r);
export function free(x, z, r = 1.2) {
  for (let d = 0; d < 40; d += 1) for (let a = 0; a < 6.28; a += d ? 1.2 / d : 7) { const X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (!blocked(X, Z, r)) return [X, Z]; }
  return [x, z];
}
// Le flair de Poucci : chemin le plus court (A*) sur une grille de 2 m.
const C = 2, W = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / C), H = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / C); let grid;
const cell = (x, z) => clamp(Math.floor((x - BOUNDS.x0) / C), 0, W - 1) + W * clamp(Math.floor((z - BOUNDS.z0) / C), 0, H - 1);
const pos = i => [BOUNDS.x0 + (i % W + .5) * C, BOUNDS.z0 + (Math.floor(i / W) + .5) * C];
export function path(ax, az, bx, bz) {
  if (!grid) { grid = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) grid[i] = blocked(...pos(i), .7) ? 1 : 0; }
  const s = cell(...near(ax, az)), e = cell(...near(bx, bz)), g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const hE = i => Math.hypot(i % W - e % W, (i / W | 0) - (e / W | 0)), q = [[0, s]]; g[s] = 0;
  const up = v => { q.push(v); let i = q.length - 1; while (i) { const p = i - 1 >> 1; if (q[p][0] <= q[i][0]) break;[q[p], q[i]] = [q[i], q[p]]; i = p; } };
  const pop = () => { const t = q[0], l = q.pop(); if (q.length) { q[0] = l; let i = 0; for (; ;) { let m = i, a = 2 * i + 1; if (a < q.length && q[a][0] < q[m][0]) m = a; if (a + 1 < q.length && q[a + 1][0] < q[m][0]) m = a + 1; if (m === i) break;[q[m], q[i]] = [q[i], q[m]]; i = m; } } return t; };
  while (q.length) {
    const [, i] = pop(); if (done[i]) continue; done[i] = 1; if (i === e) break;
    const cx = i % W, cy = i / W | 0;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
      const X = cx + dx, Y = cy + dy; if (!dx && !dy || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const n = Y * W + X; if (grid[n] || dx && dy && (grid[cy * W + X] || grid[Y * W + cx])) continue;
      const c = g[i] + (dx && dy ? 1.414 : 1); if (c < g[n]) { g[n] = c; from[n] = i; up([c + hE(n), n]); }
    }
  }
  const out = [[bx, bz]]; let i = from[e]; if (i < 0 && e !== s) return null;
  while (i >= 0 && i !== s) { out.push(pos(i)); i = from[i]; } return out.reverse();
}
function near(x, z) { for (let r = 0; r < 14; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; const X = x + dx * C, Z = z + dz * C; if (!grid[cell(X, Z)]) return [X, Z]; } return [x, z]; }
