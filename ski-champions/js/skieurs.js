// Les sept skieurs : modèles sculptés, tenue de ski, skis, bâtons, casques… et toutes leurs animations.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { charger } from './perso/perso3d.js';
import { QUI, chargerGens } from './perso/gens.js';
import { cv, tex, rng } from './perso/kit.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;

// ---------- Les personnages : caractère, statistiques (sur 5) et couleurs d'interface ----------
export const PERSOS = [
  { id: 'lyn', nom: 'Lyn', surnom: 'La détective des cimes', mot: 'Béret noir, tresses au vent : aucune piste ne lui échappe !', c: ['#23232b', '#f7c948'], stats: { vitesse: 4, virage: 4, figures: 4 } },
  { id: 'chahyn', nom: 'Chahyn', surnom: 'La petite fusée', mot: 'Tout petit, mais il fonce tout schuss, tétine comprise !', c: ['#1f6fe0', '#ffd23f'], stats: { vitesse: 5, virage: 4, figures: 3 } },
  { id: 'sara', nom: 'Sara', surnom: 'L’éclair turquoise', mot: 'Longs skis de course et trajectoires parfaites.', c: ['#0fa3b1', '#ffffff'], stats: { vitesse: 5, virage: 3, figures: 4 } },
  { id: 'aicha', nom: 'Aïcha', surnom: 'La reine des tremplins', mot: 'Dès qu’elle voit une bosse, elle s’envole !', c: ['#c2263f', '#f3b02c'], stats: { vitesse: 3, virage: 4, figures: 5 } },
  { id: 'poucci', nom: 'Poucci', surnom: 'Le doudou des neiges', mot: 'Quatre pattes, deux skis et beaucoup de flair.', c: ['#7a4d2b', '#f4efe6'], stats: { vitesse: 4, virage: 5, figures: 3 } },
  { id: 'rokya', nom: 'Rokya', surnom: 'Le soleil de la piste', mot: 'Elle danse entre les portes avec le sourire.', c: ['#f2a900', '#7a3fa0'], stats: { vitesse: 3, virage: 5, figures: 4 } },
  { id: 'sajida', nom: 'Sajida', surnom: 'La stratège des glaces', mot: 'Elle observe, elle calcule… et elle double tout le monde.', c: ['#137a55', '#f3ead2'], stats: { vitesse: 4, virage: 5, figures: 3 } },
];
export const parId = Object.fromEntries(PERSOS.map(p => [p.id, p]));

// ---------- Tissus techniques : le motif est calculé dans la matière, en suivant le corps ----------
const MOTIFS = {
  etoiles: `vec2 g = q * 11.; vec2 c = floor(g); g = fract(g) - .5; if (mod(c.x + c.y, 2.) < .5) { float a = atan(g.x, g.y), r = length(g); k = 1. - smoothstep(.0, .03, r - (.20 + .10 * cos(a * 5.))); } K2 = smoothstep(.785, .79, vPo.y) * (1. - smoothstep(.815, .82, vPo.y));`,
  course: `float d = q.y - abs(q.x) * .9; k = smoothstep(.60, .605, d) * (1. - smoothstep(.655, .66, d)); K2 = smoothstep(.68, .685, d) * (1. - smoothstep(.70, .705, d)); K3 = smoothstep(.185, .19, abs(q.x));`,
  berbere: `float b = fract((q.y - .5) * 7.); float z = abs(fract(q.x * 16.) - .5); k = 1. - smoothstep(.0, .06, abs(b - .28 - z * .5) - .07); K2 = 1. - smoothstep(.0, .05, abs(b - .85) - .035); float l = abs(fract(q.x * 16.) - .5) + abs(b - .72) * .9; K3 = 1. - smoothstep(.10, .15, l);`,
  soleils: `vec2 g = q * 9.; g.x += mod(floor(g.y), 2.) * .5; g = fract(g) - .5; float a = atan(g.y, g.x), r = length(g); k = 1. - smoothstep(.0, .04, r - (.24 + .07 * cos(a * 8.))); K2 = 1. - smoothstep(.12, .15, r);`,
  flocons: `vec2 g = q * 8.; g.x += mod(floor(g.y), 2.) * .5; g = fract(g) - .5; float a = mod(atan(g.y, g.x), 1.0472) - .5236, r = length(g); vec2 h = r * vec2(cos(a), abs(sin(a))); float e = min(h.y, abs(h.y - (h.x - .17) * .9 )); k = (1. - smoothstep(.018, .05, e)) * (1. - smoothstep(.33, .36, r)); K2 = smoothstep(.80, .805, vPo.y);`,
  bande: `K2 = smoothstep(.125, .13, abs(q.x)) ;`,
  uni: ``,
};
export function technique(couleur, motif = 'uni', c = [], o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(couleur), vertexColors: true, roughness: .52, sheen: .5, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: .4, side: o.side ?? 0, envMapIntensity: .9 });
  const col = i => ({ value: new THREE.Color(c[i] ?? '#ffffff') }), U = { uA: col(0), uB: col(1), uC: col(2) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vPo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPo = position;');
    s.fragmentShader = 'varying vec3 vPo; uniform vec3 uA, uB, uC;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `diffuseColor.rgb *= mix(vec3(1.), vColor, .55); { vec2 q = vPo.xy; float k = 0., K2 = 0., K3 = 0.; ${MOTIFS[motif]} vec3 T = mix(vec3(1.), vColor, .55); diffuseColor.rgb = mix(diffuseColor.rgb, uA * T, k); diffuseColor.rgb = mix(diffuseColor.rgb, uB * T, K2); diffuseColor.rgb = mix(diffuseColor.rgb, uC * T, K3); ${o.matelas ? `float mt = abs(fract(vPo.y * ${o.matelas.toFixed(1)}) - .5) * 2.; diffuseColor.rgb *= mix(.62, 1., smoothstep(.0, .22, 1. - mt));` : ''} }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.matelas ? `normal = normalize(normal + (viewMatrix * vec4(0., 1., 0., 0.)).xyz * sin((fract(vPo.y * ${o.matelas.toFixed(1)}) - .5) * 6.283) * .33);` : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .10;');
  };
  m.customProgramCacheKey = () => motif + (o.matelas || 0); return m;
}
const laine = (c, c2) => { // tricot
  const t = tex(cv(256, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); if (c2) { g.fillStyle = c2; for (let i = 0; i < 16; i++) { const x = i * 16; g.beginPath(); g.moveTo(x, 74); g.lineTo(x + 8, 52); g.lineTo(x + 16, 74); g.lineTo(x + 8, 92); g.fill(); } g.fillRect(0, 34, w, 7); g.fillRect(0, 102, w, 7); } g.lineWidth = 1.4; for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 7); g.lineTo(x + 8, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 4, y + 9); g.lineTo(x + 8, y + 2); g.stroke(); } }), true, 1, 1);
  return new THREE.MeshStandardMaterial({ map: t, roughness: .95, bumpMap: t, bumpScale: 1.5 });
};
const laque = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1, ...o });
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
let VERRE; const verreMiroir = (a, b, c) => new THREE.MeshPhysicalMaterial({ map: tex(cv(128, 32, (g, w, h) => { const G = g.createLinearGradient(0, h, w, 0); G.addColorStop(0, a); G.addColorStop(.5, b); G.addColorStop(1, c); g.fillStyle = G; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(18, 0); g.lineTo(36, 0); g.lineTo(20, h); g.lineTo(2, h); g.fill(); })), metalness: .75, roughness: .07, clearcoat: 1, envMapIntensity: 2 });

