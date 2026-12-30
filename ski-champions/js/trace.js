// Les pistes : une ligne centrale x = cx(z), un profil d'altitude, un relief, des tremplins, des arbres. Aucun affichage ici.
const S = Math.sin, C = Math.cos, PI = Math.PI;
export const cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const alea = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function bruit(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(h2(i, j), h2(i + 1, j), a), mix(h2(i, j + 1), h2(i + 1, j + 1), a), b); }
export const fbm = (x, y, n = 4) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * bruit(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };

// ---------- Les quatre pistes ----------
export const PISTES = [
  { id: 'sapins', nom: 'La Combe aux Sapins', texte: 'De larges virages au grand soleil, parfaits pour commencer.', niveau: 1, ambiance: 'jour', L: 1500, W: 13, seed: 11, pente: .27, ondes: [[30, 340, .4], [14, 190, 1.9]], cotes: [1, .8], foret: 1, tremplins: 5, bosses: [[640, 740]], neige: .25 },
  { id: 'aiguilles', nom: 'Les Aiguilles d’Or', texte: 'Une crête au coucher du soleil, avec le vide d’un côté.', niveau: 2, ambiance: 'soir', L: 1750, W: 11.5, seed: 27, pente: .30, ondes: [[38, 330, 2.2], [15, 170, .3]], cotes: [1.2, -.75], foret: .55, tremplins: 6, bosses: [[520, 610], [1180, 1270]], neige: .15 },
  { id: 'snowpark', nom: 'Le Grand Snowpark', texte: 'Tremplin après tremplin : la piste des figures géantes.', niveau: 2, ambiance: 'matin', L: 1450, W: 15, seed: 43, pente: .30, ondes: [[18, 420, 1.1], [8, 210, 2.4]], cotes: [.7, .5], foret: .7, tremplins: 11, geants: 1, bosses: [], neige: .5 },
  { id: 'nocturne', nom: 'La Nocturne des Étoiles', texte: 'Sous les projecteurs et l’aurore boréale, la piste des champions.', niveau: 3, ambiance: 'nuit', L: 1700, W: 11, seed: 61, pente: .32, ondes: [[40, 310, .9], [16, 160, 2.8]], cotes: [1, 1.1], foret: .9, tremplins: 7, bosses: [[430, 530], [1240, 1340]], neige: .8 },
];
export const pisteParId = Object.fromEntries(PISTES.map(p => [p.id, p]));

