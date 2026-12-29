// Les énigmes. Chacune s'ouvre dans un panneau et se termine par une promesse : true si elle est résolue.
import * as A from './audio.js';
import { cv, rng } from './kit.js';
import { PUZN, coupable } from './nanterre-puzzles.js';
import { PUZE, coupableE } from './ecole-puzzles.js';
import { PUZS, coupableS } from './sorties-puzzles.js';
import { PUZK, coupableK } from './khenchela-puzzles.js';
import { PUZR, coupableR } from './rouen-puzzles.js';
import { PUZI, coupableI } from './rome-puzzles.js';
import { PUZL, coffreFinal } from './ile-puzzles.js';
const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const btn = (h, f, c = '') => { const b = el('button', c, h); b.type = 'button'; b.onclick = f; return b; };
const mix = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));

export const insec = t => t.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // pas de « ! » seul en début de ligne
export function openPuzzle(id, api) {
  return new Promise(res => {
    const P = $('#puzzle'), body = $('#pBody'), msg = $('#pMsg'), P1 = !api.cas ? PUZ[id] : id !== 'coupable' ? PUZL[id] || (api.rome && PUZI[id]) || (api.rouen && PUZR[id]) || PUZK[id] || PUZS[id] || PUZE[id] || PUZN[id] : (api.ile ? coffreFinal : api.rome ? coupableI : api.rouen ? coupableR : api.khen ? coupableK : api.sortie ? coupableS : api.ecole ? coupableE : coupable)(api.cas); let help = () => { }, over = false;
    $('#pTitle').textContent = P1.title; body.replaceChildren(); P.className = 'sheet ' + (P1.side ? 'side' : ''); P.hidden = false;
    let last = []; const say = (t, k = '', more = []) => { msg.textContent = insec(t); msg.className = k; last = [['L', t], ...more.map(m => ['L', m])]; return api.speakAll(last); };
    { const b = $('#pRok'), t = api.rokya?.(id) && P1.rokya; b.hidden = !t; b.textContent = (api.copine || 'Rokya') + ' a une idée !'; b.onclick = () => { A.sfx.clue(); msg.textContent = insec(t); msg.className = 'rok'; last = [['Y', t]]; api.speakAll(last); }; }
    $('#pHear').onclick = () => api.speakAll(last);
    // Petit écran : l'énigme rétrécit juste assez pour que toutes les réponses soient visibles sans faire défiler
    let z = 1, tient = null, prevu = 0; const mini = id === 'coupable' && !api.ile ? innerHeight > 620 ? 1 : .72 : .6, ajuste = () => { prevu = 0; if (over) return; while (z > mini && P.scrollHeight - P.clientHeight > 3) body.style.zoom = z = Math.max(mini, z - .04); }, remet = () => { z = 1; body.style.zoom = ''; ajuste(); };
    const end = v => { if (over) return; over = true; tient?.disconnect(); body.style.zoom = ''; removeEventListener('resize', remet); P.hidden = true; api.shut(); api.clean?.(); res(v); };
    const win = async t => { if (over) return; msg.textContent = insec(t); msg.className = 'good'; A.sfx.win(); body.inert = true; confettis(); await Promise.all([wait(2600), Promise.race([wait(400).then(() => say(t, 'good')), wait(9000)])]); if (over) return; body.inert = false; end(true); };
    $('#pClose').onclick = () => end(false); $('#pHelp').onclick = () => { A.sfx.bark(); help(); }; body.inert = false;
    P1.run({ body, say, win, api, alive: () => !over, setHelp: f => help = f }); $('#pClose').focus({ preventScroll: true });
    if (api.sortie) { ajuste(); tient = new MutationObserver(() => { prevu ||= requestAnimationFrame(ajuste); }); tient.observe(body, { childList: true, subtree: true }); document.fonts?.ready.then(ajuste); addEventListener('resize', remet); }
  });
}