const mesh = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const calotte = (r, f, seg = 32) => new THREE.SphereGeometry(r, seg, 18, 0, PI * 2, 0, PI * f);

// ---------- Couvre-chefs : attachés à la tête (centre du crâne vers y = 0,12) ----------
function lunettesSki(p, o) { // un écran courbe miroir, son cadre et l'élastique
  const g = new THREE.Group(); p.add(g); const r = o.r, a = 1.05, H = .062;
  const ecran = new THREE.CylinderGeometry(r, r, H, 28, 1, true, -a, 2 * a), P = ecran.attributes.position; for (let i = 0; i < P.count; i++) { const an = Math.atan2(P.getX(i), P.getZ(i)); P.setY(i, P.getY(i) * (1 - .35 * (an / a) ** 4) + (P.getY(i) < 0 ? .016 * Math.exp(-((an / .16) ** 2)) : 0)); } ecran.computeVertexNormals();
  mesh(ecran, o.verre, g); const pts = s => Array.from({ length: 25 }, (_, i) => { const an = -a + 2 * a * i / 24; return V(S(an) * r, s * H / 2 * (1 - .35 * (an / a) ** 4) + (s < 0 ? .016 * Math.exp(-((an / .16) ** 2)) : 0), C(an) * r); });
  const bord = new THREE.CatmullRomCurve3([...pts(1), ...pts(-1).reverse()], true); mesh(new THREE.TubeGeometry(bord, 90, .008, 6, true), mat(o.cadre, { roughness: .35 }), g);
  mesh(new THREE.CylinderGeometry(r * 1.005, r * 1.005, .026, 30, 1, true, a, 2 * PI - 2 * a), mat(o.sangle, { side: 2, roughness: .9 }), g); return g;
}
function bonnet(p, m1, m2, o = {}) {
  const g = new THREE.Group(); p.add(g); const b = mesh(calotte(.158, .52), m1, g); b.scale.set(1, 1.12, 1.03); const r = new THREE.TorusGeometry(.150, .024, 12, 40); r.rotateX(PI / 2); r.scale(1, 1.5, 1.03); mesh(r, m2, g, 0, -.005, 0);
  if (o.pompon) { const pg = new THREE.IcosahedronGeometry(.052, 4), P = pg.attributes.position, h = rng(4); for (let i = 0; i < P.count; i++) { const k = 1 + (S(P.getX(i) * 260) + S(P.getY(i) * 240) + S(P.getZ(i) * 250)) * .05; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } pg.computeVertexNormals(); g.pompon = mesh(pg, mat(o.pompon, { roughness: 1 }), g, 0, .20, 0); }
  return g;
}
function casque(p, c, c2, crete) {
  const g = new THREE.Group(); p.add(g); const s = mesh(calotte(.166, .56), laque(c), g); s.scale.set(1, 1.05, 1.08);
  const j = new THREE.TorusGeometry(.163, .012, 10, 40); j.rotateX(PI / 2); j.scale(1, 1, 1.08); mesh(j, mat(c2, { roughness: .4 }), g, 0, -.03, 0);
  for (const x of [-1, 1]) { const o = mesh(new THREE.SphereGeometry(.055, 18, 14), laque(c2), g, x * .150, -.055, 0); o.scale.set(.42, 1.1, .95); }
  for (const [x, z] of [[-.05, .02], [.05, .02], [-.05, -.06], [.05, -.06]]) { const f = mesh(new THREE.CapsuleGeometry(.010, .05, 4, 8), mat('#16203a'), g, x, .158, z); f.rotation.x = PI / 2 - z * 3; }
  if (crete) crete.forEach((k, i) => { const a = -.95 + i / (crete.length - 1) * 2.5, e = mesh(new THREE.ConeGeometry(.026, .085, 10), mat(k, { roughness: .8 }), g, 0, C(a) * .20, -S(a) * .205); e.rotation.x = -a; });
  return g;
}
function chapka(p, c, c2) {
  const g = new THREE.Group(); p.add(g); const fourrure = q => { const P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = (S(x * 190 + y * 70) + S(y * 210 + z * 60) + S(z * 200 + x * 90)) * .0032; P.setXYZ(i, x + N.getX(i) * k, y + N.getY(i) * k, z + N.getZ(i) * k); } q.computeVertexNormals(); return q; }, f = mat(c2, { roughness: 1 });
  const h = mesh(calotte(.160, .5), mat(c, { roughness: .75 }), g); h.scale.set(1, 1.15, 1.04); const r = new THREE.TorusGeometry(.153, .034, 22, 70); r.rotateX(PI / 2); r.scale(1, 1.35, 1.05); mesh(fourrure(r), f, g, 0, .008, 0);
  for (const x of [-1, 1]) { const o = new THREE.CapsuleGeometry(.048, .10, 14, 26); o.scale(.5, 1, 1); mesh(fourrure(o), f, g, x * .152, -.09, -.01).rotation.z = x * .06; const d = mesh(new THREE.CylinderGeometry(.005, .005, .10, 6), mat(c), g, x * .145, -.20, .01); d.rotation.z = x * .1; mesh(new THREE.SphereGeometry(.015, 10, 8), mat(c), g, x * .14, -.25, .01); }
  const e = mesh(new THREE.CircleGeometry(.024, 6), mat('#f7c948', { metalness: .8, roughness: .25 }), g, 0, .03, .198); e.castShadow = false; return g;
}
function bandeau(p, m) { const g = new THREE.CylinderGeometry(.150, .153, .062, 40, 1, true); g.scale(1, 1, 1.04); const o = mesh(g, m, p); m.side = 2; return o; }
function tetine(p) { const g = new THREE.Group(); p.add(g); const a = mesh(new THREE.SphereGeometry(.030, 18, 12), laque('#ffd23f'), g); a.scale.set(1.25, .85, .35); const t = mesh(new THREE.TorusGeometry(.017, .0045, 8, 22), laque('#ff6b57'), g, 0, -.006, .016); t.rotation.x = .5; return g; }

