// « Lyn en vacances » : quatre chasses au trésor sur l'île du savoir, pour apprendre les tables de multiplication et les heures.
// Aucune dépendance : ce fichier est aussi lu par outils/. Peu de paroles, comme à Rome ; mais chaque calcul réussi est dit à voix haute, c'est comme ça qu'on retient.
// Le « grand Hallouf d'hiver » est le surnom affectueux du papa : il ne se montre jamais, il laisse des cadeaux. Ne jamais le dessiner (et surtout pas en animal).
// Lettres : ë Corail, â Barnabé, ê Nina. Y est Chahine : « papa », « maman », « beguébegué » et « bla bla bla ».
export const NOMS = { P: 'Poucci', Y: 'Chahine', ë: 'Corail la capitaine', â: 'Barnabé le gardien du phare', ê: 'Nina l’exploratrice', o: 'Perla la pieuvre', ö: 'Gaston le goéland', J: 'Tina la tortue', Z: 'Flocon le lapin', K: 'Colin le canard', M: 'Pia la pie', T: 'Leo le petit chat', C: 'Camille le caméléon', R: 'Rita la renarde', O: 'Olga la chouette', U: 'Mirabelle la souris' };
const s = n => n > 1 ? 's' : '';
export const COMMUN = {
  miss: n => `Encore ${n} trace${s(n)} à trouver !`, ready: 'La loupe est ouverte !', count: n => ['', 'Un morceau de carte !', 'Deux morceaux de carte !', 'Trois morceaux de carte !', 'Plus qu’un morceau de carte !'][n], left: () => 'Il faut toute la carte pour trouver le trésor !', trouve: 'On a gagné un morceau de la carte au trésor !', fin: 'Trésor trouvé ! Bravo, tu es une championne !',
  snail: (i, f) => f, snailName: 'une petite étoile dorée', allSnails: 'Et tu as toutes les étoiles !', someSnails: 'Des étoiles se cachent encore !',
};
export const CHAT = [], START_N = [0, -4], AMIE = ['Beguébegué !', 'Bla bla bla bla !', 'Papa !', 'Maman !', 'Beguébegué, bla bla bla !', 'Bla bla bla bla !'];
const C1 = [[-22, -18], [24, -20], [-46, -46], [48, -48]], etoiles = l => l.map((t, i) => [...C1[i], t]), chat = ['Bonnes vacances !', 'Bonne chasse au trésor !'];
const OU = [[[-34, 2], [[-20, 10], [-22, -8]]], [[34, 2], [[20, 10], [22, -8]]], [[-33, -38], [[-20, -28], [-46, -26]]], [[0, -44], [[-9, -30], [11, -32]]], [[35, -38], [[22, -30], [47, -28]]]];
const lieux = l => Object.fromEntries(l.map(([id, name, look, lines, intro, found], i) => [id, { name, at: OU[i][0], clues: OU[i][1], look, lines, intro, found }]));
const BB = ['Y', 'Beguébegué !'], BLA = ['Y', 'Bla bla bla bla !'], AMIS = [[-14, 8], [14, 8], [-15, -11], [15, -11], [6, -14]], amis = l => Object.fromEntries(l.map(([w, t], i) => [w, [...AMIS[i], t]]));
const commun = { ou: 'l’île du savoir', amie: AMIE, chat, suspects: [] };

