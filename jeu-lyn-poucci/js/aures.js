// Les habitants de Khenchela : fennec, cigogne, porc-épic, lionceau de pierre, et leurs hôtes humains.
import * as THREE from 'three';
import { mat, V, cv, tex, rng, grain, blotch } from './kit.js';
import { G, add, sph, cap, lat, soft, look, blink, mouth, lock, fur, black, human } from './characters.js';
import { four, snout, pair } from './animals.js';
const PI = Math.PI, S = Math.sin, C = Math.cos, bande = (l, n = 64) => tex(cv(64, n, g => { const h = n / l.length; l.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h, 64, h + 1); }); }));

export const fennec = () => four({ a: 0xeac68e, b: 0xfff6e6, d: 0xd9ab70, y: .27, k: .9, seed: 3 }, (J, h, b) => { // de très grandes oreilles, et un bonnet entre les deux
  fur(add(h, sph, J.A, 0, 0, 0, .13, .112, .115), .013, 5); add(h, new THREE.ConeGeometry(.055, .13, 18), J.B, 0, -.035, .115, 1, 1, .85, PI / 2); add(h, sph, black, 0, -.028, .182, .017, .014, .014); J.mouth = mouth(h, -.066, .118, .02); J.ore = [];
  const O = lat([[.001, -.02], [.052, .02], [.078, .1], [.07, .2], [.036, .29], [.001, .335]], 22), ro = soft(0xf0b8a0); pair(s => { fur(add(h, sph, J.B, s * .068, -.035, .06, .054, .05, .054), .012, 4); J.eyes.push(look(h, s * .058, .022, .09, .036, 0x4a2a12, J.A, s * .35)); const e = G(h, s * .085, .055, -.01); e.rotation.z = -s * .48; add(e, O, J.A, 0, 0, 0, 1, 1, .32); add(e, O, ro, 0, .025, .014, .72, .82, .2); for (let i = 0; i < 4; i++) lock(e, J.B, [[-s * .045, .03 + i * .03, .02], [-s * .02, .07 + i * .035, .045], [s * .012, .1 + i * .035, .035]], .013, 6); J.ore.push([e, s]); });
  const c = soft(0xc8322e); fur(add(h, new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), c, 0, .066, -.012, .075, .085, .075), .008, 4); add(h, new THREE.TorusGeometry(.074, .017, 10, 28), soft(0xfff6df), 0, .072, -.012, 1, 1, 1, PI / 2); fur(add(h, sph, soft(0xffffff), 0, .16, -.012, .03), .01, 4);
  add(b, new THREE.TorusGeometry(.082, .036, 10, 28), c, 0, .1, .17, 1, 1, .9, PI / 2 - .5); add(b, new THREE.BoxGeometry(.055, .17, .02), c, .06, .0, .235, 1, 1, 1, -.2, 0, .15);
  const t = J.tail = G(b, 0, .03, -.19); fur(add(t, lat([[.001, 0], [.04, .05], [.075, .17], [.05, .28], [.001, .33]], 18), J.A, 0, 0, 0, 1, 1, 1, -1.1), .02, 5); add(t, sph, mat(0x3a2418), 0, .145, -.285, .032, .032, .045, .5);
  J.extra = (t, joy) => J.ore.forEach(([e, s], i) => { e.rotation.z = -s * (.48 + (joy ? S(t * 9) * .18 : Math.max(0, S(t * 1.7 + i * 2) - .82) * 1.3)); e.rotation.x = joy ? 0 : S(t * 26) * .02 * (S(t * .8) > .3 ? 1 : 0); });
});