// ---------- Skis, chaussures et bâtons ----------
function geoSki(l, w, spatule, arriere) { // plan taillé (côtés creusés), spatule relevée
  const N = 40, P = [], U = [], I = [], e = .012; for (let i = 0; i <= N; i++) {
    const u = i / N, z = (u - .47) * l; let b = w / 2 * (1 - .26 * S(PI * cl((u - .08) / .84, 0, 1))); if (u > .9) b *= Math.sqrt(Math.max(.02, 1 - ((u - .9) / .1) ** 2)); if (u < .05) b *= Math.sqrt(Math.max(.15, 1 - ((.05 - u) / .05) ** 2));
    const h = (u > .82 ? spatule * ((u - .82) / .18) ** 1.8 : 0) + (arriere && u < .14 ? arriere * ((.14 - u) / .14) ** 1.8 : 0);
    P.push(-b, h + e, z, b, h + e, z, b, h, z, -b, h, z); U.push(0, u, 1, u, 1, u, 0, u); if (i) { const a = i * 4, q = a - 4; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; I.push(q + k, a + k, q + n, q + n, a + k, a + n); } }
  } I.push(0, 1, 2, 0, 2, 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
}
function decorSki(nom, c, c2, c3, style) {
  return tex(cv(128, 1024, (g, w, h) => {
    const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, c); G.addColorStop(1, c2); g.fillStyle = G; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = c3;
    if (style === 'etoiles') for (let i = 0; i < 12; i++) { g.save(); g.translate(28 + i % 2 * 72, 50 + i * 84); g.rotate(i); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22; g.lineTo(S(k * PI / 5) * r, C(k * PI / 5) * r); } g.fill(); g.restore(); }
    if (style === 'eclairs') for (let i = 0; i < 4; i++) { g.beginPath(); const y = i * 260; g.moveTo(0, y + 160); g.lineTo(80, y); g.lineTo(62, y + 90); g.lineTo(128, y + 70); g.lineTo(40, y + 240); g.lineTo(62, y + 140); g.fill(); }
    if (style === 'losanges') for (let i = 0; i < 16; i++) { g.beginPath(); const y = i * 64 + 32; g.moveTo(64, y - 28); g.lineTo(112, y); g.lineTo(64, y + 28); g.lineTo(16, y); g.closePath(); i % 2 ? g.fill() : (g.lineWidth = 7, g.stroke()); }
    if (style === 'pattes') for (let i = 0; i < 9; i++) { const x = 36 + i % 2 * 54, y = 60 + i * 112; g.beginPath(); g.ellipse(x, y, 19, 16, 0, 0, 7); g.fill(); for (const d of [-20, -7, 7, 20]) { g.beginPath(); g.ellipse(x + d, y - 23 + Math.abs(d) * .4, 6, 9, 0, 0, 7); g.fill(); } }
    if (style === 'soleils') for (let i = 0; i < 7; i++) { const y = 74 + i * 146; g.beginPath(); g.arc(64, y, 24, 0, 7); g.fill(); g.lineWidth = 8; for (let k = 0; k < 10; k++) { const a = k * PI / 5; g.beginPath(); g.moveTo(64 + C(a) * 34, y + S(a) * 34); g.lineTo(64 + C(a) * 50, y + S(a) * 50); g.stroke(); } }
    if (style === 'flocons') for (let i = 0; i < 9; i++) { const x = 40 + i % 2 * 48, y = 56 + i * 114; g.lineWidth = 6; for (let k = 0; k < 6; k++) { const a = k * PI / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + C(a) * 36, y + S(a) * 36); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + C(a) * 20, y + S(a) * 20); g.lineTo(x + C(a) * 20 + C(a + s * .9) * 14, y + S(a) * 20 + S(a + s * .9) * 14); g.stroke(); } } }
    if (style === 'loupes') for (let i = 0; i < 6; i++) { const y = 80 + i * 168; g.lineWidth = 11; g.beginPath(); g.arc(58, y, 32, 0, 7); g.stroke(); g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(82, y + 26); g.lineTo(104, y + 52); g.stroke(); }
    g.save(); g.translate(64, 512); g.rotate(PI / 2); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(-150, -36, 300, 72); g.fillStyle = c; g.font = '900 58px "Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nom.toUpperCase(), 0, 4); g.restore();
  }));
}
function ski(o) {
  const g = new THREE.Group(), top = new THREE.MeshPhysicalMaterial({ map: decorSki(o.nom, ...o.c, o.style), roughness: .22, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.3 }); mesh(geoSki(o.l, o.w, o.spat ?? .10, o.arr ?? 0), top, g, 0, .004, 0);
  if (!o.chien) { const f = mat('#23262e', { metalness: .4, roughness: .4 }); mesh(new THREE.BoxGeometry(.05, .03, .05), f, g, 0, .03, .14); mesh(new THREE.BoxGeometry(.055, .045, .06), f, g, 0, .035, -.13); mesh(new THREE.BoxGeometry(.045, .012, .26), f, g, 0, .02, 0); }
  return g;
}
function chaussure(os, r, c, c2, tibia, rt) { // coque rigide, crochets métal ; repère de l'os du pied
  const g = new THREE.Group(); g.position.set(0, -r.y, -r.z); os.add(g); const coque = laque(c), bas = new THREE.CapsuleGeometry(.050, .13, 8, 16); bas.rotateX(PI / 2); bas.scale(1.02, 1.1, 1); mesh(bas, coque, g, 0, .055, .018);
  const h = new THREE.Group(); h.position.set(r.x - rt.x, -rt.y, -rt.z); tibia.add(h); // la tige suit le tibia
  const tige = new THREE.CylinderGeometry(.064, .056, .125, 20); tige.scale(1, 1, 1.10); mesh(tige, coque, h, 0, .150, -.010); const t = new THREE.TorusGeometry(.058, .013, 8, 24); t.rotateX(PI / 2); t.scale(1, 1.3, 1.12); mesh(t, mat(c2, { roughness: .8 }), h, 0, .213, -.010); mesh(new THREE.SphereGeometry(.060, 18, 12), coque, g, 0, .108, -.016);
  const m = mat('#dfe5ec', { metalness: .9, roughness: .25 }); for (const [y, z, q] of [[.075, .080, g], [.135, .054, h], [.18, .058, h]]) mesh(new THREE.BoxGeometry(.075, .012, .02), m, q, 0, y, z); mesh(new THREE.BoxGeometry(.105, .02, .24), mat('#1d2027'), g, 0, .008, .012);
}
function gant(os, x, c, c2) { const g = new THREE.Group(); g.position.set(x * .022, -.172, .022); os.add(g); const p = mesh(new THREE.SphereGeometry(.052, 18, 14), c, g); p.scale.set(.82, 1.18, .98); const q = mesh(new THREE.SphereGeometry(.022, 12, 10), c, g, -x * .022, .012, .036); q.scale.y = 1.4; const m = mesh(new THREE.CylinderGeometry(.043, .050, .05, 18), c2, g, -x * .006, .068, -.006); return g; }
function baton(p, c, L) { const g = new THREE.Group(); p.add(g); mesh(new THREE.CylinderGeometry(.0075, .005, L, 8), laque(c), g, 0, -L / 2 + .05, 0); mesh(new THREE.CylinderGeometry(.014, .014, .10, 10), mat('#1d2027'), g); const r = mesh(new THREE.TorusGeometry(.028, .006, 6, 16), mat('#1d2027'), g, 0, -L + .12, 0); r.rotation.x = PI / 2; return g; }