// Pluie de confettis et d'étoiles quand une énigme est réussie
function confettis() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; document.querySelector('#fete')?.remove(); const c = document.createElement('canvas'), w = c.width = innerWidth, h = c.height = innerHeight, g = c.getContext('2d'), col = ['#d9473c', '#f2b632', '#2f9e6e', '#4f97d4', '#a968d6', '#ec7f9a']; c.id = 'fete'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const p = Array.from({ length: Math.min(170, w / 6) }, (_, i) => { const s = i % 2 ? 1 : -1; return { x: s > 0 ? -10 : w + 10, y: h * .72, vx: s * (.25 + Math.random() * .95) * w * .62, vy: -(.6 + Math.random() * .75) * h * 1.15, a: Math.random() * 6, va: (Math.random() - .5) * 14, r: 6 + Math.random() * 8, c: col[i % 6], e: i % 4 === 0 }; }); let t0 = performance.now(), last = t0;
  const f = n => { const dt = Math.min(.05, (n - last) / 1000), t = (n - t0) / 1000; last = n; g.clearRect(0, 0, w, h); g.globalAlpha = Math.min(1, Math.max(0, (3.1 - t) * 1.6)); for (const q of p) { q.vx *= Math.exp(-1.1 * dt); q.vy = q.vy * Math.exp(-.9 * dt) + h * 1.25 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = q.c; if (q.e) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? q.r * .5 : q.r * 1.15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } else { g.scale(1, Math.cos(q.a * 2.3)); g.fillRect(-q.r / 2, -q.r / 3, q.r, q.r * .66); } g.restore(); } t < 3.1 ? requestAnimationFrame(f) : c.remove(); }; requestAnimationFrame(f);
}

// Petits pictogrammes dessinés
const pic = {
  tour: '<path d="M20 3 L23 16 L26 25 L34 38 H27 Q20 26 13 38 H6 L14 25 L17 16Z" fill="#7c5a3c"/><path d="M12 26H28M16 16H24" stroke="#4a331f" stroke-width="2.5"/>',
  escargot: '<path d="M3 34 Q20 40 33 34 Q38 28 36 17 L31 19 Q31 28 26 30Z" fill="#d9a868"/><circle cx="17" cy="21" r="12.5" fill="#b5682c"/><path d="M17 21 a3 3 0 0 1 5 1 a6 6 0 0 1 -11 2 a8.5 8.5 0 0 1 14 -10" fill="none" stroke="#f6deaa" stroke-width="3"/><path d="M34 17 L31 9M36 17 L38 9" stroke="#d9a868" stroke-width="2"/>',
  croissant: '<path d="M4 26 Q8 7 22 7 Q36 9 37 27 Q30 17 21 18 Q11 18 4 26Z" fill="#dc9436" stroke="#8f5517" stroke-width="2"/><path d="M13 11L15 20M22 7L21 18M30 12L27 20" stroke="#8f5517" stroke-width="2"/>',
  muguet: '<path d="M20 38Q18 18 30 5" stroke="#3f7a35" stroke-width="2.5" fill="none"/><path d="M19 38Q3 28 8 9Q20 20 19 38" fill="#58994a"/><g fill="#fff" stroke="#8aa783"><circle cx="24" cy="22" r="4"/><circle cx="29" cy="15" r="4"/><circle cx="33" cy="8" r="3.4"/></g>',
  lampion: '<path d="M20 2V8" stroke="#333" stroke-width="2"/><ellipse cx="20" cy="21" rx="13" ry="13" fill="#e8472f"/><path d="M12 11V31M20 8V34M28 11V31" stroke="#a92414" stroke-width="2"/><path d="M20 34V39" stroke="#f2b632" stroke-width="3"/>',
  bateau: '<path d="M3 26H37L31 36H9Z" fill="#1d4a94"/><path d="M19 4V26" stroke="#5a3a22" stroke-width="3"/><path d="M21 5L34 23H21Z" fill="#e8472f"/><path d="M17 9L7 23H17Z" fill="#fff" stroke="#999"/>',
  os: '<path d="M11 14a5 5 0 1 0-6 7a5 5 0 1 0 8 5L28 20a5 5 0 1 0 7-6a5 5 0 1 0-8-5Z" fill="#fff" stroke="#8b7d68" stroke-width="2"/>',
  etoile: '<path d="M20 3L25 15L38 16L28 24L31 37L20 30L9 37L12 24L2 16L15 15Z" fill="#f2b632" stroke="#b57d0f" stroke-width="1.5"/>',
};
export const svg = (k, s = 44) => `<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true">${pic[k]}</svg>`;

