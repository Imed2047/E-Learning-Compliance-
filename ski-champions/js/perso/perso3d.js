// Nouveaux Lyn et Poucci : sculptures (perso/*.json, faites par outils/perso) avec squelette, visages peints et animations.
import * as THREE from 'three';
import { demarche } from './demarche.js';
import { cv, tex, rng, lerp, rythme, clamp } from './kit.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
const octets = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export function decoder(p) { // une pièce : positions sur 16 bits, normales sur 8 bits, couleurs, os
  const g = p.geo = new THREE.BufferGeometry(), q = new Uint16Array(octets(p.p)), P = new Float32Array(q.length), n4 = new Float32Array(new Int8Array(octets(p.N))); for (let i = 0; i < q.length; i++) { P[i] = p.lo[i % 3] + q[i] / 65535 * p.d[i % 3]; n4[i] /= 127; }
  const att = (k, a, s, nz) => g.setAttribute(k, new THREE.BufferAttribute(a, s, nz)); att('position', P, 3); att('normal', n4, 3); att('color', new Uint8Array(octets(p.c)), 3, true); if (p.uv) att('uv', new Float32Array(octets(p.uv)), 2); att('skinIndex', new Uint8Array(octets(p.j)), 4); att('skinWeight', new Uint8Array(octets(p.w)), 4, true);
  const I = octets(p.i); g.setIndex(new THREE.BufferAttribute(p.n < 65536 ? new Uint16Array(I) : new Uint32Array(I), 1)); g.computeBoundingSphere(); for (const k of ['p', 'N', 'c', 'uv', 'j', 'w', 'i']) delete p[k]; return p;
}
export async function charger() {
  const lit = async n => { const r = await fetch(`perso/${n}.json`); if (!r.ok) throw Error(n + ' ' + r.status); const D = await r.json(); D.pieces.forEach(decoder); return D; };
  const [l, p, md] = await Promise.all([lit('lyn'), lit('poucci'), fetch('perso/p/mainLd.json').then(r => r.json()).then(decoder)]); l.md = md; return { lyn: o => lyn(l, o), poucci: () => poucci(p) };
}
export function monter(D, mats) { // un squelette, une peau par matière
  const g = new THREE.Group(), os = {}, L = []; for (const [n, pa, [x, y, z]] of D.os) { const b = new THREE.Bone(), P = pa < 0 ? [0, 0, 0] : D.os[pa][2]; b.name = n; b.position.set(x - P[0], y - P[1], z - P[2]); b.userData.r = b.position.clone(); (pa < 0 ? g : L[pa]).add(b); L.push(b); os[n] = b; }
  g.updateMatrixWorld(true); const sk = new THREE.Skeleton(L); for (const p of D.pieces) { const m = new THREE.SkinnedMesh(p.geo, mats[p.mat](p.k)); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 1.5); m.castShadow = p.mat !== 'verre' && p.mat !== 'reflet'; m.receiveShadow = p.mat !== 'reflet'; m.name = p.mat; g.add(m); m.bind(sk, new THREE.Matrix4()); } return [g, os];
}
const teinte = k => new THREE.Color().setRGB(...k), M = (k, o) => new THREE.MeshPhysicalMaterial({ color: teinte(k), vertexColors: true, ...o });
export const eclat = (c, i, r) => ({ sheen: i, sheenColor: new THREE.Color(c), sheenRoughness: r });

// Une lueur douce de la couleur même : à l'ombre, la peau et les cheveux ne virent ni au gris ni au bleu.
const LUEUR = '#include <emissivemap_fragment>'; export const luit = (m, k) => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f?.call(m, s); s.fragmentShader = s.fragmentShader.replace(LUEUR, `${LUEUR}\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(${k});`); }; m.customProgramCacheKey = () => 'lueur' + k + (m.map ? 'v' : ''); return m; };

