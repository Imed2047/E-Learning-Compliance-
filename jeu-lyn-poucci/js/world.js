// Construit Paris : monuments, immeubles haussmanniens, Seine, arbres, réverbères.
import * as THREE from 'three';
import { Kit, V, R, lerp, clamp, smooth, cv, tex, grain, blotch, relief, mat, rng } from './kit.js';
import { makeMaterials } from './materials.js';
import * as T from './terrain.js';
const { zc, hw, groundY, addBox, addCirc, BRIDGES, HILL } = T, PI = Math.PI;

export function instanced(scene, geos, mats, list, shadow = true, tint) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color();
  // découpage par secteurs de 110 m : ce qui est hors champ n'est pas dessiné
  const cells = {}; list.forEach(p => (cells[Math.floor(p.x / 110) + ',' + Math.floor(p.z / 110)] ||= []).push(p));
  for (const list of Object.values(cells)) for (const k in geos) {
    const I = new THREE.InstancedMesh(geos[k], mats[k], list.length); I.castShadow = shadow; I.receiveShadow = true;
    list.forEach((p, i) => { m.compose(V(p.x, p.y ?? 0, p.z), q.setFromAxisAngle(up, p.r || 0), V(p.s || 1, p.sy || p.s || 1, p.s || 1)); I.setMatrixAt(i, m); if (tint?.[k]) I.setColorAt(i, c.set(tint[k](p, i))); });
    scene.add(I);
  }
}

export function buildWorld(scene) {
  const M = makeMaterials(), W = { M, tick: [], lamps: [], trees: [] };
  const splat = paintGround(); W.splat = splat;
  ground(scene, splat, M); W.water = river(scene, M);
  eiffel(scene, M, W); arc(scene, M); louvre(scene, M, W); notreDame(scene, M); sacreCoeur(scene, M); kiosk(scene, M, W); quai(scene, M);
  city(scene, M); nature(scene, M, W); props(scene, M, W); boats(scene, M, W);
  return W;
}

function paintGround() {
  const S = 2048, k = S / 400;
  return cv(S, S, g => {
    g.fillStyle = '#8f8a80'; g.fillRect(0, 0, S, S); blotch(g, S, S, 260, 'rgba(60,55,50,.09)', 20, 120, 21); blotch(g, S, S, 160, 'rgba(225,215,195,.08)', 20, 100, 22);
    g.setTransform(k, 0, 0, k, S / 2, S / 2);
    const rect = (c, x, z, w, h) => { g.fillStyle = c; g.fillRect(x, z, w, h); }, circ = (c, x, z, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
    const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); p.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.stroke(); };
    // Champs-Élysées
    line('#b9ae9b', 24, [-110, -70], [-22, -44]); line('#5e5f62', 13, [-110, -70], [-26, -45]); g.setLineDash([3, 3]); line('#d8d4c8', .35, [-105, -68.5], [-28, -45.7]); g.setLineDash([]);
    circ('#b9ae9b', -110, -70, 33); circ('#5e5f62', -110, -70, 29); circ('#c4b8a2', -110, -70, 19); for (let a = 0; a < 12; a++) line('#a99c86', .5, [-110, -70], [-110 + Math.cos(a * PI / 6) * 19, -70 + Math.sin(a * PI / 6) * 19]);
    // Champ-de-Mars
    rect('#cdbb93', -138, 44, 66, 108); rect('#5f7f3a', -134, 108, 24, 42); rect('#5f7f3a', -100, 108, 24, 42); circ('#5f7f3a', -130, 60, 6); circ('#5f7f3a', -80, 60, 6);
    // Louvre
    rect('#cbbd9f', -30, -76, 82, 74); for (let x = -30; x < 52; x += 4) line('rgba(120,100,70,.25)', .15, [x, -76], [x, -2]); for (let z = -76; z < -2; z += 4) line('rgba(120,100,70,.25)', .15, [-30, z], [52, z]); circ('#5f7f3a', -20, -62, 6); circ('#5f7f3a', -20, -22, 6);
    // butte Montmartre
    circ('#5d7d38', HILL.x, HILL.z, 64); circ('#c3b69c', HILL.x, HILL.z, 25); rect('#c3b69c', HILL.x - 7, HILL.z + 18, 14, 48);
    // jardin du kiosque
    g.fillStyle = '#66863f'; g.fillRect(4, 54, 66, 64); circ('#d6c49b', 36, 86, 19); line('#d6c49b', 6, [36, 50], [36, 118]); line('#d6c49b', 6, [2, 86], [72, 86]); for (const [x, z] of [[14, 64], [58, 64], [14, 108], [58, 108]]) { circ('#d6c49b', x, z, 6); circ('#b8506b', x, z, 4); circ('#e7c44c', x, z, 2.4); }
    // quais
    for (const s of [-1, 1]) line('#b7ab96', 9, ...Array.from({ length: 81 }, (_, i) => { const x = -200 + i * 5; return [x, zc(x) + s * (hw(x) + 4)]; }));
    circ('#c4b8a2', 68, zc(68), 11); g.setTransform(1, 0, 0, 1, 0, 0); grain(g, S, S, 12);
  });
}