// Tableau du Louvre : la version « faux » cache cinq différences
function painting(fake) {
  return cv(520, 400, g => {
    const G = g.createLinearGradient(0, 0, 0, 260); G.addColorStop(0, '#5f86a8'); G.addColorStop(1, '#ecd7a2'); g.fillStyle = G; g.fillRect(0, 0, 520, 400); const r = rng(3), C = (c, x, y, a, b = a, q = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); };
    if (fake) { C('#fbf3cf', 80, 70, 30); C('#86a3b4', 94, 62, 27); } else { C('#fff0b0', 80, 70, 42); C('#ffd75e', 80, 70, 30); }
    C('#6e8a58', 60, 270, 190, 70); C('#5a7a4c', 480, 275, 200, 80); g.fillStyle = '#5b93a8'; g.beginPath(); g.moveTo(0, 292); g.bezierCurveTo(150, 250, 250, 330, 520, 280); g.lineTo(520, 400); g.lineTo(0, 400); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { const x = r() * 520, y = 305 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y); g.stroke(); }
    g.fillStyle = '#6a4d37'; g.beginPath(); g.moveTo(426, 92); g.lineTo(434, 180); g.lineTo(458, 252); g.lineTo(442, 252); g.quadraticCurveTo(426, 212, 410, 252); g.lineTo(394, 252); g.lineTo(418, 180); g.fill(); g.fillRect(408, 208, 36, 6);
    if (!fake) { g.fillStyle = '#8a3428'; g.beginPath(); g.moveTo(40, 322); g.lineTo(122, 322); g.lineTo(106, 344); g.lineTo(56, 344); g.fill(); g.fillStyle = '#f5ead0'; g.beginPath(); g.moveTo(80, 262); g.lineTo(114, 316); g.lineTo(80, 316); g.fill(); }
    // la « Joconde » escargot
    C('#c08a4f', 258, 372, 130, 48); C('#a75f2a', 212, 268, 96, 94); g.lineWidth = 15; g.lineCap = 'round'; g.strokeStyle = '#ecc98a'; g.beginPath(); for (let a = 0; a < 15.5; a += .1) { const R = 4 + a * 5.1; g.lineTo(212 + Math.cos(a) * R, 268 + Math.sin(a) * R); } g.stroke();
    g.strokeStyle = '#cf9a5e'; g.lineWidth = 58; g.beginPath(); g.moveTo(320, 370); g.quadraticCurveTo(348, 270, 326, 178); g.stroke(); g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(326 + s * 14, 160); g.lineTo(326 + s * 27, 106); g.stroke(); C('#fff', 326 + s * 28, 100, 17); C('#3c2a1b', 322 + s * 28, 103, 8); } C('rgba(230,120,100,.4)', 304, 186, 11, 7); C('rgba(230,120,100,.4)', 348, 186, 11, 7); g.strokeStyle = '#7a3a26'; g.lineWidth = 3.5; g.beginPath(); g.arc(326, 178, 15, .4, 2.7); g.stroke();
    g.fillStyle = fake ? '#2d5ba8' : '#c8252d'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(332, 246); g.lineTo(332 + s * 36, 230); g.lineTo(332 + s * 36, 264); g.fill(); } C('#f2b632', 332, 246, 8);
    if (fake) { C('#15171c', 186, 88, 20, 10, .15); C('#fff', 184, 92, 10, 5); g.fillStyle = '#15171c'; g.beginPath(); g.moveTo(168, 88); g.lineTo(112, 78); g.lineTo(114, 87); g.lineTo(168, 96); g.fill(); g.beginPath(); g.moveTo(190, 86); g.lineTo(176, 60); g.lineTo(200, 82); g.fill(); g.beginPath(); g.moveTo(204, 86); g.lineTo(217, 90); g.lineTo(204, 93); g.fill(); }
    const d = g.getImageData(0, 0, 520, 400), q = rng(1); for (let i = 0; i < d.data.length; i += 4) { const n = (q() - .5) * 22; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n - 5; } g.putImageData(d, 0, 0);
  });
}
const DIFF = [[82, 70, 52, 'le soleil est devenu la lune'], [80, 308, 56, 'le bateau a disparu'], [332, 247, 46, 'le nœud papillon a changé de couleur'], [164, 84, 62, 'un oiseau noir et blanc est apparu'],];

