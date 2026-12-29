// Trois missions à Rome, en Italie, avec Chahine, le petit frère de Lyn (un an et demi), et sa voiture rouge. Aucune dépendance : ce fichier est aussi lu par outils/.
// Très peu de paroles, exprès : chaque phrase est courte, et tout le reste se comprend en regardant. Les textes sans voix enregistrée s’affichent en silence.
// Lieux réels : la fontaine de Trevi, le Colisée, le Cirque Maxime. Les personnages et les enquêtes sont inventés.
// Lettres : ñ Rosa, ô Marco, ï Livia, ø Romolo le louveteau. Y est Chahine : il ne dit que « papa », « maman » et « beguébegué ».
export const NOMS = { P: 'Poucci', Y: 'Chahine', ñ: 'Rosa la marchande de glaces', ô: 'Marco le gardien du Colisée', ï: 'Livia la championne de course', J: 'Tina la tortue', T: 'Leo le petit chat', ø: 'Romolo le louveteau', K: 'Colin le canard', M: 'Pia la pie', U: 'Mirabelle la souris', O: 'Olga la chouette', R: 'Rita la renarde' };
const s = n => n > 1 ? 's' : '';
export const COMMUN = {
  miss: n => `Encore ${n} trace${s(n)} à trouver !`, ready: 'La loupe est ouverte !', count: n => ['', 'Un indice !', 'Deux indices !', 'Trois indices !', 'Plus qu’un indice !'][n], left: () => 'Forza, les détectives !',
  snail: (i, f) => f, snailName: 'une petite étoile dorée', allSnails: 'Et tu as toutes les étoiles !', someSnails: 'Des étoiles se cachent encore !',
};
export const CHAT = [], START_N = [0, -4], AMIE = ['Beguébegué !', 'Papa !', 'Maman !', 'Beguébegué ?', 'Hi hi hi ! Beguébegué !', 'Hi hi hi ! Beguébegué !'];
const C1 = [[-22, -18], [24, -20], [-46, -46], [48, -48]], etoiles = l => l.map((t, i) => [...C1[i], t]), chat = ['Ciao !', 'Buongiorno !'];
const OU = [[[-34, 2], [[-20, 10], [-22, -8]]], [[34, 2], [[20, 10], [22, -8]]], [[-33, -38], [[-20, -28], [-46, -26]]], [[0, -44], [[-9, -30], [11, -32]]], [[35, -38], [[22, -30], [47, -28]]]];
const lieux = l => Object.fromEntries(l.map(([id, name, look, lines, intro, found], i) => [id, { name, at: OU[i][0], clues: OU[i][1], look, lines, intro, found }]));
const BB = ['Y', 'Beguébegué !'], AMIS = [[-14, 8], [14, 8], [-15, -11], [15, -11], [6, -14]], amis = l => Object.fromEntries(l.map(([w, t], i) => [w, [...AMIS[i], t]]));

