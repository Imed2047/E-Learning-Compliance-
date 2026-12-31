// Personnages assemblés à partir des pièces sculptées de perso/p/.
import * as THREE from 'three';
import { demarche } from './demarche.js';
import { cv, tex, rng, lerp, rythme } from './kit.js';
import { decoder, monter, planche, peauFace, luit, eclat, accorde, REF, PEAU } from './perso3d.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, BASE = ['tete', 'mainL', 'mainR', 'chaussures'];
const H = ['manteau', 'col', 'boutons', 'jambes', 'bas'], R = ['manteau', 'col', 'robe'];
// Rempli par skieurs.js : pièces et couleurs de chaque personnage.
export const QUI = {};
const souple = o => o.souple || !o.enfant, base = o => souple(o) ? ['tete', 'mainLd', 'mainRd', 'chaussures'] : BASE;
const lin = c => new THREE.Color(c).multiplyScalar(1.25), PIECES = {}; let OS;
const lit = n => PIECES[n] ||= fetch(`perso/p/${n}.json`).then(r => { if (!r.ok) throw Error(n + ' ' + r.status); return r.json(); }).then(p => n === 'os' ? p : decoder(p));
export async function chargerGens(L) { // ne charge que les pièces utiles à cette mission
  const n = new Set(L.flatMap(q => [...base(QUI[q]), ...QUI[q].p])); OS = await lit('os'); const l = [...n], v = await Promise.all(l.map(lit)); const D = Object.fromEntries(l.map((k, i) => [k, v[i]])); return (q, o) => gens(D, { ...QUI[q], ...o });
}
let fibre, trame; const reliefs = () => { fibre ||= tex(cv(128, 128, g => { g.fillStyle = '#888'; g.fillRect(0, 0, 128, 128); const r = rng(3); for (let i = 0; i < 420; i++) { const v = 60 + r() * 150 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(r() * 128, 0, 1 + r() * 2, 128); } }), false); };
function gens(D, o) {
  reliefs(); const { face, peindre, J: Jf } = peauFace({ homme: o.homme, iris: o.iris, poil: o.hair, taille: o.taille || 1024 }), main = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .7, specularIntensity: .15, ...eclat('#ff9a70', .35, .5) }), hair = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, bumpMap: fibre, bumpScale: 1.2, ...eclat('#c98a5a', .3, .4) }); luit(main, '.30, .22, .17'); luit(hair, '.50, .42, .36');
  const T = (c, x) => () => luit(new THREE.MeshPhysicalMaterial({ color: lin(c ?? 0xffffff), vertexColors: true, roughness: .72, ...eclat('#ffffff', .25, .5), ...x }), '.16, .15, .14');
  let kH = [1, 1, 1], kP = [1, 1, 1]; const mats = { visage: k => { face.color.setRGB(...k); return face; }, main: k => { kP = k; return main; }, cheveux: k => { kH = k; return hair; }, haut: T(o.haut), pantalon: T(o.bas), maille: T(o.haut, { roughness: .9, side: 2 }), chaussures: T(o.pied, { roughness: .5 }), coiffe: T(o.coiffe), cape: T(o.cape, { side: 2 }), echarpe: T(o.echarpe), noeuds: T(0xd2323a), ceinture: T(o.ceinture, { roughness: .5 }), blanc: T(0xe8e4dc), galon: T(0xd0d0d0), boutons: T(0xc08a30, { metalness: .8, roughness: .3 }), lunettes: T(0x2a2226, { roughness: .25 }) };
  if (o.mats) Object.assign(mats, o.mats(T));
  const [g, B] = monter({ os: OS, pieces: [...base(o), ...o.p].map(k => D[k]) }, mats), J = g.userData; Object.assign(J, { neuf: 1, head: B.tete, body: B.corps, talk: 0 });
  const skin = c => { const a = accorde(c, REF.skin, PEAU), gr = (a.r + a.g + a.b) / 3; for (const k of 'rgb') a[k] += (gr - a[k]) * .10; peindre('#' + a.getHexString()); main.color.setRGB(a.r * kP[0], a.g * kP[1], a.b * kP[2]); }, chev = c => { const a = new THREE.Color(c); a.multiplyScalar(1.15); for (const k of 'rgb') a[k] = Math.max(a[k], .02); hair.color.setRGB(a.r * kH[0], a.g * kH[1], a.b * kH[2]); }; skin(o.skin ?? REF.skin); chev(o.hair ?? REF.hair); J.mats = { skin: { color: { set: skin } }, hair: { color: { set: chev } } };
  let y0 = 0; if (!o.enfant) { // un adulte : jambes plus longues, tête plus petite, épaules plus larges
    const e = .10, k = o.homme ? 1.07 : 1; for (const s of 'LR') { B['genou' + s].position.y -= e; B['pied' + s].position.y -= e; B['avant' + s].position.y -= .03; B['bras' + s].position.x *= k; for (const n of ['genou', 'pied']) B[n + s].userData.r.copy(B[n + s].position); } B.tete.scale.setScalar(.84); B.tete.position.y += .012; y0 = 2 * e; const G = new THREE.Group(); G.scale.set(1.18 * k, 1.18, 1.18); g.add(G); G.add(B.corps); }
  let tk = 0, bt = 0, bm = 0; const se = o.seed ?? (o.haut % 97) / 9; J.anim = (t, sp, joy = 0) => {
    const w = Math.min(sp / 4.6, 1.25), p = J.ph = (J.ph || 0) + sp * rythme(J, t) * (o.enfant ? .0475 : .038), q = p * 1.9, saut = joy ? Math.abs(S(t * 6 + se)) : 0, rb = o.p.includes('robe') ? .45 : 1; tk = lerp(tk, J.talk > .05 ? 1 : 0, .1);
    [['L', 0], ['R', PI]].forEach(([k, d]) => { const h = B['hanche' + k], n = B['genou' + k], f = B['pied' + k], j = joy ? Math.max(0, S(t * 6 + d + se)) * rb : 0; h.rotation.x = -S(q + d) * .62 * w * rb - j * .4; n.rotation.x = Math.max(0, C(q + d)) * .95 * w * rb + j * .7; f.rotation.x = -(h.rotation.x + n.rotation.x) * .45; });
    [['L', 0, 1], ['R', PI, -1]].forEach(([k, d, s]) => { const a = B['bras' + k], f = B['avant' + k], g = s > 0; a.rotation.x = joy ? -2.5 + S(t * 9 + d + se) * .3 : S(q + d) * .5 * w + S(t * 1.7 + d + se) * .02 - tk * (g ? .38 + S(t * 3.1) * .16 : .12 + Math.max(0, S(t * 1.9)) * .25); f.rotation.x = joy ? -.25 : -.12 - w * .7 - tk * (g ? .75 + S(t * 4.3) * .25 : .25 + Math.max(0, S(t * 1.9)) * .4); a.rotation.z = joy ? s * .10 : s * -.05; f.rotation.z = tk * -.18 * s; });
    B.corps.position.y = y0 + Math.abs(S(q)) * .04 * w + saut * .12; B.corps.rotation.z = S(q) * .025 * w; const X = B.tor; X.rotation.x = w * .08; X.rotation.y = S(q) * .09 * w + S(t * .4 + se) * .03; X.scale.y = 1 + S(t * 2.1 + se) * .006;
    const h = B.tete; h.rotation.y = lerp(h.rotation.y, (1 - w) * S(t * .5 + se) * .2, .1); h.rotation.x = tk * S(t * 5) * .03; h.rotation.z = joy ? S(t * 6 + se) * .11 : tk * S(t * 2.3) * .05 + S(t * .37 + se) * .025;
    const cl = ((t + se) % 4.3) < .15, v = J.talk; if (t - bt > .07 || t < bt) { bt = t; bm = v < .08 ? 0 : v < .3 ? 1 : v < .55 ? (S(t * 23) > 0 ? 3 : 1) : 2; } Jf(joy ? 2 : cl ? 1 : 0, joy ? 2 : bm);
  }; if (souple(o)) demarche(g, B, { seed: se, face: Jf, y0, ...(o.enfant ? {} : { ech: 1.18, pas: o.p.includes('robe') ? 1.05 : 1.5 }) }); J.anim(0, 0); return g;
}
