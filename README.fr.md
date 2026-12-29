# ChronoAI · Capsule temporelle de l’IA

[English](README.md) · [简体中文](README.zh-CN.md) · **Français**

[Site en français](https://leoli-dev.github.io/ai-time-capsule/?lang=fr) · [中文网站](https://leoli-dev.github.io/ai-time-capsule/?lang=zh) · [Read in English](https://leoli-dev.github.io/ai-time-capsule/?lang=en)

Que s’est-il passé entre l’ouverture de ChatGPT au public et la fin de 2026 ? ChronoAI retrace l’histoire de l’IA du **30 novembre 2022 au 28 décembre 2026**. On y trouve 713 événements, 78 jalons, 42 articles, 75 questions et cinq bilans annuels accompagnés de musique originale.

[![Chronologie, bilan de 2024 et commandes de lecture](assets/preview-fr.png)](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2024)

[HTML hors ligne](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI.html) · [Dossier de recherche trilingue](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-research.zip) · [Bande originale WAV et MP3](https://github.com/leoli-dev/ai-time-capsule/releases/latest/download/ChronoAI-soundtrack.zip)

## Parcours de lecture

- [Comment passe-t-on de la consigne à la délégation ?](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#topics/delegation) Suivez les appels de fonctions, MCP, les agents de programmation et les Skills.
- [Qu’a démontré l’IA ?](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#topics/proof) Confrontez les manuscrits, les vérifications formelles et les réactions des institutions.
- [Que s’est-il passé chez Hugging Face et au mariage virtuel ?](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#reports) Comparez les journaux, les enquêtes et 124 fiches de suivi.
- [Comment vérifier les rumeurs de Noël ?](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#reports/christmas) Remontez à quatre publications sur X et évaluez 18 affirmations à partir des sources disponibles.
- [Quand chaque modèle est-il sorti ?](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#atlas) L’atlas réunit 133 repères pour 11 familles de produits, 50 colonnes mensuelles et une matrice annuelle.

Appuyez sur `/` ou `Ctrl/⌘ K` pour chercher, sur les flèches pour changer de fiche et sur `Échap` pour fermer une fenêtre. L’icône du globe permet de changer de langue en conservant les filtres et l’année. La langue par défaut est le chinois simplifié. Les adresses contenant `?lang=fr` ouvrent la version française. Les favoris et les préférences restent dans le navigateur.

## Cinq années en musique

Le site s’ouvre en silence. Choisissez une année pour lire son bilan, explorer trois fiches de référence et lancer la musique. Les morceaux s’enchaînent en fondu. Une pause volontaire reste active au changement d’année et après rechargement. Le retour à toutes les années arrête la musique.

| Année | Bilan | Morceau |
| --- | --- | --- |
| [2022](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2022) | La question suivante | Premier écho |
| [2023](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2023) | Du dialogue aux outils | Connexions |
| [2024](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2024) | Voix, images et molécules | Réfraction |
| [2025](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2025) | Déléguer une tâche entière | L’atelier |
| [2026](https://leoli-dev.github.io/ai-time-capsule/?lang=fr#timeline?year=2026) | Qui observe les agents ? | Orbite ouverte |

[Les bilans et les orientations musicales](src/years.ts) ont guidé la génération de cinq morceaux instrumentaux par OpenAI Sound. Un montage et une harmonisation du volume permettent de les écouter en boucle. La version en ligne charge les MP3 à la demande. Le fichier HTML autonome contient les cinq morceaux, le texte, les images, les polices et les graphiques. Ouvrez-le dans un navigateur avec JavaScript activé. Seules les sources externes nécessitent une connexion.

## Méthode et limites

Les événements ont été sélectionnés à partir de documents accessibles, principalement en chinois et en anglais. Les chiffres représentent le contenu de cette édition. Un incident, sa divulgation et l’enquête qui suit peuvent donner lieu à plusieurs fiches. Chaque événement relève d’une catégorie principale et peut être rattaché à plusieurs questions.

Une fiche présente les faits datés, puis un commentaire. Les références privilégient les publications scientifiques, les dépôts de code, les documents officiels et les témoignages directs. Nous distinguons l’annonce d’un modèle de sa disponibilité, l’accès aux poids des droits d’utilisation, et l’existence d’une publication de la véracité de son contenu. Le [journal de contrôle](research/link-status.json) consigne la réponse HTTP de 1 002 adresses distinctes lors de la vérification. Des abonnements peuvent être nécessaires.

La version originale est en chinois. Les traductions en français et en anglais ont été préparées avec Hy-MT3-7B de Tencent (version MLX de NetProjects). Les titres, des termes et certains passages ont été révisés. Pour citer un chiffre ou une affirmation, consultez la source d’origine. La page **À propos** exporte les documents dans la langue active. Les identifiants et codes de catégorie du JSON restent stables.

## Installation

Utilisez Node.js 22.18 ou une version ultérieure de la série 22, avec npm. L’application React et TypeScript utilise Vite et l’API Web Audio. Aucune clé, aucun serveur applicatif et aucun modèle local ne sont nécessaires.

```sh
git clone https://github.com/leoli-dev/ai-time-capsule.git
cd ai-time-capsule
npm ci
npm run dev -- --port 4317
```

[Ouvrir le site local](http://127.0.0.1:4317/?lang=fr)

| Commande | Fonction |
| --- | --- |
| `npm run check` | Contrôler les types, les sources, les dates, les liens internes et les traductions |
| `npm test` | Tester l’interface, l’accessibilité, la navigation, les langues et le son |
| `npm run icons` | Générer les icônes à partir du [SVG](public/favicon.svg) |
| `npm run pages` | Produire et vérifier [docs/](docs/) pour GitHub Pages |
| `npm run build` | Créer le fichier autonome `dist/index.html` |
| `npm run verify` | Lancer les tests et vérifier la version sans réseau |
| `npm run release` | Créer les affiches, exporter les trois langues et valider les archives ZIP |

La dernière commande nécessite également Python 3 et une police chinoise telle que Noto Sans CJK SC. Les fichiers audio haute définition sont distribués séparément. La commande facultative `npm run sources` utilise ego-browser pour recontrôler les liens publics sans modifier les résultats archivés.

## Publication et corrections

GitHub Pages sert directement [docs/index.html](docs/index.html) depuis `main`, dossier `/docs`. Après une modification, lancez `npm run pages` et incluez le répertoire `docs/` régénéré dans le commit. Conservez `.nojekyll`, les icônes, le manifeste et les fichiers musicaux. Pour déployer une copie, adaptez les URL dans `package.json`, `index.html`, `src/Read.tsx` et les guides. Dans GitHub, choisissez **Settings → Pages → Deploy from a branch → main → /docs**.

Signalez une erreur en indiquant l’identifiant de la fiche, la source, la date et la formulation proposée. Pour contribuer au code, conservez les identifiants afin de préserver les favoris et les liens.

1. Modifiez les dix champs de `src/data/YYYY.txt` dans l’ordre `AAAAMMJJ|id|catégorie|organisation|image|titre|résumé|analyse|statut|mots-clés`.
2. Ajoutez les références dans `src/data/refs-YYYY.json` et vérifiez le journal des liens. Associez la fiche à un article et à une question.
3. Vérifiez les [catégories](src/schema.ts), [articles](src/topics.ts), [questions](src/issues.ts), [dossiers](src/reports.ts), [repères](src/tracks.ts) et [sources de Noël](src/dossier.ts).
4. Chaque clé chinoise dans [src/locales](src/locales/) correspond à `[anglais, français]`. Les libellés sont dans `ui.json` et les textes dans `archive/`. Lancez `npm run verify` et `npm run pages`.

## Licence

La [licence MIT](LICENSE) couvre les contributions originales dans la limite des droits détenus. Consultez les [mentions tierces](THIRD-PARTY-NOTICES.txt) pour React, les polices et les icônes. Les publications liées et les marques restent la propriété de leurs titulaires. Les [illustrations produites par IA](research/artwork.md) ont une fonction visuelle.