export const CASES = {
  trevi: {
    titre: 'La fontaine sans eau', lieu: 'Fontaine de Trevi', ou: 'Rome', reste: 'autour de la fontaine', resume: 'À Rome, la plus belle fontaine du monde n’a plus d’eau !', client: 'ñ', coupable: 'J', jour: [.08, .5], icone: 'fontaineT', amie: AMIE,
    order: ['gelato', 'pizza', 'jets', 'melimelo', 'gobelets'],
    etoiles: etoiles(['On jette une pièce dans la fontaine, et on fait un vœu !', 'La fontaine de Trevi a plus de deux cent cinquante ans !', 'À Rome, il y a plus de deux mille fontaines !', 'En italien, une glace se dit gelato !']),
    intro: [['ñ', 'Ciao ragazzi ! Bienvenue à Rome !'], ['ñ', 'Mais quelle catastrophe ! Ma fontaine n’a plus d’eau !', 'monde'], BB, ['L', 'Chahine a vu quelque chose !'], ['P', 'Ouaf ! On mène l’enquête !']],
    back: [['L', 'Rosa, on sait qui a pris l’eau !'], BB],
    guilty: [['L', 'Tina ! C’est toi !'], ['J', 'Oui… Je voulais une piscine pour mes bébés tortues.'], ['ñ', 'Oh, amore ! On va partager la fontaine !'], BB, ['L', 'Chahine le savait depuis le début !']],
    all: 'Cinq indices ! Vite, retournons voir Rosa !', chat,
    places: lieux([
      ['gelato', 'Les glaces', ['feuille', 'goutte'], ['Une feuille de salade !', 'Une trace toute mouillée !'], [['P', 'Miam, des glaces !'], BB], 'Il mange de la salade'],
      ['pizza', 'La pizzeria', ['miette', 'caillou'], ['Des miettes de pizza !', 'Un petit caillou tout lisse !'], [['L', 'Hmm, ça sent bon la pizza !']], 'Il marche très lentement'],
      ['jets', 'Les robinets', ['goutte', 'boulon'], ['Encore de l’eau !', 'Quelqu’un a tourné les robinets !'], [['L', 'Regarde tous ces robinets !'], BB], 'Il adore nager'],
      ['melimelo', 'Les statues', ['caillou', 'piece'], ['Un morceau de statue !', 'Une pièce de la fontaine !'], [['P', 'Oh ! Les statues sont toutes mélangées !']], 'Il a quatre pattes'],
      ['gobelets', 'La place', ['ballon', 'ecaille'], ['Le ballon de Chahine !', 'Un morceau de carapace !'], [['Y', 'Maman !'], ['L', 'Chahine a perdu sa tétine !']], 'Il porte sa maison sur son dos']]),
    amis: amis([['J', 'Moi ? Je n’ai rien vu…'], ['K', 'Coin coin ! Il fait chaud !'], ['T', 'Miaou ! L’eau, je déteste ça !'], ['M', 'Ça brille, une fontaine !'], ['U', 'Vite, vite, je suis pressée !']]),
    suspects: [['J', 'Quatre pattes, une carapace.', null], ['K', 'Deux pattes, adore nager.', 'Le canard n’a que deux pattes !'], ['T', 'Quatre pattes, déteste l’eau.', 'Le chat déteste l’eau !'], ['M', 'Deux pattes, vole très vite.', 'La pie n’a que deux pattes !'], ['U', 'Quatre pattes, court très vite.', 'La souris court très vite !']],
  },
  colisee: {
    titre: 'Le lion du Colisée', lieu: 'Colisée', ou: 'Rome', reste: 'dans le Colisée', resume: 'La nuit, un lion rugit dans le Colisée !', client: 'ô', coupable: 'T', jour: [.62, .95], icone: 'colisee', amie: AMIE,
    order: ['chats', 'colonne', 'amphores', 'quiest', 'boucliers'],
    etoiles: etoiles(['Le Colisée a presque deux mille ans !', 'Cinquante mille personnes pouvaient s’asseoir ici !', 'Le Colisée avait quatre-vingts entrées !', 'Beaucoup de chats vivent dans les ruines de Rome !']),
    intro: [['ô', 'Mamma mia ! Il y a un lion dans mon Colisée !', 'monde'], ['ô', 'Toutes les nuits, il rugit ! Même moi, j’ai peur !'], ['Y', 'Papa !'], ['L', 'N’aie pas peur, Chahine. On est là !'], ['P', 'Un lion ? Euh… Passe devant, Lyn !']],
    back: [['L', 'Marco, ce n’est pas un vrai lion !'], BB],
    guilty: [['L', 'Leo ! Le lion, c’est toi !'], ['T', 'Oui… Je rugis dans une grande jarre, pour avoir l’air fort.'], ['ô', 'Tu m’as fait une de ces peurs ! Bravo, petit lion !'], ['Y', 'Hi hi hi ! Beguébegué !'], ['L', 'Tu es le plus petit lion du monde !']],
    all: 'Cinq indices ! Vite, retournons voir Marco !', chat,
    places: lieux([
      ['chats', 'Les ruines', ['laine', 'os2'], ['Une touffe de poils noirs !', 'Une arête de poisson !'], [['P', 'Je sens des chats partout !'], BB], 'Il a des moustaches'],
      ['colonne', 'La colonne cassée', ['caillou', 'patte3'], ['Des griffes sur la pierre !', 'Une toute petite patte !'], [['L', 'Oh, la colonne est tombée !']], 'Il grimpe très haut'],
      ['amphores', 'Les amphores', ['cruche', 'os2'], ['Une jarre qui fait de l’écho !', 'Encore du poisson !'], [['L', 'Toutes les couleurs sont mélangées !'], BB], 'Il adore le poisson'],
      ['quiest', 'Les empereurs', ['piece', 'laine'], ['Une vieille pièce romaine !', 'Encore des poils noirs !'], [['P', 'Ouh, ces statues me regardent !']], 'Il est tout petit'],
      ['boucliers', 'Les gladiateurs', ['casqueR', 'pelote2'], ['Un casque de gladiateur !', 'Une pelote de laine !'], [['L', 'Waouh, des boucliers !'], ['Y', 'Papa !']], 'Il rêve d’être un lion']]),
    amis: amis([['T', 'Miaou ! Un lion ? Où ça ?'], ['O', 'Hou hou ! La nuit, j’entends tout !'], ['J', 'Moi, je dors toute la nuit.'], ['U', 'Un lion ? Au secours !'], ['R', 'Moi, je n’ai peur de rien !']]),
    suspects: [['T', 'Des moustaches, adore le poisson.', null], ['O', 'Des ailes, pas de moustaches.', 'La chouette n’a pas de moustaches !'], ['J', 'Une carapace, ne grimpe pas.', 'La tortue ne grimpe pas !'], ['U', 'Des moustaches, adore le fromage.', 'La souris préfère le fromage !'], ['R', 'Des moustaches, assez grande.', 'La renarde est bien plus grande !']],
  },
  course: {
    titre: 'La grande course de Rome', lieu: 'Cirque Maxime', ou: 'Rome', reste: 'autour de la piste', resume: 'La grande course va commencer. Mais les roues des chars ont disparu !', client: 'ï', coupable: 'ø', jour: [.2, .78], icone: 'voiturette', amie: AMIE,
    order: ['embouteillage', 'balade', 'aqueduc', 'differences', 'tourne'],
    etoiles: etoiles(['Ici, les chars faisaient sept tours de piste !', 'Le gagnant de la course recevait une couronne !', 'Une légende raconte qu’une louve a sauvé deux bébés, Romulus et Rémus !', 'Les Romains construisaient de grands ponts pour transporter l’eau !']),
    intro: [['ï', 'Ciao ! C’est le jour de la grande course !'], ['ï', 'Mais regardez ! Les chars n’ont plus de roues !', 'monde'], BB, ['L', 'Chahine veut faire la course !'], ['P', 'Alors, en voiture !']],
    back: [['L', 'Livia, on a retrouvé les roues !'], BB],
    guilty: [['L', 'Romolo ! C’est toi !'], ['ø', 'Pardon ! Je voulais construire mon char, pour jouer avec Chahine.'], ['ï', 'Alors, tout le monde fait la course !'], ['Y', 'Hi hi hi ! Beguébegué !'], ['L', 'Et le gagnant, c’est… Chahine !']],
    all: 'Cinq indices ! Vite, retournons voir Livia !', chat,
    places: lieux([
      ['embouteillage', 'L’embouteillage', ['roueR', 'touffe'], ['Une roue de char !', 'Des poils gris !'], [['L', 'Oh là là, quel embouteillage !'], BB], 'Il a quatre pattes'],
      ['balade', 'La piste', ['patte3', 'clou'], ['Des traces de pattes !', 'Un clou tout neuf !'], [['Y', 'Hi hi hi ! Beguébegué !'], ['L', 'D’accord, Chahine, tu conduis !']], 'Il a le poil gris'],
      ['aqueduc', 'L’aqueduc', ['caillou', 'touffe'], ['Une pierre du grand pont !', 'Encore des poils gris !'], [['L', 'Le pont est cassé !']], 'Il hurle à la lune'],
      ['differences', 'Les mosaïques', ['carreau', 'laurier'], ['Un petit carreau !', 'La couronne du gagnant !'], [['P', 'Deux images… Mais pas tout à fait pareilles !']], 'Il connaît la légende de Rome'],
      ['tourne', 'L’atelier', ['marteau', 'roueR'], ['Un marteau !', 'Et voilà les autres roues !'], [['L', 'Quelqu’un construit quelque chose ici !'], ['Y', 'Papa !']], 'Il construit un char']]),
    amis: amis([['ø', 'Aou ! Moi aussi, je veux jouer !'], ['K', 'Coin coin ! Moi, je préfère nager !'], ['T', 'Miaou ! Je regarde la course !'], ['M', 'Je vole plus vite que les chars !'], ['R', 'C’est moi la plus rapide !']]),
    suspects: [['ø', 'Quatre pattes, poil gris.', null], ['K', 'Deux pattes, des plumes.', 'Le canard n’a que deux pattes !'], ['T', 'Quatre pattes, poil noir et blanc.', 'Le chat est noir et blanc !'], ['M', 'Deux pattes, des plumes.', 'La pie n’a que deux pattes !'], ['R', 'Quatre pattes, poil roux.', 'La renarde est toute rousse !']],
  },
};