export const CASES = {
  pirate: {
    ...commun, titre: 'Le trésor du pirate', lieu: 'Plage aux pirates', reste: 'sur la plage', resume: 'Lyn est en vacances sur l’île du savoir ! Un trésor de pirate est caché sur la plage.', client: 'ë', coupable: 'o', jour: [.05, .5], icone: 'tresor',
    order: ['coffres', 'sauts', 'paires', 'bulles', 'sacs'],
    etoiles: etoiles(['Multiplier par deux, c’est trouver le double !', 'Dans la table de cinq, tous les nombres finissent par zéro ou par cinq !', 'Pour multiplier par dix, on ajoute un zéro !', 'Trois fois cinq, ou cinq fois trois, c’est pareil !']),
    intro: [['ë', 'Bienvenue sur l’île du savoir, moussaillons !'], ['ë', 'Un trésor est caché ici. Le grand Hallouf d’hiver l’a laissé pour vous !', 'monde'], ['Y', 'Papa !'], ['P', 'Qui est le grand Hallouf d’hiver ?'], ['L', 'C’est un mystère ! Allez, on cherche la carte !']],
    back: [['L', 'Capitaine, on a toute la carte !'], BB],
    guilty: [['o', 'Bravo ! C’est moi qui gardais le trésor !'], ['L', 'Un cadeau du grand Hallouf d’hiver ! Merci !'], ['Y', 'Papa !'], ['P', 'Mais non, Chahine, c’est le grand Hallouf !']],
    all: 'On a toute la carte ! Vite, chez Corail !',
    places: lieux([
      ['coffres', 'Les coffres', ['piece', 'corde'], ['Une pièce de pirate !', 'La corde d’un bateau !'], [['P', 'Ça brille ! Des coffres pleins de pièces !'], BLA], 'Morceau 1 : je compte par paquets'],
      ['sauts', 'Les rochers', ['coquille', 'goutte'], ['Un joli coquillage !', 'De l’eau de mer !'], [['L', 'On saute de rocher en rocher !'], BB], 'Morceau 2 : je saute de 2 en 2, de 5 en 5, de 10 en 10'],
      ['paires', 'La cabane', ['cle', 'papier'], ['Une vieille clé !', 'Un message du pirate !'], [['L', 'La cabane du pirate !']], 'Morceau 3 : je connais mes tables'],
      ['bulles', 'Le lagon', ['perle', 'coquille'], ['Une perle !', 'Encore un coquillage !'], [['P', 'Oh, des bulles !'], ['Y', 'Beguébegué, bla bla bla !']], 'Morceau 4 : je reconnais les nombres des tables'],
      ['sacs', 'Le ponton', ['corde', 'piece'], ['Un nœud de marin !', 'Encore une pièce !'], [['L', 'Il faut payer le passage !'], ['Y', 'Maman !']], 'Morceau 5 : je trouve combien de fois']]),
    amis: amis([['o', 'J’ai huit bras. C’est quatre fois deux !'], ['ö', 'Un trésor ? Je peux avoir une frite ?'], ['J', 'Doucement, on est en vacances !'], ['K', 'Coin coin ! Elle est bonne !'], ['M', 'J’adore les pièces qui brillent !']]),
  },
  montre: {
    ...commun, titre: 'La montre magique', lieu: 'Port du phare', reste: 'dans le port', resume: 'Au port, toutes les horloges se sont arrêtées ! Lyn doit apprendre à lire l’heure.', client: 'â', coupable: 'ö', jour: [.3, .82], icone: 'montreL',
    order: ['aiguilles', 'lireheure', 'ordreheure', 'bateauxH', 'memoH'],
    etoiles: etoiles(['La petite aiguille montre les heures !', 'La grande aiguille montre les minutes !', 'Dans une heure, il y a soixante minutes !', 'Dans une journée, il y a vingt-quatre heures !']),
    intro: [['â', 'Ohé ! La grande horloge du phare est arrêtée !', 'monde'], ['â', 'Le grand Hallouf d’hiver a caché une montre magique sur l’île !'], ['Y', 'Papa !'], ['L', 'On va remettre toutes les horloges à l’heure !']],
    back: [['L', 'Barnabé, on a toute la carte !'], BLA],
    guilty: [['ö', 'Bravo ! Je gardais la montre dans mon nid !'], ['L', 'Encore un cadeau du grand Hallouf d’hiver !'], ['Y', 'Papa !'], ['P', 'Chahine dit toujours papa… C’est bizarre !']],
    all: 'On a toute la carte ! Vite, chez Barnabé !',
    places: lieux([
      ['aiguilles', 'L’horloge du quai', ['ressort', 'boulon'], ['Un ressort d’horloge !', 'Un petit boulon !'], [['L', 'Les aiguilles tournent dans tous les sens !'], BB], 'Morceau 1 : je règle une montre'],
      ['lireheure', 'La boutique de montres', ['lunettes', 'ressort'], ['Les lunettes de l’horloger !', 'Encore un ressort !'], [['P', 'Tic, tac, tic, tac !']], 'Morceau 2 : je lis l’heure'],
      ['ordreheure', 'Les cadrans', ['corde', 'plume2'], ['La corde d’un bateau !', 'Une plume de goéland !'], [['L', 'Le matin, le midi, le soir… Tout est mélangé !'], BLA], 'Morceau 3 : je range les heures'],
      ['bateauxH', 'L’embarcadère', ['ticket', 'goutte'], ['Un billet de bateau !', 'De l’eau de mer !'], [['L', 'À quelle heure part le bateau ?'], ['Y', 'Maman !']], 'Morceau 4 : je sais quand part le bateau'],
      ['memoH', 'Le marché', ['os2', 'plume2'], ['Une arête de poisson !', 'Encore une plume !'], [['P', 'Hmm, ça sent le poisson !']], 'Morceau 5 : je me souviens des heures']]),
    amis: amis([['ö', 'Moi, je mange à toutes les heures !'], ['T', 'Miaou ! C’est l’heure du poisson ?'], ['U', 'Vite, vite, je vais être en retard !'], ['K', 'Coin coin ! J’attends le bateau !'], ['O', 'Hou hou ! Réveille-moi à minuit !']]),
  },
  jungle: {
    ...commun, titre: 'L’île aux animaux', lieu: 'Jungle de la cascade', reste: 'dans la jungle', resume: 'Dans la jungle de l’île du savoir, un cadeau est caché derrière la cascade !', client: 'ê', coupable: 'J', jour: [.1, .6], icone: 'tortueL',
    order: ['pattes', 'nids', 'champs', 'serpent3', 'poissons'],
    etoiles: etoiles(['Multiplier par quatre, c’est faire le double du double !', 'Trois fois trois font neuf : c’est un carré !', 'Une tortue de mer peut vivre plus de cinquante ans !', 'Un caméléon regarde de deux côtés à la fois !']),
    intro: [['ê', 'Bonjour les explorateurs ! Regardez cette cascade !', 'monde'], ['ê', 'Le grand Hallouf d’hiver a laissé un cadeau dans la jungle !'], BLA, ['L', 'Les animaux vont nous aider à compter !']],
    back: [['L', 'Nina, on a toute la carte !'], BB],
    guilty: [['J', 'Bravo ! Le cadeau était caché sous ma carapace !'], ['L', 'Merci, grand Hallouf d’hiver !'], ['Y', 'Papa !'], ['P', 'Je crois que Chahine sait quelque chose…']],
    all: 'On a toute la carte ! Vite, chez Nina !',
    places: lieux([
      ['pattes', 'La clairière', ['patte3', 'feuille'], ['Une trace de patte !', 'Une feuille grignotée !'], [['L', 'Combien de pattes, tous ensemble ?'], BB], 'Morceau 1 : je compte par trois et par quatre'],
      ['nids', 'Les nids', ['plume2', 'aile'], ['Une plume blanche !', 'Une petite aile !'], [['L', 'Les oiseaux ont perdu leurs œufs !'], BLA], 'Morceau 2 : je partage en paquets'],
      ['champs', 'Le potager', ['feuille', 'caillou'], ['Encore une feuille !', 'Un caillou tout rond !'], [['P', 'Je peux creuser ? S’il te plaît !']], 'Morceau 3 : je compte des rangées'],
      ['serpent3', 'La cascade', ['goutte', 'caillou'], ['Une goutte d’eau fraîche !', 'Un caillou mouillé !'], [['L', 'Suivons le chemin des nombres !'], ['Y', 'Beguébegué, bla bla bla !']], 'Morceau 4 : je saute de 3 en 3, de 4 en 4'],
      ['poissons', 'La rivière', ['perle', 'os2'], ['Une perle de rivière !', 'Une arête de poisson !'], [['P', 'Des poissons ! Plein de poissons !']], 'Morceau 5 : je trouve les calculs jumeaux']]),
    amis: amis([['J', 'Trois amis tortues, ça fait douze pattes !'], ['C', 'Coucou ! Tu ne m’avais pas vu !'], ['M', 'Regarde, je sais voler !'], ['O', 'Hou hou ! Je compte les étoiles !'], ['K', 'Coin coin ! L’eau est fraîche !']]),
  },
  hallouf: {
    ...commun, titre: 'Le grand Hallouf d’hiver', lieu: 'Plage de neige', reste: 'dans la neige', resume: 'Il neige sur l’île du savoir ! C’est la grande chasse au trésor du grand Hallouf d’hiver !', client: 'ë', coupable: 'Z', jour: [.35, 1], icone: 'cadeauL',
    order: ['manque', 'traineaux', 'minutes', 'loto', 'carteT'],
    etoiles: etoiles(['Pour multiplier par neuf, fais fois dix, puis enlève un paquet !', 'Un flocon de neige a toujours six branches !', 'Entre deux nombres du cadran, il y a cinq minutes !', 'Un nombre multiplié par un ne change pas !']),
    intro: [['ë', 'De la neige à la plage ! C’est le grand Hallouf d’hiver !'], ['ë', 'Si vous réussissez, vous aurez son plus gros cadeau !', 'monde'], ['Y', 'Papa !'], ['L', 'Chahine, tu sais qui c’est ?'], BLA],
    back: [['L', 'Capitaine, on a toute la carte !'], ['Y', 'Papa ! Papa !']],
    guilty: [['Z', 'Bravo, championne ! Voici le grand cadeau !'], ['L', 'Mais qui est le grand Hallouf d’hiver ?'], ['Y', 'Papa ! Papa !'], ['L', 'Mais oui ! Le grand Hallouf d’hiver, c’est papa !'], ['P', 'Chahine le savait depuis le début !']],
    all: 'On a toute la carte ! Vite, chez Corail !',
    places: lieux([
      ['manque', 'Les bonshommes de neige', ['carotte2', 'bonnet'], ['Le nez d’un bonhomme de neige !', 'Un bonnet bien chaud !'], [['P', 'Brrr ! J’ai les pattes gelées !'], BB], 'Morceau 1 : je trouve le nombre caché'],
      ['traineaux', 'Les traîneaux', ['clochette', 'papier'], ['Un petit grelot !', 'Une étiquette de cadeau !'], [['L', 'Oh ! Tous ces cadeaux !'], BLA], 'Morceau 2 : je range les cadeaux'],
      ['minutes', 'L’horloge de glace', ['cristal', 'ressort'], ['Un cristal de glace !', 'Un ressort gelé !'], [['L', 'La grande aiguille compte par cinq !']], 'Morceau 3 : je compte les minutes'],
      ['loto', 'Le chalet', ['pelote2', 'meche'], ['Une pelote de laine !', 'Une bougie !'], [['P', 'Il fait chaud ici ! On joue au loto ?'], ['Y', 'Beguébegué, bla bla bla !']], 'Morceau 4 : je calcule vite'],
      ['carteT', 'La grotte', ['cle', 'cristal'], ['La clé du trésor !', 'Encore un cristal !'], [['L', 'La croix du trésor est tout près !'], ['Y', 'Papa !']], 'Morceau 5 : je lis la carte au trésor']]),
    amis: amis([['Z', 'J’adore la neige !'], ['R', 'Bataille de boules de neige !'], ['O', 'Hou hou ! Joyeuses vacances !'], ['T', 'Miaou ! C’est froid, la neige !'], ['U', 'Vite, un chocolat chaud !']]),
  },
};

