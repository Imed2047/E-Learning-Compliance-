// Les phrases dites sur l'île du savoir : node outils/phrases-ile.mjs > phrases.json, puis python outils/voix-rome.py (Poucci : outils/voix.py, lettre P)
// Paquets : ile (commun), calc (les tables et les heures), puis un par mission.
import { CASES, TX, COMMUN as T, TABLES, fois, HEURES, ilest } from '../js/ile-story.js';
const P = {}, vu = new Set(), dit = t => t.replace(/\bLyn\b/g, 'Lynne').replace(/^(Miaou|Hou hou|Coin coin) ! /, '$1, ').replaceAll('Hallouf', 'Halouf').replace(/ : /g, ', ');
const add = (pk, w, t) => { const k = w + '|' + t; if (!t || vu.has(k)) return; vu.add(k); (P[pk] ||= []).push([w, t, dit(t)]); };
for (const t of [T.miss(1), T.miss(2), T.allSnails, T.someSnails, T.trouve, T.fin, 'Glisse ton pouce à gauche pour marcher.', TX.coupable.start, TX.coupable.ouvre]) add('ile', 'L', t); add('ile', 'P', T.ready); [1, 2, 3, 4].forEach(n => add('ile', 'P', T.count(n)));
for (const x of Object.values(TX)) if (x.next) { x.next.forEach(t => add('ile', 'L', t)); add('ile', 'L', x.no); add('ile', 'L', x.help); add('ile', 'L', x.win); }
for (const k of [2, 3, 4, 5, 10]) for (let g = 2; g <= 10; g++) add('calc', 'L', fois(g, k)); HEURES.forEach(q => add('calc', 'L', ilest(...q)));
for (const [id, c] of Object.entries(CASES)) { const d = (w, t) => add(w === 'Y' ? 'ile' : id, w === 'Y' ? 'chahine' : w, t); add(id, 'L', c.resume); c.amie.forEach(t => d('Y', t)); c.chat.forEach(t => add('ile', 'F', t)); add('ile', c.client, T.left());
  for (const [w, t] of [...c.intro, ...c.back, ...c.guilty]) d(w, t); add(id === 'hallouf' ? 'pirate' : id, 'P', c.all); if (id === 'hallouf') vu.delete('P|' + c.all), add(id, 'P', c.all); c.etoiles.forEach(s => add(id, 'L', s[2])); add(id, 'L', TX.coupable.win[id]);
  for (const k of c.order) { const p = c.places[k]; p.intro.forEach(([w, t]) => d(w, t)); p.lines.forEach(t => { vu.delete('L|' + t); add(id, 'L', t); }); add(id, 'L', TX[k].start); } for (const [w, a] of Object.entries(c.amis)) add(id, w, a[2]); }
console.log(JSON.stringify(P));