export function cigogne() { // longues pattes, long bec : elle claque, clac-clac-clac
  const g = G(), J = g.userData, A = soft(0xffffff, { sheen: .8 }), N = soft(0x1b1d24, { roughness: .4 }), R = mat(0xd9402a, { roughness: .35 }), b = G(g, 0, .74, 0); Object.assign(J, { body: b, eyes: [], w: [], legs: [], talk: 0 });
  fur(add(b, sph, A, 0, 0, 0, .155, .15, .25, -.2), .014, 5); for (let i = -2; i < 3; i++) add(b, sph, N, i * .035, .015, -.27, .026, .012, .14, .35, i * .1);
  pair(s => { const W = G(b, s * .13, .06, .02); add(W, sph, A, s * .015, -.03, -.05, .035, .1, .2, -.2); for (let i = 0; i < 6; i++) add(W, sph, N, s * .03, -.03 - i * .014, -.17 - i * .012, .013, .024, .16, -.28 - i * .03); J.w.push([W, s]); const l = G(g, s * .055, .66, .0); add(l, sph, A, 0, .02, 0, .045, .075, .055); add(l, cap(.013, .24), R, 0, -.14, 0); const k = G(l, 0, -.3, 0); add(k, sph, R, 0, 0, 0, .021); add(k, cap(.012, .27), R, 0, -.16, 0); for (const q of [-.5, 0, .5]) add(k, cap(.009, .075), R, q * .045, -.345, .04, 1, 1, 1, PI / 2, 0, -q); J.legs.push([l, k]); });
  add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, .03, .17), V(0, .14, .25), V(0, .28, .23), V(0, .4, .24)]), 18, .052, 14), A); for (let i = 0; i < 7; i++) lock(b, A, [[(i - 3) * .02, .14, .28], [(i - 3) * .026, .05, .31], [(i - 3) * .02, -.06, .29]], .022, 6);
  const h = J.head = G(b, 0, .43, .25); fur(add(h, sph, A, 0, 0, 0, .078, .074, .088), .009, 4); J.bec = [0, 1].map(k => { const q = G(h, 0, -.012, .065); add(q, new THREE.ConeGeometry(.024, .3, 12), R, 0, k ? -.011 : .006, .14, 1, 1, .7, PI / 2); return q; }); pair(s => { add(h, sph, N, s * .058, .008, .048, .024, .02, .028); J.eyes.push(look(h, s * .058, .014, .054, .027, 0x3a2414, A, s * .75, true)); });
  // un petit foulard brodé de Babar
  const f = mat(0xffffff, { map: bande(['#c8322e', '#c8322e', '#e9b23a', '#2b2a2e', '#c8322e', '#fff6df', '#c8322e']), roughness: .8 }); add(b, new THREE.TorusGeometry(.06, .022, 10, 26), f, 0, .3, .232, 1, 1, .9, PI / 2 + .1); add(b, new THREE.ConeGeometry(.06, .13, 4, 1), f, 0, .23, .29, 1, 1, .25, PI - .2, PI / 4);
  J.anim = (t, sp, joy) => { const vol = sp > 3, clac = joy || (t % 6) < .7 ? Math.abs(S(t * 26)) : 0, u = vol ? 0 : 1; J.happy = joy; blink(J, t, 1.3); J.bec[0].rotation.x = -Math.max(clac * .2, J.talk * .26); J.bec[1].rotation.x = Math.max(clac * .24, J.talk * .3); J.w.forEach(([W, s]) => { W.rotation.z = vol ? s * (1.2 + S(t * 9) * .75) : joy ? s * (.7 + S(t * 8) * .5) : S(t * 1.4) * .02; W.scale.x = vol || joy ? 5 : 1; }); J.legs.forEach(([l, k], i) => { l.rotation.x = vol ? 1.3 : i && !joy ? -.75 * u : 0; k.rotation.x = vol ? .2 : i && !joy ? 2.1 * u : 0; }); b.position.y = .74 + (joy ? Math.abs(S(t * 6)) * .14 : 0); h.rotation.x = joy ? S(t * 5) * .4 - .2 : S(t * .6) * .1; h.rotation.y = S(t * .45) * .5; }; return g;
}

export const porcepic = () => four({ a: 0x4a3a34, b: 0x7a6458, d: 0x2e2420, y: .24, k: 1.08, seed: 5 }, (J, h, b) => { // de longs piquants rayés, et une queue qui fait cling-cling
  const m = mat(0xffffff, { map: bande(['#f6efe0', '#2a2220', '#2a2220', '#f3e9d6', '#2a2220', '#2a2220', '#f6efe0', '#f6efe0'], 128), roughness: .4 }), r = rng(8), dos = J.dos = G(b, 0, .03, -.04), Q = new THREE.ConeGeometry(.0105, .36, 6); Q.translate(0, .17, 0);
  for (let i = 0; i < 260; i++) { const a = r() * PI * 1.08 - .04 * PI, z = r() * 1.9 - 1.15, q = Math.sqrt(Math.max(0, 1 - Math.min(1, z * z))), x = C(a) * q, y = Math.abs(S(a)) * q, k = .55 + r() * .75, c = add(dos, Q, m, x * .13, y * .12, z * .2 - .02, 1, k, 1); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(x * .75, y * .8 + .12, -.95 - z * .1).normalize()); }
  for (let i = 0; i < 22; i++) { const a = (i / 21 - .5) * 2.2, c = add(h, Q, m, S(a) * .06, .09, -.05, .7, .5 + (i % 3) * .1, .7); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(S(a) * .8, .9, -.75).normalize()); }
  fur(add(h, sph, J.A, 0, .0, 0, .118, .108, .125), .013, 5); snout(J, h, .066, .095, 0x1c1210, -.022); pair(s => { J.eyes.push(look(h, s * .06, .038, .088, .029, 0x5a3216, J.A, s * .4)); add(h, sph, J.B, s * .098, .052, -.02, .032, .036, .014); add(h, new THREE.BoxGeometry(.018, .042, .01), mat(0xffe7b0), s * .0105, -.085, .148); for (const k of [-1, 0, 1]) add(h, cap(.0016, .1), mat(0xf6efe0), s * .1, -.03 + k * .014, .11, 1, 1, 1, 0, 0, PI / 2 + k * .14 * s); });
  const e = soft(0x2f7a8a); add(b, new THREE.TorusGeometry(.098, .034, 10, 28), e, 0, .1, .2, 1, 1, .9, PI / 2 - .5); add(b, new THREE.BoxGeometry(.055, .16, .02), e, .07, -.01, .27, 1, 1, 1, -.2, 0, .15);
  const t = J.tail = G(b, 0, .0, -.27); for (let i = 0; i < 12; i++) add(t, cap(.009, .07), mat(0xfff6e2), S(i * 1.9) * .028, C(i * 1.9) * .025, -.05, 1, 1, 1, PI / 2 + S(i) * .25); J.extra = (t, joy) => { dos.scale.setScalar(joy ? 1.12 + S(t * 14) * .04 : 1 + S(t * 2.2) * .012); };
});

