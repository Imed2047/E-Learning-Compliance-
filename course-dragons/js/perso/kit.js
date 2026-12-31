// Outils communs : textures peintes à la main sur canvas, et assemblage de géométries.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const R = rng(1889);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
export function tex(c, srgb = true, rx = 1, ry = rx) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function grain(g, w, h, amt, seed = 5) {
  const d = g.getImageData(0, 0, w, h), a = d.data, r = rng(seed);
  for (let i = 0; i < a.length; i += 4) { const n = (r() - .5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  g.putImageData(d, 0, 0);
}
export function blotch(g, w, h, n, col, rmin, rmax, seed = 9) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = lerp(rmin, rmax, r());
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const G = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); G.addColorStop(0, col); G.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = G; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2);
    }
  }
}
// Transforme une image de hauteur (gris) en carte de relief.
export function relief(c, k = 2) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data;
  return cv(w, h, g => {
    const o = g.createImageData(w, h), H = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (H(x - 1, y) - H(x + 1, y)) * k, dy = (H(x, y + 1) - H(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255;
    }
    g.putImageData(o, 0, 0);
  });
}

const Q = new THREE.Quaternion(), EU = new THREE.Euler(), M = new THREE.Matrix4(), V = (x, y, z) => new THREE.Vector3(x, y, z);
export { V };
// Les pôles des capsules et des tours ont une normale nulle : sur une vraie carte graphique cela donne
// des pixels invalides, que le halo lumineux étale en taches noires. On leur rend une direction.
export function healNormals(g) {
  const n = g.attributes.normal, p = g.attributes.position; if (!n || g.userData.healed) return g; g.userData.healed = true; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > .01) continue; v.fromBufferAttribute(p, i).sub(c); if (!(v.length() > 1e-6)) v.set(0, 1, 0); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } n.needsUpdate = true; return g;
}
// Dernier filet : aucun matériau ne peut écrire une couleur invalide ou infinie.
THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'if (any(isnan(outgoingLight)) || any(isinf(outgoingLight))) outgoingLight = diffuseColor.rgb * .5;\ngl_FragColor = vec4( clamp( outgoingLight, 0., 40. ), clamp( diffuseColor.a, 0., 1. ) );');
// Accumule des pièces par matériau puis les fusionne : peu d'appels de dessin, beaucoup de détails.
export class Kit {
  constructor() { this.p = {}; }
  add(k, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    healNormals(geo); let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    g.applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), V(sx, sy, sz)));
    (this.p[k] ||= []).push(g); return this;
  }
  box(k, w, h, d, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.add(k, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  cyl(k, r1, r2, h, x, y, z, seg = 14) { return this.add(k, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z); }
  lathe(k, pts, x = 0, y = 0, z = 0, seg = 28) { return this.add(k, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), x, y, z); }
  geos(tri = {}) {
    const out = {};
    for (const k in this.p) { const g = mergeGeometries(this.p[k]); if (tri[k]) triUV(g, tri[k]); out[k] = g; }
    return out;
  }
  build(mats, tri = {}) {
    const G = new THREE.Group(), gs = this.geos(tri);
    for (const k in gs) { const m = new THREE.Mesh(gs[k], mats[k]); m.castShadow = !mats[k].transparent; m.receiveShadow = true; m.name = k; G.add(m); }
    return G;
  }
}
export function triUV(g, s) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) u.setXY(i, p.getX(i) * s, p.getZ(i) * s);
    else if (ax > az) u.setXY(i, p.getZ(i) * s, p.getY(i) * s); else u.setXY(i, p.getX(i) * s, p.getY(i) * s);
  }
}
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
// Fusionne les petites pièces de chaque articulation d'un personnage.
export function compact(root, keep = []) { root.updateMatrixWorld(true); const gs = []; root.traverse(o => o.isGroup && gs.push(o)); for (const g of gs) { const by = new Map(); for (const m of g.children) if (m.isMesh && !m.children.length && !m.geometry.attributes.color && !keep.includes(m)) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); } for (const [mt, l] of by) { if (l.length < 2) continue; const ge = mergeGeometries(l.map(m => { m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q.applyMatrix4(m.matrix); })); const o = new THREE.Mesh(ge, mt); o.castShadow = l[0].castShadow; o.receiveShadow = true; l.forEach(m => g.remove(m)); g.add(o); } } return root; }

// Les pas suivent le temps réel, pas le nombre d'images : même cadence sur un appareil lent ou rapide (1 = un soixantième de seconde).
export const rythme = (J, t) => { const k = J.tq == null ? 1 : Math.min(6, Math.max(0, (t - J.tq) * 60)); J.tq = t; return k; };