function glass() { return cv(480, 480, g => { g.translate(240, 240); g.beginPath(); g.arc(0, 0, 240, 0, 7); g.clip(); const c = ['#2a57ad', '#3f7cc9', '#2f69b8', '#5791d6']; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = c[(i * 3 + j * 5 + (i * j) % 3) % 4]; g.beginPath(); g.arc(0, 0, 240 - j * 60, i * .3927, (i + 1) * .3927); g.lineTo(0, 0); g.fill(); } const C = (k, x, y, a, b = a, q = 0) => { g.fillStyle = k; g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); };
  C('#f6c63f', 135, -135, 52); C('#fff0ad', 135, -135, 30); g.fillStyle = '#3d8a50'; g.fillRect(-240, 158, 480, 90); C('#e24b52', -165, 150, 20); C('#e24b52', 160, 162, 20); C('#fff', -110, 175, 16);
  g.fillStyle = '#15171e'; g.beginPath(); g.moveTo(-40, 10); g.lineTo(-215, 118); g.lineTo(-196, 138); g.lineTo(-10, 66); g.fill(); C('#15171e', 10, 18, 88, 62, -.45); C('#fff', 24, 48, 58, 38, -.4); C('#15171e', 82, -58, 44); C('#fff', 92, -66, 11); C('#15171e', 95, -66, 6); g.fillStyle = '#15171e'; g.beginPath(); g.moveTo(118, -74); g.lineTo(178, -52); g.lineTo(120, -40); g.fill(); C('#2f5ed0', -22, 24, 54, 22, -.4); g.strokeStyle = '#15171e'; g.lineWidth = 9; g.beginPath(); g.moveTo(8, 78); g.lineTo(2, 160); g.moveTo(42, 72); g.lineTo(42, 160); g.stroke(); C('#ffe27a', 172, -34, 12); }); }