export function lionceau() { // une petite statue gardienne, qui bouge quand on ne la regarde pas
  const R = tex(cv(256, 256, g => { g.fillStyle = '#dbb27a'; g.fillRect(0, 0, 256, 256); blotch(g, 256, 256, 26, 'rgba(120,80,40,.25)', 12, 60, 4); blotch(g, 256, 256, 16, 'rgba(255,240,205,.4)', 10, 44, 7); g.strokeStyle = 'rgba(90,58,28,.75)'; g.lineWidth = 2; const r = rng(6); for (let i = 0; i < 5; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += r() * 34 - 17, y += r() * 30); g.stroke(); } grain(g, 256, 256, 34); }));
  const g = four({ a: 0xffffff, b: 0xffffff, y: .33, k: 1.02, seed: 7 }, (J, h, b) => {
    const cr = mat(0xc08a4c, { map: R, roughness: .85 }), r = rng(3); add(h, sph, J.A, 0, 0, 0, .145, .13, .125); for (const [n, d, s] of [[13, .155, .058], [10, .115, .05]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + d * 9; add(h, new THREE.DodecahedronGeometry(s, 0), cr, C(a) * d, .012 + S(a) * d * .98, -.055 - (d < .13 ? .06 : 0), 1, 1, .8, r() * 3, r() * 3); }
    snout(J, h, .07, .098, 0x5a3620, -.036); pair(s => { J.eyes.push(look(h, s * .062, .034, .1, .034, 0xe8941c, J.A, s * .35)); add(h, sph, J.A, s * .108, .108, .012, .042, .044, .02); add(h, sph, cr, s * .108, .106, .024, .024, .026, .012); });
    const t = J.tail = G(b, 0, .05, -.21); add(t, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(), V(0, .02, -.2), V(0, .2, -.24)), 14, .019, 8), J.A); add(t, new THREE.DodecahedronGeometry(.052, 0), cr, 0, .22, -.24);
    // le socle gravé qu'il traîne encore au collier : un soleil d'or
    const or = mat(0xf0b840, { metalness: .9, roughness: .3, emissive: 0xffa020, emissiveIntensity: .25 }); add(b, new THREE.TorusGeometry(.108, .014, 8, 30), or, 0, .1, .2, 1, 1, .9, PI / 2 - .5); add(b, new THREE.CylinderGeometry(.036, .036, .012, 20), or, 0, .015, .268, 1, 1, 1, PI / 2 - .25);
  }), J = g.userData; for (const m of [J.A, J.B, J.D]) { m.map = R; m.sheen = 0; m.roughness = .92; m.color.set(m === J.B ? 0xfff2dc : 0xffffff); m.needsUpdate = true; } return g;
}

// ---------- Les hôtes ----------
const adulte = o => human({ legs: 0x4a3c30, shoe: 0x7a4a24, hat: 'none', ...o });
export const slimane = () => adulte({ beard: 1, style: 'court', hat: 'casquette', coat: 0x4a4e58, legs: 0x3a3630, skin: 0xc08a5c, hair: 0xd8d2c6, hatC: 0x5c5248 });
export const idir = () => adulte({ beard: 1, style: 'court', coat: 0x4f6a4a, legs: 0x2f3f5c, skin: 0xb07a4e, hair: 0x2a1c14 });
export const yamina = () => adulte({ style: 'long', coat: 0x2f6f8a, skin: 0xc99468, hair: 0x2a1a12, legs: 0x2c2f3a });
export function dounia() { // chapeau, foulard, gilet à poches et pinceau de fouille
  const g = adulte({ style: 'long', coat: 0xd9b980, legs: 0x5a6a4a, shoe: 0x6b4324, skin: 0xbd865a, hair: 0x1d120c, scarf: bande(['#2f7a8a', '#2f7a8a', '#fff6df', '#2f7a8a', '#e9b23a']) }), J = g.userData, c = soft(0xc9a468, { side: 2 }), h = G(J.head, 0, .115, -.02); h.rotation.x = -.1; add(h, lat([[.001, .15], [.09, .148], [.15, .11], [.172, .0], [.3, -.03], [.335, -.012]], 40), c); add(h, new THREE.CylinderGeometry(.172, .177, .035, 34, 1, true), mat(0x7a3b22), 0, .025, 0);
  const p = G(J.arms[0][1], 0, -.21, .05); p.rotation.x = 1.25; add(p, cap(.013, .13), mat(0xb8803f)); add(p, new THREE.CylinderGeometry(.018, .018, .03, 12), mat(0xd9dde2, { metalness: .8 }), 0, .09, 0); add(p, new THREE.CylinderGeometry(.032, .018, .07, 14), mat(0x3a2a1c, { roughness: 1 }), 0, .135, 0); return g;
}
