// Rokya, Aïcha et les adultes : les pièces sculptées de perso/p/ (outils/perso/gens.py) assemblées, colorées et animées comme Lyn.
import * as THREE from 'three';
import { demarche } from './demarche.js';
import { cv, tex, rng, lerp, rythme } from './kit.js';
import { decoder, monter, planche, peauFace, luit, eclat, accorde, REF, PEAU } from './perso3d.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, BASE = ['tete', 'mainL', 'mainR', 'chaussures'];
const H = ['manteau', 'col', 'boutons', 'jambes', 'bas'], R = ['manteau', 'col', 'robe'];
// Chaque personnage : pièces, puis couleurs (haut, pantalon, chaussures, coiffe, écharpe, cape, ceinture…)
export const QUI = {
  Y: { souple: 1, enfant: 1, p: ['boucles', 'couettes', 'noeuds', ...H, 'ceinture', 'echarpe'], haut: 0xf2b21c, bas: 0x7a4d8a, pied: 0xd2323a, ceinture: 0xb8741a, echarpe: 0xe0567a, iris: '#5a3018' },
  aicha: { souple: 1, enfant: 1, p: ['long', 'calotte', 'pull', 'col', 'jambes', 'bas', 'echarpe'], skin: 0xe0a87c, hair: 0x3a2016, haut: 0xaa3649, bas: 0x263c62, pied: 0xf0ece4, echarpe: 0xe8a020, iris: '#5a3a1c' },
  W: { p: ['court', 'calotte', 'toque', ...R, 'tablier'], skin: 0x8a5636, hair: 0x1d1310, haut: 0xd9688c, pied: 0x8a2a3a },
  B: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', ...H, 'ceinture'], skin: 0xe0aa80, hair: 0x8a8580, haut: 0x24406e, bas: 0x2a2d36, pied: 0x3a2a22, coiffe: 0x24406e, ceinture: 0x3a2a22 },
  g: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', ...H, 'ceinture'], skin: 0x8a5636, hair: 0x9a968e, haut: 0x2c3a68, bas: 0x232a48, pied: 0x22201f, coiffe: 0x232a48, ceinture: 0xd0a030 },
  v: { p: ['long', 'calotte', 'casquette', ...H, 'ceinture'], skin: 0xe8b48c, hair: 0xb0562a, haut: 0x4f7a3c, bas: 0x6b4f33, pied: 0x5a3a22, coiffe: 0x5a6b34, ceinture: 0x5a3a22, iris: '#3c6a3a' },
  m: { p: ['boucles', 'couettes', ...H, 'ceinture'], skin: 0xa9714b, hair: 0x1d1310, haut: 0x12869c, bas: 0x15333f, pied: 0xf2b632, ceinture: 0xf2b632 },
  s: { p: ['long', 'calotte', ...H, 'ceinture'], skin: 0xf2c7a5, hair: 0xd8b56a, haut: 0xf0f2f6, bas: 0xdfe3ea, pied: 0xd2323a, ceinture: 0xd2323a, iris: '#3a6a94' },
  E: { p: ['long', 'calotte', 'lunettes', ...R, 'ceinture'], skin: 0xd29a6c, hair: 0x2a1a12, haut: 0x7a4d8a, pied: 0x3a2a3a, ceinture: 0x4a2a5a },
  I: { homme: 1, p: ['boucles', 'barbe', 'lunettes', ...H], skin: 0xf2c7a5, hair: 0xa9652c, haut: 0x2f6b4f, bas: 0x3a3c46, pied: 0x5a3a24, iris: '#3c6a5a' },
  a: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', ...H, 'echarpe'], skin: 0xc08a5c, hair: 0xd8d4cc, haut: 0x4a4e58, bas: 0x3a3630, pied: 0x3a2a20, coiffe: 0x5c5248, echarpe: 0x7a8a94 },
  h: { homme: 1, p: ['court', 'calotte', 'barbe', 'pull', 'col', 'jambes', 'bas'], skin: 0xb07a4e, hair: 0x2a1c14, haut: 0x4f6a4a, bas: 0x2f3f5c, pied: 0x5a3a24 },
  t: { p: ['long', 'calotte', 'pull', 'col', 'jambes', 'bas'], skin: 0xc99468, hair: 0x2a1a12, haut: 0x2f6f8a, bas: 0x2c2f3a, pied: 0x8a5a3a },
  // Rouen : Sara, Riyad et Samy, puis les gens de la ville
  b: { souple: 1, enfant: 1, p: ['long', 'calotte', 'pull', 'col', 'jambes', 'bas'], skin: 0xf4cdac, hair: 0xe8bf62, haut: 0x2f8f9a, bas: 0x2c4a7a, pied: 0xd2323a, iris: '#3f7a9a' },
  i: { homme: 1, p: ['court', 'calotte', 'pull', 'col', 'jambes', 'bas'], skin: 0xe2ac80, hair: 0x4a3020, haut: 0xe8852c, bas: 0x35507a, pied: 0xf0ece4, iris: '#5a3a1c' },
  j: { homme: 1, p: ['court', 'calotte', 'pull', 'col', 'jambes', 'bas'], skin: 0xdca67a, hair: 0x2a1c14, haut: 0x3a4a6a, bas: 0x2a2d36, pied: 0xf0ece4, iris: '#5a3a1c' },
  d: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', 'lunettes', ...H, 'echarpe'], skin: 0xf0c4a0, hair: 0xc8c4bc, haut: 0x5a4632, bas: 0x3a3c46, pied: 0x3a2a20, coiffe: 0x6b5a44, echarpe: 0xc89a2c },
  q: { p: ['boucles', 'lunettes', 'pull', 'col', 'jambes', 'bas', 'echarpe'], skin: 0xf2c7a5, hair: 0xb0522a, haut: 0x7a5aa8, bas: 0x3a4a6a, pied: 0x8a4a2a, echarpe: 0xf2b632, iris: '#3c6a5a' },
  u: { p: ['court', 'calotte', 'casquette', ...H], skin: 0x9a6442, hair: 0x1d1310, haut: 0x1f3a6a, bas: 0xe8e4da, pied: 0x22262c, coiffe: 0x1f3a6a },
  ü: { homme: 1, p: ['court', 'calotte', 'chapeau', 'barbe', 'ruban', ...H, 'echarpe'], skin: 0xe8b48c, hair: 0x6a4028, haut: 0x9a2a34, bas: 0x2c2f3a, pied: 0x3a2a20, coiffe: 0x2a2a30, echarpe: 0xf2b632 },
  ä: { p: ['long', 'calotte', ...H, 'ceinture', 'echarpe'], skin: 0xf0c19c, hair: 0x7a4a28, haut: 0x2f6b4f, bas: 0x3a3c46, pied: 0x6b4324, ceinture: 0x5a3a22, echarpe: 0xe0a83c, iris: '#4a7a44' },
  // Rome : Chahine (un an et demi, assis dans sa voiture : voir chahine.js), Rosa, Marco et Livia
  chahine: { enfant: 1, p: ['court', 'calotte', 'pull', 'col', 'jambes', 'bas'], skin: 0xf0c19c, hair: 0x4c2d1b, haut: 0x3a7ec8, bas: 0x35507a, pied: 0xf0ece4, iris: '#5a3018' },
  ñ: { p: ['boucles', 'pull', 'col', 'jambes', 'bas', 'tablier', 'toque'], skin: 0xe8b48c, hair: 0x2a1a12, haut: 0xe0567a, bas: 0x35507a, pied: 0xf0ece4, coiffe: 0xfff6ea, iris: '#5a3a1c' },
  ô: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', ...H, 'ceinture'], skin: 0xdca67a, hair: 0x2a1c14, haut: 0x2f5a8a, bas: 0x2a2d36, pied: 0x3a2a20, coiffe: 0x2f5a8a, ceinture: 0xd0a030 },
  ï: { p: ['long', 'calotte', ...H, 'echarpe'], skin: 0xe8b48c, hair: 0x7a3a1e, haut: 0xd2323a, bas: 0x2a2d36, pied: 0xf0ece4, echarpe: 0xf2b632, iris: '#4a7a44' },
  // L'île du savoir : Corail la capitaine, Barnabé le gardien du phare, Nina l'exploratrice
  ë: { p: ['long', 'calotte', 'chapeau', 'ruban', ...H, 'ceinture', 'echarpe'], skin: 0xd9a074, hair: 0xb0522a, haut: 0xc8323c, bas: 0x26345a, pied: 0x5a3a22, coiffe: 0x26345a, ceinture: 0xe0a83c, echarpe: 0xf6ead0, iris: '#3a7a6a' },
  â: { homme: 1, p: ['court', 'calotte', 'casquette', 'barbe', ...H], skin: 0xf0c4a0, hair: 0xe4e0d8, haut: 0x24508a, bas: 0xe8e4da, pied: 0x3a2a20, coiffe: 0x1c3a6a, iris: '#3a6a9a' },
  ê: { p: ['boucles', 'calotte', 'chapeau', 'ruban', ...H, 'ceinture'], skin: 0x8a5636, hair: 0x1d1310, haut: 0xd8b46a, bas: 0x6a7a4a, pied: 0x6b4324, coiffe: 0xe0c48a, ceinture: 0x7a3b22 },
  n: { p: ['long', 'calotte', 'chapeau', 'ruban', ...H, 'ceinture', 'echarpe'], skin: 0xbd865a, hair: 0x1d120c, haut: 0xd9b980, bas: 0x5a6a4a, pied: 0x6b4324, coiffe: 0xc9a468, ceinture: 0x7a3b22, echarpe: 0x2f7a8a },
};
const souple = o => o.souple || !o.enfant, base = o => souple(o) ? ['tete', 'mainLd', 'mainRd', 'chaussures'] : BASE;
// Les passants : les mêmes pièces, d'autres couleurs. Un visage plus petit en mémoire, on ne les voit que de loin.
const PE = [0xf2c7a5, 0xa9714b, 0xe0aa80, 0x7a4c34, 0xf0c19c], CH = [0x2a1a12, 0x7a4a28, 0x1d1310, 0xd8b56a, 0x8a8580], HA = [0x3f6fa8, 0xb8433d, 0x2f6b4f, 0xe0a32e, 0x7a4d8a, 0xe7d9c0, 0x2f8f9a], BA = [0x2c4a7a, 0x3a3c46, 0x35507a, 0x6b4f33];
export const PASSANTS = Array.from({ length: 12 }, (_, i) => { const homme = i % 2, enfant = [0, 3, 6, 9].includes(i); return { taille: 512, seed: i * 1.7 + .4, ...(homme && !enfant ? { homme: 1 } : {}), p: [...(homme ? ['court', 'calotte'] : i % 4 ? ['long', 'calotte'] : ['boucles']), ...(i === 5 || i === 11 ? ['barbe'] : []), ...(i === 7 ? ['casquette'] : []), ...(i % 3 === 1 ? H : ['pull', 'col', 'jambes', 'bas'])], skin: PE[i % 5], hair: enfant ? CH[i % 4] : CH[(i * 3 + 1) % 5], haut: HA[i % 7], bas: BA[i % 4], pied: [0xf0ece4, 0x3a2a20, 0xd2323a][i % 3], coiffe: 0x2f5a8a, enfant: enfant ? 1 : 0, souple: 1 }; });
PASSANTS.forEach((o, i) => { QUI['passant' + i] = o; QUI['ecolier' + i] = { ...o, enfant: 1, homme: 0, hair: CH[(i * 3 + 1) % 5 % 4], p: o.p.filter(k => k !== 'barbe') }; });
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