export const PUZ = {
  eiffel: {
    title: 'La Tour joue de la lumière', side: true, run({ body, say, win, api, alive, setHelp }) {
      const cols = [['#ff4b3e', 'Rouge'], ['#ffc21f', 'Jaune'], ['#35c46a', 'Vert'], ['#3f8cff', 'Bleu']], seq = [], rounds = [3, 4, 5]; let r = 0, at = 0, busy = true; api.view('tower');
      const pads = el('div', 'pads'), B = cols.map(([c, n], i) => { const b = btn(`<span>${n}</span>`, () => hit(i)); b.style.setProperty('--c', c); pads.append(b); return b; }), dots = el('div', 'dots'); body.append(pads, dots);
      const flash = async (i, d = 430) => { B[i].classList.add('on'); api.tower(cols[i][0]); A.sfx.note(i); await wait(d); B[i].classList.remove('on'); api.tower(null); };
      const paint = () => dots.innerHTML = Array.from({ length: rounds[r] }, (_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('');
      const show = async () => { busy = true; at = 0; paint(); await wait(900); for (const i of seq) { if (!alive()) return; await flash(i, r ? 480 : 620); await wait(170); } busy = false; };
      const start = () => { while (seq.length < rounds[r]) { const n = Math.random() * 4 | 0; if (n !== seq.at(-1)) seq.push(n); } show(); };
      const hit = async i => { if (busy) return; flash(i, 260); if (i !== seq[at]) { busy = true; await wait(300); A.sfx.no(); say('Presque ! Regarde encore la Tour.'); return show(); } at++; paint(); if (at === seq.length) { busy = true; if (++r === rounds.length) return win('Bravo ! La Tour a retrouvé sa musique.'); await wait(500); if (!alive()) return; A.sfx.ok(); say('Oui ! Une lumière de plus maintenant.'); start(); } };
      setHelp(() => { if (!busy) { say('Poucci te remontre les lumières.'); show(); } }); say('La Tour Eiffel s’allume en couleurs. Regarde bien, puis appuie dans le même ordre.'); setTimeout(start, api.voice() ? 6200 : 2600);
    }
  },
  arc: {
    title: 'Le message secret', run({ body, say, win, setHelp }) {
      const key = { L: 'tour', P: 'escargot', U: 'croissant', M: 'muguet', E: 'lampion', A: 'bateau', S: 'os', T: 'etoile' }, W = 'PLUME'; let at = 0; const row = el('div', 'code', [...W].map(c => `<div>${svg(key[c], 60)}<b></b></div>`).join('')), k = el('div', 'key', '<h3>La clé du code</h3>'), kg = el('div', 'keys'); k.append(kg);
      const B = mix(Object.keys(key)).map(c => { const b = btn(`${svg(key[c], 40)}<b>${c}</b>`, () => { if (c === W[at]) { row.children[at].lastChild.textContent = c; row.children[at].classList.add('ok'); A.sfx.note(at % 4); at++; cur(); if (at === 5) win('PLUME ! Le voleur a perdu une plume.'); } else { A.sfx.no(); say('Regarde bien le dessin entouré, puis cherche le même dans la clé.'); } }); b.dataset.c = c; kg.append(b); return b; });
      const cur = () => [...row.children].forEach((e, i) => e.classList.toggle('cur', i === at)); cur(); body.append(row, k); setHelp(() => { const b = B.find(b => b.dataset.c === W[at]); b?.classList.add('hint'); setTimeout(() => b?.classList.remove('hint'), 1600); say('Poucci a reniflé la bonne lettre !'); }); say('Chaque dessin cache une lettre. Trouve les cinq lettres du mot secret.');
    }
  },
  louvre: {
    title: 'Le tableau qui ment', run({ body, say, win, setHelp }) {
      const w = el('div', 'pair'), D = DIFF, got = new Set(), left = el('figure', '', '<figcaption>Le vrai tableau</figcaption>'), right = el('figure', '', '<figcaption>Le faux tableau : touche les erreurs</figcaption>'), a = el('div', 'frame'), b = el('div', 'frame'), c2 = painting(true), n = el('div', 'dots'); a.append(painting(false)); b.append(c2); left.prepend(a); right.prepend(b); w.append(left, right); body.append(w, n);
      const paint = () => n.innerHTML = D.map((_, i) => `<i class="${i < got.size ? 'on' : ''}"></i>`).join(''); paint(); const ring = (d, c) => { for (const f of c ? [b] : [a, b]) { const o = el('span', 'ring ' + (c || '')); o.style.cssText = `left:${d[0] / 5.2}%;top:${d[1] / 4}%;width:${d[2] / 2.6}%`; f.append(o); if (c) setTimeout(() => o.remove(), 1500); } };
      b.onclick = e => { const r = c2.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520, y = (e.clientY - r.top) / r.height * 400, i = D.findIndex((d, i) => !got.has(i) && Math.hypot(d[0] - x, d[1] - y) < d[2]); if (i < 0) { A.sfx.no(); return; } got.add(i); ring(D[i]); paint(); if (got.size === D.length) win('Tu les as toutes ! Et cet oiseau a une très longue queue…'); else { A.sfx.ok(); say('Bien vu : ' + D[i][3] + ' !'); } };
      setHelp(() => { const i = D.findIndex((_, i) => !got.has(i)); if (i >= 0) { ring(D[i], 'hint'); say('Poucci regarde par ici…'); } }); say('Quelqu’un a peint un faux ! Trouve les quatre différences.');
    }
  },
  notredame: {
    title: 'La rosace en désordre', run({ body, say, win, setHelp }) {
      const im = glass(), R = [240, 166, 92], off = [3, 5, 2], ang = off.map(v => v * Math.PI / 4), tgt = [...ang]; const c = cv(480, 480, () => { }), g = c.getContext('2d'), wrap = el('div', 'rose'), bs = el('div', 'rings'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Vitrail rond en trois cercles à tourner'); wrap.append(c); body.append(wrap, bs); let done = false;
      const draw = () => { g.clearRect(0, 0, 480, 480); R.forEach((r, i) => { g.save(); g.translate(240, 240); g.beginPath(); g.arc(0, 0, r - 3, 0, 7); g.clip(); g.rotate(ang[i]); g.drawImage(im, -240, -240); g.strokeStyle = 'rgba(20,20,26,.75)'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * .7854) * 240, Math.sin(k * .7854) * 240); g.stroke(); } g.restore(); g.strokeStyle = '#1a1a20'; g.lineWidth = 8; g.beginPath(); g.arc(240, 240, r - 4, 0, 7); g.stroke(); }); };
      const loop = () => { if (!c.isConnected) return; let m = 0; ang.forEach((a, i) => { const d = tgt[i] - a; if (Math.abs(d) > .002) { ang[i] += d * .2; m = 1; } }); draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      const turn = i => { if (done) return; off[i] = (off[i] + 1) % 8; tgt[i] += Math.PI / 4; A.sfx.note(i); if (off.every(v => !v)) { done = true; setTimeout(() => A.sfx.bell(), 300); win('Le vitrail est réparé ! C’est un oiseau noir et blanc.'); } else if (!off[i]) say('Ce cercle est bien placé, je crois !'); };
      c.onclick = e => { const r = c.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width * 480; turn(d < R[2] ? 2 : d < R[1] ? 1 : 0); }; ['Grand cercle', 'Cercle moyen', 'Petit cercle'].forEach((t, i) => bs.append(btn(t, () => turn(i)))); setHelp(() => { const i = off.findIndex(v => v); if (i >= 0) { turn(i); if (!done) say('Poucci pousse un cercle avec son museau !'); } }); say('Touche les cercles du vitrail pour les tourner et retrouver l’image.');
    }
  },
  sacre: {
    title: 'Le coffre aux trois chiffres', run({ body, say, win, setHelp }) {
      const Q = [["Les marches montent : 2, 4, 6… et après ?", ['7', '8', '10'], 1, 'On ajoute 2 à chaque fois.'], ["En France, on offre du muguet le premier jour de quel mois ?", ['Mai', 'Juillet', 'Décembre'], 0, 'C’est un mois de printemps, juste après avril.'], ["Bal, lampions et feu d’artifice : quel jour de juillet ?", ['4', '14', '25'], 1, 'C’est dix plus quatre.']], sh = ['8', '5', '14']; let i = 0; const lock = el('div', 'lock', '<b>?</b><b>?</b><b>?</b>'), q = el('p', 'q'), o = el('div', 'opts'); body.append(lock, q, o);
      const show = () => { q.textContent = Q[i][0]; o.replaceChildren(...Q[i][1].map((t, k) => btn(t, e => { if (k === Q[i][2]) { lock.children[i].textContent = sh[i]; lock.children[i].className = 'ok'; if (++i === 3) return win('Clic ! Le coffre s’ouvre.'); A.sfx.ok(); show(); } else { A.sfx.no(); e.currentTarget.disabled = true; say(Q[i][3]); } }))); say(Q[i][0], '', [Q[i][1].join(', ').replace(/, ([^,]*)$/, ' ou $1') + ' ?']); }; setHelp(() => i < 3 && say(Q[i][3])); show();
    }
  },
  quai: {
    title: 'Les livres mélangés', run({ body, say, win, setHelp }) {
      const W = 'BRILLE', c = ['#a3262c', '#1d4a94', '#2f6b4f', '#c98a1c', '#6b3b8f', '#1f6f7d']; let ord = [3, 0, 4, 1, 5, 2], sel = null, done = false; const q = el('p', 'q', 'Une étoile, un bijou, un sou tout neuf… Que font-ils ? <span style="white-space:nowrap">Ça <strong>b_ _ _ _ _</strong> !</span>'), s = el('div', 'shelf'); body.append(q, s);
      const swap = (a, b) => { [ord[a], ord[b]] = [ord[b], ord[a]]; sel = null; draw(); if (ord.map(i => W[i]).join('') === W) { done = true; win('BRILLE ! Le voleur adore tout ce qui brille.'); } }; const draw = () => s.replaceChildren(...ord.map((k, i) => { const b = btn(`<b>${W[k]}</b>`, () => { if (done) return; A.sfx.tap(); if (sel === null) { sel = i; draw(); s.children[i].focus(); } else if (sel === i) { sel = null; draw(); } else swap(sel, i); }, sel === i ? 'sel' : ''); b.setAttribute('aria-pressed', sel === i); b.style.cssText = `--c:${c[k]};height:${150 + (k * 37) % 50}px`; return b; }));
      draw(); setHelp(() => { if (done) return; const i = ord.findIndex((k, i) => W[k] !== W[i]); if (i < 0) return; const j = ord.findIndex((k, j) => j > i && W[k] === W[i]); swap(i, j); if (!done) say('Poucci a rangé un livre !'); }); say('Touche deux livres pour les échanger. Quel mot vois-tu ?', '', ['Une étoile, un bijou, un sou tout neuf… Que font-ils ?']);
    }
  },
  spirale: {
    title: 'Paris est un escargot', run({ body, say, win, api, setHelp }) {
      let n = 1; const S = spiral(), w = el('div', 'spiral'); body.append(w); w.innerHTML = `<svg viewBox="-134 -138 284 248">${S.map((p, i) => `<path d="${p.d}" class="seg" data-i="${i + 1}"/><text x="${p.x}" y="${p.y + 5}">${i + 1}</text>`).join('')}<path class="seine" d="M150 62 Q70 -10 8 22 T-104 -8 T-150 82"/></svg>`;
      const P = [...w.querySelectorAll('.seg')]; P.forEach(p => { p.setAttribute('tabindex', 0); p.setAttribute('role', 'button'); p.setAttribute('aria-label', 'Quartier ' + p.dataset.i); const go = () => { if (+p.dataset.i === n) { p.classList.add('on'); A.sfx.note(n % 4); n++; if (n > 20) win('La coquille est complète : Paris s’enroule comme un escargot !'); else if (n % 5 === 1) say(`Continue : ${n} !`); } else if (+p.dataset.i > n) { A.sfx.no(); say(`On cherche le ${n}.`); } }; p.onclick = go; p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }); setHelp(() => { const p = P[n - 1]; p?.classList.add('hint'); setTimeout(() => p?.classList.remove('hint'), 1500); say(`Le ${n} est ici !`); }); say('Les vingt quartiers de Paris s’enroulent en coquille. Touche-les dans l’ordre, de 1 à 20.');
    }
  },
  coupable: {
    title: 'Qui a pris la chanson ?', run({ body, say, win, api, setHelp }) {
      const SU = [['pie', 'Margot la pie', 'Noire et blanche. Collectionne les cuillères.', null], ['pigeon', 'Gaston le pigeon', 'Tout gris. Adore les miettes.', 'Non : notre voleur est noir et blanc, et Gaston est gris.'], ['chat', 'Ficelle le chat', 'Noir et blanc. Dort sur les toits.', 'Non : Ficelle n’a pas de plumes !'], ['perroquet', 'Coco le perroquet', 'Rouge et jaune. Très bavard.', 'Non : notre voleur est noir et blanc, et Coco est rouge.'], ['rat', 'Ratafia le rat', 'Tout gris. Raffole du fromage.', 'Non : un rat ne sait pas voler dans le ciel.'], ['grenouille', 'Berthe la grenouille', 'Toute verte. Saute très loin.', 'Non : Berthe n’a ni plumes, ni longue queue.']];
      const cl = el('ul', 'clues', api.clues().map(c => `<li>${c}</li>`).join('')), g = el('div', 'suspects'), B = SU.map(([k, n, d, no]) => { const b = btn(`<img src="${api.img(k)}" alt=""><b>${n}</b><span>${d}</span>`, () => { if (no) { b.classList.add('out'); b.disabled = true; A.sfx.no(); say(no); } else win('Oui ! C’est Margot la pie. Tous les indices sont d’accord.'); }); g.append(b); return b; }); body.append(cl, g); setHelp(() => { const i = SU.findIndex((s, i) => s[3] && !B[i].disabled); if (i > 0) { B[i].classList.add('out'); B[i].disabled = true; say('Ouaf ! ' + SU[i][3]); } }); say('Relis tes six indices, puis touche le coupable.', '', [...api.clues().map(c => c + '.'), ...SU.map(s => s[1] + '. ' + s[2])]);
    }
  },
};
// La spirale des vingt arrondissements : du centre vers l'extérieur, dans le sens des aiguilles d'une montre.
export function spiral() { const out = [], R = a => 14 + a * 9.6, cut = i => 1.1 + Math.sqrt(i) * 2.72, pt = (a, r) => [Math.cos(a - 1.2) * r * 1.08, Math.sin(a - 1.2) * r]; for (let i = 0; i < 20; i++) { const a0 = i ? cut(i) : 0, a1 = cut(i + 1), o = [], n = []; for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10; o.push(pt(a, R(a))); n.unshift(pt(a, Math.max(0, R(a - 6.283)))); } const m = (a0 + a1) / 2, c = pt(m, i ? (R(m) + Math.max(0, R(m - 6.283))) / 2 : 5); out.push({ d: 'M' + [...o, ...n].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', x: c[0], y: c[1] }); } return out; }