// ---------- Allègement : accessoires fusionnés par articulation, et modèle simplifié pour le lointain ----------
const BAC = {}; const bac = k => BAC[k] ||= k === 'laque' ? new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 }) : k === 'metal' ? new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .27 }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: 2 });
function fusion(racine, garde = []) {
  racine.updateMatrixWorld(true); const inv = racine.matrixWorld.clone().invert(), par = new Map(), L = []; (function va(o) { for (const c of o.children) { if (c.isBone || garde.includes(c)) continue; if (c.isMesh && !c.isSkinnedMesh) L.push(c); va(c); } })(racine);
  for (const m of L) { const M = m.material, k = M.map || M.vertexColors ? M : M.metalness > .5 ? 'metal' : M.clearcoat ? 'laque' : 'mate'; let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); if (typeof k === 'string') { q.deleteAttribute('uv'); const n = q.attributes.position.count, C4 = new Float32Array(n * 3); for (let i = 0; i < n; i++) M.color.toArray(C4, i * 3); q.setAttribute('color', new THREE.BufferAttribute(C4, 3)); } if (!par.has(k)) par.set(k, []); par.get(k).push(q); }
  L.forEach(m => m.removeFromParent()); for (const [k, gs] of par) { const o = new THREE.Mesh(mergeGeometries(gs), typeof k === 'string' ? bac(k) : k); o.castShadow = o.receiveShadow = true; racine.add(o); } return racine;
}
const LEGER = new Map(); function alleger(geo, pas) { // regroupe les sommets voisins : environ cinq fois moins de triangles
  if (LEGER.has(geo)) return LEGER.get(geo); const P = geo.attributes.position, I = geo.index.array, cases = new Map(), rep = new Uint32Array(P.count); for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) / pas) + ',' + Math.round(P.getY(i) / pas) + ',' + Math.round(P.getZ(i) / pas); if (!cases.has(k)) cases.set(k, i); rep[i] = cases.get(k); }
  const out = []; for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(out); g.boundingSphere = geo.boundingSphere; LEGER.set(geo, g); return g;
}
function niveaux(o) { const L = []; o.m.traverse(m => { if (m.isSkinnedMesh && m.visible) L.push([m, m.geometry, alleger(m.geometry, m.name === 'visage' ? .011 : .016)]); }); let etat = 0; o.detail = loin => { loin = loin ? 1 : 0; if (loin === etat) return; etat = loin; for (const [m, a, b] of L) m.geometry = loin ? b : a; }; return o; }

// ---------- Construction ----------
let USINE;
export async function chargerSkieurs(avance = () => {}) {
  const H = ['jambes', 'bas', 'col'], D = {
    chahyn: { enfant: 1, p: ['court', 'calotte', 'pull', ...H], skin: 0xf0c19c, hair: 0x4c2d1b, haut: 0x1f6fe0, bas: 0x16408f, pied: 0xffffff, iris: '#5a3018', mats: () => ({ maille: () => technique('#2f80f0', 'etoiles', ['#ffd23f', '#ffffff'], { side: 2 }), haut: () => technique('#ffd23f'), pantalon: () => technique('#1b4bb0', 'bande', ['#fff', '#ffd23f']) }) },
    sara: { enfant: 1, p: ['long', 'calotte', 'pull', ...H], skin: 0xf4cdac, hair: 0xe8bf62, haut: 0x0fa3b1, bas: 0x123a5a, pied: 0xffffff, iris: '#3f7a9a', mats: () => ({ maille: () => technique('#12b5c4', 'course', ['#ffffff', '#ff5a7a', '#0d3b5c'], { side: 2 }), haut: () => technique('#0d3b5c'), pantalon: () => technique('#0d3b5c', 'bande', ['#fff', '#12c4d4']) }) },
    aicha: { enfant: 1, p: ['long', 'calotte', 'pull', ...H, 'echarpe'], skin: 0xe0a87c, hair: 0x3a2016, haut: 0xaa3649, bas: 0x263c62, pied: 0xf0ece4, echarpe: 0xe8a020, iris: '#5a3a1c', mats: () => ({ maille: () => technique('#c2263f', 'berbere', ['#f8c34a', '#fff3d6', '#1d2f5c'], { side: 2 }), haut: () => technique('#f3b02c'), pantalon: () => technique('#22386a', 'bande', ['#fff', '#f3b02c'], { matelas: 14 }) }) },
    rokya: { enfant: 1, p: ['boucles', 'couettes', 'noeuds', 'manteau', ...H, 'ceinture', 'echarpe'], skin: 0xa06a43, hair: 0x241510, haut: 0xf2b21c, bas: 0x7a4d8a, pied: 0xd2323a, ceinture: 0x6a2f90, echarpe: 0xe0567a, iris: '#5a3018', mats: () => ({ haut: () => technique('#ffb818', 'soleils', ['#fff2b8', '#ff7a2f'], { matelas: 13 }), pantalon: () => technique('#8344b0', 'bande', ['#fff', '#ffd45c']) }) },
    sajida: { enfant: 1, p: ['long', 'calotte', 'lunettes', 'manteau', ...H, 'ceinture'], skin: 0xd8a075, hair: 0x5a2c1a, haut: 0x137a55, bas: 0x24352f, pied: 0xf0ece4, ceinture: 0xf3ead2, iris: '#4a6a34', mats: () => ({ haut: () => technique('#12875c', 'flocons', ['#e9fff2', '#f3ead2'], { matelas: 11 }), pantalon: () => technique('#2b3f4a', 'bande', ['#fff', '#5fd3a0']), lunettes: () => mat('#7a1f3d', { roughness: .2 }) }) },
  };
  Object.assign(QUI, D); const a = charger().then(r => (avance(.5), r)), b = chargerGens(Object.keys(D)).then(r => (avance(.5), r)); const [P, G] = await Promise.all([a, b]); return USINE = { P, G };
}
// Lyn pose sa loupe pour prendre les bâtons : on retire le verre et son manche.
function sansLoupe(g) { const out = []; g.traverse(m => { if (!m.isSkinnedMesh) return; if (m.name === 'verre') out.push(m); if (m.name === 'laiton') { const geo = m.geometry.clone(), P = geo.attributes.position, I = geo.index.array; geo.setIndex([...I].filter((_, i) => Math.abs(P.getX(I[i - i % 3])) < .10)); m.geometry = geo; } if (m.name === 'divers') { const geo = m.geometry.clone(), P = geo.attributes.position, I = geo.index.array; geo.setIndex([...I].filter((_, i) => { const k = I[i - i % 3]; return P.getY(k) > .16 && !(P.getX(k) < -.17 && P.getY(k) > .3); })); m.geometry = geo; } }); out.forEach(m => m.removeFromParent()); }