// ---------- Visage peint : quatre regards et quatre bouches, rangés sur une même planche ----------
// Repère du dessin : x de -1 à 1, y de 9,2 (haut) à 7,2 (bas). Les yeux et la bouche se choisissent séparément.
const Y = y => 9.2 - y;
function visage(g, peau, yeux, bouche, o = {}) {
  g.fillStyle = peau; g.fillRect(-1, 0, 2, 2); const L = new THREE.Color(peau).getHSL({}).l, fo = clamp(L / .7, .35, 1);
  const halo = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, Y(y)); g.scale(rx, ry); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(.5, `rgba(${c},${a * .45})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); };
  halo(0, 7.55, .8, .3, '255,205,160', .4 * fo * fo); halo(0, 8.55, .5, .2, '255,212,170', .4 * fo * fo); for (const s of [1, -1]) { halo(s * .40, 7.98, .26, .19, '240,110,80', .42 * fo); halo(s * .37, 8.42, .26, .15, '170,85,50', .5 * fo); halo(s * .74, 8.1, .12, .24, '225,100,65', .5 * fo); }
  halo(0, 8.02, .13, .10, '225,95,65', .5 * fo); halo(-.03, 8.06, .05, .05, '255,240,220', .5 * fo); halo(0, 7.95, .1, .035, '150,60,35', .5); g.lineCap = g.lineJoin = 'round';
  for (const s of [1, -1]) { g.save(); g.translate(s * .355, Y(8.29)); g.scale(s, 1); yeux < 1 || yeux > 2 ? ouvert(g, s, o) : ferme(g, yeux); if (yeux === 3) { g.save(); g.beginPath(); g.moveTo(-.2, -.2); g.lineTo(.23, -.2); g.lineTo(.22, -.075); g.quadraticCurveTo(0, -.105, -.19, -.035); g.closePath(); g.clip(); g.fillStyle = peau; g.fillRect(-.3, -.3, .6, .4); g.restore(); g.strokeStyle = '#140907'; g.lineWidth = .036; g.beginPath(); g.moveTo(-.178, -.02); g.quadraticCurveTo(0, -.105, .205, -.066); g.stroke(); }
    g.fillStyle = o.sourcil || '#1c100c'; g.save(); if (yeux === 3) { g.translate(0, .045); g.rotate(.13); } else if (yeux === 2) g.translate(0, -.03); if (o.homme) { g.translate(0, .09); g.scale(1.08, 1.42); } g.beginPath(); g.moveTo(-.185, -.215); g.bezierCurveTo(-.19, -.265, -.16, -.285, -.12, -.290); g.bezierCurveTo(.0, -.315, .12, -.31, .25, -.215); g.bezierCurveTo(.12, -.262, .0, -.262, -.10, -.232); g.bezierCurveTo(-.14, -.222, -.17, -.205, -.185, -.215); g.fill(); g.restore();
    g.fillStyle = 'rgba(110,40,25,.8)'; g.beginPath(); g.ellipse(-.297, .318, .022, .011, -.35, 0, 7); g.fill(); g.restore(); }
  if (!bouche) { halo(0, 7.735, .12, .04, '205,75,70', .5); halo(0, 7.83, .15, .035, '210,90,70', .4); g.strokeStyle = '#6b2416'; g.lineWidth = .017; g.beginPath(); g.moveTo(-.215, Y(7.835)); g.bezierCurveTo(-.12, Y(7.765), -.05, Y(7.782), 0, Y(7.780)); g.bezierCurveTo(.05, Y(7.782), .12, Y(7.765), .215, Y(7.835)); g.stroke(); }
  else { const [w, h, u] = [0, [.150, .085, .045], [.215, .185, .045], [.085, .110, 0]][bouche], y = Y(7.835); g.beginPath(); if (bouche === 3) g.ellipse(0, Y(7.785), w, h, 0, 0, 7); else { g.moveTo(-w, y - .012); g.quadraticCurveTo(0, y + u, w, y - .012); g.bezierCurveTo(w * .95, y + h * .95, w * .45, y + h * 1.05, 0, y + h * 1.05); g.bezierCurveTo(-w * .45, y + h * 1.05, -w * .95, y + h * .95, -w, y - .012); } g.closePath(); g.save(); g.clip(); g.fillStyle = '#4a1014'; g.fillRect(-.4, 0, .8, 2); g.fillStyle = '#e2707a'; g.beginPath(); g.ellipse(0, y + h * 1.12, w * .62, h * .5, 0, 0, 7); g.fill(); if (bouche < 3) { g.fillStyle = '#fffaf4'; g.beginPath(); g.moveTo(-w * .9, y - .05); g.lineTo(w * .9, y - .05); g.lineTo(w * .78, y + h * .22); g.quadraticCurveTo(0, y + h * .42, -w * .78, y + h * .22); g.fill(); } g.restore(); g.strokeStyle = '#8a3426'; g.lineWidth = .016; g.stroke(); }
  if (bouche < 3) { g.strokeStyle = 'rgba(130,55,35,.55)'; g.lineWidth = .013; const w = bouche === 1 ? .165 : .225; for (const s of [1, -1]) { g.beginPath(); g.arc(s * w, Y(7.84), .022, s > 0 ? -1.1 : 2.2, s > 0 ? .9 : 4.2); g.stroke(); } }
}
function ferme(g, n) { g.strokeStyle = '#140907'; g.lineWidth = .03; g.beginPath(); if (n === 2) { g.moveTo(-.165, .045); g.bezierCurveTo(-.11, -.10, .11, -.10, .19, .035); } else { g.moveTo(-.17, .03); g.bezierCurveTo(-.08, .10, .10, .10, .195, .015); } g.stroke(); g.lineWidth = .02; for (const [x, y] of n === 2 ? [[.19, .035]] : [[.195, .015], [.14, .06]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + .04, y + .022); g.stroke(); } }
function ouvert(g, s, o) {
  const A = () => { g.beginPath(); g.moveTo(-.170, .035); g.bezierCurveTo(-.155, -.10, -.06, -.158, .025, -.152); g.bezierCurveTo(.11, -.146, .165, -.075, .188, -.012); g.bezierCurveTo(.165, .07, .09, .125, .0, .125); g.bezierCurveTo(-.08, .125, -.14, .09, -.170, .035); };
  g.save(); A(); g.clip(); let G = g.createLinearGradient(0, -.16, 0, .13); G.addColorStop(0, '#c9bdbb'); G.addColorStop(.4, '#fffdfb'); G.addColorStop(1, '#fff'); g.fillStyle = G; g.fillRect(-.3, -.3, .6, .6);
  const x = -.005, y = -.018, r = .118; G = g.createRadialGradient(x, y + .055, .01, x, y, r); const ir = o.iris ? new THREE.Color(o.iris) : 0, ton = f => '#' + ir.clone().multiplyScalar(f).getHexString(); G.addColorStop(0, ir ? ton(2.2) : '#7a4526'); G.addColorStop(.45, ir ? ton(1) : '#40230f'); G.addColorStop(.85, ir ? ton(.45) : '#25130b'); G.addColorStop(1, '#0c0605'); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; g.strokeStyle = i % 3 ? 'rgba(190,120,70,.18)' : 'rgba(20,8,4,.3)'; g.lineWidth = .004; g.beginPath(); g.moveTo(x + C(a) * .06, y + S(a) * .06); g.lineTo(x + C(a) * .104, y + S(a) * .104); g.stroke(); }
  g.fillStyle = '#070404'; g.beginPath(); g.arc(x, y, .074, 0, 7); g.fill(); G = g.createLinearGradient(0, -.16, 0, -.02); G.addColorStop(0, 'rgba(10,4,4,.75)'); G.addColorStop(1, 'rgba(10,4,4,0)'); g.fillStyle = G; g.fillRect(-.3, -.3, .6, .4);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + s * .036, y - .046, .032, .036, 0, 0, 7); g.fill(); g.globalAlpha = .85; g.beginPath(); g.arc(x - s * .040, y - .036, .013, 0, 7); g.fill(); g.globalAlpha = .5; g.beginPath(); g.arc(x - s * .035, y + .062, .013, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#140907'; g.beginPath(); g.moveTo(-.178, .045); g.bezierCurveTo(-.165, -.11, -.06, -.182, .03, -.178); g.bezierCurveTo(.125, -.172, .18, -.10, .232, -.068); g.bezierCurveTo(.215, -.045, .205, -.03, .194, -.004); g.bezierCurveTo(.16, -.07, .105, -.137, .025, -.142); g.bezierCurveTo(-.06, -.146, -.148, -.085, -.178, .045); g.fill();
  g.strokeStyle = 'rgba(105,45,25,.75)'; g.lineWidth = .009; g.beginPath(); g.moveTo(.18, .015); g.bezierCurveTo(.155, .085, .09, .132, .0, .132); g.bezierCurveTo(-.06, .132, -.11, .112, -.14, .082); g.stroke(); g.strokeStyle = 'rgba(130,60,35,.7)'; g.lineWidth = .010; g.beginPath(); g.moveTo(-.12, -.165); g.bezierCurveTo(-.05, -.215, .09, -.225, .17, -.150); g.stroke();
}
export function planche(o = {}) { const N = o.taille || 2048, c = document.createElement('canvas'); c.width = c.height = N; const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; return [t, peau => { const g = c.getContext('2d'), k = N / 4; for (let i = 0; i < 4; i++) { g.save(); g.setTransform(k, 0, 0, k, (i % 2) * N / 2 + k, (i >> 1) * N / 2); g.beginPath(); g.rect(-1, 0, 2, 2); g.clip(); visage(g, peau, i, i, o); g.restore(); } t.needsUpdate = true; }]; }

export const REF = { skin: '#f0c19c', hair: '#5a3320' }, PEAU = '#f2b184', BRUN = '#4c2d1b';
export const accorde = (c, ref, vrai) => { const a = new THREE.Color(c), b = new THREE.Color(ref), d = new THREE.Color(vrai); for (const k of 'rgb') a[k] = Math.min(.95, a[k] / b[k] * d[k]); return a; }; // les couleurs du menu, dans la palette du nouveau modèle

export function peauFace(o = {}) { // matière du visage : le regard et la bouche se choisissent par J(regard, bouche)
  if (o.poil !== undefined) o.sourcil = '#' + new THREE.Color(o.poil).multiplyScalar(.45).getHexString();
  const uE = { value: new THREE.Vector2() }, uM = { value: new THREE.Vector2() }, [map, peindre] = planche(o), pl = { roughness: .7, specularIntensity: .15, ...eclat('#ff9a70', .35, .5) };
  const face = new THREE.MeshPhysicalMaterial({ map, vertexColors: true, ...pl }); face.onBeforeCompile = s => { Object.assign(s.uniforms, { uE, uM }); s.fragmentShader = 'uniform vec2 uE, uM;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec2 dX = dFdx(vMapUv) * .5, dY = dFdy(vMapUv) * .5; diffuseColor *= textureGrad(map, (vMapUv + (vMapUv.y < .62 ? uE : uM)) * .5, dX, dY);'); }; luit(face, '.30, .22, .17');
  const col = i => [i % 2, i >> 1]; return { face, peindre, J: (e, m) => { uE.value.set(...col(e)); uM.value.set(...col(m)); } };
}
function lyn(D, o = {}) {
  const { face, peindre, J: Jf } = peauFace(), pl = { roughness: .7, specularIntensity: .15, ...eclat('#ff9a70', .35, .5) };
  const main = new THREE.MeshPhysicalMaterial({ vertexColors: true, ...pl }), rel = tex(cv(128, 128, g => { g.fillStyle = '#888'; g.fillRect(0, 0, 128, 128); const r = rng(3); for (let i = 0; i < 420; i++) { const v = 60 + r() * 150 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(r() * 128, 0, 1 + r() * 2, 128); } }), false), hair = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, bumpMap: rel, bumpScale: 1.4, ...eclat('#c98a5a', .4, .4) });
  luit(main, '.30, .22, .17'); luit(hair, '.65, .52, .42');
  let kH = [1, 1, 1], kP = [1, 1, 1]; const mats = { visage: k => { face.color.setRGB(...k); return face; }, main: k => { kP = k; return main; }, cheveux: k => { kH = k; return hair; }, tissu: k => M(k.map(v => v * 1.15), { roughness: .66, ...eclat('#a8a4a8', .5, .45) }), divers: k => M(k, { roughness: .6 }), laiton: k => M([.70, .40, .11], { metalness: 1, roughness: .28 }), verre: () => new THREE.MeshPhysicalMaterial({ color: 0xcfeaf5, transparent: true, opacity: .26, roughness: .02, envMapIntensity: 2, depthWrite: false }) };
  { const G = D.os.findIndex(x => x[0] === 'avantL'), pieces = D.pieces.map(p => { if (p.mat !== 'main') return p; const geo = p.geo.clone(), I = geo.index.array, j = geo.attributes.skinIndex; geo.setIndex([...I].filter((_, i) => j.getX(I[i - i % 3]) !== G)); return { ...p, geo }; }); D = { os: D.os, pieces: [...pieces, D.md] }; } // la main gauche détendue remplace le poing
  const [g, B] = monter(D, mats), J = g.userData; J.head = B.tete; J.body = B.corps; J.talk = 0;
  const skin = c => { const a = accorde(c, REF.skin, PEAU); peindre('#' + a.getHexString()); main.color.setRGB(a.r * kP[0], a.g * kP[1], a.b * kP[2]); }, cheveu = c => { const a = accorde(c, REF.hair, BRUN); hair.color.setRGB(a.r * kH[0], a.g * kH[1], a.b * kH[2]); }; skin(o.skin ?? REF.skin); cheveu(o.hair ?? REF.hair); J.mats = { skin: { color: { set: skin } }, hair: { color: { set: cheveu } } };
  J.face = Jf; J.neuf = 1;
  demarche(g, B, { loupe: 1, seed: .3, face: Jf }); J.anim(0, 0); return g;
}

function poucci(D) {
  const plaid = (f, l) => { const t = tex(cv(256, 256, g => { g.fillStyle = f; g.fillRect(0, 0, 256, 256); for (const [x, w, c] of l) { g.fillStyle = c; g.fillRect(x, 0, w, 256); g.fillRect(0, x, 256, w); } for (let i = 0; i < 256; i += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, i, 256, 2); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(i, 0, 2, 256); } })); t.flipY = false; return t; };
  const [g, B] = monter(D, { poil: k => M(k, { roughness: .95, ...eclat('#ffffff', .12, .6) }), brillant: k => M(k, { roughness: .16, clearcoat: .9, clearcoatRoughness: .05 }), reflet: () => new THREE.MeshBasicMaterial({ color: 0xffffff }), casquette: k => M(k, { roughness: .95, map: plaid('#7a4d2b', [[20, 44, 'rgba(45,24,12,.5)'], [110, 8, 'rgba(255,190,100,.6)'], [150, 40, 'rgba(45,24,12,.4)']]) }), echarpe: k => M(k, { roughness: .95, side: 2, map: plaid('#b9242e', [[20, 50, 'rgba(28,34,80,.55)'], [118, 12, 'rgba(255,214,110,.8)'], [150, 40, 'rgba(28,34,80,.4)']]) }) }), J = g.userData; J.head = B.tete; J.body = B.corps; J.talk = 0; J.neuf = 1; const y0 = B.corps.position.y, L = [B.avL, B.avR, B.arL, B.arR];
  let idle = 0, sit = 0; J.anim = (t, sp, joy) => { const w = Math.min(sp / 4.5, 1.2), p = J.ph = (J.ph || 0) + sp * rythme(J, t) * .07, q = p * 1.9; idle = w > .06 || joy || J.sniff ? 0 : idle + .016; sit = lerp(sit, idle > 1.6 ? 1 : 0, .07);
    L.forEach((l, i) => { l.rotation.x = S(q + (i === 0 || i === 3 ? 0 : PI)) * .55 * w + (i > 1 ? -sit * .95 : sit * .42); l.position.y = l.userData.r.y + (i > 1 ? sit * .035 : 0) + Math.max(0, C(q + (i === 0 || i === 3 ? 0 : PI)) * -1) * .03 * w; l.position.z = l.userData.r.z + (i > 1 ? sit * .03 : 0); });
    B.corps.position.y = y0 - sit * .03 + Math.abs(S(q)) * .035 * w + (joy ? Math.abs(S(t * 7 + 1)) * .16 : 0); B.corps.rotation.x = S(q * 2) * .045 * w - sit * .42; B.queue.rotation.z = S(t * (joy ? 17 : 11)) * .42; B.queue.rotation.x = sit * .35;
    const h = B.tete; h.rotation.y = S(t * .7) * .2 * (1 - w); h.rotation.z = S(t * .43) * .14 * (1 - w); h.rotation.x = (J.sniff ? .45 + S(t * 14) * .06 : 0) + sit * .40 - J.talk * .12;
    [B.oreilleL, B.oreilleR].forEach((e, i) => { e.rotation.x = w * .25 + S(q * 2 + i) * .14 * w + (joy ? S(t * 14 + i) * .28 : 0); e.rotation.z = (i ? -1 : 1) * Math.max(0, J.talk * .32 + (joy ? .3 : 0) + w * .12 + (t % 6 < .3 ? .16 : 0)); });
    const c = (t + 1.7) % 3.9, cl = c < .16 ? S(c / .16 * PI) : 0, o = Math.max(.08, 1 - cl) * (joy ? .72 : 1); B.oeilL.scale.y = B.oeilR.scale.y = o; const m = Math.min(1, J.talk * 1.3 + (joy ? .6 : 0) + (w > .5 ? .3 : 0)); B.gueule.scale.y = .42 + m * .85; B.sourcils.position.y = B.sourcils.userData.r.y + J.talk * .012 + (joy ? .01 : 0);
  }; J.anim(0, 0); return g;
}