// ---------- Les énigmes ----------
const X = (title, start, win) => ({ title, start, next: ['Bravo !', 'Bravo !'], no: 'Presque ! Compte encore !', help: 'Regarde, ça brille !', win: ['Génial ! Énigme résolue !', 'Bravo ! Tu es une championne !', 'Super ! On a réussi !'][win] });
export const TX = {
  coffres: X('Les coffres du pirate', 'Combien de pièces en tout ?', 0), sauts: X('Les rochers', 'Quel nombre vient après ?', 1), paires: X('La cabane aux clés', 'Donne à chaque clé son cadenas !', 2), bulles: X('Les bulles du lagon', 'Éclate tous les nombres de la table !', 0), sacs: X('Les sacs de pièces', 'Combien de sacs faut-il ?', 1),
  aiguilles: X('L’horloge du quai', 'Règle les aiguilles à la bonne heure !', 0), lireheure: X('La boutique de montres', 'Quelle heure est-il ?', 1), ordreheure: X('Les cadrans mélangés', 'Range les heures, de la plus petite à la plus grande !', 2), bateauxH: X('L’embarcadère', 'À quelle heure part le bateau ?', 0), memoH: X('Le jeu des heures', 'Trouve les montres et les heures qui vont ensemble !', 1),
  pattes: X('Combien de pattes ?', 'Compte par paquets !', 0), nids: X('Les nids', 'Mets le bon nombre d’œufs dans chaque nid !', 1), champs: X('Le potager', 'Dessine le bon champ !', 2), serpent3: X('Le chemin de la cascade', 'Suis les nombres de la table !', 0), poissons: X('Les poissons jumeaux', 'Attrape tous les calculs qui font ce nombre !', 1),
  manque: X('Le nombre caché', 'Quel nombre se cache sous le bonnet ?', 0), traineaux: X('Les traîneaux', 'Sur quel traîneau va ce cadeau ?', 1), minutes: X('L’horloge de glace', 'Combien de minutes montre la grande aiguille ?', 2), loto: X('Le loto des neiges', 'Trouve le résultat sur ta grille !', 0), carteT: X('La carte au trésor', 'Où est caché le trésor ?', 1),
  coupable: { title: 'Le coffre du grand Hallouf d’hiver', start: 'Trois cadenas ! Ouvre le coffre !', no: 'Presque ! Compte encore !', help: 'Regarde, ça brille !', ouvre: 'Le coffre est ouvert ! Touche le cadeau !', win: { pirate: 'Une boussole en or ! Merci, grand Hallouf d’hiver !', montre: 'Une montre magique ! Merci, grand Hallouf d’hiver !', jungle: 'Une tortue en peluche ! Merci, grand Hallouf d’hiver !', hallouf: 'Une couronne de championne ! Merci, grand Hallouf d’hiver !' } },
};

