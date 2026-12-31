// Démarche souple des enfants : pieds posés au sol (cinématique inverse), bassin, dos, bras, regard, tresses.
// Tout est calculé avec le temps réel et la distance parcourue : même mouvement sur un appareil lent ou rapide.
import * as THREE from 'three';
const S = Math.sin, C = Math.cos, PI = Math.PI, abs = Math.abs, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const hasard = n => { const x = S(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const GESTES = [[-.30, -.75, -.25], [-.55, -1.05, -.10], [-.18, -.95, -.40], [-.42, -1.30, -.30], [-.08, -.30, 0]]; // bras, avant-bras, vers l'intérieur
export function demarche(g, B, o) {
  const J = g.userData, se = o.seed ?? 0, r = n => B[n].userData.r, e = { ph: hasard(se), v: 0, run: 0, tk: 0, joie: 0, y: 0, lac: 0, tour: 0, ry: g.rotation.y, hy: 0, hx: 0, lo: 0, tr: 0, trv: 0, bo: 0, bov: 0, cote: 0, g: { L: [0, 0, 0], R: [0, 0, 0] } }; let t0 = null, bm = 0, bt = 0;
  const jambes = ['L', 'R'].map(k => { const T = r('genou' + k), P = r('pied' + k), A = T.y * P.y + T.z * P.z, D = T.z * P.y - T.y * P.z, H = Math.hypot(A, D), a0 = Math.atan2(D, A), cst = T.lengthSq() + P.lengthSq() + 2 * T.x * P.x; return { k, H: r('hanche' + k), T, P, h: H, a0, cst, max: Math.sqrt(cst + 2 * H) * .9985, hb: B['hanche' + k], gb: B['genou' + k], pb: B['pied' + k], pose: r('hanche' + k).clone().add(T).add(P), F: V(), pas: 0 }; });
  for (const k of 'LR') B['avant' + k].rotation.order = 'YXZ'; const v = V(), E = V(), q1 = Q(), q2 = Q(), qc = Q(), X = new THREE.Vector3(1, 0, 0), y0 = o.y0 || 0;
  function pose(j, tangage) { // plie hanche et genou pour amener la cheville sur j.F ; le pied garde son angle avec le sol
    const c = B.corps; v.copy(j.F).sub(c.position).applyQuaternion(qc.copy(c.quaternion).invert()).sub(j.H); let l = v.length(); if (l > j.max) l = j.max; const k = j.a0 + Math.acos(cl((l * l - j.cst) / 2 / j.h, -1, 1));
    q1.setFromAxisAngle(X, k); E.copy(j.P).applyQuaternion(q1).add(j.T).normalize(); j.gb.quaternion.copy(q1); j.hb.quaternion.setFromUnitVectors(E, v.normalize()); q2.copy(c.quaternion).multiply(j.hb.quaternion).multiply(q1).invert(); j.pb.quaternion.copy(q2.multiply(q1.setFromAxisAngle(X, tangage)));
  }
  return J.anim = (t, vit, joy = 0) => { const sp = vit / (o.ech || 1), PAS = o.pas || 1;
    const dt = t0 === null ? 1 / 60 : cl(t - t0, 0, .12); t0 = t; const suit = (a, b, k) => mix(a, b, 1 - Math.exp(-k * dt)), T = t + se * 7;
    // ----- allure
    const acc = dt ? cl((sp - e.v) / dt, -30, 30) : 0; e.v = sp; e.lac = suit(e.lac, acc, 7); let dr = g.rotation.y - e.ry; e.ry = g.rotation.y; dr = Math.atan2(S(dr), C(dr)); e.tour = suit(e.tour, dt ? cl(dr / dt, -5, 5) : 0, 8);
    const w = doux(0, .9, sp) * (1 - e.joie), run = e.run = suit(e.run, doux(1.9, 4.6, sp), 10), L0 = mix(.24 + .11 * Math.min(sp, 1.7), .52, run), Lc = L0 * PAS, /* un enfant qui court fait environ 4 pas par seconde, pas 8 */ duty = mix(.62, cl((1.72 + .08 * sp) * L0 / Math.max(sp, .5), .19, .62), doux(1.3, 2.3, sp)); e.ph = (e.ph + sp * dt * duty / Lc) % 1; e.joie = suit(e.joie, joy ? 1 : 0, 9); e.tk = suit(e.tk, J.talk > .05 ? 1 : 0, 5);
    const n = C(e.ph * 2 * PI) * w, tk = e.tk * (1 - w), jo = e.joie, souffle = S(t * 1.9 + se), pd = doux(-.5, .5, S(t * .42 + se * 3)) * 2 - 1; e.cote = suit(e.cote, pd * (1 - w) * (1 - jo), 3);
    // ----- saut de joie : on fléchit, on s'envole, on amortit
    const cy = (t * 1.12 + se * .37) % 1, vol = cy > .30 && cy < .72 ? (cy - .30) / .42 : 0, saut = jo * (cy <= .30 ? -.075 * S(PI * cy / .30) ** 2 : vol ? .60 * vol * (1 - vol) : -.055 * S(PI * (cy - .72) / .28) ** 2), air = jo * Math.max(0, 4 * vol * (1 - vol));
    // ----- trajet des pieds
    let haut = 9; const av_ = mix(.42, .38, run); for (const j of jambes) {
      const u = (e.ph + (j.k === 'L' ? 0 : .5)) % 1; let z, y = 0, th; if (u < duty) { const s = u / duty; z = (av_ - s) * Lc; th = mix(-.24, -.05, run) * (1 - doux(0, .22, s)) + mix(.62, .80, run) * doux(.55, 1, s) ** 1.3; j.pas = 1; }
      else { const s = (u - duty) / (1 - duty), m = -Lc * (1 - duty) / duty * mix(.55, .21, run), a = (av_ - 1) * Lc, b = av_ * Lc, s2 = s * s, s3 = s2 * s; z = (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * m + (3 * s2 - 2 * s3) * b + (s3 - s2) * m; y = mix(.045, .185, run) * S(PI * s ** mix(.75, .72, run)); th = mix(mix(.62, .80, run) + run * .5 * S(PI * Math.min(1, s * 2.2)), mix(-.24, -.05, run), doux(.05, .92, s)); j.pas = 0; }
      const zp = th > 0 ? .115 : -.08, c = C(th), si = S(th), R = j.pose; j.th = th * w + air * .55; j.F.set(mix(R.x, R.x * mix(.80, .55, run), w), R.y + y0 + (y + (R.y + y0) * (c - 1) + zp * si) * w + Math.max(0, saut) * .93 + air * .05, R.z + (z + (R.y + y0) * si + zp * (1 - c)) * w - air * .03);
      if (j.pas && w > .01) haut = Math.min(haut, j.F.y + Math.sqrt(Math.max(0, j.max ** 2 - (j.F.z - j.H.z) ** 2 - .0012)) - j.H.y - y0);
    }
    // ----- bassin
    const reb = -C((e.ph - duty / 2) * 4 * PI) * mix(-.010, .034, run) * w - mix(.010, -.010, run) * w - .004 * (1 - w); e.y = suit(e.y, Math.min(reb, haut + .004), 40); const c = B.corps, tor = B.tor, h = B.tete, sx = S(e.ph * 2 * PI);
    c.position.set(e.cote * .020 + sx * mix(.013, .004, run) * w, y0 + e.y + saut, -run * .012); const pench = cl(e.tour * sp * .0065, -.13, .13), elan = cl(e.lac * .010, -.13, .10);
    c.rotation.set(run * .06 + elan * .35, -n * mix(.13, .17, run), -pench + e.cote * .030 - sx * .022 * w); c.updateMatrix(); for (const j of jambes) pose(j, j.th);
    // ----- dos et tête : la tête reste calme, regarde ailleurs, puis revient
    tor.rotation.set(w * .035 + run * .085 + elan * .8 + e.lo * .09 + tk * .03 * S(T * 1.3) + Math.max(0, -saut) * 2.2 - air * .10, n * mix(.24, .34, run) + S(T * .31) * .04 * (1 - w) + tk * .06 * S(T * 1.1), pench * .35 - e.cote * .052 + sx * .018 * w); tor.scale.set(1 + souffle * .004, 1 + souffle * .005, 1 + souffle * .011);
    const i = Math.floor(T / 2.6 + hasard(se)), but = (hasard(i) - .5) * (hasard(i + 40) < .45 ? .12 : .85) * (1 - w), nod = tk * (S(T * 5.2) * .035 + S(T * 2.1) * .04); let hy = but * (1 - tk * .7) + e.tour * .10, hx = (hasard(i + 9) - .55) * .16 * (1 - w) * (1 - tk);
    if (J.regard) { v.copy(J.regard).applyMatrix4(g.matrixWorld.clone().invert()); if (v.z > -.3) { hy = cl(Math.atan2(v.x, Math.max(.05, v.z)), -1, 1); hx = cl(-(v.y - .98) / Math.max(.4, Math.hypot(v.x, v.z)), -.45, .4); } }
    const lo = o.loupe && !J.talk && !joy && w < .05 && !J.regard && t % 9 > 4.8 ? 1 : 0; e.lo = suit(e.lo, lo, 4); hy = mix(hy, -.20, e.lo); hx = mix(hx, .13, e.lo); e.hy = suit(e.hy, hy, 5.5); e.hx = suit(e.hx, hx, 5.5); tor.rotation.y += e.hy * .22;
    h.rotation.set(e.hx + nod - tor.rotation.x * .75 - c.rotation.x * .8 - air * .16, e.hy * .78 - (n * mix(.11, .17, run)) * .85, -e.hy * .07 + tk * S(T * 1.7) * .05 - tor.rotation.z * .6 - c.rotation.z * .7 + jo * S(t * 3.5) * .07);
    // ----- bras
    const ig = Math.floor(T / .95); for (const [k, s] of [['L', 1], ['R', -1]]) {
      const a = B['bras' + k], f = B['avant' + k], L = o.loupe && s < 0, m = n * s, G = e.g[k], but = GESTES[(hasard(ig + (s > 0 ? 0 : 77)) * (s > 0 ? 4 : 5)) | 0]; for (let q = 0; q < 3; q++) G[q] = suit(G[q], L ? 0 : but[q] * tk * (s > 0 ? 1 : .75), 6.5);
      const ba = m * mix(.36, .72, run) * (L ? .55 : 1) + run * .26, av = Math.max(0, -m), vague = S(t * 1.25 + se + s) * .022 * (1 - w);
      a.rotation.set(mix(ba + vague + G[0] - (L ? .22 + e.lo * .95 : 0) - elan * .5, -2.05 - air * .75 + Math.max(0, -saut) * 9, jo), 0, s * mix(-.075 - run * .03 + S(t * 1.9 + se) * .006, .16 + air * .12, jo) + (L ? e.lo * .42 : 0));
      f.rotation.set(mix(-.14 - w * .06 - run * 1.12 - av * mix(.16, .18, run) + G[1] - (L ? .72 - run * .55 - e.lo * .25 : 0), -.35 + air * .2, jo), s * (G[2] - run * .22 * (.4 + av)), 0); a.position.y = r('bras' + k).y + souffle * .0022 + tk * .002 * S(T * 4);
    }
    // ----- tresses : deux petits ressorts
    if (B.tresseL) { const N = Math.max(1, Math.ceil(dt / .017)), d = dt / N, f = -C((e.ph - duty / 2) * 4 * PI) * run * 2.6 + air * 5; for (let q = 0; q < N; q++) { e.trv += ((run * .20 + w * .05 + cl(e.lac * .02, -.1, .25) - e.tr) * 95 + f * 4 - e.trv * 9) * d; e.tr += e.trv * d; e.bov += ((e.tr * .7 - e.bo) * 80 + f * 5 - e.trv * 3 - e.bov * 7) * d; e.bo += e.bov * d; } for (const [k, s] of [['L', 1], ['R', -1]]) { B['tresse' + k].rotation.x = -Math.max(0, e.tr + tor.rotation.x * .5); B['bout' + k].rotation.x = -Math.max(-.02, e.bo); B['tresse' + k].rotation.z = -pench * .8 + sx * .035 * w; } }
    // ----- visage : clignements irréguliers, bouche qui suit la voix
    const ib = Math.floor(T / 3.1), tb = T - (ib + hasard(ib) * .6) * 3.1, clin = tb > 0 && tb < .13 || hasard(ib + 5) > .75 && tb > .27 && tb < .38, p = J.talk; if (t - bt > .075 || t < bt) { bt = t; bm = p < .08 ? 0 : p < .3 ? 1 : p < .55 ? (hasard(Math.floor(t * 9)) > .5 ? 3 : 1) : 2; } o.face(joy ? 2 : clin ? 1 : e.lo > .5 ? 3 : 0, joy ? 2 : bm);
  };
}