const EQUIP = {
  lyn: { ski: { l: 1.18, w: .098, c: ['#d8232f', '#8e1220', '#f7c948'], style: 'loupes' }, bottes: ['#d8232f', '#f4e4c4'], gants: ['#e8b23a', '#d8232f'], baton: '#f7c948' },
  chahyn: { ski: { l: .84, w: .115, c: ['#ffd23f', '#ff8a1f', '#1f6fe0'], style: 'etoiles', arr: .05 }, bottes: ['#ffd23f', '#1f6fe0'], gants: ['#ff6b57', '#ffd23f'], baton: '#ff6b57' },
  sara: { ski: { l: 1.46, w: .080, c: ['#0fb5c4', '#0d3b5c', '#ffffff'], style: 'eclairs', spat: .075 }, bottes: ['#ffffff', '#12b5c4'], gants: ['#ffffff', '#ff5a7a'], baton: '#ff5a7a' },
  aicha: { ski: { l: 1.14, w: .112, c: ['#f3b02c', '#c2263f', '#fff3d6'], style: 'losanges', arr: .10, spat: .11 }, bottes: ['#1d2f5c', '#f3b02c'], gants: ['#1d2f5c', '#f3b02c'], baton: '#f3b02c' },
  rokya: { ski: { l: 1.12, w: .105, c: ['#8344b0', '#e0567a', '#ffd45c'], style: 'soleils' }, bottes: ['#e0567a', '#ffd45c'], gants: ['#e0567a', '#8344b0'], baton: '#ffd45c' },
  sajida: { ski: { l: 1.24, w: .092, c: ['#12875c', '#0a3f3a', '#e9fff2'], style: 'flocons' }, bottes: ['#f3ead2', '#12875c'], gants: ['#f3ead2', '#12875c'], baton: '#5fd3a0' },
  poucci: { ski: { l: 1.02, w: .098, c: ['#f4efe6', '#c9b49a', '#2a2226'], style: 'pattes' } },
};
function coiffer(id, T) {
  const lun = (y, x, o) => { const g = lunettesSki(T, o); g.position.set(0, y, 0); g.rotation.x = x; return g; };
  if (id === 'lyn') lun(.158, -.42, { r: .146, verre: verreMiroir('#ffb02e', '#ff5a3a', '#7a3cff'), cadre: '#f4e4c4', sangle: '#7a1420' });
  if (id === 'chahyn') { casque(T, '#1f6fe0', '#ffd23f', ['#ff3b3b', '#ff9a1f', '#ffe14a', '#43c463', '#2fb4ff', '#a45cff']).position.set(0, .172, -.012); lun(.212, -.36, { r: .176, verre: verreMiroir('#37e0ff', '#3f7bff', '#ffe14a'), cadre: '#ffffff', sangle: '#ff6b57' }); tetine(T).position.set(0, .030, .128); }
  if (id === 'sara') { bandeau(T, laine('#ffffff', '#0fa3b1')).position.set(0, .165, -.004); lun(.205, -.34, { r: .147, verre: verreMiroir('#ff5a9a', '#ffb0d0', '#37e0ff'), cadre: '#0d3b5c', sangle: '#0d3b5c' }); }
  if (id === 'aicha') { const b = bonnet(T, laine('#c2263f', '#f8c34a'), laine('#fff3d6'), { pompon: '#f3b02c' }); b.position.set(0, .165, -.012); b.rotation.x = -.14; }
  if (id === 'rokya') lun(.185, -.36, { r: .158, verre: verreMiroir('#8b5cff', '#ff5aa0', '#ffd45c'), cadre: '#8344b0', sangle: '#e0567a' });
  if (id === 'sajida') { const h = chapka(T, '#12875c', '#f8f0dc'); h.position.set(0, .170, -.012); h.rotation.x = -.10; }
}

export function creerSkieur(id) {
  if (id === 'poucci') return creerPoucci(); const E = EQUIP[id], bebe = id === 'chahyn', K = bebe ? 1.12 : 1.32;
  const m = id === 'lyn' ? USINE.P.lyn() : USINE.G(id), J = m.userData, B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; }); if (id === 'lyn') sansLoupe(m);
  m.traverse(o => { if (o.isSkinnedMesh && (o.name === 'chaussures')) o.visible = false; });
  const g = new THREE.Group(), pivot = new THREE.Group(), dedans = new THREE.Group(); g.add(pivot); pivot.add(dedans); dedans.add(m); g.scale.setScalar(K); // g : position et cap ; pivot : saltos et vrilles ; dedans : inclinaison
  coiffer(id, B.tete); const mg = technique(E.gants[0]), mm = technique(E.gants[1]); mg.vertexColors = mm.vertexColors = false;
  const mo = [E.gants[0], E.gants[1]].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, sheen: .5 }));
  const skis = {}, batons = {}; for (const [k, x] of [['L', 1], ['R', -1]]) { chaussure(B['pied' + k], B['pied' + k].userData.r.clone().add(B['genou' + k].userData.r).add(B['hanche' + k].userData.r), ...E.bottes, B['genou' + k], B['genou' + k].userData.r.clone().add(B['hanche' + k].userData.r)); gant(B['avant' + k], x, ...mo); const s = new THREE.Group(); s.add(ski({ ...E.ski, nom: parId[id].nom })); dedans.add(s); skis[k] = s; const bt = new THREE.Group(); bt.position.set(x * .022, -.175, .03); B['avant' + k].add(bt); baton(bt, E.baton, bebe ? .66 : .86); batons[k] = bt; }
  if (bebe) { B.tete.scale.set(1.34, 1.34, 1.30); B.corps.scale.set(1.04, .98, 1.06); }
  fusion(B.tete); for (const k of 'LR') { fusion(B['pied' + k]); fusion(B['genou' + k]); fusion(batons[k]); fusion(B['avant' + k], [batons[k]]); fusion(skis[k].children[0]); }
  return niveaux(animer({ g, pivot, dedans, m, B, J, skis, batons, id, face: J.face || (() => {}) }));
}

