// Liste toutes les phrases dites dans le jeu : [personnage, texte, texte à prononcer (si différent)]
// Usage : node outils/phrases.mjs > phrases.json, puis python outils/voix.py
import fs from 'fs';
const src = fs.readFileSync(new URL('../js/story.js', import.meta.url), 'utf8'), S = await import('data:text/javascript,' + encodeURIComponent(src));
const out = new Map(), add = (w, t, p) => out.set(w + '|' + t, [w, t, p || t]), N = [1, 2, 3, 4, 5, 6], P = S.PLACES;
for (const [w, t] of [...S.INTRO, ...S.BACK, ...S.GUILTY, ...Object.values(P).flatMap(p => p.intro)]) add(w, t.replace('{n}', 'Lyn'));
add('L', 'Pas de panique ! Les deux détectives sont là.'); S.CHAT.forEach(t => add('F', t));
for (const p of Object.values(P)) { p.lines.forEach(t => add('L', t)); add('L', p.found + '.'); add('L', 'Nouvel indice : ' + p.found.toLowerCase() + ' !'); add('L', 'Prochaine piste : ' + p.name); add('L', 'Snif, snif… Suis les pattes dorées : ' + p.name + ' !'); }
for (const n of ['Anatole', 'un petit escargot doré']) { add('L', 'Prochaine piste : ' + n); add('L', 'Snif, snif… Suis les pattes dorées : ' + n + ' !'); }
S.SNAILS.forEach((s, i) => add('L', `Escargot doré numéro ${i + 1} ! Dans ce quartier, il y a ${s[2]}.`));
N.forEach(n => add('A', `Il manque encore ${n} note${n > 1 ? 's' : ''}. Je crois en vous !`)); N.slice(0, 5).forEach(n => add('P', `Ouaf ! ${n} note${n > 1 ? 's' : ''} sur six.`)); N.slice(0, 3).forEach(n => add('L', `Il manque encore ${n} trace${n > 1 ? 's' : ''} pour ouvrir la note.`));
for (let n = 1; n <= 20; n++) { add('L', `On cherche le ${n}.`); add('L', `Le ${n} est ici !`); if (n % 5 === 1 && n > 1) add('L', `Continue : ${n} !`); }
add('P', 'Trois traces ! La note dorée est prête à s’ouvrir.'); add('P', 'On a toutes les notes ! Vite, retournons voir Anatole.');
for (const f of ['main', 'puzzles']) { const s = fs.readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8'); for (const m of s.matchAll(/(?:toast|say|win|speak|dit)\('((?:[^'\\]|\\.)+)'(?! \+)/g)) add('L', m[1]); }
add('L', 'Glisse ton pouce à gauche pour marcher.'); add('L', 'Marche avec les flèches du clavier.');
const z = fs.readFileSync(new URL('../js/puzzles.js', import.meta.url), 'utf8'), grab = (a, b) => { const i = z.indexOf(a) + a.length; return eval(z.slice(i, z.indexOf(b, i) + b.length - 1)); };
grab('const DIFF = ', '],];').forEach(d => add('L', 'Bien vu : ' + d[3] + ' !')); const Q = grab('const Q = ', ']], '.trimEnd()); Q.forEach(q => { add('L', q[0]); add('L', q[1].join(', ').replace(/, ([^,]*)$/, ' ou $1') + ' ?'); add('L', q[3]); });
grab('const SU = ', ']];').forEach(s => { add('L', s[1] + '. ' + s[2]); if (s[3]) { add('L', s[3]); add('L', 'Ouaf ! ' + s[3]); } });
for (const t of ['Bonjour ! Anatole l’escargot a perdu sa chanson. Aide Lyn et Poucci à retrouver les six notes dorées dans Paris.', 'Ton carnet est encore vide. Cherche les traces qui brillent.', 'Affaire résolue ! Bravo, tu es une grande détective !', 'Et tu as trouvé tous les petits escargots dorés !', 'Des petits escargots dorés se cachent encore dans la ville.', 'Une étoile, un bijou, un sou tout neuf… Que font-ils ?']) add('L', t);
console.log(JSON.stringify([...out.values()].map(([w, t, p]) => [w, t, p.replace(/^Snif, snif…? ?/i, '').replace(/^Snif…? ?/i, '').replace(/^Bonjour ! /, 'Bonjour, ').replace(/\b([1-6]) (indice|note|énigme|trace)/g, (m, a, b) => ['', b === 'indice' ? 'un' : 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'][a] + ' ' + b).replace(/^Dix-huit !$/, 'Dix-huit.').replace(/\bLyn\b/g, 'Linne').replace(/Poucci/g, 'Poutchi').replace('PLUME', 'Plume').replace('BRILLE', 'Brille').replace(/«|»/g, '').replace(/…/g, '...').replace(/’/g, "'")]), null, 0));
