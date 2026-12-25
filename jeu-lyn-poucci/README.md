# Lyn et Poucci, les détectives

Jeu d'énigmes en 3D dans Paris (Three.js 0.160, sans étape de compilation).

- **Lancer** : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000
- **Textes, lieux, indices** : `js/story.js` ; **énigmes** : `js/puzzles.js` ; **ville** : `js/world.js` ; **personnages** : `js/characters.js` ; **musique** : `js/audio.js`
- Images, musique et modèles sont générés par le code. La chanson d'Anatole est originale ; « Paris est un escargot » n'est pas incluse. Les parents peuvent ajouter leur fichier audio et les paroles dans Réglages ; ils restent sur l'appareil.
- **Voix** : enregistrées dans `voix/`. Après un changement de texte : `node outils/phrases.mjs > phrases.json`, puis `python outils/voix.py phrases.json <modèles> voix`. Piper, modèles fr_FR-siwis-medium (corpus SIWIS, CC BY 4.0) et fr_FR-upmc-medium (corpus UPMC Pierre, CC BY-SA 4.0).
