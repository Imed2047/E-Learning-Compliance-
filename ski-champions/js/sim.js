// La course : physique, figures, collisions, adversaires, chronos. Aucun affichage : ce module tourne aussi dans les tests.
import { cl, mix, doux, alea } from './trace.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
export const G = 13, DT = 1 / 60, PENALITE = 2;
export const FIGURES = { vrille: { nom: 'Vrille 360', pts: 300, axe: 'y', s: 1, d: .72 }, vrille2: { nom: 'Vrille inverse', pts: 300, axe: 'y', s: -1, d: .72 }, avant: { nom: 'Salto avant', pts: 500, axe: 'x', s: 1, d: .86 }, arriere: { nom: 'Salto arrière', pts: 450, axe: 'x', s: -1, d: .80 }, grab: { nom: 'Grab', pts: 200, axe: 'g', s: 0, d: .55 } };
export const NIVEAUX = { facile: { nom: 'Facile', k: .80, err: .55, max: 1 }, normal: { nom: 'Normal', k: .95, err: .30, max: 2 }, champion: { nom: 'Champion', k: 1.02, err: .08, max: 9 } };
export const BAREME = [15, 12, 10, 8, 6, 4, 2];

export function creerCourse({ T, mode, partants, niveau = 'normal', seed = 1, solo = false }) {
  const rnd = alea(seed * 7919 + 13), N = partants.length, niv = NIVEAUX[niveau], ecart = Math.min(3, (T.W * 2 - 4) / Math.max(1, N - 1));
  const J = partants.map((p, i) => { const st = p.stats, d = (i - (N - 1) / 2) * ecart; return { i, id: p.id, humain: !!p.humain, stats: st, x: T.cx(0) + d, z: -2, y: 0, v: 0, cap: 0, dir: 0, vy: 0, sol: true, lean: 0, tuck: 0, frein: 0, turbo: false, energie: .35, fig: null, figT: 0, figs: [], combo: 0, airT: 0, chute: 0, inv: 0, points: 0, etoiles: 0, porte: 0, ratees: 0, penal: 0, fini: false, temps: 0, sautPret: true, poussee: 0, boost: 0, choc: 0, inter: [], couloir: d, vMax: 0, meilleure: 0, nFig: 0, prises: new Set(), forme: 1 + (rnd() - .5) * .022, ph: rnd() * 9, cde: { dir: 0, tuck: 0, frein: 0, saut: 0, turbo: 0, fig: null } }; });
  const aise = j => niveau === 'facile' && j.humain && !j.auto; // coups de main réservés au joueur en facile
  const course = { T, mode, J, t: 0, etat: 'attente', ev: [], solo, niveau, portesTouchees: new Set(), bonhommesCasses: new Map() };
  const ev = (type, j, o) => { course.ev.push({ type, j, t: course.t, ...o }); };
  J.forEach(j => { j.y = T.hauteur(j.x, j.z); });
  course.partir = () => { course.etat = 'course'; course.t = 0; J.forEach(j => { j.v = 3 + (j.depart || (j.humain ? 0 : rnd() * 1.2)); j.poussee = 1; }); };

  function pilote(j) { // un adversaire : il vise une ligne, évite les autres, saute et tente des figures
    const c = j.cde, W = T.W; c.fig = null; c.saut = 0; c.turbo = 0; const vue = 13 + j.v * .62, zt = j.z + vue; let d = S(zt * .011 + j.ph) * W * .42 + j.couloir * .25, serre = 1;
    if (mode === 'slalom') { const p = T.portes[j.porte]; if (p) { const err = (j.humain ? 0 : niv.err) * S(j.ph * 5 + j.porte * 2.7) ** 3 * 5, dz = p.z - j.z; const s = p.d > 0 ? -1 : 1; d = p.d + err + s * p.demi * .05; const q = T.portes[j.porte + 1]; if (q && dz < 3) d = mix(d, q.d, .3); serre = 1.35; const tx = T.cx(p.z) + d - j.x, a = Math.atan2(tx, Math.max(7, dz)); return finir(a); } }
    else { for (const t of T.tremplins) if (t.z - t.l > j.z - 4 && t.z - t.l < j.z + 85 && (mode === 'figures' || (t.i ??= T.tremplins.indexOf(t), S(j.ph * 3 + t.i * 2) > -.1))) { d = t.d + cl(j.couloir * .22, -t.w * .32, t.w * .32); break; } else if (j.z > t.z - t.l - 2 && j.z < t.z + 3 && Math.abs(j.x - t.x) < t.w) { d = j.x - T.cx(j.z); break; }
      for (const b of T.bonshommes) if (b.z > j.z && b.z < j.z + 32 && !course.bonhommesCasses.has(b)) { const e = b.x - T.cx(b.z); if (Math.abs(e - d) < 2.4) d = e + (d > e ? 2.8 : -2.8); } }
    for (const k of J) if (k !== j && !k.fini && k.z > j.z && k.z < j.z + 7 && k.v < j.v + 1 && Math.abs(k.x - j.x) < 1.6) d += k.x > j.x ? -2.2 : 2.2;
    d = cl(d, -W + 1.6, W - 1.6); return finir(Math.atan2(T.cx(zt) + d - j.x, vue));
    function finir(a) { const e = a - j.cap; c.dir = cl(e * 3.4 * serre, -1, 1); const sl = mode === 'slalom'; c.tuck = Math.abs(e) < (sl ? .16 : .30) ? 1 : 0; c.frein = Math.abs(e) > (sl ? .30 : .55) && j.v > (sl ? 13 : 17) ? 1 : 0; const depuis = Math.abs(T.dir(j.z + 30) - j.cap);
      if (j.energie > .55 && j.sol && depuis < .25 && mode !== 'slalom' && S(course.t * .7 + j.ph) > .2 * (2 - niv.k * 1.1)) c.turbo = 1; if (j.turbo && j.energie > .08) c.turbo = 1;
      const t = T.tremplins.find(t => j.z > t.z - 2.4 && j.z < t.z && Math.abs(j.x - t.x) < t.w); if (t) c.saut = 1;
      if (!j.sol && !j.fig && j.airT > .10 && j.figs.length < niv.max) { const reste = tempsDeVol(j), ok = Object.entries(FIGURES).filter(([, f]) => f.d / vit(j) < reste - .06 - niv.err * .25); if (ok.length && (mode === 'figures' ? niveau !== 'facile' || S(j.ph * 5 + Math.floor(j.z / 70) * 2.3) > .6 : rnd() < .05 + niv.k * .05)) c.fig = ok[(rnd() * ok.length) | 0][0]; } }
  }
  const vit = j => .92 + j.stats.figures * .03;
  function tempsDeVol(j) { let t = 0, x = j.x, z = j.z, y = j.y, vy = j.vy; for (let i = 0; i < 60; i++) { t += .06; vy -= G * .06; y += vy * .06; x += S(j.dir) * j.v * .06; z += C(j.dir) * j.v * .06; if (y < T.sol(x, z)) return t; } return t; } course.tempsDeVol = tempsDeVol;
  function tomber(j, type) { if (j.chute > 0 || j.inv > 0) return; j.chute = 1.45; j.v *= .42; j.fig = null; j.figs = []; j.turbo = false; j.vy = Math.max(j.vy, 1.5); ev('chute', j, { cause: type }); }

  function avancer(j, dt) {
    const c = j.cde, st = j.stats; let guide = null; if ((!j.humain || j.auto) && !j.fini) pilote(j); else if ((j.aide || aise(j)) && !j.fini) { const u = { ...c }; pilote(j); const d = c.dir, ralentir = mode === 'slalom' && Math.abs(u.dir) < .1 && aise(j), fr = c.frein, tk = c.tuck; Object.assign(c, u); j.freinAuto = ralentir && (fr || (!tk && j.v > 17)) ? 1 : 0; j.sansSchuss = ralentir && !tk; if (Math.abs(u.dir) < .1) guide = d; if (aise(j)) { j.energie = Math.min(1, j.energie + dt * .025); } } /* pilotage assisté : la piste se suit toute seule tant qu'on ne tourne pas */ if (j.fini) { c.dir = cl((T.dir(j.z + 8) - j.cap) * 2 + (T.cx(j.z) + j.couloir * .9 - j.x) * .06, -1, 1); c.tuck = 0; c.frein = j.z > T.L + 26 + (j.i % 3) * 6 ? 1 : 0; c.saut = c.turbo = 0; c.fig = null; }
    j.inv = Math.max(0, j.inv - dt); j.poussee = Math.max(0, j.poussee - dt / 2.1); j.boost = Math.max(0, j.boost - dt); j.choc = Math.max(0, j.choc - dt * 3.2); const dirP = T.dir(j.z), d = j.x - T.cx(j.z), hors = Math.max(0, Math.abs(d) - T.W);
    let cap = cl(guide ?? c.dir, -1, 1); if (j.chute > 0) { j.chute -= dt; cap = 0; if (j.chute <= 0) { j.chute = 0; j.inv = 1.6; j.cap = j.dir = dirP; ev('releve', j); } }
    // direction
    const tourne = (1.55 + st.virage * .085) / (1 + j.v / 46) * (c.frein ? 1.35 : 1) * (j.sol ? 1 : .32); j.cap += cap * tourne * dt; if (Math.abs(cap) < .12) { const bord = Math.abs(d) / T.W, but = dirP - (bord > .55 ? Math.sign(d) * Math.min(.38, (bord - .55) * .8) : 0); j.cap += (but - j.cap) * (1 - Math.exp(-1.9 * dt)); } j.cap = cl(j.cap, dirP - 1.05, dirP + 1.05); const adh = j.sol ? 5.2 + st.virage * .5 : .6; j.dir += (j.cap - j.dir) * (1 - Math.exp(-adh * dt)); j.derape = Math.abs(j.cap - j.dir); j.lean += (cap - j.lean) * (1 - Math.exp(-8 * dt)); j.tuck = (c.tuck || aise(j)) && !j.sansSchuss && !c.frein && j.sol ? 1 : 0; j.frein = c.frein && j.sol && j.chute <= 0 ? 1 : 0;
    // turbo
    const veut = c.turbo && j.chute <= 0 && j.energie > (j.turbo ? 0 : .12); if (veut && !j.turbo) ev('turbo', j); j.turbo = !!veut; if (j.turbo) j.energie = Math.max(0, j.energie - dt * .34);
    // vitesse
    const sx = S(j.dir), cz = C(j.dir); if (j.sol) { const pente = (T.sol(j.x - sx, j.z - cz) - T.sol(j.x + sx, j.z + cz)) / 2; let a = G * cl(pente, -.6, .7) * .92 - .42; if (j.tuck) a += .9; if (j.poussee > 0) a += 5.5 * j.poussee; if (j.turbo) a += 6.2; if (j.boost > 0) a += 8; const tr = (j.turbo || j.boost > 0 ? .0030 : j.tuck ? .0040 : .0066) * (1.09 - st.vitesse * .022) / (j.humain || j.fini ? 1 : (niv.k * j.forme * j.elan) ** 2.6); a -= tr * j.v * j.v + Math.abs(cap) * j.v * .055 + j.derape * j.v * .9; if (j.frein || j.freinAuto) a -= 7.5; if (hors > 0) a -= Math.min(hors, 3) * (.10 * j.v + .5) * (aise(j) ? .4 : 1); if (j.chute > 0) a -= 5; j.v += a * dt; if (!j.fini) j.v = Math.max(j.v, 3.2); else j.v = Math.max(j.v, j.z > T.L + 40 ? 0 : 3); }
    j.vMax = Math.max(j.vMax, j.v); if (j.fini && j.v < .05) j.v = 0; const x0 = j.x, z0 = j.z; j.x += sx * j.v * dt; j.z += cz * j.v * dt;
    // bord de piste : filets et talus
    { const c0 = T.cx(j.z), lim = T.lim(j.z), e = j.x - c0; if (Math.abs(e) > lim) { j.x = c0 + Math.sign(e) * lim; j.cap = dirP - Math.sign(e) * (lim < T.W + 10 ? .42 : .25); j.dir = j.cap; if (j.v > 12 && course.t - (j.tf ?? -9) > .5) { j.v *= aise(j) ? .92 : .72; j.tf = course.t; ev('filet', j); } } }
    if (!j.sol && T.zoneEn(j.z, 0, ['tunnel'])) { const m = T.sol(j.x, j.z) + 6.2; if (j.y > m) { j.y = m; j.vy = Math.min(j.vy, 0); } }
    // hauteur
    const h = T.hauteur(j.x, j.z); if (j.sol) { const vyS = (h - j.y) / dt, chuteLibre = j.y + (j.vy - G * dt) * dt; if (c.saut && j.sautPret && j.chute <= 0) { j.sautPret = false; const v0 = Math.max(cl(j.vy, -14, 14), -j.v * .35); j.vy = v0 + 4.6; j.sol = false; j.airT = 0; j.y += j.vy * dt; ev('saut', j); } else if (chuteLibre > h + .035 && j.vy > vyS + 1.2) { j.sol = false; j.airT = 0; j.y = chuteLibre; j.vy -= G * dt; ev('envol', j, { gros: j.vy > -1 }); } else { j.vy = cl(vyS, -22, 22); j.y = h; } }
    else { j.airT += dt; j.vy -= G * dt; j.y += j.vy * dt;
      if (c.fig && !j.fig && j.chute <= 0) { j.fig = c.fig; j.figT = 0; ev('figure', j, { fig: c.fig }); } if (j.fig) { const f = FIGURES[j.fig], haut = j.y - h; j.figT += dt / f.d * vit(j) * (aise(j) ? 1.35 : 1) * (j.humain && haut < 1.6 && j.vy < 0 && j.figT > .5 ? 1.5 : 1); if (j.figT >= 1) { j.figs.push(j.fig); j.fig = null; j.figT = 0; } }
      if (j.y <= h) atterrir(j, h, dt); }
    if (!c.saut) j.sautPret = true;
    // arbres, bonshommes, étoiles, plaques turbo
    if (hors > 2.5 && j.y - h < 3) { const L = T.dur(j.z); if (L) for (const a of L) if (Math.abs(a.z - j.z) < 1 && Math.abs(a.x - j.x) < .75 + a.k * .15) { j.x += Math.sign(T.cx(j.z) - j.x) * 1.6; j.cap = j.dir = dirP - Math.sign(d) * .3; ev('arbre', j, { arbre: a, doux: aise(j) }); if (aise(j)) { j.v *= .75; j.choc = 1; } else tomber(j, 'arbre'); break; } }
    for (const b of T.bonshommes) if (Math.abs(b.z - j.z) < .9 && Math.abs(b.x - j.x) < 1 && j.y - h < 1.4 && !course.bonhommesCasses.has(b)) { course.bonhommesCasses.set(b, course.t); j.v *= .80; j.points += 20; j.choc = 1; ev('bonhomme', j, { b }); }
    for (let k = j.ie ??= 0; k < T.etoiles.length; k++) { const e = T.etoiles[k]; if (e.z < j.z - 3) { j.ie = k + 1; continue; } if (e.z > j.z + 2) break; if (j.prises.has(k)) continue; const dy = (T.sol(e.x, e.z) + (e.haut || .9)) - (j.y + .9); if (Math.abs(e.x - j.x) < 1.35 && Math.abs(e.z - j.z) < 1.1 && Math.abs(dy) < 1.9) { j.prises.add(k); j.etoiles++; j.points += 50; j.energie = Math.min(1, j.energie + .09); ev('etoile', j, { k }); } }
    if (j.sol) for (const p of T.turbos) if (Math.abs(p.z - j.z) < 1.8 && Math.abs(p.x - j.x) < 1.9 && j.boost < .5) { j.boost = 1.0; ev('plaque', j); }
    // portes
    if (mode === 'slalom') { const p = T.portes[j.porte]; if (p && j.z >= p.z && !j.fini) { const k = (p.z - z0) / Math.max(1e-6, j.z - z0), x = mix(x0, j.x, k), e = x - p.x, ok = Math.abs(e) < p.demi + (aise(j) ? 1.6 : .35); if (Math.abs(Math.abs(e) - p.demi) < .55) { ev('piquet', j, { p, cote: e > 0 ? 1 : -1 }); } if (ok) { j.points += 100; j.energie = Math.min(1, j.energie + .06); j.suite = (j.suite || 0) + 1; } else { j.ratees++; j.penal += PENALITE; j.suite = 0; } j.porte++; ev(ok ? 'porte' : 'ratee', j, { p }); } }
    // temps intermédiaires et arrivée
    for (let k = 1; k < 4; k++) if (j.inter.length === k - 1 && j.z >= T.L * k / 4) { j.inter.push(course.t + j.penal); ev('inter', j, { k }); }
    if (!j.fini && j.z >= T.L) { j.fini = true; const k = (T.L - z0) / Math.max(1e-6, j.z - z0); j.brut = course.t - dt * (1 - k); j.temps = j.brut + j.penal; j.turbo = false; ev('arrivee', j); }
  }
  function atterrir(j, h, dt) {
    const impact = j.vy; j.y = h; j.sol = true; const incl = (T.sol(j.x, j.z) - T.sol(j.x - S(j.dir) * .5, j.z - C(j.dir) * .5)) * 2 * j.v; const force = cl((incl - impact) / 14, 0, 1.2); j.vy = cl(incl, -22, 22); j.choc = Math.max(j.choc, force); let rate = false; if (j.fig) { if (j.figT > (aise(j) ? .30 : j.humain ? .60 : .55) || j.fig === 'grab') { if (j.figT > (aise(j) ? .3 : .6)) j.figs.push(j.fig); } else rate = !aise(j); j.fig = null; j.figT = 0; }
    if (rate) { ev('atterri', j, { force, air: j.airT }); tomber(j, 'figure'); j.airT = 0; j.figs = []; return; }
    let pts = 0; if (j.figs.length) { const uniq = new Set(j.figs).size; pts = j.figs.reduce((s, f) => s + FIGURES[f].pts, 0); pts = Math.round(pts * (1 + .5 * (j.figs.length - 1)) * (uniq > 1 ? 1.2 : 1) / 10) * 10; } if (j.airT > .7) pts += Math.round(j.airT * 6) * 10; if (pts) { j.points += pts; j.meilleure = Math.max(j.meilleure, pts); j.nFig += j.figs.length; j.energie = Math.min(1, j.energie + .10 * j.airT + .16 * j.figs.length); } ev('atterri', j, { force, air: j.airT, figs: j.figs, pts }); j.figs = []; j.airT = 0;
  }
  const R = mode === 'slalom' ? .8 : 1.05; function contacts() { for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { const p = J[a], q = J[b]; if (p.fini && q.fini && p.v + q.v < 1) continue; const dx = q.x - p.x, dz = q.z - p.z, D = Math.hypot(dx, dz * .8); if (D > R || Math.abs(p.y - q.y) > 1.3 || p.chute > 0 || q.chute > 0) continue; const s = dx >= 0 ? 1 : -1, e = (R - D) * .5; p.x -= s * e; q.x += s * e; const dv = (p.v - q.v) * .12; p.v -= dv; q.v += dv; if (!(course.t - (p.tc || -9) < .8)) { p.tc = q.tc = course.t; ev('contact', p, { k: q }); } } }
  course.pas = (dt = DT) => { if (course.etat !== 'course') return; course.t += dt; const h = J.filter(j => j.humain), zH = h.length ? Math.max(...h.map(j => j.z)) : null; for (const j of J) { j.elan = zH === null || solo ? 1 : niveau === 'facile' ? 1 + (j.z > zH ? cl((zH - j.z) * .0022, -.16, 0) : cl((zH - j.z - 22) * .009, 0, .42)) /* devant : il attend ; loin derrière : il revient, sans doubler */ : 1 + cl((zH - j.z) * .0006, -.05, .05); avancer(j, dt); } if (!solo) contacts(); };
  course.valeur = j => mode === 'figures' ? -j.points : j.fini ? -1e6 + j.temps : -(j.z - j.penal * 22);
  course.classement = () => [...J].sort((a, b) => course.valeur(a) - course.valeur(b));
  course.humainsFinis = () => J.every(j => !j.humain || j.fini);
  course.finir = () => { let g = 0; while (J.some(j => !j.fini) && g++ < 60 * 240) course.pas(DT); course.ev.length = 0; }; // les derniers terminent vraiment leur course, en accéléré
  return course;
}
// Une course en solitaire, simulée d'un trait : sert de temps de référence au contre-la-montre.
export function chronoReference(T, partant, niveau, seed) { const c = creerCourse({ T, mode: 'chrono', partants: [partant], niveau, seed, solo: true }); c.partir(); c.finir(); return c.J[0]; }
export const fmt = s => { if (s == null || !isFinite(s)) return '–'; const c = Math.round(s * 100), m = Math.floor(c / 6000); return `${m}:${String(Math.floor(c / 100) % 60).padStart(2, '0')},${String(c % 100).padStart(2, '0')}`; };
