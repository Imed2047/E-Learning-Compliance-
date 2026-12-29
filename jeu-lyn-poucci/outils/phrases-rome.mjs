// Les phrases dites à voix haute à Rome, volontairement peu nombreuses : node outils/phrases-rome.mjs > phrases.json, puis python outils/voix-rome.py
// Sortie : { paquet: [[lettre, texte exact du jeu, texte à prononcer]] }. Tout le reste s’affiche sans voix.
import { CASES, TX, COMMUN as T } from '../js/rome-story.js';
const P = {}, vu = new Set(), dit = t => t.replace(/\bLyn\b/g, 'Lynne').replace(/^Miaou ! /, 'Miaou, ').replace(/ : /g, ', ');
const add = (pk, w, t) => { const k = w + '|' + t; if (!t || vu.has(k)) return; vu.add(k); (P[pk] ||= []).push([w, t, dit(t)]); };
for (const t of [T.miss(1), T.miss(2), T.allSnails, T.someSnails, 'Affaire résolue ! Bravo, tu es une grande détective !', 'Glisse ton pouce à gauche pour marcher.', TX.coupable.start]) add('rom', 'L', t); add('rom', 'P', T.ready); [1, 2, 3, 4].forEach(n => add('rom', 'P', T.count(n)));
for (const { title, start, win, ...x } of Object.values(TX)) if (x.next) { x.next.forEach(t => add('rom', 'L', t)); add('rom', 'L', x.no); add('rom', 'L', x.help); add('rom', 'L', win); }
for (const [id, c] of Object.entries(CASES)) { add(id, 'L', c.resume); c.amie.forEach(t => add('rom', 'chahine', t)); c.chat.forEach(t => add('rom', 'F', t)); add('rom', c.client, T.left());
  for (const [w, t] of [...c.intro, ...c.back, ...c.guilty]) add(w === 'Y' ? 'rom' : id, w === 'Y' ? 'chahine' : w, t); add(id, 'P', c.all); c.etoiles.forEach(s => add(id, 'L', s[2])); add(id, 'L', TX.coupable.win[id]);
  for (const k of c.order) { const p = c.places[k]; p.intro.forEach(([w, t]) => add(w === 'Y' ? 'rom' : id, w === 'Y' ? 'chahine' : w, t)); p.lines.forEach(t => add(id, 'L', t)); add(id, 'L', 'Nouvel indice : ' + p.found.toLowerCase() + ' !'); add(id, 'L', TX[k].start); }
  for (const [w, a] of Object.entries(c.amis)) add(id, w, a[2]); for (const s of c.suspects) add(id, 'L', s[2]); }
console.log(JSON.stringify(P));
