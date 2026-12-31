# Course de Dragons

Jeu de course en 3D dans le navigateur, avec les personnages de Ski Champions : Lyn, Chahyn, Sara, Aïcha, Poucci, Rokya et Sajida, chacun sur son dragon.

- Modes : grande course (deux tours contre six dragons), coupe du ciel (trois circuits), balade tranquille.
- Circuits : La Vallée des Cascades, Le Canyon du Soleil, Les Îles du Volcan.
- Clavier : flèches ou ZQSD, Espace (flammes), Maj (tonneau), Échap (pause). Souris : clic gauche maintenu. Téléphone : pouce gauche, boutons Feu et Tonneau.

## Lancer

Servir le dossier en HTTP (`python3 -m http.server`) puis ouvrir `index.html`. Three.js 0.160 vient de jsDelivr ; il n'y a pas d'étape de construction.

## Code

| Fichier | Rôle |
|---|---|
| `js/circuit.js`, `js/course.js` | tracés, relief, règles et adversaires (sans affichage, testés) |
| `js/dragon.js`, `js/cavaliers.js`, `js/perso/` | dragons et personnages animés |
| `js/monde.js`, `js/effets.js`, `js/rendu.js` | décor, particules, image finale |
| `js/son.js` | sons et musique fabriqués en direct |
| `js/main.js` | écrans, commandes, caméras |
| `outils/dragon.mjs` | sculpte le dragon et écrit `perso/dragon.json` |

Tests : `node --test tests/*.js`. Ajouter `?essai` à l'adresse pour piloter le jeu image par image depuis la console.
