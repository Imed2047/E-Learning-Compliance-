# Lyn et Poucci, les détectives

Jeu d'énigmes en 3D à Nanterre (trois enquêtes), à l'école Lucie Aubrac (trois enquêtes, avec Rokya), en classe et en sortie (cinq enquêtes) et à Paris (une enquête). Three.js 0.160, sans étape de compilation.

- **Lancer** : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000
- **Textes, lieux, indices** : `js/story.js` ; **énigmes** : `js/puzzles.js` ; **ville** : `js/world.js` ; **personnages** : `js/characters.js` ; **musique** : `js/audio.js`
- **Nanterre** : textes `js/nanterre-story.js`, énigmes `js/nanterre-puzzles.js`, ville `js/nanterre.js`, animaux `js/animals.js`. `js/ville.js` choisit l'enquête au chargement ; chaque enquête garde sa progression. Pour ajouter une enquête : une entrée dans `CASES` et son nom dans `CAS_LISTE`.
- **École** : textes `js/ecole-story.js`, énigmes `js/ecole-puzzles.js`, décor `js/ecole.js` (école imaginaire, pas une copie du vrai bâtiment). Les lieux marqués `rokya: 1` font venir Rokya.
- **Classe et sorties** (classe géante, musée, forêt, fond de la mer, Lune) : textes `js/sorties-story.js`, énigmes `js/sorties-puzzles.js`, décors `js/sorties.js`, personnages `js/voyageurs.js`. `W.magie(k, énigmes)` transforme le décor au fil des énigmes, `W.finale` joue la surprise de fin.
- Images, musique et modèles sont générés par le code. La chanson d'Anatole est originale ; « Paris est un escargot » n'est pas incluse. Les parents peuvent ajouter leur fichier audio et les paroles dans Réglages ; ils restent sur l'appareil.
- **Voix** : enregistrées dans `voix/` avec Supertonic 3 (Supertone Inc., archive `sherpa-onnx-supertonic-3-tts-int8` publiée par k2-fsa, licence MIT jointe ; poids d'origine sous OpenRAIL-M). Après un changement de texte : `node outils/phrases.mjs > phrases.json` (Paris) ou `node outils/phrases-nanterre.mjs > phrases.json` (Nanterre ; ajouter `ecole` pour l'école, `sorties` pour les sorties), puis `python outils/voix.py phrases.json <supertonic> voix <cache> [<whisper>]`.