// ---------- Les énigmes : une consigne chacune, le reste est commun ----------
const X = (title, start, win) => ({ title, start, next: ['Bravo !', 'Magnifico !'], no: 'Oups ! Essaie encore !', help: 'Regarde, ça brille !', win: ['Bravissimo ! On a réussi !', 'Génial ! Énigme résolue !', 'Magnifico ! Tu es trop forte !'][win] });
export const TX = {
  gelato: X('La glace secrète', 'Regarde les images, et empile la glace dans le bon ordre !', 0),
  pizza: X('La pizza de Rosa', 'Garnis la pizza, exactement comme sur la commande !', 1),
  jets: X('Les robinets de la fontaine', 'Tourne les robinets. Chaque jet doit toucher son étoile !', 2),
  melimelo: X('Les statues mélangées', 'Fais tourner les morceaux, pour réparer la statue !', 0),
  gobelets: X('La tétine cachée', 'La tétine est sous un gobelet. Ne le quitte pas des yeux !', 1),
  chats: X('Les chats des ruines', 'Sept chats se cachent ici. Trouve-les tous !', 2),
  colonne: X('La colonne cassée', 'Déplace la colonne. Jamais une grosse pierre sur une petite !', 0),
  amphores: X('Les amphores mélangées', 'Verse, pour que chaque amphore ait une seule couleur !', 1),
  quiest: X('Quel empereur ?', 'Regarde les indices, et trouve le bon empereur !', 2),
  boucliers: X('Les boucliers', 'Quel bouclier va dans la case vide ?', 0),
  embouteillage: X('L’embouteillage', 'Pousse les voitures, pour faire sortir la voiture rouge !', 1),
  balade: X('La balade de Chahine', 'Passe sur toutes les cases, une seule fois !', 2),
  aqueduc: X('Le grand pont', 'Choisis les pierres, pour remplir le trou exactement !', 0),
  differences: X('Les deux mosaïques', 'Trouve les six différences !', 1),
  tourne: X('La mosaïque cassée', 'Tourne les morceaux, pour réparer l’image !', 2),
  coupable: { title: 'Qui est-ce ?', start: 'Alors, qui est-ce ?', win: { trevi: 'Oui ! C’est Tina, la tortue !', colisee: 'Oui ! C’est Leo, le petit chat !', course: 'Oui ! C’est Romolo, le louveteau !' } },
};