// Sol, talus et murs de quai, communs aux deux villes
export function groundBase(scene, splat, M, lisse) {
  const map = tex(splat); map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const cob = cv(512, 512, g => { if (lisse) { g.fillStyle = '#929292'; g.fillRect(0, 0, 512, 512); return grain(g, 512, 512, 60); } const r = rng(4); g.fillStyle = '#4c4a47'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const l = 120 + r() * 60; g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 + 1.5, y * 32 + 1.5, 29, 29, 8); g.fill(); if (x === 15 && y % 2) { g.beginPath(); g.roundRect(-14.5, y * 32 + 1.5, 29, 29, 8); g.fill(); } } grain(g, 512, 512, 40); });
  const gra = cv(512, 512, g => { const r = rng(8); g.fillStyle = '#777'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const x = r() * 512, y = r() * 512, l = 80 + r() * 130; g.strokeStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 8 - 4, y - 5 - r() * 8); g.stroke(); } });
  const m = new THREE.MeshStandardMaterial({ map, roughness: .92, normalMap: tex(relief(cob, 1.6), false, 100) });
  m.onBeforeCompile = s => {
    s.uniforms.dC = { value: tex(cob, false) }; s.uniforms.dG = { value: tex(gra, false) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform sampler2D dC;uniform sampler2D dG;float gr;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      gr=smoothstep(.02,.07,diffuseColor.g-diffuseColor.r);
      float dd=mix(texture2D(dC,vW*.25).r*1.5+.12,(texture2D(dG,vW*.35).r*.8+texture2D(dG,vW*.047).r*.8)*1.15,gr);
      diffuseColor.rgb*=dd;`)
      .replace('#include <normal_fragment_maps>', 'vec3 n0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,n0,gr));');
  };
  const xs = []; for (let x = -460; x < -192; x += 20) xs.push(x); for (let x = -192; x <= 192; x += 3) xs.push(x); for (let x = 200; x <= 460; x += 20) xs.push(x);
  const strip = (z0, z1, n, fy) => {
    const p = [], u = [], I = [], w = n + 1;
    xs.forEach((x, i) => { for (let j = 0; j <= n; j++) { const z = lerp(z0(x), z1(x), j / n); p.push(x, fy ? fy(x, z) : T.landY(x, z), z); u.push(x / 400 + .5, .5 - z / 400); if (i && j) { const a = (i - 1) * w + j - 1, b = i * w + j - 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.receiveShadow = true; scene.add(o);
  };
  const wall = f => { const p = [], u = [], I = []; xs.forEach((x, i) => { const z = f(x); p.push(x, .02, z, x, -7, z); u.push(x * .12, 0, x * .12, -.85); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); const m2 = M.stone.clone(); m2.side = 2; const o = new THREE.Mesh(g, m2); o.receiveShadow = true; scene.add(o); };
  return { m, xs, strip, wall };
}
function ground(scene, splat, M) {
  const { m, xs, strip, wall } = groundBase(scene, splat, M), N = x => zc(x) - hw(x), S = x => zc(x) + hw(x);
  strip(x => -460, x => Math.min(-200, N(x) - 1), 6, () => 0); strip(x => Math.min(-200, N(x) - 1), N, 80); strip(S, x => Math.max(200, S(x) + 1), 50); strip(x => Math.max(200, S(x) + 1), x => 500, 6, () => 0);
  // murs de quai et parapets
  wall(N); wall(S);
  const K = new Kit();
  for (const f of [N, S]) for (let x = -300; x < 300; x += 3) { if (BRIDGES.some(b => Math.abs(x + 1.5 - b) < 5.6)) continue; const a = f(x), b = f(x + 3); K.box('stone', Math.hypot(3, b - a) + .05, .85, .45, x + 1.5, .42, (a + b) / 2, -Math.atan2(b - a, 3)); K.box('trim', Math.hypot(3, b - a) + .05, .12, .62, x + 1.5, .9, (a + b) / 2, -Math.atan2(b - a, 3)); }
  // île de la Cité
  const sh = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * PI * 2, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** .667 * 36, z = Math.sign(s) * Math.abs(s) ** .667 * 16.5, X = x + 95, Z = z + zc(X); i ? sh.lineTo(X, -Z) : sh.moveTo(X, -Z); }
  const ig = new THREE.ShapeGeometry(sh, 12); ig.rotateX(-PI / 2); { const p = ig.attributes.position, u = ig.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 400 + .5, .5 - p.getZ(i) / 400); } const im = new THREE.Mesh(ig, m); im.position.y = 0; im.receiveShadow = true; scene.add(im);
  const pts = sh.getPoints(); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], x = (a.x + b.x) / 2, z = -(a.y + b.y) / 2, l = a.distanceTo(b), r = Math.atan2(b.y - a.y, b.x - a.x); K.box('stone', l + .1, 7, .5, x, -3.45, z, r); if (Math.abs(x - 68) > 5.6) K.box('stone', l + .1, .9, .45, x, .45, z, r); }
  // ponts
  for (const bx of BRIDGES) {
    const segs = bx === 68 ? [[zc(68) - hw(68) - 3, zc(68) - 11.5], [zc(68) + 11.5, zc(68) + hw(68) + 3]] : [[zc(bx) - hw(bx) - 3, zc(bx) + hw(bx) + 3]];
    for (const [a, b] of segs) {
      const L = b - a, n = Math.max(1, Math.round(L / 11)), s = new THREE.Shape(), top = z => groundY(bx, clamp(z, a, b)); s.moveTo(a, -6); for (let i = 0; i < n; i++) { const c0 = a + i * L / n + .9, c1 = a + (i + 1) * L / n - .9; s.lineTo(c0, -6); s.lineTo(c0, -3.8); for (let k = 1; k <= 12; k++) { const t = k / 12, A = PI * (1 - t); s.lineTo((c0 + c1) / 2 + Math.cos(A) * (c1 - c0) / 2, -3.8 + Math.sin(A) * 2.9); } s.lineTo(c1, -6); } s.lineTo(b, -6); for (let k = 0; k <= 16; k++) { const z = lerp(b, a, k / 16); s.lineTo(z, top(z) + .02); }
      K.add('stone', new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }), bx + 5, 0, 0, 0, -PI / 2, 0);
      for (const e of [-1, 1]) for (let k = 0; k < 16; k++) { const z0 = lerp(a, b, k / 16), z1 = lerp(a, b, (k + 1) / 16), y = (top(z0) + top(z1)) / 2; const sl = -Math.atan2(top(z1) - top(z0), z1 - z0), l = Math.hypot(z1 - z0, top(z1) - top(z0)) + .06; K.box('stone', .4, 1, l, bx + e * 4.7, y + .42, (z0 + z1) / 2, 0, sl); K.box('trim', .6, .14, l, bx + e * 4.7, y + .97, (z0 + z1) / 2, 0, sl); }
    }
  }
  // la pierre des ponts et des quais se voit des deux côtés
  const mats = { ...M, stone: M.stone.clone() }; mats.stone.side = 2; scene.add(K.build(mats, { stone: .2 }));
}

export function river(scene, M) {
  const h = cv(256, 256, g => { const d = g.createImageData(256, 256), r = rng(77), ws = Array.from({ length: 26 }, () => [Math.round(r() * 18 - 9), Math.round(r() * 18 - 9), r() * 6.28, .3 + r()]); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let v = 0; for (const [a, b, p, k] of ws) v += Math.sin((a * x + b * y) / 256 * 6.2832 + p) * k / (1 + Math.hypot(a, b) * .12); const i = (y * 256 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + v * 13; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
  const pts = [], I = []; for (let i = 0; i <= 90; i++) { const x = -460 + i * 920 / 90; pts.push(x, T.RIVER_Y, zc(x) - hw(x) - .5, x, T.RIVER_Y, zc(x) + hw(x) + .5); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  // géométrie à plat dans le plan XY : le miroir de Water attend une normale +Z puis une rotation
  const g = new THREE.BufferGeometry(), p2 = []; for (let i = 0; i < pts.length; i += 3) p2.push(pts[i], -pts[i + 2], 0); g.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(p2.filter((_, i) => i % 3 < 2).map(v => v / 14), 2));
  return { geo: g, normals: tex(relief(h, 3), false) };
}

function beam(list, a, b, t) { list.push([a, b, t]); }
function eiffel(scene, M, W) {
  const cx = -105, cz = 85, L = [], out = y => 20.8 * Math.exp(-y / 31) + .55, thick = y => Math.min(out(y), lerp(7.6, 3.4, clamp(y / 38, 0, 1))), ys = []; for (let y = 0; y < 100; y += clamp(3.3 - y * .012, 1.9, 3.3)) ys.push(y); ys.push(100);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 1; i < ys.length; i++) {
    const c = y => { const o = out(y), n = o - thick(y); return [V(sx * o, y, sz * o), V(sx * n, y, sz * o), V(sx * n, y, sz * n), V(sx * o, y, sz * n)]; }, a = c(ys[i - 1]), b = c(ys[i]), t = lerp(.5, .16, ys[i] / 100);
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; beam(L, a[k], b[k], t); if (ys[i] > 70 && k !== 0 && k !== 3) continue; beam(L, a[k], b[n], t * .42); beam(L, a[n], b[k], t * .42); beam(L, b[k], b[n], t * .5); }
  }
  for (let f = 0; f < 4; f++) { const r = f * PI / 2, P = (x, y, z) => V(x * Math.cos(r) + z * Math.sin(r), y, -x * Math.sin(r) + z * Math.cos(r)); let p; for (let i = 0; i <= 26; i++) { const a = PI * i / 26, z = out(4 + Math.sin(a) * 11.5) - .4, q = P(Math.cos(a) * 12.6, 4 + Math.sin(a) * 11.5, z), q2 = P(Math.cos(a) * 11.3, 4 + Math.sin(a) * 10.4, z); if (p) { beam(L, p[0], q, .4); beam(L, p[1], q2, .3); beam(L, p[0], q2, .16); beam(L, p[1], q, .16); } p = [q, q2]; } }
  const I = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.tower, L.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), d = V(); L.forEach(([a, b, t], i) => { d.subVectors(b, a); const l = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.normalize()); I.setMatrixAt(i, m.compose(a.clone().add(b).multiplyScalar(.5), q, V(t, l + t * .4, t))); });
  I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; I.position.set(cx, 0, cz); scene.add(I);
  const K = new Kit(); for (const [y, s, h] of [[17.6, 13.8, 1.5], [37, 8, 1.2], [92, 2.5, 1.2]]) { K.box('tower', s * 2, h, s * 2, 0, y, 0); K.box('tower', s * 2 + 1, .3, s * 2 + 1, 0, y + h / 2, 0); for (let i = 0; i < 4; i++) K.add('rail', new THREE.PlaneGeometry(s * 2 + 1, 1.3), Math.sin(i * PI / 2) * (s + .5), y + h / 2 + .7, Math.cos(i * PI / 2) * (s + .5), 0, i * PI / 2); }
  K.box('tower', 14, 3, 14, 0, 20, 0); K.box('tower', 6, 2.6, 6, 0, 39, 0); K.box('tower', 3.4, 4, 3.4, 0, 95, 0); K.cyl('tower', .9, 1.7, 3, 0, 98.5, 0); K.cyl('tower', .08, .4, 14, 0, 106, 0, 8); K.add('lamp', new THREE.SphereGeometry(.5), 0, 100.6, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.box('stone', 11, 1.6, 11, sx * 17.3, .5, sz * 17.3); addBox(cx + sx * 17.3, cz + sz * 17.3, 5.6, 5.6, 0, 14); }
  const G = K.build(M, { stone: .2 }); G.position.set(cx, 0, cz); scene.add(G);
  // scintillement
  const n = 900, P = new Float32Array(n * 3), S = new Float32Array(n), r = rng(3); for (let i = 0; i < n; i++) { const [a, b] = L[r() * L.length | 0], t = r(); P.set([lerp(a.x, b.x, t) * 1.02, lerp(a.y, b.y, t), lerp(a.z, b.z, t) * 1.02], i * 3); S[i] = r() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 1));
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: 2, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'attribute float s;uniform float t,k;varying float a;void main(){a=k*pow(max(0.,sin(t*(5.+mod(s,5.))+s)),14.);vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=a*min(900./-p.z,26.);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);if(a<.03)discard;gl_FragColor=vec4(vec3(1.,.93,.75)*2.,(1.-smoothstep(0.,.5,d))*a);}' });
  const pt = new THREE.Points(g, sm); pt.position.set(cx, 0, cz); pt.frustumCulled = false; scene.add(pt); W.sparkle = sm.uniforms; W.tick.push(t => sm.uniforms.t.value = t);
}

export function archShape(w, h, r, base) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-r, 0); s.lineTo(-r, base); for (let i = 1; i <= 20; i++) { const a = PI * (1 - i / 20); s.lineTo(Math.cos(a) * r, base + Math.sin(a) * r); } s.lineTo(r, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); return s; }
function arc(scene, M) {
  const K = new Kit(), rot = Math.atan2(26, 88), W = 26, D = 13, H = 19; // l'axe de l'avenue
  // le grand passage regarde l'avenue ; les passages latéraux percent les piles
  const ex = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  for (const z of [-1, 1]) K.add('stone', ex(archShape(W, H, 4.4, 9.5), 3.8), 0, 0, z > 0 ? D / 2 - 3.8 : -D / 2);
  for (const x of [-1, 1]) { K.add('stone', ex(archShape(5.6, H, 1.9, 6), 8.4), x > 0 ? 4.4 : -4.4 - 8.4, 0, 0, 0, PI / 2, 0); }
  K.add('stone', ex(archShape(9.2, H, 4.4, 9.5), 6), 0, 0, -3); K.box('stone', W, 5.2, D, 0, H + 2.6, 0); K.box('trim', W + 1.6, .7, D + 1.6, 0, H, 0); K.box('trim', W + .8, .4, D + .8, 0, H - 1, 0); K.box('trim', W + 1.2, .8, D + 1.2, 0, H + 5.2, 0); K.box('trim', W + .5, .4, D + .5, 0, 9.4, 0);
  for (let i = 0; i < 27; i++) for (const s of [-1, 1]) K.box('trim', .45, .5, .8, -W / 2 + i, H - .55, s * (D / 2 + .3)); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) K.add('trim', new THREE.CylinderGeometry(.55, .55, .2, 16), -W / 2 + 1.3 + i * 1.8, H + 3, s * (D / 2 + .05), PI / 2);
  // hauts-reliefs : silhouettes en ronde-bosse
  const r = rng(6); for (const x of [-8.7, 8.7]) for (const s of [-1, 1]) { K.box('trim', 4.4, .8, 1.4, x, 2.6, s * (D / 2 + .5)); for (let i = 0; i < 7; i++) { const X = x + (r() - .5) * 2.8, Y = 3.8 + r() * 2.8; K.add('trim', new THREE.CapsuleGeometry(.42, 1.2, 4, 10), X, Y, s * (D / 2 + .3), 0, 0, r() - .5); K.add('trim', new THREE.SphereGeometry(.34, 12, 10), X, Y + 1.25, s * (D / 2 + .45)); } K.add('trim', new THREE.ConeGeometry(.9, 2.6, 4), x, 8, s * (D / 2 + .1), 0, 0, .5, 1.6, 1, .4); K.box('trim', 5, 2.6, .35, x, 13.6, s * (D / 2 + .1)); for (let i = 0; i < 8; i++) K.add('trim', new THREE.CapsuleGeometry(.2, .9, 3, 8), x - 2 + i * .57, 13.5, s * (D / 2 + .35)); }
  // flamme du souvenir
  K.cyl('dark', 1.1, 1.3, .15, 0, .08, 0, 24); K.add('lamp', new THREE.ConeGeometry(.22, .8, 10), 0, .5, 0); for (let i = 0; i < 10; i++) K.add(i % 3 ? 'flower' : 'bell', new THREE.SphereGeometry(.16, 8, 8), Math.cos(i) * .9, .2, Math.sin(i) * .9);
  const G = K.build({ ...M, stone: Object.assign(M.stone.clone(), { side: 2 }) }, { stone: .2 }); G.position.set(-110, 0, -70); G.rotation.y = PI / 2 - rot; scene.add(G);
  const a = G.rotation.y; for (const x of [-1, 1]) for (const z of [-1, 1]) { const lx = x * 8.7, lz = z * 4.7; addBox(-110 + lx * Math.cos(a) + lz * Math.sin(a), -70 - lx * Math.sin(a) + lz * Math.cos(a), 4.3, 1.9, a, 9); }
}

function wing(K, w, d, x, z, ry, h = 13) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (lx, y, lz, k, W, H, D) => K.box(k, W, H, D, x + lx * c + lz * s, y, z - lx * s + lz * c, ry);
  const n = Math.round(w / 4); P(0, h / 2, 0, 'stone', w, h, d); P(0, .5, 0, 'trim', w + .5, 1, d + .5); P(0, h * .48, 0, 'trim', w + .6, .5, d + .6); P(0, h, 0, 'trim', w + 1.2, .6, d + 1.2);
  for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const lx = -w / 2 + .5 + i * (w - 1) / n; P(lx, h * .24 + .6, e * (d / 2 + .15), 'trim', .55, h * .45, .4); P(lx, h * .74, e * (d / 2 + .15), 'trim', .5, h * .48, .35); if (i < n) { const m = lx + (w - 1) / n / 2; P(m, h * .22 + .4, e * (d / 2 + .03), 'pane', 1.7, 3.6, .2); K.add('pane', new THREE.CylinderGeometry(.85, .85, .2, 18), x + m * c + e * (d / 2 + .03) * s, h * .22 + 2.2, z - m * s + e * (d / 2 + .03) * c, PI / 2, 0, ry); P(m, h * .72, e * (d / 2 + .03), 'pane', 1.5, 3.4, .2); P(m, h * .72 + 2, e * (d / 2 + .25), 'trim', 2.2, .3, .5); } }
  const roof = new THREE.CylinderGeometry(.74, 1, 3.6, 4, 1); roof.rotateY(PI / 4); K.add('slate', roof, x, h + 2, z, 0, ry, 0, w / 1.414, 1, d / 1.414); addBox(x, z, w / 2 + .4, d / 2 + .4, ry, h + 3);
}
function louvre(scene, M, W) {
  const K = new Kit(), pane = mat(0x33424d, { roughness: .15, metalness: .3, emissive: 0xffb455, emissiveIntensity: 0 }); W.pane = pane;
  wing(K, 78, 9, 10, -73, 0); wing(K, 52, 9, 50, -46, PI / 2); wing(K, 26, 8, 34, -13, 0); for (const [x, z] of [[-25, -73], [10, -73], [50, -46]]) { K.box('stone', 11, 17, 11, x, 8.5, z); K.box('trim', 12, .7, 12, x, 17, z); const r = new THREE.CylinderGeometry(.55, 1, 6.5, 4, 1); r.rotateY(PI / 4); K.add('slate', r, x, 20.4, z, 0, 0, 0, 7.9, 1, 7.9); addBox(x, z, 5.6, 5.6, 0, 20); }
  // Pyramide de verre
  const px = 10, pz = -44, b = 8.6, h = 10.6; const g = new THREE.ConeGeometry(b * 1.414, h, 4, 1, true); g.rotateY(PI / 4); const gl = new THREE.Mesh(g, M.glass); gl.position.set(px, h / 2 + .3, pz); scene.add(gl); W.glow = new THREE.PointLight(0xffc070, 0, 40, 1.4); W.glow.position.set(px, 3, pz); scene.add(W.glow);
  const L = [], n = 11; for (let f = 0; f < 4; f++) { const r = f * PI / 2, P = (u, v) => { const k = 1 - v, x = u * b * k, z = b * k; return V(px + x * Math.cos(r) + z * Math.sin(r), v * h + .3, pz - x * Math.sin(r) + z * Math.cos(r)); }; for (let i = 0; i < n; i++) { const v = i / n; beam(L, P(-1, v), P(1, v), .07); const c = -1 + 2 * i / n; beam(L, P(c, 0), V(...lin(P, c, 1, b)), .06); beam(L, P(-c, 0), V(...lin(P, -c, -1, b)), .06); } beam(L, P(1, 0), P(1, 1), .16); }
  for (const [a, c, t] of L) { const d = c.clone().sub(a), l = d.length(); if (l < .1) continue; const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); K.add('steel', new THREE.BoxGeometry(t, l, t), (a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2, e.x, e.y, e.z); }
  addBox(px, pz, b + .3, b + .3, 0, 9); for (const s of [-1, 1]) { K.box('trim', .6, .5, 15, px + s * 15, .25, pz); K.box('pool', 7, .3, 15, px + s * 11.5, .16, pz); K.box('trim', .6, .5, 15, px + s * 8.9 - s * .9 + s * .2, .25, pz); addBox(px + s * 11.7, pz, 3.8, 7.8, 0, .6); }
  scene.add(K.build({ ...M, pane, steel: mat(0xc9d2d6, { metalness: .8, roughness: .3 }), pool: mat(0x2f5561, { roughness: .04, metalness: .5 }) }, { stone: .2, slate: .25 }));
}
// barre oblique de la pyramide : rejoint l'arête opposée
function lin(P, c, dir, b) { const v = (1 - c * dir) / 2, u = v >= 1 ? 0 : (c + dir * v) / (1 - v); const p = P(clamp(u, -1, 1), Math.min(v, 1)); return [p.x, p.y, p.z]; }

function rose() { return cv(512, 512, g => { g.fillStyle = '#b9aa8b'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); const c = ['#28489c', '#a4242e', '#e2ad38', '#3a7d59', '#6b3b8f']; g.fillStyle = '#1b1a20'; g.beginPath(); g.arc(0, 0, 246, 0, 7); g.fill(); [[238, 24, 34], [178, 24, 28], [122, 12, 30], [66, 12, 18]].forEach(([d, n, s], j) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.fillStyle = c[(i + j) % 5]; g.beginPath(); g.ellipse(Math.cos(a) * (d - s), Math.sin(a) * (d - s), s, d * 2.3 / n, a, 0, 7); g.fill(); } }); g.fillStyle = '#e2ad38'; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); }); }
function notreDame(scene, M) {
  const K = new Kit(), rt = tex(rose()), roseM = mat(0xffffff, { map: rt, emissiveMap: rt, emissive: 0xffffff, emissiveIntensity: .35, roughness: .3 });
  // axe +X = de la façade vers le chevet
  for (const s of [-1, 1]) {
    K.box('stone', 7, 21, 6.4, 3.5, 10.5, s * 5.2); K.box('stone', 5.4, 9, 5, 3.5, 25.5, s * 5.2); K.box('trim', 6.4, .6, 6, 3.5, 30, s * 5.2);
    for (const [ex, ez] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { K.box('stone', 1.1, 9.6, 1.1, 3.5 + ex * 2.7, 25.6, s * 5.2 + ez * 2.5); K.add('trim', new THREE.ConeGeometry(.45, 1.4, 6), 3.5 + ex * 2.7, 31, s * 5.2 + ez * 2.5); }
    for (const e of [-.95, .95]) { K.box('void', .2, 6.6, 1.1, .72, 25, s * 5.2 + e); K.add('void', new THREE.ConeGeometry(.55, 1.4, 12), .75, 29, s * 5.2 + e); K.box('void', 1.1, 6.6, .2, 3.5 + e, 25, s * 7.73); K.add('void', new THREE.ConeGeometry(.55, 1.4, 12), 3.5 + e, 29, s * 7.72); }
    K.box('void', .2, 4, 1.2, -.05, 13, s * 5.2 - .8); K.box('void', .2, 4, 1.2, -.05, 13, s * 5.2 + .8); K.add('trim', new THREE.TorusGeometry(1.7, .2, 8, 20, PI), 0, 15, s * 5.2, 0, PI / 2);
  }
  K.box('stone', 6, 21, 4.4, 3.4, 10.5, 0); K.box('trim', 1, .6, 17.4, 0, 9.2, 0); K.box('trim', 1, .6, 17.4, 0, 18, 0); K.box('trim', 1.2, .7, 17.4, 0, 21.2, 0);
  for (let i = 0; i < 27; i++) { const z = -8 + i * .615; K.add('trim', new THREE.CapsuleGeometry(.2, 1.1, 4, 8), -.25, 10.4, z); K.cyl('trim', .09, .09, 2.8, -.2, 19.6, z, 6); } // galerie des rois
  K.add('rose', new THREE.CylinderGeometry(2.7, 2.7, .3, 40), .35, 14.4, 0, 0, 0, PI / 2); K.add('trim', new THREE.TorusGeometry(2.8, .28, 10, 40), .1, 14.4, 0, 0, PI / 2);
  for (const z of [-5.2, 0, 5.2]) { for (let i = 0; i < 4; i++) { const r = 2.1 - i * .3, s = archShape(r * 2 + .5, 4.4 + r + .3, r, 4.2); K.add(i % 2 ? 'trim' : 'stone', new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), -.7 + i * .22, 0, z, 0, PI / 2); } K.box('door', .2, 4.6, 2.3, .06, 2.3, z); K.add('trim', new THREE.CylinderGeometry(1.15, 1.15, .22, 20), .05, 4.6, z, 0, 0, PI / 2); }
  K.box('stone', 33, 14, 9, 22, 7, 0); K.box('stone', 33, 7, 15.5, 22, 3.5, 0); K.box('stone', 6, 16, 17, 21, 8, 0); K.add('stone', new THREE.CylinderGeometry(4.5, 4.5, 14, 14), 38.5, 7, 0); K.add('stone', new THREE.CylinderGeometry(7.7, 7.7, 7, 18), 38.5, 3.5, 0);
  const pr = (w, h, l) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }); };
  K.add('slate', pr(10, 6, 32), 6.5, 14, 0, 0, PI / 2); K.add('slate', pr(7, 5, 17.4), 21, 16, -8.7); K.add('slate', new THREE.ConeGeometry(5, 6, 14), 38.5, 17, 0); K.add('slate', new THREE.CylinderGeometry(4.6, 8, 1.6, 18), 38.5, 7.8, 0); for (const s of [-1, 1]) { K.box('slate', 33, .3, 3.6, 22, 7.6, s * 6, 0, s * .28); K.add('rose', new THREE.CylinderGeometry(2.3, 2.3, .3, 32), 21, 11.5, s * 8.5, PI / 2); K.box('door', 2.4, 4.4, .3, 21, 2.2, s * 8.5); }
  K.cyl('slate', .7, 1.4, 5, 21, 21, 0, 8); K.add('slate', new THREE.ConeGeometry(.9, 15, 8), 21, 30, 0); K.add('gold', new THREE.SphereGeometry(.3), 21, 37.6, 0);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = 9.5 + i * 4.4; if (Math.abs(x - 21) < 3.2) continue; K.box('stone', 1, 9.5, 1.3, x, 4.75, s * 8.8); K.add('trim', new THREE.ConeGeometry(.6, 2.2, 4), x, 10.6, s * 8.8); K.box('stone', .5, .6, 5.2, x, 10.7, s * 6.5, 0, s * .62); K.box('glassy', 1.7, 4.2, .2, x + 2.2, 10.3, s * 4.5); K.box('glassy', 1.7, 3.6, .2, x + 2.2, 3.8, s * 7.75); }
  for (let i = 0; i < 6; i++) { const a = -PI / 2 + i * PI / 5; K.box('stone', 5, .6, .5, 38.5 + Math.cos(a) * 6.6, 10.7, Math.sin(a) * 6.6, -a, 0, -.6); K.box('stone', 1.2, 9, 1, 38.5 + Math.cos(a) * 9, 4.5, Math.sin(a) * 9, -a); }
  const G = K.build({ ...M, rose: roseM, void: mat(0x1c1a1c), door: mat(0x6b2f22), glassy: mat(0x283a66, { roughness: .2, emissive: 0x7a5530, emissiveIntensity: .25 }) }, { stone: .24, slate: .25 }), rot = -Math.atan(.24), ox = 79, oz = zc(79) + .5; G.position.set(ox, 0, oz); G.rotation.y = rot; scene.add(G);
  addBox(ox + 21 * Math.cos(rot), oz - 21 * Math.sin(rot), 21.5, 8.9, rot, 16); addCirc(ox + 39 * Math.cos(rot), oz - 39 * Math.sin(rot), 9.4, 14);
}

function sacreCoeur(scene, M) {
  const K = new Kit(), dome = (r, h, x, y, z) => { K.lathe('white', [[r * 1.08, 0], [r * 1.08, .3], [r, .4], ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [r * Math.cos(t * PI / 2) ** .62 * (1 - .1 * t) + .001, .4 + h * Math.sin(t * PI / 2) ** 1.1]; })], x, y, z, 32); K.cyl('white', r * .18, r * .2, h * .22, x, y + h + h * .1, z); K.add('white', new THREE.SphereGeometry(r * .2, 14, 10), x, y + h * 1.24, z, 0, 0, 0, 1, 1.3, 1); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; K.box('white', .12, h * .45, .3, x + Math.cos(a) * r * .97, y + h * .24, z + Math.sin(a) * r * .97, -a); } };
  const drum = (r, h, x, y, z, n) => { K.cyl('white', r, r, h, x, y + h / 2, z, 32); for (let i = 0; i < n; i++) { const a = i / n * 6.283; K.box('void', r * .06, h * .62, r * 3.4 / n, x + Math.cos(a) * r, y + h * .5, z + Math.sin(a) * r, -a); K.cyl('white', r * .06, r * .06, h, x + Math.cos(a + PI / n) * r * 1.05, y + h / 2, z + Math.sin(a + PI / n) * r * 1.05, 8); } K.cyl('white', r * 1.12, r * 1.12, .35, x, y + h, z, 32); };
  K.box('white', 21, 13, 22, 0, 6.5, -2); K.box('white', 22, .7, 23, 0, 13, -2); K.box('white', 13, 3, 14, 0, 14.5, -2); drum(5.6, 6, 0, 15, -2, 16); dome(5.6, 12, 0, 21, -2); for (const x of [-1, 1]) for (const z of [-1, 1]) { drum(2.3, 3.6, x * 8, 13, z * 7.6 - 2, 8); dome(2.3, 5.6, x * 8, 16.6, z * 7.6 - 2); }
  K.box('white', 5, 26, 5, 0, 13, -16); for (let i = 0; i < 4; i++) K.box('void', i % 2 ? 5.1 : 1.2, 5, i % 2 ? 1.2 : 5.1, i % 2 ? 0 : (i ? 1.3 : -1.3), 21, -16 + (i % 2 ? (i > 1 ? 1.3 : -1.3) : 0)); dome(2.5, 6, 0, 26, -16);
  // portique à trois arches
  for (const x of [-4.4, 0, 4.4]) K.add('white', new THREE.ExtrudeGeometry(archShape(4.4, 6.6, 1.5, 3.6), { depth: 3, bevelEnabled: false }), x, 0, 9); K.box('white', 14, .6, 3.8, 0, 6.8, 10.6); K.box('white', 11, 4, 1.6, 0, 9, 9.4); for (const x of [-4.4, 0, 4.4]) { K.box('door', 2.4, 4, .2, x, 2, 9.1); K.box('void', 1.5, 2.6, .2, x * .8, 9.2, 10.25); } K.add('trim', new THREE.CapsuleGeometry(.35, 1.2, 4, 10), 0, 12, 9.6);
  for (const s of [-1, 1]) { K.box('trim', 1.4, 1.8, 2.6, s * 6, 7.9, 10.8); K.add('copper', new THREE.CapsuleGeometry(.5, 1.6, 4, 10), s * 6, 10, 10.8, 1.2); K.add('copper', new THREE.CapsuleGeometry(.3, 1, 4, 10), s * 6, 11, 10.8); K.add('copper', new THREE.SphereGeometry(.28), s * 6, 11.9, 10.8); }
  const G = K.build({ ...M, void: mat(0x2a2c33), door: mat(0x4b5a4c) }, { white: .12 }); G.position.set(HILL.x, HILL.h, HILL.z); scene.add(G); addBox(HILL.x, HILL.z - 2, 11.2, 13, 0, 45); addBox(HILL.x, HILL.z - 16, 2.7, 2.7, 0, 60);
  // escaliers qui descendent la butte
  const E = new Kit(); for (let i = 0; i < 66; i++) { const z = HILL.z + 23 + i * .6, y = groundY(HILL.x, z + .3); E.box(i % 2 ? 'trim' : 'stone', 9, .55, .62, HILL.x, y - .14, z + .3); } for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const z = HILL.z + 24 + i * 3; E.box('stone', .5, 1, 3.4, HILL.x + s * 4.9, groundY(HILL.x, z) + .4, z, 0, Math.atan2(groundY(HILL.x, z - 1.5) - groundY(HILL.x, z + 1.5), 3)); E.add('hedge', new THREE.IcosahedronGeometry(1.1, 1), HILL.x + s * 6.6, groundY(HILL.x + s * 6.6, z) + .5, z); } scene.add(E.build(M, { stone: .2, trim: .2 }));
}

function kiosk(scene, M, W) {
  const K = new Kit(), x = 36, z = 92, n = 8; K.cyl('stone', 5.6, 5.8, .9, 0, .45, 0, 8); K.cyl('wood', 5.4, 5.4, .1, 0, .95, 0, 8); K.box('trim', 2.4, .3, 1.2, 0, .15, -6.1); K.box('trim', 2.4, .6, .7, 0, .3, -5.7);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283, X = Math.cos(a) * 5, Z = Math.sin(a) * 5, b = i / n * 6.283; K.cyl('green', .1, .12, 4, X, 3, Z, 10); K.add('gold', new THREE.SphereGeometry(.17), X, 4.9, Z); if (i !== 6) K.add('rail', new THREE.PlaneGeometry(3.8, 1), Math.cos(b) * 4.62, 1.5, Math.sin(b) * 4.62, 0, -b + PI / 2); K.add('green', new THREE.TorusGeometry(1.8, .07, 6, 16, PI), Math.cos(b) * 4.62, 4.1, Math.sin(b) * 4.62, 0, -b + PI / 2, 0, 1, .45, 1); for (let k = 0; k < 5; k++) { const t = (k - 2) / 5 * 3.8; K.add('lampion', new THREE.SphereGeometry(.13, 10, 8), Math.cos(b) * 5.2 - Math.sin(b) * t, 4.65 - .22 * (1 - (k - 2) ** 2 / 4), Math.sin(b) * 5.2 + Math.cos(b) * t); } }
  const r = new THREE.ConeGeometry(6.4, 2.4, 8); r.rotateY(PI / 8); K.add('zinc', r, 0, 6.1, 0); K.cyl('green', 6.1, 6.1, .3, 0, 4.95, 0, 8); K.lathe('zinc', [[1.2, 0], [1.3, .5], [.7, 1.2], [.15, 1.6], [.05, 2.6]], 0, 7, 0); K.add('gold', new THREE.SphereGeometry(.2), 0, 9.7, 0);
  const G = K.build(M, { stone: .25 }); G.position.set(x, 0, z); scene.add(G); W.stage = { x, y: 1, z }; addBox(x, z + .2, 5.2, 5.2, 0, 8);
  // guirlandes de lampions du bal, et rangées de chaises
  const L = new Kit(); for (const [ax, az, bx, bz] of [[36, 87, 20, 72], [36, 87, 52, 72], [20, 72, 52, 72], [20, 72, 14, 86], [52, 72, 58, 86]]) for (let i = 0; i <= 12; i++) { const t = i / 12, y = 5.2 - Math.sin(t * PI) * 1.2; L.add(['lampion', 'cream', 'blue', 'red'][i % 4], new THREE.SphereGeometry(.2, 12, 8), lerp(ax, bx, t), y, lerp(az, bz, t), 0, 0, 0, 1, 1.25, 1); L.box('dark', .02, .25, .02, lerp(ax, bx, t), y + .3, lerp(az, bz, t)); }
  for (const [a, b] of [[20, 72], [52, 72], [14, 86], [58, 86]]) { L.cyl('green', .07, .09, 5.4, a, 2.7, b, 8); addCirc(a, b, .2); }
  for (let i = 0; i < 12; i++) { const a = PI * (1.12 + .76 * (i % 6) / 5), d = 9.5 + (i / 6 | 0) * 2.4, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (Math.abs(X - x) < 2) continue; L.box('green', .5, .06, .5, X, .5, Z, -a); L.box('green', .06, .55, .5, X + Math.cos(a) * .25, .8, Z + Math.sin(a) * .25, -a); for (const [u, v] of [[.2, .2], [-.2, .2], [.2, -.2], [-.2, -.2]]) L.box('dark', .04, .5, .04, X + u, .25, Z + v); addCirc(X, Z, .35, 1); } scene.add(L.build(M));
}

function quai(scene, M) {
  const K = new Kit(), r = rng(15); for (let i = 0; i < 8; i++) { const x = -38 + i * 4.6, z = zc(x) + hw(x) + .55; K.box('green', 3.8, .9, 1, x, 1.35, z); K.box('green', 3.9, .08, 1, x, 2.2, z - .35, 0, -1); for (const s of [-1.6, 1.6]) K.box('dark', .1, .95, .8, x + s, .47, z); for (let b = 0; b < 22; b++) K.box(['red', 'blue', 'cream', 'gold', 'wood', 'flower'][r() * 6 | 0], .11 + r() * .05, .36 + r() * .18, .3, x - 1.7 + b * .16, 1.98, z + .2, 0, 0, (r() - .5) * .15); addBox(x, z, 2, .7, 0, 2.4); }
  // marchande de muguet
  const X = -4, Z = 33; K.box('wood', 2.6, .15, 1.2, X, .9, Z); for (const a of [-1.1, 1.1]) K.box('wood', .1, .9, 1, X + a, .45, Z); for (let i = 0; i < 14; i++) { const u = X - 1.1 + (i % 7) * .36, v = Z - .3 + (i / 7 | 0) * .55; K.cyl('pot', .13, .1, .22, u, 1.08, v, 10); for (let k = 0; k < 4; k++) { K.add('hedge', new THREE.ConeGeometry(.05, .4, 5), u + (k - 1.5) * .05, 1.35, v, 0, 0, (k - 1.5) * .25); K.add('bell', new THREE.SphereGeometry(.035, 6, 6), u + (k - 1.5) * .07, 1.42 + (k % 2) * .07, v + .05); } } K.cyl('dark', .04, .04, 3, X, 1.5, Z + .3, 8); K.add('red', new THREE.ConeGeometry(2, .7, 10, 1, true), X, 3.1, Z + .3); K.add('cream', new THREE.ConeGeometry(2.02, .6, 10, 1, true), X, 3.02, Z + .3, 0, PI / 10); addBox(X, Z, 1.4, .8, 0, 3); scene.add(K.build({ ...M, red: Object.assign(M.red.clone(), { side: 2 }) }));
}

// Immeubles haussmanniens : trois modèles, répétés avec de légères variations.
function block(w, d, fac, far) {
  const K = new Kit(), h = 19, face = (l, x, z, r) => { const g = new THREE.PlaneGeometry(l, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * Math.round(l / 12)); K.add('fac', g, x, h / 2, z, 0, r); };
  face(w, 0, d / 2, 0); face(w, 0, -d / 2, PI); face(d, w / 2, 0, PI / 2); face(d, -w / 2, 0, -PI / 2);
  K.box('trim', w + 1, .5, d + 1, 0, h, 0); K.box('trim', w + .5, .3, d + .5, 0, 3.55, 0); for (const y of [6.32, 15]) { K.box('trim', w + 1.3, .16, d + 1.3, 0, y, 0); if (!far) for (const [l, x, z, r] of [[w + 1.2, 0, d / 2 + .6, 0], [w + 1.2, 0, -d / 2 - .6, PI], [d + 1.2, w / 2 + .6, 0, PI / 2], [d + 1.2, -w / 2 - .6, 0, -PI / 2]]) { const g = new THREE.PlaneGeometry(l, .95), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * l / 2); K.add('rail', g, x, y + .52, z, 0, r); } }
  const S = (a, b, y0, y1, in0, in1) => { for (const [l, D, r] of [[a, b, 0], [a, b, PI], [b, a, PI / 2], [b, a, -PI / 2]]) { const g = new THREE.BufferGeometry(), L0 = l / 2 - in0, L1 = l / 2 - in1, z0 = D / 2 - in0, z1 = D / 2 - in1; g.setAttribute('position', new THREE.Float32BufferAttribute([-L0, y0, z0, L0, y0, z0, L1, y1, z1, -L0, y0, z0, L1, y1, z1, -L1, y1, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([-L0 / 3, 0, L0 / 3, 0, L1 / 3, 1, -L0 / 3, 0, L1 / 3, 1, -L1 / 3, 1], 2)); g.computeVertexNormals(); K.add('zinc', g, 0, 0, 0, 0, r); } }; S(w, d, h + .2, h + 3.4, 0, 1.3); S(w, d, h + 3.4, h + 4.6, 1.3, Math.min(w, d) / 2 - .05);
  if (!far) for (const [l, D, r] of [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]]) for (let i = 0; i < Math.round(l / 4); i++) { const a = -l / 2 + 2 + i * 4, z = D / 2 - .55, c = Math.cos(r), s = Math.sin(r); K.box('trim', 1.5, 2, .9, a * c + z * s, h + 1.4, -a * s + z * c, r); const z2 = D / 2 - .08; K.box('win', 1, 1.5, .06, a * c + z2 * s, h + 1.4, -a * s + z2 * c, r); K.box('zinc', 1.8, .15, 1.3, a * c + z * s, h + 2.45, -a * s + z * c, r); }
  for (const s of [-1, 1]) { K.box('brick', .9, 3, 4, s * w * .28, h + 5, 0); if (!far) for (let i = 0; i < 5; i++) K.cyl('pot', .16, .2, .8, s * w * .28, h + 6.8, -1.5 + i * .75, 5); }
  return [K.geos(), fac];
}
function city(scene, M) {
  const win = mat(0x2e3b45, { roughness: .2, emissive: 0xffb658, emissiveIntensity: 0 }), protos = [[24, 24, 'fac0'], [24, 12, 'fac1'], [12, 12, 'fac0']].map(p => block(...p)), size = [[12, 12], [12, 6], [6, 6]], lists = [[], [], []];
  const seg = (x, z, ax, az, bx, bz) => { const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); }, rect = (x, z, a, b, c, d) => x > a && x < b && z > c && z < d;
  const ok = (x, z) => !T.inBand(x, z, 12) && !rect(x, z, -139, -71, 38, 152) && Math.hypot(x + 110, z + 70) > 34 && seg(x, z, -110, -70, -22, -44) > 13 && !rect(x, z, -34, 58, -82, 5) && Math.hypot(x - HILL.x, z - HILL.z) > 66 && !rect(x, z, 0, 74, 40, 122) && !rect(x, z, -44, 6, 20, 46) && !BRIDGES.some(b => Math.abs(x - b) < 6 && Math.abs(z - zc(b)) < 52) && !(Math.abs(x - 36) < 5 && z > 20 && z < 60);
  const placed = [], fits = (x, z, a, b) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (!ok(x + i * a / 2, z + j * b / 2)) return false; return placed.every(p => Math.abs(p[0] - x) >= p[2] + a + 6.9 || Math.abs(p[1] - z) >= p[3] + b + 6.9); };
  const put = (k, x, z, rot) => { const [a, b] = rot ? [size[k][1], size[k][0]] : size[k]; if (!fits(x, z, a, b)) return; placed.push([x, z, a, b]); lists[k].push({ x, z, y: -.05, r: rot ? PI / 2 : 0, sy: .88 + R() * .26, c: R() }); if (Math.abs(x) < 215 && Math.abs(z) < 205) addBox(x, z, a + .3, b + .3, 0, 22); };
  for (let x = -432; x < 440; x += 33) for (let z = -430; z < 440; z += 33) put(0, x, z); for (let x = -210; x < 210; x += 5) for (let z = -205; z < 205; z += 5) { put(1, x, z, (x + z) % 2); } for (let x = -200; x < 200; x += 4) for (let z = -190; z < 190; z += 4) put(2, x, z);
  const out = p => p.x < -200 || p.x > 185 || p.z < -190 || p.z > 160, tints = ['#fff8ea', '#f3e5cd', '#fffdf6', '#e8dcc8', '#f7e9d6']; protos.forEach(([g, f], i) => instanced(scene, g, { ...M, fac: M[f], win }, lists[i].filter(p => !out(p)), true, { fac: p => tints[p.c * 5 | 0] })); instanced(scene, block(24, 24, 'fac0', 1)[0], { ...M, fac: M.fac0 }, lists[0].filter(out), false, { fac: p => tints[p.c * 5 | 0] }); city.win = win;
}

export function treeGeo(seed) {
  const K = new Kit(), r = rng(seed); K.add('bark', new THREE.CylinderGeometry(.16, .27, 3.4, 9), 0, 1.7, 0); for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(); K.add('bark', new THREE.CylinderGeometry(.05, .12, 2.6, 6), Math.cos(a) * .75, 4, Math.sin(a) * .75, Math.sin(a) * .7, 0, -Math.cos(a) * .7); }
  const c = V(0, 5.6, 0); for (let i = 0; i < 74; i++) { const a = r() * 6.28, u = r() * 2 - 1, q = Math.sqrt(1 - u * u), d = .62 + r() * .4, p = V(q * Math.cos(a) * 2.5 * d, 5.6 + u * 2.6 * d, q * Math.sin(a) * 2.5 * d); K.add('leaf', new THREE.PlaneGeometry(2, 2), p.x, p.y, p.z, r() * 3, r() * 6, r() * 3); }
  const g = K.geos(), P = g.leaf.attributes.position, N = g.leaf.attributes.normal, n = V(); for (let i = 0; i < P.count; i++) { n.set(P.getX(i), P.getY(i), P.getZ(i)).sub(c).normalize(); n.y += .35; n.normalize(); N.setXYZ(i, n.x, n.y, n.z); } return g;
}
function nature(scene, M, W) {
  const spots = [], add = (x, z, s = 1) => { if (T.wet(x, z) || T.hits(x, z, 1.5) || BRIDGES.some(b => Math.abs(x - b) < 7 && T.inBand(x, z, 9))) return; spots.push({ x, z, y: groundY(x, z), s: s * (.85 + R() * .35), r: R() * 6 }); addCirc(x, z, .35, 4); };
  for (let i = 1; i < 11; i++) for (const s of [-1, 1]) { const t = .32 + i * .058; add(lerp(-110, -22, t) - s * 3 * 1.06, lerp(-70, -44, t) + s * 10.4); }
  for (let z = 108; z < 134; z += 8) for (const x of [-136, -109, -101, -74]) add(x, z); for (const [x, z] of [[-134, 54], [-76, 54], [-132, 100], [-76, 100]]) add(x, z);
  for (let x = -170; x < 158; x += 11) { if (Math.abs(x + 20) > 24) add(x, zc(x) + hw(x) + 6.5); if (x < -32 || x > 56) add(x, zc(x) - hw(x) - 6.5); }
  for (let i = 0; i < 11; i++) { add(8 + i * 5.6, 56.5); add(8 + i * 5.6, 116); } for (const [x, z] of [[7, 66], [7, 76], [7, 98], [66, 66], [66, 76], [66, 98], [24, 108], [48, 108], [-20, -62], [-20, -22]]) add(x, z);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = 36 + (i % 3) * 8, x = HILL.x + Math.cos(a) * d, z = HILL.z + Math.sin(a) * d; if (z > HILL.z + 15 && Math.abs(x - HILL.x) < 12) continue; add(x, z); } add(124, zc(124) - 7, .8); add(127, zc(127) + 5, .8);
  const half = spots.filter((_, i) => i % 2), rest = spots.filter((_, i) => !(i % 2)); const leafT = p => new THREE.Color().setHSL(.2 + (p.s % .1), .25, .8); W.trees = spots; instanced(scene, treeGeo(1), M, half, true, { leaf: leafT }); instanced(scene, treeGeo(2), M, rest, true, { leaf: leafT });
}

export function lampsAt(scene, M, W, L) {
  const K = new Kit(); K.lathe('iron', [[.28, 0], [.28, .3], [.16, .45], [.12, .9], [.07, 1.1], [.055, 3.3], [.12, 3.4], [.05, 3.5]], 0, 0, 0, 12); K.box('iron', .8, .04, .04, 0, 3.1, 0); K.lathe('lamp', [[.12, 3.5], [.26, 3.95], [.2, 4.05]], 0, 0, 0, 6); K.lathe('iron', [[.3, 4.02], [.12, 4.25], [.03, 4.5]], 0, 0, 0, 6);
  instanced(scene, K.geos(), M, L); W.lamps = L;
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(l => [l.x, l.y + 3.8, l.z]), 3)); const hc = tex(cv(64, 64, g => { const G = g.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(255,215,150,1)'); G.addColorStop(.25, 'rgba(255,180,90,.35)'); G.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); })); W.halo = new THREE.PointsMaterial({ map: hc, size: 5, transparent: true, depthWrite: false, blending: 2, opacity: 0 }); const hp = new THREE.Points(hg, W.halo); hp.frustumCulled = false; scene.add(hp);
}
function props(scene, M, W) {
  const L = [], ad = (x, z) => { if (T.wet(x, z) || T.hits(x, z, .4)) return; L.push({ x, z, y: groundY(x, z) }); addCirc(x, z, .25, 4); };
  for (let x = -172; x < 158; x += 11) { ad(x + 5.5, zc(x + 5.5) + hw(x + 5.5) + 2.6); ad(x + 5.5, zc(x + 5.5) - hw(x + 5.5) - 2.6); } for (let i = 0; i < 6; i++) for (const s of [-1, 1]) ad(lerp(-84, -30, i / 5) - s * 2, lerp(-62.4, -46.4, i / 5) + s * 7.4); for (const b of BRIDGES) for (const s of [-1, 1]) for (const e of [-1, 1]) ad(b + s * 5.6, zc(b) + e * (hw(b) + 3)); for (const [x, z] of [[28, 72], [44, 72], [28, 104], [44, 104], [10, 86], [62, 86], [-6, -30], [-6, -56], [26, -30], [26, -58], [66, 22], [53, -112], [67, -112], [44, -128], [76, -128], [-90, 104], [-120, 104], [-118, 48], [-92, 48]]) ad(x, z);
  lampsAt(scene, M, W, L);
  // colonnes Morris, bancs, terrasse de café, métro
  const P = new Kit(), poster = mat(0xffffff, { map: tex(cv(512, 256, g => { g.fillStyle = '#f3c63c'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#c8252d'; g.fillRect(256, 0, 256, 256); for (const [x, c, d] of [[128, '#0f3f8c', '#f3c63c'], [384, '#fff4dc', '#c8252d']]) { g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); for (let a = 0; a < 15; a += .15) { const r = 4 + a * 3.6; g.lineTo(x + Math.cos(a) * r, 118 + Math.sin(a) * r); } g.stroke(); g.fillStyle = c; g.textAlign = 'center'; g.font = '900 34px Impact,sans-serif'; g.fillText('CE SOIR', x, 44); g.fillText('ANATOLE', x, 214); g.font = '700 17px sans-serif'; g.fillText("l'escargot chanteur", x, 238); } })), roughness: .6 });
  for (const [x, z] of [[24, 60], [-80, -48], [-6, -16], [-84, 44], [56, 12]]) { const [X, Z] = T.free(x, z, 1.6), y = groundY(X, Z); P.cyl('green', .85, .95, .7, X, y + .35, Z, 20); P.cyl('poster', .78, .78, 2.3, X, y + 1.8, Z, 24); P.cyl('green', 1.05, .85, .35, X, y + 3.1, Z, 20); P.lathe('green', [[1, 0], [.95, .3], [.5, .75], [.15, .95], [.05, 1.4]], X, y + 3.25, Z, 20); addCirc(X, Z, 1, 5); }
  for (const [x, z, r] of [[27, 76, 0], [45, 76, 0], [-118, 112, PI / 2], [-92, 112, -PI / 2], [-60, 34, PI], [20, 28, PI], [-12, -22, 0], [70, -106, PI], [50, -106, PI]]) { if (T.hits(x, z, .8)) continue; const y = groundY(x, z), c = Math.cos(r), s = Math.sin(r); for (let i = 0; i < 4; i++) P.box('green', 2, .06, .13, x + (-.2 + i * .15) * s, y + .5, z + (-.2 + i * .15) * c, r); for (let i = 0; i < 3; i++) P.box('green', 2, .13, .05, x - .3 * s, y + .7 + i * .17, z - .3 * c, r); for (const e of [-.8, .8]) P.box('dark', .08, .5, .5, x + e * c, y + .25, z - e * s, r); addBox(x, z, 1.1, .4, r, 1); }
  for (let i = 0; i < 6; i++) { const [x, z] = T.free(-52 + (i % 3) * 3, 38 + (i / 3 | 0) * 3, 1.1); P.cyl('cream', .5, .5, .05, x, .8, z, 18); P.cyl('dark', .04, .04, .8, x, .4, z, 8); for (const s of [-1, 1]) { P.cyl('wood', .22, .22, .06, x + s * .8, .48, z, 14); P.add('wood', new THREE.TorusGeometry(.22, .025, 6, 16, PI), x + s * .98, .72, z, 0, PI / 2, 0, 1, 1.6, 1); P.cyl('dark', .16, .2, .46, x + s * .8, .24, z, 8); } P.cyl('bell', .07, .05, .1, x + .15, .88, z, 10); addCirc(x, z, .9, 1); }
  scene.add(P.build({ ...M, poster }));
}

function boats(scene, M, W) {
  for (let i = 0; i < 3; i++) {
    const K = new Kit(), s = new THREE.Shape(); s.moveTo(-8, -1.7); s.lineTo(6, -1.9); s.quadraticCurveTo(9, -1.4, 10.5, 0); s.quadraticCurveTo(9, 1.4, 6, 1.9); s.lineTo(-8, 1.7); s.closePath(); K.add(['blue', 'cream', 'red'][i], new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false }), 0, -.3, 0, -PI / 2); K.box('cream', 17, .12, 3.7, -.6, 1, 0); K.box('glass', 12, 1.3, 3, -1, 1.7, 0); K.box('cream', 12.4, .15, 3.3, -1, 2.4, 0); for (let k = 0; k < 7; k++) for (const e of [-1, 1]) { K.box('cream', .1, 1.3, .1, -7 + k * 2, 1.7, e * 1.5); K.add('lampion', new THREE.SphereGeometry(.12, 8, 6), -7 + k * 2, 2.6, e * 1.6); } const G = K.build(M); scene.add(G);
    const dir = i % 2 ? -1 : 1, side = [5, -5.5, 5][i]; W.tick.push(t => { let x = ((i * 150 + dir * t * 3.2) % 440 + 440) % 440 - 220; const off = zc(x) + side * (hw(x) - 6.5) / 6.5 * .8; const dz = zc(x + 1) - zc(x) + (hw(x + 1) - hw(x)) * Math.sign(side) * .6; G.position.set(x, T.RIVER_Y + Math.sin(t * .8 + i) * .06, off); G.rotation.y = -Math.atan(dz) + (dir < 0 ? PI : 0); G.rotation.x = Math.sin(t * .6 + i) * .012; });
  }
  const K = new Kit(), r = rng(9); // montgolfière coquille
  K.add('stripe', new THREE.SphereGeometry(4, 28, 20), 0, 8, 0, 0, 0, 0, 1, 1.12, 1); K.cyl('stripe', 2.6, .8, 2.6, 0, 3.6, 0, 20); K.box('wood', 1.4, 1, 1.4, 0, .5, 0); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) K.cyl('dark', .03, .03, 1.6, a * .65, 1.7, b * .65, 5);
  const sm = mat(0xffffff, { map: tex(cv(512, 256, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4e3bd' : '#c93a32'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 96, 256); g.lineTo(i * 32 + 64, 256); g.fill(); if (i < 3) { g.beginPath(); g.moveTo(i * 32 - 512 + 512, 0); } } for (let i = -3; i < 0; i++) { g.fillStyle = i % 2 ? '#f4e3bd' : '#c93a32'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 96, 256); g.lineTo(i * 32 + 64, 256); g.fill(); } })) }); const G = K.build({ ...M, stripe: sm }); scene.add(G); W.tick.push(t => { G.position.set(-30 + Math.sin(t * .03) * 60, 48 + Math.sin(t * .4) * 1.5, 40 + Math.cos(t * .03) * 50); G.rotation.y = t * .05; });
}
export const cityWindows = () => city.win;