const Z0 = -70, PAS = .5;
const cache = new Map();
export function creerTrace(idPiste, mode = 'descente') {
  const cle = idPiste + '/' + mode; if (cache.has(cle)) return cache.get(cle);
  const o = pisteParId[idPiste], { L, W } = o, ZF = L + 190, r = alea(o.seed * 101 + mode.length), T = { o, id: idPiste, mode, L, W, ZF, Z0 };
  const env = z => doux(25, 170, z) * (1 - doux(L - 170, L - 20, z));
  const cx = T.cx = z => { let s = 0; for (const [A, l, p] of o.ondes) s += A * (S(z / l * 2 * PI + p)); return s * env(z); };
  T.dcx = z => (cx(z + .5) - cx(z - .5)); T.ddcx = z => (cx(z + 3) - 2 * cx(z) + cx(z - 3)) / 9; T.dir = z => Math.atan(T.dcx(z));
  // altitude : on intègre la pente
  const n = Math.ceil((ZF + 80 - Z0) / PAS) + 1, H = new Float32Array(n); const pente = z => { const a = o.pente * (1 + .30 * S(z / 230 + o.seed) + .16 * S(z / 97 + o.seed * 2)); return a * doux(-4, 14, z) * (1 - doux(L + 5, L + 70, z)) + .16 * doux(-2, 8, z) * (1 - doux(30, 70, z)) - .10 * doux(L + 85, L + 150, z); };
  for (let i = 1; i < n; i++) H[i] = H[i - 1] - pente(Z0 + (i - .5) * PAS) * PAS; const alt = T.alt = z => { const u = cl((z - Z0) / PAS, 0, n - 1.001), i = u | 0; return mix(H[i], H[i + 1], u - i); }; T.deniv = Math.round(alt(0) - alt(L)); T.basY = alt(L + 60);
  // tremplins
  T.tremplins = []; { const N = mode === 'slalom' ? 0 : mode === 'figures' ? Math.max(9, o.tremplins) : o.tremplins, a = 150, b = L - 190; for (let i = 0; i < N; i++) { const z = a + (b - a) * (i + .5) / N + (r() - .5) * 26, geant = o.geants || mode === 'figures' ? i % 3 === 1 : i === N - 1, large = mode === 'figures' || o.geants ? 13 : 9; T.tremplins.push({ z, d: (r() - .5) * (W * 2 - large - 3) * .75, w: large, l: geant ? 19 : 14, h: geant ? 4.0 : 2.7, geant }); } }
  for (const t of T.tremplins) { t.x = cx(t.z - t.l / 2) + t.d; }
  const bos = o.bosses, bosse = (z, d) => { let s = 0; for (const [a, b] of bos) if (z > a - 10 && z < b + 10) s += doux(a - 10, a + 12, z) * (1 - doux(b - 12, b + 10, z)) * (.36 * S(z * .36) + .16 * S(d * .7 + 1) * S(z * .36 + 1.3)); return s; };
  const cote = T.cote = (z, s) => { const c = o.cotes[s > 0 ? 0 : 1]; return c * (.75 + .5 * S(z / 210 + s * 1.7 + o.seed)) * (1 - .55 * doux(L - 120, L + 40, z)); };
  // sol sans les tremplins (c'est lui qu'on dessine)
  const sol = T.sol = (x, z) => { const d = x - cx(z), a = Math.abs(d), s = d > 0 ? 1 : -1; let h = alt(z); const dv = cl(T.ddcx(z) * 14, -.2, .2); h -= W * Math.tanh(d / W) * dv; h += .0012 * Math.min(a, W) ** 2 + bosse(z, d) * (1 - doux(W - 2, W + 2, a));
    h += doux(W - .5, W + 3.5, a) * (.55 + .5 * bruit(x * .16, z * .16)); const e = a - W - 9; if (e > 0) { const c = cote(z, s), rel = fbm(x * .018 + 5, z * .018, 4) - .45; h += c > 0 ? c * (e * .16 + .0042 * e * e * (e < 90 ? 1 : 90 / e)) : c * (e * .42 + Math.min(e, 60) * .004 * e); h += rel * Math.min(e * .55, 26) + (bruit(x * .09, z * .09) - .5) * Math.min(e * .2, 2.4); } return h; };
  const tr = T.tremplinEn = (x, z) => { for (const t of T.tremplins) { if (z > t.z || z < t.z - t.l) continue; const u = (z - t.z + t.l) / t.l, xc = t.x + (cx(z) - cx(t.z - t.l / 2)), k = Math.abs(x - xc); if (k < t.w / 2) return t.h * u ** 1.75 * (1 - doux(t.w / 2 - .35, t.w / 2, k) * .0); } return 0; };
  T.hauteur = (x, z) => sol(x, z) + tr(x, z);
  const libre = (z, d, m) => !T.tremplins.some(t => z > t.z - t.l - 14 && z < t.z + 40 && Math.abs(d - t.d) < t.w / 2 + m);
  // portes de slalom
  T.portes = []; if (mode === 'slalom') { let i = 0; for (let z = 70; z < L - 45; z += 46 - o.niveau * 1.5 + r() * 5, i++) { const s = i % 2 ? 1 : -1, d = s * (2.4 + r() * (W * .58 - 2.4)); T.portes.push({ i, z, d, x: cx(z) + d, demi: 4.0 - o.niveau * .2, bleu: i % 2 }); } }
  // étoiles, plaques turbo, bonshommes de neige
  T.etoiles = []; for (let z = 95; z < L - 40; z += 44 + r() * 30) { const p = T.portes.find(q => Math.abs(q.z - z) < 20); const d0 = p ? p.d : (r() - .5) * W * 1.45, dd = p ? 0 : (r() - .5) * 5; for (let k = 0; k < (p ? 1 : 4); k++) { const zz = p ? p.z : z + k * 6, d = d0 + dd * k / 3; if (Math.abs(d) < W - 1 && libre(zz, d, .5)) T.etoiles.push({ z: zz, x: cx(zz) + d }); } }
  for (const t of T.tremplins) for (let k = 0; k < 3; k++) { const z = t.z + 9 + k * 6; T.etoiles.push({ z, x: t.x + cx(z) - cx(t.z - t.l / 2), haut: 3.4 + (t.geant ? 1.5 : 0) - Math.abs(k - .6) * .35 }); } T.etoiles.sort((a, b) => a.z - b.z);
  T.turbos = []; if (mode !== 'slalom') for (let z = 240; z < L - 120; z += 210 + r() * 80) { const d = (r() - .5) * W * 1.3; if (libre(z, d, 2.5)) T.turbos.push({ z, x: cx(z) + d }); }
  T.bonshommes = []; if (mode !== 'slalom') for (let z = 190; z < L - 100; z += 150 + r() * 90) { const d = (r() - .5) * W * 1.5; if (libre(z, d, 2) && !T.turbos.some(t => Math.abs(t.z - z) < 22)) T.bonshommes.push({ z, x: cx(z) + d }); }
  // arbres : quelques-uns au bord (on peut les heurter), la forêt plus loin
  T.arbres = []; const place = (z, s, e, k) => { const x = cx(z) + s * (W + e); T.arbres.push({ x, z, k, v: r() * 3 | 0, a: r() * 6.28, dur: e < 13 }); };
  for (let z = -60; z < ZF + 40; z += 5.2) for (const s of [1, -1]) { if (z > L - 40 && z < L + 165 && r() < 2) { if (r() < .4) place(z, s, 62 + r() * 120, 1 + r()); continue; } if (z < 30) { if (r() < .6 * o.foret) place(z, s, 16 + r() * 70, .9 + r()); continue; } if (r() < .34 * o.foret) place(z + r() * 4, s, 4.6 + r() * 6, .75 + r() * .7); const q = Math.round(3.2 * o.foret); for (let k = 0; k < q; k++) place(z + r() * 5, s, 13 + r() ** 1.5 * 105, .85 + r() * 1.25); }
  T.cases = new Map(); for (const a of T.arbres) if (a.dur) { const k = Math.floor(a.z / 12); if (!T.cases.has(k)) T.cases.set(k, []); T.cases.get(k).push(a); }
  T.dur = z => T.cases.get(Math.floor(z / 12)); cache.set(cle, T); return T;
}