// ---------- Les nombres et les heures, dits en toutes lettres ----------
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'], D = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
export const mot = n => { if (n < 17) return U[n]; if (n < 20) return 'dix-' + U[n - 10]; if (n === 80) return 'quatre-vingts'; if (n === 100) return 'cent'; const d = n / 10 | 0, r = d === 7 || d === 9 ? n - d * 10 + 10 : n % 10; return r ? D[d] + ((r === 1 || r === 11) && d < 8 ? ' et ' : '-') + mot(r) : D[d]; };
const maj = t => t[0].toUpperCase() + t.slice(1);
export const TABLES = { pirate: [2, 5, 10], jungle: [3, 4], hallouf: [2, 3, 4, 5, 10] };
export const fois = (g, k) => maj(`${mot(g)} fois ${mot(k)}, ${mot(g * k)} !`); // g paquets de k
// h de 1 à 12 ; m = 0, 15, 30 ou 45
export const heure = (h, m) => { const n = m === 45 ? h % 12 + 1 : h, b = n === 12 ? 'midi' : n === 1 ? 'une heure' : mot(n) + ' heures'; return b + ({ 0: '', 15: ' et quart', 30: n === 12 ? ' et demi' : ' et demie', 45: ' moins le quart' })[m]; };
export const ilest = (h, m) => 'Il est ' + heure(h, m) + ' !';
export const HEURES = [...Array.from({ length: 12 }, (_, i) => [i + 1, 0]), ...Array.from({ length: 12 }, (_, i) => [i + 1, 30]), ...[1, 2, 4, 7, 9, 10].map(h => [h, 15]), ...[2, 3, 5, 7, 8, 10].map(h => [h, 45])];
