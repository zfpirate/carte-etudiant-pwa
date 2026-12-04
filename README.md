# Ma carte étudiante (PWA)

Wallet de carte étudiante : code-barres affiché en grand, hors-ligne, installable. Aucune dépendance, aucun serveur : tout reste dans le téléphone (localStorage).

## Architecture
```
carte-etudiant-pwa/
├─ index.html            page unique (carte, plein écran, formulaires)
├─ style.css             thème sombre, animations (entrée, tilt 3D, reflet, ouverture)
├─ app.js                encodeurs Codabar/Code 39/Code 128 → SVG, stockage, scan, plein écran
├─ sw.js                 service worker : cache hors-ligne
├─ manifest.webmanifest  installation PWA + raccourcis (appui long sur l'icône)
├─ icons/                icônes 192, 512, maskable, apple-touch
└─ .nojekyll
```

## Héberger sur GitHub Pages
1. Crée un dépôt GitHub et envoie-y **le contenu** du dossier (index.html à la racine).
2. Settings → Pages → Source : *Deploy from a branch* → `main` / `/ (root)` → Save.
3. Après ~1 min : `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/`
4. Ouvre ce lien sur le téléphone puis installe l'app (Android : menu ⋮ → Installer ; iPhone : Partager → Sur l'écran d'accueil).
N'écris jamais ton numéro dans le code : il se saisit dans l'app et reste sur le téléphone.

## Ouvrir la carte vite
- L'icône de l'app ouvre directement le code-barres (`start_url` = `./?open=full`). Pour ouvrir la liste à la place, mets `./` dans `manifest.webmanifest`.
- Android : Réglages → touche latérale/marche → double pression → ouvrir une app (selon la marque) → choisis « Carte ».
- iPhone : Réglages → Accessibilité → Toucher → Toucher le dos → un Raccourci « Ouvrir l'app Carte ».
- Un site ne peut pas créer de widget d'écran d'accueil ni régler la luminosité : l'app passe en plein écran blanc, garde l'écran allumé et rappelle de monter la luminosité.

## Mettre à jour
Change `V` dans `sw.js` (ex. `carte-v2`) à chaque modification pour forcer la mise à jour du cache.