// ---------- Animation : la pose est calculée à chaque image à partir de l'état du skieur ----------
// e : { lean, tuck, frein, v, air, vy, saute, fig, figT, chute, humeur, porte, poussee, turbo }
const STYLE = { lyn: { hop: .22, f: 1, spin: 1, bras: 0 }, chahyn: { hop: .15, f: 1.7, spin: 0, bras: 1 }, sara: { hop: .10, f: .8, spin: 0, bras: 2 }, aicha: { hop: .30, f: 1.1, spin: 0, bras: 3 }, rokya: { hop: .13, f: 1.35, spin: 0, bras: 4 }, sajida: { hop: .18, f: .95, spin: -1, bras: 5 } };
function animer(o) {
  const { g, pivot, dedans, B, skis, batons, id, face } = o, X = V(1, 0, 0), q1 = new THREE.Quaternion(), q2 = q1.clone(), q3 = q1.clone(), qs = q1.clone(), v = V(), E = V(), st = STYLE[id], se = id.length + id.charCodeAt(0) * .37;
  const Lk = 'LR'.split('').map((k, i) => { const T = B['genou' + k].userData.r, P = B['pied' + k].userData.r, h = B['hanche' + k].userData.r, A = T.y * P.y + T.z * P.z, D = T.z * P.y - T.y * P.z, H = Math.hypot(A, D), cst = T.lengthSq() + P.lengthSq() + 2 * T.x * P.x; return { k, x: i ? -1 : 1, T, P, h, H, a0: Math.atan2(D, A), cst, max: Math.sqrt(cst + 2 * H) * .998, F: V(), pied: h.clone().add(T).add(P) }; });
  for (const k of 'LR') B['avant' + k].rotation.order = 'YXZ';
  const a = { lean: 0, tuck: 0, frein: 0, air: 0, acc: 0, joie: 0, triste: 0, porte: 0, bras: 0, chute: 0, turbo: 0, mou: 0, mouv: 0, grab: 0, applau: 0 }; let t0 = null, regard = 0;
  const jambe = (j, yaw, roll, pitch) => { const c = B.corps; v.copy(j.F).sub(c.position).applyQuaternion(q3.copy(c.quaternion).invert()).divide(c.scale).sub(j.h); let l = Math.min(v.length(), j.max); const k = j.a0 + Math.acos(cl((l * l - j.cst) / 2 / j.H, -1, 1)); q1.setFromAxisAngle(X, k); E.copy(j.P).applyQuaternion(q1).add(j.T).normalize(); B['genou' + j.k].quaternion.copy(q1); B['hanche' + j.k].quaternion.setFromUnitVectors(E, v.normalize()); qs.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')); q2.copy(c.quaternion).multiply(B['hanche' + j.k].quaternion).multiply(q1).invert(); B['pied' + j.k].quaternion.copy(q2.multiply(qs)); };
  o.pose = (t, e = {}) => {
    if (t0 !== null && t < t0) t0 = null; const dt = t0 === null ? .016 : cl(t - t0, 0, .1); if (t0 !== null && dt === 0) return; t0 = t; const suit = (k, b, vit) => a[k] += (b - a[k]) * (1 - Math.exp(-vit * dt)), T = t + se;
    const joie = e.humeur === 'joie' ? 1 : 0, triste = e.humeur === 'triste' ? 1 : 0, calme = e.humeur ? 1 : 0; suit('lean', e.lean || 0, 9); suit('tuck', e.tuck || 0, 7); suit('frein', e.frein || 0, 9); suit('air', e.air ? 1 : 0, 9); suit('joie', joie, 8); suit('triste', triste, 5); suit('porte', e.porte ? 1 : 0, 8); suit('chute', e.chute ? 1 : 0, 10); suit('turbo', e.turbo ? 1 : 0, 6); suit('grab', e.fig === 'grab' ? 1 : 0, 12); suit('applau', e.humeur === 'bravo' ? 1 : 0, 6); suit('mouv', cl((e.v || 0) / 9, 0, 1) * (1 - calme), 5);
    const mv = a.mouv, L = a.lean, tk = a.tuck * (1 - a.air) * mv, fr = a.frein * (1 - a.air), air = a.air, jo = a.joie, tr = a.triste, po = a.porte, vib = mv * (1 - air) * S(t * 27 + se) * .006;
    a.acc += ((e.choc || 0) * .16 - a.acc) * (1 - Math.exp(-10 * dt));
    // victoire : saut propre à chacun
    const c = (T * st.f * 1.05) % 1, vol = Math.max(0, S(c * 2 * PI)), saut = jo * vol * st.hop, flex = jo * Math.max(0, -S(c * 2 * PI)) * .06;
    const crouch = .035 + mv * .05 + tk * .085 + fr * .05 + Math.abs(L) * .05 * mv + a.acc + flex + air * .06 + a.grab * .10 + po * (.05 + .03 * S(T * 2.6)) + tr * .02 + a.chute * .10 + vib;
    dedans.position.y = saut; dedans.rotation.set(0, jo * st.spin * (c < .5 ? c * 4 * PI : 0) + tr * .1 * S(T * 1.1), 0);
    dedans.rotation.z = -L * .50 * (1 - air * .6) * mv; // le corps plonge vers l'intérieur du virage, les skis prennent la carre
    const co = B.corps, to = B.tor, te = B.tete, dans = jo * (st.bras === 4 ? S(T * 8) : 0);
    co.position.set(dans * .03 + tr * .008 * S(T * 1.1), .034 - crouch, -.02 - tk * .045 - fr * .03 + po * .01 - crouch * .15); co.rotation.set(.10 + tk * .38 + mv * .06 - fr * .06 + po * .14 + tr * .05, -L * .10, dans * .10);
    to.rotation.set(.12 + tk * .62 + mv * .16 - fr * .1 + a.turbo * .12 + po * .22 + tr * .16 - jo * .22 + air * .18 + a.grab * .4 + S(T * 2) * .012, -L * .22 + S(T * .7) * .03 * (1 - mv), L * .30 * mv + dans * -.12);
    regard += ((e.regard || 0) - regard) * (1 - Math.exp(-6 * dt)); te.rotation.set(-(co.rotation.x + to.rotation.x) * .80 + tr * .62 - jo * .12 + a.applau * .05, regard + S(T * .55) * .10 * (1 - mv) + tr * S(T * 2.4) * .22, L * .16 * mv + jo * S(T * 7) * .09);
    // skis et jambes
    for (const j of Lk) {
      const s = skis[j.k], x = j.x, ex = air * (e.fig === 'aigle' ? .1 : 0), yaw = -x * fr * .34 + tr * x * .10 + jo * x * .06, lev = air * (.05 + a.grab * .06) * (x > 0 ? 1 : .8), av = -x * L * .05 * mv + (jo && vol ? 0 : 0);
      s.position.set(x * (Math.abs(j.pied.x) + (tk * -.012 + fr * .075 + a.chute * .06 + ex) * 1), lev + (po && !air ? 0 : 0), av); const pit = air * -.12 + a.grab * -.25 + a.chute * x * .25, rl = air * x * .06 + a.grab * x * -.18 + fr * x * -.16; s.rotation.set(pit, yaw, rl, 'YXZ');
      j.F.set(0, .016 + j.pied.y, j.pied.z).applyEuler(s.rotation).add(s.position); jambe(j, yaw, rl, pit);
    }
    // bras
    for (const j of Lk) {
      const x = j.x, br = B['bras' + j.k], av = B['avant' + j.k], ph = x > 0 ? 0 : PI; let r = [-.62, 0, x * .36], f = [-1.0, 0, 0], bat = [0, -.62, -.78]; // position de base : mains devant, coudes ouverts
      const M = (k, R, F, D) => { if (k <= .001) return; for (let i = 0; i < 3; i++) { r[i] = mix(r[i], R[i], k); f[i] = mix(f[i], F[i], k); if (D) bat[i] = mix(bat[i], D[i], k); } };
      M(1 - mv, [-.42 + S(T * 1.7 + ph) * .03, 0, x * .26], [-.92, 0, 0], [x * .10, -1, .12]);
      M(tk, [-1.02, 0, x * .02], [-1.55, x * -.35, 0], [x * .05, .04, -1]);
      M(mv * Math.abs(L) * (L * x > 0 ? 1 : .55), L * x > 0 ? [-.75, 0, x * .60] : [-.85, 0, x * .30], [-.75, 0, 0], [x * .3, -.9, -.5]);
      M(fr, [-.60, 0, x * .75], [-.55, 0, 0], [x * .4, -.7, -.6]);
      M(po, [-.80 + S(T * 2.6) * .10, 0, x * .30], [-.62, 0, 0], [x * .06, -1, .18]);
      if (e.poussee > 0) { const u = S(cl(e.poussee, 0, 1) * PI * 3) * .5 + .5; M(cl(e.poussee * 4, 0, 1), [mix(-1.35, .75, u), 0, x * .24], [mix(-.9, -.15, u), 0, 0], [x * .06, -.86, mix(.35, -.6, u)]); }
      M(air, [-.35 + S(t * 9 + ph) * .10, 0, x * 1.25], [-.35, 0, 0], [x * .7, -.35, -.6]); M(a.grab, x > 0 ? [-.35, 0, x * -.05] : [-2.4, 0, x * .9], x > 0 ? [-.25, 0, 0] : [-.3, 0, 0], [x * .5, .5, -.6]);
      if (e.fig && e.fig !== 'grab') M(1, [-.9, 0, x * .12], [-1.7, x * -.5, 0], [x * .3, -.1, -1]);
      M(a.chute, [-2.0 + S(t * 13 + ph) * .8, 0, x * 1.1], [-.4, 0, 0], [x, .3, S(t * 9 + ph)]);
      if (jo > .001) { const w = [[-2.75 + S(T * 9 + ph) * .22, 0, x * .34], [-2.5 - Math.max(0, S(T * 11 + ph)) * .5, 0, x * .5], x < 0 ? [-2.7, 0, x * (.35 + S(T * 7) * .35)] : [-.5, 0, x * .75], x < 0 ? [-2.9 + Math.max(0, S(T * 7)) * 1.1, 0, x * .15] : [-.4, 0, x * .5], [-1.9 + S(T * 8 + ph) * .6, 0, x * .55], [-2.55, 0, x * (.62 + S(T * 5) * .1)]][st.bras], h = [[-.2, 0, 0], [-.3, 0, 0], x < 0 ? [-.25, 0, 0] : [-1.5, 0, 0], x < 0 ? [-.5 - Math.max(0, S(T * 7)) * 1.2, 0, 0] : [-1.4, 0, 0], [-.9, 0, 0], [-.1, 0, 0]][st.bras]; M(jo, w, h, [x * .5, .8, S(T * 9) * .3]); }
      if (tr > .001) M(tr, x < 0 && T % 5 < 2 ? [-1.55, 0, x * -.05] : [-.08, 0, x * .10], x < 0 && T % 5 < 2 ? [-2.05, x * -.6, 0] : [-.15, 0, 0], [x * .12, -1, .1]);
      if (a.applau > .001) M(a.applau, [-1.05, 0, x * (.10 + Math.max(0, S(T * 11)) * .22)], [-1.15, x * -.45, 0], [x * .1, .1, -1]);
      br.rotation.set(...r); av.rotation.set(...f); q1.copy(co.quaternion).multiply(to.quaternion).multiply(br.quaternion).multiply(av.quaternion).invert(); v.set(-bat[0], -bat[1], -bat[2]).normalize().applyQuaternion(q1); batons[j.k].quaternion.setFromUnitVectors(E.set(0, 1, 0), v);
    }
    // tresses au vent
    for (const [k, x] of [['L', 1], ['R', -1]]) { const z = B['tresse' + k], y = B['bout' + k]; if (!z) continue; const w = mv * .55 + air * .35, bat = S(t * 14 + x) * .10 * mv; z.rotation.set(-(co.rotation.x + to.rotation.x) * .5 + w * 1.1 + bat, 0, x * (w * .55 + saut * 2) + L * .2); y.rotation.set(w * .5 + S(t * 14 + x - .9) * .16 * mv, 0, x * w * .3); }
    // visage
    const cl_ = (T % 3.7) < .14; if (jo > .5) face(2, 2); else if (a.applau > .5) face(T % 2.2 < .5 ? 2 : 0, 2); else if (tr > .5) face(1, 0); else if (e.chute) face(1, 3); else if (e.air) face(cl_ ? 1 : 0, e.fig ? 2 : 3); else if (mv > .4) face(e.turbo || tk > .4 ? 3 : cl_ ? 1 : 0, e.turbo ? 2 : 0); else face(cl_ ? 1 : 0, e.porte ? 0 : (T % 6 < 2 ? 1 : 0));
  };
  o.afficheSkis = v => { for (const k of 'LR') skis[k].children[0].visible = v; }; o.pose(0); return o;
}

// ---------- Poucci : à quatre pattes sur deux skis ----------
function creerPoucci() {
  const m = USINE.P.poucci(), J = m.userData, B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; }); const g = new THREE.Group(), pivot = new THREE.Group(), dedans = new THREE.Group(); g.add(pivot); pivot.add(dedans); dedans.add(m); const K = 1.5; g.scale.setScalar(K);
  const T = B.tete, lun = lunettesSki(T, { r: .172, verre: verreMiroir('#37e0ff', '#2f6bff', '#b46bff'), cadre: '#c0392b', sangle: '#c0392b' }); lun.position.set(0, .222, .02); lun.rotation.x = -.62;
  const skis = {}; for (const [k, x] of [['L', 1], ['R', -1]]) { const s = new THREE.Group(); s.add(ski({ ...EQUIP.poucci.ski, nom: 'Poucci', chien: 1 })); s.position.set(x * .085, 0, 0); dedans.add(s); skis[k] = s; }
  { const dos = new THREE.Group(); B.corps.add(dos); dos.position.set(0, .0, 0); const c = tex(cv(128, 128, q => { q.fillStyle = '#c0392b'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#fff'; q.beginPath(); q.arc(64, 64, 44, 0, 7); q.fill(); q.fillStyle = '#1d2027'; q.font = '900 58px "Trebuchet MS",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('5', 64, 68); })); for (const x of [-1, 1]) { const d = mesh(new THREE.CircleGeometry(.062, 28), mat('#ffffff', { map: c, side: 2 }), dos, x * .158, .03, -.04); d.rotation.y = x * PI / 2; } }
  fusion(T); for (const k of 'LR') fusion(skis[k].children[0]);
  const o = { g, pivot, dedans, m, B, J, skis, id: 'poucci' }, y0 = B.corps.position.y, a = { lean: 0, tuck: 0, frein: 0, air: 0, joie: 0, triste: 0, mouv: 0, acc: 0, chute: 0 }; let t0 = null;
  o.pose = (t, e = {}) => {
    if (t0 !== null && t < t0) t0 = null; const dt = t0 === null ? .016 : cl(t - t0, 0, .1); if (t0 !== null && dt === 0) return; t0 = t; const suit = (k, b, w) => a[k] += (b - a[k]) * (1 - Math.exp(-w * dt)), L4 = [['avL', 1, 1], ['avR', -1, 1], ['arL', 1, -1], ['arR', -1, -1]];
    suit('lean', e.lean || 0, 9); suit('tuck', e.tuck || 0, 7); suit('frein', e.frein || 0, 9); suit('air', e.air ? 1 : 0, 9); suit('joie', e.humeur === 'joie' || e.humeur === 'bravo' ? 1 : 0, 8); suit('triste', e.humeur === 'triste' ? 1 : 0, 5); suit('chute', e.chute ? 1 : 0, 9); suit('mouv', cl((e.v || 0) / 9, 0, 1) * (e.humeur ? 0 : 1), 5); a.acc += ((e.choc || 0) * .10 - a.acc) * (1 - Math.exp(-10 * dt));
    const mv = a.mouv, L = a.lean, jo = a.joie, tr = a.triste, tk = a.tuck * mv, c = (t * 1.5) % 1, vol = Math.max(0, S(c * 2 * PI)), haut = e.humeur === 'bravo' ? .04 : .2;
    dedans.position.y = jo * vol * haut; dedans.rotation.set(-jo * .35 * (e.humeur === 'bravo' ? .2 : 1) * (.6 + .4 * S(t * 6)), jo * S(t * 3) * .5 * (e.humeur === 'bravo' ? .3 : 1), -L * .42 * mv * (1 - a.air * .6)); const co = B.corps; co.position.y = y0 + .016 - tk * .035 - a.acc - a.frein * .03 - tr * .05 + S(t * 26) * .003 * mv; co.rotation.set(tk * .06 - a.frein * .10 - a.air * .12, -L * .10, L * .12);
    for (const [n, x, z] of L4) { const l = B[n]; l.rotation.set((z > 0 ? -.10 : .14) * (1 + tk) + a.air * z * -.75 + a.chute * S(t * 15 + x * z) * .8 - a.frein * .22 + jo * S(t * 12 + x + z) * .35, 0, x * (.02 + a.frein * .2)); l.position.y = l.userData.r.y + tk * .02 + tr * .04; }
    for (const [k, x] of [['L', 1], ['R', -1]]) { const s = skis[k]; s.position.set(x * (.085 + a.frein * .04), a.air * .05, -x * L * .03); s.rotation.set(-a.air * .15, -x * a.frein * .24, a.air * x * .15); }
    B.queue.rotation.set(-.3 * mv, 0, S(t * (jo ? 19 : 9 + mv * 6)) * (tr ? .06 : .45)); const h = T; h.rotation.set(-co.rotation.x + tr * .55 - a.air * .1 - jo * .15 + tk * .08, S(t * .7) * .2 * (1 - mv) + tr * S(t * 2) * .2 + (e.regard || 0), S(t * .43) * .12 * (1 - mv) + L * .15);
    [B.oreilleL, B.oreilleR].forEach((r, i) => { r.rotation.set(mv * .4 + S(t * 17 + i) * .12 * mv, 0, (i ? -1 : 1) * (mv * .55 + a.air * .6 + jo * .4 * Math.abs(S(t * 8)))); });
    const cg = (t + 1.7) % 3.9, f = cg < .16 ? S(cg / .16 * PI) : 0; B.oeilL.scale.y = B.oeilR.scale.y = Math.max(.1, 1 - f) * (tr ? .55 : jo ? .8 : 1); B.gueule.scale.y = .45 + .75 * Math.max(jo, a.air, e.turbo ? 1 : 0) * (.8 + .2 * S(t * 14)); B.sourcils.position.y = B.sourcils.userData.r.y + a.air * .015 + jo * .012 - tr * .004;
  };
  o.afficheSkis = v => { for (const k of 'LR') skis[k].children[0].visible = v; }; o.pose(0); return niveaux(o);
}
